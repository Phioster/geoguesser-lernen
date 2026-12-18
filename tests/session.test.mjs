import { test } from "node:test";
import assert from "node:assert/strict";
import { summarize } from "../js/session.js";

test("summarize", () => {
  assert.deepEqual(
    summarize([
      { country: "PL", guessCountry: "PL", score: 4000 },
      { country: "DE", guessCountry: "AT", score: 2000 },
    ]),
    { places: 2, countriesRight: 1, avgScore: 3000 },
  );
});

test("summarize empty", () => {
  assert.deepEqual(summarize([]), { places: 0, countriesRight: 0, avgScore: 0 });
});
