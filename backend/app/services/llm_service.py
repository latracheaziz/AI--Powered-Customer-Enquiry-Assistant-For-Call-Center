"""
LLM (Large Language Model) Service.

Sends call transcripts to a locally-running Ollama server for AI quality analysis.
If Ollama is unavailable or returns malformed output, a lightweight rule-based
fallback analysis is used so the application never crashes.

Architecture:
  analyze_text()
    ├── _build_prompt()        — formats the instruction sent to the LLM
    ├── health check           — pings /api/tags before sending payload
    ├── POST /api/generate     — sends transcript, receives JSON response
    ├── _extract_json_object() — parses the raw text output into a dict
    ├── _validate_analysis()   — normalises and sanitises the parsed dict
    └── _fallback_analysis()   — rule-based fallback if anything fails
"""

import json
import re
from typing import Any
import requests


class LLMError(Exception):
    """Raised when LLM analysis fails and cannot be recovered."""


# ─── Connection constants ──────────────────────────────────────────────────────
OLLAMA_BASE_URL    = "http://localhost:11434"           # where Ollama listens
OLLAMA_GENERATE_URL = f"{OLLAMA_BASE_URL}/api/generate" # text generation endpoint
DEFAULT_MODEL      = "llama3"                           # model to load in Ollama


# ─── Prompt builder ────────────────────────────────────────────────────────────

def _build_prompt(text: str) -> str:
    """
    Construct the instruction prompt sent to the LLM.
    Uses double-braces {{ }} to escape literal JSON braces inside an f-string.
    """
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


# ─── JSON extraction ───────────────────────────────────────────────────────────

def _extract_json_object(raw_text: str) -> dict[str, Any]:
    """
    Extract a valid JSON dict from the LLM's raw text output.

    Strategy:
      1. Try direct json.loads — works when the LLM returns clean JSON.
      2. Fall back to scanning for the outermost { ... } block — handles
         cases where the LLM wraps the JSON in explanatory prose.
    """
    # Attempt 1: the whole string might already be valid JSON
    try:
        parsed = json.loads(raw_text)
        if isinstance(parsed, dict):
            return parsed  # clean parse — done
    except json.JSONDecodeError:
        pass  # not clean JSON, try the extraction fallback

    # Attempt 2: find the first '{' and last '}' and slice between them
    start, end = raw_text.find('{'), raw_text.rfind('}')
    if start == -1 or end < start:
        # No braces found at all — LLM returned plain text or error message
        raise LLMError("LLM returned non-JSON content without clear brackets.")

    json_str = raw_text[start:end + 1]  # the candidate JSON substring
    try:
        parsed = json.loads(json_str)
    except json.JSONDecodeError as exc:
        raise LLMError(f"Failed to parse JSON from LLM response. Extracted: {json_str[:50]}...") from exc

    # Make sure we got an object (dict), not a list or primitive
    if not isinstance(parsed, dict):
        raise LLMError("LLM JSON response must be an object.")
    return parsed


# ─── Helper utilities ──────────────────────────────────────────────────────────

def _coerce_list(value: Any) -> list[str]:
    """
    Safely cast a field value to list[str].
    If the LLM returns a non-list (e.g. null, a string), return [] instead.
    """
    return [str(s) for s in value] if isinstance(value, list) else []


# ─── Result validation ─────────────────────────────────────────────────────────

def _validate_analysis(data: dict[str, Any], raw_text: str = "") -> dict[str, Any]:
    """
    Normalise and sanitise the LLM's parsed JSON into a guaranteed-safe dict.

    Handles:
      - Missing keys       → safe defaults
      - String ratings     → strip non-digits, convert to int
      - Out-of-range rating → clamp to [1, 5]
      - Non-list fields    → coerce to []
    """
    # Use the original transcript as fallback if clean_transcript is missing
    clean_transcript = data.get("clean_transcript", data.get("transcript", raw_text))
    explanation      = data.get("explanation", "The AI model provided an analysis but missed the explanation.")

    # Coerce rating to an integer in [1, 5]
    rating = data.get("rating", 3)
    if isinstance(rating, str):
        # LLM sometimes returns "4/5" or "4 stars" — strip non-digit characters
        try:
            rating = int(re.sub(r"[^0-9]", "", rating))
        except ValueError:
            rating = 3  # unparseable string → use neutral default
    elif not isinstance(rating, (int, float)):
        rating = 3  # unexpected type → neutral default

    # Clamp to valid star range: minimum 1, maximum 5
    rating = max(1, min(5, int(rating)))

    return {
        "clean_transcript": str(clean_transcript).strip(),
        "rating":           rating,
        "explanation":      str(explanation).strip(),
        "strengths":        _coerce_list(data.get("strengths",   [])),
        "weaknesses":       _coerce_list(data.get("weaknesses",  [])),
        "suggestions":      _coerce_list(data.get("suggestions", [])),
    }


# ─── Fallback (rule-based) analysis ───────────────────────────────────────────

def _fallback_analysis(transcript: str, reason: str) -> dict[str, Any]:
    """
    Lightweight rule-based analysis used when the LLM is unavailable or fails.

    Scoring logic:
      - Starts at a neutral score of 3.
      - +1 if the transcript contains polite keywords (please, thank you, …).
      - -1 if it contains negative/defeatist keywords (don't know, impossible, …).
      - -1 for very short transcripts (< 12 words) — likely too brief to help.
      - +1 for long transcripts (> 60 words) — indicates a thorough conversation.
      - Final score is clamped to [1, 5].
    """
    print(f"[llm] Using fallback analysis due to: {reason}")
    lowered    = transcript.lower()  # case-insensitive keyword matching
    score      = 3                   # neutral baseline

    # Positive language signals → professional and helpful tone
    if any(s in lowered for s in ["please", "thank you", "thanks", "let me help"]):
        score += 1

    # Negative language signals → agent seems unhelpful or dismissive
    if any(s in lowered for s in ["don't know", "cannot help", "impossible"]):
        score -= 1

    # Length-based heuristic: longer calls tend to be more thorough
    word_count = len(transcript.split())
    if word_count < 12:
        score -= 1   # too short — probably not a real conversation
    elif word_count > 60:
        score += 1   # long enough to demonstrate proper engagement

    # Enforce hard bounds
    score = max(1, min(5, score))

    # Human-readable explanation matched to score range
    if score >= 4:
        explanation = "The rating reflects polite and reasonably clear agent communication."
    elif score == 3:
        explanation = "The rating reflects understandable communication that lacks depth."
    else:
        explanation = "The rating points to unclear and unprofessional communication."

    return {
        "clean_transcript": transcript.strip(),
        "rating":           score,
        "explanation":      explanation,
        # Conditionally include strengths/weaknesses based on score
        "strengths":        ["Basic communication established"] if score >= 3 else [],
        "weaknesses":       ["Missed opportunity for proactive assistance"] if score <= 3 else [],
        "suggestions":      ["Ensure clearer structured instructions are provided.", "Use more empathetic language."],
    }


# ─── Public API ────────────────────────────────────────────────────────────────

def analyze_text(
    text: str,
    model: str = DEFAULT_MODEL,
    ollama_url: str = OLLAMA_GENERATE_URL,
    timeout_seconds: int = 60,
) -> dict[str, Any]:
    """
    Send a call transcript to the local Ollama LLM for AI quality analysis.

    Returns a dict with keys:
      clean_transcript, rating, explanation, strengths, weaknesses, suggestions, transcript

    Falls back to _fallback_analysis() if:
      - Ollama is not running
      - The API call fails
      - The LLM returns non-JSON or invalid JSON
    """
    # Guard: reject empty transcripts before making any network calls
    if not text or not text.strip():
        raise LLMError("Transcript is empty.")

    # Build the Ollama API payload (non-streaming JSON mode)
    payload = {
        "model":   model,
        "prompt":  _build_prompt(text.strip()),
        "stream":  False,     # wait for the full response, don't stream chunks
        "format":  "json",    # instruct Ollama to enforce JSON output
        "options": {
            "num_ctx":     1024,  # context window (tokens); sufficient for most calls
            "temperature": 0.2,   # low temperature → more deterministic/consistent output
        },
    }

    # ── Step 1: Health check ────────────────────────────────────────────────
    # Ping /api/tags (a lightweight endpoint) to confirm Ollama is running
    # before sending the heavier generate request.
    try:
        print(f"[llm] Checking Ollama server at {OLLAMA_BASE_URL}/api/tags")
        requests.get(f"{OLLAMA_BASE_URL}/api/tags", timeout=5).raise_for_status()
    except requests.RequestException as exc:
        # Ollama is not running — use rule-based fallback so the call is still evaluated
        print(f"[llm] Ollama server unreachable: {exc}. Falling back to rule-based analysis.")
        return _fallback_analysis(text, f"Ollama unavailable: {exc}")

    # ── Step 2: Send the analysis request ─────────────────────────────────
    try:
        print(f"[llm] Sending request to {ollama_url} with model={model}")
        response = requests.post(ollama_url, json=payload, timeout=timeout_seconds)
        response.raise_for_status()   # raises on 4xx/5xx HTTP errors
        body = response.json()        # parse Ollama's outer envelope
    except requests.RequestException as exc:
        # Network/HTTP error during generation — fall back gracefully
        print(f"[llm] LLM request failed: {exc}. Falling back to rule-based analysis.")
        return _fallback_analysis(text, f"LLM request failed: {exc}")
    except ValueError as exc:
        # response.json() failed — Ollama returned non-JSON at the HTTP level
        print(f"[llm] LLM returned non-JSON payload: {exc}. Falling back.")
        return _fallback_analysis(text, f"Invalid JSON from LLM: {exc}")

    # ── Step 3: Extract the LLM's text output ─────────────────────────────
    # Ollama wraps the model's reply in {"response": "<generated text>"}
    raw_output = body.get("response")
    if not isinstance(raw_output, str) or not raw_output.strip():
        print("[llm] LLM API response missing text output. Falling back.")
        return _fallback_analysis(text, "LLM API response is missing text output.")

    # ── Step 4: Parse and validate; fall back on bad JSON ─────────────────
    try:
        parsed  = _extract_json_object(raw_output.strip())
        result  = _validate_analysis(parsed, raw_text=text.strip())
        result["transcript"] = text.strip()  # attach original (un-cleaned) transcript
        return result
    except LLMError as exc:
        # The LLM returned something we couldn't parse — use the rule-based fallback
        print(f"[llm] Malformed LLM response: {exc}. Raw: {raw_output[:500]}")
        return _fallback_analysis(text, str(exc))