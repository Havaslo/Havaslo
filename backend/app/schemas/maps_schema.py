from pydantic import BaseModel


class MapsConfigResponse(BaseModel):
    yandex_maps_api_key: str
