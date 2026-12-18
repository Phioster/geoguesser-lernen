import { createStore } from "./store.js?v=4";
import { loadCountries } from "./countries.js";
import { renderMenu } from "./ui/menu.js?v=4";
import { renderGame, endSession } from "./ui/game.js";
import { renderResult } from "./ui/result.js";
import { renderCountries } from "./ui/countries.js";
import { renderTop10 } from "./ui/top10.js";
import { renderViewer } from "./ui/viewer.js";
import { renderLehrbuch } from "./ui/lehrbuch.js";
import { renderBackup } from "./ui/backup.js";
import { renderLearn } from "./ui/learn.js?v=4";

const screens = {
  menu: renderMenu, game: renderGame, result: renderResult, countries: renderCountries,
  top10: renderTop10, viewer: renderViewer, lehrbuch: renderLehrbuch, backup: renderBackup, learn: renderLearn,
};

const root = document.getElementById("app");
const ctx = { store: createStore(), pool: [], features: [], hints: {}, learn: [], session: null, show };
ctx.countryName = (code) => (code && ctx.hints[code]?.name) || code || "Meer / unbekannt";

let cleanup = null;
export function show(name, params = {}) {
  if (cleanup) cleanup();
  cleanup = null;
  root.replaceChildren();
  root.className = `screen-${name}`;
  window.scrollTo(0, 0);
  if (name !== "menu" && !history.state) history.pushState({ inApp: true }, "");
  cleanup = screens[name](root, ctx, params) || null;
}

// Zurück-Taste (Android) führt ins Menü statt aus der Seite heraus.
window.addEventListener("popstate", () => {
  if (ctx.session) endSession(ctx);
  else show("menu");
});

async function loadJson(url) {
  const r = await fetch(url);
  if (!r.ok) throw new Error(`${url} nicht ladbar (${r.status})`);
  return r.json();
}

try {
  const [features, hints, pool, learn] = await Promise.all([
    loadCountries(),
    loadJson("data/hints.json"),
    loadJson("data/locations.json").catch(() => []),
    loadJson("data/learn.json").catch(() => []),
  ]);
  Object.assign(ctx, { features, hints, pool, learn });
  show("menu");
} catch (e) {
  root.textContent = `Fehler beim Laden: ${e.message}`;
}
