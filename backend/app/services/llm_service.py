from __future__ import annotations

import json
import re
from typing import Any

import requests


class LLMError(Exception):
    """Raised when LLM analysis fails."""


DEFAULT_OLLAMA_URL = "http://localhost:11434/api/generate"
DEFAULT_OLLAMA_BASE_URL = "http://localhost:11434"
DEFAULT_MODEL = "llama3"


def _build_prompt(text: str) -> str:
    return f"""
You are an AI Call Quality Analyst.

Task:
Analyze a customer service call transcript and provide a basic evaluation.

Input:
- Transcript: {text}

Instructions:
1. Clean the transcript: correct grammar and spelling.
2. Rate the call from 1 to 5 stars.
3. Explain the rating briefly.
4. List 2-3 strengths of the agent.
5. List 2-3 weaknesses of the agent.
6. Provide 2-3 suggestions for improvement.

Output Format (JSON):
{{
  "clean_transcript": "...",
  "rating": 4,
  "explanation": "...",
  "strengths": ["...", "..."],
  "weaknesses": ["...", "..."],
  "suggestions": ["...", "..."]
}}

Rules:
- Keep it simple and concise.
- You can use general advice; it doesn't have to be strictly from the transcript.
- Always return valid JSON.
""".strip()


def _extract_json_object(raw_text: str) -> dict[str, Any]:
    try:
        parsed = json.loads(raw_text)
        if isinstance(parsed, dict):
            return parsed
    except json.JSONDecodeError:
        pass

    start_idx = raw_text.find('{')
    end_idx = raw_text.rfind('}')
    
    if start_idx == -1 or end_idx == -1 or end_idx < start_idx:
        raise LLMError("LLM returned non-JSON content without clear brackets.")

    try:
        json_str = raw_text[start_idx:end_idx+1]
        parsed = json.loads(json_str)
    except json.JSONDecodeError as exc:
        raise LLMError(f"Failed to parse JSON from LLM response. Extracted: {json_str[:50]}...") from exc

    if not isinstance(parsed, dict):
        raise LLMError("LLM JSON response must be an object.")
    return parsed


def _validate_analysis(data: dict[str, Any], raw_text: str = "") -> dict[str, Any]:
    clean_transcript = data.get("clean_transcript", data.get("transcript", raw_text))
    rating = data.get("rating", 3)
    explanation = data.get("explanation", "The AI model provided an analysis but missed the explanation.")

    if isinstance(rating, str):
        try:
            rating = int(re.sub(r"[^0-9]", "", rating))
        except ValueError:
            rating = 3
    elif not isinstance(rating, (int, float)):
        rating = 3
        
    rating = max(1, min(5, int(rating)))

    return {
        "clean_transcript": str(clean_transcript).strip(),
        "rating": rating,
        "explanation": str(explanation).strip(),
        "strengths": [str(s) for s in data.get("strengths", [])] if isinstance(data.get("strengths", []), list) else [],
        "weaknesses": [str(w) for w in data.get("weaknesses", [])] if isinstance(data.get("weaknesses", []), list) else [],
        "suggestions": [str(s) for s in data.get("suggestions", [])] if isinstance(data.get("suggestions", []), list) else [],
    }


def _fallback_analysis(transcript: str, reason: str) -> dict[str, Any]:
    print(f"[llm] Returning fallback JSON due to error: {reason}")
    lowered = transcript.lower()
    score = 3

    positive_signals = ["please", "thank you", "thanks", "let me help"]
    negative_signals = ["don't know", "cannot help", "impossible"]

    for signal in positive_signals:
        if signal in lowered:
            score += 1
            break
    for signal in negative_signals:
        if signal in lowered:
            score -= 1
            break

    word_count = len(transcript.split())
    if word_count < 12:
        score -= 1
    elif word_count > 60:
        score += 1

    score = max(1, min(5, score))

    if score >= 4:
        explanation = "The rating reflects polite and reasonably clear agent communication."
    elif score == 3:
        explanation = "The rating reflects understandable communication that lacks depth."
    else:
        explanation = "The rating points to unclear and strictly unprofessional communication."

    return {
        "clean_transcript": transcript.strip(),
        "rating": score,
        "explanation": explanation,
        "strengths": ["Basic communication established"] if score >= 3 else [],
        "weaknesses": ["Missed opportunity for proactive assistance"] if score <= 3 else [],
        "suggestions": ["Ensure clearer structured instructions are provided.", "Use more empathetic language."],
    }


def analyze_text(
    text: str,
    model: str = DEFAULT_MODEL,
    ollama_url: str = DEFAULT_OLLAMA_URL,
    timeout_seconds: int = 60,
) -> dict[str, Any]:
    if not text or not text.strip():
        raise LLMError("Transcript is empty.")

    payload = {
        "model": model,
        "prompt": _build_prompt(text.strip()),
        "stream": False,
        "format": "json",
        "options": {
            "num_ctx": 1024,
            "temperature": 0.2,
        },
    }

    try:
        health_url = f"{DEFAULT_OLLAMA_BASE_URL}/api/tags"
        print(f"[llm] Checking Ollama server: {health_url}")
        health_response = requests.get(health_url, timeout=5)
        health_response.raise_for_status()
    except requests.RequestException as exc:
        print(f"[llm] Ollama server unreachable: {exc}")
        raise LLMError(
            "Ollama server is not reachable. Start it with `ollama serve` and keep it running."
        ) from exc

    try:
        print(f"[llm] Sending request to {ollama_url} with model={model}")
        response = requests.post(ollama_url, json=payload, timeout=timeout_seconds)
        response.raise_for_status()
        body = response.json()
    except requests.RequestException as exc:
        print(f"[llm] Request to local LLM API failed: {exc}")
        raise LLMError("Failed to call local LLM API.") from exc
    except ValueError as exc:
        print(f"[llm] LLM API returned invalid JSON payload: {exc}")
        raise LLMError("LLM API returned invalid JSON payload.") from exc

    raw_output = body.get("response")
    if not isinstance(raw_output, str) or not raw_output.strip():
        raise LLMError("LLM API response is missing text output.")

    try:
        parsed = _extract_json_object(raw_output.strip())
        validated = _validate_analysis(parsed, raw_text=text.strip())
        validated["transcript"] = text.strip()
        return validated
    except LLMError as exc:
        print(f"[llm] Malformed/non-JSON LLM response: {exc}. Raw output: {raw_output[:500]}")
        return _fallback_analysis(text, str(exc))