import { useState } from "react";

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function TruckLogo() {
  return (
    <svg viewBox="0 0 128 72" aria-hidden="true">
      <path d="M5 47c15-18 25-26 48-31-12 8-20 15-26 25 14-13 30-20 53-23-15 9-24 18-31 28" fill="none" stroke="#06a86b" strokeWidth="5" strokeLinecap="round" />
      <path d="M28 42h58V24H55c-8 0-15 6-20 12z" fill="#087d59" />
      <path d="M84 30h18l15 13v13H84z" fill="#12324a" />
      <path d="M92 34h9l10 10H92z" fill="#b9e8ff" />
      <path d="M36 42h49v12H30z" fill="#0ab879" />
      <path d="M43 46h36M50 39h28" stroke="#fff" strokeWidth="2" strokeLinecap="round" />
      <circle cx="47" cy="58" r="8" fill="#102f46" />
      <circle cx="47" cy="58" r="3" fill="#dff6ff" />
      <circle cx="99" cy="58" r="8" fill="#102f46" />
      <circle cx="99" cy="58" r="3" fill="#dff6ff" />
      <path d="M3 53h29M9 59h23" stroke="#08a86b" strokeWidth="3" strokeLinecap="round" />
    </svg>
  );
}

function Landscape() {
  return (
    <svg className="auth-landscape" viewBox="0 0 1000 720" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <defs>
        <linearGradient id="auth-sky" x2="0" y2="1">
          <stop stopColor="#79c9f5" />
          <stop offset=".58" stopColor="#d9f3ff" />
          <stop offset="1" stopColor="#c8e9d8" />
        </linearGradient>
        <linearGradient id="auth-road" x2="0" y2="1">
          <stop stopColor="#52626a" />
          <stop offset="1" stopColor="#1f3440" />
        </linearGradient>
      </defs>
      <rect width="1000" height="720" fill="url(#auth-sky)" />
      <g fill="#fff" opacity=".72">
        <path d="M80 130c8-23 42-25 55-4 18-12 43 2 42 21H67c-7-8 1-17 13-17z" />
        <path d="M515 95c8-20 36-22 48-4 17-11 38 1 38 17H502c-7-6 2-13 13-13z" />
        <path d="M778 170c8-19 35-20 47-3 15-10 34 1 34 16h-97c-7-6 2-13 16-13z" />
      </g>
      <path d="M0 400 160 260l98 92 116-155 134 194 104-139 130 158 95-113 163 134v289H0z" fill="#81b7c9" />
      <path d="m160 260 40 37 58 55 58-78 58-77 49 69 39 56-46-19-40 20-40-26-35 22-41-12-47 20-39-22z" fill="#edf8f5" opacity=".9" />
      <path d="m508 391 104-139 54 65 76 93-47-21-46 17-41-26-42 22-39-11z" fill="#f3fbf9" opacity=".85" />
      <path d="M0 423c140-72 257-68 383-26 144 47 244-25 364-6 92 14 169 51 253 26v303H0z" fill="#4d9d63" />
      <path d="M0 482c153-59 274-57 398-14 129 45 255-19 371-4 94 12 158 43 231 27v229H0z" fill="#237d4b" />
      <g fill="#155c3d">
        <path d="m44 468 20-58 20 58zm15-25h10v45H59zM111 447l18-53 19 53zm14-22h9v42h-9zM218 452l20-60 20 60zm15-25h10v44h-10zM318 470l18-54 18 54zm14-22h9v40h-9zM875 457l22-65 22 65zm16-27h11v48h-11zM934 472l18-54 19 54zm14-23h9v42h-9z" />
      </g>
      <g fill="#2c854d">
        <path d="m73 495 20-63 21 63zm15-27h10v46H88zM160 468l17-51 18 51zm14-21h9v42h-9zM273 482l22-66 22 66zm16-28h11v46h-11zM804 482l18-56 19 56zm14-24h10v45h-10z" />
      </g>
      <path d="M-50 731c165-138 281-163 391-180 112-17 179-28 274-116 92-84 211-122 435-151v436H-50z" fill="#d7d9ca" />
      <path d="M-50 720c169-128 284-149 401-167 116-19 182-36 284-124 92-80 213-112 415-139v430H-50z" fill="url(#auth-road)" />
      <path d="M-8 691c160-112 273-134 377-151 123-21 195-43 295-126 95-78 209-105 383-128" fill="none" stroke="#f6f1d8" strokeWidth="5" opacity=".8" />
      <path d="M-8 691c160-112 273-134 377-151 123-21 195-43 295-126 95-78 209-105 383-128" fill="none" stroke="#fff" strokeWidth="4" strokeDasharray="22 24" opacity=".82" />
      <g transform="translate(630 420)">
        <path d="M0 83h190v91H0z" fill="#f2f6f5" stroke="#d3e2e4" strokeWidth="4" />
        <path d="M190 111h60l36 35v28H190z" fill="#087c5a" />
        <path d="M207 120h34l24 26h-51z" fill="#bdeaff" />
        <path d="M0 157h190v17H0zM190 157h96v17h-96z" fill="#0aa76b" />
        <path d="M12 95h164M12 105h164" stroke="#d6e0e1" strokeWidth="3" />
        <circle cx="51" cy="178" r="20" fill="#102f43" />
        <circle cx="51" cy="178" r="8" fill="#d9ebef" />
        <circle cx="231" cy="178" r="20" fill="#102f43" />
        <circle cx="231" cy="178" r="8" fill="#d9ebef" />
        <path d="M210 151h12" stroke="#ffe8a6" strokeWidth="5" strokeLinecap="round" />
      </g>
    </svg>
  );
}

function FieldIcon({ type }) {
  return type === "email" ? (
    <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2" /><path d="m4 7 8 6 8-6" /></svg>
  ) : (
    <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="4" y="10" width="16" height="11" rx="2" /><path d="M8 10V7a4 4 0 0 1 8 0v3M12 14v3" /></svg>
  );
}

function EyeIcon({ hidden }) {
  return hidden ? (
    <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 3l18 18M10.6 10.6a2 2 0 0 0 2.8 2.8M9.9 5.2A10.7 10.7 0 0 1 12 5c5.2 0 8.7 4.1 9.5 6-.3.8-1.2 2.1-2.6 3.3M6.2 6.2C3.9 7.6 2.7 9.8 2.5 11c.8 1.9 4.3 6 9.5 6 1 0 1.9-.2 2.7-.5" /></svg>
  ) : (
    <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2.5 12S6 6 12 6s9.5 6 9.5 6-3.5 6-9.5 6-9.5-6-9.5-6z" /><circle cx="12" cy="12" r="2.5" /></svg>
  );
}

export default function AuthPage({ onAuthenticated }) {
  const [mode, setMode] = useState("signup");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  function changeMode(nextMode) {
    setMode(nextMode);
    setError("");
    setConfirmPassword("");
    setShowConfirmPassword(false);
  }

  async function submit(event) {
    event.preventDefault();
    setError("");

    if (!emailPattern.test(email.trim())) {
      setError("Enter a valid email address.");
      return;
    }
    if (password.length < 8) {
      setError("Password must be at least 8 characters.");
      return;
    }
    if (mode === "signup" && password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setBusy(true);
    try {
      const csrfResponse = await fetch("/api/csrf");
      if (!csrfResponse.ok) throw new Error("Couldn't start a secure session.");
      const csrf = await csrfResponse.json();

      const response = await fetch(`/api/${mode}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "X-CSRFToken": csrf.csrfToken,
        },
        body: JSON.stringify({ email: email.trim(), password }),
      });
      const body = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(body.error || "Authentication failed. Try again.");
      onAuthenticated(body.email);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="auth-page">
      <section className="auth-visual" aria-label="ClearHaul route planning">
        <Landscape />
        <div className="auth-hero-brand">
          <span className="auth-logo"><TruckLogo /></span>
          <span><strong>Clear<span>Haul</span></strong><small>Smart Truck Route Optimization</small></span>
        </div>
        <div className="auth-copy">
          <p className="eyebrow">Weather-aware route planning</p>
          <h1>Plan Smarter.<br /><span>Drive Safer.</span></h1>
          <p>Optimize your truck routes with<br className="desktop-break" /> real-time weather insights.</p>
          <div className="auth-features">
            <div><span>✓</span><small>Weather<br />Aware Routing</small></div>
            <div><span>☀</span><small>Real-Time<br />Weather Data</small></div>
            <div><span>↗</span><small>Smarter<br />Route Planning</small></div>
          </div>
        </div>
      </section>

      <section className="auth-panel">
        <div className="auth-card">
          <div className="auth-card-brand">
            <span className="auth-logo"><TruckLogo /></span>
            <strong>Clear<span>Haul</span></strong>
          </div>
          <h2>{mode === "signup" ? "Create Account" : "Welcome Back"}</h2>
          <p className="auth-intro">
            {mode === "signup" ? "Join ClearHaul and start planning your routes today!" : "Log in to plan smarter and drive safer."}
          </p>
          <span className="auth-accent" />

          <form className="auth-form" onSubmit={submit}>
            <label className="auth-field">
              <span className="sr-only">Email address</span>
              <FieldIcon type="email" />
              <input
                type="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder="Email Address"
                autoComplete="email"
                aria-label="Email address"
                required
              />
            </label>
            <label className="auth-field password-field">
              <span className="sr-only">Password</span>
              <FieldIcon type="password" />
              <input
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                placeholder="Password"
                autoComplete={mode === "login" ? "current-password" : "new-password"}
                aria-label="Password"
                minLength="8"
                required
              />
              <button type="button" onClick={() => setShowPassword(!showPassword)} aria-label={showPassword ? "Hide password" : "Show password"}>
                <EyeIcon hidden={!showPassword} />
              </button>
            </label>
            {mode === "signup" && (
              <label className="auth-field password-field">
                <span className="sr-only">Confirm password</span>
                <FieldIcon type="password" />
                <input
                  type={showConfirmPassword ? "text" : "password"}
                  value={confirmPassword}
                  onChange={(event) => setConfirmPassword(event.target.value)}
                  placeholder="Confirm Password"
                  autoComplete="new-password"
                  aria-label="Confirm password"
                  minLength="8"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  aria-label={showConfirmPassword ? "Hide confirm password" : "Show confirm password"}
                >
                  <EyeIcon hidden={!showConfirmPassword} />
                </button>
              </label>
            )}
            {error && <p className="auth-error" role="alert">{error}</p>}
            <button className="auth-submit" disabled={busy}>
              {busy ? "Please wait…" : <>
                <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="9" cy="8" r="3" /><path d="M3.5 20c.5-3.4 2.3-5.3 5.5-5.3 2 0 3.4.7 4.4 2M19 11v8M15 15h8" /></svg>
                {mode === "signup" ? "Sign Up" : "Log In"}
              </>}
            </button>
          </form>

          <p className="auth-switch">
            {mode === "signup" ? "Already have an account?" : "Don't have an account?"}
            <button type="button" onClick={() => changeMode(mode === "signup" ? "login" : "signup")}>
              {mode === "signup" ? "Login" : "Sign Up"}
            </button>
          </p>
        </div>
      </section>
    </main>
  );
}
