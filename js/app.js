import { createStore } from "./store.js";
import { loadCountries } from "./countries.js";
import { renderMenu } from "./ui/menu.js";
import { renderGame } from "./ui/game.js";
import { renderResult } from "./ui/result.js";
import { renderCountries } from "./ui/countries.js";
import { renderTop10 } from "./ui/top10.js";
import { renderViewer } from "./ui/viewer.js";
import { renderLehrbuch } from "./ui/lehrbuch.js";
import { renderBackup } from "./ui/backup.js";

const screens = {
  menu: renderMenu, game: renderGame, result: renderResult, countries: renderCountries,
  top10: renderTop10, viewer: renderViewer, lehrbuch: renderLehrbuch, backup: renderBackup,
};

const root = document.getElementById("app");
const ctx = { store: createStore(), pool: [], features: [], hints: {}, session: null, show };
ctx.countryName = (code) => (code && ctx.hints[code]?.name) || code || "Meer / unbekannt";

let cleanup = null;
export function show(name, params = {}) {
  if (cleanup) cleanup();
  cleanup = null;
  root.replaceChildren();
  root.className = `screen-${name}`;
  window.scrollTo(0, 0);
  cleanup = screens[name](root, ctx, params) || null;
}

async function loadJson(url) {
  const r = await fetch(url);
  if (!r.ok) throw new Error(`${url} nicht ladbar (${r.status})`);
  return r.json();
}

try {
  const [features, hints, pool] = await Promise.all([
    loadCountries(),
    loadJson("data/hints.json"),
    loadJson("data/locations.json").catch(() => []),
  ]);
  Object.assign(ctx, { features, hints, pool });
  show("menu");
} catch (e) {
  root.textContent = `Fehler beim Laden: ${e.message}`;
}
