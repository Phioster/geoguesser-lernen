import { h } from "./dom.js";
import { renderHintCard, statsLine } from "./hintcard.js";

export function renderCountries(root, ctx) {
  const all = ctx.store.allCountryStats();
  const rate = (c) => (all[c] ? all[c].missed / all[c].played : -1);
  const codes = Object.keys(ctx.hints).sort((a, b) => rate(b) - rate(a) || ctx.countryName(a).localeCompare(ctx.countryName(b), "de"));
  const detail = h("div");
  const list = h("ul", { class: "list" }, codes.map((c) =>
    h("li", { onclick: () => { detail.replaceChildren(renderHintCard(c, ctx)); detail.scrollIntoView({ behavior: "smooth" }); } },
      h("strong", {}, ctx.countryName(c)), h("small", {}, statsLine(ctx, c)))));
  root.append(h("div", { class: "page" },
    h("button", { onclick: () => ctx.show("menu") }, "← Menü"),
    h("h1", {}, "Meine Länder"),
    h("p", { class: "sub" }, "Oben die Länder, die du am häufigsten verfehlst."),
    detail, list));
}
