// Ländergrenzen: Punkt-in-Polygon und Land zu Koordinaten.

function ringContains(ring, x, y) {
  let inside = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [xi, yi] = ring[i];
    const [xj, yj] = ring[j];
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) inside = !inside;
  }
  return inside;
}

function polygonContains(rings, x, y) {
  if (!ringContains(rings[0], x, y)) return false;
  for (let k = 1; k < rings.length; k++) if (ringContains(rings[k], x, y)) return false;
  return true;
}

export function featureBbox(feature) {
  let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
  const g = feature.geometry;
  const polys = g.type === "Polygon" ? [g.coordinates] : g.coordinates;
  for (const p of polys)
    for (const [x, y] of p[0]) {
      if (x < minX) minX = x;
      if (y < minY) minY = y;
      if (x > maxX) maxX = x;
      if (y > maxY) maxY = y;
    }
  return [minX, minY, maxX, maxY];
}

export function pointInFeature(lat, lng, feature) {
  const b = feature.bbox || (feature.bbox = featureBbox(feature));
  if (lng < b[0] || lng > b[2] || lat < b[1] || lat > b[3]) return false;
  const g = feature.geometry;
  if (g.type === "Polygon") return polygonContains(g.coordinates, lng, lat);
  if (g.type === "MultiPolygon") return g.coordinates.some((p) => polygonContains(p, lng, lat));
  return false;
}

export function countryAt(lat, lng, features) {
  for (const f of features) if (pointInFeature(lat, lng, f)) return f.properties.code;
  return null;
}

export async function loadCountries(url = "data/countries.geojson") {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Ländergrenzen nicht ladbar (${res.status})`);
  return (await res.json()).features;
}
