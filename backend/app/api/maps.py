from fastapi import APIRouter, HTTPException

from app.config.settings import settings
from app.schemas.maps_schema import MapsConfigResponse

router = APIRouter(prefix="/api/maps", tags=["maps"])


@router.get("/config", response_model=MapsConfigResponse)
async def get_maps_config():
    if not settings.active_yandex_maps_api_key:
        raise HTTPException(status_code=503, detail="Yandex Maps key is not configured")

    return MapsConfigResponse(yandex_maps_api_key=settings.active_yandex_maps_api_key)
