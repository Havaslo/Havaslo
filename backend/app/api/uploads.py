from fastapi import APIRouter, File, UploadFile, status

from app.schemas.uploads_schema import UploadResponse
from app.services.uploads_service import save_image_upload

router = APIRouter(prefix="/api/uploads", tags=["uploads"])


@router.post("/image", response_model=UploadResponse, status_code=status.HTTP_201_CREATED)
async def upload_image_route(file: UploadFile = File(...)):
    return await save_image_upload(file)
