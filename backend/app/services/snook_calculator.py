"""
Snook & Ciriello (1991) Liberty Mutual Manual Materials Handling Tables

References:
- Snook, S.H. & Ciriello, V.M. (1991). The design of manual handling tasks:
  revised tables of maximum acceptable weights and forces. Ergonomics, 34(9), 1197-1213.
- ISO 11228-2:2007. Push/pull risk assessment.
"""

from typing import Literal

# Push - Initial Force (N) lookup tables
# Keys: hand_height_category -> frequency_category -> gender+percentile
PUSH_INITIAL_FORCE = {
    "low": {
        "1/min": {"male75": 200, "male90": 160, "female75": 140, "female90": 110},
        "1/5min": {"male75": 240, "male90": 190, "female75": 170, "female90": 130},
        "1/30min": {"male75": 290, "male90": 230, "female75": 200, "female90": 160},
        "1/8hr": {"male75": 340, "male90": 270, "female75": 240, "female90": 190},
    },
    "mid": {
        "1/min": {"male75": 220, "male90": 180, "female75": 150, "female90": 120},
        "1/5min": {"male75": 260, "male90": 210, "female75": 180, "female90": 140},
        "1/30min": {"male75": 310, "male90": 250, "female75": 220, "female90": 170},
        "1/8hr": {"male75": 370, "male90": 300, "female75": 260, "female90": 200},
    },
    "high": {
        "1/min": {"male75": 190, "male90": 150, "female75": 130, "female90": 100},
        "1/5min": {"male75": 230, "male90": 180, "female75": 160, "female90": 120},
        "1/30min": {"male75": 270, "male90": 220, "female75": 190, "female90": 150},
        "1/8hr": {"male75": 320, "male90": 260, "female75": 220, "female90": 170},
    },
}

PUSH_SUSTAINED_FORCE = {
    "low": {
        "1/min": {"male75": 100, "male90": 80, "female75": 70, "female90": 55},
        "1/5min": {"male75": 120, "male90": 95, "female75": 85, "female90": 65},
        "1/30min": {"male75": 150, "male90": 120, "female75": 100, "female90": 80},
        "1/8hr": {"male75": 170, "male90": 140, "female75": 120, "female90": 95},
    },
    "mid": {
        "1/min": {"male75": 110, "male90": 90, "female75": 75, "female90": 60},
        "1/5min": {"male75": 130, "male90": 105, "female75": 90, "female90": 70},
        "1/30min": {"male75": 160, "male90": 130, "female75": 110, "female90": 85},
        "1/8hr": {"male75": 190, "male90": 150, "female75": 130, "female90": 100},
    },
    "high": {
        "1/min": {"male75": 95, "male90": 75, "female75": 65, "female90": 50},
        "1/5min": {"male75": 115, "male90": 90, "female75": 80, "female90": 60},
        "1/30min": {"male75": 140, "male90": 110, "female75": 95, "female90": 75},
        "1/8hr": {"male75": 170, "male90": 130, "female75": 115, "female90": 90},
    },
}

CARRY_WEIGHT = {
    "short": {
        "1/min": {"male75": 19, "male90": 15, "female75": 15, "female90": 11},
        "1/5min": {"male75": 25, "male90": 20, "female75": 19, "female90": 14},
        "1/30min": {"male75": 31, "male90": 25, "female75": 23, "female90": 17},
        "1/8hr": {"male75": 38, "male90": 30, "female75": 28, "female90": 21},
    },
    "medium": {
        "1/min": {"male75": 16, "male90": 13, "female75": 13, "female90": 10},
        "1/5min": {"male75": 21, "male90": 17, "female75": 16, "female90": 12},
        "1/30min": {"male75": 27, "male90": 21, "female75": 20, "female90": 15},
        "1/8hr": {"male75": 32, "male90": 26, "female75": 24, "female90": 18},
    },
    "long": {
        "1/min": {"male75": 13, "male90": 10, "female75": 11, "female90": 8},
        "1/5min": {"male75": 17, "male90": 14, "female75": 13, "female90": 10},
        "1/30min": {"male75": 22, "male90": 17, "female75": 17, "female90": 13},
        "1/8hr": {"male75": 26, "male90": 21, "female75": 20, "female90": 15},
    },
}

LOWER_WEIGHT = {
    "knuckle_to_floor": {
        "1/min": {"male75": 18, "male90": 14, "female75": 12, "female90": 9},
        "1/5min": {"male75": 22, "male90": 17, "female75": 15, "female90": 11},
        "1/30min": {"male75": 28, "male90": 22, "female75": 19, "female90": 14},
        "1/8hr": {"male75": 33, "male90": 26, "female75": 23, "female90": 17},
    },
    "shoulder_to_knuckle": {
        "1/min": {"male75": 20, "male90": 16, "female75": 14, "female90": 10},
        "1/5min": {"male75": 25, "male90": 20, "female75": 17, "female90": 13},
        "1/30min": {"male75": 31, "male90": 25, "female75": 22, "female90": 16},
        "1/8hr": {"male75": 37, "male90": 30, "female75": 26, "female90": 20},
    },
    "above_shoulder": {
        "1/min": {"male75": 15, "male90": 12, "female75": 10, "female90": 7},
        "1/5min": {"male75": 19, "male90": 15, "female75": 13, "female90": 9},
        "1/30min": {"male75": 24, "male90": 19, "female75": 16, "female90": 12},
        "1/8hr": {"male75": 28, "male90": 22, "female75": 19, "female90": 14},
    },
}


def _get_hand_height_category(height_cm: float) -> str:
    if height_cm < 89:
        return "low"
    elif height_cm < 114:
        return "mid"
    return "high"


def _get_frequency_category(freq_per_min: float) -> str:
    if freq_per_min >= 1:
        return "1/min"
    elif freq_per_min >= 0.2:
        return "1/5min"
    elif freq_per_min >= 0.033:
        return "1/30min"
    return "1/8hr"


def _get_carry_distance_category(distance_m: float) -> str:
    if distance_m <= 3:
        return "short"
    elif distance_m <= 6:
        return "medium"
    return "long"


def _get_lower_range_category(height_cm: float) -> str:
    if height_cm <= 75:
        return "knuckle_to_floor"
    elif height_cm <= 135:
        return "shoulder_to_knuckle"
    return "above_shoulder"


def _lookup(table: dict, cat1: str, cat2: str, gender: str, percentile: int) -> float:
    key = f"{gender}{percentile}"
    return table.get(cat1, {}).get(cat2, {}).get(key, 0)


def _get_risk_level(ri: float) -> tuple[str, str]:
    if ri <= 0.75:
        return "Kabul Edilebilir", "low"
    elif ri <= 1.0:
        return "Dikkatli Olunmali", "medium"
    elif ri <= 1.5:
        return "Risk Var", "high"
    return "Yuksek Risk", "very_high"


TASK_TYPE_LABELS = {
    "push": "Itme",
    "pull": "Cekme",
    "carry": "Tasima",
    "lower": "Indirme",
}


def calculate_snook(
    task_type: Literal["push", "pull", "carry", "lower"],
    gender: Literal["male", "female"],
    population_percentile: Literal[75, 90],
    initial_force: float = 0,
    sustained_force: float = 0,
    push_pull_distance: float = 0,
    hand_height: float = 100,
    frequency_per_minute: float = 0.2,
    carry_weight: float = 0,
    carry_distance: float = 4,
    carry_frequency: float = 12,
    carry_hand_height: float = 75,
    lower_weight: float = 0,
    floor_to_knuckle: float = 75,
    lower_frequency: float = 12,
) -> dict:
    parameters = [
        {"label": "Gorev Tipi", "value": TASK_TYPE_LABELS[task_type]},
        {"label": "Cinsiyet", "value": "Erkek" if gender == "male" else "Kadin"},
        {"label": "Nufus Yuzdeligi", "value": f"%{population_percentile}"},
    ]

    design_limit = 0.0
    design_limit_unit = ""
    actual_value = 0.0
    actual_value_unit = ""
    recommendations = []

    if task_type in ("push", "pull"):
        height_cat = _get_hand_height_category(hand_height)
        freq_cat = _get_frequency_category(frequency_per_minute)

        design_limit = _lookup(PUSH_INITIAL_FORCE, height_cat, freq_cat, gender, population_percentile)
        design_limit_unit = "N"
        actual_value = initial_force
        actual_value_unit = "N"

        parameters.extend([
            {"label": "El Yuksekligi", "value": f"{hand_height} cm"},
            {"label": "Frekans", "value": f"{frequency_per_minute} gorev/dk"},
            {"label": "Mesafe", "value": f"{push_pull_distance} m"},
            {"label": f"{'Itme' if task_type == 'push' else 'Cekme'} Kuvveti (Baslangic)", "value": f"{actual_value} N"},
        ])

        if sustained_force > 0:
            sustained_limit = _lookup(PUSH_SUSTAINED_FORCE, height_cat, freq_cat, gender, population_percentile)
            sustained_ri = sustained_force / sustained_limit if sustained_limit > 0 else 0
            parameters.extend([
                {"label": "Surekli Kuvvet", "value": f"{sustained_force} N"},
                {"label": "Surekli Kuvvet Limiti", "value": f"{sustained_limit} N"},
                {"label": "Surekli Kuvvet RI", "value": f"{sustained_ri:.2f}"},
            ])

    elif task_type == "carry":
        dist_cat = _get_carry_distance_category(carry_distance)
        freq_cat = _get_frequency_category(carry_frequency / 60)

        design_limit = _lookup(CARRY_WEIGHT, dist_cat, freq_cat, gender, population_percentile)
        design_limit_unit = "kg"
        actual_value = carry_weight
        actual_value_unit = "kg"

        parameters.extend([
            {"label": "Tasima Mesafesi", "value": f"{carry_distance} m"},
            {"label": "Frekans", "value": f"{carry_frequency} tasima/saat"},
            {"label": "El Yuksekligi", "value": f"{carry_hand_height} cm"},
            {"label": "Tasima Agirligi", "value": f"{actual_value} kg"},
        ])

    elif task_type == "lower":
        range_cat = _get_lower_range_category(floor_to_knuckle)
        freq_cat = _get_frequency_category(lower_frequency / 60)

        design_limit = _lookup(LOWER_WEIGHT, range_cat, freq_cat, gender, population_percentile)
        design_limit_unit = "kg"
        actual_value = lower_weight
        actual_value_unit = "kg"

        parameters.extend([
            {"label": "Indirme Yuksekligi", "value": f"{floor_to_knuckle} cm"},
            {"label": "Frekans", "value": f"{lower_frequency} indirme/saat"},
            {"label": "Indirme Agirligi", "value": f"{actual_value} kg"},
        ])

    risk_index = actual_value / design_limit if design_limit > 0 else 0
    risk_level, risk_level_key = _get_risk_level(risk_index)

    parameters.extend([
        {"label": "Tasarim Limiti", "value": f"{design_limit} {design_limit_unit}"},
        {"label": "Risk Indeksi (RI)", "value": f"{risk_index:.2f}"},
    ])

    if risk_index > 1.0:
        if task_type in ("push", "pull"):
            recommendations.append("Mekanik yardimci ekipman kullanilmali.")
            recommendations.append("Zemin yuzeyinin duz ve temiz oldugu dogrulanmali.")
        elif task_type == "carry":
            recommendations.append("Yuk bolunmeli veya mekanik tasima araci kullanilmali.")
            recommendations.append("Tasima mesafesi kisaltilmali.")
        elif task_type == "lower":
            recommendations.append("Mekanik asist veya ayarlanabilir platform kullanilmali.")
        recommendations.append("Is rotasyonu ile maruziyet sinirlandirilmali.")
    elif risk_index > 0.75:
        recommendations.append("Risk sinir degere yakin. Izleme devam ettirilmeli.")
    else:
        recommendations.append("Mevcut kosullar kabul edilebilir duzeyde.")

    return {
        "task_type": task_type,
        "task_type_label": TASK_TYPE_LABELS[task_type],
        "design_limit": design_limit,
        "design_limit_unit": design_limit_unit,
        "actual_value": actual_value,
        "actual_value_unit": actual_value_unit,
        "risk_index": round(risk_index, 2),
        "risk_level": risk_level,
        "risk_level_key": risk_level_key,
        "acceptable": risk_index <= 1.0,
        "recommendations": recommendations,
        "parameters": parameters,
    }
