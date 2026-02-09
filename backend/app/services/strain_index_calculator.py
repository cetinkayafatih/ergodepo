"""Strain Index (SI) / Job Strain Index (JSI) Calculator.

Based on: Moore, J.S. & Garg, A. (1995). The Strain Index: A proposed method
to analyze jobs for risk of distal upper extremity disorders.
AIHA Journal, 56(5), 443-458.
"""


def _get_intensity_multiplier(rating: int) -> float:
    """Intensity of Exertion multiplier (IE)."""
    mapping = {1: 1.0, 2: 3.0, 3: 6.0, 4: 9.0, 5: 13.0}
    return mapping.get(min(max(rating, 1), 5), 1.0)


def _get_duration_multiplier(percent: float) -> float:
    """Duration of Exertion multiplier (DE)."""
    p = max(0.0, min(100.0, percent))
    if p < 10:
        return 0.5
    if p < 30:
        return 1.0
    if p < 50:
        return 1.5
    if p < 80:
        return 2.0
    return 3.0


def _get_efforts_multiplier(efforts_per_min: float) -> float:
    """Efforts per Minute multiplier (EM)."""
    e = max(0.0, efforts_per_min)
    if e < 4:
        return 0.5
    if e < 9:
        return 1.0
    if e < 15:
        return 1.5
    if e < 20:
        return 2.0
    return 3.0


def _get_posture_multiplier(rating: int) -> float:
    """Hand/Wrist Posture multiplier (HWP)."""
    mapping = {1: 1.0, 2: 1.0, 3: 1.5, 4: 2.0, 5: 3.0}
    return mapping.get(min(max(rating, 1), 5), 1.0)


def _get_speed_multiplier(rating: int) -> float:
    """Speed of Work multiplier (SW)."""
    mapping = {1: 1.0, 2: 1.0, 3: 1.0, 4: 1.5, 5: 2.0}
    return mapping.get(min(max(rating, 1), 5), 1.0)


def _get_day_duration_multiplier(hours: float) -> float:
    """Duration per Day multiplier (DD)."""
    h = max(0.0, hours)
    if h < 1:
        return 0.25
    if h < 2:
        return 0.5
    if h < 4:
        return 0.75
    if h < 8:
        return 1.0
    return 1.5


def calculate_strain_index(
    intensity_of_exertion: int,
    duration_of_exertion_percent: float,
    efforts_per_minute: float,
    hand_wrist_posture: int,
    speed_of_work: int,
    duration_per_day_hours: float,
) -> dict:
    """Calculate the Strain Index (SI).

    Args:
        intensity_of_exertion: Perceived effort level (1-5).
        duration_of_exertion_percent: % of cycle time spent exerting (0-100).
        efforts_per_minute: Number of efforts per minute.
        hand_wrist_posture: Hand/wrist posture rating (1-5).
        speed_of_work: Speed of work rating (1-5).
        duration_per_day_hours: Hours per day performing the task.

    Returns:
        Dictionary with all multipliers, SI score, and risk classification.
    """
    intensity_multiplier = _get_intensity_multiplier(intensity_of_exertion)
    duration_multiplier = _get_duration_multiplier(duration_of_exertion_percent)
    efforts_multiplier = _get_efforts_multiplier(efforts_per_minute)
    posture_multiplier = _get_posture_multiplier(hand_wrist_posture)
    speed_multiplier = _get_speed_multiplier(speed_of_work)
    day_duration_multiplier = _get_day_duration_multiplier(duration_per_day_hours)

    strain_index = round(
        intensity_multiplier
        * duration_multiplier
        * efforts_multiplier
        * posture_multiplier
        * speed_multiplier
        * day_duration_multiplier,
        2,
    )

    if strain_index < 3:
        risk_level = "Dusuk Risk"
        risk_level_key = "low"
        risk_description = "Gorev guvenli kabul edilir. Distal ust ekstremite riski dusuktur."
    elif strain_index <= 5:
        risk_level = "Belirsiz Bolge"
        risk_level_key = "medium"
        risk_description = "Belirsiz risk bolgesi. Gorev daha detayli incelenmeli."
    elif strain_index <= 7:
        risk_level = "Bazi Risk"
        risk_level_key = "high"
        risk_description = "Tehlikeli gorev. Is istasyonu yeniden tasarlanmali."
    else:
        risk_level = "Tehlikeli"
        risk_level_key = "very_high"
        risk_description = "Cok yuksek risk. Derhal mudahale gerekli."

    return {
        "intensity_multiplier": intensity_multiplier,
        "duration_multiplier": duration_multiplier,
        "efforts_multiplier": efforts_multiplier,
        "posture_multiplier": posture_multiplier,
        "speed_multiplier": speed_multiplier,
        "day_duration_multiplier": day_duration_multiplier,
        "strain_index": strain_index,
        "risk_level": risk_level,
        "risk_level_key": risk_level_key,
        "risk_description": risk_description,
    }
