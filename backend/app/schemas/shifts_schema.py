from datetime import date, datetime, time

from pydantic import BaseModel, Field


class ShiftLocationSummary(BaseModel):
    id: int
    name: str
    address: str
    latitude: float
    longitude: float


class ShiftResponse(BaseModel):
    id: int
    employer_user_id: int
    location: ShiftLocationSummary
    company_name: str
    company_logo_url: str | None = None
    company_header_url: str | None = None
    company_rating: float
    title: str
    category: str
    shift_date: date
    start_time: time
    end_time: time
    spots_total: int
    spots_filled: int
    hourly_rate: int
    description: str
    requirements: str | None = None
    dress_code: str | None = None
    photos: list[str] | None = None
    status: str
    created_at: datetime
    updated_at: datetime


class UpsertShiftRequest(BaseModel):
    location_id: int
    title: str = Field(min_length=1, max_length=255)
    category: str = Field(min_length=1, max_length=100)
    shift_date: date
    start_time: time
    end_time: time
    spots_total: int = Field(ge=1, le=1000)
    hourly_rate: int = Field(ge=1, le=1_000_000)
    description: str = Field(min_length=1, max_length=5000)
    requirements: str | None = Field(default=None, max_length=3000)
    dress_code: str | None = Field(default=None, max_length=500)
    photos: list[str] | None = None
    status: str = Field(default="published", pattern="^(draft|published|completed|cancelled)$")