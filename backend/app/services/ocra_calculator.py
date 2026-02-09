"""OCRA (Occupational Repetitive Action) Checklist Calculator Service

Based on: Occhipinti, E. (1998). Ergonomics, 41(9), 1290-1311.
ISO 11228-3 reference method for repetitive upper limb movements.
"""


def _get_recovery_multiplier(hours_without_recovery: float) -> float:
    """Recovery multiplier based on hours without adequate recovery in an 8h shift."""
    hours = max(0.0, min(8.0, hours_without_recovery))
    if hours <= 0:
        return 1.0
    if hours <= 1:
        return 1.0
    if hours <= 2:
        return 1.5
    if hours <= 3:
        return 2.0
    if hours <= 4:
        return 2.5
    if hours <= 5:
        return 3.0
    if hours <= 6:
        return 3.5
    if hours <= 7:
        return 4.0
    return 4.5


def _get_frequency_multiplier(actions_per_minute: float, dynamic: bool) -> float:
    """Frequency multiplier based on actions per minute and type."""
    apm = max(0.0, actions_per_minute)
    if dynamic:
        # Dynamic (repetitive) actions
        if apm <= 20:
            return 0
        if apm <= 30:
            return 1
        if apm <= 40:
            return 3
        if apm <= 50:
            return 4
        if apm <= 60:
            return 6
        if apm <= 70:
            return 8
        return 10
    else:
        # Static (sustained) actions
        if apm <= 2.5:
            return 0
        if apm <= 5:
            return 2.5
        return 4.5


def _get_force_multiplier(borg_score: float) -> float:
    """Force multiplier based on Borg CR-10 subjective scale."""
    score = max(0.0, min(10.0, borg_score))
    if score <= 0.5:
        return 0
    if score <= 1:
        return 2
    if score <= 2:
        return 4
    if score <= 3:
        return 6
    if score <= 4:
        return 8
    if score <= 5:
        return 12
    if score <= 6:
        return 16
    if score <= 7:
        return 24
    return 32


def _get_posture_multiplier(
    shoulder: int, elbow: int, wrist: int, hand: int
) -> int:
    """Posture multiplier is the maximum of individual joint scores."""
    return max(shoulder, elbow, wrist, hand)


def _get_additional_multiplier(
    vibration: bool,
    compression: bool,
    cold_temperature: bool,
    gloves: bool,
    slippery_grip: bool,
    sudden_movements: bool,
    rhythm_determined: bool,
) -> int:
    """Sum of additional risk factor scores."""
    score = 0
    if vibration:
        score += 2
    if compression:
        score += 2
    if cold_temperature:
        score += 2
    if gloves:
        score += 1
    if slippery_grip:
        score += 1
    if sudden_movements:
        score += 1
    if rhythm_determined:
        score += 1
    return score


def _get_duration_multiplier(task_minutes: float, shift_minutes: float) -> float:
    """Duration multiplier based on the ratio of task time to shift time."""
    if shift_minutes <= 0:
        return 1.0
    ratio = task_minutes / shift_minutes
    if ratio <= 0.33:
        return 0.5
    if ratio <= 0.50:
        return 0.65
    if ratio <= 0.67:
        return 0.75
    if ratio <= 0.83:
        return 0.85
    if ratio <= 1.0:
        return 1.0
    return 1.5


def calculate_ocra(
    task_duration_minutes: float,
    shift_duration_minutes: float,
    hours_without_recovery: float,
    actions_per_minute: float,
    dynamic_actions: bool,
    average_force_score: float,
    shoulder_score: int,
    elbow_score: int,
    wrist_score: int,
    hand_grip_score: int,
    vibration: bool,
    compression: bool,
    cold_temperature: bool,
    gloves: bool,
    slippery_grip: bool,
    sudden_movements: bool,
    rhythm_determined: bool,
) -> dict:
    """Calculate the OCRA Checklist score and risk classification.

    Args:
        task_duration_minutes: Duration of the repetitive task (minutes).
        shift_duration_minutes: Total shift duration (minutes).
        hours_without_recovery: Hours without adequate recovery (0-8).
        actions_per_minute: Actions per minute for the assessed arm.
        dynamic_actions: True if dynamic (repetitive), False if static.
        average_force_score: Subjective Borg CR-10 force score (0-10).
        shoulder_score: Shoulder posture score (0-8).
        elbow_score: Elbow posture score (0-8).
        wrist_score: Wrist posture score (0-8).
        hand_grip_score: Hand/grip posture score (0-8).
        vibration: Vibration exposure present.
        compression: Localized compression present.
        cold_temperature: Cold temperature exposure.
        gloves: Gloves interfering with dexterity.
        slippery_grip: Slippery or wet grip surface.
        sudden_movements: Sudden or jerky movements.
        rhythm_determined: Work rhythm determined by machine.

    Returns:
        Dictionary containing all multipliers, checklist_score,
        risk_level, risk_level_key, and risk_description.
    """
    recovery_multiplier = _get_recovery_multiplier(hours_without_recovery)
    frequency_multiplier = _get_frequency_multiplier(actions_per_minute, dynamic_actions)
    force_multiplier = _get_force_multiplier(average_force_score)
    posture_multiplier = _get_posture_multiplier(
        shoulder_score, elbow_score, wrist_score, hand_grip_score
    )
    additional_multiplier = _get_additional_multiplier(
        vibration, compression, cold_temperature,
        gloves, slippery_grip, sudden_movements, rhythm_determined,
    )
    duration_multiplier = _get_duration_multiplier(
        task_duration_minutes, shift_duration_minutes
    )

    # OCRA Checklist Score = (Recovery + Frequency + Force + Posture + Additional) x Duration
    raw_score = (
        recovery_multiplier
        + frequency_multiplier
        + force_multiplier
        + posture_multiplier
        + additional_multiplier
    )
    checklist_score = round(raw_score * duration_multiplier, 2)

    # Risk classification (Occhipinti 1998)
    if checklist_score <= 7.5:
        risk_level = "Optimal"
        risk_level_key = "negligible"
        risk_description = "Risk yok. Mevcut kosullar kabul edilebilir."
    elif checklist_score <= 11.0:
        risk_level = "Kabul Edilebilir"
        risk_level_key = "low"
        risk_description = (
            "Sinirda risk. Kontrol altinda tutulmali, iyilestirme onerilir."
        )
    elif checklist_score <= 14.0:
        risk_level = "Sinirda Risk"
        risk_level_key = "medium"
        risk_description = "Orta risk. Is istasyonu yeniden tasarlanmali."
    elif checklist_score <= 22.5:
        risk_level = "Yuksek Risk"
        risk_level_key = "high"
        risk_description = (
            "Yuksek risk. Hizli bir sekilde is tasarimi degistirilmeli."
        )
    else:
        risk_level = "Cok Yuksek Risk"
        risk_level_key = "very_high"
        risk_description = "Cok yuksek risk. Derhal mudahale gerekli."

    return {
        "recovery_multiplier": recovery_multiplier,
        "frequency_multiplier": frequency_multiplier,
        "force_multiplier": force_multiplier,
        "posture_multiplier": posture_multiplier,
        "additional_multiplier": additional_multiplier,
        "duration_multiplier": duration_multiplier,
        "checklist_score": checklist_score,
        "risk_level": risk_level,
        "risk_level_key": risk_level_key,
        "risk_description": risk_description,
    }
