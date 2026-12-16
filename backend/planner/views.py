import json
import math
from datetime import datetime, timedelta, timezone

import requests
from django.contrib.auth import authenticate, login, logout
from django.contrib.auth.password_validation import validate_password
from django.contrib.auth.models import User
from django.core.exceptions import ValidationError
from django.http import HttpResponse, JsonResponse
from django.middleware.csrf import get_token
from django.views.decorators.csrf import csrf_exempt
from django.views.decorators.http import require_GET, require_POST

from .engine import build_plan
from .services import PlanError, geocode, search_locations


@require_GET
def map_tile(request, z, x, y):
    if z > 19 or x >= 2 ** z or y >= 2 ** z:
        return HttpResponse(status=404)

    providers = (
        (f"https://server.arcgisonline.com/ArcGIS/rest/services/World_Street_Map/MapServer/tile/{z}/{y}/{x}", "Tiles © Esri"),
        (f"https://a.basemaps.cartocdn.com/light_all/{z}/{x}/{y}.png", "© OpenStreetMap contributors © CARTO"),
    )
    for url, attribution in providers:
        try:
            response = requests.get(url, headers={"User-Agent": "ClearHaul/1.0"}, timeout=(3, 8))
            response.raise_for_status()
            content_type = response.headers.get("Content-Type", "")
            if not content_type.startswith("image/"):
                continue
            tile = HttpResponse(response.content, content_type=content_type)
            tile["Cache-Control"] = "public, max-age=86400"
            tile["X-Map-Attribution"] = attribution
            return tile
        except requests.RequestException:
            continue
    return HttpResponse("Map tile providers are unavailable.", status=502, content_type="text/plain")


@require_GET
def locations(request):
    query = request.GET.get("q", "").strip()
    if not 2 <= len(query) <= 200:
        return JsonResponse({"error": "Enter a place name between 2 and 200 characters."}, status=400)
    try:
        return JsonResponse({"locations": search_locations(query)})
    except PlanError as e:
        return JsonResponse({"error": str(e)}, status=502)


def parse_location(value):
    if isinstance(value, str):
        value = value.strip()
        if value:
            return value
        raise ValueError
    if isinstance(value, dict):
        try:
            lat, lon = float(value["lat"]), float(value["lon"])
        except (KeyError, TypeError, ValueError, OverflowError) as e:
            raise ValueError from e
        if math.isfinite(lat) and math.isfinite(lon) and -90 <= lat <= 90 and -180 <= lon <= 180:
            return lat, lon
    raise ValueError


@csrf_exempt  # public, stateless endpoint with no cookies or auth
@require_POST
def plan(request):
    try:
        d = json.loads(request.body)
        depart = datetime.fromisoformat(d["depart"].replace("Z", "+00:00")).astimezone(timezone.utc)
        load, step = float(d["load"]), int(d["step"])
        origin, dest = parse_location(d["origin"]), parse_location(d["destination"])
        if not 0 <= load <= 200_000 or step not in (10, 25, 50):
            raise ValueError
    except (KeyError, ValueError, TypeError, AttributeError):
        return JsonResponse({"error": "Check origin, destination, time and load."}, status=400)
    now = datetime.now(timezone.utc)
    if not now - timedelta(hours=1) <= depart <= now + timedelta(days=12):
        return JsonResponse({"error": "Departure must be between now and 12 days ahead."}, status=400)
    try:
        origin = geocode(origin) if isinstance(origin, str) else origin
        dest = geocode(dest) if isinstance(dest, str) else dest
        return JsonResponse(build_plan(origin, dest, depart, load, step))
    except PlanError as e:
        return JsonResponse({"error": str(e)}, status=502)
def json_body(request):
    try:
        return json.loads(request.body or "{}")
    except (json.JSONDecodeError, UnicodeDecodeError):
        return None


def auth_payload(request):
    body = json_body(request)
    if not isinstance(body, dict):
        return None, JsonResponse({"error": "Invalid request."}, status=400)
    email = str(body.get("email", "")).strip().lower()
    password = str(body.get("password", ""))
    if not email or "@" not in email or "." not in email:
        return None, JsonResponse({"error": "Enter a valid email address."}, status=400)
    if len(password) < 8:
        return None, JsonResponse({"error": "Password must be at least 8 characters."}, status=400)
    return (email, password), None


@require_GET
def csrf_token(request):
    return JsonResponse({"csrfToken": get_token(request)})


@require_GET
def session_status(request):
    if not request.user.is_authenticated:
        return JsonResponse({"authenticated": False})
    return JsonResponse({"authenticated": True, "email": request.user.email})


@require_POST
def signup_user(request):
    credentials, error = auth_payload(request)
    if error:
        return error
    email, password = credentials
    if User.objects.filter(username=email).exists():
        return JsonResponse({"error": "An account with this email already exists."}, status=409)
    try:
        validate_password(password, User(username=email, email=email))
    except ValidationError as exc:
        return JsonResponse({"error": " ".join(exc.messages)}, status=400)
    user = User.objects.create_user(username=email, email=email, password=password)
    login(request, user)
    return JsonResponse({"email": user.email})


@require_POST
def login_user(request):
    credentials, error = auth_payload(request)
    if error:
        return error
    email, password = credentials
    user = authenticate(request, username=email, password=password)
    if user is None:
        return JsonResponse({"error": "Email or password is incorrect."}, status=401)
    login(request, user)
    return JsonResponse({"email": user.email})


@require_POST
def logout_user(request):
    logout(request)
    return JsonResponse({"ok": True})
