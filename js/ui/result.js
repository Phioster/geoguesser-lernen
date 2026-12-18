import { h, fmtKm, osmLayer } from "./dom.js";
import { renderHintCard } from "./hintcard.js";
import { endSession } from "./game.js";

export function renderResult(root, ctx, { guess: g }) {
  const hit = g.guessCountry === g.country;
  const mapEl = h("div", { class: "resultmap" });
  root.append(
    mapEl,
    h("div", { class: "page" },
      h("div", { class: "verdict " + (hit ? "hit" : "miss") },
        h("div", { class: "big-num" }, g.score.toLocaleString("de-DE"), h("small", {}, " Punkte")),
        h("div", {}, `${ctx.countryName(g.country)} · ${fmtKm(g.distanceKm)} daneben`),
        h("div", { class: "tag" }, hit ? "✓ Land getroffen" : "✗ Land verfehlt"),
      ),
      h("div", { class: "row" },
        h("button", { onclick: () => endSession(ctx) }, "Runde beenden"),
        h("button", { class: "primary", onclick: () => ctx.show("game") }, "Weiter"),
      ),
      h("h2", {}, "Darauf achten"),
      renderHintCard(g.country, ctx, { back: { screen: "result", params: { guess: g } } }),
      !hit && g.guessCountry && ctx.hints[g.guessCountry]
        ? [h("h2", {}, `Du hast getippt: ${ctx.countryName(g.guessCountry)}`), renderHintCard(g.guessCountry, ctx, { compact: true, back: { screen: "result", params: { guess: g } } })]
        : null,
    ),
  );
  const map = L.map(mapEl, { worldCopyJump: true });
  osmLayer().addTo(map);
  const t = [g.lat, g.lng];
  // Tipp auf die Seite des Ziels verschieben, damit die Linie nicht um die ganze Welt läuft.
  let gl = g.guessLng;
  while (gl - g.lng > 180) gl -= 360;
  while (g.lng - gl > 180) gl += 360;
  const p = [g.guessLat, gl];
  L.circleMarker(t, { radius: 8, color: "#22c55e", fillOpacity: 1 }).addTo(map).bindTooltip("Ziel");
  L.marker(p).addTo(map).bindTooltip("Dein Tipp");
  L.polyline([t, p], { dashArray: "6 6", color: "#f5f5f5" }).addTo(map);
  map.fitBounds([t, p], { padding: [30, 30], maxZoom: 12 });
  return () => map.remove();
}
