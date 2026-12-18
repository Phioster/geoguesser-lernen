# Wikimedia-Commons-Helfer für Lernbilder.
#   python3 tools/commons.py list "Utility poles in Japan" [n]   -> Dateien mit Lizenz/Autor
#   python3 tools/commons.py info "File:Xyz.jpg" [caption]       -> JSON-Eintrag für learn.json
#   python3 tools/commons.py thumb "File:Xyz.jpg" <ziel.jpg>     -> Vorschaubild herunterladen
import json, re, sys, time, urllib.error, urllib.parse, urllib.request, html

API = "https://commons.wikimedia.org/w/api.php"
UA = {"User-Agent": "geolernen-content/0.1 (personal learning project)"}
OK = re.compile(r"^(CC0|Public domain|PD.*|CC BY(-SA)? [0-9.]+)$", re.I)


def fetch(url):
    # Gedrosselt und mit Wiederholung bei 429, damit Wikimedia nicht überlastet wird.
    for attempt in range(6):
        time.sleep(1.5)
        try:
            with urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=60) as r:
                return r.read()
        except urllib.error.HTTPError as e:
            if e.code != 429:
                raise
            time.sleep(int(e.headers.get("Retry-After") or 10) * (attempt + 1))
    sys.exit("Wikimedia antwortet dauerhaft mit 429")


def get(params):
    return json.loads(fetch(API + "?" + urllib.parse.urlencode({**params, "format": "json"})))


def clean(s):
    return html.unescape(re.sub(r"<[^>]+>", "", s or "")).strip()


def infos(titles):
    d = get({"action": "query", "titles": "|".join(titles), "prop": "imageinfo",
             "iiprop": "url|extmetadata", "iiurlwidth": 640})
    out = []
    for p in d["query"]["pages"].values():
        if "imageinfo" not in p:
            continue
        ii = p["imageinfo"][0]
        m = ii.get("extmetadata", {})
        lic = clean(m.get("LicenseShortName", {}).get("value"))
        out.append({
            "file": p["title"],
            "thumb": ii.get("thumburl"),
            "author": clean(m.get("Artist", {}).get("value"))[:80] or "unbekannt",
            "license": lic,
            "source": ii.get("descriptionurl"),
            "ok": bool(OK.match(lic)),
        })
    return out


def cmd_list(cat, n=20):
    d = get({"action": "query", "list": "categorymembers", "cmtitle": "Category:" + cat,
             "cmtype": "file", "cmlimit": int(n)})
    titles = [m["title"] for m in d["query"]["categorymembers"]]
    for i in range(0, len(titles), 40):
        for e in infos(titles[i:i + 40]):
            print(("OK " if e["ok"] else "-- ") + f'{e["license"]:<14} {e["file"]}  | {e["author"]}')


def cmd_info(title, caption=""):
    e = infos([title])[0]
    if not e["ok"]:
        sys.exit(f'Lizenz nicht erlaubt: {e["license"]}')
    e.pop("ok")
    e["caption"] = caption
    print(json.dumps(e, ensure_ascii=False))


def cmd_thumb(title, dest):
    e = infos([title])[0]
    with open(dest, "wb") as f:
        f.write(fetch(e["thumb"]))
    print(dest)


def cmd_cats(q, n=15):
    d = get({"action": "query", "list": "search", "srsearch": q, "srnamespace": 14, "srlimit": int(n)})
    for r in d["query"]["search"]:
        print(r["title"])


if __name__ == "__main__":
    c, *a = sys.argv[1:]
    {"list": cmd_list, "info": cmd_info, "thumb": cmd_thumb, "cats": cmd_cats}[c](*a)
