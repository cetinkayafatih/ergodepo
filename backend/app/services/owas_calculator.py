"""OWAS (Ovako Working Posture Analysis System) Calculator Service

Based on: Karhu, O. et al. (1977). Applied Ergonomics, 8(4), 199-201.
Full 252-combination lookup table (4 back x 3 arms x 7 legs x 3 load)
mapping to 4 action categories.
"""

# OWAS Lookup Table: [back][arms][legs][load] -> action category
# Back: 1-4, Arms: 1-3, Legs: 1-7, Load: 1-3
# Indices are 0-based in the array.
OWAS_TABLE: list[list[list[list[int]]]] = [
    # Back 1 (straight)
    [
        # Arms 1 (both below shoulder)
        [[1, 1, 1], [1, 1, 1], [1, 1, 1], [1, 2, 2], [1, 2, 2], [1, 2, 2], [1, 2, 2]],
        # Arms 2 (one above shoulder)
        [[1, 1, 1], [1, 1, 1], [1, 1, 1], [1, 2, 2], [1, 2, 2], [1, 2, 2], [1, 2, 2]],
        # Arms 3 (both above shoulder)
        [[1, 1, 1], [1, 1, 1], [1, 1, 1], [1, 2, 2], [1, 2, 2], [1, 2, 2], [1, 2, 2]],
    ],
    # Back 2 (bent forward)
    [
        # Arms 1
        [[2, 2, 3], [2, 2, 3], [2, 2, 3], [2, 2, 3], [2, 2, 3], [2, 2, 3], [2, 2, 3]],
        # Arms 2
        [[2, 2, 3], [2, 2, 3], [2, 2, 3], [2, 2, 3], [2, 2, 3], [2, 2, 3], [2, 2, 3]],
        # Arms 3
        [[2, 2, 3], [2, 2, 3], [2, 3, 3], [2, 3, 3], [2, 3, 3], [2, 3, 3], [2, 3, 3]],
    ],
    # Back 3 (twisted/side bent)
    [
        # Arms 1
        [[1, 1, 1], [1, 1, 2], [2, 2, 3], [2, 2, 3], [2, 2, 3], [2, 2, 3], [2, 2, 3]],
        # Arms 2
        [[1, 1, 2], [2, 2, 2], [2, 2, 3], [2, 2, 3], [2, 2, 3], [2, 3, 3], [2, 3, 3]],
        # Arms 3
        [[2, 2, 3], [2, 2, 3], [2, 3, 3], [2, 3, 3], [3, 3, 4], [3, 3, 4], [3, 3, 4]],
    ],
    # Back 4 (bent and twisted)
    [
        # Arms 1
        [[2, 3, 3], [2, 3, 3], [2, 3, 3], [3, 3, 4], [3, 3, 4], [3, 3, 4], [3, 3, 4]],
        # Arms 2
        [[2, 3, 3], [3, 3, 3], [3, 3, 4], [3, 3, 4], [3, 4, 4], [3, 4, 4], [3, 4, 4]],
        # Arms 3
        [[3, 3, 4], [3, 3, 4], [3, 4, 4], [3, 4, 4], [4, 4, 4], [4, 4, 4], [4, 4, 4]],
    ],
]


def calculate_owas(
    back_position: int,
    arm_position: int,
    leg_position: int,
    load_force: int,
) -> dict:
    """Calculate the OWAS action category for the given posture inputs.

    Args:
        back_position: Back posture code (1-4).
        arm_position: Arm posture code (1-3).
        leg_position: Leg posture code (1-7).
        load_force: Load / force code (1-3).

    Returns:
        Dictionary containing action_category, action_label,
        action_description, risk_level, and risk_level_key.
    """
    # Clamp inputs to valid ranges and convert to 0-based indices
    back = max(1, min(4, back_position)) - 1
    arms = max(1, min(3, arm_position)) - 1
    legs = max(1, min(7, leg_position)) - 1
    load = max(1, min(3, load_force)) - 1

    action_category: int = OWAS_TABLE[back][arms][legs][load]

    if action_category == 1:
        action_label = "Aksiyon Kategorisi 1"
        action_description = "Normal postuur, duzeltici onlem gerekli degil."
        risk_level = "Dusuk"
        risk_level_key = "low"
    elif action_category == 2:
        action_label = "Aksiyon Kategorisi 2"
        action_description = (
            "Hafif zararli postuur, yakin gelecekte duzeltici onlem alinmali."
        )
        risk_level = "Orta"
        risk_level_key = "medium"
    elif action_category == 3:
        action_label = "Aksiyon Kategorisi 3"
        action_description = (
            "Belirgin zararli postuur, en kisa surede duzeltici onlem alinmali."
        )
        risk_level = "Yuksek"
        risk_level_key = "high"
    else:
        action_label = "Aksiyon Kategorisi 4"
        action_description = (
            "Son derece zararli postuur, derhal duzeltici onlem alinmali."
        )
        risk_level = "Cok Yuksek"
        risk_level_key = "very_high"

    return {
        "action_category": action_category,
        "action_label": action_label,
        "action_description": action_description,
        "risk_level": risk_level,
        "risk_level_key": risk_level_key,
    }
