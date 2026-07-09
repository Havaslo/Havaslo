from fastapi import APIRouter

from app.schemas.worker_profile_schema import UpdateWorkerProfileRequest, WorkerProfileResponse
from app.services.worker_profile_service import get_worker_profile_details, save_worker_profile

router = APIRouter(prefix="/api/worker/profile", tags=["worker-profile"])


@router.get("/{user_id}", response_model=WorkerProfileResponse)
async def get_worker_profile_route(user_id: int):
    return await get_worker_profile_details(user_id)


@router.put("/{user_id}", response_model=WorkerProfileResponse)
async def update_worker_profile_route(user_id: int, data: UpdateWorkerProfileRequest):
    return await save_worker_profile(user_id, data)