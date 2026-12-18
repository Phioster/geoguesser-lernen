import { h, fmtKm, fmtDate } from "./dom.js";

export function renderTop10(root, ctx) {
  const top = ctx.store.topGuesses(10);
  root.append(h("div", { class: "page" },
    h("button", { onclick: () => ctx.show("menu") }, "← Menü"),
    h("h1", {}, "Top 10 Tipps"),
    top.length ? h("ol", { class: "list" }, top.map((g) =>
      h("li", { onclick: () => ctx.show("viewer", { pano: g.pano, lat: g.lat, lng: g.lng, guessLat: g.guessLat, guessLng: g.guessLng, title: `${ctx.countryName(g.country)} · ${fmtKm(g.distanceKm)}`, back: "top10" }) },
        h("strong", {}, `${ctx.countryName(g.country)} · ${fmtKm(g.distanceKm)}`),
        h("small", {}, `${g.score.toLocaleString("de-DE")} Punkte · ${fmtDate(g.at)}`))))
      : h("p", {}, "Noch keine Tipps – spiel ein paar Runden!")));
}
