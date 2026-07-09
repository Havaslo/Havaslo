from fastapi import APIRouter

from app.schemas.shift_applications_schema import ShiftApplicantResponse, ShiftApplicationResponse
from app.services.shift_applications_service import (
    apply_to_shift,
    confirm_worker_shift_application,
    get_confirmed_shift_applicants,
    get_recent_shift_applicants,
    get_shift_applicants,
    get_worker_shift_application,
)

router = APIRouter(prefix="/api/shift-applications", tags=["shift-applications"])


@router.post("/{shift_id}/worker/{worker_user_id}", response_model=ShiftApplicationResponse)
async def apply_to_shift_route(shift_id: int, worker_user_id: int):
    return await apply_to_shift(shift_id, worker_user_id)


@router.get("/{shift_id}/worker/{worker_user_id}", response_model=ShiftApplicationResponse | None)
async def get_worker_shift_application_route(shift_id: int, worker_user_id: int):
    return await get_worker_shift_application(shift_id, worker_user_id)


@router.get("/{shift_id}/employer/{employer_user_id}", response_model=list[ShiftApplicantResponse])
async def list_shift_applicants_route(shift_id: int, employer_user_id: int):
    return await get_shift_applicants(shift_id, employer_user_id)


@router.post("/{shift_id}/employer/{employer_user_id}/worker/{worker_user_id}/confirm", response_model=ShiftApplicationResponse)
async def confirm_shift_applicant_route(shift_id: int, employer_user_id: int, worker_user_id: int):
    return await confirm_worker_shift_application(shift_id, worker_user_id, employer_user_id)


@router.get("/{shift_id}/employer/{employer_user_id}/confirmed", response_model=list[ShiftApplicantResponse])
async def list_confirmed_shift_applicants_route(shift_id: int, employer_user_id: int):
    return await get_confirmed_shift_applicants(shift_id, employer_user_id)


@router.get("/employer/{employer_user_id}/recent")
async def list_recent_shift_applicants_route(employer_user_id: int, limit: int = 5):
    return await get_recent_shift_applicants(employer_user_id, limit)