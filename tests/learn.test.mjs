import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const learn = JSON.parse(readFileSync(new URL("../data/learn.json", import.meta.url), "utf8"));
const coverage = new Set(JSON.parse(readFileSync(new URL("../data/coverage.json", import.meta.url))).map((c) => c.code));
const LICENSE = /^(CC0|Public domain|PD.*|CC BY(-SA)? [0-9.]+)$/i;

test("chapters are exactly the seven topics", () => {
  assert.deepEqual(learn.map((c) => c.id), ["fahrseite", "schrift", "kennzeichen", "poller", "masten", "linien", "vegetation"]);
  for (const c of learn) assert.ok(c.title && c.intro && c.sections.length, c.id);
});

test("sections are well-formed", () => {
  const ids = new Set();
  for (const c of learn)
    for (const s of c.sections) {
      const id = `${c.id}/${s.id}`;
      assert.ok(!ids.has(id), `duplicate ${id}`);
      ids.add(id);
      assert.ok(s.title, id);
      assert.ok(s.text.length >= 20 && s.text.length <= 600, `${id} text length ${s.text.length}`);
      assert.ok(Array.isArray(s.tips) && Array.isArray(s.countries) && Array.isArray(s.images), id);
      for (const code of s.countries) assert.ok(coverage.has(code), `${id} unknown country ${code}`);
    }
});

test("images carry attribution and an allowed license", () => {
  let n = 0;
  for (const c of learn)
    for (const s of c.sections)
      for (const img of s.images) {
        n++;
        for (const k of ["file", "thumb", "author", "license", "source", "caption"]) assert.ok(img[k], `${s.id} image ${k}`);
        assert.match(new URL(img.thumb).host, /^(upload|thumb)\.wikimedia\.org$/);
        assert.match(new URL(img.source).host, /^commons\.wikimedia\.org$/);
        const w = /\/(\d+)px-/.exec(img.thumb);
        assert.ok(w && +w[1] <= 640, `${img.file} thumb too large or unscaled`);
        assert.match(img.license, LICENSE, `${img.file} license ${img.license}`);
      }
  assert.ok(n >= 20, `only ${n} images`);
});
