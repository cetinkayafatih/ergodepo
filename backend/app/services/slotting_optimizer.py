"""
Slotting Optimization Algorithm

Assigns products to optimal shelf levels based on:
1. ABC class (A=high demand, B=medium, C=low)
2. Product weight (heavy items to lower shelves)
3. Ergonomic zone (golden zone = waist-to-shoulder height, levels 2-3)
4. Frequency (high frequency items in accessible zones)

Golden Zone Rule:
- Level 1 (floor): Heavy items, low frequency
- Level 2-3 (golden zone/waist-shoulder): High priority items (A class, high freq)
- Level 4-5 (above shoulder): Light items, low frequency
"""

from typing import Literal


def _abc_rank(abc_class: str) -> float:
    """A=1.0 (highest priority), B=0.5, C=0.2"""
    return {"A": 1.0, "B": 0.5, "C": 0.2}.get(abc_class, 0.1)


def _frequency_rank(demand: float, max_demand: float) -> float:
    """Normalize demand to 0-1 range."""
    if max_demand == 0:
        return 0
    return demand / max_demand


def _ergo_penalty(weight: float, level: int, max_levels: int, golden_min: int = 2, golden_max: int = 3) -> float:
    """
    Calculate ergonomic penalty for placing a product at a given level.
    Lower penalty = better ergonomic placement.

    Golden zone (levels 2-3 for 5-level rack) has zero base penalty.
    Heavy items at high levels get maximum penalty.
    """
    # Distance from golden zone (0 if within golden zone)
    if golden_min <= level <= golden_max:
        zone_distance = 0.0
    elif level < golden_min:
        zone_distance = (golden_min - level) / max_levels
    else:
        zone_distance = (level - golden_max) / max_levels

    # Weight factor: heavier items penalized more at extreme levels
    weight_factor = min(weight / 25.0, 1.0)

    # Heavy items at high levels: severe penalty
    if weight > 15 and level > golden_max:
        return (0.3 + zone_distance) * (1 + weight_factor * 2)

    # Light items at floor level: slight penalty (unnecessary bending)
    if weight < 5 and level == 1:
        return 0.1 + zone_distance * 0.5

    return zone_distance * (1 + weight_factor)


def _calculate_priority_score(
    abc_class: str,
    demand: float,
    max_demand: float,
    abc_weight: float = 0.4,
    frequency_weight: float = 0.4,
    weight_penalty: float = 0.2,
    product_weight: float = 0.0,
) -> float:
    """
    Calculate product priority score.
    Higher score = should be placed in golden zone.
    """
    abc_score = _abc_rank(abc_class) * abc_weight
    freq_score = _frequency_rank(demand, max_demand) * frequency_weight

    # Heavy items get lower priority for golden zone (they go to level 1)
    weight_score = max(0, 1 - (product_weight / 25.0)) * weight_penalty

    return abc_score + freq_score + weight_score


def _recommend_level(
    priority_score: float,
    weight: float,
    max_levels: int,
    golden_zone_min: int,
    golden_zone_max: int,
) -> tuple[int, str]:
    """
    Determine optimal shelf level based on priority score and weight.
    Returns (level, reason).
    """
    # Heavy items (>20kg) always go to level 1 regardless of priority
    if weight > 20:
        return 1, "Agir urun (>20kg) - ergonomik nedenlerle alt rafa yerlestirildi"

    # Very heavy items (>15kg) go to level 1-2
    if weight > 15:
        if priority_score > 0.7:
            return golden_zone_min, f"Agir ama yuksek oncelikli - altin zon alt siniri (seviye {golden_zone_min})"
        return 1, "Agir urun (>15kg) - alt rafa yerlestirildi"

    # High priority items go to golden zone
    if priority_score > 0.7:
        return golden_zone_min, f"Yuksek oncelikli (A sinifi, yuksek frekans) - altin zon (seviye {golden_zone_min})"

    if priority_score > 0.5:
        return golden_zone_max, f"Orta-yuksek oncelikli - altin zon (seviye {golden_zone_max})"

    # Medium priority
    if priority_score > 0.3:
        level = golden_zone_max + 1 if golden_zone_max + 1 <= max_levels else golden_zone_max
        return level, f"Orta oncelikli - altin zon ustu (seviye {level})"

    # Low priority, light items go to upper levels
    if weight < 5:
        return max_levels, f"Dusuk oncelikli, hafif urun - ust raf (seviye {max_levels})"

    # Default: above golden zone
    level = min(golden_zone_max + 1, max_levels)
    return level, f"Dusuk oncelikli - ust raf (seviye {level})"


def slotting_optimize(
    products: list[dict],
    max_levels: int = 5,
    golden_zone_min: int = 2,
    golden_zone_max: int = 3,
) -> dict:
    """
    Optimize product placement across shelf levels.

    Args:
        products: List of product dicts with id, name, sku, weight, abc_class,
                  annual_demand, current_level
        max_levels: Maximum number of shelf levels
        golden_zone_min: Lowest level of golden zone
        golden_zone_max: Highest level of golden zone

    Returns:
        Optimization results with current vs recommended placement
    """
    if not products:
        return {
            "products": [],
            "current_avg_ergo_score": 0,
            "optimized_avg_ergo_score": 0,
            "improvement_percent": 0,
            "summary": {"moved": 0, "stayed": 0, "total": 0},
        }

    max_demand = max(p["annual_demand"] for p in products) if products else 1

    results = []
    current_ergo_total = 0
    optimized_ergo_total = 0

    for product in products:
        priority_score = _calculate_priority_score(
            abc_class=product["abc_class"],
            demand=product["annual_demand"],
            max_demand=max_demand,
            product_weight=product["weight"],
        )

        recommended_level, reason = _recommend_level(
            priority_score=priority_score,
            weight=product["weight"],
            max_levels=max_levels,
            golden_zone_min=golden_zone_min,
            golden_zone_max=golden_zone_max,
        )

        # Weight the penalty by priority: high-priority items have more impact
        interaction_weight = 0.5 + priority_score  # 0.7-1.5 range
        current_penalty = _ergo_penalty(product["weight"], product["current_level"], max_levels, golden_zone_min, golden_zone_max) * interaction_weight
        optimized_penalty = _ergo_penalty(product["weight"], recommended_level, max_levels, golden_zone_min, golden_zone_max) * interaction_weight

        current_ergo_total += current_penalty
        optimized_ergo_total += optimized_penalty

        results.append({
            "product_id": product["id"],
            "product_name": product["name"],
            "weight": product["weight"],
            "abc_class": product["abc_class"],
            "current_level": product["current_level"],
            "recommended_level": recommended_level,
            "priority_score": round(priority_score, 2),
            "reason": reason,
        })

    n = len(products)
    current_avg = current_ergo_total / n if n > 0 else 0
    optimized_avg = optimized_ergo_total / n if n > 0 else 0
    improvement = ((current_avg - optimized_avg) / current_avg * 100) if current_avg > 0 else 0

    moved = sum(1 for r in results if r["current_level"] != r["recommended_level"])

    return {
        "products": results,
        "current_avg_ergo_score": round(current_avg, 3),
        "optimized_avg_ergo_score": round(optimized_avg, 3),
        "improvement_percent": round(improvement, 1),
        "summary": {
            "moved": moved,
            "stayed": n - moved,
            "total": n,
            "golden_zone_products": sum(
                1 for r in results
                if golden_zone_min <= r["recommended_level"] <= golden_zone_max
            ),
        },
    }
