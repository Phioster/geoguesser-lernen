import { h } from "./dom.js";
import { CATEGORIES } from "../categories.js?v=4";

export function statsLine(ctx, code) {
  const s = ctx.store.countryStats(code);
  if (!s.played) return "Noch nicht gespielt.";
  let t = `${s.played}× gespielt, ${s.missed}× Land verfehlt`;
  if (s.confusions.length) t += `, meist mit ${ctx.countryName(s.confusions[0].code)} verwechselt`;
  return t + ".";
}

export function renderHintCard(code, ctx, { compact = false, back = "countries" } = {}) {
  const entry = ctx.hints[code];
  if (!entry) return h("div", { class: "card" }, h("p", {}, `Keine Hinweise für ${ctx.countryName(code)}.`));
  const examples = ctx.store.lehrbuch().filter((e) => e.country === code);
  const groups = {};
  for (const it of entry.items) (groups[it.cat] ||= []).push(it);

  const item = (it) => {
    const flag = h("button", { class: "flag" + (ctx.store.isHintReported(code, it.id) ? " on" : ""), title: "Hinweis als falsch markieren" }, "stimmt nicht");
    flag.addEventListener("click", () => flag.classList.toggle("on", ctx.store.toggleHintReport(code, it.id)));
    return h("li", {}, h("span", {}, it.text), flag);
  };

  return h("div", { class: "card" + (compact ? " compact" : "") },
    h("h3", {}, entry.name),
    compact ? null : h("p", { class: "stats" }, statsLine(ctx, code)),
    Object.keys(CATEGORIES).filter((c) => groups[c]).map((c) => {
      const ex = examples.find((e) => e.category === c);
      return h("div", { class: "group" },
        h("h4", {}, CATEGORIES[c],
          ex ? h("button", { class: "link", onclick: () => ctx.show("viewer", { pano: ex.pano, lat: ex.lat, lng: ex.lng, title: `${entry.name}: ${CATEGORIES[c]}`, note: ex.note, back }) }, "Beispiel ansehen") : null),
        h("ul", {}, groups[c].map(item)));
    }),
  );
}
