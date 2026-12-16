# ClearHaul: weather-aware truck routing (React + Django)

## Run the complete app
Install the Python and Node dependencies once:

    python -m pip install -r backend/requirements.txt
    cd frontend && npm install

Then start the frontend build, database migrations, API, authentication, and UI together:

    python start.py

Open http://127.0.0.1:8000. The SQLite database is stored in `backend/db.sqlite3`.

To use another address or port:

    HOST=0.0.0.0 PORT=8080 python start.py

Tests: `cd backend && python manage.py test planner`

## Deploy (Render)
Push to GitHub, then New > Web Service > pick the repo > runtime Docker.
Set `SECRET_KEY`. One service serves both the API and the UI.

## How it works
1. Search for each place and select the matching Nominatim result; this supports districts, states/provinces, and cities worldwide when mapped in OpenStreetMap.
2. OSRM returns drivable routes between the selected coordinates. Via-point detours fill in up to 3.
3. Each route is sampled every 10/25/50 miles. ETA is proportional to distance.
4. Open-Meteo gives the forecast for each checkpoint's ETA hour (`planner/risk.py` applies the rules).
5. Ranking: No Travel miles, Severe miles, High miles, average risk, travel time.
6. Heatmap: corridor grid with 49 hourly values; the slider works client-side.

## Assumptions and limits
- Place and road coverage depends on OpenStreetMap; public geocoding and routing services cannot guarantee every district or road worldwide.
- Routes are road-only. Disconnected islands, border restrictions, ferries, and visa/customs rules may prevent or affect cross-country travel.
- No Travel miles rank first; the brief does not list them.
- Each checkpoint covers the road halfway to its neighbours.
- Truck time is the car time, but never faster than a 55 mph average.
- OSRM uses a car profile: bridge height and weight restrictions are NOT checked.
- Wind is sustained speed at 10 m, not gusts. Rain includes showers.
- Public OSRM and Nominatim servers are rate-limited; use keyed services in production.
