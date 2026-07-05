from pydantic import BaseModel, Field
from typing import Optional
from datetime import datetime


class InvoiceItemCreate(BaseModel):
    service_id: str
    quantity: int = Field(1, gt=0)
    price: float = Field(..., ge=0)


class InvoiceItemResponse(BaseModel):
    id: str
    service_id: str
    service_name: str
    category: str
    quantity: int
    price: float
    total: float

    model_config = {"from_attributes": True}


class InvoiceCreate(BaseModel):
    patient_id: str
    items: list[InvoiceItemCreate]
    tax_percent: float = Field(0, ge=0, le=100)
    discount: float = Field(0, ge=0)


class InvoiceResponse(BaseModel):
    id: str
    patient_id: str
    patient_name: str
    subtotal: float
    tax: float
    discount: float
    total: float
    payment_status: str
    created_at: datetime
    items: list[InvoiceItemResponse]

    model_config = {"from_attributes": True}


class InvoiceListResponse(BaseModel):
    id: str
    patient_name: str
    total: float
    payment_status: str
    created_at: datetime

    model_config = {"from_attributes": True}


class InvoiceUpdate(BaseModel):
    payment_status: Optional[str] = Field(None, pattern=r"^(Pending|Paid|Overdue)$")
