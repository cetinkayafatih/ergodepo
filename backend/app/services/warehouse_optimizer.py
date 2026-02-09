"""Warehouse Optimization Services: ABC Analysis, Route Optimization, Spaghetti Analysis"""

import math
from collections import defaultdict


# ==========================================
# ABC Analysis - Dual Criteria (Value + Frequency)
# ==========================================

def abc_analysis(
    products: list[dict],
    threshold_a: float = 80.0,
    threshold_b: float = 95.0,
    frequency_field: str | None = None,
) -> dict:
    """Perform ABC analysis with optional dual-criteria (value + frequency).

    Args:
        products: List of product dicts with annual_demand, unit_value, weight
        threshold_a: Cumulative % threshold for A class (default 80)
        threshold_b: Cumulative % threshold for B class (default 95)
        frequency_field: If provided, also classify by this field for dual-criteria
    """
    # Calculate total value for each product
    for p in products:
        p["total_value"] = p["annual_demand"] * p["unit_value"]

    # --- Value-based ABC ---
    sorted_by_value = sorted(products, key=lambda x: x["total_value"], reverse=True)

    grand_total = sum(p["total_value"] for p in sorted_by_value)
    if grand_total == 0:
        for p in sorted_by_value:
            p["cumulative_percent"] = 0.0
            p["abc_class"] = "C"
            p["value_class"] = "C"
            p["frequency_class"] = "C"
            p["dual_class"] = "CC"
        return {
            "products": sorted_by_value,
            "summary": {
                "A": {"count": 0, "value_percent": 0.0},
                "B": {"count": 0, "value_percent": 0.0},
                "C": {"count": len(sorted_by_value), "value_percent": 0.0},
            },
            "dual_matrix": _empty_dual_matrix(),
            "zone_recommendations": [],
        }

    cumulative = 0.0
    class_counts: dict[str, int] = {"A": 0, "B": 0, "C": 0}
    class_values: dict[str, float] = {"A": 0.0, "B": 0.0, "C": 0.0}

    for p in sorted_by_value:
        cumulative += p["total_value"]
        cum_pct = (cumulative / grand_total) * 100
        p["cumulative_percent"] = round(cum_pct, 2)

        if cum_pct <= threshold_a:
            p["value_class"] = "A"
        elif cum_pct <= threshold_b:
            p["value_class"] = "B"
        else:
            p["value_class"] = "C"

        # Default abc_class = value_class (overridden if dual-criteria)
        p["abc_class"] = p["value_class"]
        class_counts[p["abc_class"]] += 1
        class_values[p["abc_class"]] += p["total_value"]

    summary = {}
    for cls in ["A", "B", "C"]:
        summary[cls] = {
            "count": class_counts[cls],
            "value_percent": round((class_values[cls] / grand_total) * 100, 2) if grand_total > 0 else 0.0,
        }

    # --- Frequency-based ABC (if frequency data available) ---
    dual_matrix = _empty_dual_matrix()

    freq_field = frequency_field or "annual_demand"
    total_freq = sum(p.get(freq_field, 0) for p in sorted_by_value)

    if total_freq > 0:
        sorted_by_freq = sorted(sorted_by_value, key=lambda x: x.get(freq_field, 0), reverse=True)
        freq_cumulative = 0.0
        for p in sorted_by_freq:
            freq_cumulative += p.get(freq_field, 0)
            freq_pct = (freq_cumulative / total_freq) * 100
            p["frequency_cumulative_percent"] = round(freq_pct, 2)

            if freq_pct <= threshold_a:
                p["frequency_class"] = "A"
            elif freq_pct <= threshold_b:
                p["frequency_class"] = "B"
            else:
                p["frequency_class"] = "C"

            p["dual_class"] = p["value_class"] + p["frequency_class"]
    else:
        for p in sorted_by_value:
            p["frequency_class"] = "C"
            p["frequency_cumulative_percent"] = 0.0
            p["dual_class"] = p["value_class"] + "C"

    # Build dual matrix counts
    for p in sorted_by_value:
        dc = p.get("dual_class", "CC")
        if dc in dual_matrix:
            dual_matrix[dc] += 1

    # Zone recommendations based on dual class
    zone_recommendations = _generate_zone_recommendations(sorted_by_value)

    return {
        "products": sorted_by_value,
        "summary": summary,
        "dual_matrix": dual_matrix,
        "zone_recommendations": zone_recommendations,
    }


def _empty_dual_matrix() -> dict[str, int]:
    return {
        "AA": 0, "AB": 0, "AC": 0,
        "BA": 0, "BB": 0, "BC": 0,
        "CA": 0, "CB": 0, "CC": 0,
    }


def _generate_zone_recommendations(products: list[dict]) -> list[dict]:
    """Generate zone placement recommendations based on dual ABC class."""
    recommendations = []
    for p in products:
        dc = p.get("dual_class", "CC")
        if dc in ("AA", "AB", "BA"):
            zone = "Altin Zon (Girise En Yakin)"
            priority = "high"
        elif dc in ("AC", "BB", "CA"):
            zone = "Orta Zon"
            priority = "medium"
        else:
            zone = "Uzak Zon"
            priority = "low"

        recommendations.append({
            "product_id": p.get("id", ""),
            "product_name": p.get("name", ""),
            "dual_class": dc,
            "recommended_zone": zone,
            "priority": priority,
        })
    return recommendations


# ==========================================
# Distance Calculations
# ==========================================

def _euclidean_distance(p1: tuple[float, float], p2: tuple[float, float]) -> float:
    """Euclidean distance between two points."""
    return math.sqrt((p1[0] - p2[0]) ** 2 + (p1[1] - p2[1]) ** 2)


def _manhattan_distance(p1: tuple[float, float], p2: tuple[float, float]) -> float:
    """Manhattan (corridor-based) distance between two points."""
    return abs(p1[0] - p2[0]) + abs(p1[1] - p2[1])


# ==========================================
# Order Picking Route Optimization
# ==========================================

def optimize_picking_route(
    start: dict,
    end: dict,
    locations: list[dict],
    algorithm: str = "nearest_neighbor",
    aisles: list[dict] | None = None,
    aisle_width: float = 3.0,
) -> dict:
    """Optimize picking route using various policies.

    Algorithms: nearest_neighbor, s_shape, return_policy, midpoint, largest_gap
    """
    if not locations:
        return {
            "waypoints": [],
            "total_distance": 0.0,
            "estimated_time_seconds": 0.0,
            "algorithm": algorithm,
        }

    if algorithm == "s_shape":
        return _s_shape_route(start, end, locations, aisles)
    elif algorithm == "return_policy":
        return _return_route(start, end, locations, aisles)
    elif algorithm == "midpoint":
        return _midpoint_route(start, end, locations, aisles)
    elif algorithm == "largest_gap":
        return _largest_gap_route(start, end, locations, aisles)
    else:
        return _nearest_neighbor_route(start, end, locations)


def _nearest_neighbor_route(start: dict, end: dict, locations: list[dict]) -> dict:
    """Nearest neighbor heuristic (greedy TSP)."""
    remaining = list(range(len(locations)))
    current = (start["x"], start["y"])
    route_order: list[int] = []
    total_dist = 0.0

    while remaining:
        nearest_idx = -1
        nearest_dist = float("inf")
        for idx in remaining:
            loc = locations[idx]
            d = _manhattan_distance(current, (loc["x"], loc["y"]))
            if d < nearest_dist:
                nearest_dist = d
                nearest_idx = idx

        route_order.append(nearest_idx)
        total_dist += nearest_dist
        current = (locations[nearest_idx]["x"], locations[nearest_idx]["y"])
        remaining.remove(nearest_idx)

    total_dist += _manhattan_distance(current, (end["x"], end["y"]))

    waypoints = []
    for order, idx in enumerate(route_order):
        loc = locations[idx]
        waypoints.append({
            "x": loc["x"],
            "y": loc["y"],
            "location_id": loc["id"],
            "location_label": loc["label"],
            "order": order + 1,
        })

    estimated_time = total_dist + len(locations) * 15

    return {
        "waypoints": waypoints,
        "total_distance": round(total_dist, 2),
        "estimated_time_seconds": round(estimated_time, 2),
        "algorithm": "nearest_neighbor",
    }


def _get_aisle_locations(locations: list[dict], aisles: list[dict] | None) -> dict[int, list[dict]]:
    """Group locations by aisle index based on x-coordinate ranges."""
    if not aisles:
        # Default: 3 aisles at x=3, x=10, x=17
        aisle_centers = [3.0, 10.0, 17.0]
    else:
        aisle_centers = [a.get("x", 0) for a in aisles]

    aisle_map: dict[int, list[dict]] = defaultdict(list)

    for loc in locations:
        lx = loc["x"]
        # Find nearest aisle
        best_aisle = 0
        best_dist = float("inf")
        for i, ax in enumerate(aisle_centers):
            d = abs(lx - ax)
            if d < best_dist:
                best_dist = d
                best_aisle = i
        aisle_map[best_aisle].append(loc)

    # Sort each aisle's locations by y
    for aisle_idx in aisle_map:
        aisle_map[aisle_idx].sort(key=lambda l: l["y"])

    return dict(aisle_map)


def _s_shape_route(start: dict, end: dict, locations: list[dict], aisles: list[dict] | None) -> dict:
    """S-Shape (Traversal) policy: enter each aisle with items and traverse entirely."""
    aisle_map = _get_aisle_locations(locations, aisles)
    sorted_aisles = sorted(aisle_map.keys())

    waypoints = []
    order = 1
    current = (start["x"], start["y"])
    total_dist = 0.0
    going_up = True

    for aisle_idx in sorted_aisles:
        locs = aisle_map[aisle_idx]
        if not locs:
            continue

        if going_up:
            ordered = sorted(locs, key=lambda l: l["y"])
        else:
            ordered = sorted(locs, key=lambda l: l["y"], reverse=True)

        for loc in ordered:
            d = _manhattan_distance(current, (loc["x"], loc["y"]))
            total_dist += d
            current = (loc["x"], loc["y"])
            waypoints.append({
                "x": loc["x"],
                "y": loc["y"],
                "location_id": loc["id"],
                "location_label": loc["label"],
                "order": order,
            })
            order += 1

        going_up = not going_up

    total_dist += _manhattan_distance(current, (end["x"], end["y"]))
    estimated_time = total_dist + len(locations) * 15

    return {
        "waypoints": waypoints,
        "total_distance": round(total_dist, 2),
        "estimated_time_seconds": round(estimated_time, 2),
        "algorithm": "s_shape",
    }


def _return_route(start: dict, end: dict, locations: list[dict], aisles: list[dict] | None) -> dict:
    """Return policy: enter each aisle, pick items, return to same end."""
    aisle_map = _get_aisle_locations(locations, aisles)
    sorted_aisles = sorted(aisle_map.keys())

    waypoints = []
    order = 1
    current = (start["x"], start["y"])
    total_dist = 0.0

    for aisle_idx in sorted_aisles:
        locs = aisle_map[aisle_idx]
        if not locs:
            continue

        # Sort by y, go in, pick all, come back
        ordered = sorted(locs, key=lambda l: l["y"])

        # Enter from front (low y)
        for loc in ordered:
            d = _manhattan_distance(current, (loc["x"], loc["y"]))
            total_dist += d
            current = (loc["x"], loc["y"])
            waypoints.append({
                "x": loc["x"],
                "y": loc["y"],
                "location_id": loc["id"],
                "location_label": loc["label"],
                "order": order,
            })
            order += 1

        # Return to aisle entrance (first location's x, start y)
        if ordered:
            aisle_x = ordered[0]["x"]
            return_point = (aisle_x, start["y"])
            total_dist += _manhattan_distance(current, return_point)
            current = return_point

    total_dist += _manhattan_distance(current, (end["x"], end["y"]))
    estimated_time = total_dist + len(locations) * 15

    return {
        "waypoints": waypoints,
        "total_distance": round(total_dist, 2),
        "estimated_time_seconds": round(estimated_time, 2),
        "algorithm": "return_policy",
    }


def _midpoint_route(start: dict, end: dict, locations: list[dict], aisles: list[dict] | None) -> dict:
    """Midpoint policy: go halfway into each aisle."""
    aisle_map = _get_aisle_locations(locations, aisles)
    sorted_aisles = sorted(aisle_map.keys())

    waypoints = []
    order = 1
    current = (start["x"], start["y"])
    total_dist = 0.0

    for aisle_idx in sorted_aisles:
        locs = aisle_map[aisle_idx]
        if not locs:
            continue

        ordered = sorted(locs, key=lambda l: l["y"])
        # Find midpoint of aisle
        min_y = ordered[0]["y"]
        max_y = ordered[-1]["y"]
        mid_y = (min_y + max_y) / 2

        # Pick items in bottom half first, then top half
        bottom = [l for l in ordered if l["y"] <= mid_y]
        top = [l for l in ordered if l["y"] > mid_y]

        # Enter from bottom, pick bottom items
        for loc in bottom:
            d = _manhattan_distance(current, (loc["x"], loc["y"]))
            total_dist += d
            current = (loc["x"], loc["y"])
            waypoints.append({
                "x": loc["x"], "y": loc["y"],
                "location_id": loc["id"], "location_label": loc["label"],
                "order": order,
            })
            order += 1

        # Go back to midpoint and return
        if bottom:
            aisle_x = bottom[0]["x"]
            mid_point = (aisle_x, start["y"])
            total_dist += _manhattan_distance(current, mid_point)
            current = mid_point

        # Enter from top for top items
        for loc in reversed(top):
            d = _manhattan_distance(current, (loc["x"], loc["y"]))
            total_dist += d
            current = (loc["x"], loc["y"])
            waypoints.append({
                "x": loc["x"], "y": loc["y"],
                "location_id": loc["id"], "location_label": loc["label"],
                "order": order,
            })
            order += 1

        if top:
            aisle_x = top[0]["x"]
            return_point = (aisle_x, start["y"])
            total_dist += _manhattan_distance(current, return_point)
            current = return_point

    total_dist += _manhattan_distance(current, (end["x"], end["y"]))
    estimated_time = total_dist + len(locations) * 15

    return {
        "waypoints": waypoints,
        "total_distance": round(total_dist, 2),
        "estimated_time_seconds": round(estimated_time, 2),
        "algorithm": "midpoint",
    }


def _largest_gap_route(start: dict, end: dict, locations: list[dict], aisles: list[dict] | None) -> dict:
    """Largest gap policy: skip the largest gap between items in each aisle."""
    aisle_map = _get_aisle_locations(locations, aisles)
    sorted_aisles = sorted(aisle_map.keys())

    waypoints = []
    order = 1
    current = (start["x"], start["y"])
    total_dist = 0.0

    for aisle_idx in sorted_aisles:
        locs = aisle_map[aisle_idx]
        if not locs:
            continue

        ordered = sorted(locs, key=lambda l: l["y"])

        if len(ordered) <= 1:
            # Just go to the item and back
            for loc in ordered:
                d = _manhattan_distance(current, (loc["x"], loc["y"]))
                total_dist += d
                current = (loc["x"], loc["y"])
                waypoints.append({
                    "x": loc["x"], "y": loc["y"],
                    "location_id": loc["id"], "location_label": loc["label"],
                    "order": order,
                })
                order += 1
            continue

        # Find the largest gap between consecutive items
        gaps = []
        for i in range(len(ordered) - 1):
            gap = abs(ordered[i + 1]["y"] - ordered[i]["y"])
            gaps.append((gap, i))

        gaps.sort(reverse=True)
        largest_gap_idx = gaps[0][1] if gaps else 0

        # Pick items below the gap from bottom, items above from top
        bottom_items = ordered[: largest_gap_idx + 1]
        top_items = ordered[largest_gap_idx + 1 :]

        for loc in bottom_items:
            d = _manhattan_distance(current, (loc["x"], loc["y"]))
            total_dist += d
            current = (loc["x"], loc["y"])
            waypoints.append({
                "x": loc["x"], "y": loc["y"],
                "location_id": loc["id"], "location_label": loc["label"],
                "order": order,
            })
            order += 1

        # Return to aisle entrance
        if bottom_items:
            aisle_x = bottom_items[0]["x"]
            return_point = (aisle_x, start["y"])
            total_dist += _manhattan_distance(current, return_point)
            current = return_point

        # Pick top items from top down
        for loc in reversed(top_items):
            d = _manhattan_distance(current, (loc["x"], loc["y"]))
            total_dist += d
            current = (loc["x"], loc["y"])
            waypoints.append({
                "x": loc["x"], "y": loc["y"],
                "location_id": loc["id"], "location_label": loc["label"],
                "order": order,
            })
            order += 1

        if top_items:
            aisle_x = top_items[0]["x"]
            return_point = (aisle_x, start["y"])
            total_dist += _manhattan_distance(current, return_point)
            current = return_point

    total_dist += _manhattan_distance(current, (end["x"], end["y"]))
    estimated_time = total_dist + len(locations) * 15

    return {
        "waypoints": waypoints,
        "total_distance": round(total_dist, 2),
        "estimated_time_seconds": round(estimated_time, 2),
        "algorithm": "largest_gap",
    }


# ==========================================
# Spaghetti Diagram Analysis
# ==========================================

def spaghetti_analysis(
    paths: list[dict],
    grid_width: int = 20,
    grid_height: int = 15,
) -> dict:
    """Analyze movement patterns from recorded paths with congestion and productivity analysis."""
    total_distance = 0.0
    trip_count = 0
    zone_freq: dict[str, int] = defaultdict(int)
    cell_visits: dict[tuple[int, int], int] = defaultdict(int)

    # Per-worker stats
    worker_stats: dict[str, dict] = defaultdict(lambda: {"distance": 0.0, "trips": 0})

    # Time-period analysis
    period_distances: dict[str, float] = {"sabah": 0.0, "oglen": 0.0, "aksam": 0.0}
    period_counts: dict[str, int] = {"sabah": 0, "oglen": 0, "aksam": 0}

    # Productive vs non-productive movement
    total_productive = 0.0
    total_nonproductive = 0.0

    for path in paths:
        points = path["points"]
        worker_id = path.get("worker_id", "unknown")

        if len(points) < 2:
            continue

        trip_count += 1
        worker_stats[worker_id]["trips"] += 1
        path_dist = 0.0

        for i in range(1, len(points)):
            p1 = (points[i - 1]["x"], points[i - 1]["y"])
            p2 = (points[i]["x"], points[i]["y"])
            seg_dist = _manhattan_distance(p1, p2)
            path_dist += seg_dist

            # Track cell visits
            cell_x = int(min(p2[0], grid_width - 1))
            cell_y = int(min(p2[1], grid_height - 1))
            cell_visits[(cell_x, cell_y)] += 1

            # Track zone
            if p2[0] < grid_width / 2 and p2[1] < grid_height / 2:
                zone = "Sol Ust"
            elif p2[0] >= grid_width / 2 and p2[1] < grid_height / 2:
                zone = "Sag Ust"
            elif p2[0] < grid_width / 2:
                zone = "Sol Alt"
            else:
                zone = "Sag Alt"
            zone_freq[zone] += 1

            # Classify productive (carrying items) vs non-productive (empty walk)
            is_productive = points[i].get("carrying", False) if isinstance(points[i], dict) else False
            if is_productive:
                total_productive += seg_dist
            else:
                total_nonproductive += seg_dist

            # Time period classification
            ts = points[i].get("timestamp", 0)
            if isinstance(ts, (int, float)) and ts > 0:
                hour = (ts // 3600) % 24
                if hour < 12:
                    period = "sabah"
                elif hour < 17:
                    period = "oglen"
                else:
                    period = "aksam"
                period_distances[period] += seg_dist
                period_counts[period] += 1

        total_distance += path_dist
        worker_stats[worker_id]["distance"] += path_dist

    avg_distance = total_distance / trip_count if trip_count > 0 else 0.0

    # Find bottlenecks (most visited cells)
    sorted_cells = sorted(cell_visits.items(), key=lambda x: x[1], reverse=True)
    bottlenecks = [
        {
            "location": f"({cx}, {cy})",
            "x": float(cx),
            "y": float(cy),
            "frequency": freq,
        }
        for (cx, cy), freq in sorted_cells[:5]
    ]

    zone_frequencies = [
        {"zone": zone, "frequency": freq}
        for zone, freq in sorted(zone_freq.items(), key=lambda x: x[1], reverse=True)
    ]

    # Movement density for heatmap
    movement_density = [
        {"x": float(cx), "y": float(cy), "density": freq}
        for (cx, cy), freq in cell_visits.items()
    ]

    # Corridor congestion (cells with very high visits)
    congestion_threshold = max(1, trip_count * 2)
    congestion_points = [
        {"x": float(cx), "y": float(cy), "visits": freq, "severity": "high" if freq > congestion_threshold * 2 else "medium"}
        for (cx, cy), freq in sorted_cells
        if freq >= congestion_threshold
    ]

    # Worker comparison
    worker_comparison = [
        {
            "worker_id": wid,
            "total_distance": round(stats["distance"], 2),
            "trips": stats["trips"],
            "avg_distance": round(stats["distance"] / stats["trips"], 2) if stats["trips"] > 0 else 0,
        }
        for wid, stats in worker_stats.items()
    ]

    total_movement = total_productive + total_nonproductive
    productive_percent = round((total_productive / total_movement) * 100, 1) if total_movement > 0 else 0.0

    return {
        "total_distance": round(total_distance, 2),
        "avg_distance_per_trip": round(avg_distance, 2),
        "zone_frequencies": zone_frequencies,
        "bottlenecks": bottlenecks,
        "movement_density": movement_density,
        "congestion_points": congestion_points,
        "worker_comparison": worker_comparison,
        "productive_percent": productive_percent,
        "nonproductive_percent": round(100 - productive_percent, 1),
        "period_distances": {k: round(v, 2) for k, v in period_distances.items()},
    }
