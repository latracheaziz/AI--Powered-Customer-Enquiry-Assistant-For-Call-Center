"""
Speech-to-Text (STT) Service.

Converts an uploaded audio file into plain text using the Google
Speech Recognition API (via the SpeechRecognition library).
Supports WAV natively; all other formats are converted using FFmpeg/pydub.
"""

import os
import time
from pathlib import Path
import speech_recognition as sr
from pydub import AudioSegment


class STTError(Exception):
    """Raised whenever STT processing fails — caught by the caller."""


# Audio formats we accept from the user's upload
SUPPORTED_AUDIO_EXTENSIONS = {".wav", ".mp3", ".m4a", ".ogg", ".flac", ".webm"}


def _resolve_ffmpeg_bin() -> Path | None: 
    """
    Walk up from this file's location to the project root and look for
    a bundled FFmpeg binary in two candidate directories.
    Returns the bin/ directory Path if found, or None if FFmpeg is not bundled.
    """
    # __file__ is inside app/services/ → go up three levels to reach project root
    root = Path(__file__).resolve().parent.parent.parent

    # Two possible names for the bundled FFmpeg directory
    for candidate in [
        root / "ffmpeg" / "bin",
        root / "ffmpeg-2026-03-18-git-106616f13d-essentials_build" / "bin",
    ]:
        # Both executables must exist for the directory to be valid
        if (candidate / "ffmpeg.exe").exists() and (candidate / "ffprobe.exe").exists():
            return candidate

    return None  # FFmpeg not bundled; must be on the system PATH


def _configure_ffmpeg() -> None:
    """
    Wire a working FFmpeg binary into pydub using one of three strategies (in order):
      1. Bundled ffmpeg/bin directory next to the project root (custom install).
      2. imageio-ffmpeg package — ships its own FFmpeg binary, no install needed.
      3. System PATH — assume ffmpeg is globally installed.
    """
    # Strategy 1: look for a manually bundled FFmpeg alongside the project
    if bundled_bin := _resolve_ffmpeg_bin():
        os.environ["PATH"] = f"{bundled_bin}{os.pathsep}{os.environ.get('PATH', '')}"
        AudioSegment.converter = str(bundled_bin / "ffmpeg.exe")
        AudioSegment.ffprobe   = str(bundled_bin / "ffprobe.exe")
        print(f"[stt] FFmpeg resolved from bundled directory: {bundled_bin}")
        return

    # Strategy 2: use the binary shipped with imageio-ffmpeg (pip install imageio-ffmpeg)
    try:
        import imageio_ffmpeg  # type: ignore
        ffmpeg_exe = imageio_ffmpeg.get_ffmpeg_exe()
        AudioSegment.converter = ffmpeg_exe
        # imageio-ffmpeg does not ship ffprobe — leave it unset (pydub can work without it)
        print(f"[stt] FFmpeg resolved from imageio-ffmpeg: {ffmpeg_exe}")
        return
    except (ImportError, RuntimeError):
        pass  # imageio-ffmpeg not installed or binary missing

    # Strategy 3: rely on system PATH — pydub will try 'ffmpeg' from the environment
    print("[stt] WARNING: FFmpeg not found via bundled dir or imageio-ffmpeg. "
          "Audio conversion may fail for non-WAV formats.")


# Configure FFmpeg once at module import time
_configure_ffmpeg()


def _convert_to_wav_if_needed(file_path: Path) -> Path:
    """
    If the file is already WAV, return it unchanged.
    Otherwise convert it to WAV using pydub (which requires FFmpeg).
    The converted WAV is written alongside the original file.
    """
    # Google Speech Recognition only supports WAV — convert everything else
    if file_path.suffix.lower() == ".wav":
        return file_path  # nothing to do

    # Reject formats we can't handle even with FFmpeg
    if file_path.suffix.lower() not in SUPPORTED_AUDIO_EXTENSIONS:
        raise STTError(f"Unsupported audio format: {file_path.suffix or 'unknown'}")

    # Write the converted file next to the original (same name, .wav extension)
    wav_path = file_path.with_suffix(".wav")
    try:
        # pydub auto-detects the input format from the file extension
        AudioSegment.from_file(str(file_path)).export(str(wav_path), format="wav")
        return wav_path
    except Exception as exc:
        raise STTError("Unable to convert audio to WAV. Ensure FFmpeg is installed.") from exc


def speech_to_text(file_path: str) -> str:
    """
    Main entry point: given a path to an audio file, return a transcribed string.

    Flow:
      1. Validate the file exists.
      2. Convert to WAV if necessary.
      3. Load the audio into memory.
      4. Attempt Google STT up to 3 times (with back-off on network errors).
      5. Clean up any temporary WAV file in the finally block.
    """
    input_path = Path(file_path)

    # Guard: make sure the file actually exists before doing anything
    if not input_path.is_file():
        raise STTError("Audio file not found.")

    recognizer = sr.Recognizer()

    # Convert format if needed (returns same path if already WAV)
    wav_path = _convert_to_wav_if_needed(input_path)

    try:
        # Load the entire audio file into memory as a single chunk
        with sr.AudioFile(str(wav_path)) as source:
            audio_data = recognizer.record(source)  # reads all frames

        last_error = None

        # Retry loop: Google STT can fail transiently due to network issues
        for attempt in range(1, 4):  # attempts 1, 2, 3
            try:
                # Call Google's free STT API (requires internet)
                transcript = recognizer.recognize_google(audio_data).strip()

                # Reject results that came back as empty strings
                if not transcript:
                    raise STTError("Transcription produced empty text.")

                return transcript  # success — exit early

            except sr.UnknownValueError as exc:
                # Google understood the request but could not decode speech
                # (e.g. silence, noise). Retrying won't help — raise immediately.
                raise STTError("Speech recognition could not understand the audio.") from exc

            except Exception as exc:
                # Network or API errors — worth retrying after a short pause
                last_error = exc
                if attempt < 3:
                    # WinError 10053 = connection abort; needs a slightly longer pause
                    time.sleep(1.2 if "WinError 10053" in str(exc) else 1.0)

        # All 3 attempts exhausted
        raise STTError(f"Speech-to-text failed after 3 attempts: {last_error}")

    except STTError:
        raise  # re-raise our own errors without wrapping them again

    except Exception as exc:
        # Catch anything unexpected (e.g. file I/O issues during AudioFile open)
        raise STTError(f"Speech-to-text failed: {exc}") from exc

    finally:
        # Always clean up the temporary WAV file if we created one
        # (wav_path != input_path only when we did a format conversion)
        if wav_path != input_path and wav_path.exists():
            try:
                os.remove(wav_path)
            except OSError:
                pass  # silently ignore — not critical
        