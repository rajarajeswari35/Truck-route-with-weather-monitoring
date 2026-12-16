## 1.Project Description

ClearHaul is a weather-aware truck routing and monitoring web application developed using React and Django. It helps users identify safer truck travel routes by analyzing weather conditions such as wind speed, rainfall, and snowfall along different road routes.

The application generates alternative routes, evaluates weather-related risks at different checkpoints, and ranks routes based on safety and estimated travel time. It also provides an interactive map with a weather risk heatmap to help users understand changing weather conditions during their journey.

## 2.Features

- User registration and login.
- Search for origin and destination locations.
- Generate up to three alternative road routes.
- Select departure date and time.
- Enter truck load weight.
- Choose checkpoint intervals of 10, 25, or 50 miles.
- Analyze wind speed, rainfall, and snowfall.
- Calculate weather-related travel risks.
- Consider truck load weight during wind-risk assessment.
- Rank alternative routes based on weather safety.
- Display route distance and estimated travel time.
- Show weather information at individual checkpoints.
- Interactive map with weather risk heatmap.
- 49-hour weather forecast timeline.
- Adjustable heatmap slider for hourly weather monitoring.

## 3.Technologies Used

### 1.Frontend
- React.js
- JavaScript
- HTML5
- CSS3
- Vite
- Leaflet.js

### 2.Backend
- Python
- Django
- SQLite
- Django REST API
- Requests

### 3.External APIs
- OpenStreetMap Nominatim – Location search and geocoding.
- OSRM – Road routing and route generation.
- Open-Meteo – Weather forecasting.
- Esri / CARTO – Map tile services.

## 4.Project Structure

```text
Truck-route-with-weather-monitoring/
│
├── backend/
│   ├── config/
│   ├── planner/
│   │   ├── engine.py
│   │   ├── geo.py
│   │   ├── risk.py
│   │   ├── services.py
│   │   ├── views.py
│   │   └── tests.py
│   ├── manage.py
│   └── requirements.txt
│
├── frontend/
│   ├── src/
│   │   ├── App.jsx
│   │   ├── AuthPage.jsx
│   │   ├── MapView.jsx
│   │   ├── main.jsx
│   │   ├── styles.css
│   │   └── util.js
│   ├── package.json
│   └── vite.config.js
│
├── Dockerfile
├── start.py
└── README.md
```

## 5.Installation and Setup

### Prerequisites

- Python 3.10 or later
- Node.js
- npm
- Git

### Step 1: Clone the Repository

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
cd Truck-route-with-weather-monitoring
```

### Step 2: Install Python Dependencies

```bash
python -m pip install -r backend/requirements.txt
```

### Step 3: Install Frontend Dependencies

```bash
cd frontend
npm install
cd ..
```

### Step 4: Run the Complete Application

```bash
python start.py
```

The startup script automatically builds the frontend, runs database migrations, and starts the Django application.

Open your browser and visit:

http://127.0.0.1:8000

The SQLite database is stored in:

```text
backend/db.sqlite3
```

## 6.How the Application Works

1. **User Authentication:** Users can create an account and log in to access the application.
2. **Location Search:** Users enter their starting point and destination. Nominatim provides matching geographical locations.
3. **Route Generation:** OSRM generates alternative drivable road routes between the selected locations.
4. **Checkpoint Sampling:** Each route is divided into checkpoints based on the selected distance interval.
5. **Travel Time Estimation:** Estimated travel time is calculated using route distance and OSRM travel-time information.
6. **Weather Forecasting:** Open-Meteo provides hourly weather information for each checkpoint.
7. **Risk Assessment:** The system evaluates wind speed, rainfall, and snowfall to classify weather risks.
8. **Route Ranking:** Routes are ranked based on No Travel miles, Severe miles, High miles, average risk, and estimated travel time.
9. **Weather Visualization:** An interactive map displays routes, checkpoints, and weather risk levels through a heatmap.
10. **Forecast Monitoring:** Users can adjust the heatmap slider to explore weather conditions across 49 forecast hours.

## 7.Weather Risk Classification

The application classifies weather conditions into five risk levels:

- Low Risk
- Moderate Risk
- High Risk
- Severe Risk
- No Travel

The highest applicable weather risk is considered when evaluating the overall checkpoint risk.

## 8.API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | /api/csrf | Obtain CSRF token |
| GET | /api/session | Check login session |
| POST | /api/signup | Register a new user |
| POST | /api/login | User login |
| POST | /api/logout | User logout |
| GET | /api/locations | Search locations |
| POST | /api/plan | Generate routes and weather analysis |
| GET | /api/map-tiles/ | Retrieve map tiles |

## 9.Testing

To execute backend tests:

```bash
cd backend
python manage.py test planner
```

## 10.Deployment

The project supports Docker-based deployment.

### 11.Deploying on Render

1. Push the project to GitHub.
2. Open the Render dashboard.
3. Select New Web Service.
4. Connect your GitHub repository.
5. Select Docker as the deployment environment.
6. Configure the SECRET_KEY environment variable.
7. Deploy the application.

The Dockerfile builds the React frontend and serves it together with the Django backend.

## 12.Assumptions and Limitations

- Location and road coverage depend on OpenStreetMap data.
- Public geocoding, routing, and weather services may be rate-limited.
- Routes are based on available road networks.
- Ferries, disconnected islands, border restrictions, and customs requirements are not fully considered.
- OSRM uses a car routing profile and does not verify truck-specific bridge height or weight restrictions.
- Truck travel time is estimated using car travel time with a minimum average speed assumption of 55 mph.
- Wind measurements represent sustained wind speed at 10 metres, not wind gusts.
- Rainfall calculations include showers.
- Weather forecasts may change over time.
- Weather data may be unavailable temporarily due to external API failures.

## 13.Future Enhancements

- Integration of truck-specific routing services.
- Real-time traffic monitoring.
- More accurate truck travel-time prediction.
- Advanced machine learning-based weather risk prediction.
- Route alerts for severe weather conditions.
- Support for additional weather and road safety datasets.

## 14.Conclusion

ClearHaul provides a weather-aware truck routing solution that combines road navigation and weather forecasting to help users compare alternative travel routes. By evaluating weather risks along road checkpoints and visualizing forecast conditions through an interactive heatmap, the system supports safer and more informed truck journey planning.
