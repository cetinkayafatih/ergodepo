"""REBA (Rapid Entire Body Assessment) Calculator Service"""

# Table A: Trunk (1-5) x Neck (1-3) x Legs (1-4)
TABLE_A: list[list[list[int]]] = [
    # Trunk 1
    [[1, 2, 3, 4], [1, 2, 3, 4], [3, 3, 5, 6]],
    # Trunk 2
    [[2, 3, 4, 5], [3, 4, 5, 6], [4, 5, 6, 7]],
    # Trunk 3
    [[2, 4, 5, 6], [4, 5, 6, 7], [5, 6, 7, 8]],
    # Trunk 4
    [[3, 5, 6, 7], [5, 6, 7, 8], [6, 7, 8, 9]],
    # Trunk 5
    [[4, 6, 7, 8], [6, 7, 8, 9], [7, 8, 9, 9]],
]

# Table B: Upper Arm (1-6) x Forearm (1-2) x Wrist (1-3)
TABLE_B: list[list[list[int]]] = [
    [[1, 2, 2], [1, 2, 3]],  # UA 1
    [[1, 2, 3], [2, 3, 4]],  # UA 2
    [[3, 4, 5], [4, 5, 5]],  # UA 3
    [[4, 5, 5], [5, 6, 7]],  # UA 4
    [[6, 7, 8], [7, 8, 8]],  # UA 5
    [[7, 8, 8], [8, 9, 9]],  # UA 6
]

# Table C: Score A (1-12) x Score B (1-12)
TABLE_C: list[list[int]] = [
    [1, 1, 1, 2, 3, 3, 4, 5, 6, 7, 7, 7],
    [1, 2, 2, 3, 4, 4, 5, 6, 6, 7, 7, 8],
    [2, 3, 3, 3, 4, 5, 6, 7, 7, 8, 8, 8],
    [3, 4, 4, 4, 5, 6, 7, 8, 8, 9, 9, 9],
    [4, 4, 4, 5, 6, 7, 8, 8, 9, 9, 9, 9],
    [6, 6, 6, 7, 8, 8, 9, 9, 10, 10, 10, 10],
    [7, 7, 7, 8, 9, 9, 9, 10, 10, 11, 11, 11],
    [8, 8, 8, 9, 10, 10, 10, 10, 10, 11, 11, 11],
    [9, 9, 9, 10, 10, 10, 11, 11, 11, 12, 12, 12],
    [10, 10, 10, 11, 11, 11, 11, 12, 12, 12, 12, 12],
    [11, 11, 11, 11, 12, 12, 12, 12, 12, 12, 12, 12],
    [12, 12, 12, 12, 12, 12, 12, 12, 12, 12, 12, 12],
]


def _clamp(val: int, low: int, high: int) -> int:
    return max(low, min(high, val))


def calculate_reba(
    trunk_score: int,
    neck_score: int,
    leg_score: int,
    upper_arm_score: int,
    forearm_score: int,
    wrist_score: int,
    load_force: int,
    coupling: int,
    # Activity booleans (replace single activity int)
    activity_static: bool = False,
    activity_repetitive: bool = False,
    activity_rapid_change: bool = False,
    # Adjustment booleans
    trunk_twist: bool = False,
    trunk_side_bend: bool = False,
    neck_twist: bool = False,
    neck_side_bend: bool = False,
    shoulder_raised: bool = False,
    upper_arm_abducted: bool = False,
    arm_supported: bool = False,
    wrist_bent_twisted: bool = False,
) -> dict:
    # Apply adjustments to raw scores
    adj_trunk = trunk_score + int(trunk_twist) + int(trunk_side_bend)
    adj_neck = neck_score + int(neck_twist) + int(neck_side_bend)
    adj_upper_arm = upper_arm_score + int(shoulder_raised) + int(upper_arm_abducted) - int(arm_supported)
    adj_wrist = wrist_score + int(wrist_bent_twisted)

    # Clamp adjusted scores to table dimensions
    trunk = _clamp(adj_trunk, 1, 5) - 1
    neck = _clamp(adj_neck, 1, 3) - 1
    legs = _clamp(leg_score, 1, 4) - 1
    upper_arm = _clamp(adj_upper_arm, 1, 6) - 1
    forearm = _clamp(forearm_score, 1, 2) - 1
    wrist = _clamp(adj_wrist, 1, 3) - 1

    # Table A + Load/Force
    table_a_score = TABLE_A[trunk][neck][legs]
    score_a = table_a_score + _clamp(load_force, 0, 3)

    # Table B + Coupling
    table_b_score = TABLE_B[upper_arm][forearm][wrist]
    score_b = table_b_score + _clamp(coupling, 0, 3)

    # Table C
    row_c = _clamp(score_a, 1, 12) - 1
    col_c = _clamp(score_b, 1, 12) - 1
    score_c = TABLE_C[row_c][col_c]

    # Activity score = sum of 3 booleans (0-3)
    activity_score = int(activity_static) + int(activity_repetitive) + int(activity_rapid_change)

    # Final = Table C + Activity
    final_score = score_c + activity_score

    # Risk level determination
    if final_score == 1:
        risk_level = "Ihmal Edilebilir"
        risk_level_key = "negligible"
        action_required = "Gerekli degil"
    elif final_score <= 3:
        risk_level = "Dusuk"
        risk_level_key = "low"
        action_required = "Gerekli olabilir"
    elif final_score <= 7:
        risk_level = "Orta"
        risk_level_key = "medium"
        action_required = "Gerekli"
    elif final_score <= 10:
        risk_level = "Yuksek"
        risk_level_key = "high"
        action_required = "Kisa surede gerekli"
    else:
        risk_level = "Cok Yuksek"
        risk_level_key = "very_high"
        action_required = "Hemen gerekli"

    return {
        "score_a": score_a,
        "score_b": score_b,
        "score_c": score_c,
        "final_score": final_score,
        "risk_level": risk_level,
        "risk_level_key": risk_level_key,
        "action_required": action_required,
        "activity_score": activity_score,
        "adjusted_trunk_score": _clamp(adj_trunk, 1, 5),
        "adjusted_neck_score": _clamp(adj_neck, 1, 3),
        "adjusted_upper_arm_score": _clamp(adj_upper_arm, 1, 6),
        "adjusted_wrist_score": _clamp(adj_wrist, 1, 3),
    }
