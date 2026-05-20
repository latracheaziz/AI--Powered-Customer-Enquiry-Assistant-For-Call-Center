"""
Pydantic schemas for Call Record create/response validation.
"""

from pydantic import BaseModel, ConfigDict
from datetime import datetime


class CallRecordCreate(BaseModel):
    """Schema for creating a call record (input from the API)."""
    employee_id: int | None = None
    visitor_name: str | None = "Unknown"
    duration: str | None = "0m 0s"
    status: str | None = "Completed"
    transcript: str
    rating: int
    explanation: str
    strengths: list[str]
    weaknesses: list[str]
    suggestions: list[str]


class CallRecordOut(BaseModel):
    """Schema for returning a call record (API response)."""
    id: int
    user_id: int
    employee_id: int | None
    visitor_name: str | None
    duration: str | None
    transcript: str
    rating: int
    explanation: str
    strengths: list[str]
    weaknesses: list[str]
    suggestions: list[str]
    status: str
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)
