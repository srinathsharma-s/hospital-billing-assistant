from sqlalchemy.orm import Session
from models.service import Service
from schemas.service import ServiceCreate, ServiceUpdate


def get_services(db: Session, skip: int = 0, limit: int = 100, search: str = ""):
    query = db.query(Service)
    if search:
        query = query.filter(Service.name.ilike(f"%{search}%"))
    return query.offset(skip).limit(limit).all()


def get_service(db: Session, service_id: str):
    return db.query(Service).filter(Service.id == service_id).first()


def create_service(db: Session, data: ServiceCreate):
    service = Service(**data.model_dump())
    db.add(service)
    db.commit()
    db.refresh(service)
    return service


def update_service(db: Session, service_id: str, data: ServiceUpdate):
    service = get_service(db, service_id)
    if not service:
        return None
    for key, value in data.model_dump(exclude_unset=True).items():
        setattr(service, key, value)
    db.commit()
    db.refresh(service)
    return service


def delete_service(db: Session, service_id: str):
    service = get_service(db, service_id)
    if not service:
        return False
    db.delete(service)
    db.commit()
    return True
