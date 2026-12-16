
from django.urls import path
from planner.views import csrf_token, locations, login_user, logout_user, map_tile, plan, session_status, signup_user

urlpatterns = [
    path("api/map-tiles/<int:z>/<int:x>/<int:y>", map_tile),
    path("api/csrf", csrf_token),
    path("api/session", session_status),
    path("api/signup", signup_user),
    path("api/login", login_user),
    path("api/logout", logout_user),
    path("api/locations", locations),
    path("api/plan", plan),
]

