// Entfernung und Punkte.
const R = 6371;
const rad = (d) => (d * Math.PI) / 180;

export function distanceKm(a, b) {
  const dLat = rad(b.lat - a.lat);
  const dLng = rad(b.lng - a.lng);
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.min(1, Math.sqrt(h)));
}

export function score(distanceKm) {
  if (!(distanceKm >= 0)) throw new RangeError("Entfernung muss >= 0 sein");
  return Math.round(5000 * Math.exp(-distanceKm / 1492.7));
}
