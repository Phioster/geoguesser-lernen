// Sammelt geprüfte Street-View-Orte. Läuft in GitHub Actions (nie auf dem Handy).
import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { countryAt, pointInFeature, featureBbox } from "../js/countries.js";

const META = "https://maps.googleapis.com/maps/api/streetview/metadata";

export function randomPointIn(feature, rng = Math.random, maxTries = 100000) {
  const [x0, y0, x1, y1] = feature.bbox || featureBbox(feature);
  for (let i = 0; i < maxTries; i++) {
    const lng = x0 + rng() * (x1 - x0);
    const lat = y0 + rng() * (y1 - y0);
    if (pointInFeature(lat, lng, feature)) return { lat, lng };
  }
  throw new Error(`Kein Punkt in ${feature.properties.code} gefunden`);
}

function pointNear(lat, lng, km, rng) {
  const r = km * Math.sqrt(rng());
  const a = rng() * 2 * Math.PI;
  return {
    lat: lat + (r / 111.32) * Math.cos(a),
    lng: lng + (r / (111.32 * Math.cos((lat * Math.PI) / 180))) * Math.sin(a),
  };
}

export async function collect({ features, coverage, capitals, fetchFn = fetch, key, targetRandom = 17000, targetCapital = 3000, concurrency = 8, rng = Math.random, log = () => {} }) {
  const byCode = {};
  for (const f of features) byCode[f.properties.code] ||= f;
  const seen = new Set();
  const out = [];
  let requests = 0;

  const jobs = [];
  const wSum = coverage.reduce((s, c) => s + c.weight, 0);
  if (targetRandom > 0)
    for (const c of coverage) {
      const f = byCode[c.code];
      if (!f) { log(`Keine Grenze für ${c.code}`); continue; }
      jobs.push({ code: c.code, type: "random", target: Math.max(1, Math.round((targetRandom * c.weight) / wSum)), point: () => randomPointIn(f, rng) });
    }
  if (targetCapital > 0) {
    const per = Math.max(1, Math.round(targetCapital / capitals.length));
    for (const cap of capitals) jobs.push({ code: cap.country, type: "capital", target: per, point: () => pointNear(cap.lat, cap.lng, 5, rng) });
  }

  async function runJob(job) {
    let got = 0;
    const maxAttempts = job.target * 15 + 20;
    for (let a = 0; a < maxAttempts && got < job.target; a++) {
      const p = job.point();
      const url = `${META}?location=${p.lat.toFixed(6)},${p.lng.toFixed(6)}&radius=1000&source=outdoor&key=${encodeURIComponent(key)}`;
      requests++;
      let m;
      try {
        const res = await fetchFn(url);
        if (!res.ok) continue;
        m = await res.json();
      } catch {
        continue;
      }
      if (m.status !== "OK" || !m.pano_id || !m.location || !String(m.copyright || "").includes("Google")) continue;
      if (seen.has(m.pano_id)) continue;
      const { lat, lng } = m.location;
      if (countryAt(lat, lng, features) !== job.code) continue;
      seen.add(m.pano_id);
      out.push({ pano: m.pano_id, lat: +lat.toFixed(6), lng: +lng.toFixed(6), country: job.code, type: job.type });
      got++;
    }
    log(`${job.type} ${job.code}: ${got}/${job.target}`);
  }

  const queue = [...jobs];
  await Promise.all(Array.from({ length: concurrency }, async () => { while (queue.length) await runJob(queue.shift()); }));
  log(`Anfragen gesamt: ${requests}, Orte: ${out.length}`);
  return out;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const key = process.env.STREETVIEW_KEY;
  if (!key) { console.error("STREETVIEW_KEY fehlt"); process.exit(1); }
  const read = (p) => JSON.parse(readFileSync(p, "utf8"));
  const out = await collect({
    features: read("data/countries.geojson").features,
    coverage: read("data/coverage.json"),
    capitals: read("data/capitals.json"),
    key,
    targetRandom: Number(process.env.TARGET_RANDOM || 17000),
    targetCapital: Number(process.env.TARGET_CAPITAL || 3000),
    log: console.log,
  });
  writeFileSync("data/locations.json", JSON.stringify(out));
}
