import { h } from "./dom.js";

export function renderBackup(root, ctx) {
  const msg = h("p", { class: "msg" });
  const file = h("input", { type: "file", accept: "application/json,.json" });
  file.addEventListener("change", async () => {
    const f = file.files[0];
    if (!f) return;
    if (!confirm("Alle aktuellen Daten durch die Sicherung ersetzen?")) return;
    const r = ctx.store.importJson(await f.text());
    msg.textContent = r.ok ? "Sicherung geladen." : r.error;
    msg.className = "msg " + (r.ok ? "ok" : "err");
  });
  const download = () => {
    const blob = new Blob([ctx.store.exportJson()], { type: "application/json" });
    const a = h("a", { href: URL.createObjectURL(blob), download: `geolernen-${new Date().toISOString().slice(0, 10)}.json` });
    document.body.append(a);
    a.click();
    a.remove();
    msg.textContent = "Sicherung heruntergeladen.";
    msg.className = "msg ok";
  };
  root.append(h("div", { class: "page" },
    h("button", { onclick: () => ctx.show("menu") }, "← Menü"),
    h("h1", {}, "Sichern / Laden"),
    h("p", {}, "Deine Statistik, Lehrbuch-Orte und Fehler-Markierungen liegen nur in diesem Browser. Sichere sie ab und zu als Datei."),
    h("button", { class: "big primary", onclick: download }, "Sicherung herunterladen"),
    h("label", { class: "big filelabel" }, "Sicherung laden …", file),
    msg));
}
