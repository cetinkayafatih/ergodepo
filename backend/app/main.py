from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.routers import ergonomics, warehouse, integration

app = FastAPI(
    title="ErgoDepo API",
    description="Ergonomi ve Depo Yonetimi Hesaplama API",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(ergonomics.router, prefix="/api/ergonomics", tags=["Ergonomi"])
app.include_router(warehouse.router, prefix="/api/warehouse", tags=["Depo"])
app.include_router(integration.router, prefix="/api/integration", tags=["Entegrasyon"])


@app.get("/api/health")
def health_check():
    return {"status": "ok", "service": "ErgoDepo API"}
