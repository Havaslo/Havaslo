from datetime import datetime

from pydantic import BaseModel, Field


class EmployerLocationResponse(BaseModel):
    id: int
    name: str
    address: str
    latitude: float
    longitude: float
    created_at: datetime
    updated_at: datetime


class EmployerProfileResponse(BaseModel):
    user_id: int
    phone: str
    company_name: str
    inn: str
    description: str | None = None
    logo_url: str | None = None
    header_url: str | None = None
    photos: list[str] | None = None
    rating: float
    reviews_count: int
    shifts_published_count: int
    joined_at: datetime
    created_at: datetime
    updated_at: datetime
    locations: list[EmployerLocationResponse]


class UpdateEmployerProfileRequest(BaseModel):
    company_name: str = Field(min_length=1, max_length=255)
    inn: str = Field(min_length=10, max_length=20)
    description: str | None = Field(default=None, max_length=1000)
    logo_url: str | None = Field(default=None, max_length=2000)
    header_url: str | None = Field(default=None, max_length=2000)
    photos: list[str] | None = None


class UpsertEmployerLocationRequest(BaseModel):
    name: str = Field(min_length=1, max_length=255)
    address: str = Field(min_length=1, max_length=255)
    latitude: float
    longitude: float