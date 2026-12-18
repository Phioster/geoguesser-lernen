# Hilfsskript: führt eine Regionsdatei (Python-Dict) in data/hints.json zusammen.
import json, sys, importlib.util, pathlib
root = pathlib.Path(__file__).resolve().parents[2]
spec = importlib.util.spec_from_file_location("region", sys.argv[1])
mod = importlib.util.module_from_spec(spec); spec.loader.exec_module(mod)
path = root / "data" / "hints.json"
data = json.loads(path.read_text("utf-8")) if path.exists() else {}
for code, (name, items) in mod.H.items():
    data[code] = {"name": name, "items": [{"id": f"{code}-{s}", "cat": c, "text": t} for c, s, t in items]}
path.write_text(json.dumps(data, ensure_ascii=False, indent=1), "utf-8")
print(len(data), "Länder")
