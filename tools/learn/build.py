# Baut data/learn.json aus den Inhalten unten und den geprüften Bildern in images.json.
# Aufruf: python3 tools/learn/build.py
import json, pathlib, re

here = pathlib.Path(__file__).resolve().parent
root = here.parents[1]
IMG = json.loads((here / "images.json").read_text("utf-8"))


def img(key, caption):
    e = dict(IMG[key])
    t = e["thumb"].split("?")[0]
    if re.search(r"/\d+px-", t):
        t = re.sub(r"/\d+px-", "/500px-", t)
    else:  # Original statt Vorschaubild: auf 500px-Vorschau umschreiben
        head, tail = t.split("/wikipedia/commons/")
        t = f"https://upload.wikimedia.org/wikipedia/commons/thumb/{tail}/500px-{tail.rsplit('/', 1)[1]}"
    e["thumb"] = t
    e["caption"] = caption
    return e


def S(id, title, text, countries="", tips=(), images=()):
    return {"id": id, "title": title, "text": text, "countries": countries.split(), "tips": list(tips), "images": list(images)}


LINKS = "GB IE IM JE MT VI BM JP HK MO TH MY SG ID IN LK BD BT AU NZ ZA LS SZ BW NA KE UG"

CHAPTERS = [
 {"id": "fahrseite", "title": "Fahrseite", "intro": "Der schnellste Ausschluss: Sobald du weißt, auf welcher Seite gefahren wird, fällt rund drei Viertel der Welt weg.", "sections": [
  S("links", "Linksverkehr", "In diesen Ländern fährt man links. Achte auf Gegenverkehr, parkende Autos und darauf, auf welcher Straßenseite die Leitpfosten mit welcher Farbe stehen.", LINKS,
    ["In Europa: Großbritannien, Irland, Isle of Man, Jersey, Malta (und Zypern, das hier nicht vorkommt).",
     "Sonderfall Amerikanische Jungferninseln: Linksverkehr, aber Autos mit Lenkrad links.",
     "Im südlichen Afrika fast überall links – Ausnahme sind die Länder weiter nördlich wie Ruanda."]),
  S("rechts", "Rechtsverkehr", "Alle anderen Länder fahren rechts. Wenn du Rechtsverkehr siehst, hilft das allein wenig – kombiniere es sofort mit Schrift oder Kennzeichen.", "",
    ["Tipp: Fährt das Google-Auto auf einer Straße ohne Mittellinie, schau auf parkende Autos und Verkehrsschilder (Vorderseite zeigt zum Verkehr)."]),
 ]},
 {"id": "schrift", "title": "Schriften & Sprachen", "intro": "Schrift ist oft der eindeutigste Hinweis. Lerne vor allem die Sonderbuchstaben, die nur in einem Land vorkommen.", "sections": [
  S("kyrillisch", "Kyrillisch", "Kyrillisch schreiben mehrere Länder – unterscheide sie an einzelnen Buchstaben.", "RU UA BG RS MK MN KG KZ ME",
    ["„ы“ und „э“ → Russland (oder Kasachstan/Kirgisistan/Mongolei).", "„і“, „ї“, „є“ → Ukraine.", "Viele „ъ“, kein „ы“ → Bulgarien.",
     "„ђ“, „ћ“ → Serbien; „ѓ“, „ќ“ → Nordmazedonien.", "„ө“, „ү“ → Mongolei, Kirgisistan oder Kasachstan; „ә“, „қ“, „ұ“ → Kasachstan."]),
  S("osteuropa", "Lateinschrift Mittel- & Osteuropa", "Viele Länder nutzen Lateinschrift mit eigenen Häkchen und Strichen. Ein einziger Buchstabe reicht oft.", "PL CZ SK HU RO HR SI LT LV EE TR AL",
    ["„ł“ → Polen.", "„ř“, „ů“ → Tschechien; „ľ“, „ô“, „ä“ → Slowakei.", "„ő“, „ű“ → Ungarn.", "„ș“, „ț“, „ă“ → Rumänien.",
     "„ć“, „đ“ → Kroatien (Slowenien hat nur „č“, „š“, „ž“).", "„ą“, „ė“, „į“ → Litauen; „ā“, „ķ“, „ņ“ → Lettland; „õ“ → Estland.",
     "„ı“ (ohne Punkt), „ğ“ → Türkei; „ë“ → Albanien."]),
  S("nordisch", "Nordeuropa", "Die nordischen Sprachen sehen ähnlich aus, haben aber verräterische Buchstaben.", "DK NO SE FI IS FO",
    ["„ø“, „æ“ → Dänemark oder Norwegen; „ö“, „ä“ → Schweden oder Finnland.", "Viele Doppelvokale („aa“, „yy“) → Finnland.", "„þ“, „ð“ → Island; „ð“ mit „ø“ → Färöer."]),
  S("west", "Westeuropa & romanische Sprachen", "Spanisch, Portugiesisch, Französisch und Italienisch – auch in Amerika wichtig.", "ES PT BR FR IT",
    ["„ñ“ → Spanisch; „ã“, „õ“, „ç“ → Portugiesisch (Portugal oder Brasilien).", "„rua“ → Portugiesisch, „calle“ → Spanisch, „rue“ → Französisch, „via“ → Italienisch."]),
  S("nahost", "Griechisch, Hebräisch, Arabisch", "Eigene Schriften grenzen sofort ein.", "GR IL JO AE QA OM LB TN",
    ["Griechische Buchstaben (Σ, Ω, λ) → Griechenland.", "Hebräisch (eckige Zeichen, von rechts nach links) → Israel.",
     "Arabisch mit Französisch → Tunesien oder Libanon; Arabisch mit Englisch → Jordanien, VAE, Katar, Oman."]),
  S("ostasien", "Ostasien", "Japanisch, Koreanisch und Chinesisch lassen sich schnell unterscheiden.", "JP KR TW HK MO",
    ["Runde Kreise und Striche in Blöcken → Hangul, Südkorea.", "Neben Schriftzeichen auch geschwungene Kana (の, し) → Japan.",
     "Nur chinesische Zeichen → Taiwan, Hongkong oder Macau (Hongkong mit Englisch, Macau mit Portugiesisch)."]),
  S("suedostasien", "Süd- & Südostasien", "Viele eigene Schriften – lerne ihre Form.", "TH LA KH IN BD LK BT MY ID PH SG",
    ["Thai: kleine Schleifen an den Buchstaben; Laotisch: runder, weniger Schleifen; Khmer: verschnörkelt mit Haken.",
     "Strich oben über allen Buchstaben → Devanagari (Indien) oder Bengali (Bangladesch).", "Sehr runde Kringel → Singhalesisch, Sri Lanka.",
     "„Jalan“ → Malaysia, Indonesien oder Singapur; Englisch/Filipino → Philippinen."]),
 ]},
 {"id": "kennzeichen", "title": "Kennzeichen", "intro": "Farbe und Form der Nummernschilder sieht man oft schon aus der Ferne – auch wenn die Zahlen unscharf sind.", "sections": [
  S("gelb", "Gelbe Kennzeichen", "Gelbe Kennzeichen gibt es nur in wenigen Ländern unserer Liste.", "NL LU IL CO GB",
    ["Niederlande und Luxemburg: gelb mit EU-Streifen.", "Israel: gelb mit blauem Streifen links (IL).", "Kolumbien: gelb, in Südamerika einzigartig.",
     "Großbritannien: nur hinten gelb, vorne weiß."],
    [img("nl_kz", "Niederlande: gelbes Kennzeichen mit EU-Streifen"), img("il_kz", "Israel: gelb mit blauem IL-Streifen"), img("co_kz", "Kolumbien: gelbes Kennzeichen")]),
  S("eu", "EU-Varianten", "Die meisten EU-Länder haben weiße Schilder mit blauem Streifen links. Kleine Extras verraten das Land.", "FR IT PT AT BE DK",
    ["Belgien: rote Schrift.", "Frankreich und Italien: zusätzlich blauer Streifen rechts (Frankreich mit Regionslogo).",
     "Portugal: bei vielen Autos gelber Streifen rechts (neue Schilder haben ihn nicht mehr).", "Österreich: rot-weiß-roter Rand oben und unten; Dänemark: roter Rahmen."],
    [img("be_kz", "Belgien: rote Schrift auf Weiß"), img("pt_kz", "Portugal: neues Format, ohne gelben Streifen")]),
  S("europa_nicht_eu", "Europa ohne EU", "Diese Länder haben keinen EU-Sternenkreis.", "CH LI MC SM AL TR UA RU",
    ["Schweiz: weiß mit Wappen; Liechtenstein: schwarz mit weißer Schrift.", "Türkei: blauer Streifen mit TR; Ukraine: Flagge und UA links; Russland: Flagge und RUS rechts."]),
  S("mercosur", "Mercosur (Südamerika)", "Argentinien, Brasilien und Uruguay nutzen das gleiche Format: weiß mit blauem Balken oben.", "AR BR UY",
    ["Ältere Autos haben noch alte Schilder – schwarze in Argentinien, graue in Brasilien."],
    [img("mercosur_kz", "Mercosur-Kennzeichen aus Brasilien")]),
  S("nordamerika", "USA & Kanada", "Bunte Schilder mit Motiven je Bundesstaat oder Provinz; in vielen US-Staaten vorne gar kein Kennzeichen.", "US CA PR"),
 ]},
 {"id": "poller", "title": "Poller & Leitpfosten", "intro": "Die kleinen Pfosten am Straßenrand sind in Europa einer der besten Hinweise. Sie sind fast überall zu sehen.", "sections": [
  S("de", "Deutschland & Österreich", "Weiße Pfosten mit schwarzem Band, das oben schräg verläuft, dazu rechteckige Reflektoren.", "DE AT", [],
    [img("de_poller", "Deutschland: weiße Leitpfosten mit schwarzem Schrägband")]),
  S("it_fr", "Italien & Frankreich", "Weiße Pfosten mit schwarzem Kopf. In Italien sitzt ein Reflektor im schwarzen Band; Frankreich hat ein schwarzes Schrägband.", "IT FR", [],
    [img("it_poller", "Italien: weiß mit schwarzem Kopf und Reflektor")]),
  S("pl", "Polen", "Weiße Pfosten mit rotem Streifen – schon von Weitem als rot-weiße Punkte erkennbar.", "PL", [],
    [img("pl_poller", "Polen: rot-weiße Leitpfosten in der Ferne, dazu typischer Kiefernwald")]),
  S("au", "Australien", "Weiße Leitpfosten mit rotem Reflektor, oft in sehr weiter, trockener Landschaft.", "AU"),
 ]},
 {"id": "masten", "title": "Strommasten", "intro": "Material und Form der Masten ändern sich von Land zu Land – und sie stehen fast überall.", "sections": [
  S("holz", "Holzmasten", "Hohe Holzmasten mit vielen Querbalken und Transformatoren-Tonnen sind typisch für Nordamerika.", "US CA", [],
    [img("us_masten", "USA (Kalifornien): Holzmasten entlang der Straße")]),
  S("loecher", "Betonmasten mit Löchern", "In Ungarn stehen Betonmasten mit regelmäßigen Löchern – kaum anderswo so häufig.", "HU", [],
    [img("hu_masten", "Ungarn: Betonmast in einem Dorf")]),
  S("japan", "Japan", "Betonmasten, unten oft mit gelb-schwarz gestreiftem Schutzmantel, und ein dichtes Kabelgewirr.", "JP"),
  S("kabel", "Kabelchaos", "Sehr viele Kabel an Betonmasten sind typisch für Südostasien.", "TH PH MY ID KH"),
  S("keine", "Keine Masten", "Liegen die Leitungen unter der Erde, sieht man gar keine Masten – typisch für die Niederlande und viele deutsche Orte.", "NL DE"),
 ]},
 {"id": "linien", "title": "Straßenlinien & Schilder", "intro": "Farbe der Linien, Form der Warnschilder und die Aufschrift auf dem Stoppschild grenzen stark ein.", "sections": [
  S("gelbe_mitte", "Gelbe Mittellinie", "Gelbe Mittellinien gibt es in Nord- und Südamerika, in Europa aber nur in Norwegen und Finnland.", "US CA MX NO FI", [],
    [img("gelbe_linie", "Doppelte gelbe Mittellinie, wie in Nordamerika üblich")]),
  S("gelber_rand", "Gelbe Randlinie", "Gelbe Linien am Straßenrand sind in Europa ein starker Hinweis auf Irland.", "IE"),
  S("raute", "Gelbe Warnschilder als Raute", "Rautenförmige gelbe Warnschilder statt roter Dreiecke: Amerika, Australien, Neuseeland, Irland.", "US CA MX AU NZ IE"),
  S("stopp", "Stoppschilder", "Das Stoppschild ist überall achteckig – aber die Aufschrift unterscheidet sich.", "MX GT PR BR CA",
    ["„ALTO“ → Mexiko oder Guatemala.", "„PARE“ → Puerto Rico, Brasilien und große Teile Südamerikas.", "„ARRÊT“ → Québec in Kanada."]),
 ]},
 {"id": "vegetation", "title": "Vegetation & Boden", "intro": "Wenn Schrift und Schilder fehlen, bleibt die Landschaft. Lerne Vegetationstypen und die Pflanzen, die ein Land verraten.", "sections": [
  S("dschungel", "Tropen & Dschungel", "Viele Länder sehen tropisch grün aus. Unterscheide an Plantagen, Feldern und Boden.", "ID MY PH TH BR CO EC PE PA MQ GH NG UG RW LK",
    ["Ölpalmen in Reih und Glied → Malaysia oder Indonesien.", "Reisterrassen mit Kokospalmen → Indonesien (Bali, Java) oder Philippinen.",
     "Rote Erde, einzelne Ölpalmen, hohes Gras → Westafrika (Ghana, Nigeria).", "Bananenstauden überall auf Hügeln → Uganda oder Ruanda.",
     "Rote Erde und Spanisch/Portugiesisch → Südamerika."],
    [img("oelpalme", "Malaysia: Ölpalmen-Plantage direkt an der Straße"), img("reisterrassen", "Indonesien (Bali): Reisterrassen mit Kokospalmen"),
     img("bananen_ug", "Uganda: Bananenpflanzungen auf grünen Hügeln")]),
  S("savanne", "Savanne & Trockenbusch", "Gras mit einzelnen Bäumen: typisch für Ost- und Südafrika und den Sahel.", "KE SN GH NG BW NA ZA",
    ["Schirmförmige Akazien → Ostafrika (Kenia) oder südliches Afrika.", "Dicke Baobabs → Senegal.", "Heller Sand und Dornbüsche → Botswana oder Namibia."],
    [img("akazie", "Kenia: Schirmakazie in der Savanne"), img("baobab", "Senegal: Baobab")]),
  S("steppe", "Steppe & Grasland", "Weite baumlose Graslandschaften gibt es in Zentralasien, Osteuropa und Südamerika.", "KZ MN KG RU UA AR UY",
    ["Gelbes Gras, Berge am Horizont, Schotterpisten → Mongolei.", "Flach bis zum Horizont, kyrillische Schrift → Kasachstan oder Russland.",
     "Tiefschwarzer Ackerboden → Ukraine oder Südrussland.", "Flaches Grasland mit Eukalyptusreihen → Argentinien oder Uruguay."],
    [img("steppe_mn", "Mongolei: Steppe mit Schotterpiste"), img("steppe_kz", "Kasachstan: flache Steppe (Foto aus dem Zug)"),
     img("schwarzerde", "Schwarzerde in Südrussland – ähnlich in der Ukraine")]),
  S("wueste", "Wüste & Halbwüste", "Sand oder Kies, kaum Pflanzen: Arabische Halbinsel, südliches Afrika, Andenküste, Nordamerika.", "AE QA OM JO IL NA PE MX US",
    ["Dattelpalmen und Arabisch → Golfstaaten oder Oman.", "Sandwüste direkt am Pazifik → Peru.", "Kakteen → Mexiko oder Südwesten der USA."]),
  S("nadelwald", "Nadelwald & Birken", "Kühle Wälder aus Kiefern, Fichten und Birken: Skandinavien, Baltikum, Russland, Kanada.", "FI SE NO EE LV LT RU CA",
    ["Gelbe Mittellinie → Finnland oder Norwegen; weiße → Schweden oder Baltikum.", "Fast nur Birken, Plattenbauten → Russland."],
    [img("birken", "Russland (Baikalsee): Birkenwald")]),
  S("mittelmeer", "Mittelmeer", "Olivenbäume, Zypressen, Pinien und trockene Hänge rund ums Mittelmeer.", "ES PT IT GR HR AL ME TR TN MT",
    ["Viel Eukalyptus → Portugal oder Nordspanien.", "Schlanke Zypressen und Schirmpinien → Italien.", "Gelblicher Kalkstein überall → Malta."]),
  S("hochland", "Hochgebirge & Hochland", "Hoch gelegene, karge Landschaften: Anden, Himalaya, Zentralasien, Lesotho.", "BO PE EC LS BT KG",
    ["Kahles Hochland mit Büschelgras auf fast 4000 m → Bolivien oder Peru.", "Rundhütten aus Stein im kahlen Hochland → Lesotho."],
    [img("altiplano", "Bolivien: Altiplano mit kargen Hügeln")]),
  S("baumlos", "Baumlos & rau", "Keine Bäume, Moos und Fels: kalte Inseln und der hohe Norden.", "IS FO GL",
    ["Lavafelder und lila Lupinen → Island.", "Grüne Steilhänge mit Schafen → Färöer.", "Bunte Holzhäuser auf Fels → Grönland."]),
  S("pflanzen", "Pflanzen, die ein Land verraten", "Manche Pflanzen sind so typisch, dass ein einziger Baum reicht.", "BR KH SN NZ ZA LK",
    ["Araukarien (Schirmkrone wie ein Kerzenleuchter) → Südbrasilien.", "Zuckerpalmen mit runder Krone, einzeln in Reisfeldern → Kambodscha.",
     "Neuseelandflachs (schwertförmige Blätter) und Baumfarne → Neuseeland.", "Fynbos (bunte niedrige Büsche) → Kap in Südafrika.",
     "Teesträucher an Hängen → Sri Lanka, Kenia oder Indien."],
    [img("araukarie", "Brasilien: Araukarie"), img("zuckerpalme", "Zuckerpalmen (Palmyrapalmen) – typisch für Kambodscha, Foto aus Indien"),
     img("flachs_nz", "Neuseeland: Neuseelandflachs"), img("fynbos", "Südafrika: Fynbos-Landschaft"), img("tee", "Sri Lanka: Teeplantage im Hochland")]),
 ]},
]

(root / "data" / "learn.json").write_text(json.dumps(CHAPTERS, ensure_ascii=False, indent=1), "utf-8")
print(sum(len(c["sections"]) for c in CHAPTERS), "Abschnitte,", sum(len(s["images"]) for c in CHAPTERS for s in c["sections"]), "Bilder")
