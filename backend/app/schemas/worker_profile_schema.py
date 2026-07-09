from datetime import date, datetime

from pydantic import BaseModel, Field


class WorkerProfileResponse(BaseModel):
    user_id: int
    phone: str
    first_name: str
    last_name: str
    middle_name: str | None = None
    birth_date: date | None = None
    city: str | None = None
    bio: str | None = None
    avatar_url: str | None = None
    created_at: datetime
    updated_at: datetime


class UpdateWorkerProfileRequest(BaseModel):
    first_name: str = Field(min_length=1, max_length=100)
    last_name: str = Field(min_length=1, max_length=100)
    middle_name: str | None = Field(default=None, max_length=100)
    birth_date: date | None = None
    city: str | None = Field(default=None, max_length=120)
    bio: str | None = Field(default=None, max_length=1000)
    avatar_url: str | None = Field(default=None, max_length=2000)