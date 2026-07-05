from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from database.connection import Base, engine
from models.patient import Patient
from models.service import Service
from models.invoice import Invoice, InvoiceItem
from routes.patients import router as patients_router
from routes.services import router as services_router
from routes.invoices import router as invoices_router

Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="Hospital Billing Assistant",
    description="Backend API for hospital billing management",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(patients_router, prefix="/api")
app.include_router(services_router, prefix="/api")
app.include_router(invoices_router, prefix="/api")


@app.get("/api/health")
def health_check():
    return {"status": "ok", "message": "Hospital Billing API is running"}
