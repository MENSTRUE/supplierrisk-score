from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.api.routes import health, supplier
from app.core.config import settings
from app.inference.engine import SupplierRiskEngine
from app.services.supplier_service import SupplierService


@asynccontextmanager
async def lifespan(app: FastAPI):
    engine = SupplierRiskEngine(
        models_dir=settings.models_path,
        default_threshold=settings.risk_threshold,
    )
    engine.load()
    app.state.service = SupplierService(engine=engine, reports_dir=settings.reports_path)
    yield


app = FastAPI(
    title="SupplierRisk Score API",
    description="Day 79/100 — Pre-Shipment Delivery & Supplier Risk Engine (ONNX CPU)",
    version="1.0.0",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origin_list,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(health.router)
app.include_router(supplier.router)
