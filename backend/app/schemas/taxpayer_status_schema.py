from pydantic import BaseModel, Field


class TaxpayerStatusRequest(BaseModel):
    inn: str = Field(min_length=10, max_length=12)


class TaxpayerStatusResponse(BaseModel):
    inn: str
    status: str
    title: str
    description: str | None = None
    raw_status: str | None = None