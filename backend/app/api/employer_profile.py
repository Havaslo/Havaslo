from fastapi import APIRouter, status

from app.schemas.employer_profile_schema import (
    EmployerLocationResponse,
    EmployerProfileResponse,
    UpdateEmployerProfileRequest,
    UpsertEmployerLocationRequest,
)
from app.services.employer_profile_service import (
    add_employer_location,
    edit_employer_location,
    get_employer_profile_details,
    save_employer_profile,
)

router = APIRouter(prefix="/api/employer/profile", tags=["employer-profile"])


@router.get("/{user_id}", response_model=EmployerProfileResponse)
async def get_employer_profile_route(user_id: int):
    return await get_employer_profile_details(user_id)


@router.put("/{user_id}", response_model=EmployerProfileResponse)
async def update_employer_profile_route(user_id: int, data: UpdateEmployerProfileRequest):
    return await save_employer_profile(user_id, data)


@router.post("/{user_id}/locations", response_model=EmployerLocationResponse, status_code=status.HTTP_201_CREATED)
async def create_employer_location_route(user_id: int, data: UpsertEmployerLocationRequest):
    return await add_employer_location(user_id, data)


@router.put("/{user_id}/locations/{location_id}", response_model=EmployerLocationResponse)
async def update_employer_location_route(user_id: int, location_id: int, data: UpsertEmployerLocationRequest):
    return await edit_employer_location(user_id, location_id, data)