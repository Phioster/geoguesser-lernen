import { test } from "node:test";
import assert from "node:assert/strict";
import { distanceKm, score } from "../js/geo.js";

test("distanceKm Berlin–Paris ≈ 878 km", () => {
  const d = distanceKm({ lat: 52.52, lng: 13.405 }, { lat: 48.8566, lng: 2.3522 });
  assert.ok(Math.abs(d - 878) < 5, `got ${d}`);
});

test("distanceKm same point is 0", () => {
  const p = { lat: 10, lng: 20 };
  assert.equal(distanceKm(p, p), 0);
});

test("distanceKm across antimeridian", () => {
  const d = distanceKm({ lat: 0, lng: 179.5 }, { lat: 0, lng: -179.5 });
  assert.ok(Math.abs(d - 111.2) < 1, `got ${d}`);
});

test("score values", () => {
  assert.equal(score(0), 5000);
  assert.equal(score(1492.7), 1839);
  assert.equal(score(20000), 0);
  assert.throws(() => score(-1));
});
