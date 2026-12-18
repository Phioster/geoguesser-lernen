R = "Rechtsverkehr – Autos fahren rechts."
L = "Linksverkehr – Autos fahren links."
MERCOSUR = "Mercosur-Kennzeichen: weiß mit blauem Balken oben."
H = {
 "US": ("USA", [
  ("fahrseite", "seite", R),
  ("schilder", "linien", "Gelbe Mittellinie, weiße Randlinien; grüne Wegweiser, Tempo in „MPH“."),
  ("masten", "holz", "Holzmasten mit vielen Leitungen und Transformatoren-Tonnen."),
  ("kennzeichen", "kz", "Bunte Kennzeichen je Bundesstaat; in vielen Staaten vorne gar kein Kennzeichen."),
  ("landschaft", "weite", "Breite Straßen, große Pick-ups, Briefkästen auf Pfosten am Straßenrand."),
 ]),
 "CA": ("Kanada", [
  ("fahrseite", "seite", R),
  ("schilder", "kmh", "Wie USA (gelbe Mittellinie), aber Tempo in km/h; in Québec Stoppschild „ARRÊT“."),
  ("masten", "holz", "Holzmasten wie in den USA."),
  ("landschaft", "wald", "Viel Nadelwald, weite Prärie im Westen, Häuser mit Holzverkleidung."),
 ]),
 "MX": ("Mexiko", [
  ("fahrseite", "seite", R),
  ("schilder", "alto", "Stoppschild „ALTO“; viele Bodenschwellen („topes“) mit gelber Markierung."),
  ("schrift", "spanisch", "Spanisch; bemalte Werbung direkt auf Hauswänden ist sehr häufig."),
  ("landschaft", "trocken", "Im Norden Wüste mit Kakteen, im Süden grün; flache Betonhäuser mit Bewehrungsstäben auf dem Dach."),
 ]),
 "GT": ("Guatemala", [
  ("fahrseite", "seite", R),
  ("schilder", "alto", "Stoppschild „ALTO“ wie in Mexiko."),
  ("landschaft", "vulkane", "Vulkane und steile grüne Berge, bunte umgebaute Schulbusse („Chicken Buses“)."),
 ]),
 "PA": ("Panama", [
  ("fahrseite", "seite", R),
  ("schrift", "spanisch", "Spanische Schilder, Stoppschild „PARE“."),
  ("landschaft", "tropen", "Tropisch grün, flach bis hügelig, einfache Betonhäuser."),
 ]),
 "DO": ("Dominikanische Republik", [
  ("fahrseite", "seite", R),
  ("landschaft", "karibik", "Karibisch: Palmen, bunte Häuser, sehr viele Motorräder."),
  ("schrift", "spanisch", "Spanische Schilder, Stoppschild „PARE“."),
 ]),
 "PR": ("Puerto Rico", [
  ("fahrseite", "seite", R),
  ("schilder", "pare", "US-Schilderstil, aber Spanisch: Stoppschild „PARE“; Entfernungen in km, Tempo in mph."),
  ("landschaft", "tropen", "Tropische Hügel, Betonhäuser mit Gittern vor Fenstern."),
 ]),
 "VI": ("Amerikanische Jungferninseln", [
  ("fahrseite", "seite", "Linksverkehr, obwohl die Autos Lenkrad links haben – sehr ungewöhnlich."),
  ("schilder", "us", "US-Schilder und US-Kennzeichen."),
  ("landschaft", "insel", "Steile, grüne Inseln mit Blick aufs Meer."),
 ]),
 "CW": ("Curaçao", [
  ("fahrseite", "seite", R),
  ("schrift", "nl", "Niederländisch und Papiamentu auf Schildern."),
  ("landschaft", "trocken", "Trocken mit Kakteen, bunte Kolonialhäuser."),
 ]),
 "BM": ("Bermuda", [
  ("fahrseite", "seite", L),
  ("landschaft", "pastell", "Pastellfarbene Häuser mit weißen, gestuften Dächern; schmale Straßen mit Mauern."),
  ("kennzeichen", "kz", "Kleine Autos und viele Roller – große Autos sind dort kaum erlaubt."),
 ]),
 "GL": ("Grönland", [
  ("fahrseite", "seite", R),
  ("landschaft", "kahl", "Keine Bäume, Fels, bunte Holzhäuser, oft Schnee."),
  ("schrift", "kalaallisut", "Grönländisch: sehr lange Wörter mit vielen „q“, z. B. „aqqusinersuaq“."),
 ]),
 "MQ": ("Martinique", [
  ("fahrseite", "seite", R),
  ("schilder", "frankreich", "Französische Schilder und französische EU-Kennzeichen."),
  ("landschaft", "tropen", "Tropisch grün, Bananenplantagen, Vulkanberg im Norden."),
 ]),
 "CO": ("Kolumbien", [
  ("fahrseite", "seite", R),
  ("kennzeichen", "kz", "Gelbe Kennzeichen – in Südamerika sehr eindeutig."),
  ("landschaft", "anden", "Steile grüne Andenhänge, Kaffeeplantagen, bunte Häuser."),
  ("schrift", "spanisch", "Spanisch; Stoppschild „PARE“."),
 ]),
 "EC": ("Ecuador", [
  ("fahrseite", "seite", R),
  ("landschaft", "anden", "Anden mit Vulkanen, Hochland-Dörfer, an der Küste Bananen."),
  ("schrift", "spanisch", "Spanisch; Stoppschild „PARE“."),
 ]),
 "PE": ("Peru", [
  ("fahrseite", "seite", R),
  ("landschaft", "wueste", "An der Küste Sandwüste mit unfertigen Ziegelhäusern, im Inland hohe Anden."),
  ("schrift", "spanisch", "Spanisch; viele Mototaxis (dreirädrig)."),
 ]),
 "BO": ("Bolivien", [
  ("fahrseite", "seite", R),
  ("landschaft", "altiplano", "Kahles Hochland (Altiplano) auf fast 4000 m, Lehmziegelhäuser."),
  ("schrift", "spanisch", "Spanische Schilder; Stoppschild „PARE“."),
 ]),
 "CL": ("Chile", [
  ("fahrseite", "seite", R),
  ("landschaft", "anden", "Oft schneebedeckte Anden im Hintergrund; im Norden Wüste, im Süden Wald."),
  ("schrift", "spanisch", "Spanisch; Stoppschild „PARE“."),
 ]),
 "AR": ("Argentinien", [
  ("fahrseite", "seite", R),
  ("kennzeichen", "kz", MERCOSUR),
  ("landschaft", "pampa", "Sehr flache Pampa mit Weideland und langen geraden Straßen."),
  ("schrift", "spanisch", "Spanisch; Stoppschild „PARE“."),
 ]),
 "UY": ("Uruguay", [
  ("fahrseite", "seite", R),
  ("kennzeichen", "kz", MERCOSUR),
  ("landschaft", "gras", "Sanfte Graslandschaft, Eukalyptusreihen, wenige Hügel."),
 ]),
 "BR": ("Brasilien", [
  ("fahrseite", "seite", R),
  ("schrift", "portug", "Portugiesisch (nicht Spanisch!): „rua“, „ã“, „ç“."),
  ("kennzeichen", "kz", MERCOSUR),
  ("landschaft", "rot", "Rote Erde, tropische Vegetation, Betonmasten."),
 ]),
 "AU": ("Australien", [
  ("fahrseite", "seite", L),
  ("schilder", "gelb", "Gelbe rautenförmige Warnschilder, z. B. mit Känguru."),
  ("landschaft", "outback", "Eukalyptus, rote Erde, sehr weite leere Landschaften."),
  ("poller", "weiss", "Weiße Leitpfosten mit rotem Reflektor."),
 ]),
 "NZ": ("Neuseeland", [
  ("fahrseite", "seite", L),
  ("schrift", "maori", "Viele Māori-Ortsnamen mit „wh“, „ng“, z. B. „Whanganui“, „Wai…“."),
  ("landschaft", "gruen", "Sehr grün, Schafe, Hügel; Holzhäuser mit Wellblechdächern."),
  ("schilder", "gelb", "Gelbe rautenförmige Warnschilder wie in Australien."),
 ]),
 "GU": ("Guam", [
  ("fahrseite", "seite", R),
  ("schilder", "us", "US-Schilder und US-Kennzeichen auf einer tropischen Insel."),
  ("landschaft", "tropen", "Palmen, flache Betonhäuser (taifunsicher)."),
 ]),
 "MP": ("Nördliche Marianen", [
  ("fahrseite", "seite", R),
  ("schilder", "us", "US-Schilder, tropische Insel ähnlich wie Guam."),
  ("landschaft", "tropen", "Palmen, Betonhäuser, viele Schilder auch auf Japanisch/Koreanisch."),
 ]),
 "AS": ("Amerikanisch-Samoa", [
  ("fahrseite", "seite", R),
  ("landschaft", "fale", "Offene samoanische Häuser („Fale“), steile Vulkanhänge direkt am Meer."),
  ("schilder", "us", "US-Schilder, Ortsnamen auf Samoanisch."),
 ]),
}
