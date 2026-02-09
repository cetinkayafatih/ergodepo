"""Ergonomic-Aware Order Batching Service.

Groups order items into batches while respecting NIOSH RWL constraints,
cumulative weight limits, and shelf-level ergonomic considerations.

Reference: De Koster, R. et al. (2007) + ISO 11228-1:2003
"""
import math


def _calculate_batch_ergo_score(items: list[dict], max_batch_weight: float) -> float:
    """Calculate ergonomic score for a batch (0-100, lower is better)."""
    if not items:
        return 0.0

    weights = [item["weight"] * item["quantity"] for item in items]
    total_weight = sum(weights)

    # Weight factor (0-40)
    weight_ratio = total_weight / max_batch_weight
    weight_score = min(weight_ratio * 40, 40)

    # Shelf level factor (0-30) - deviation from golden zone (2-3)
    level_scores = [abs(item["shelf_level"] - 2.5) * 5 for item in items]
    avg_level_score = sum(level_scores) / len(items)
    level_factor = min(avg_level_score, 30)

    # Weight homogeneity (0-20)
    mean_weight = sum(weights) / len(weights) if weights else 0
    variance = sum((w - mean_weight) ** 2 for w in weights) / len(weights) if weights else 0
    cv = math.sqrt(variance) / mean_weight if mean_weight > 0 else 0
    homogeneity_score = min(cv * 20, 20)

    # Lift count factor (0-10)
    lift_count = sum(item["quantity"] for item in items)
    lift_score = min((lift_count / 15) * 10, 10)

    return round(weight_score + level_factor + homogeneity_score + lift_score)


def _calculate_walking_distance(items: list[dict]) -> float:
    """Calculate Manhattan walking distance for batch items."""
    if len(items) <= 1:
        return 0.0

    sorted_items = sorted(items, key=lambda i: (i["location_x"], i["location_y"]))
    distance = 0.0
    for i in range(1, len(sorted_items)):
        distance += abs(sorted_items[i]["location_x"] - sorted_items[i - 1]["location_x"])
        distance += abs(sorted_items[i]["location_y"] - sorted_items[i - 1]["location_y"])

    # Return trip
    last = sorted_items[-1]
    distance += abs(last["location_x"]) + abs(last["location_y"])
    return round(distance, 2)


def ergo_batching(
    items: list[dict],
    max_batch_weight: float = 23.0,
    max_items_per_batch: int = 10,
    worker_capacity_lifts_per_hour: int = 60,
) -> dict:
    """Create ergonomic-aware order batches.

    Args:
        items: List of order items with weight, location, shelf_level, quantity.
        max_batch_weight: Maximum total weight per batch (kg).
        max_items_per_batch: Maximum items per batch.
        worker_capacity_lifts_per_hour: Worker's hourly lifting capacity.

    Returns:
        Dictionary with batches, statistics, and recommendations.
    """
    if not items:
        return {
            "batches": [],
            "total_batches": 0,
            "avg_ergo_score": 0,
            "total_walking_distance": 0,
            "total_lifts": 0,
            "recommendation": "Siparis bulunamadi.",
        }

    sorted_items = sorted(items, key=lambda i: -i["weight"])
    batches = []
    assigned = set()

    while len(assigned) < len(sorted_items):
        batch_items = []
        batch_weight = 0.0
        batch_count = 0

        for i, item in enumerate(sorted_items):
            if i in assigned:
                continue
            item_weight = item["weight"] * item["quantity"]
            if (
                batch_weight + item_weight <= max_batch_weight
                and batch_count + item["quantity"] <= max_items_per_batch
            ):
                batch_items.append(item)
                batch_weight += item_weight
                batch_count += item["quantity"]
                assigned.add(i)

        if not batch_items:
            for i, item in enumerate(sorted_items):
                if i not in assigned:
                    batch_items.append(item)
                    assigned.add(i)
                    break

        batch_id = len(batches) + 1
        total_weight = sum(it["weight"] * it["quantity"] for it in batch_items)
        total_items = sum(it["quantity"] for it in batch_items)

        batches.append({
            "batch_id": batch_id,
            "items": batch_items,
            "total_weight": round(total_weight, 2),
            "total_items": total_items,
            "lift_count": total_items,
            "ergo_score": _calculate_batch_ergo_score(batch_items, max_batch_weight),
            "walking_distance": _calculate_walking_distance(batch_items),
        })

    total_walking = sum(b["walking_distance"] for b in batches)
    total_lifts = sum(b["lift_count"] for b in batches)
    avg_ergo = round(sum(b["ergo_score"] for b in batches) / len(batches)) if batches else 0

    if avg_ergo < 30:
        rec = "Batch dagilimlari ergonomik acidan iyi."
    elif avg_ergo < 50:
        rec = "Orta seviye ergonomik yuk. Agir urunlerin dagilimini gozden gecirin."
    elif avg_ergo < 70:
        rec = "Yuksek ergonomik yuk. Batch sinirini dusurun veya calisan sayisini artirin."
    else:
        rec = "Cok yuksek ergonomik yuk. Mekanize cozumler dusunulmeli."

    return {
        "batches": batches,
        "total_batches": len(batches),
        "avg_ergo_score": avg_ergo,
        "total_walking_distance": round(total_walking, 2),
        "total_lifts": total_lifts,
        "recommendation": rec,
    }
