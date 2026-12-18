import { test } from "node:test";
import assert from "node:assert/strict";
import { createStore } from "../js/store.js";

function fakeStorage(init = {}) {
  const m = new Map(Object.entries(init));
  return { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)) };
}
let n = 0;
function guess(o) {
  n++;
  return { pano: "p" + n, lat: 52, lng: 20, country: "PL", type: "random", guessLat: 50, guessLng: 15,
    guessCountry: "PL", distanceKm: 100 * n, score: 1000, at: new Date(2026, 0, n).toISOString(), ...o };
}

test("countryStats counts misses and confusions", () => {
  const s = createStore(fakeStorage());
  s.recordGuess(guess({ guessCountry: "CZ" }));
  s.recordGuess(guess({ guessCountry: "CZ" }));
  s.recordGuess(guess({ guessCountry: "PL" }));
  const st = s.countryStats("PL");
  assert.equal(st.played, 3);
  assert.equal(st.missed, 2);
  assert.deepEqual(st.confusions, [{ code: "CZ", count: 2 }]);
});

test("null guessCountry counts as miss without confusion", () => {
  const s = createStore(fakeStorage());
  s.recordGuess(guess({ guessCountry: null }));
  const st = s.countryStats("PL");
  assert.equal(st.missed, 1);
  assert.deepEqual(st.confusions, []);
});

test("unplayed country has zero stats", () => {
  const s = createStore(fakeStorage());
  assert.deepEqual(s.countryStats("DE"), { played: 0, missed: 0, avgScore: 0, confusions: [] });
});

test("topGuesses sorted by distance, max n", () => {
  const s = createStore(fakeStorage());
  for (const d of [500, 5, 50, 5000, 1, 7, 8, 9, 10, 11, 12, 13]) s.recordGuess(guess({ distanceKm: d }));
  const top = s.topGuesses(10);
  assert.equal(top.length, 10);
  assert.deepEqual(top.slice(0, 3).map((g) => g.distanceKm), [1, 5, 7]);
});

test("corrupt storage starts empty", () => {
  const s = createStore(fakeStorage({ "geolernen.v1": "{nope" }));
  assert.deepEqual(s.topGuesses(), []);
});

test("data persists across store instances", () => {
  const st = fakeStorage();
  createStore(st).recordGuess(guess({}));
  assert.equal(createStore(st).topGuesses().length, 1);
});

test("import rejects garbage and wrong version, keeps data; roundtrip works", () => {
  const s = createStore(fakeStorage());
  s.recordGuess(guess({}));
  const bad1 = s.importJson("garbage");
  const bad2 = s.importJson('{"version":99}');
  assert.equal(bad1.ok, false);
  assert.equal(bad2.ok, false);
  assert.match(bad1.error, /Datei/);
  assert.equal(s.topGuesses().length, 1);
  const s2 = createStore(fakeStorage());
  assert.deepEqual(s2.importJson(s.exportJson()), { ok: true });
  assert.equal(s2.topGuesses().length, 1);
});

test("lehrbuch add/remove", () => {
  const s = createStore(fakeStorage());
  s.addLehrbuch({ pano: "x", lat: 1, lng: 2, country: "PL", category: "poller", note: "rot", at: "t" });
  assert.equal(s.lehrbuch().length, 1);
  s.removeLehrbuch("x", "poller");
  assert.equal(s.lehrbuch().length, 0);
});

test("toggleHintReport toggles", () => {
  const s = createStore(fakeStorage());
  assert.equal(s.toggleHintReport("PL", "PL-poller"), true);
  assert.equal(s.isHintReported("PL", "PL-poller"), true);
  assert.equal(s.toggleHintReport("PL", "PL-poller"), false);
  assert.equal(s.isHintReported("PL", "PL-poller"), false);
});

test("removeLehrbuch removes only the given category of a pano", () => {
  const s = createStore(fakeStorage());
  s.addLehrbuch({ pano: "x", lat: 1, lng: 2, country: "PL", category: "poller", note: "", at: "t" });
  s.addLehrbuch({ pano: "x", lat: 1, lng: 2, country: "PL", category: "masten", note: "", at: "t" });
  s.removeLehrbuch("x", "poller");
  assert.deepEqual(s.lehrbuch().map((e) => e.category), ["masten"]);
});

test("old data without read field still loads", () => {
  const old = { version: 1, guesses: [guess({})], lehrbuch: [], hintReports: [] };
  const s = createStore(fakeStorage({ "geolernen.v1": JSON.stringify(old) }));
  assert.equal(s.topGuesses().length, 1);
  assert.equal(s.isChapterRead("schrift"), false);
});

test("chapter read state toggles and survives export/import", () => {
  const s = createStore(fakeStorage());
  s.setChapterRead("schrift", true);
  assert.equal(s.isChapterRead("schrift"), true);
  const s2 = createStore(fakeStorage());
  s2.importJson(s.exportJson());
  assert.equal(s2.isChapterRead("schrift"), true);
  s2.setChapterRead("schrift", false);
  assert.equal(s2.isChapterRead("schrift"), false);
});
