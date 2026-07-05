from pydantic import BaseModel, Field
from typing import Optional
from datetime import datetime


class PatientBase(BaseModel):
    name: str = Field(..., min_length=1, max_length=200)
    age: int = Field(..., gt=0, lt=150)
    gender: str = Field(..., pattern=r"^(Male|Female|Other)$")
    phone: str = Field(..., min_length=7, max_length=20)
    address: str = Field(..., min_length=1, max_length=500)


class PatientCreate(PatientBase):
    pass


class PatientUpdate(BaseModel):
    name: Optional[str] = Field(None, min_length=1, max_length=200)
    age: Optional[int] = Field(None, gt=0, lt=150)
    gender: Optional[str] = Field(None, pattern=r"^(Male|Female|Other)$")
    phone: Optional[str] = Field(None, min_length=7, max_length=20)
    address: Optional[str] = Field(None, min_length=1, max_length=500)


class PatientResponse(PatientBase):
    id: str
    created_at: datetime

    model_config = {"from_attributes": True}
