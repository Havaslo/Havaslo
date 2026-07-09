from urllib.parse import urlparse

from fastapi import HTTPException, status

from app.repositories.shift_applications_repository import (
    confirm_shift_application,
    create_shift_application,
    get_shift_application_for_worker,
    list_confirmed_shift_applications_for_employer,
    list_shift_applications_for_employer,
)
from app.repositories.shifts_repository import get_shift_by_id, get_shift_for_employer
from app.schemas.shift_applications_schema import ShiftApplicantResponse, ShiftApplicationResponse


def _is_supported_image_url(value: str | None) -> bool:
    if not value:
        return False

    if value.startswith("/"):
        return True

    parsed = urlparse(value)
    return parsed.scheme in {"http", "https"}


def _sanitize_image_url(value: str | None) -> str | None:
    return value if _is_supported_image_url(value) else None


async def apply_to_shift(shift_id: int, worker_user_id: int) -> ShiftApplicationResponse:
    shift = await get_shift_by_id(shift_id)
    if shift is None or shift["status"] != "published":
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Shift not found")

    application = await create_shift_application(shift_id, worker_user_id)
    return ShiftApplicationResponse(**dict(application))


async def get_worker_shift_application(shift_id: int, worker_user_id: int) -> ShiftApplicationResponse | None:
    application = await get_shift_application_for_worker(shift_id, worker_user_id)
    if application is None:
        return None
    return ShiftApplicationResponse(**dict(application))


async def get_shift_applicants(shift_id: int, employer_user_id: int) -> list[ShiftApplicantResponse]:
    shift = await get_shift_for_employer(shift_id, employer_user_id)
    if shift is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Shift not found")

    rows = await list_shift_applications_for_employer(shift_id, employer_user_id)
    applicants: list[ShiftApplicantResponse] = []
    for row in rows:
        payload = dict(row)
        payload["avatar_url"] = _sanitize_image_url(payload.get("avatar_url"))
        applicants.append(ShiftApplicantResponse(**payload))
    return applicants


async def confirm_worker_shift_application(
    shift_id: int,
    worker_user_id: int,
    employer_user_id: int,
) -> ShiftApplicationResponse:
    shift = await get_shift_for_employer(shift_id, employer_user_id)
    if shift is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Shift not found")

    application = await confirm_shift_application(shift_id, worker_user_id, employer_user_id)
    if application is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Shift application not found")

    return ShiftApplicationResponse(**dict(application))


async def get_confirmed_shift_applicants(shift_id: int, employer_user_id: int) -> list[ShiftApplicantResponse]:
    shift = await get_shift_for_employer(shift_id, employer_user_id)
    if shift is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Shift not found")

    rows = await list_confirmed_shift_applications_for_employer(shift_id, employer_user_id)
    applicants: list[ShiftApplicantResponse] = []
    for row in rows:
        payload = dict(row)
        payload["avatar_url"] = _sanitize_image_url(payload.get("avatar_url"))
        applicants.append(ShiftApplicantResponse(**payload))
    return applicants