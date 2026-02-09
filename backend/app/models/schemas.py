from pydantic import BaseModel, Field
from typing import Literal
from enum import Enum


# ==========================================
# REBA Schemas
# ==========================================

class REBARequest(BaseModel):
    trunk_score: int = Field(ge=1, le=5, description="Govde skoru (1-5)")
    neck_score: int = Field(ge=1, le=3, description="Boyun skoru (1-3)")
    leg_score: int = Field(ge=1, le=4, description="Bacak skoru (1-4)")
    upper_arm_score: int = Field(ge=1, le=6, description="Ust kol skoru (1-6)")
    forearm_score: int = Field(ge=1, le=2, description="Onkol skoru (1-2)")
    wrist_score: int = Field(ge=1, le=3, description="Bilek skoru (1-3)")
    load_force: int = Field(ge=0, le=3, description="Yuk/kuvvet skoru (0-3)")
    coupling: int = Field(ge=0, le=3, description="Kavrama skoru (0-3)")
    # Activity booleans
    activity_static: bool = False
    activity_repetitive: bool = False
    activity_rapid_change: bool = False
    # Adjustment booleans
    trunk_twist: bool = False
    trunk_side_bend: bool = False
    neck_twist: bool = False
    neck_side_bend: bool = False
    shoulder_raised: bool = False
    upper_arm_abducted: bool = False
    arm_supported: bool = False
    wrist_bent_twisted: bool = False


class REBAResponse(BaseModel):
    score_a: int
    score_b: int
    score_c: int
    final_score: int
    risk_level: str
    risk_level_key: str
    action_required: str
    activity_score: int
    adjusted_trunk_score: int
    adjusted_neck_score: int
    adjusted_upper_arm_score: int
    adjusted_wrist_score: int


# ==========================================
# RULA Schemas
# ==========================================

class RULARequest(BaseModel):
    upper_arm_score: int = Field(ge=1, le=6)
    forearm_score: int = Field(ge=1, le=3)
    wrist_score: int = Field(ge=1, le=4)
    wrist_twist_score: int = Field(ge=1, le=2)
    neck_score: int = Field(ge=1, le=6)
    trunk_score: int = Field(ge=1, le=6)
    leg_score: int = Field(ge=1, le=2)
    muscle_use: int = Field(ge=0, le=1)
    force_load: int = Field(ge=0, le=3)
    # Adjustment booleans - Group A (Upper Limb)
    upper_arm_shoulder_raised: bool = False
    upper_arm_abducted: bool = False
    upper_arm_supported: bool = False
    forearm_midline_crossing: bool = False
    forearm_outside: bool = False
    wrist_deviation: bool = False
    # Adjustment booleans - Group B (Neck/Trunk)
    neck_twist: bool = False
    neck_side_bend: bool = False
    trunk_twist: bool = False
    trunk_side_bend: bool = False


class RULAResponse(BaseModel):
    wrist_arm_score: int
    neck_trunk_leg_score: int
    final_score: int
    risk_level: str
    risk_level_key: str
    action_level: int
    action_required: str
    adjusted_upper_arm_score: int
    adjusted_forearm_score: int
    adjusted_wrist_score: int
    adjusted_neck_score: int
    adjusted_trunk_score: int


# ==========================================
# NIOSH Schemas
# ==========================================

class CouplingQuality(str, Enum):
    good = "good"
    fair = "fair"
    poor = "poor"


class LiftDuration(str, Enum):
    short = "short"
    moderate = "moderate"
    long = "long"


class NIOSHRequest(BaseModel):
    load_weight: float = Field(gt=0, description="Yuk agirligi (kg)")
    horizontal_distance: float = Field(ge=25, le=63, description="Yatay mesafe (cm)")
    vertical_height: float = Field(ge=0, le=175, description="Dikey yukseklik (cm)")
    travel_distance: float = Field(ge=25, le=175, description="Kaldirma mesafesi (cm)")
    asymmetry_angle: float = Field(ge=0, le=135, description="Asimetri acisi (derece)")
    frequency: float = Field(ge=0.2, le=15, description="Kaldirma frekansi (kaldirma/dk)")
    duration: LiftDuration = Field(description="Sure kategorisi")
    coupling_quality: CouplingQuality = Field(description="Kavrama kalitesi")


class MultiplierDetail(BaseModel):
    name: str
    value: float
    formula: str
    warning: bool


class NIOSHResponse(BaseModel):
    HM: float
    VM: float
    DM: float
    AM: float
    FM: float
    CM: float
    RWL: float
    LI: float
    risk_level: str
    risk_level_key: str
    recommendation: str
    multiplier_details: list[MultiplierDetail]


# ==========================================
# NIOSH Origin/Destination Schemas
# ==========================================

class NIOSHPointParams(BaseModel):
    horizontal_distance: float = Field(ge=25, le=63, description="Yatay mesafe (cm)")
    vertical_height: float = Field(ge=0, le=175, description="Dikey yukseklik (cm)")
    asymmetry_angle: float = Field(ge=0, le=135, description="Asimetri acisi (derece)")


class NIOSHOriginDestRequest(BaseModel):
    load_weight: float = Field(gt=0, description="Yuk agirligi (kg)")
    origin: NIOSHPointParams
    destination: NIOSHPointParams
    frequency: float = Field(ge=0.2, le=15, description="Kaldirma frekansi (kaldirma/dk)")
    duration: LiftDuration = Field(description="Sure kategorisi")
    coupling_quality: CouplingQuality = Field(description="Kavrama kalitesi")


class NIOSHPointResponse(BaseModel):
    HM: float
    VM: float
    DM: float
    AM: float
    FM: float
    CM: float
    RWL: float
    LI: float
    multiplier_details: list[MultiplierDetail]


class NIOSHOriginDestResponse(BaseModel):
    origin: NIOSHPointResponse
    destination: NIOSHPointResponse
    controlling_rwl: float
    controlling_li: float
    controlling_point: str
    risk_level: str
    risk_level_key: str
    recommendation: str


# ==========================================
# NIOSH Composite (CLI) Schemas
# ==========================================

class NIOSHTaskInput(BaseModel):
    id: str
    task_name: str
    load_weight: float = Field(gt=0, description="Yuk agirligi (kg)")
    origin: NIOSHPointParams
    destination: NIOSHPointParams
    frequency: float = Field(ge=0.2, le=15, description="Kaldirma frekansi (kaldirma/dk)")
    duration: LiftDuration = Field(description="Sure kategorisi")
    coupling_quality: CouplingQuality = Field(description="Kavrama kalitesi")


class NIOSHCompositeRequest(BaseModel):
    tasks: list[NIOSHTaskInput]


class NIOSHCompositeTaskResult(BaseModel):
    task_id: str
    task_name: str
    STLI: float
    FILI: float
    controlling_li: float
    controlling_rwl: float


class NIOSHCompositeResponse(BaseModel):
    tasks: list[NIOSHCompositeTaskResult]
    CLI: float
    risk_level: str
    risk_level_key: str
    recommendation: str


# ==========================================
# ABC Analysis Schemas
# ==========================================

class ProductInput(BaseModel):
    id: str
    sku: str
    name: str
    annual_demand: float = Field(ge=0)
    unit_value: float = Field(ge=0)
    weight: float = Field(ge=0)


class ABCProduct(BaseModel):
    id: str
    sku: str
    name: str
    annual_demand: float
    unit_value: float
    weight: float
    total_value: float
    cumulative_percent: float
    abc_class: Literal["A", "B", "C"]


class ABCClassSummary(BaseModel):
    count: int
    value_percent: float


class ABCAnalysisRequest(BaseModel):
    products: list[ProductInput]


class ABCAnalysisResponse(BaseModel):
    products: list[ABCProduct]
    summary: dict[str, ABCClassSummary]


# ==========================================
# Route Optimization Schemas
# ==========================================

class LocationPoint(BaseModel):
    id: str
    label: str
    x: float
    y: float


class RouteOptimizeRequest(BaseModel):
    start: LocationPoint
    end: LocationPoint
    locations: list[LocationPoint]
    warehouse_width: float = 20.0
    warehouse_height: float = 15.0


class RouteWaypoint(BaseModel):
    x: float
    y: float
    location_id: str
    location_label: str
    order: int


class RouteOptimizeResponse(BaseModel):
    waypoints: list[RouteWaypoint]
    total_distance: float
    estimated_time_seconds: float
    algorithm: str


# ==========================================
# Spaghetti Analysis Schemas
# ==========================================

class PathPoint(BaseModel):
    x: float
    y: float
    timestamp: float = 0.0


class MovementPath(BaseModel):
    worker_id: str
    worker_name: str
    points: list[PathPoint]


class ZoneFrequency(BaseModel):
    zone: str
    frequency: int


class Bottleneck(BaseModel):
    location: str
    x: float
    y: float
    frequency: int


class SpaghettiRequest(BaseModel):
    paths: list[MovementPath]
    grid_width: int = 20
    grid_height: int = 15


class SpaghettiResponse(BaseModel):
    total_distance: float
    avg_distance_per_trip: float
    zone_frequencies: list[ZoneFrequency]
    bottlenecks: list[Bottleneck]
    movement_density: list[dict]


# ==========================================
# Integration Schemas
# ==========================================

class ProductPlacement(BaseModel):
    product_id: str
    product_name: str
    weight: float
    abc_class: Literal["A", "B", "C"]
    current_level: int  # shelf level (1=floor, 5=top)
    current_x: float
    current_y: float
    annual_demand: float


class ErgonomicLayoutRequest(BaseModel):
    products: list[ProductPlacement]
    packing_area_x: float = 0.0
    packing_area_y: float = 0.0
    max_levels: int = 5


class LayoutRecommendation(BaseModel):
    product_id: str
    product_name: str
    current_level: int
    recommended_level: int
    current_x: float
    current_y: float
    recommended_x: float
    recommended_y: float
    reason: str
    ergonomic_improvement: float


class ErgonomicLayoutResponse(BaseModel):
    recommendations: list[LayoutRecommendation]
    current_avg_risk: float
    projected_avg_risk: float
    improvement_percent: float


class RouteItem(BaseModel):
    product_name: str
    weight: float
    location_x: float
    location_y: float
    shelf_level: int
    quantity: int


class RouteErgonomicRequest(BaseModel):
    items: list[RouteItem]
    worker_height_cm: float = 170.0


class RouteErgonomicResponse(BaseModel):
    total_lifting_load: float
    avg_lifting_index: float
    max_lifting_index: float
    risk_level: str
    risk_level_key: str
    item_details: list[dict]
    recommendations: list[str]


class OptimizationReportRequest(BaseModel):
    products: list[ProductPlacement]
    movement_paths: list[MovementPath] = []
    packing_area_x: float = 0.0
    packing_area_y: float = 0.0


class ReportRecommendation(BaseModel):
    id: str
    description: str
    expected_improvement: float
    priority: Literal["high", "medium", "low"]
    category: Literal["layout", "ergonomic", "efficiency"]


class OptimizationReportResponse(BaseModel):
    current_state: dict
    recommendations: list[ReportRecommendation]
    expected_improvement: dict


# ==========================================
# OWAS Schemas
# ==========================================

class OWASRequest(BaseModel):
    back_position: int = Field(ge=1, le=4, description="Sirt pozisyonu (1-4)")
    arm_position: int = Field(ge=1, le=3, description="Kol pozisyonu (1-3)")
    leg_position: int = Field(ge=1, le=7, description="Bacak pozisyonu (1-7)")
    load_force: int = Field(ge=1, le=3, description="Yuk/kuvvet (1-3)")


class OWASResponse(BaseModel):
    action_category: int
    action_label: str
    action_description: str
    risk_level: str
    risk_level_key: str


# ==========================================
# OCRA Schemas
# ==========================================

class OCRARequest(BaseModel):
    task_duration_minutes: float = Field(gt=0, description="Tekrarli gorev suresi (dk)")
    shift_duration_minutes: float = Field(gt=0, description="Vardiya suresi (dk)")
    hours_without_recovery: float = Field(ge=0, le=8, description="Dinlenme olmadan gecen saat (0-8)")
    actions_per_minute: float = Field(ge=0, description="Dakikadaki aksiyon sayisi")
    dynamic_actions: bool = True
    average_force_score: float = Field(ge=0, le=10, description="Ortalama kuvvet skoru (Borg CR-10)")
    shoulder_score: int = Field(ge=0, le=8, description="Omuz posturu skoru (0-8)")
    elbow_score: int = Field(ge=0, le=8, description="Dirsek posturu skoru (0-8)")
    wrist_score: int = Field(ge=0, le=8, description="Bilek posturu skoru (0-8)")
    hand_grip_score: int = Field(ge=0, le=8, description="El kavrama skoru (0-8)")
    vibration: bool = False
    compression: bool = False
    cold_temperature: bool = False
    gloves: bool = False
    slippery_grip: bool = False
    sudden_movements: bool = False
    rhythm_determined: bool = False


class OCRAResponse(BaseModel):
    recovery_multiplier: float
    frequency_multiplier: float
    force_multiplier: float
    posture_multiplier: float
    additional_multiplier: float
    duration_multiplier: float
    checklist_score: float
    risk_level: str
    risk_level_key: str
    risk_description: str


# ==========================================
# Snook (Liberty Mutual MMH) Schemas
# ==========================================

class SnookRequest(BaseModel):
    task_type: Literal["push", "pull", "carry", "lower"] = Field(description="Gorev tipi")
    gender: Literal["male", "female"] = Field(description="Cinsiyet")
    population_percentile: Literal[75, 90] = Field(default=75, description="Nufus yuzdeligi")
    # Push/Pull
    initial_force: float = Field(default=0, ge=0, description="Baslangic kuvveti (N)")
    sustained_force: float = Field(default=0, ge=0, description="Surekli kuvvet (N)")
    push_pull_distance: float = Field(default=0, ge=0, description="Mesafe (m)")
    hand_height: float = Field(default=100, ge=50, le=150, description="El yuksekligi (cm)")
    frequency_per_minute: float = Field(default=0.2, ge=0, description="Frekans (gorev/dk)")
    # Carry
    carry_weight: float = Field(default=0, ge=0, description="Tasima agirligi (kg)")
    carry_distance: float = Field(default=4, ge=0, description="Tasima mesafesi (m)")
    carry_frequency: float = Field(default=12, ge=0, description="Tasima frekansi (tasima/saat)")
    carry_hand_height: float = Field(default=75, ge=50, le=150, description="Tasima el yuksekligi (cm)")
    # Lower
    lower_weight: float = Field(default=0, ge=0, description="Indirme agirligi (kg)")
    floor_to_knuckle: float = Field(default=75, ge=0, le=180, description="Indirme yuksekligi (cm)")
    lower_frequency: float = Field(default=12, ge=0, description="Indirme frekansi (indirme/saat)")


class SnookParameter(BaseModel):
    label: str
    value: str


class SnookResponse(BaseModel):
    task_type: str
    task_type_label: str
    design_limit: float
    design_limit_unit: str
    actual_value: float
    actual_value_unit: str
    risk_index: float
    risk_level: str
    risk_level_key: str
    acceptable: bool
    recommendations: list[str]
    parameters: list[SnookParameter]


# ==========================================
# Slotting Optimization Schemas
# ==========================================

class SlottingProduct(BaseModel):
    id: str
    name: str
    sku: str
    weight: float = Field(ge=0, description="Urun agirligi (kg)")
    abc_class: Literal["A", "B", "C"]
    annual_demand: float = Field(ge=0)
    current_level: int = Field(ge=1, le=5, description="Mevcut raf seviyesi (1=alt, 5=ust)")


class SlottingRequest(BaseModel):
    products: list[SlottingProduct]
    max_levels: int = Field(default=5, ge=2, le=10, description="Maksimum raf seviyesi")
    golden_zone_min: int = Field(default=2, description="Altin zon alt sinir (raf seviyesi)")
    golden_zone_max: int = Field(default=3, description="Altin zon ust sinir (raf seviyesi)")


class SlottingProductResult(BaseModel):
    product_id: str
    product_name: str
    weight: float
    abc_class: str
    current_level: int
    recommended_level: int
    priority_score: float
    reason: str


class SlottingResponse(BaseModel):
    products: list[SlottingProductResult]
    current_avg_ergo_score: float
    optimized_avg_ergo_score: float
    improvement_percent: float
    summary: dict


# ==========================================
# Strain Index (JSI) Schemas
# ==========================================

class StrainIndexRequest(BaseModel):
    intensity_of_exertion: int = Field(ge=1, le=5, description="Efor yogunlugu (1-5)")
    duration_of_exertion_percent: float = Field(ge=0, le=100, description="Efor suresi yuzde (0-100)")
    efforts_per_minute: float = Field(ge=0, description="Dakikadaki efor sayisi")
    hand_wrist_posture: int = Field(ge=1, le=5, description="El/bilek posturu (1-5)")
    speed_of_work: int = Field(ge=1, le=5, description="Is hizi (1-5)")
    duration_per_day_hours: float = Field(ge=0, le=12, description="Gunluk sure (saat)")


class StrainIndexResponse(BaseModel):
    intensity_multiplier: float
    duration_multiplier: float
    efforts_multiplier: float
    posture_multiplier: float
    speed_multiplier: float
    day_duration_multiplier: float
    strain_index: float
    risk_level: str
    risk_level_key: str
    risk_description: str


# ==========================================
# QEC (Quick Exposure Check) Schemas
# ==========================================

class QECRequest(BaseModel):
    # Observer inputs
    back_posture: int = Field(ge=1, le=3, description="Sirt posturu (1-3)")
    back_movement: int = Field(ge=1, le=3, description="Sirt hareketi (1-3)")
    shoulder_arm_posture: int = Field(ge=1, le=3, description="Omuz/kol posturu (1-3)")
    shoulder_arm_movement: int = Field(ge=1, le=3, description="Omuz/kol hareketi (1-3)")
    wrist_hand_posture: int = Field(ge=1, le=2, description="Bilek/el posturu (1-2)")
    wrist_hand_movement: int = Field(ge=1, le=3, description="Bilek/el hareketi (1-3)")
    neck_posture: int = Field(ge=1, le=3, description="Boyun posturu (1-3)")
    # Worker inputs
    max_weight_handled: int = Field(ge=1, le=4, description="Maks agirlik (1-4)")
    task_duration_per_day: int = Field(ge=1, le=3, description="Gorev suresi (1-3)")
    max_force_hand: int = Field(ge=1, le=3, description="Maks el kuvveti (1-3)")
    visual_demand: int = Field(ge=1, le=2, description="Gorsel talep (1-2)")
    driving: int = Field(ge=1, le=4, description="Arac kullanma (1-4)")
    vibration: int = Field(ge=1, le=4, description="Titresim (1-4)")
    work_pace: int = Field(ge=1, le=3, description="Is temposu (1-3)")
    stress_level: int = Field(ge=1, le=3, description="Stres seviyesi (1-3)")


class QECResponse(BaseModel):
    back_score: int
    back_max_score: int
    shoulder_arm_score: int
    shoulder_arm_max_score: int
    wrist_hand_score: int
    wrist_hand_max_score: int
    neck_score: int
    neck_max_score: int
    driving_score: int
    vibration_score: int
    work_pace_score: int
    stress_score: int
    total_score: int
    max_possible_score: int
    exposure_percent: int
    risk_level: str
    risk_level_key: str
    risk_description: str


# ==========================================
# Ergo-Aware Batching Schemas
# ==========================================

class BatchOrderItem(BaseModel):
    order_id: str
    product_name: str
    weight: float = Field(ge=0, description="Urun agirligi (kg)")
    location_x: float
    location_y: float
    shelf_level: int = Field(ge=1, le=5, description="Raf seviyesi")
    quantity: int = Field(ge=1, description="Adet")


class BatchingRequest(BaseModel):
    items: list[BatchOrderItem]
    max_batch_weight: float = Field(default=23, gt=0, description="Maks batch agirligi (kg)")
    max_items_per_batch: int = Field(default=10, ge=1, description="Maks batch urun sayisi")
    worker_capacity_lifts_per_hour: int = Field(default=60, ge=1, description="Calisan saatlik kaldirma kapasitesi")


class BatchResult(BaseModel):
    batch_id: int
    items: list[BatchOrderItem]
    total_weight: float
    total_items: int
    lift_count: int
    ergo_score: float
    walking_distance: float


class BatchingResponse(BaseModel):
    batches: list[BatchResult]
    total_batches: int
    avg_ergo_score: float
    total_walking_distance: float
    total_lifts: int
    recommendation: str
