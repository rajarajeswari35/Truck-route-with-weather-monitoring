export const LEVELS = ["Low", "Moderate", "High", "Severe", "No Travel"];
export const COLORS = ["#2e9e5b", "#e8b400", "#f07b16", "#d63a2f", "#6b1f7c"];
export const when = (d) => new Date(d).toLocaleString([], { weekday: "short", hour: "numeric", minute: "2-digit" });
export const duration = (h) => { const m = Math.round(h * 60); return `${Math.floor(m / 60)}h ${m % 60}m`; };
