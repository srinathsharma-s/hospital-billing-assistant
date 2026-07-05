from pydantic import BaseModel, Field
from typing import Optional
from datetime import datetime


class ServiceBase(BaseModel):
    name: str = Field(..., min_length=1, max_length=200)
    category: str = Field(..., pattern=r"^(Consultation|Room|Lab|Imaging|Medicine)$")
    price: float = Field(..., ge=0)


class ServiceCreate(ServiceBase):
    pass


class ServiceUpdate(BaseModel):
    name: Optional[str] = Field(None, min_length=1, max_length=200)
    category: Optional[str] = Field(None, pattern=r"^(Consultation|Room|Lab|Imaging|Medicine)$")
    price: Optional[float] = Field(None, ge=0)


class ServiceResponse(ServiceBase):
    id: str
    created_at: datetime

    model_config = {"from_attributes": True}
