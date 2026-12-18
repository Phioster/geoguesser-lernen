import { h } from "./dom.js";

export function renderMenu(root, ctx) {
  const btn = (label, screen, primary) =>
    h("button", { class: primary ? "big primary" : "big", onclick: () => ctx.show(screen) }, label);
  root.append(
    h("div", { class: "menu" },
      h("h1", {}, "GeoGuesser ", h("span", {}, "lernen")),
      h("p", { class: "sub" }, `${ctx.pool.length.toLocaleString("de-DE")} Orte · ${Object.keys(ctx.hints).length} Länder`),
      btn("Spielen", "game", true),
      btn("Lernen", "learn"),
      btn("Meine Länder", "countries"),
      btn("Top 10 Tipps", "top10"),
      btn("Lehrbuch-Sammlung", "lehrbuch"),
      btn("Sichern / Laden", "backup"),
    ),
  );
}
