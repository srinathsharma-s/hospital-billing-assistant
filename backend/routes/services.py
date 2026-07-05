from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from database.connection import get_db
from services.service_service import (
    get_services, get_service, create_service, update_service, delete_service,
)
from schemas.service import ServiceCreate, ServiceUpdate, ServiceResponse

router = APIRouter(prefix="/services", tags=["Services"])


@router.get("", response_model=list[ServiceResponse])
def list_services(search: str = "", skip: int = 0, limit: int = 100, db: Session = Depends(get_db)):
    return get_services(db, skip, limit, search)


@router.get("/{service_id}", response_model=ServiceResponse)
def read_service(service_id: str, db: Session = Depends(get_db)):
    service = get_service(db, service_id)
    if not service:
        raise HTTPException(status_code=404, detail="Service not found")
    return service


@router.post("", response_model=ServiceResponse, status_code=201)
def add_service(data: ServiceCreate, db: Session = Depends(get_db)):
    return create_service(db, data)


@router.put("/{service_id}", response_model=ServiceResponse)
def edit_service(service_id: str, data: ServiceUpdate, db: Session = Depends(get_db)):
    service = update_service(db, service_id, data)
    if not service:
        raise HTTPException(status_code=404, detail="Service not found")
    return service


@router.delete("/{service_id}")
def remove_service(service_id: str, db: Session = Depends(get_db)):
    if not delete_service(db, service_id):
        raise HTTPException(status_code=404, detail="Service not found")
    return {"message": "Service deleted"}
