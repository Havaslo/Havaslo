from fastapi import APIRouter

from app.schemas.shift_applications_schema import ShiftApplicantResponse, ShiftApplicationResponse
from app.services.shift_applications_service import apply_to_shift, get_shift_applicants, get_worker_shift_application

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