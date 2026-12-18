import { h, osmLayer } from "./dom.js";
import { streetViewFrame } from "./game.js";

export function renderViewer(root, ctx, p) {
  const mapEl = h("div", { class: "guessmap" });
  root.append(
    streetViewFrame(p.pano),
    h("div", { class: "topbar" },
      h("button", { onclick: () => { const b = p.back || "menu"; typeof b === "string" ? ctx.show(b) : ctx.show(b.screen, b.params); } }, "← Zurück"),
      h("span", { class: "count" }, p.title || ""),
    ),
    h("div", { class: "guessbox open-small" }, mapEl, p.note ? h("p", { class: "note" }, p.note) : null),
  );
  const map = L.map(mapEl, { zoomControl: false });
  osmLayer().addTo(map);
  const t = [p.lat, p.lng];
  L.circleMarker(t, { radius: 7, color: "#16a34a", fillOpacity: 1 }).addTo(map);
  if (p.guessLat != null) {
    L.marker([p.guessLat, p.guessLng]).addTo(map);
    map.fitBounds([t, [p.guessLat, p.guessLng]], { padding: [20, 20], maxZoom: 12 });
  } else map.setView(t, 5);
  return () => map.remove();
}
