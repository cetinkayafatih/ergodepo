from fastapi import APIRouter
from app.models.schemas import (
    ABCAnalysisRequest, ABCAnalysisResponse,
    RouteOptimizeRequest, RouteOptimizeResponse,
    SpaghettiRequest, SpaghettiResponse,
    SlottingRequest, SlottingResponse,
    BatchingRequest, BatchingResponse,
)
from app.services.warehouse_optimizer import (
    abc_analysis,
    optimize_picking_route,
    spaghetti_analysis,
)
from app.services.slotting_optimizer import slotting_optimize
from app.services.ergo_batching import ergo_batching

router = APIRouter()


@router.post("/abc-analysis", response_model=ABCAnalysisResponse)
def perform_abc_analysis(req: ABCAnalysisRequest) -> ABCAnalysisResponse:
    """Urunlerin ABC (Pareto) analizini gerceklestirir."""
    products = [p.model_dump() for p in req.products]
    result = abc_analysis(products)
    return ABCAnalysisResponse(**result)


@router.post("/optimize-route", response_model=RouteOptimizeResponse)
def optimize_route(req: RouteOptimizeRequest) -> RouteOptimizeResponse:
    """Siparis toplama rotasini en kisa yol algoritmasi ile optimize eder."""
    result = optimize_picking_route(
        start=req.start.model_dump(),
        end=req.end.model_dump(),
        locations=[loc.model_dump() for loc in req.locations],
    )
    return RouteOptimizeResponse(**result)


@router.post("/spaghetti-analysis", response_model=SpaghettiResponse)
def analyze_spaghetti(req: SpaghettiRequest) -> SpaghettiResponse:
    """Calisan hareket verilerini analiz ederek spagetti diyagrami verileri olusturur."""
    paths = [p.model_dump() for p in req.paths]
    result = spaghetti_analysis(
        paths=paths,
        grid_width=req.grid_width,
        grid_height=req.grid_height,
    )
    return SpaghettiResponse(**result)


@router.post("/slotting-optimize", response_model=SlottingResponse)
def optimize_slotting(req: SlottingRequest) -> SlottingResponse:
    """Urunlerin raf seviyelerini ergonomik ve verimlilik kriterlerine gore optimize eder."""
    products = [p.model_dump() for p in req.products]
    result = slotting_optimize(
        products=products,
        max_levels=req.max_levels,
        golden_zone_min=req.golden_zone_min,
        golden_zone_max=req.golden_zone_max,
    )
    return SlottingResponse(**result)


@router.post("/batching/optimize", response_model=BatchingResponse)
def optimize_batching(req: BatchingRequest) -> BatchingResponse:
    """Ergonomik-bilincli siparis harmanlama optimizasyonu."""
    items = [item.model_dump() for item in req.items]
    result = ergo_batching(
        items=items,
        max_batch_weight=req.max_batch_weight,
        max_items_per_batch=req.max_items_per_batch,
        worker_capacity_lifts_per_hour=req.worker_capacity_lifts_per_hour,
    )
    return BatchingResponse(**result)
