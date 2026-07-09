from fastapi import APIRouter, Response, status

from app.schemas.shifts_schema import ShiftResponse, UpsertShiftRequest
from app.services.shifts_service import (
    create_employer_shift,
    edit_employer_shift,
    get_employer_shift_details,
    get_employer_shift_list,
    get_public_shift_list,
    remove_employer_shift,
)

router = APIRouter(prefix="/api/shifts", tags=["shifts"])


@router.get("/public", response_model=list[ShiftResponse])
async def list_public_shifts_route():
    return await get_public_shift_list()


@router.get("/employer/{user_id}", response_model=list[ShiftResponse])
async def list_employer_shifts_route(user_id: int):
    return await get_employer_shift_list(user_id)


@router.get("/employer/{user_id}/{shift_id}", response_model=ShiftResponse)
async def get_employer_shift_route(user_id: int, shift_id: int):
    return await get_employer_shift_details(user_id, shift_id)


@router.post("/employer/{user_id}", response_model=ShiftResponse, status_code=status.HTTP_201_CREATED)
async def create_employer_shift_route(user_id: int, data: UpsertShiftRequest):
    return await create_employer_shift(user_id, data)


@router.put("/employer/{user_id}/{shift_id}", response_model=ShiftResponse)
async def update_employer_shift_route(user_id: int, shift_id: int, data: UpsertShiftRequest):
    return await edit_employer_shift(user_id, shift_id, data)


@router.delete("/employer/{user_id}/{shift_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_employer_shift_route(user_id: int, shift_id: int):
    await remove_employer_shift(user_id, shift_id)
    return Response(status_code=status.HTTP_204_NO_CONTENT)