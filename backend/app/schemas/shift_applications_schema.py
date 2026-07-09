from datetime import date, datetime

from pydantic import BaseModel


class ShiftApplicationResponse(BaseModel):
    id: int
    shift_id: int
    worker_user_id: int
    status: str
    created_at: datetime
    updated_at: datetime


class ShiftApplicantResponse(ShiftApplicationResponse):
    first_name: str
    last_name: str
    birth_date: date | None = None
    city: str | None = None
    bio: str | None = None
    avatar_url: str | None = None
    phone: str