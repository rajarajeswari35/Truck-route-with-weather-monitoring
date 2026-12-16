from datetime import datetime, timedelta, timezone
from unittest import TestCase
from unittest.mock import Mock, patch

import requests
from django.core.cache import cache
from django.test import TestCase as DjangoTestCase

from .engine import build_plan, rank_key
from .risk import classify
from .services import PlanError, forecasts, get as service_get, search_locations
from .views import parse_location


class RiskTests(TestCase):
    def test_thresholds(self):
        for args, level in [((24.9, 0, 0, 0), 0), ((25, 0, 0, 0), 1), ((55, 0, 0, 0), 4),
                            ((0, 1.0, 0, 0), 3), ((0, 1.01, 0, 0), 4), ((0, 0, 3.0, 0), 3)]:
            self.assertEqual(classify(*args), level, args)

    def test_load_rules(self):
        self.assertEqual(classify(45, 0, 0, 30_000), 3)
        self.assertEqual(classify(45, 0, 0, 30_001), 4)
        self.assertEqual(classify(35, 0, 0, 40_000), 2)
        self.assertEqual(classify(35, 0, 0, 40_001), 3)

    def test_severe_miles_beat_time(self):
        slow = {"level_miles": [9, 0, 0, 0, 0], "avg_risk": 0, "hours": 9}
        fast = {"level_miles": [8, 0, 0, 1, 0], "avg_risk": .3, "hours": 5}
        self.assertLess(rank_key(slow), rank_key(fast))


class RouteOnlyPlanTests(TestCase):
    def test_weather_failure_still_returns_routes_without_risk_data(self):
        routes = [{"miles": 100, "hours": 3, "line": [(18.5, 73.8), (19.0, 74.0)]}]
        samples = [(0, (18.5, 73.8)), (100, (19.0, 74.0))]
        depart = datetime(2026, 12, 16, tzinfo=timezone.utc)

        with patch("planner.engine.three_routes", return_value=routes), \
                patch("planner.engine.sample", return_value=samples), \
                patch("planner.engine.forecasts", side_effect=PlanError("The weather forecast service reached its daily request limit.")):
            plan = build_plan((18.5, 73.8), (19.0, 74.0), depart, 35_000, 25)

        self.assertFalse(plan["weather_available"])
        self.assertEqual(plan["heat"], [])
        self.assertEqual(plan["routes"][0]["checkpoints"], [])
        self.assertNotIn("worst", plan["routes"][0])
        self.assertIn("daily weather-forecast limit", plan["weather_message"])
        self.assertIn("not assessed", plan["weather_message"])


class LocationTests(TestCase):
    def test_selected_coordinates_are_validated(self):
        self.assertEqual(parse_location({"lat": 18.5204, "lon": 73.8567}), (18.5204, 73.8567))
        with self.assertRaises(ValueError):
            parse_location({"lat": 91, "lon": 73})

    @patch("planner.services.get")
    def test_search_returns_disambiguated_place_results(self, get):
        get.return_value = [{
            "display_name": "Pune, Maharashtra, India",
            "lat": "18.5204",
            "lon": "73.8567",
            "category": "boundary",
            "type": "administrative",
            "addresstype": "district",
        }]

        self.assertEqual(search_locations("Pune district, Maharashtra, India"), [{
            "name": "Pune, Maharashtra, India",
            "lat": 18.5204,
            "lon": 73.8567,
            "category": "boundary",
            "type": "administrative",
            "addresstype": "district",
        }])
        get.assert_called_once_with(
            "https://nominatim.openstreetmap.org/search",
            q="Pune district, Maharashtra, India",
            format="jsonv2",
            addressdetails=1,
            **{"accept-language": "en"},
            layer="address",
            limit=10,
        )


class ForecastTests(TestCase):
    def setUp(self):
        cache.clear()

    @patch("planner.services.requests.get")
    def test_open_meteo_daily_limit_has_a_clear_error(self, get):
        response = Mock(status_code=429)
        get.return_value.raise_for_status.side_effect = requests.HTTPError(response=response)

        with self.assertRaisesRegex(PlanError, "daily request limit"):
            service_get("https://api.open-meteo.com/v1/forecast")

    @patch("planner.services.get")
    def test_identical_forecast_queries_are_cached(self, get):
        start = datetime(2026, 12, 16, tzinfo=timezone.utc)
        get.return_value = {
            "hourly": {
                "time": [int(start.timestamp())],
                "wind_speed_10m": [5],
                "rain": [0],
                "showers": [0],
                "snowfall": [0],
            }
        }

        first = forecasts([(18.5, 73.8)], start, start + timedelta(hours=1))
        second = forecasts([(18.5, 73.8)], start, start + timedelta(hours=1))

        self.assertEqual(first, second)
        get.assert_called_once()


class AuthenticationTests(DjangoTestCase):
    def test_signup_and_session_persist(self):
        response = self.client.post(
            "/api/signup",
            {"email": "driver@example.com", "password": "safe-password"},
            content_type="application/json",
        )
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.json()["email"], "driver@example.com")

        session = self.client.get("/api/session")
        self.assertTrue(session.json()["authenticated"])

    def test_login_rejects_wrong_password(self):
        self.client.post(
            "/api/signup",
            {"email": "driver@example.com", "password": "safe-password"},
            content_type="application/json",
        )
        response = self.client.post(
            "/api/login",
            {"email": "driver@example.com", "password": "wrong-password"},
            content_type="application/json",
        )
        self.assertEqual(response.status_code, 401)


class MapTileTests(DjangoTestCase):
    @patch("planner.views.requests.get")
    def test_map_tiles_fall_back_to_carto(self, get):
        tile_response = Mock()
        tile_response.content = b"tile"
        tile_response.headers = {"Content-Type": "image/png"}
        tile_response.raise_for_status.return_value = None
        get.side_effect = [requests.Timeout, tile_response]

        response = self.client.get("/api/map-tiles/4/11/5")

        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.content, b"tile")
        self.assertEqual(response["Content-Type"], "image/png")
        self.assertEqual(response["X-Map-Attribution"], "© OpenStreetMap contributors © CARTO")
        self.assertEqual(get.call_count, 2)

    @patch("planner.views.requests.get")
    def test_map_tiles_reject_out_of_range_coordinates(self, get):
        response = self.client.get("/api/map-tiles/4/16/5")

        self.assertEqual(response.status_code, 404)
        get.assert_not_called()
