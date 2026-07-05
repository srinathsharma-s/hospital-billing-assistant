from sqlalchemy.orm import Session
from models.invoice import Invoice, InvoiceItem
from models.patient import Patient
from models.service import Service
from schemas.invoice import InvoiceCreate, InvoiceUpdate


def get_invoices(db: Session, skip: int = 0, limit: int = 100):
    return db.query(Invoice).order_by(Invoice.created_at.desc()).offset(skip).limit(limit).all()


def get_invoice(db: Session, invoice_id: str):
    return db.query(Invoice).filter(Invoice.id == invoice_id).first()


def create_invoice(db: Session, data: InvoiceCreate):
    patient = db.query(Patient).filter(Patient.id == data.patient_id).first()
    if not patient:
        raise ValueError("Patient not found")

    subtotal = 0.0
    items_to_create = []

    for item_data in data.items:
        service = db.query(Service).filter(Service.id == item_data.service_id).first()
        if not service:
            raise ValueError(f"Service {item_data.service_id} not found")
        item_total = float(service.price) * item_data.quantity
        subtotal += item_total
        items_to_create.append({
            "service_id": item_data.service_id,
            "quantity": item_data.quantity,
            "price": float(service.price),
        })

    tax = subtotal * (data.tax_percent / 100)
    total = (subtotal + tax) - data.discount

    invoice = Invoice(
        patient_id=data.patient_id,
        subtotal=round(subtotal, 2),
        tax=round(tax, 2),
        discount=round(data.discount, 2),
        total=round(total, 2),
    )
    db.add(invoice)
    db.flush()

    for item_dict in items_to_create:
        item = InvoiceItem(invoice_id=invoice.id, **item_dict)
        db.add(item)

    db.commit()
    db.refresh(invoice)
    return invoice


def update_invoice_status(db: Session, invoice_id: str, data: InvoiceUpdate):
    invoice = get_invoice(db, invoice_id)
    if not invoice:
        return None
    if data.payment_status:
        invoice.payment_status = data.payment_status
    db.commit()
    db.refresh(invoice)
    return invoice


def delete_invoice(db: Session, invoice_id: str):
    invoice = get_invoice(db, invoice_id)
    if not invoice:
        return False
    db.delete(invoice)
    db.commit()
    return True


def get_dashboard_stats(db: Session):
    total_invoices = db.query(Invoice).count()
    total_patients = db.query(Patient).count()
    total_revenue = sum(float(i.total) for i in db.query(Invoice).all())
    recent_invoices = (
        db.query(Invoice)
        .order_by(Invoice.created_at.desc())
        .limit(5)
        .all()
    )
    return {
        "total_invoices": total_invoices,
        "total_patients": total_patients,
        "total_revenue": round(total_revenue, 2),
        "recent_invoices": recent_invoices,
    }
