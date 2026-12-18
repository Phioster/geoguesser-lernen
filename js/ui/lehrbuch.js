import { h, fmtDate } from "./dom.js";
import { CATEGORIES } from "../categories.js?v=4";

export function renderLehrbuch(root, ctx) {
  const page = h("div", { class: "page" });
  const draw = () => {
    const entries = ctx.store.lehrbuch();
    const by = {};
    for (const e of entries) (by[e.country] ||= []).push(e);
    page.replaceChildren(h("div", {},
      h("button", { onclick: () => ctx.show("menu") }, "← Menü"),
      h("h1", {}, "Lehrbuch-Sammlung"),
      entries.length ? null : h("p", {}, "Noch leer. Tippe im Spiel auf „★ Merken“, wenn du ein schönes Beispiel für ein Merkmal siehst."),
      Object.keys(by).sort((a, b) => ctx.countryName(a).localeCompare(ctx.countryName(b), "de")).map((c) =>
        h("div", { class: "card" },
          h("h3", {}, ctx.countryName(c)),
          h("ul", {}, by[c].map((e) => h("li", {},
            h("span", {}, h("strong", {}, CATEGORIES[e.category] || e.category), e.note ? ` – ${e.note}` : "", h("small", {}, ` (${fmtDate(e.at)})`)),
            h("span", { class: "row" },
              h("button", { class: "small", onclick: () => ctx.show("viewer", { pano: e.pano, lat: e.lat, lng: e.lng, title: `${ctx.countryName(c)}: ${CATEGORIES[e.category] || ""}`, note: e.note, back: "lehrbuch" }) }, "Ansehen"),
              h("button", { class: "small", onclick: () => { if (confirm("Eintrag löschen?")) { ctx.store.removeLehrbuch(e.pano, e.category); draw(); } } }, "Löschen"))))))),
    ));
  };
  draw();
  root.append(page);
}
