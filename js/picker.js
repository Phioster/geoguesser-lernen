// Wählt den nächsten Ort: Mischung der Ortstypen, Schwächen-Gewichtung, keine Wiederholungen.
export const DEFAULT_MIX = { random: 0.7, capital: 0.15, lehrbuch: 0.15 };
const LEHRBUCH_FULL = 20;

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
  // Kleine Lehrbuch-Sammlungen bekommen nur einen Teil ihres Anteils (volle 15 % ab 20 Orten).
  const weightOf = (t) => (mix[t] || 0) * (t === "lehrbuch" ? Math.min(1, byType.lehrbuch.length / LEHRBUCH_FULL) : 1);
  const recentSet = new Set(recent);
  const fresh = Object.fromEntries(Object.entries(byType).map(([t, l]) => [t, l.filter((x) => !recentSet.has(x.pano))]));
  let types = Object.keys(byType).filter((t) => fresh[t].length && weightOf(t) > 0);
  let source = fresh;
  if (!types.length) {
    types = Object.keys(byType).filter((t) => byType[t].length && weightOf(t) > 0);
    source = byType;
  }
  if (!types.length) throw new Error("Keine Orte verfügbar");
  const type = weighted(types, weightOf, rng);
  const cand = source[type];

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
