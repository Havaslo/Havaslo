from fastapi import APIRouter, status

from app.schemas.auth_schema import LoginRequest, LoginResponse
from app.services.auth_service import login_with_phone

router = APIRouter(prefix="/api/auth", tags=["auth"])


@router.post("/login", response_model=LoginResponse, status_code=status.HTTP_200_OK)
async def login_route(data: LoginRequest):
    return await login_with_phone(data)