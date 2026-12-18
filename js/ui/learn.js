import { h } from "./dom.js";
import { renderHintCard } from "./hintcard.js";
import { EMBED_KEY } from "../config.js";
import { embedUrl } from "../streetview.js";

function figure(img) {
  const fig = h("figure", { class: "learn-img" },
    h("img", { loading: "lazy", src: img.thumb, alt: img.caption }),
    h("figcaption", {}, img.caption, h("br"),
      h("small", {}, "Foto: ", h("a", { href: img.source, target: "_blank", rel: "noopener" }, `${img.author} · ${img.license}`))));
  fig.querySelector("img").addEventListener("error", () => fig.remove());
  return fig;
}

function impressions(ctx, code) {
  const box = h("div", { class: "impressions" });
  const btn = h("button", { class: "small" }, "Eindrücke laden (3 Orte in Street View)");
  btn.addEventListener("click", () => {
    btn.remove();
    if (!EMBED_KEY) return box.append(h("p", {}, "Google-Schlüssel fehlt."));
    const list = ctx.pool.filter((l) => l.country === code);
    if (!list.length) return box.append(h("p", {}, "Für dieses Land gibt es keine gesammelten Orte."));
    const picks = [...list].sort(() => Math.random() - 0.5).slice(0, 3);
    for (const l of picks)
      box.append(h("div", { class: "impression" }, h("iframe", { src: embedUrl(EMBED_KEY, l.pano), loading: "lazy", referrerpolicy: "no-referrer-when-downgrade" })));
  });
  return h("div", {}, btn, box);
}

function section(ctx, chapterId, s) {
  const panel = h("div", { class: "country-panel" });
  let open = null;
  const chips = s.countries.map((code) => {
    const chip = h("button", { class: "chip" }, ctx.countryName(code));
    chip.addEventListener("click", () => {
      for (const c of chip.parentNode.children) c.classList.remove("on");
      if (open === code) { open = null; panel.replaceChildren(); return; }
      open = code;
      chip.classList.add("on");
      panel.replaceChildren(
        renderHintCard(code, ctx, { back: { screen: "learn", params: { chapter: chapterId } } }),
        impressions(ctx, code));
      panel.scrollIntoView({ behavior: "smooth", block: "nearest" });
    });
    return chip;
  });
  return h("section", { class: "card learn-section" },
    h("h2", {}, s.title),
    h("p", {}, s.text),
    s.tips.length ? h("ul", { class: "tips" }, s.tips.map((t) => h("li", {}, t))) : null,
    s.images.length ? h("div", { class: "learn-imgs" }, s.images.map(figure)) : null,
    chips.length ? h("div", { class: "chips" }, chips) : null,
    panel);
}

export function renderLearn(root, ctx, { chapter } = {}) {
  const page = h("div", { class: "page" });
  root.append(page);
  const ch = ctx.learn.find((c) => c.id === chapter);
  if (!ch) {
    page.append(
      h("button", { onclick: () => ctx.show("menu") }, "← Menü"),
      h("h1", {}, "Lernen"),
      h("p", { class: "sub" }, "Arbeite die Themen vor dem Spielen durch. Tippe auf ein Land, um seine Lernkarte und echte Street-View-Eindrücke zu sehen."),
      ctx.learn.length ? null : h("p", {}, "Lerninhalte konnten nicht geladen werden – Seite neu laden."),
      h("ul", { class: "list" }, ctx.learn.map((c) =>
        h("li", { onclick: () => ctx.show("learn", { chapter: c.id }) },
          h("strong", {}, (ctx.store.isChapterRead(c.id) ? "✓ " : "") + c.title),
          h("small", {}, c.intro)))));
    return;
  }
  const readBtn = h("button", { class: "big" });
  const setLabel = () => {
    const r = ctx.store.isChapterRead(ch.id);
    readBtn.textContent = r ? "✓ Gelesen – zurücksetzen" : "Als gelesen markieren";
    readBtn.className = r ? "big" : "big primary";
  };
  readBtn.addEventListener("click", () => { ctx.store.setChapterRead(ch.id, !ctx.store.isChapterRead(ch.id)); setLabel(); });
  setLabel();
  page.append(
    h("button", { onclick: () => ctx.show("learn") }, "← Themen"),
    h("h1", {}, ch.title),
    h("p", { class: "sub" }, ch.intro),
    ...ch.sections.map((s) => section(ctx, ch.id, s)),
    readBtn);
}
