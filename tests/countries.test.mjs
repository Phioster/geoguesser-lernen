import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";
import { countryAt, pointInFeature } from "../js/countries.js";

const mini = JSON.parse(readFileSync(new URL("./fixtures/mini-borders.geojson", import.meta.url))).features;

test("countryAt finds polygons, respects holes and multipolygons", () => {
  assert.equal(countryAt(2, 2, mini), "AA");
  assert.equal(countryAt(5, 5, mini), "BB");
  assert.equal(countryAt(4.2, 4.2, mini), null);
  assert.equal(countryAt(30.5, 30.5, mini), "CC");
  assert.equal(countryAt(-50, -50, mini), null);
});

test("pointInFeature works without precomputed bbox", () => {
  assert.equal(pointInFeature(20.5, 20.5, mini[2]), true);
  assert.equal(pointInFeature(25, 25, mini[2]), false);
});

const coverage = JSON.parse(readFileSync(new URL("../data/coverage.json", import.meta.url)));

test("coverage weights are positive and codes unique", () => {
  const codes = coverage.map((c) => c.code);
  assert.equal(new Set(codes).size, codes.length);
  for (const c of coverage) assert.ok(c.weight > 0, c.code);
});

const bordersUrl = new URL("../data/countries.geojson", import.meta.url);
test("every coverage code exists in country borders", { skip: !existsSync(bordersUrl) && "borders not generated yet" }, () => {
  const have = new Set(JSON.parse(readFileSync(bordersUrl)).features.map((f) => f.properties.code));
  const missing = coverage.map((c) => c.code).filter((c) => !have.has(c));
  assert.deepEqual(missing, []);
});
