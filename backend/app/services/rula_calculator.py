"""RULA (Rapid Upper Limb Assessment) Calculator Service"""

# Table A: Upper Arm (1-6) x Forearm (1-3) x Wrist (1-4) x Wrist Twist (1-2)
TABLE_A: list[list[list[list[int]]]] = [
    # Upper Arm 1
    [
        [[1, 2], [2, 2], [2, 3], [3, 3]],
        [[2, 2], [2, 2], [3, 3], [3, 3]],
        [[2, 3], [3, 3], [3, 3], [4, 4]],
    ],
    # Upper Arm 2
    [
        [[2, 3], [3, 3], [3, 4], [4, 4]],
        [[3, 3], [3, 3], [3, 4], [4, 4]],
        [[3, 4], [4, 4], [4, 4], [5, 5]],
    ],
    # Upper Arm 3
    [
        [[3, 3], [4, 4], [4, 4], [5, 5]],
        [[3, 4], [4, 4], [4, 4], [5, 5]],
        [[4, 4], [4, 4], [4, 5], [5, 5]],
    ],
    # Upper Arm 4
    [
        [[4, 4], [4, 4], [4, 5], [5, 5]],
        [[4, 4], [4, 4], [4, 5], [5, 5]],
        [[4, 4], [4, 5], [5, 5], [6, 6]],
    ],
    # Upper Arm 5
    [
        [[5, 5], [5, 5], [5, 6], [6, 7]],
        [[5, 6], [6, 6], [6, 7], [7, 7]],
        [[6, 6], [6, 7], [7, 7], [7, 8]],
    ],
    # Upper Arm 6
    [
        [[7, 7], [7, 7], [7, 8], [8, 9]],
        [[8, 8], [8, 8], [8, 9], [9, 9]],
        [[9, 9], [9, 9], [9, 9], [9, 9]],
    ],
]

# Table B: Neck (1-6) x Trunk (1-6) x Legs (1-2)
TABLE_B: list[list[list[int]]] = [
    [[1, 3], [2, 3], [3, 4], [5, 5], [6, 6], [7, 7]],  # Neck 1
    [[2, 3], [2, 3], [4, 5], [5, 5], [6, 7], [7, 7]],  # Neck 2
    [[3, 3], [3, 4], [4, 5], [5, 6], [6, 7], [7, 7]],  # Neck 3
    [[5, 5], [5, 6], [6, 7], [7, 7], [7, 7], [8, 8]],  # Neck 4
    [[7, 7], [7, 7], [7, 8], [8, 8], [8, 8], [8, 8]],  # Neck 5
    [[8, 8], [8, 8], [8, 8], [8, 9], [9, 9], [9, 9]],  # Neck 6
]

# Table C: Wrist/Arm Score (1-8+) x Neck/Trunk/Leg Score (1-7+)
TABLE_C: list[list[int]] = [
    [1, 2, 3, 3, 4, 5, 5],
    [2, 2, 3, 4, 4, 5, 5],
    [3, 3, 3, 4, 4, 5, 6],
    [3, 3, 3, 4, 5, 6, 6],
    [4, 4, 4, 5, 6, 7, 7],
    [4, 4, 5, 6, 6, 7, 7],
    [5, 5, 6, 6, 7, 7, 7],
    [5, 5, 6, 7, 7, 7, 7],  # 8+
]


def _clamp(val: int, low: int, high: int) -> int:
    return max(low, min(high, val))


def calculate_rula(
    upper_arm_score: int,
    forearm_score: int,
    wrist_score: int,
    wrist_twist_score: int,
    neck_score: int,
    trunk_score: int,
    leg_score: int,
    muscle_use: int,
    force_load: int,
    # Adjustment booleans - Group A (Upper Limb)
    upper_arm_shoulder_raised: bool = False,
    upper_arm_abducted: bool = False,
    upper_arm_supported: bool = False,
    forearm_midline_crossing: bool = False,
    forearm_outside: bool = False,
    wrist_deviation: bool = False,
    # Adjustment booleans - Group B (Neck/Trunk)
    neck_twist: bool = False,
    neck_side_bend: bool = False,
    trunk_twist: bool = False,
    trunk_side_bend: bool = False,
) -> dict:
    # Apply adjustments to raw scores before table lookup
    adj_upper_arm = upper_arm_score
    if upper_arm_shoulder_raised:
        adj_upper_arm += 1
    if upper_arm_abducted:
        adj_upper_arm += 1
    if upper_arm_supported:
        adj_upper_arm -= 1

    adj_forearm = forearm_score
    if forearm_midline_crossing:
        adj_forearm += 1
    if forearm_outside:
        adj_forearm += 1

    adj_wrist = wrist_score
    if wrist_deviation:
        adj_wrist += 1

    adj_neck = neck_score
    if neck_twist:
        adj_neck += 1
    if neck_side_bend:
        adj_neck += 1

    adj_trunk = trunk_score
    if trunk_twist:
        adj_trunk += 1
    if trunk_side_bend:
        adj_trunk += 1

    # Clamp adjusted scores to valid table ranges
    ua = _clamp(adj_upper_arm, 1, 6) - 1
    fa = _clamp(adj_forearm, 1, 3) - 1
    w = _clamp(adj_wrist, 1, 4) - 1
    wt = _clamp(wrist_twist_score, 1, 2) - 1
    neck = _clamp(adj_neck, 1, 6) - 1
    trunk = _clamp(adj_trunk, 1, 6) - 1
    legs = _clamp(leg_score, 1, 2) - 1

    # Table A lookup + muscle + force
    table_a_score = TABLE_A[ua][fa][w][wt]
    wrist_arm_score = table_a_score + _clamp(muscle_use, 0, 1) + _clamp(force_load, 0, 3)

    # Table B lookup + muscle + force
    table_b_score = TABLE_B[neck][trunk][legs]
    neck_trunk_leg_score = table_b_score + _clamp(muscle_use, 0, 1) + _clamp(force_load, 0, 3)

    # Table C lookup
    row_c = min(_clamp(wrist_arm_score, 1, 8) - 1, 7)
    col_c = min(_clamp(neck_trunk_leg_score, 1, 7) - 1, 6)
    final_score = TABLE_C[row_c][col_c]

    if final_score <= 2:
        risk_level = "Kabul Edilebilir"
        risk_level_key = "low"
        action_level = 1
        action_required = "Postuur kabul edilebilir (uzun sure devam etmez veya tekrarlanmazsa)"
    elif final_score <= 4:
        risk_level = "Arastirilmali"
        risk_level_key = "medium"
        action_level = 2
        action_required = "Daha fazla arastirma gerekli, degisiklik gerekebilir"
    elif final_score <= 6:
        risk_level = "Kisa Surede Degistirilmeli"
        risk_level_key = "high"
        action_level = 3
        action_required = "Arastirma ve degisiklik kisa surede yapilmali"
    else:
        risk_level = "Hemen Degistirilmeli"
        risk_level_key = "very_high"
        action_level = 4
        action_required = "Arastirma ve degisiklik hemen yapilmali"

    return {
        "wrist_arm_score": wrist_arm_score,
        "neck_trunk_leg_score": neck_trunk_leg_score,
        "final_score": final_score,
        "risk_level": risk_level,
        "risk_level_key": risk_level_key,
        "action_level": action_level,
        "action_required": action_required,
        "adjusted_upper_arm_score": _clamp(adj_upper_arm, 1, 6),
        "adjusted_forearm_score": _clamp(adj_forearm, 1, 3),
        "adjusted_wrist_score": _clamp(adj_wrist, 1, 4),
        "adjusted_neck_score": _clamp(adj_neck, 1, 6),
        "adjusted_trunk_score": _clamp(adj_trunk, 1, 6),
    }
