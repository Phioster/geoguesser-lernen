// Wählt den nächsten Ort: Mischung der Ortstypen, Schwächen-Gewichtung, keine Wiederholungen.
export const DEFAULT_MIX = { random: 0.7, capital: 0.15, lehrbuch: 0.15 };

function weighted(items, weightOf, rng) {
  const total = items.reduce((s, it) => s + weightOf(it), 0);
  let r = rng() * total;
  for (const it of items) {
    r -= weightOf(it);
    if (r < 0) return it;
  }
  return items[items.length - 1];
}

export function pickNext({ pool, lehrbuch = [], stats = {}, recent = [], rng = Math.random, mix = DEFAULT_MIX }) {
  const byType = {
    random: pool.filter((l) => l.type === "random"),
    capital: pool.filter((l) => l.type === "capital"),
    lehrbuch: lehrbuch.map((e) => ({ pano: e.pano, lat: e.lat, lng: e.lng, country: e.country, type: "lehrbuch", category: e.category })),
  };
  const types = Object.keys(byType).filter((t) => byType[t].length && (mix[t] || 0) > 0);
  if (!types.length) throw new Error("Keine Orte verfügbar");
  const type = weighted(types, (t) => mix[t], rng);

  const recentSet = new Set(recent);
  let cand = byType[type].filter((l) => !recentSet.has(l.pano));
  if (!cand.length) cand = byType[type];

  const byCountry = {};
  for (const l of cand) (byCountry[l.country] ||= []).push(l);
  const factor = (c) => {
    const s = stats[c];
    return s ? 1 + (3 * s.missed) / (s.played + 2) : 1;
  };
  const country = weighted(Object.keys(byCountry), (c) => byCountry[c].length * factor(c), rng);
  const list = byCountry[country];
  return list[Math.floor(rng() * list.length)];
}
