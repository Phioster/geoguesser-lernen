import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { collect, randomPointIn } from "../tools/collect.mjs";
import { pointInFeature } from "../js/countries.js";

const features = JSON.parse(readFileSync(new URL("./fixtures/mini-borders.geojson", import.meta.url))).features;
const coverage = [{ code: "AA", weight: 1 }];
const capitals = [{ country: "CC", name: "Cap", lat: 20.5, lng: 20.5 }];
function rng(seed = 7) { let a = seed; return () => { a = (a * 16807) % 2147483647; return a / 2147483647; }; }
const reply = (obj) => ({ ok: true, json: async () => obj });
const where = (url) => { const [lat, lng] = new URL(url).searchParams.get("location").split(",").map(Number); return { lat, lng }; };
let id = 0;
const okFetch = async (url) => reply({ status: "OK", pano_id: "P" + id++, location: where(url), copyright: "© Google" });
const base = { features, coverage, capitals, key: "k", targetRandom: 5, targetCapital: 0, concurrency: 2 };

test("collects OK Google panos for random targets", async () => {
  const out = await collect({ ...base, fetchFn: okFetch, rng: rng() });
  assert.equal(out.length, 5);
  for (const l of out) { assert.equal(l.country, "AA"); assert.equal(l.type, "random"); }
});

test("request URL has metadata params", async () => {
  let seen;
  await collect({ ...base, targetRandom: 1, fetchFn: async (u) => { seen = u; return okFetch(u); }, rng: rng() });
  const u = new URL(seen);
  assert.equal(u.pathname, "/maps/api/streetview/metadata");
  assert.equal(u.searchParams.get("radius"), "1000");
  assert.equal(u.searchParams.get("source"), "outdoor");
  assert.equal(u.searchParams.get("key"), "k");
});

test("ZERO_RESULTS skipped and terminates", async () => {
  const out = await collect({ ...base, fetchFn: async () => reply({ status: "ZERO_RESULTS" }), rng: rng() });
  assert.equal(out.length, 0);
});

test("third-party copyright skipped", async () => {
  const out = await collect({ ...base, fetchFn: async (u) => reply({ status: "OK", pano_id: "x" + id++, location: where(u), copyright: "© Max Mustermann" }), rng: rng() });
  assert.equal(out.length, 0);
});

test("pano in other country skipped", async () => {
  const out = await collect({ ...base, fetchFn: async () => reply({ status: "OK", pano_id: "y" + id++, location: { lat: 25, lng: 25 }, copyright: "© Google" }), rng: rng() });
  assert.equal(out.length, 0);
});

test("duplicate panos kept once", async () => {
  const out = await collect({ ...base, fetchFn: async (u) => reply({ status: "OK", pano_id: "same", location: where(u), copyright: "© Google" }), rng: rng() });
  assert.equal(out.length, 1);
});

test("capital targets produce capital entries", async () => {
  const out = await collect({ ...base, targetRandom: 0, targetCapital: 3, fetchFn: okFetch, rng: rng() });
  assert.equal(out.length, 3);
  for (const l of out) { assert.equal(l.type, "capital"); assert.equal(l.country, "CC"); }
});

test("randomPointIn stays inside feature (incl. hole)", () => {
  const r = rng(3);
  for (let i = 0; i < 1000; i++) { const p = randomPointIn(features[0], r); assert.ok(pointInFeature(p.lat, p.lng, features[0])); }
});

test("every coverage code has a capital", () => {
  const cov = JSON.parse(readFileSync(new URL("../data/coverage.json", import.meta.url))).map((c) => c.code);
  const caps = new Set(JSON.parse(readFileSync(new URL("../data/capitals.json", import.meta.url))).map((c) => c.country));
  assert.deepEqual(cov.filter((c) => !caps.has(c)), []);
});
