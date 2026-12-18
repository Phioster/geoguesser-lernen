import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";
import { CATEGORIES } from "../js/categories.js";

const REGIONS = {
  europa: "AD AL AT BE BG CH CZ DE DK EE ES FI FO FR GB GR HR HU IE IM IS IT JE LI LT LU LV MC ME MK MT NL NO PL PT RO RS RU SE SI SK SM TR UA",
  amerika_ozeanien: "US CA MX GT PA DO PR VI CW BM GL MQ CO EC PE BO CL AR UY BR AU NZ GU MP AS",
  asien_afrika: "JP KR TW HK MO PH TH KH LA MY SG ID IN LK BD BT MN KG KZ IL JO AE QA OM LB ZA LS SZ BW NA SN GH NG KE UG RW TN RE",
};
const EXPECTED_REGIONS = ["europa", "amerika_ozeanien", "asien_afrika"];

const url = new URL("../data/hints.json", import.meta.url);
const hints = existsSync(url) ? JSON.parse(readFileSync(url, "utf8")) : {};
const coverage = new Set(JSON.parse(readFileSync(new URL("../data/coverage.json", import.meta.url))).map((c) => c.code));

test("regions cover exactly the coverage list", () => {
  const all = Object.values(REGIONS).join(" ").split(" ");
  assert.deepEqual([...new Set(all)].sort(), [...coverage].sort());
});

test("expected regions have hint entries", () => {
  const need = EXPECTED_REGIONS.flatMap((r) => REGIONS[r].split(" "));
  assert.deepEqual(need.filter((c) => !hints[c]), []);
});

test("hint entries are well-formed", () => {
  const ids = new Set();
  for (const [code, e] of Object.entries(hints)) {
    assert.ok(coverage.has(code), `unknown code ${code}`);
    assert.ok(typeof e.name === "string" && e.name.length > 1, `${code} name`);
    assert.ok(e.items.length >= 3 && e.items.length <= 10, `${code} has ${e.items.length} items`);
    assert.ok(e.items.some((i) => i.cat === "fahrseite"), `${code} fahrseite`);
    for (const i of e.items) {
      assert.ok(i.cat in CATEGORIES, `${i.id} cat ${i.cat}`);
      assert.ok(i.id.startsWith(code + "-"), `${i.id} prefix`);
      assert.ok(!ids.has(i.id), `${i.id} duplicate`);
      ids.add(i.id);
      assert.ok(i.text.length >= 15 && i.text.length <= 220, `${i.id} text length ${i.text.length}`);
      if (i.cat === "verwechslung") {
        assert.ok(Array.isArray(i.vs) && i.vs.length > 0, `${i.id} vs`);
        for (const c of i.vs) assert.ok(coverage.has(c) && c !== code, `${i.id} vs ${c}`);
      }
    }
  }
});

test("every country has vegetation hints", () => {
  const need = EXPECTED_REGIONS.flatMap((r) => REGIONS[r].split(" "));
  assert.deepEqual(need.filter((c) => !hints[c]?.items.some((i) => i.cat === "vegetation")), []);
});
