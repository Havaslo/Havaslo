from datetime import datetime
from urllib.parse import urlparse

from fastapi import HTTPException, status

from app.repositories.employer_profile_repository import get_employer_location
from app.repositories.shifts_repository import (
    create_shift,
    delete_shift,
    get_shift_by_id,
    get_shift_for_employer,
    list_employer_shifts,
    list_published_shifts,
    update_shift,
)
from app.schemas.shifts_schema import ShiftLocationSummary, ShiftResponse, UpsertShiftRequest


def _is_supported_image_url(value: str | None) -> bool:
    if not value:
        return False

    if value.startswith("/"):
        return True

    parsed = urlparse(value)
    return parsed.scheme in {"http", "https"}


def _sanitize_image_list(values: list[str] | None) -> list[str] | None:
    if not values:
        return None

    cleaned = [value for value in values if _is_supported_image_url(value)]
    return cleaned or None


def _sanitize_image_url(value: str | None) -> str | None:
    return value if _is_supported_image_url(value) else None


def _to_shift_response(row) -> ShiftResponse:
    return ShiftResponse(
        id=row["id"],
        employer_user_id=row["employer_user_id"],
        location=ShiftLocationSummary(
            id=row["location_id"],
            name=row["location_name"],
            address=row["location_address"],
            latitude=row["latitude"],
            longitude=row["longitude"],
        ),
        company_name=row["company_name"],
        company_logo_url=_sanitize_image_url(row.get("logo_url")),
        company_header_url=_sanitize_image_url(row.get("header_url")),
        company_rating=float(row["company_rating"]),
        title=row["title"],
        category=row["category"],
        shift_date=row["shift_date"],
        start_time=row["start_time"],
        end_time=row["end_time"],
        spots_total=row["spots_total"],
        spots_filled=row["spots_filled"],
        hourly_rate=row["hourly_rate"],
        description=row["description"],
        requirements=row["requirements"],
        dress_code=row["dress_code"],
        photos=_sanitize_image_list(row.get("photos") or row.get("company_photos")),
        status=row["status"],
        created_at=row["created_at"],
        updated_at=row["updated_at"],
    )


def _ensure_times(start_time, end_time):
    if datetime.combine(datetime.today(), end_time) <= datetime.combine(datetime.today(), start_time):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Shift end time must be later than start time",
        )


async def create_employer_shift(user_id: int, data: UpsertShiftRequest) -> ShiftResponse:
    _ensure_times(data.start_time, data.end_time)

    location = await get_employer_location(data.location_id, user_id)
    if location is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Employer location not found")

    row = await create_shift(
        user_id,
        data.location_id,
        data.title,
        data.category,
        data.shift_date,
        data.start_time,
        data.end_time,
        data.spots_total,
        data.hourly_rate,
        data.description,
        data.requirements,
        data.dress_code,
        _sanitize_image_list(data.photos),
        data.status,
    )
    detailed_row = await get_shift_by_id(row["id"])
    return _to_shift_response(detailed_row)


async def edit_employer_shift(user_id: int, shift_id: int, data: UpsertShiftRequest) -> ShiftResponse:
    _ensure_times(data.start_time, data.end_time)

    existing_shift = await get_shift_for_employer(shift_id, user_id)
    if existing_shift is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Shift not found")

    location = await get_employer_location(data.location_id, user_id)
    if location is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Employer location not found")

    row = await update_shift(
        shift_id,
        user_id,
        data.location_id,
        data.title,
        data.category,
        data.shift_date,
        data.start_time,
        data.end_time,
        data.spots_total,
        data.hourly_rate,
        data.description,
        data.requirements,
        data.dress_code,
        _sanitize_image_list(data.photos),
        data.status,
    )
    detailed_row = await get_shift_by_id(row["id"])
    return _to_shift_response(detailed_row)


async def remove_employer_shift(user_id: int, shift_id: int) -> None:
    existing_shift = await get_shift_for_employer(shift_id, user_id)
    if existing_shift is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Shift not found")

    await delete_shift(shift_id, user_id)


async def get_employer_shift_details(user_id: int, shift_id: int) -> ShiftResponse:
    row = await get_shift_for_employer(shift_id, user_id)
    if row is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Shift not found")
    return _to_shift_response(row)


async def get_employer_shift_list(user_id: int) -> list[ShiftResponse]:
    rows = await list_employer_shifts(user_id)
    return [_to_shift_response(row) for row in rows]


async def get_public_shift_list() -> list[ShiftResponse]:
    rows = await list_published_shifts()
    return [_to_shift_response(row) for row in rows]