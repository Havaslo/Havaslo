import json
from urllib.parse import urlparse

from fastapi import HTTPException, status

from app.repositories.employer_profile_repository import (
    create_employer_location,
    get_employer_location,
    get_employer_profile,
    list_employer_locations,
    update_employer_location,
    upsert_employer_profile,
)
from app.schemas.employer_profile_schema import (
    EmployerLocationResponse,
    EmployerProfileResponse,
    UpdateEmployerProfileRequest,
    UpsertEmployerLocationRequest,
)


def _is_supported_image_url(value: str | None) -> bool:
    if not value:
        return False

    if value.startswith("/"):
        return True

    parsed = urlparse(value)
    return parsed.scheme in {"http", "https"}


def _sanitize_image_url(value: str | None) -> str | None:
    return value if _is_supported_image_url(value) else None


def _sanitize_image_list(values: list[str] | None) -> list[str] | None:
    if not values:
        return None

    cleaned = [value for value in values if _is_supported_image_url(value)]
    return cleaned or None


def _to_location_response(row) -> EmployerLocationResponse:
    return EmployerLocationResponse(
        id=row["id"],
        name=row["name"],
        address=row["address"],
        latitude=row["latitude"],
        longitude=row["longitude"],
        created_at=row["created_at"],
        updated_at=row["updated_at"],
    )


async def get_employer_profile_details(user_id: int) -> EmployerProfileResponse:
    profile_row = await get_employer_profile(user_id)
    if profile_row is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Employer profile not found")

    location_rows = await list_employer_locations(user_id)
    photos = profile_row["photos"]
    if isinstance(photos, str):
        photos = json.loads(photos)

    return EmployerProfileResponse(
        user_id=profile_row["user_id"],
        phone=profile_row["phone"],
        company_name=profile_row["company_name"],
        inn=profile_row["inn"],
        description=profile_row["description"],
        logo_url=_sanitize_image_url(profile_row["logo_url"]),
        header_url=_sanitize_image_url(profile_row["header_url"]),
        photos=_sanitize_image_list(photos),
        rating=float(profile_row["rating"]),
        reviews_count=profile_row["reviews_count"],
        shifts_published_count=profile_row["shifts_published_count"],
        joined_at=profile_row["joined_at"],
        created_at=profile_row["created_at"],
        updated_at=profile_row["updated_at"],
        locations=[_to_location_response(row) for row in location_rows],
    )


async def save_employer_profile(user_id: int, data: UpdateEmployerProfileRequest) -> EmployerProfileResponse:
    await upsert_employer_profile(
        user_id,
        data.company_name,
        data.inn,
        data.description,
        _sanitize_image_url(data.logo_url),
        _sanitize_image_url(data.header_url),
        _sanitize_image_list(data.photos),
    )
    return await get_employer_profile_details(user_id)


async def add_employer_location(user_id: int, data: UpsertEmployerLocationRequest) -> EmployerLocationResponse:
    row = await create_employer_location(user_id, data.name, data.address, data.latitude, data.longitude)
    return _to_location_response(row)


async def edit_employer_location(
    user_id: int,
    location_id: int,
    data: UpsertEmployerLocationRequest,
) -> EmployerLocationResponse:
    existing_location = await get_employer_location(location_id, user_id)
    if existing_location is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Employer location not found")

    row = await update_employer_location(
        location_id,
        user_id,
        data.name,
        data.address,
        data.latitude,
        data.longitude,
    )
    return _to_location_response(row)