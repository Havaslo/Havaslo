import secrets
from pathlib import Path

from fastapi import HTTPException, UploadFile, status


PROJECT_ROOT_DIR = Path(__file__).resolve().parents[3]
UPLOADS_DIR = PROJECT_ROOT_DIR / "data" / "uploads"
MAX_UPLOAD_SIZE = 10 * 1024 * 1024
ALLOWED_CONTENT_TYPES = {"image/jpeg", "image/png", "image/webp", "image/gif"}
EXTENSION_BY_CONTENT_TYPE = {
    "image/jpeg": ".jpg",
    "image/png": ".png",
    "image/webp": ".webp",
    "image/gif": ".gif",
}


async def save_image_upload(file: UploadFile) -> dict[str, str | int]:
    content_type = file.content_type or ""
    if content_type not in ALLOWED_CONTENT_TYPES:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Unsupported image type. Allowed: JPEG, PNG, WEBP, GIF",
        )

    content = await file.read()
    if not content:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Uploaded file is empty")

    if len(content) > MAX_UPLOAD_SIZE:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Uploaded file is too large")

    UPLOADS_DIR.mkdir(parents=True, exist_ok=True)
    extension = EXTENSION_BY_CONTENT_TYPE[content_type]
    filename = f"{secrets.token_hex(16)}{extension}"
    target_path = UPLOADS_DIR / filename
    target_path.write_bytes(content)

    return {
        "url": f"/uploads/{filename}",
        "original_filename": file.filename or filename,
        "content_type": content_type,
        "size": len(content),
    }
