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
function render(name, params) {
  if (cleanup) cleanup();
  cleanup = null;
  root.replaceChildren();
  root.className = `screen-${name}`;
  window.scrollTo(0, 0);
  cleanup = screens[name](root, ctx, params) || null;
}

// Verlauf: jede Seite ist ein Eintrag, das Menü ist immer der unterste.
// Zurück-Wischen geht so eine Ebene hoch; eine laufende Runde (Spiel + Ergebnis) ist ein einziger Eintrag.
let stack = [];
const isSession = (n) => n === "game" || n === "result";
const same = (e, name, params) => e && e.screen === name && JSON.stringify(e.params) === JSON.stringify(params);

export function show(name, params = {}) {
  if (name === "menu") {
    if (stack.length > 1) return history.go(-(stack.length - 1));
    stack = [{ screen: "menu", params: {}, idx: 0 }];
    history.replaceState(stack[0], "");
    return render(name, params);
  }
  if (same(stack[stack.length - 2], name, params)) return history.back();
  const top = stack[stack.length - 1];
  if (isSession(name) && top && isSession(top.screen)) {
    stack[stack.length - 1] = { screen: name, params, idx: top.idx };
    history.replaceState(stack[stack.length - 1], "");
  } else {
    stack.push({ screen: name, params, idx: stack.length });
    history.pushState(stack[stack.length - 1], "");
  }
  render(name, params);
}

window.addEventListener("popstate", (e) => {
  const st = e.state;
  if (!st || !st.screen || !screens[st.screen]) { stack = []; return show("menu"); }
  stack = stack.slice(0, st.idx);
  stack.push(st);
  if (ctx.session && !isSession(st.screen)) return endSession(ctx);
  render(st.screen, st.params);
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
