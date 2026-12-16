from datetime import timedelta

from .geo import miles, sample
from .risk import classify, intensity
from .services import PlanError, at, forecasts, three_routes


def summarise(checkpoints, total):
    """Each checkpoint covers the road halfway to its neighbours."""
    by_level = [0.0] * 5
    marks = [c["mile"] for c in checkpoints]
    for i, c in enumerate(checkpoints):
        left = (marks[i - 1] + marks[i]) / 2 if i else 0
        right = (marks[i] + marks[i + 1]) / 2 if i + 1 < len(marks) else total
        by_level[c["level"]] += right - left
    avg = sum(i * m for i, m in enumerate(by_level)) / (total or 1)
    return by_level, avg


def rank_key(r):
    # No Travel first (safety), then the brief's order
    m = r["level_miles"]
    return (round(m[4], 1), round(m[3], 1), round(m[2], 1), round(r["avg_risk"], 3), r["hours"])


def route_only_plan(routes, weather_error):
    routes.sort(key=lambda r: (r["hours"], r["miles"]))
    for idx, route in enumerate(routes):
        route.pop("samples", None)
        route.pop("level_miles", None)
        route.pop("avg_risk", None)
        route.pop("worst", None)
        route.update(
            id=idx,
            checkpoints=[],
            line=route["line"][::max(1, len(route["line"]) // 1200)] + [route["line"][-1]],
        )
    return {
        "routes": routes,
        "heat": [],
        "weather_available": False,
        "weather_message": (
            "The daily weather-forecast limit has been reached. Route distances and estimated arrival times are available, "
            "but weather risk is not assessed and the heatmap is unavailable until the limit resets."
            if "daily request limit" in str(weather_error).lower()
            else "Weather forecasts are temporarily unavailable. Route distances and estimated arrival times are available, "
            "but weather risk is not assessed."
        ),
    }


def build_plan(origin, dest, depart, load, step):
    routes = three_routes(origin, dest)
    for r in routes:
        r["samples"] = sample(r["line"], r["miles"], step)

    # Heatmap corridor: route points every 30 mi plus points 20 mi either side
    grid = []
    for r in routes:
        for _, (lat, lon) in sample(r["line"], r["miles"], 30):
            for d in (-.3, 0, .3):
                p = (lat + d, lon) if abs(dest[1] - origin[1]) > abs(dest[0] - origin[0]) else (lat, lon + d)
                if all(miles(p, q) > 14 for q in grid):
                    grid.append(p)
    if len(grid) > 500:
        grid = grid[::len(grid) // 500 + 1]

    points = [p for r in routes for _, p in r["samples"]]
    horizon = max(48, max(r["hours"] for r in routes)) + 2
    try:
        tables = iter(forecasts(points + grid, depart - timedelta(hours=1), depart + timedelta(hours=horizon)))

        for idx, r in enumerate(routes):
            cps = []
            for mile, (lat, lon) in r.pop("samples"):
                eta = depart + timedelta(hours=r["hours"] * mile / r["miles"])
                wind, rain, snow = at(next(tables), eta)
                cps.append({"mile": mile, "lat": lat, "lon": lon, "eta": eta.isoformat(),
                            "wind": wind, "rain": rain, "snow": snow,
                            "level": classify(wind, rain, snow, load)})
            r["level_miles"], r["avg_risk"] = summarise(cps, r["miles"])
            r.update(id=idx, checkpoints=cps, worst=max(c["level"] for c in cps),
                     line=r["line"][::max(1, len(r["line"]) // 1200)] + [r["line"][-1]])

        heat = []
        for p in grid:
            t = next(tables)
            heat.append({"lat": p[0], "lon": p[1],
                         "values": [intensity(*at(t, depart + timedelta(hours=h))) for h in range(49)]})
    except PlanError as error:
        return route_only_plan(routes, error)

    routes.sort(key=rank_key)
    return {"routes": routes, "heat": heat, "weather_available": True}
