import { h, osmLayer } from "./dom.js";
import { EMBED_KEY } from "../config.js";
import { embedUrl } from "../streetview.js";
import { pickNext } from "../picker.js";
import { countryAt } from "../countries.js";
import { distanceKm, score } from "../geo.js";
import { summarize } from "../session.js";
import { CATEGORIES } from "../categories.js?v=4";

export function streetViewFrame(pano) {
  if (!EMBED_KEY)
    return h("div", { class: "sv notice" }, "Google-Schlüssel fehlt – siehe docs/GOOGLE-SETUP.md im Repo.");
  return h("div", { class: "sv-wrap" },
    h("iframe", { class: "sv", src: embedUrl(EMBED_KEY, pano), loading: "eager", referrerpolicy: "no-referrer-when-downgrade" }),
    h("div", { class: "cover cover-top" }),
    h("div", { class: "cover cover-bottom" }),
  );
}

export function endSession(ctx) {
  const s = summarize(ctx.session ? ctx.session.guesses : []);
  ctx.session = null;
  const dlg = h("dialog", { class: "summary" },
    h("h2", {}, "Sitzung beendet"),
    h("p", {}, `${s.places} Orte · ${s.countriesRight} Länder richtig · Schnitt ${s.avgScore.toLocaleString("de-DE")} Punkte`),
    h("button", { class: "primary", onclick: () => dlg.close() }, "Zum Menü"),
  );
  document.body.append(dlg);
  dlg.addEventListener("close", () => { dlg.remove(); ctx.show("menu"); });
  dlg.showModal();
}

function lehrbuchDialog(ctx, loc) {
  const select = h("select", {}, Object.entries(CATEGORIES).filter(([k]) => k !== "verwechslung").map(([k, v]) => h("option", { value: k }, v)));
  const note = h("textarea", { rows: 3, placeholder: "Was sieht man hier? z. B. „Poller links im Bild“" });
  const dlg = h("dialog", {},
    h("h2", {}, "Als Lehrbuch-Ort merken"),
    h("label", {}, "Merkmal", select),
    h("label", {}, "Notiz", note),
    h("div", { class: "row" },
      h("button", { onclick: () => dlg.close() }, "Abbrechen"),
      h("button", { class: "primary", onclick: () => {
        ctx.store.addLehrbuch({ pano: loc.pano, lat: loc.lat, lng: loc.lng, country: loc.country, category: select.value, note: note.value.trim(), at: new Date().toISOString() });
        dlg.close();
      } }, "Speichern"),
    ),
  );
  dlg.addEventListener("close", () => dlg.remove());
  document.body.append(dlg);
  dlg.showModal();
}

export function renderGame(root, ctx) {
  if (!ctx.pool.length) {
    root.append(h("div", { class: "page" }, h("p", {}, "Noch keine Orte gesammelt – der Sammellauf muss erst laufen."), h("button", { onclick: () => ctx.show("menu") }, "Zum Menü")));
    return;
  }
  if (!ctx.session) ctx.session = { guesses: [], recent: [] };
  const session = ctx.session;
  const loc = pickNext({ pool: ctx.pool, lehrbuch: ctx.store.lehrbuch(), stats: ctx.store.allCountryStats(), recent: session.recent });
  session.recent.push(loc.pano);
  if (session.recent.length > 50) session.recent.shift();

  let guess = null;
  const submit = h("button", { class: "primary", disabled: true }, "Tipp abgeben");
  const mapEl = h("div", { class: "guessmap" });
  const box = h("div", { class: "guessbox" }, mapEl,
    h("div", { class: "row" },
      h("button", { class: "small", onclick: () => { box.classList.toggle("open"); setTimeout(() => map.invalidateSize(), 250); } }, "⤢"),
      submit));

  root.append(
    streetViewFrame(loc.pano),
    h("div", { class: "topbar" },
      h("button", { onclick: () => endSession(ctx) }, "Runde beenden"),
      h("span", { class: "count" }, `Ort ${session.guesses.length + 1}`),
      h("button", { onclick: () => lehrbuchDialog(ctx, loc) }, "★ Merken"),
    ),
    box,
  );

  const map = L.map(mapEl, { worldCopyJump: true, zoomControl: false }).setView([20, 0], 1);
  osmLayer().addTo(map);
  let marker = null;
  map.on("click", (e) => {
    guess = e.latlng.wrap();
    if (marker) marker.setLatLng(e.latlng);
    else marker = L.marker(e.latlng).addTo(map);
    submit.disabled = false;
  });
  submit.addEventListener("click", () => {
    if (!guess) return;
    const d = distanceKm(loc, { lat: guess.lat, lng: guess.lng });
    const g = {
      pano: loc.pano, lat: loc.lat, lng: loc.lng, country: loc.country, type: loc.type,
      guessLat: guess.lat, guessLng: guess.lng, guessCountry: countryAt(guess.lat, guess.lng, ctx.features),
      distanceKm: d, score: score(d), at: new Date().toISOString(),
    };
    ctx.store.recordGuess(g);
    session.guesses.push(g);
    ctx.show("result", { guess: g });
  });
  return () => map.remove();
}
