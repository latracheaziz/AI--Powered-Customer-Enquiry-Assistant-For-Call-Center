"""
Call routes — upload, analyze, and retrieve call records.

Flow for a new call analysis:
  POST /calls/analyze
    │
    ├── Save audio file to disk (UPLOAD_DIR)
    ├── Create a "Pending" DB record immediately (so the UI can show it)
    ├── Queue process_audio_background() as a background task
    │     ├── speech_to_text()   → transcript string
    │     ├── analyze_text()     → AI evaluation dict
    │     └── _update_call_record() → mark "Completed" in DB
    └── Return the Pending record to the client
"""

import os
import json
import shutil
import uuid
from pathlib import Path

from fastapi import APIRouter, Depends, HTTPException, UploadFile, File, Form, BackgroundTasks
from sqlalchemy.orm import Session

from app.database import SessionLocal
from app.deps import get_db, get_current_user, require_super_admin
from app.models.call_record import CallRecord
from app.schemas.call_record import CallRecordCreate, CallRecordOut
from app.services.call_service import (
    create_call_record, get_calls_by_user,
    get_calls_by_employee, get_all_calls,
    get_dashboard_stats, parse_call_record,
)
from app.services.stt_service import speech_to_text, STTError
from app.services.llm_service import analyze_text, LLMError

router = APIRouter(prefix="/calls", tags=["Calls Analytics"])

# Temporary storage for uploaded audio files (created at startup if missing)
UPLOAD_DIR = Path("uploads")
UPLOAD_DIR.mkdir(exist_ok=True)


# ─── Helper functions ──────────────────────────────────────────────────────────

def _update_call_record(db: Session, call_id: int, status: str, data: dict | None = None) -> None:
    """
    Update a call record's status field in-place.
    If 'data' is provided, also writes the AI analysis results.
    Used by the background task after STT + LLM complete (or fail).
    """
    record = db.query(CallRecord).filter(CallRecord.id == call_id).first()
    if not record:
        return  # record may have been deleted while processing — silently skip

    record.status = status  # "Completed" or "Failed"

    if data:
        # Write all analysis fields from the LLM result dict
        record.transcript  = data.get("clean_transcript", "")
        record.rating      = int(data.get("rating", 3))
        record.explanation = data.get("explanation", "")
        # Lists must be JSON-serialized for SQLite Text column storage
        record.strengths   = json.dumps(data.get("strengths",   []))
        record.weaknesses  = json.dumps(data.get("weaknesses",  []))
        record.suggestions = json.dumps(data.get("suggestions", []))

    db.commit()


def _cleanup_temp_files(*paths: Path) -> None:
    """
    Silently delete one or more temporary files.
    Errors are suppressed — cleanup failure should never crash the app.
    """
    for path in paths:
        try:
            if path.exists():
                os.remove(path)
        except OSError:
            pass


# ─── Background task ──────────────────────────────────────────────────────────

def process_audio_background(temp_path: Path, call_record_id: int, duration: str) -> None:
    """
    Long-running background task executed in a thread pool by FastAPI.

    This function is deliberately NOT async — it runs blocking STT and LLM
    calls which would block the event loop if they were awaited directly.

    Steps:
      1. speech_to_text()  → convert audio to transcript string
      2. analyze_text()    → send transcript to Ollama LLM for quality analysis
      3. _update_call_record() → persist results; mark status "Completed"

    On any failure: marks the record as "Failed" so the UI can display an error.
    The finally block always closes the DB session and removes temp files.
    """
    # Each background thread needs its own DB session (sessions are not thread-safe)
    db = SessionLocal()
    try:
        # Step 1: Transcribe the audio file to text
        print(f"[bg] Running STT on {temp_path.name}...")
        transcript = speech_to_text(str(temp_path))
        print(f"[bg] STT complete. Transcript: '{transcript[:60]}...'")

        # Step 2: Send transcript to LLM for quality analysis
        print("[bg] Running LLM analysis...")
        eval_data = analyze_text(transcript)

        # Step 3: Persist the analysis results to the database
        print(f"[bg] Saving results for call #{call_record_id}...")
        _update_call_record(db, call_record_id, "Completed", eval_data)

    except Exception as e:
        # Any error → mark the record as Failed so the user knows something went wrong
        print(f"[bg] Background processing failed: {e}")
        _update_call_record(db, call_record_id, "Failed")

    finally:
        db.close()  # always release the DB connection
        # Remove the original upload and any temporary WAV conversion
        _cleanup_temp_files(temp_path, temp_path.with_suffix(".wav"))


# ─── Routes ────────────────────────────────────────────────────────────────────

@router.post("/analyze", response_model=CallRecordOut, summary="Upload and analyze a call audio file")
async def analyze_call(
    background_tasks: BackgroundTasks,
    file: UploadFile = File(...),
    employee_id: int | None = Form(None),
    visitor_name: str | None = Form("Unknown"),
    duration: str | None = Form("0m 0s"),
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    """
    Accept a multipart audio file upload and immediately return a Pending record.
    STT + LLM analysis runs asynchronously in the background.
    The client should poll GET /calls/{id} to check when status changes to Completed.
    """
    # Preserve the original file extension (e.g. .mp3, .wav) so pydub knows the format
    ext       = Path(file.filename).suffix if file.filename else ".wav"
    temp_path = UPLOAD_DIR / f"{uuid.uuid4().hex}{ext}"  # unique filename per upload

    # Write the uploaded bytes to disk
    try:
        with open(temp_path, "wb") as f:
            shutil.copyfileobj(file.file, f)
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to save upload: {e}")

    try:
        # Create a placeholder record with empty analysis fields
        # The background task will fill these in once processing completes
        call_data = CallRecordCreate(
            employee_id=employee_id,
            visitor_name=visitor_name,
            duration=duration,
            status="Pending",         # initial status — updated to Completed/Failed
            transcript="", rating=0, explanation="",
            strengths=[], weaknesses=[], suggestions=[],
        )
        call_record = create_call_record(db, current_user.id, call_data)

        # Schedule the STT + LLM task to run after this response is sent
        background_tasks.add_task(
            process_audio_background,
            temp_path,
            call_record["id"],
            duration,
        )

        # Return the Pending record immediately — client doesn't wait for analysis
        return dict(call_record)

    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Internal analysis error: {e}")


@router.get("/history/me", summary="Get current user's call history")
def get_my_calls(db: Session = Depends(get_db), current_user=Depends(get_current_user)):
    """Return all call records submitted by the authenticated user."""
    return get_calls_by_user(db, current_user.id)


@router.get("/history/employee/{employee_id}", summary="Get all calls for a specific employee")
def get_employee_calls(employee_id: int, db: Session = Depends(get_db), current_user=Depends(get_current_user)):
    """Return all calls evaluated against a specific employee profile."""
    return get_calls_by_employee(db, employee_id)


@router.get("/history/all", summary="Get all calls globally (Admin only)")
def get_global_calls(db: Session = Depends(get_db), current_user=Depends(require_super_admin)):
    """Return every call record in the system. Restricted to super_admin role."""
    return get_all_calls(db)


@router.get("/dashboard/stats", summary="Get dashboard statistics for the analytics page")
def get_stats(db: Session = Depends(get_db), current_user=Depends(get_current_user)):
    """
    Return aggregated stats for the analytics dashboard.
    Regular users get stats scoped to their own calls;
    admins get system-wide stats.
    """
    return get_dashboard_stats(db, current_user.role, current_user.id)


# NOTE: /{call_id} MUST be declared last.
# FastAPI matches routes top-to-bottom; if this were declared before
# /history/me or /history/all, those paths would be shadowed and never reached.
@router.get("/{call_id}", response_model=CallRecordOut, summary="Get a specific call record")
def get_call_details(call_id: int, db: Session = Depends(get_db), current_user=Depends(get_current_user)):
    """Fetch full details for a single call record by its ID."""
    call = db.query(CallRecord).filter(CallRecord.id == call_id).first()
    if not call:
        raise HTTPException(status_code=404, detail="Call record not found")
    return parse_call_record(call)
