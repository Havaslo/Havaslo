from pydantic import BaseModel


class UploadResponse(BaseModel):
    url: str
    original_filename: str
    content_type: str
    size: int
