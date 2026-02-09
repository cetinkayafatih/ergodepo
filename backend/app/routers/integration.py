from fastapi import APIRouter
from app.models.schemas import (
    ErgonomicLayoutRequest, ErgonomicLayoutResponse,
    RouteErgonomicRequest, RouteErgonomicResponse,
    OptimizationReportRequest, OptimizationReportResponse,
)
from app.services.integration_service import (
    ergonomic_layout_optimization,
    route_ergonomic_score,
    generate_optimization_report,
)

router = APIRouter()


@router.post("/ergonomic-layout", response_model=ErgonomicLayoutResponse)
def suggest_ergonomic_layout(req: ErgonomicLayoutRequest) -> ErgonomicLayoutResponse:
    """Ergonomik depo yerlesim onerisi olusturur.

    Agir urunleri bel hizasina, sik kullanilanlari paketleme alanina yakin,
    hafif/seyrek urunleri ust raflara yerlestirmeyi onerir.
    """
    products = [p.model_dump() for p in req.products]
    result = ergonomic_layout_optimization(
        products=products,
        packing_area_x=req.packing_area_x,
        packing_area_y=req.packing_area_y,
        max_levels=req.max_levels,
    )
    return ErgonomicLayoutResponse(**result)


@router.post("/route-ergonomic-score", response_model=RouteErgonomicResponse)
def calculate_route_ergonomic_score(req: RouteErgonomicRequest) -> RouteErgonomicResponse:
    """Bir toplama rotasinin ergonomik risk skorunu hesaplar (NIOSH tabanli)."""
    items = [item.model_dump() for item in req.items]
    result = route_ergonomic_score(
        items=items,
        worker_height_cm=req.worker_height_cm,
    )
    return RouteErgonomicResponse(**result)


@router.post("/optimization-report", response_model=OptimizationReportResponse)
def create_optimization_report(req: OptimizationReportRequest) -> OptimizationReportResponse:
    """Entegre optimizasyon raporu olusturur.

    Mevcut durum analizi, iyilestirme onerileri ve beklenen iyilestirme
    metriklerini icerir.
    """
    products = [p.model_dump() for p in req.products]
    movement_paths = [p.model_dump() for p in req.movement_paths] if req.movement_paths else None
    result = generate_optimization_report(
        products=products,
        movement_paths=movement_paths,
        packing_area_x=req.packing_area_x,
        packing_area_y=req.packing_area_y,
    )
    return OptimizationReportResponse(**result)
