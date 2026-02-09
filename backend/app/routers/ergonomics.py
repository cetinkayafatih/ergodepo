from fastapi import APIRouter
from app.models.schemas import (
    REBARequest, REBAResponse,
    RULARequest, RULAResponse,
    NIOSHRequest, NIOSHResponse,
    NIOSHOriginDestRequest, NIOSHOriginDestResponse,
    NIOSHCompositeRequest, NIOSHCompositeResponse,
    OWASRequest, OWASResponse,
    OCRARequest, OCRAResponse,
    SnookRequest, SnookResponse,
    StrainIndexRequest, StrainIndexResponse,
    QECRequest, QECResponse,
)
from app.services.reba_calculator import calculate_reba
from app.services.rula_calculator import calculate_rula
from app.services.niosh_calculator import (
    calculate_niosh,
    calculate_niosh_origin_destination,
    calculate_composite_niosh,
)
from app.services.owas_calculator import calculate_owas
from app.services.ocra_calculator import calculate_ocra
from app.services.snook_calculator import calculate_snook
from app.services.strain_index_calculator import calculate_strain_index
from app.services.qec_calculator import calculate_qec

router = APIRouter()


@router.post("/reba/calculate", response_model=REBAResponse)
def reba_calculate(req: REBARequest) -> REBAResponse:
    """REBA (Rapid Entire Body Assessment) hesaplamasi."""
    result = calculate_reba(
        trunk_score=req.trunk_score,
        neck_score=req.neck_score,
        leg_score=req.leg_score,
        upper_arm_score=req.upper_arm_score,
        forearm_score=req.forearm_score,
        wrist_score=req.wrist_score,
        load_force=req.load_force,
        coupling=req.coupling,
        activity_static=req.activity_static,
        activity_repetitive=req.activity_repetitive,
        activity_rapid_change=req.activity_rapid_change,
        trunk_twist=req.trunk_twist,
        trunk_side_bend=req.trunk_side_bend,
        neck_twist=req.neck_twist,
        neck_side_bend=req.neck_side_bend,
        shoulder_raised=req.shoulder_raised,
        upper_arm_abducted=req.upper_arm_abducted,
        arm_supported=req.arm_supported,
        wrist_bent_twisted=req.wrist_bent_twisted,
    )
    return REBAResponse(**result)


@router.post("/rula/calculate", response_model=RULAResponse)
def rula_calculate(req: RULARequest) -> RULAResponse:
    """RULA (Rapid Upper Limb Assessment) hesaplamasi."""
    result = calculate_rula(
        upper_arm_score=req.upper_arm_score,
        forearm_score=req.forearm_score,
        wrist_score=req.wrist_score,
        wrist_twist_score=req.wrist_twist_score,
        neck_score=req.neck_score,
        trunk_score=req.trunk_score,
        leg_score=req.leg_score,
        muscle_use=req.muscle_use,
        force_load=req.force_load,
        upper_arm_shoulder_raised=req.upper_arm_shoulder_raised,
        upper_arm_abducted=req.upper_arm_abducted,
        upper_arm_supported=req.upper_arm_supported,
        forearm_midline_crossing=req.forearm_midline_crossing,
        forearm_outside=req.forearm_outside,
        wrist_deviation=req.wrist_deviation,
        neck_twist=req.neck_twist,
        neck_side_bend=req.neck_side_bend,
        trunk_twist=req.trunk_twist,
        trunk_side_bend=req.trunk_side_bend,
    )
    return RULAResponse(**result)


@router.post("/niosh/calculate", response_model=NIOSHResponse)
def niosh_calculate(req: NIOSHRequest) -> NIOSHResponse:
    """NIOSH Kaldirma Denklemi hesaplamasi."""
    result = calculate_niosh(
        load_weight=req.load_weight,
        horizontal_distance=req.horizontal_distance,
        vertical_height=req.vertical_height,
        travel_distance=req.travel_distance,
        asymmetry_angle=req.asymmetry_angle,
        frequency=req.frequency,
        duration=req.duration.value,
        coupling_quality=req.coupling_quality.value,
    )
    return NIOSHResponse(**result)


@router.post("/niosh/origin-destination", response_model=NIOSHOriginDestResponse)
def niosh_origin_destination(req: NIOSHOriginDestRequest) -> NIOSHOriginDestResponse:
    """NIOSH Origin/Destination ayrimli kaldirma analizi."""
    result = calculate_niosh_origin_destination(
        load_weight=req.load_weight,
        origin_horizontal_distance=req.origin.horizontal_distance,
        origin_vertical_height=req.origin.vertical_height,
        origin_asymmetry_angle=req.origin.asymmetry_angle,
        destination_horizontal_distance=req.destination.horizontal_distance,
        destination_vertical_height=req.destination.vertical_height,
        destination_asymmetry_angle=req.destination.asymmetry_angle,
        frequency=req.frequency,
        duration=req.duration.value,
        coupling_quality=req.coupling_quality.value,
    )
    return NIOSHOriginDestResponse(**result)


@router.post("/niosh/composite", response_model=NIOSHCompositeResponse)
def niosh_composite(req: NIOSHCompositeRequest) -> NIOSHCompositeResponse:
    """NIOSH Kompozit Kaldirma Indeksi (CLI) hesaplamasi."""
    tasks = [
        {
            "id": t.id,
            "task_name": t.task_name,
            "load_weight": t.load_weight,
            "origin": {
                "horizontal_distance": t.origin.horizontal_distance,
                "vertical_height": t.origin.vertical_height,
                "asymmetry_angle": t.origin.asymmetry_angle,
            },
            "destination": {
                "horizontal_distance": t.destination.horizontal_distance,
                "vertical_height": t.destination.vertical_height,
                "asymmetry_angle": t.destination.asymmetry_angle,
            },
            "frequency": t.frequency,
            "duration": t.duration.value,
            "coupling_quality": t.coupling_quality.value,
        }
        for t in req.tasks
    ]
    result = calculate_composite_niosh(tasks)
    return NIOSHCompositeResponse(**result)


@router.post("/owas/calculate", response_model=OWASResponse)
def owas_calculate(req: OWASRequest) -> OWASResponse:
    """OWAS (Ovako Working Posture Analysis System) hesaplamasi."""
    result = calculate_owas(
        back_position=req.back_position,
        arm_position=req.arm_position,
        leg_position=req.leg_position,
        load_force=req.load_force,
    )
    return OWASResponse(**result)


@router.post("/ocra/calculate", response_model=OCRAResponse)
def ocra_calculate(req: OCRARequest) -> OCRAResponse:
    """OCRA Checklist (Occupational Repetitive Action) hesaplamasi."""
    result = calculate_ocra(
        task_duration_minutes=req.task_duration_minutes,
        shift_duration_minutes=req.shift_duration_minutes,
        hours_without_recovery=req.hours_without_recovery,
        actions_per_minute=req.actions_per_minute,
        dynamic_actions=req.dynamic_actions,
        average_force_score=req.average_force_score,
        shoulder_score=req.shoulder_score,
        elbow_score=req.elbow_score,
        wrist_score=req.wrist_score,
        hand_grip_score=req.hand_grip_score,
        vibration=req.vibration,
        compression=req.compression,
        cold_temperature=req.cold_temperature,
        gloves=req.gloves,
        slippery_grip=req.slippery_grip,
        sudden_movements=req.sudden_movements,
        rhythm_determined=req.rhythm_determined,
    )
    return OCRAResponse(**result)


@router.post("/snook/calculate", response_model=SnookResponse)
def snook_calculate(req: SnookRequest) -> SnookResponse:
    """Snook/Liberty Mutual Itme/Cekme/Tasima/Indirme degerlendirmesi."""
    result = calculate_snook(
        task_type=req.task_type,
        gender=req.gender,
        population_percentile=req.population_percentile,
        initial_force=req.initial_force,
        sustained_force=req.sustained_force,
        push_pull_distance=req.push_pull_distance,
        hand_height=req.hand_height,
        frequency_per_minute=req.frequency_per_minute,
        carry_weight=req.carry_weight,
        carry_distance=req.carry_distance,
        carry_frequency=req.carry_frequency,
        carry_hand_height=req.carry_hand_height,
        lower_weight=req.lower_weight,
        floor_to_knuckle=req.floor_to_knuckle,
        lower_frequency=req.lower_frequency,
    )
    return SnookResponse(**result)


@router.post("/strain-index/calculate", response_model=StrainIndexResponse)
def strain_index_calculate(req: StrainIndexRequest) -> StrainIndexResponse:
    """Strain Index (JSI) hesaplamasi - Moore & Garg (1995)."""
    result = calculate_strain_index(
        intensity_of_exertion=req.intensity_of_exertion,
        duration_of_exertion_percent=req.duration_of_exertion_percent,
        efforts_per_minute=req.efforts_per_minute,
        hand_wrist_posture=req.hand_wrist_posture,
        speed_of_work=req.speed_of_work,
        duration_per_day_hours=req.duration_per_day_hours,
    )
    return StrainIndexResponse(**result)


@router.post("/qec/calculate", response_model=QECResponse)
def qec_calculate(req: QECRequest) -> QECResponse:
    """QEC (Quick Exposure Check) hesaplamasi - David et al. (2008)."""
    result = calculate_qec(
        back_posture=req.back_posture,
        back_movement=req.back_movement,
        shoulder_arm_posture=req.shoulder_arm_posture,
        shoulder_arm_movement=req.shoulder_arm_movement,
        wrist_hand_posture=req.wrist_hand_posture,
        wrist_hand_movement=req.wrist_hand_movement,
        neck_posture=req.neck_posture,
        max_weight_handled=req.max_weight_handled,
        task_duration_per_day=req.task_duration_per_day,
        max_force_hand=req.max_force_hand,
        visual_demand=req.visual_demand,
        driving=req.driving,
        vibration=req.vibration,
        work_pace=req.work_pace,
        stress_level=req.stress_level,
    )
    return QECResponse(**result)
