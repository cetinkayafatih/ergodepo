"""QEC (Quick Exposure Check) Calculator.

Based on: David, G., Woods, V., Li, G. & Buckle, P. (2008). The development of
the Quick Exposure Check (QEC) for assessing exposure to risk factors for
work-related musculoskeletal disorders. Applied Ergonomics, 39(1), 57-69.
"""


def _calculate_back_score(
    back_posture: int,
    back_movement: int,
    max_weight: int,
    task_duration: int,
) -> tuple[int, int]:
    """Back exposure score. Returns (score, max_score)."""
    posture_weight = [
        [2, 4, 6, 8],
        [4, 6, 8, 10],
        [6, 8, 10, 12],
    ]
    movement_duration = [
        [2, 4, 6],
        [4, 6, 8],
        [6, 8, 10],
    ]
    pw = posture_weight[min(back_posture - 1, 2)][min(max_weight - 1, 3)]
    md = movement_duration[min(back_movement - 1, 2)][min(task_duration - 1, 2)]
    return pw + md, 22


def _calculate_shoulder_score(
    shoulder_posture: int,
    shoulder_movement: int,
    max_weight: int,
    task_duration: int,
) -> tuple[int, int]:
    """Shoulder/arm exposure score. Returns (score, max_score)."""
    posture_weight = [
        [2, 4, 6, 8],
        [4, 6, 8, 10],
        [6, 8, 10, 12],
    ]
    movement_duration = [
        [2, 4, 6],
        [4, 6, 8],
        [6, 8, 10],
    ]
    pw = posture_weight[min(shoulder_posture - 1, 2)][min(max_weight - 1, 3)]
    md = movement_duration[min(shoulder_movement - 1, 2)][min(task_duration - 1, 2)]
    return pw + md, 22


def _calculate_wrist_score(
    wrist_posture: int,
    wrist_movement: int,
    max_force: int,
    task_duration: int,
) -> tuple[int, int]:
    """Wrist/hand exposure score. Returns (score, max_score)."""
    posture_force = [
        [2, 4, 6],
        [4, 6, 8],
    ]
    movement_duration = [
        [2, 4, 6],
        [4, 6, 8],
        [6, 8, 10],
    ]
    pf = posture_force[min(wrist_posture - 1, 1)][min(max_force - 1, 2)]
    md = movement_duration[min(wrist_movement - 1, 2)][min(task_duration - 1, 2)]
    return pf + md, 18


def _calculate_neck_score(
    neck_posture: int,
    visual_demand: int,
    task_duration: int,
) -> tuple[int, int]:
    """Neck exposure score. Returns (score, max_score)."""
    posture_visual = [
        [2, 4],
        [4, 6],
        [6, 8],
    ]
    duration_add = [2, 4, 6]
    pv = posture_visual[min(neck_posture - 1, 2)][min(visual_demand - 1, 1)]
    d = duration_add[min(task_duration - 1, 2)]
    return pv + d, 14


def calculate_qec(
    back_posture: int,
    back_movement: int,
    shoulder_arm_posture: int,
    shoulder_arm_movement: int,
    wrist_hand_posture: int,
    wrist_hand_movement: int,
    neck_posture: int,
    max_weight_handled: int,
    task_duration_per_day: int,
    max_force_hand: int,
    visual_demand: int,
    driving: int,
    vibration: int,
    work_pace: int,
    stress_level: int,
) -> dict:
    """Calculate QEC exposure assessment.

    Args:
        back_posture: Observer back posture rating (1-3).
        back_movement: Observer back movement rating (1-3).
        shoulder_arm_posture: Observer shoulder/arm posture (1-3).
        shoulder_arm_movement: Observer shoulder/arm movement (1-3).
        wrist_hand_posture: Observer wrist/hand posture (1-2).
        wrist_hand_movement: Observer wrist/hand movement (1-3).
        neck_posture: Observer neck posture (1-3).
        max_weight_handled: Worker max weight (1-4).
        task_duration_per_day: Worker task duration (1-3).
        max_force_hand: Worker max hand force (1-3).
        visual_demand: Worker visual demand (1-2).
        driving: Worker driving exposure (1-4).
        vibration: Worker vibration exposure (1-4).
        work_pace: Worker work pace difficulty (1-3).
        stress_level: Worker stress level (1-3).

    Returns:
        Dictionary with body region scores, total, exposure %, and risk.
    """
    back_score, back_max = _calculate_back_score(
        back_posture, back_movement, max_weight_handled, task_duration_per_day
    )
    shoulder_score, shoulder_max = _calculate_shoulder_score(
        shoulder_arm_posture, shoulder_arm_movement, max_weight_handled, task_duration_per_day
    )
    wrist_score, wrist_max = _calculate_wrist_score(
        wrist_hand_posture, wrist_hand_movement, max_force_hand, task_duration_per_day
    )
    neck_score, neck_max = _calculate_neck_score(
        neck_posture, visual_demand, task_duration_per_day
    )

    total_score = back_score + shoulder_score + wrist_score + neck_score
    max_possible = back_max + shoulder_max + wrist_max + neck_max
    exposure_percent = round((total_score / max_possible) * 100)

    if exposure_percent < 40:
        risk_level = "Kabul Edilebilir"
        risk_level_key = "low"
        risk_description = "Maruziyet kabul edilebilir seviyede."
    elif exposure_percent < 50:
        risk_level = "Dusuk Maruziyet"
        risk_level_key = "medium"
        risk_description = "Dusuk-orta seviye maruziyet. Iyilestirme onerilir."
    elif exposure_percent < 70:
        risk_level = "Yuksek Maruziyet"
        risk_level_key = "high"
        risk_description = "Yuksek maruziyet. Is istasyonunda degisiklik yapilmali."
    else:
        risk_level = "Cok Yuksek Maruziyet"
        risk_level_key = "very_high"
        risk_description = "Cok yuksek maruziyet. Acil aksiyon gerekli."

    return {
        "back_score": back_score,
        "back_max_score": back_max,
        "shoulder_arm_score": shoulder_score,
        "shoulder_arm_max_score": shoulder_max,
        "wrist_hand_score": wrist_score,
        "wrist_hand_max_score": wrist_max,
        "neck_score": neck_score,
        "neck_max_score": neck_max,
        "driving_score": driving,
        "vibration_score": vibration,
        "work_pace_score": work_pace,
        "stress_score": stress_level,
        "total_score": total_score,
        "max_possible_score": max_possible,
        "exposure_percent": exposure_percent,
        "risk_level": risk_level,
        "risk_level_key": risk_level_key,
        "risk_description": risk_description,
    }
