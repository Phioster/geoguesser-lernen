# Hilfsskript: führt Regionsdateien in data/hints.json zusammen.
# Aufruf: python3 merge.py <region.py> [<zusatz.py> ...]
# region.py definiert H = {code: (name, [items])}; Zusatzdateien definieren EXTRA = {code: [items]}.
# Ein Item ist (cat, kurz, text) oder (cat, kurz, text, ["CODE", ...]) für Verwechslungen.
import json, sys, importlib.util, pathlib

root = pathlib.Path(__file__).resolve().parents[2]


def load(p):
    spec = importlib.util.spec_from_file_location(pathlib.Path(p).stem, p)
    mod = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(mod)
    return mod


def item(code, it):
    c, s, t = it[:3]
    e = {"id": f"{code}-{s}", "cat": c, "text": t}
    if len(it) > 3:
        e["vs"] = list(it[3])
    return e


mods = [load(p) for p in sys.argv[1:]]
path = root / "data" / "hints.json"
data = json.loads(path.read_text("utf-8")) if path.exists() else {}
for m in mods:
    for code, (name, items) in getattr(m, "H", {}).items():
        out = [item(code, it) for it in items]
        for x in mods:
            out += [item(code, it) for it in getattr(x, "EXTRA", {}).get(code, [])]
        data[code] = {"name": name, "items": out}
path.write_text(json.dumps(data, ensure_ascii=False, indent=1), "utf-8")
print(len(data), "Länder")
