import { useEffect, useState } from "react";
import MapView from "./MapView";
import AuthPage from "./AuthPage";
import { COLORS, LEVELS, duration, when } from "./util";

const local = (d) => new Date(d - d.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
const navItems = [
  { id: "dashboard", label: "Dashboard", icon: "⌂" },
  { id: "route-planner", label: "Route Planner", icon: "⌖" },
  { id: "weather-monitoring", label: "Weather Monitoring", icon: "☀" },
  { id: "route-analytics", label: "Route Analytics", icon: "▥" },
];

export default function App() {
  const [user, setUser] = useState(null);
  const [checkingSession, setCheckingSession] = useState(true);

  useEffect(() => {
    fetch("/api/session")
      .then((response) => response.ok ? response.json() : { authenticated: false })
      .then((body) => setUser(body.authenticated ? body.email : null))
      .catch(() => setUser(null))
      .finally(() => setCheckingSession(false));
  }, []);

  if (checkingSession) return <div className="loading-screen"><span className="brand-mark">CH</span><p>Loading ClearHaul…</p></div>;
  if (!user) return <AuthPage onAuthenticated={setUser} />;

  return <Planner user={user} onLogout={() => setUser(null)} />;
}

function Planner({ user, onLogout }) {
  const [form, setForm] = useState({ origin: "Pune, Maharashtra, India", destination: "Kathmandu, Nepal", depart: local(new Date(Date.now() + 3600000)), load: 35000, step: 25 });
  const [data, setData] = useState(null), [selected, setSelected] = useState(0);
  const [hour, setHour] = useState(0), [showHeat, setShowHeat] = useState(true);
  const [busy, setBusy] = useState(false), [error, setError] = useState("");
  const [matches, setMatches] = useState({ origin: [], destination: [] });
  const [selectedPlaces, setSelectedPlaces] = useState({ origin: null, destination: null });
  const [searching, setSearching] = useState("");
  const [activeNav, setActiveNav] = useState("dashboard");
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [settingsReturnView, setSettingsReturnView] = useState("dashboard");
  const [fullMap, setFullMap] = useState(false);
  const field = (name) => ({ value: form[name], required: true, onChange: (e) => setForm({ ...form, [name]: e.target.value }) });

  function closeSettings() {
    setSettingsOpen(false);
    setActiveNav(settingsReturnView);
  }

  function changePlace(name, value) {
    setForm({ ...form, [name]: value });
    setMatches({ ...matches, [name]: [] });
    setSelectedPlaces({ ...selectedPlaces, [name]: null });
  }

  function selectPlace(name, place) {
    setSelectedPlaces({ ...selectedPlaces, [name]: place });
    setMatches({ ...matches, [name]: [] });
  }

  async function findPlace(name) {
    setSearching(name);
    setError("");
    try {
      const res = await fetch(`/api/locations?q=${encodeURIComponent(form[name])}`);
      const body = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(body.error || "Couldn't search for that place.");
      setMatches({ ...matches, [name]: body.locations });
      setSelectedPlaces({ ...selectedPlaces, [name]: null });
      if (!body.locations.length) setError(`No matches for “${form[name]}”. Add the district or city, state/province, and country.`);
    } catch (err) {
      setError(err.message);
    } finally {
      setSearching("");
    }
  }

  async function submit(e) {
    e.preventDefault();
    if (!selectedPlaces.origin || !selectedPlaces.destination) {
      setError("Search for and select a matching place for both origin and destination.");
      return;
    }
    setBusy(true);
    setError("");
    try {
      const res = await fetch("/api/plan", {
        method: "POST",
        body: JSON.stringify({
          ...form,
          origin: selectedPlaces.origin,
          destination: selectedPlaces.destination,
          depart: new Date(form.depart).toISOString(),
        }),
      });
      const body = await res.json().catch(() => ({}));
      if (!res.ok || !body.routes) throw new Error(body.error || "The server didn't respond. Try again.");
      setData(body);
      setSelected(body.routes[0].id);
      setHour(0);
    } catch (err) {
      setError(err.message);
    }
    setBusy(false);
  }

  const route = data?.routes.find((r) => r.id === selected);
  const weatherAvailable = data?.weather_available !== false;
  const riskMiles = route?.level_miles || [0, 0, 0, 0, 0];
  const riskTotal = riskMiles.reduce((sum, miles) => sum + miles, 0);
  let gradientStop = 0;
  const riskGradient = riskTotal
    ? riskMiles.map((miles, i) => {
      const start = gradientStop;
      gradientStop += (miles / riskTotal) * 100;
      return `${COLORS[i]} ${start}% ${gradientStop}%`;
    }).join(", ")
    : "#e7edf1";
  const weatherPoint = route?.checkpoints?.[0];
  const today = new Date().toLocaleDateString(undefined, { weekday: "short", month: "short", day: "numeric", year: "numeric" });
  const displayName = user.split("@")[0];

  async function logout() {
    try {
      const csrfResponse = await fetch("/api/csrf");
      if (!csrfResponse.ok) throw new Error("Couldn't start a secure session.");
      const csrf = await csrfResponse.json();
      const logoutResponse = await fetch("/api/logout", {
        method: "POST",
        headers: { "X-CSRFToken": csrf.csrfToken },
      });
      if (!logoutResponse.ok) throw new Error("Couldn't log out. Please try again.");
    } catch {
      window.alert("Couldn't log out. Please try again.");
      return;
    }
    onLogout();
  }

  if (fullMap) {
    return (
      <FullMap
        data={data}
        selected={selected}
        onSelect={setSelected}
        hour={hour}
        setHour={setHour}
        showHeat={showHeat}
        setShowHeat={setShowHeat}
        depart={form.depart}
        onBack={() => setFullMap(false)}
      />
    );
  }

  return (
    <main className="dashboard-shell" data-view={activeNav}>
      <aside className="dashboard-sidebar">
        <div className="sidebar-brand">
          <span className="truck-mark" aria-hidden="true">🚚</span>
          <strong>ClearHaul</strong>
          <small>SMART TRUCK ROUTE OPTIMIZATION</small>
        </div>

        <nav className="sidebar-nav" aria-label="Dashboard sections">
          {navItems.map((item) => (
            <button
              key={item.id}
              type="button"
              aria-current={activeNav === item.id ? "page" : undefined}
              className={`nav-link ${activeNav === item.id ? "active" : ""}`}
              onClick={() => setActiveNav(item.id)}
            >
              <span aria-hidden="true">{item.icon}</span>
              {item.label}
            </button>
          ))}
          <button type="button" className={`nav-link ${activeNav === "settings" ? "active" : ""}`} onClick={() => {
            setSettingsReturnView(activeNav);
            setActiveNav("settings");
            setSettingsOpen(true);
          }}>
            <span aria-hidden="true">⚙</span>
            Settings
          </button>
        </nav>

        <div className="sidebar-status">
          <span className="status-dot" />
          <div><strong>Workspace ready</strong><small>Weather &amp; traffic planning</small></div>
        </div>
        <div className="sidebar-account">
          <span className="account-avatar">{displayName.slice(0, 1).toUpperCase()}</span>
          <span className="account-name" title={user}>{displayName}</span>
        </div>
        <button type="button" className="sidebar-logout" onClick={logout}><span aria-hidden="true">↪</span> Log out</button>
      </aside>

      <div className="dashboard-content" id="dashboard">
        <div className="dashboard-topbar">
          <div>
            <h1>Welcome to ClearHaul</h1>
            <p>Plan smarter. Drive safer.</p>
          </div>
          <div className="topbar-actions">
            <span className="date-chip"><span aria-hidden="true">▣</span>{today}</span>
            <span className="ready-chip"><span className="status-dot" /> Ready</span>
          </div>
        </div>

        <section className="metric-grid" aria-label="Route summary">
          <article className="metric-card distance">
            <span className="metric-icon" aria-hidden="true">↗</span>
            <div><strong>{route ? `${Math.round(route.miles)} mi` : "—"}</strong><span>{weatherAvailable ? "Recommended Distance" : "Fastest Route Distance"}</span></div>
          </article>
          <article className="metric-card duration-card">
            <span className="metric-icon" aria-hidden="true">◷</span>
            <div><strong>{route ? duration(route.hours) : "—"}</strong><span>Estimated Duration</span></div>
          </article>
          <article className="metric-card weather-card">
            <span className="metric-icon" aria-hidden="true">☀</span>
            <div><strong>{route ? (weatherAvailable ? LEVELS[route.worst] : "Unavailable") : "—"}</strong><span>Weather Risk</span></div>
          </article>
          <article className="metric-card alternatives">
            <span className="metric-icon" aria-hidden="true">⤴</span>
            <div><strong>{data ? Math.max(0, data.routes.length - 1) : "—"}</strong><span>Alternative Routes</span></div>
          </article>
        </section>

        <section className="dashboard-workspace">
          <article className="panel planner-panel" id="route-planner">
            <div className="panel-heading planner-heading">
              <h2><span className="heading-icon" aria-hidden="true">⌖</span>Route Planner</h2>
              <span className="panel-chevron" aria-hidden="true">⌃</span>
            </div>
            <form className="planner-form" onSubmit={submit}>
              {["origin", "destination"].map((name) => (
                <div className="place-field" key={name}>
                  <label>
                    {name === "origin" ? "Origin" : "Destination"}
                    <input
                      value={form[name]}
                      required
                      placeholder="City, state, country"
                      disabled={searching === name}
                      onChange={(e) => changePlace(name, e.target.value)}
                    />
                  </label>
                  <button
                    type="button"
                    className="find-place"
                    aria-label={`Find matching ${name}`}
                    title="Find matching place"
                    disabled={searching !== "" || !form[name].trim()}
                    onClick={() => findPlace(name)}
                  >⌕</button>
                  {matches[name].length > 0 && (
                    <div className="place-results" role="listbox" aria-label={`${name} matches`}>
                      {matches[name].map((place, i) => (
                        <button
                          type="button"
                          role="option"
                          aria-selected={selectedPlaces[name]?.lat === place.lat && selectedPlaces[name]?.lon === place.lon}
                          className="place-result"
                          key={`${place.lat},${place.lon},${i}`}
                          onClick={() => selectPlace(name, place)}
                        >
                          <strong>{place.name}</strong>
                          <small>{[place.addresstype, place.type, place.category].filter(Boolean).join(" · ")}</small>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              ))}
              <label className="departure-field">Departure<input type="datetime-local" {...field("depart")} /></label>
              <label>Load (lb)<input type="number" min="0" max="200000" {...field("load")} /></label>
              <label>Check weather every<select {...field("step")}>{[10, 25, 50].map((step) => <option key={step} value={step}>{step} miles</option>)}</select></label>
              <button className="plan-button" disabled={busy || searching !== ""}>
                <span aria-hidden="true">➤</span>{busy ? "Checking roads & weather…" : "Plan Routes"}
              </button>
              {data && (
                <button type="button" className="start-map-button planner-start-map" onClick={() => setFullMap(true)}>
                    <span aria-hidden="true">⛶</span>Start
                </button>
              )}
            </form>
            {error && <p className="planner-error" role="alert">{error}</p>}
          </article>

          <article className="panel map-panel" id="weather-monitoring">
            <div className="map-panel-heading">
              <h2><span className="heading-icon" aria-hidden="true">●</span>Route Map</h2>
              {data?.weather_available === false ? (
                <span className="weather-unavailable-note">Route only · weather risk not assessed</span>
              ) : (
                <div className="map-legend" aria-label="Weather risk legend">
                  {LEVELS.map((level, i) => <span key={level}><i style={{ background: COLORS[i] }} />{level}</span>)}
                </div>
              )}
            </div>
            <div className="map-stage">
              <MapView data={data} selected={selected} onSelect={setSelected} hour={hour} showHeat={showHeat} />
              {data && weatherAvailable && (
                <div className="heatmap-control">
                  <div className="heatmap-control-heading">
                    <label><input type="checkbox" checked={showHeat} onChange={(e) => setShowHeat(e.target.checked)} />Weather Heatmap</label>
                    <strong>+{hour} h · {when(new Date(form.depart).getTime() + hour * 3600000)}</strong>
                  </div>
                  <input type="range" min="0" max="48" value={hour} aria-label="Forecast hours after departure" onChange={(e) => {
                    setHour(+e.target.value);
                    setShowHeat(true);
                  }} />
                </div>
              )}
            </div>
          </article>
        </section>

        <section className="dashboard-bottom" id="route-analytics">
          <article className="panel recommendations-panel">
            <div className="panel-heading"><h2><span aria-hidden="true">🏆</span>Route Recommendations</h2></div>
            <div className="recommendation-list">
              {data?.routes.map((item, i) => (
                <button
                  type="button"
                  key={item.id}
                  className={`recommendation ${item.id === selected ? "selected" : ""}`}
                  onClick={() => setSelected(item.id)}
                >
                  <span className="recommendation-main">
                    <strong>{i ? `Alternative ${i}` : weatherAvailable ? "Recommended" : "Fastest estimate"}</strong>
                    <small>{Math.round(item.miles)} mi · {duration(item.hours)}</small>
                  </span>
                  <span className="recommendation-meta">
                    <small>{weatherAvailable
                      ? `Arrive ${when(item.checkpoints.at(-1).eta)}`
                      : `ETA ${when(new Date(form.depart).getTime() + item.hours * 3600000)}`}</small>
                    {weatherAvailable
                      ? <span className="risk-pill" style={{ background: COLORS[item.worst] }}>{LEVELS[item.worst]}</span>
                      : <span className="weather-unavailable-pill">Not assessed</span>}
                  </span>
                  <span className="recommendation-arrow" aria-hidden="true">›</span>
                </button>
              ))}
              {!data && <p className="empty-note">Plan a route to compare safer alternatives.</p>}
              {weatherAvailable && data && data.routes[0].worst === 4 && <p className="risk-warning">Even the best route has No Travel conditions. Delay departure.</p>}
            </div>
          </article>

          <article className="panel analytics-panel">
            <div className="panel-heading"><h2><span aria-hidden="true">☁</span>{weatherAvailable ? "Weather Analytics" : "Route Overview"}</h2></div>
            <div className="analytics-content">
              {weatherAvailable ? (
                <>
                  <div className="risk-donut" style={{ background: `conic-gradient(${riskGradient})` }}>
                    <div><strong>{route ? `${Math.round((riskMiles[0] / (riskTotal || 1)) * 100)}%` : "—"}</strong><span>{route ? "Low Risk" : "Route Risk"}</span></div>
                  </div>
                  <div className="risk-breakdown">
                    {LEVELS.map((level, i) => (
                      <div key={level}><i style={{ background: COLORS[i] }} /><span>{level}</span><strong>{riskTotal ? `${Math.round((riskMiles[i] / riskTotal) * 100)}%` : "—"}</strong></div>
                    ))}
                  </div>
                  <div className="weather-summary">
                    <strong>Route Start</strong>
                    <span>Wind <b>{weatherPoint ? `${weatherPoint.wind.toFixed(0)} mph` : "—"}</b></span>
                    <span>Rain <b>{weatherPoint ? `${weatherPoint.rain.toFixed(2)} in/hr` : "—"}</b></span>
                    <span>Snow <b>{weatherPoint ? `${weatherPoint.snow.toFixed(2)} in/hr` : "—"}</b></span>
                  </div>
                </>
              ) : (
                <div className="weather-unavailable-card" role="status">
                  <strong>Weather risk is unavailable</strong>
                  <p>{data.weather_message}</p>
                  <span>Routes are ranked by estimated travel time, not weather safety.</span>
                  {route && (
                    <div className="route-overview-stats">
                      <span>Selected route<strong>{Math.round(route.miles)} mi · {duration(route.hours)}</strong></span>
                      <span>Estimated arrival<strong>{when(new Date(form.depart).getTime() + route.hours * 3600000)}</strong></span>
                    </div>
                  )}
                </div>
              )}
            </div>
          </article>

          <article className="panel details-panel" id="weather-details">
            <div className="panel-heading"><h2><span aria-hidden="true">☷</span>{weatherAvailable ? "Weather Details" : "Planned Route Details"}</h2></div>
            <div className="details-table">
              {data?.weather_available === false ? (
                <>
                  <table>
                    <thead><tr><th>Route</th><th>Distance</th><th>Drive time</th><th>ETA</th><th>Weather</th></tr></thead>
                    <tbody>{data.routes.map((item, i) => (
                      <tr key={item.id}>
                        <td>{i ? `Alternative ${i}` : "Fastest estimate"}</td>
                        <td>{Math.round(item.miles)} mi</td>
                        <td>{duration(item.hours)}</td>
                        <td>{when(new Date(form.depart).getTime() + item.hours * 3600000)}</td>
                        <td><span className="weather-unavailable-pill">Not assessed</span></td>
                      </tr>
                    ))}</tbody>
                  </table>
                  <p className="route-weather-note">{data.weather_message}</p>
                </>
              ) : route && weatherAvailable ? (
                <table>
                  <thead><tr><th>Mile</th><th>ETA</th><th>Wind</th><th>Rain</th><th>Snow</th><th>Risk</th></tr></thead>
                  <tbody>{route.checkpoints.map((checkpoint) => (
                    <tr key={checkpoint.mile}>
                      <td>{Math.round(checkpoint.mile)}</td>
                      <td>{when(checkpoint.eta)}</td>
                      <td>{checkpoint.wind.toFixed(0)}</td>
                      <td>{checkpoint.rain.toFixed(2)}</td>
                      <td>{checkpoint.snow.toFixed(2)}</td>
                      <td><span className="table-risk" style={{ background: COLORS[checkpoint.level] }}>{LEVELS[checkpoint.level]}</span></td>
                    </tr>
                  ))}</tbody>
                </table>
              ) : <p className="empty-note">Weather checkpoints appear here after route planning.</p>}
            </div>
          </article>
        </section>
      </div>

      {settingsOpen && (
        <div className="settings-backdrop" onClick={closeSettings}>
          <section className="settings-dialog" role="dialog" aria-modal="true" aria-labelledby="settings-title" onClick={(event) => event.stopPropagation()}>
            <button type="button" className="settings-close" aria-label="Close settings" onClick={closeSettings}>×</button>
            <h2 id="settings-title">Workspace Settings</h2>
            <p>Signed in as <strong>{user}</strong></p>
            <p className="settings-description">Planner defaults are applied immediately to your next route.</p>
            <label className="settings-field">
              Default truck load (lb)
              <input
                type="number"
                min="0"
                max="200000"
                value={form.load}
                onChange={(event) => setForm({ ...form, load: event.target.value })}
              />
            </label>
            <label className="settings-field">
              Weather check interval
              <select value={form.step} onChange={(event) => setForm({ ...form, step: event.target.value })}>
                {[10, 25, 50].map((step) => <option key={step} value={step}>{step} miles</option>)}
              </select>
            </label>
            <label className="settings-toggle">
              <input type="checkbox" checked={showHeat} onChange={(event) => setShowHeat(event.target.checked)} />
              Use the weather heatmap on new routes
            </label>
            <button type="button" className="plan-button" onClick={closeSettings}>Done</button>
          </section>
        </div>
      )}
    </main>
  );
}

function FullMap({ data, selected, onSelect, hour, setHour, showHeat, setShowHeat, depart, onBack }) {
  const route = data?.routes.find((item) => item.id === selected);
  const weatherAvailable = data?.weather_available !== false;

  return (
    <main className="full-map-page">
      <MapView data={data} selected={selected} onSelect={onSelect} hour={hour} showHeat={showHeat} />
      <div className="full-map-toolbar">
        <div className="full-map-brand">
          <span aria-hidden="true">🚚</span>
          <span><strong>ClearHaul</strong><small>{route ? `${Math.round(route.miles)} mi · ${duration(route.hours)}` : "Full map view"}</small></span>
        </div>
        <button type="button" className="full-map-back" onClick={onBack}><span aria-hidden="true">←</span>Dashboard</button>
      </div>
      {weatherAvailable && (
        <div className="map-legend full-map-legend" aria-label="Weather risk legend">
          {LEVELS.map((level, i) => <span key={level}><i style={{ background: COLORS[i] }} />{level}</span>)}
        </div>
      )}
      {!data && (
        <div className="full-map-empty">
          <strong>Your map is ready</strong>
          <span>Plan a route to see its roads and weather risk here.</span>
          <button type="button" onClick={onBack}>Open Route Planner</button>
        </div>
      )}
      {data && !weatherAvailable && (
        <div className="full-map-weather-note">{data.weather_message}</div>
      )}
      {data && weatherAvailable && (
        <div className="heatmap-control full-map-heatmap-control">
          <div className="heatmap-control-heading">
            <label><input type="checkbox" checked={showHeat} onChange={(e) => setShowHeat(e.target.checked)} />Weather Heatmap</label>
            <strong>+{hour} h · {when(new Date(depart).getTime() + hour * 3600000)}</strong>
          </div>
          <input type="range" min="0" max="48" value={hour} aria-label="Forecast hours after departure" onChange={(e) => {
            setHour(+e.target.value);
            setShowHeat(true);
          }} />
        </div>
      )}
    </main>
  );
}
