// Baut data/countries.geojson aus Natural Earth 1:10m. Läuft nur in GitHub Actions.
import { writeFileSync, readFileSync, mkdirSync, statSync } from "node:fs";
import { execSync } from "node:child_process";
import { featureBbox } from "../js/countries.js";

const SRC = "https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson/ne_10m_admin_0_countries.geojson";
// Französische Überseegebiete, die als eigene "Länder" zählen (lat/lng-Kasten).
const SPLIT_FR = {
  RE: [-21.5, -20.8, 55.1, 56],
  MQ: [14.3, 15, -61.3, -60.7],
  GP: [15.8, 16.6, -61.9, -61.0],
  GF: [2, 6, -54.7, -51.5],
  YT: [-13.1, -12.5, 45, 45.4],
};

const raw = await (await fetch(SRC)).json();
const out = [];
for (const f of raw.features) {
  let code = f.properties.ISO_A2_EH;
  if (!code || code === "-99") code = f.properties.ISO_A2;
  if (!code || code === "-99") continue;
  if (code === "FR" && f.geometry.type === "MultiPolygon") {
    const rest = [];
    const parts = {};
    for (const poly of f.geometry.coordinates) {
      const [x0, y0, x1, y1] = featureBbox({ geometry: { type: "Polygon", coordinates: poly } });
      const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2;
      const hit = Object.entries(SPLIT_FR).find(([, [la0, la1, ln0, ln1]]) => cy >= la0 && cy <= la1 && cx >= ln0 && cx <= ln1);
      if (hit) (parts[hit[0]] ||= []).push(poly);
      else rest.push(poly);
    }
    out.push({ type: "Feature", properties: { code: "FR" }, geometry: { type: "MultiPolygon", coordinates: rest } });
    for (const [c, polys] of Object.entries(parts))
      out.push({ type: "Feature", properties: { code: c }, geometry: { type: "MultiPolygon", coordinates: polys } });
    continue;
  }
  out.push({ type: "Feature", properties: { code }, geometry: f.geometry });
}
mkdirSync("tmp", { recursive: true });
writeFileSync("tmp/raw.geojson", JSON.stringify({ type: "FeatureCollection", features: out }));
execSync("npx --yes mapshaper@0.6 tmp/raw.geojson -simplify 8% keep-shapes -o tmp/simple.geojson precision=0.001", { stdio: "inherit" });

const simple = JSON.parse(readFileSync("tmp/simple.geojson"));
for (const f of simple.features) f.bbox = featureBbox(f).map((v) => Math.round(v * 1000) / 1000);
writeFileSync("data/countries.geojson", JSON.stringify(simple));

const size = statSync("data/countries.geojson").size;
console.log(`countries.geojson: ${simple.features.length} features, ${(size / 1e6).toFixed(2)} MB`);
const have = new Set(simple.features.map((f) => f.properties.code));
const missing = JSON.parse(readFileSync("data/coverage.json")).map((c) => c.code).filter((c) => !have.has(c));
if (missing.length) { console.error("Fehlende Coverage-Codes:", missing.join(" ")); process.exit(1); }
if (size > 1.5e6) { console.error("Datei zu groß"); process.exit(1); }
