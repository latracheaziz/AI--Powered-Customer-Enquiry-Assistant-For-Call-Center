"""
Call Record Service — all database logic for call records.

Storage note: lists (strengths, weaknesses, suggestions) are stored
as JSON strings in SQLite Text columns and serialized/deserialized here.
"""

import json
from collections import defaultdict
from sqlalchemy.orm import Session
from app.models.call_record import CallRecord
from app.models.employee import Employee
from app.schemas.call_record import CallRecordCreate


def parse_call_record(db_call: CallRecord) -> dict:
    """
    Convert a SQLAlchemy CallRecord row into a plain Python dict.
    The three list fields are stored as JSON strings — this deserializes them.
    """
    def safe_load(field: str) -> list:
        # Return parsed JSON list, or [] if field is NULL/empty
        return json.loads(field) if field else []

    return {
        "id":           db_call.id,
        "user_id":      db_call.user_id,
        "employee_id":  db_call.employee_id,
        "visitor_name": db_call.visitor_name,
        "duration":     db_call.duration,
        "status":       db_call.status,
        "transcript":   db_call.transcript,
        "rating":       db_call.rating,
        "explanation":  db_call.explanation,
        # Deserialize stored JSON strings back into Python lists
        "strengths":    safe_load(db_call.strengths),
        "weaknesses":   safe_load(db_call.weaknesses),
        "suggestions":  safe_load(db_call.suggestions),
        "created_at":   db_call.created_at,
    }


def create_call_record(db: Session, user_id: int, data: CallRecordCreate) -> dict:
    """
    Persist a new CallRecord to the database.
    Lists are serialized to JSON strings for SQLite Text column storage.
    Returns the created record as a dict.
    """
    new_call = CallRecord(
        user_id=user_id, 
        employee_id=data.employee_id,
        visitor_name=data.visitor_name,
        duration=data.duration,
        status=data.status,
        transcript=data.transcript,
        rating=data.rating,
        explanation=data.explanation,
        # Serialize Python lists to JSON strings for storage
        strengths=json.dumps(data.strengths),
        weaknesses=json.dumps(data.weaknesses),
        suggestions=json.dumps(data.suggestions),
    )
    db.add(new_call)
    db.commit()
    db.refresh(new_call)  # reload from DB to get auto-generated fields (id, created_at)
    return parse_call_record(new_call)


def get_calls_by_user(db: Session, user_id: int) -> list[dict]:
    """Return all call records submitted by a specific user (employee)."""
    return [parse_call_record(c) for c in db.query(CallRecord).filter(CallRecord.user_id == user_id).all()]


def get_calls_by_employee(db: Session, employee_id: int) -> list[dict]:
    """Return all call records linked to a specific employee being evaluated."""
    return [parse_call_record(c) for c in db.query(CallRecord).filter(CallRecord.employee_id == employee_id).all()]


def get_all_calls(db: Session) -> list[dict]:
    """Return every call record in the database (admin-only use)."""
    return [parse_call_record(c) for c in db.query(CallRecord).all()]


def get_dashboard_stats(db: Session, user_role: str = "admin", user_id: int | None = None) -> dict:
    """
    Compute aggregated statistics for the dashboard analytics page.

    Access control:
      - "user" role  → only sees calls they submitted (filtered by user_id)
      - other roles  → see all calls (no filter)

    Returns: total_calls, global_rating, leaderboard (ranked by avg rating), calls
    """
    # Scope query based on role: regular users see only their own calls
    query = db.query(CallRecord)
    if user_role == "user" and user_id is not None:
        query = query.filter(CallRecord.user_id == user_id)

    calls       = query.all()
    total_calls = len(calls)

    # Compute the global average rating (guard against division by zero)
    global_rating = sum(c.rating for c in calls if c.rating) / total_calls if total_calls > 0 else 0.0

    # Aggregate total calls and total rating per employee
    # defaultdict auto-initialises counters for new employee IDs
    employee_stats = defaultdict(lambda: {"totalCalls": 0, "totalRating": 0})
    for c in calls:
        if c.employee_id:  # skip calls not linked to any employee
            employee_stats[c.employee_id]["totalCalls"]  += 1
            employee_stats[c.employee_id]["totalRating"] += (c.rating or 0)

    # Resolve employee IDs → names in a single DB query (avoids N+1)
    emp_dict = {e.id: e.name for e in db.query(Employee).all()}

    # Build leaderboard: only include employees with at least one call
    leaderboard = [
        {
            "id":            emp_id,
            "name":          emp_dict.get(emp_id, f"Employee {emp_id}"),  # fallback if deleted
            "totalCalls":    stats["totalCalls"],
            "averageRating": round(stats["totalRating"] / stats["totalCalls"], 1),
        }
        for emp_id, stats in employee_stats.items() if stats["totalCalls"] > 0
    ]

    # Sort highest average rating first
    leaderboard.sort(key=lambda x: x["averageRating"], reverse=True)

    return {
        "total_calls":   total_calls,
        "global_rating": round(global_rating, 1),
        "leaderboard":   leaderboard,
        "calls":         [parse_call_record(c) for c in calls],
    }
