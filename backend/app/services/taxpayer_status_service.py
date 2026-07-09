from __future__ import annotations

from typing import Any

import httpx
from fastapi import HTTPException

from app.config.settings import settings
from app.schemas.taxpayer_status_schema import TaxpayerStatusResponse

DATANEWTON_URL = "https://api.datanewton.ru/v1/taxpayerStatuses"


def _normalize_status(payload: dict[str, Any], inn: str) -> TaxpayerStatusResponse:
    candidate_keys = [
        "status",
        "taxpayerStatus",
        "selfEmployedStatus",
        "result",
        "state",
    ]
    raw_status = next((payload.get(key) for key in candidate_keys if payload.get(key) is not None), None)
    raw_status_text = str(raw_status).strip() if raw_status is not None else ""
    lowered = raw_status_text.lower()

    is_active = any(
        token in lowered
        for token in ("active", "valid", "registered", "self-employed", "самозан", "yes", "true")
    )
    is_inactive = any(
        token in lowered
        for token in ("inactive", "not", "none", "revoked", "stopped", "false", "нет")
    )

    if is_active and not is_inactive:
        status = "active"
        title = "Самозанятость активна"
        description = "Статус самозанятого подтверждён по указанному ИНН."
    elif raw_status_text:
        status = "inactive"
        title = "Самозанятость не подтверждена"
        description = "По указанному ИНН активный статус самозанятости не найден."
    else:
        status = "unknown"
        title = "Статус неизвестен"
        description = "Сервис не вернул понятный статус по указанному ИНН."

    details = payload.get("message") or payload.get("description") or payload.get("comment")

    return TaxpayerStatusResponse(
        inn=inn,
        status=status,
        title=title,
        description=str(details) if details else description,
        raw_status=raw_status_text or None,
    )


async def fetch_taxpayer_status(inn: str) -> TaxpayerStatusResponse:
    if not settings.datanewton_api_key:
        raise HTTPException(status_code=503, detail="DATANEWTON_API_KEY is not configured")

    try:
        async with httpx.AsyncClient(timeout=15.0) as client:
            response = await client.post(
                DATANEWTON_URL,
                params={"key": settings.datanewton_api_key},
                json={"inns": [inn]},
            )
    except httpx.HTTPError as exc:
        raise HTTPException(status_code=502, detail="Не удалось связаться с сервисом проверки ИНН") from exc

    if response.status_code >= 400:
        raise HTTPException(status_code=502, detail="Сервис проверки ИНН временно недоступен")

    try:
        data = response.json()
    except ValueError as exc:
        raise HTTPException(status_code=502, detail="Сервис проверки ИНН вернул некорректный ответ") from exc

    if isinstance(data, list) and data:
        payload = data[0]
    elif isinstance(data, dict):
        if isinstance(data.get("data"), list) and data["data"]:
            payload = data["data"][0]
        elif isinstance(data.get("results"), list) and data["results"]:
            payload = data["results"][0]
        else:
            payload = data
    else:
        payload = {}

    if not isinstance(payload, dict):
        payload = {}

    return _normalize_status(payload, inn)