from fastapi import APIRouter, HTTPException, Query

from app.config.settings import reload_settings

router = APIRouter(prefix="/api/address-suggestions", tags=["address-suggestions"])


@router.get("")
async def get_address_suggestions(query: str = Query(min_length=3, max_length=200)):
    current_settings = reload_settings()

    if not current_settings.datanewton_suggest_api_key:
        raise HTTPException(status_code=503, detail="Address suggest key is not configured")

    # The frontend uses this endpoint to decide whether the address suggestion
    # provider is configured and available. The actual external call is made
    # client-side because this prototype currently does not persist search
    # results server-side.
    return {
        "provider": "datanewton",
        "query": query,
        "api_key": current_settings.datanewton_suggest_api_key,
    }