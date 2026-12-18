import { test } from "node:test";
import assert from "node:assert/strict";
import { embedUrl } from "../js/streetview.js";

test("embedUrl builds streetview embed URL", () => {
  const u = new URL(embedUrl("KEY 1", "abc&x", 90));
  assert.equal(u.origin + u.pathname, "https://www.google.com/maps/embed/v1/streetview");
  assert.equal(u.searchParams.get("key"), "KEY 1");
  assert.equal(u.searchParams.get("pano"), "abc&x");
  assert.equal(u.searchParams.get("heading"), "90");
  assert.equal(u.searchParams.get("fov"), "90");
});

test("embedUrl throws without key", () => {
  assert.throws(() => embedUrl("", "abc"), /EMBED_KEY fehlt/);
});
