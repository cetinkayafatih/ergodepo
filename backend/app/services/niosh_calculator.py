"""NIOSH Lifting Equation Calculator Service"""

import math

LC = 23.0  # Load Constant in kg

# Frequency Multiplier table: freq -> (short, moderate, long)
FM_TABLE: dict[float, tuple[float, float, float]] = {
    0.2: (1.00, 0.95, 0.85),
    0.5: (0.97, 0.92, 0.81),
    1.0: (0.94, 0.88, 0.75),
    2.0: (0.91, 0.84, 0.65),
    3.0: (0.88, 0.79, 0.55),
    4.0: (0.84, 0.72, 0.45),
    5.0: (0.80, 0.60, 0.35),
    6.0: (0.75, 0.50, 0.27),
    7.0: (0.70, 0.42, 0.22),
    8.0: (0.60, 0.35, 0.18),
    9.0: (0.52, 0.30, 0.00),
    10.0: (0.45, 0.26, 0.00),
    11.0: (0.41, 0.00, 0.00),
    12.0: (0.37, 0.00, 0.00),
    13.0: (0.00, 0.00, 0.00),
    14.0: (0.00, 0.00, 0.00),
    15.0: (0.00, 0.00, 0.00),
}

FM_FREQUENCIES = sorted(FM_TABLE.keys())


def _get_closest_frequency(freq: float) -> float:
    closest = FM_FREQUENCIES[0]
    min_diff = abs(freq - closest)
    for f in FM_FREQUENCIES:
        diff = abs(freq - f)
        if diff < min_diff:
            min_diff = diff
            closest = f
    return closest


def calculate_niosh(
    load_weight: float,
    horizontal_distance: float,
    vertical_height: float,
    travel_distance: float,
    asymmetry_angle: float,
    frequency: float,
    duration: str,
    coupling_quality: str,
) -> dict:
    # Horizontal Multiplier
    h = max(25.0, min(63.0, horizontal_distance))
    hm = min(1.0, 25.0 / h)

    # Vertical Multiplier
    v = max(0.0, min(175.0, vertical_height))
    vm = max(0.0, 1.0 - 0.003 * abs(v - 75.0))

    # Distance Multiplier
    d = max(25.0, min(175.0, travel_distance))
    dm = min(1.0, 0.82 + 4.5 / d)

    # Asymmetry Multiplier
    a = max(0.0, min(135.0, asymmetry_angle))
    am = max(0.0, 1.0 - 0.0032 * a)

    # Frequency Multiplier
    closest_freq = _get_closest_frequency(frequency)
    duration_index = {"short": 0, "moderate": 1, "long": 2}[duration]
    fm = FM_TABLE[closest_freq][duration_index]

    # Coupling Multiplier
    if coupling_quality == "good":
        cm = 1.00
    elif coupling_quality == "fair":
        cm = 0.95 if v < 75 else 1.00
    else:  # poor
        cm = 0.90

    # RWL
    rwl = LC * hm * vm * dm * am * fm * cm
    rwl = round(rwl, 2)

    # Lifting Index
    li = load_weight / rwl if rwl > 0 else float("inf")
    li = round(li, 2)

    # Risk level
    if li <= 1.0:
        risk_level = "Kabul Edilebilir"
        risk_level_key = "low"
        recommendation = "Kaldirma gorevi calisanlarin cogunlugu icin guvenlidir."
    elif li <= 2.0:
        risk_level = "Artmis Risk"
        risk_level_key = "medium"
        recommendation = "Bazi calisanlar icin risk vardir. Is tasarimi gozden gecirilmelidir."
    elif li <= 3.0:
        risk_level = "Yuksek Risk"
        risk_level_key = "high"
        recommendation = "Bircok calisan icin risk vardir. Is yeniden tasarlanmalidir."
    else:
        risk_level = "Cok Yuksek Risk"
        risk_level_key = "very_high"
        recommendation = "Kaldirma gorevi kabul edilemez. Acil is yeniden tasarimi gereklidir."

    multiplier_details = [
        {
            "name": "Yatay Carpan (HM)",
            "value": round(hm, 3),
            "formula": f"25 / {h:.0f} = {hm:.3f}",
            "warning": hm < 0.6,
        },
        {
            "name": "Dikey Carpan (VM)",
            "value": round(vm, 3),
            "formula": f"1 - 0.003 x |{v:.0f} - 75| = {vm:.3f}",
            "warning": vm < 0.7,
        },
        {
            "name": "Mesafe Carpan (DM)",
            "value": round(dm, 3),
            "formula": f"0.82 + 4.5 / {d:.0f} = {dm:.3f}",
            "warning": dm < 0.8,
        },
        {
            "name": "Asimetri Carpan (AM)",
            "value": round(am, 3),
            "formula": f"1 - 0.0032 x {a:.0f} = {am:.3f}",
            "warning": am < 0.7,
        },
        {
            "name": "Frekans Carpan (FM)",
            "value": fm,
            "formula": f"Tablo: {closest_freq}/dk, {duration} = {fm:.3f}",
            "warning": fm < 0.5,
        },
        {
            "name": "Kavrama Carpan (CM)",
            "value": cm,
            "formula": f"{coupling_quality}, V={v:.0f}cm = {cm:.3f}",
            "warning": cm < 0.95,
        },
    ]

    return {
        "HM": round(hm, 3),
        "VM": round(vm, 3),
        "DM": round(dm, 3),
        "AM": round(am, 3),
        "FM": fm,
        "CM": cm,
        "RWL": rwl,
        "LI": li,
        "risk_level": risk_level,
        "risk_level_key": risk_level_key,
        "recommendation": recommendation,
        "multiplier_details": multiplier_details,
    }


def _get_risk(li: float) -> tuple[str, str, str]:
    """Return (risk_level, risk_level_key, recommendation) for a given LI."""
    if li <= 1.0:
        return (
            "Kabul Edilebilir",
            "low",
            "Kaldirma gorevi calisanlarin cogunlugu icin guvenlidir.",
        )
    elif li <= 2.0:
        return (
            "Artmis Risk",
            "medium",
            "Bazi calisanlar icin risk vardir. Is tasarimi gozden gecirilmelidir.",
        )
    elif li <= 3.0:
        return (
            "Yuksek Risk",
            "high",
            "Bircok calisan icin risk vardir. Is yeniden tasarlanmalidir.",
        )
    else:
        return (
            "Cok Yuksek Risk",
            "very_high",
            "Kaldirma gorevi kabul edilemez. Acil is yeniden tasarimi gereklidir.",
        )


def _calculate_point_rwl(
    horizontal_distance: float,
    vertical_height: float,
    travel_distance: float,
    asymmetry_angle: float,
    frequency: float,
    duration: str,
    coupling_quality: str,
) -> dict:
    """Calculate RWL and multipliers for a single lifting point (origin or destination)."""
    # Horizontal Multiplier
    h = max(25.0, min(63.0, horizontal_distance))
    hm = min(1.0, 25.0 / h)

    # Vertical Multiplier
    v = max(0.0, min(175.0, vertical_height))
    vm = max(0.0, 1.0 - 0.003 * abs(v - 75.0))

    # Distance Multiplier
    d = max(25.0, min(175.0, travel_distance))
    dm = min(1.0, 0.82 + 4.5 / d)

    # Asymmetry Multiplier
    a = max(0.0, min(135.0, asymmetry_angle))
    am = max(0.0, 1.0 - 0.0032 * a)

    # Frequency Multiplier
    closest_freq = _get_closest_frequency(frequency)
    duration_index = {"short": 0, "moderate": 1, "long": 2}[duration]
    fm = FM_TABLE[closest_freq][duration_index]

    # Coupling Multiplier
    if coupling_quality == "good":
        cm = 1.00
    elif coupling_quality == "fair":
        cm = 0.95 if v < 75 else 1.00
    else:  # poor
        cm = 0.90

    # RWL
    rwl = LC * hm * vm * dm * am * fm * cm
    rwl = round(rwl, 2)

    multiplier_details = [
        {
            "name": "Yatay Carpan (HM)",
            "value": round(hm, 3),
            "formula": f"25 / {h:.0f} = {hm:.3f}",
            "warning": hm < 0.6,
        },
        {
            "name": "Dikey Carpan (VM)",
            "value": round(vm, 3),
            "formula": f"1 - 0.003 x |{v:.0f} - 75| = {vm:.3f}",
            "warning": vm < 0.7,
        },
        {
            "name": "Mesafe Carpan (DM)",
            "value": round(dm, 3),
            "formula": f"0.82 + 4.5 / {d:.0f} = {dm:.3f}",
            "warning": dm < 0.8,
        },
        {
            "name": "Asimetri Carpan (AM)",
            "value": round(am, 3),
            "formula": f"1 - 0.0032 x {a:.0f} = {am:.3f}",
            "warning": am < 0.7,
        },
        {
            "name": "Frekans Carpan (FM)",
            "value": fm,
            "formula": f"Tablo: {closest_freq}/dk, {duration} = {fm:.3f}",
            "warning": fm < 0.5,
        },
        {
            "name": "Kavrama Carpan (CM)",
            "value": cm,
            "formula": f"{coupling_quality}, V={v:.0f}cm = {cm:.3f}",
            "warning": cm < 0.95,
        },
    ]

    return {
        "HM": round(hm, 3),
        "VM": round(vm, 3),
        "DM": round(dm, 3),
        "AM": round(am, 3),
        "FM": fm,
        "CM": cm,
        "RWL": rwl,
        "multiplier_details": multiplier_details,
    }


def calculate_niosh_origin_destination(
    load_weight: float,
    origin_horizontal_distance: float,
    origin_vertical_height: float,
    origin_asymmetry_angle: float,
    destination_horizontal_distance: float,
    destination_vertical_height: float,
    destination_asymmetry_angle: float,
    frequency: float,
    duration: str,
    coupling_quality: str,
) -> dict:
    """Calculate NIOSH Lifting Index using origin/destination separation."""
    travel_distance = max(25.0, abs(origin_vertical_height - destination_vertical_height))

    origin = _calculate_point_rwl(
        horizontal_distance=origin_horizontal_distance,
        vertical_height=origin_vertical_height,
        travel_distance=travel_distance,
        asymmetry_angle=origin_asymmetry_angle,
        frequency=frequency,
        duration=duration,
        coupling_quality=coupling_quality,
    )

    destination = _calculate_point_rwl(
        horizontal_distance=destination_horizontal_distance,
        vertical_height=destination_vertical_height,
        travel_distance=travel_distance,
        asymmetry_angle=destination_asymmetry_angle,
        frequency=frequency,
        duration=duration,
        coupling_quality=coupling_quality,
    )

    origin_li = round(load_weight / origin["RWL"], 2) if origin["RWL"] > 0 else float("inf")
    destination_li = round(load_weight / destination["RWL"], 2) if destination["RWL"] > 0 else float("inf")

    origin["LI"] = origin_li
    destination["LI"] = destination_li

    if origin_li >= destination_li:
        controlling_point = "origin"
        controlling_rwl = origin["RWL"]
        controlling_li = origin_li
    else:
        controlling_point = "destination"
        controlling_rwl = destination["RWL"]
        controlling_li = destination_li

    risk_level, risk_level_key, recommendation = _get_risk(controlling_li)

    return {
        "origin": origin,
        "destination": destination,
        "controlling_rwl": controlling_rwl,
        "controlling_li": controlling_li,
        "controlling_point": controlling_point,
        "risk_level": risk_level,
        "risk_level_key": risk_level_key,
        "recommendation": recommendation,
    }


def calculate_composite_niosh(tasks: list[dict]) -> dict:
    """Calculate Composite Lifting Index (CLI) for multiple tasks.

    CLI = max(STLI_i) + sum(STLI_j - FILI_j) for j != i_max

    Where:
    - STLI = Single-Task Lifting Index (using task's own frequency)
    - FILI = Frequency-Independent Lifting Index (using cumulative frequency)
    """
    if not tasks:
        return {
            "tasks": [],
            "CLI": 0.0,
            "risk_level": "Kabul Edilebilir",
            "risk_level_key": "low",
            "recommendation": "Gorev tanimlanmamis.",
        }

    # Total frequency across all tasks (for FILI calculations)
    total_frequency = sum(t["frequency"] for t in tasks)

    task_results: list[dict] = []

    for task in tasks:
        # Calculate origin/destination for single-task LI (STLI)
        od_result = calculate_niosh_origin_destination(
            load_weight=task["load_weight"],
            origin_horizontal_distance=task["origin"]["horizontal_distance"],
            origin_vertical_height=task["origin"]["vertical_height"],
            origin_asymmetry_angle=task["origin"]["asymmetry_angle"],
            destination_horizontal_distance=task["destination"]["horizontal_distance"],
            destination_vertical_height=task["destination"]["vertical_height"],
            destination_asymmetry_angle=task["destination"]["asymmetry_angle"],
            frequency=task["frequency"],
            duration=task["duration"],
            coupling_quality=task["coupling_quality"],
        )
        stli = od_result["controlling_li"]
        controlling_rwl = od_result["controlling_rwl"]

        # Calculate FILI: use total_frequency instead of task's own frequency
        od_result_fi = calculate_niosh_origin_destination(
            load_weight=task["load_weight"],
            origin_horizontal_distance=task["origin"]["horizontal_distance"],
            origin_vertical_height=task["origin"]["vertical_height"],
            origin_asymmetry_angle=task["origin"]["asymmetry_angle"],
            destination_horizontal_distance=task["destination"]["horizontal_distance"],
            destination_vertical_height=task["destination"]["vertical_height"],
            destination_asymmetry_angle=task["destination"]["asymmetry_angle"],
            frequency=total_frequency,
            duration=task["duration"],
            coupling_quality=task["coupling_quality"],
        )
        fili = od_result_fi["controlling_li"]

        task_results.append({
            "task_id": task["id"],
            "task_name": task["task_name"],
            "STLI": stli,
            "FILI": fili,
            "controlling_li": stli,
            "controlling_rwl": controlling_rwl,
        })

    # Find task with maximum STLI
    max_stli_idx = 0
    max_stli = task_results[0]["STLI"]
    for i, tr in enumerate(task_results):
        if tr["STLI"] > max_stli:
            max_stli = tr["STLI"]
            max_stli_idx = i

    # CLI = max(STLI) + sum(STLI_j - FILI_j) for j != max_idx
    cli = max_stli
    for i, tr in enumerate(task_results):
        if i != max_stli_idx:
            cli += max(0.0, tr["STLI"] - tr["FILI"])

    cli = round(cli, 2)

    risk_level, risk_level_key, recommendation = _get_risk(cli)

    return {
        "tasks": task_results,
        "CLI": cli,
        "risk_level": risk_level,
        "risk_level_key": risk_level_key,
        "recommendation": recommendation,
    }
