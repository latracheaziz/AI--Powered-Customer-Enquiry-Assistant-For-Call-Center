from pydantic import BaseModel, ConfigDict
from datetime import datetime
from typing import Optional

class CallRecordCreate(BaseModel):
    employee_id: Optional[int] = None
    visitor_name: Optional[str] = "Unknown"
    duration: Optional[str] = "0m 0s"
    transcript: str
    rating: int
    explanation: str
    strengths: list[str]
    weaknesses: list[str]
    suggestions: list[str]
    status: Optional[str] = "Completed"

class CallRecordOut(BaseModel):
    id: int
    user_id: int
    employee_id: Optional[int]
    visitor_name: Optional[str]
    duration: Optional[str]
    transcript: str
    rating: int
    explanation: str
    strengths: list[str]
    weaknesses: list[str]
    suggestions: list[str]
    status: str
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)
