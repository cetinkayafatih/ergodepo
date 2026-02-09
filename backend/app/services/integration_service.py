"""Ergonomics-Warehouse Integration Service

This is the key differentiator: combining ergonomic assessment with warehouse
layout optimization for a holistic approach.
"""

import math
import uuid
from app.services.niosh_calculator import calculate_niosh


# Ergonomic height zones (shelf level -> approximate height in cm)
LEVEL_HEIGHTS: dict[int, float] = {
    1: 15.0,    # Floor level
    2: 50.0,    # Knee height
    3: 80.0,    # Waist height (optimal)
    4: 120.0,   # Shoulder height
    5: 160.0,   # Above head
}

# Optimal waist height range in cm
OPTIMAL_HEIGHT_MIN = 65.0
OPTIMAL_HEIGHT_MAX = 100.0

# ABC class -> estimated picking frequency (picks/hour)
ABC_FREQUENCY_MAP: dict[str, float] = {
    "A": 4.0,   # High frequency
    "B": 2.0,   # Medium frequency
    "C": 0.5,   # Low frequency
}

# Product category -> coupling quality
CATEGORY_COUPLING_MAP: dict[str, str] = {
    "kutu": "good",
    "torba": "fair",
    "duz": "poor",
    "box": "good",
    "bag": "fair",
    "flat": "poor",
}

# Body-to-rack distance constant (cm)
BODY_RACK_DISTANCE = 10.0


def _ergonomic_risk_for_level(level: int, weight: float) -> float:
    """Calculate an ergonomic risk score (0-10) based on shelf level and product weight.
    Lower = better. Waist height + light = lowest risk.
    """
    height = LEVEL_HEIGHTS.get(level, 80.0)

    # Height penalty: distance from optimal zone
    if OPTIMAL_HEIGHT_MIN <= height <= OPTIMAL_HEIGHT_MAX:
        height_penalty = 0.0
    else:
        dist = min(abs(height - OPTIMAL_HEIGHT_MIN), abs(height - OPTIMAL_HEIGHT_MAX))
        height_penalty = min(5.0, dist / 20.0)

    # Weight penalty
    if weight < 5:
        weight_penalty = 0.0
    elif weight < 10:
        weight_penalty = 1.0
    elif weight < 15:
        weight_penalty = 2.5
    elif weight < 23:
        weight_penalty = 4.0
    else:
        weight_penalty = 5.0

    return min(10.0, height_penalty + weight_penalty)


def _derive_niosh_params(
    item: dict,
    worker_height_cm: float = 170.0,
    worker_shoulder_height_cm: float | None = None,
    worker_knuckle_height_cm: float | None = None,
) -> dict:
    """Derive NIOSH parameters from product and worker data instead of hardcoding.

    horizontal_distance: rack depth + body-to-rack gap
    asymmetry_angle: estimated from corridor position (left/right)
    frequency: derived from ABC class
    coupling_quality: derived from product category
    vertical_height: adjusted for worker proportions
    """
    shelf_level = item.get("shelf_level", 3)
    base_height = LEVEL_HEIGHTS.get(shelf_level, 80.0)

    # Worker-adjusted vertical height
    if worker_knuckle_height_cm:
        # Adjust reference point based on knuckle height ratio
        standard_knuckle = 75.0  # Standard reference
        height_ratio = worker_knuckle_height_cm / standard_knuckle
        vertical_height = base_height / height_ratio
    else:
        # Scale based on overall height
        height_ratio = worker_height_cm / 170.0
        vertical_height = base_height / height_ratio

    # Horizontal distance: rack depth (assumed ~25cm) + body gap
    rack_depth = item.get("rack_depth", 25.0)
    horizontal_distance = rack_depth + BODY_RACK_DISTANCE

    # Asymmetry angle from position in corridor
    location_side = item.get("location_side", "center")
    if location_side == "left":
        asymmetry_angle = 30.0
    elif location_side == "right":
        asymmetry_angle = 30.0
    else:
        asymmetry_angle = 10.0  # Slight twist even for center

    # Frequency from ABC class
    abc_class = item.get("abc_class", "B")
    frequency = ABC_FREQUENCY_MAP.get(abc_class, 2.0)
    # Override with explicit frequency if provided
    if "picking_frequency" in item:
        frequency = item["picking_frequency"]

    # Coupling quality from product category
    category = item.get("category", "").lower()
    coupling_quality = CATEGORY_COUPLING_MAP.get(category, "fair")
    if "coupling_quality" in item:
        coupling_quality = item["coupling_quality"]

    return {
        "vertical_height": round(vertical_height, 1),
        "horizontal_distance": round(min(63.0, max(25.0, horizontal_distance)), 1),
        "asymmetry_angle": round(asymmetry_angle, 1),
        "frequency": round(frequency, 1),
        "coupling_quality": coupling_quality,
    }


def ergonomic_layout_optimization(
    products: list[dict],
    packing_area_x: float = 0.0,
    packing_area_y: float = 0.0,
    max_levels: int = 5,
) -> dict:
    """Suggest ergonomic warehouse layout based on product weight, ABC class, and frequency."""
    recommendations = []
    current_risks = []
    projected_risks = []

    for product in products:
        weight = product["weight"]
        abc_class = product["abc_class"]
        current_level = product["current_level"]
        annual_demand = product.get("annual_demand", 0)

        current_risk = _ergonomic_risk_for_level(current_level, weight)
        current_risks.append(current_risk)

        # Determine optimal level based on weight and frequency
        if weight >= 15:
            recommended_level = 3
            reason = f"Agir urun ({weight:.1f}kg) bel hizasina yerlestirilmeli"
        elif weight >= 8:
            recommended_level = 3 if abc_class == "A" else 4
            reason = f"Orta agirlik ({weight:.1f}kg), {'sik kullanilan' if abc_class == 'A' else 'orta kullanim'}"
        else:
            if abc_class == "A":
                recommended_level = 3
                reason = "Hafif ama sik kullanilan - kolay erisim mesafesinde"
            elif abc_class == "B":
                recommended_level = 4
                reason = "Hafif, orta kullanim - omuz hizasinda yerlesebilir"
            else:
                recommended_level = 5
                reason = "Hafif ve seyrek kullanilan - ust raflara yerlesebilir"

        # Determine optimal x,y based on demand and packing area proximity
        current_x = product["current_x"]
        current_y = product["current_y"]

        if abc_class == "A":
            dist_to_packing = math.sqrt(
                (current_x - packing_area_x) ** 2 + (current_y - packing_area_y) ** 2
            )
            if dist_to_packing > 5:
                recommended_x = packing_area_x + 2.0
                recommended_y = packing_area_y + 1.0
            else:
                recommended_x = current_x
                recommended_y = current_y
        else:
            recommended_x = current_x
            recommended_y = current_y

        projected_risk = _ergonomic_risk_for_level(recommended_level, weight)
        projected_risks.append(projected_risk)

        improvement = max(0, current_risk - projected_risk)

        recommendations.append({
            "product_id": product["product_id"],
            "product_name": product["product_name"],
            "current_level": current_level,
            "recommended_level": recommended_level,
            "current_x": current_x,
            "current_y": current_y,
            "recommended_x": round(recommended_x, 2),
            "recommended_y": round(recommended_y, 2),
            "reason": reason,
            "ergonomic_improvement": round(improvement, 2),
        })

    avg_current = sum(current_risks) / len(current_risks) if current_risks else 0
    avg_projected = sum(projected_risks) / len(projected_risks) if projected_risks else 0
    improvement_pct = (
        ((avg_current - avg_projected) / avg_current * 100) if avg_current > 0 else 0
    )

    return {
        "recommendations": recommendations,
        "current_avg_risk": round(avg_current, 2),
        "projected_avg_risk": round(avg_projected, 2),
        "improvement_percent": round(improvement_pct, 2),
    }


def route_ergonomic_score(
    items: list[dict],
    worker_height_cm: float = 170.0,
    worker_shoulder_height_cm: float | None = None,
    worker_knuckle_height_cm: float | None = None,
) -> dict:
    """Calculate the ergonomic score for a picking route using NIOSH.

    Now derives NIOSH parameters from product/worker data instead of hardcoding.
    """
    item_details = []
    total_load = 0.0
    lifting_indices = []

    for item in items:
        weight = item["weight"] * item["quantity"]
        shelf_level = item["shelf_level"]
        height = LEVEL_HEIGHTS.get(shelf_level, 80.0)

        # Derive NIOSH parameters from context
        params = _derive_niosh_params(
            item,
            worker_height_cm=worker_height_cm,
            worker_shoulder_height_cm=worker_shoulder_height_cm,
            worker_knuckle_height_cm=worker_knuckle_height_cm,
        )

        # Calculate NIOSH for this pick
        niosh_result = calculate_niosh(
            load_weight=weight,
            horizontal_distance=params["horizontal_distance"],
            vertical_height=params["vertical_height"],
            travel_distance=max(25.0, abs(height - 80.0)),
            asymmetry_angle=params["asymmetry_angle"],
            frequency=params["frequency"],
            duration="moderate",
            coupling_quality=params["coupling_quality"],
        )

        total_load += weight
        lifting_indices.append(niosh_result["LI"])

        item_details.append({
            "product_name": item["product_name"],
            "weight": weight,
            "shelf_height_cm": height,
            "lifting_index": niosh_result["LI"],
            "rwl": niosh_result["RWL"],
            "risk_level": niosh_result["risk_level"],
            "derived_params": params,
        })

    avg_li = sum(lifting_indices) / len(lifting_indices) if lifting_indices else 0
    max_li = max(lifting_indices) if lifting_indices else 0

    if max_li <= 1.0:
        risk_level = "Kabul Edilebilir"
        risk_level_key = "low"
    elif max_li <= 2.0:
        risk_level = "Artmis Risk"
        risk_level_key = "medium"
    elif max_li <= 3.0:
        risk_level = "Yuksek Risk"
        risk_level_key = "high"
    else:
        risk_level = "Cok Yuksek Risk"
        risk_level_key = "very_high"

    recommendations = []
    for detail in item_details:
        if detail["lifting_index"] > 1.5:
            recommendations.append(
                f"{detail['product_name']}: Raf yuksekligini ({detail['shelf_height_cm']:.0f}cm) "
                f"bel hizasina (75-100cm) degistirin. LI={detail['lifting_index']:.2f}"
            )
    if max_li > 2.0:
        recommendations.append(
            "Rota uzerinde agir kaldirma noktalarini azaltmak icin "
            "urunleri yeniden konumlandirin."
        )

    return {
        "total_lifting_load": round(total_load, 2),
        "avg_lifting_index": round(avg_li, 2),
        "max_lifting_index": round(max_li, 2),
        "risk_level": risk_level,
        "risk_level_key": risk_level_key,
        "item_details": item_details,
        "recommendations": recommendations,
    }


def cumulative_fatigue_score(
    items: list[dict],
    shift_duration_hours: float = 8.0,
    worker_height_cm: float = 170.0,
) -> dict:
    """Calculate cumulative fatigue score over a shift.

    Model: Daily Lifting Load = total_lifts × avg_LI
    Fatigue increases over shift hours with a multiplier.
    """
    if not items:
        return {
            "total_lifts": 0,
            "avg_li": 0,
            "daily_lifting_load": 0,
            "cumulative_risk_score": 0,
            "risk_level": "Kabul Edilebilir",
            "risk_level_key": "low",
            "hourly_breakdown": [],
        }

    # Get per-item LI
    route_result = route_ergonomic_score(items, worker_height_cm=worker_height_cm)
    avg_li = route_result["avg_lifting_index"]

    # Estimate total lifts per shift
    total_lifts = sum(item.get("quantity", 1) for item in items)
    lifts_per_hour = total_lifts / shift_duration_hours if shift_duration_hours > 0 else 0

    daily_lifting_load = round(total_lifts * avg_li, 2)

    # Hourly fatigue model: fatigue multiplier increases over shift
    hourly_breakdown = []
    cumulative_score = 0.0

    for hour in range(int(shift_duration_hours)):
        # Fatigue multiplier: starts at 1.0, increases by ~5% per hour
        fatigue_mult = 1.0 + (hour * 0.05)
        # Adjusted LI for this hour
        hour_li = avg_li * fatigue_mult
        hour_load = lifts_per_hour * hour_li
        cumulative_score += hour_load

        hourly_breakdown.append({
            "hour": hour + 1,
            "fatigue_multiplier": round(fatigue_mult, 2),
            "adjusted_li": round(hour_li, 2),
            "hourly_load": round(hour_load, 2),
            "cumulative_load": round(cumulative_score, 2),
        })

    # Risk classification based on cumulative score
    if cumulative_score <= 20:
        risk_level = "Kabul Edilebilir"
        risk_level_key = "low"
    elif cumulative_score <= 40:
        risk_level = "Artmis Risk"
        risk_level_key = "medium"
    elif cumulative_score <= 60:
        risk_level = "Yuksek Risk"
        risk_level_key = "high"
    else:
        risk_level = "Cok Yuksek Risk"
        risk_level_key = "very_high"

    return {
        "total_lifts": total_lifts,
        "avg_li": avg_li,
        "daily_lifting_load": daily_lifting_load,
        "cumulative_risk_score": round(cumulative_score, 2),
        "risk_level": risk_level,
        "risk_level_key": risk_level_key,
        "hourly_breakdown": hourly_breakdown,
    }


def generate_optimization_report(
    products: list[dict],
    movement_paths: list[dict] | None = None,
    packing_area_x: float = 0.0,
    packing_area_y: float = 0.0,
) -> dict:
    """Generate an integrated optimization report combining ergonomics and warehouse efficiency."""

    total_risk = 0.0
    high_risk_count = 0
    total_distance = 0.0

    for product in products:
        risk = _ergonomic_risk_for_level(product["current_level"], product["weight"])
        total_risk += risk
        if risk > 5.0:
            high_risk_count += 1

    avg_risk = total_risk / len(products) if products else 0

    if movement_paths:
        for path in movement_paths:
            points = path.get("points", [])
            for i in range(1, len(points)):
                dx = points[i]["x"] - points[i - 1]["x"]
                dy = points[i]["y"] - points[i - 1]["y"]
                total_distance += abs(dx) + abs(dy)  # Manhattan distance

    avg_picking_distance = total_distance / len(movement_paths) if movement_paths else 0.0

    current_state = {
        "avg_ergonomic_score": round(avg_risk, 2),
        "avg_picking_distance": round(avg_picking_distance, 2),
        "high_risk_locations": high_risk_count,
    }

    layout_result = ergonomic_layout_optimization(products, packing_area_x, packing_area_y)

    recommendations = []

    heavy_wrong = [r for r in layout_result["recommendations"] if r["ergonomic_improvement"] > 2]
    if heavy_wrong:
        recommendations.append({
            "id": str(uuid.uuid4())[:8],
            "description": f"{len(heavy_wrong)} agir urunun raf yuksekligi uygun degil. "
                          f"Bel hizasina (75-100cm) tasinmali.",
            "expected_improvement": round(layout_result["improvement_percent"], 1),
            "priority": "high",
            "category": "ergonomic",
        })

    a_class_far = [
        p for p in products
        if p.get("abc_class") == "A"
        and math.sqrt((p["current_x"] - packing_area_x) ** 2 + (p["current_y"] - packing_area_y) ** 2) > 5
    ]
    if a_class_far:
        recommendations.append({
            "id": str(uuid.uuid4())[:8],
            "description": f"{len(a_class_far)} A-sinifi urun paketleme alanindan uzak. "
                          f"Yakinina tasinarak toplama mesafesi azaltilabilir.",
            "expected_improvement": 15.0,
            "priority": "high",
            "category": "layout",
        })

    if avg_picking_distance > 50:
        recommendations.append({
            "id": str(uuid.uuid4())[:8],
            "description": "Ortalama toplama mesafesi yuksek. "
                          "Sik kullanilan urunleri giris/cikis noktasina yakin konumlandirin.",
            "expected_improvement": 20.0,
            "priority": "medium",
            "category": "efficiency",
        })

    c_items_ergonomic = [
        p for p in products
        if p.get("abc_class") == "C" and p["current_level"] == 3 and p["weight"] < 5
    ]
    if c_items_ergonomic:
        recommendations.append({
            "id": str(uuid.uuid4())[:8],
            "description": f"{len(c_items_ergonomic)} hafif C-sinifi urun bel hizasinda yer kapliyor. "
                          f"Ust raflara tasiyarak agir urunlere yer acilabilir.",
            "expected_improvement": 10.0,
            "priority": "low",
            "category": "layout",
        })

    expected_improvement = {
        "ergonomic_score_reduction": round(layout_result["improvement_percent"], 1),
        "distance_reduction": 15.0 if a_class_far else 5.0,
        "time_reduction": 12.0 if a_class_far else 3.0,
    }

    return {
        "current_state": current_state,
        "recommendations": recommendations,
        "expected_improvement": expected_improvement,
    }
