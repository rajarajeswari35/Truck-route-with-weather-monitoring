"""Third-party APIs (all free, no keys): Nominatim, OSRM, Open-Meteo."""
from datetime import datetime, timedelta, timezone
from hashlib import sha256
import json
from threading import Lock
from time import monotonic, sleep

import requests
from django.core.cache import cache

from .geo import miles

HEADERS = {"User-Agent": "weather-truck-router/1.0"}
_nominatim_lock = Lock()
_last_nominatim_request = 0.0


class PlanError(Exception):
    pass


def get(url, **params):
    try:
        r = requests.get(url, params=params, headers=HEADERS, timeout=30)
        r.raise_for_status()
        return r.json()
    except requests.HTTPError as e:
        status = e.response.status_code if e.response is not None else None
        if "api.open-meteo.com" in url and status == 429:
            raise PlanError("The weather forecast service reached its daily request limit. Please try again later.") from e
        raise PlanError(f"A map or weather service returned HTTP {status or 'an error'}. Try again shortly.") from e
    except (requests.RequestException, ValueError) as e:
        raise PlanError(f"A map or weather service failed. Try again shortly. ({type(e).__name__})") from e


def nominatim_search(**params):
    global _last_nominatim_request
    with _nominatim_lock:
        delay = 1 - (monotonic() - _last_nominatim_request)
        if delay > 0:
            sleep(delay)
        try:
            return get("https://nominatim.openstreetmap.org/search", **params)
        finally:
            _last_nominatim_request = monotonic()


def geocode(text):
    hits = nominatim_search(q=text, format="json", limit=1)
    if not hits:
        raise PlanError(f"Couldn't find “{text}”. Include its district or city, state/province, and country.")
    return float(hits[0]["lat"]), float(hits[0]["lon"])


def search_locations(text):
    hits = nominatim_search(q=text, format="jsonv2", addressdetails=1,
                            **{"accept-language": "en", "layer": "address", "limit": 10})
    return [
        {
            "name": hit["display_name"],
            "lat": float(hit["lat"]),
            "lon": float(hit["lon"]),
            "category": hit.get("category", hit.get("class", "")),
            "type": hit.get("type", ""),
            "addresstype": hit.get("addresstype", ""),
        }
        for hit in hits
        if hit.get("display_name") and hit.get("lat") is not None and hit.get("lon") is not None
    ]


def osrm(points, alternatives=False):
    path = ";".join(f"{lon},{lat}" for lat, lon in points)
    data = get(f"https://router.project-osrm.org/route/v1/driving/{path}",
               overview="full", geometries="geojson",
               alternatives="3" if alternatives else "false")
    out = []
    for r in data.get("routes", []):
        dist = r["distance"] / 1609.34
        out.append({
            "miles": dist,
            # OSRM times are for cars: cap the truck's average at 55 mph
            "hours": max(r["duration"] / 3600, dist / 55),
            "line": [(lat, lon) for lon, lat in r["geometry"]["coordinates"]],
        })
    return out


def three_routes(a, b):
    routes = osrm([a, b], alternatives=True)[:3]
    if not routes:
        raise PlanError("No drivable route between those places.")
    mid = ((a[0] + b[0]) / 2, (a[1] + b[1]) / 2)
    # Long trips often return fewer than 3: force detours through offset midpoints
    for k in (.12, -.12, .22, -.22, .35, -.35):
        if len(routes) >= 3:
            break
        via = (mid[0] - (b[1] - a[1]) * k, mid[1] + (b[0] - a[0]) * k)
        try:
            found = osrm([a, via, b])
        except PlanError:
            continue
        for r in found:
            centre = r["line"][len(r["line"]) // 2]
            distinct = all(miles(centre, o["line"][len(o["line"]) // 2]) > 8 for o in routes)
            if distinct and r["miles"] < routes[0]["miles"] * 1.6:
                routes.append(r)
    return routes


def forecasts(points, start, end):
    """One {utc_hour: (wind mph, rain in, snow in)} per point."""
    result = []
    fmt = "%Y-%m-%dT%H:00"
    for i in range(0, len(points), 100):
        chunk = points[i:i + 100]
        params = {
            "latitude": ",".join(f"{p[0]:.3f}" for p in chunk),
            "longitude": ",".join(f"{p[1]:.3f}" for p in chunk),
            "hourly": "wind_speed_10m,rain,showers,snowfall",
            "wind_speed_unit": "mph",
            "precipitation_unit": "inch",
            "timeformat": "unixtime",
            "start_hour": start.strftime(fmt),
            "end_hour": end.strftime(fmt),
        }
        cache_key = "planner:forecast:" + sha256(json.dumps(params, sort_keys=True).encode()).hexdigest()
        data = cache.get(cache_key)
        if data is None:
            data = get("https://api.open-meteo.com/v1/forecast", **params)
            cache.set(cache_key, data, timeout=3600)
        for loc in data if isinstance(data, list) else [data]:
            h = loc["hourly"]
            table = {}
            for t, w, r, s, sn in zip(h["time"], h["wind_speed_10m"], h["rain"], h["showers"], h["snowfall"]):
                if None not in (w, r, s, sn):
                    table[datetime.fromtimestamp(t, timezone.utc)] = (w, r + s, sn)
            result.append(table)
    return result


def at(table, when):
    hour = (when + timedelta(minutes=30)).replace(minute=0, second=0, microsecond=0)
    if hour not in table:
        raise PlanError("The forecast doesn't reach that far. Choose an earlier departure.")
    return table[hour]
