from urllib.parse import urlparse

from fastapi import HTTPException, status

from app.repositories.worker_profile_repository import get_worker_profile, upsert_worker_profile
from app.schemas.worker_profile_schema import UpdateWorkerProfileRequest, WorkerProfileResponse


def _is_supported_image_url(value: str | None) -> bool:
    if not value:
        return False

    if value.startswith("/"):
        return True

    parsed = urlparse(value)
    return parsed.scheme in {"http", "https"}


def _sanitize_image_url(value: str | None) -> str | None:
    return value if _is_supported_image_url(value) else None


def _to_worker_profile_response(row) -> WorkerProfileResponse:
    return WorkerProfileResponse(
        user_id=row["user_id"],
        phone=row["phone"],
        first_name=row["first_name"],
        last_name=row["last_name"],
        middle_name=row["middle_name"],
        birth_date=row["birth_date"],
        city=row["city"],
        bio=row["bio"],
        avatar_url=_sanitize_image_url(row["avatar_url"]),
        created_at=row["created_at"],
        updated_at=row["updated_at"],
    )


async def get_worker_profile_details(user_id: int) -> WorkerProfileResponse:
    profile_row = await get_worker_profile(user_id)
    if profile_row is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Worker profile not found")
    return _to_worker_profile_response(profile_row)


async def save_worker_profile(user_id: int, data: UpdateWorkerProfileRequest) -> WorkerProfileResponse:
    await upsert_worker_profile(
        user_id,
        data.first_name,
        data.last_name,
        data.middle_name,
        data.birth_date,
        data.city,
        data.bio,
        _sanitize_image_url(data.avatar_url),
    )
    return await get_worker_profile_details(user_id)