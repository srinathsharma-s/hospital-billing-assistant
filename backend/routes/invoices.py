from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from database.connection import get_db
from services.invoice_service import (
    get_invoices, get_invoice, create_invoice, update_invoice_status, delete_invoice,
    get_dashboard_stats,
)
from schemas.invoice import InvoiceCreate, InvoiceUpdate, InvoiceResponse, InvoiceListResponse

router = APIRouter(prefix="/invoices", tags=["Invoices"])


@router.get("", response_model=list[InvoiceListResponse])
def list_invoices(skip: int = 0, limit: int = 100, db: Session = Depends(get_db)):
    invoices = get_invoices(db, skip, limit)
    result = []
    for inv in invoices:
        result.append({
            "id": inv.id,
            "patient_name": inv.patient.name if inv.patient else "Unknown",
            "total": float(inv.total),
            "payment_status": inv.payment_status,
            "created_at": inv.created_at,
        })
    return result


@router.get("/dashboard")
def dashboard(db: Session = Depends(get_db)):
    stats = get_dashboard_stats(db)
    recent = []
    for inv in stats["recent_invoices"]:
        recent.append({
            "id": inv.id,
            "patient_name": inv.patient.name if inv.patient else "Unknown",
            "total": float(inv.total),
            "payment_status": inv.payment_status,
            "created_at": inv.created_at,
        })
    return {
        "total_invoices": stats["total_invoices"],
        "total_patients": stats["total_patients"],
        "total_revenue": stats["total_revenue"],
        "recent_invoices": recent,
    }


@router.get("/{invoice_id}", response_model=InvoiceResponse)
def read_invoice(invoice_id: str, db: Session = Depends(get_db)):
    inv = get_invoice(db, invoice_id)
    if not inv:
        raise HTTPException(status_code=404, detail="Invoice not found")
    items = []
    for item in inv.items:
        items.append({
            "id": item.id,
            "service_id": item.service_id,
            "service_name": item.service.name if item.service else "Unknown",
            "category": item.service.category if item.service else "",
            "quantity": item.quantity,
            "price": float(item.price),
            "total": float(item.price) * item.quantity,
        })
    return {
        "id": inv.id,
        "patient_id": inv.patient_id,
        "patient_name": inv.patient.name if inv.patient else "Unknown",
        "subtotal": float(inv.subtotal),
        "tax": float(inv.tax),
        "discount": float(inv.discount),
        "total": float(inv.total),
        "payment_status": inv.payment_status,
        "created_at": inv.created_at,
        "items": items,
    }


@router.post("", status_code=201)
def add_invoice(data: InvoiceCreate, db: Session = Depends(get_db)):
    try:
        invoice = create_invoice(db, data)
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    return {"id": invoice.id, "message": "Invoice created"}


@router.put("/{invoice_id}")
def edit_invoice(invoice_id: str, data: InvoiceUpdate, db: Session = Depends(get_db)):
    invoice = update_invoice_status(db, invoice_id, data)
    if not invoice:
        raise HTTPException(status_code=404, detail="Invoice not found")
    return {"message": "Invoice updated"}


@router.delete("/{invoice_id}")
def remove_invoice(invoice_id: str, db: Session = Depends(get_db)):
    if not delete_invoice(db, invoice_id):
        raise HTTPException(status_code=404, detail="Invoice not found")
    return {"message": "Invoice deleted"}
