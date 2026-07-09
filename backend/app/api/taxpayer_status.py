from fastapi import APIRouter

from app.schemas.taxpayer_status_schema import TaxpayerStatusRequest, TaxpayerStatusResponse
from app.services.taxpayer_status_service import fetch_taxpayer_status

router = APIRouter(prefix="/api/taxpayer-status", tags=["taxpayer-status"])


@router.post("", response_model=TaxpayerStatusResponse)
async def taxpayer_status_route(data: TaxpayerStatusRequest):
    return await fetch_taxpayer_status(data.inn)