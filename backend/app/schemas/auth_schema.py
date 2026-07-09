from datetime import datetime
from typing import Literal

from pydantic import BaseModel, Field, field_validator


UserRole = Literal["worker", "employer"]


class LoginRequest(BaseModel):
    phone: str = Field(min_length=1, max_length=32)
    role: UserRole

    @field_validator("phone")
    @classmethod
    def normalize_phone(cls, value: str) -> str:
        digits = "".join(char for char in value if char.isdigit())
        if len(digits) < 10:
            raise ValueError("Phone number must contain at least 10 digits")
        return digits


class UserResponse(BaseModel):
    id: int
    phone: str
    roles: list[UserRole]
    created_at: datetime
    updated_at: datetime


class LoginResponse(BaseModel):
    user: UserResponse
    active_role: UserRole
    requires_profile_setup: bool = False