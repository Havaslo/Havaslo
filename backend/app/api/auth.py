from fastapi import APIRouter, HTTPException, status

from app.schemas.auth_schema import LoginRequest, LoginResponse
from app.services.auth_service import login_with_phone

router = APIRouter(prefix="/api/auth", tags=["auth"])


@router.post("/login", response_model=LoginResponse, status_code=status.HTTP_200_OK)
async def login_route(data: LoginRequest):
    try:
        return await login_with_phone(data)
    except RuntimeError as exc:
        if str(exc) == "Database pool is not connected":
            raise HTTPException(
                status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
                detail="Authentication service is temporarily unavailable",
            ) from exc
        raise