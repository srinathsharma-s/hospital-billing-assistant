from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from database.connection import get_db
from services.patient_service import (
    get_patients, get_patient, create_patient, update_patient, delete_patient,
)
from schemas.patient import PatientCreate, PatientUpdate, PatientResponse

router = APIRouter(prefix="/patients", tags=["Patients"])


@router.get("", response_model=list[PatientResponse])
def list_patients(skip: int = 0, limit: int = 100, db: Session = Depends(get_db)):
    return get_patients(db, skip, limit)


@router.get("/{patient_id}", response_model=PatientResponse)
def read_patient(patient_id: str, db: Session = Depends(get_db)):
    patient = get_patient(db, patient_id)
    if not patient:
        raise HTTPException(status_code=404, detail="Patient not found")
    return patient


@router.post("", response_model=PatientResponse, status_code=201)
def add_patient(data: PatientCreate, db: Session = Depends(get_db)):
    return create_patient(db, data)


@router.put("/{patient_id}", response_model=PatientResponse)
def edit_patient(patient_id: str, data: PatientUpdate, db: Session = Depends(get_db)):
    patient = update_patient(db, patient_id, data)
    if not patient:
        raise HTTPException(status_code=404, detail="Patient not found")
    return patient


@router.delete("/{patient_id}")
def remove_patient(patient_id: str, db: Session = Depends(get_db)):
    if not delete_patient(db, patient_id):
        raise HTTPException(status_code=404, detail="Patient not found")
    return {"message": "Patient deleted"}
