import { test } from "node:test";
import assert from "node:assert/strict";
import { pickNext } from "../js/picker.js";

function mulberry32(a) {
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const loc = (i, country, type) => ({ pano: `${type}-${country}-${i}`, lat: 0, lng: 0, country, type });
const pool = [];
for (let i = 0; i < 100; i++) for (const c of ["PL", "DE"]) { pool.push(loc(i, c, "random")); pool.push(loc(i, c, "capital")); }

test("empty lehrbuch: share redistributed", () => {
  const rng = mulberry32(1);
  const counts = { random: 0, capital: 0, lehrbuch: 0 };
  for (let i = 0; i < 10000; i++) counts[pickNext({ pool, lehrbuch: [], stats: {}, recent: [], rng }).type]++;
  assert.equal(counts.lehrbuch, 0);
  assert.ok(Math.abs(counts.random / 10000 - 0.8235) < 0.02, JSON.stringify(counts));
});

test("lehrbuch entries are picked and tagged", () => {
  const rng = mulberry32(2);
  const lb = [{ pano: "L1", lat: 1, lng: 1, country: "PL", category: "poller", note: "", at: "t" }];
  let hits = 0;
  for (let i = 0; i < 2000; i++) { const p = pickNext({ pool, lehrbuch: lb, stats: {}, recent: [], rng }); if (p.type === "lehrbuch") { hits++; assert.equal(p.pano, "L1"); } }
  assert.ok(Math.abs(hits / 2000 - 0.15) < 0.03, String(hits));
});

test("often missed country is picked more", () => {
  const rng = mulberry32(3);
  const stats = { PL: { played: 10, missed: 10, avgScore: 0, confusions: [] } };
  const c = { PL: 0, DE: 0 };
  for (let i = 0; i < 10000; i++) c[pickNext({ pool, lehrbuch: [], stats, recent: [], rng }).country]++;
  assert.ok(c.PL / c.DE > 2, JSON.stringify(c));
});

test("recent panos are avoided while alternatives exist", () => {
  const small = [loc(1, "PL", "random"), loc(2, "PL", "random"), loc(3, "PL", "random")];
  const recent = [small[0].pano, small[1].pano];
  for (let s = 0; s < 50; s++) assert.equal(pickNext({ pool: small, lehrbuch: [], stats: {}, recent, rng: mulberry32(s) }).pano, small[2].pano);
});

test("all recent: still returns something", () => {
  const small = [loc(1, "PL", "random")];
  assert.equal(pickNext({ pool: small, lehrbuch: [], stats: {}, recent: [small[0].pano], rng: mulberry32(9) }).pano, small[0].pano);
});
