import { useEffect, useRef } from "react";
import L from "leaflet";
import { COLORS, LEVELS, when } from "./util";

export default function MapView({ data, selected, onSelect, hour, showHeat }) {
  const el = useRef(), map = useRef(), routeLayer = useRef(), heat = useRef([]);

  useEffect(() => {
    const m = (map.current = L.map(el.current, { zoomControl: false }).setView([22, 79], 4));
    L.control.zoom({ position: "topright" }).addTo(m);
    L.tileLayer("/api/map-tiles/{z}/{x}/{y}", {
      attribution: "Map tiles © Esri / © OpenStreetMap contributors © CARTO",
      maxZoom: 19,
    }).addTo(m);
    const pane = m.createPane("heat");
    Object.assign(pane.style, { zIndex: 350, filter: "blur(18px)", opacity: 0.55, pointerEvents: "none" });
    heat.current.renderer = L.svg({ pane: "heat", padding: 0.5 });
    routeLayer.current = L.layerGroup().addTo(m);
    return () => m.remove();
  }, []);

  // Create heat circles once per plan; the slider only restyles them
  useEffect(() => {
    if (!data) return;
    const { renderer } = heat.current;
    const circles = (data.heat || []).map((p) =>
      L.circle([p.lat, p.lon], { radius: 26000, stroke: false, renderer, interactive: false }).addTo(map.current));
    heat.current = Object.assign(circles, { renderer });
    map.current.fitBounds(L.latLngBounds(data.routes.flatMap((r) => r.line)), { padding: [40, 40] });
    return () => circles.forEach((c) => c.remove());
  }, [data]);

  useEffect(() => {
    heat.current.forEach((c, i) => {
      const v = data.heat[i].values[hour];
      c.setStyle({ fillColor: `hsl(${Math.max(130 - v * 45, -60)} 85% 48%)`, fillOpacity: showHeat ? 0.35 + v * 0.15 : 0 });
    });
  }, [data, hour, showHeat]);

  useEffect(() => {
    const group = routeLayer.current;
    group.clearLayers();
    if (!data) return;
    [...data.routes].sort((a) => (a.id === selected ? 1 : -1)).forEach((r) => {
      const on = r.id === selected;
      L.polyline(r.line, { color: on ? "#10243a" : "#66788a", weight: on ? 7 : 4, opacity: on ? 1 : 0.7 })
        .on("click", () => onSelect(r.id)).addTo(group);
      (r.checkpoints || []).forEach((c) =>
        L.circleMarker([c.lat, c.lon], { radius: on ? 7 : 4, color: "#fff", weight: on ? 2 : 1, fillColor: COLORS[c.level], fillOpacity: 1 })
          .bindPopup(`<b>${LEVELS[c.level]}</b>, mile ${Math.round(c.mile)}<br>ETA ${when(c.eta)}<br>Wind ${c.wind.toFixed(0)} mph<br>Rain ${c.rain.toFixed(2)} in/hr<br>Snow ${c.snow.toFixed(2)} in/hr`)
          .addTo(group));
    });
  }, [data, selected]);

  return <div ref={el} className="map" />;
}
