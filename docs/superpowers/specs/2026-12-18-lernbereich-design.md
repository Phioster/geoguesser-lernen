# Lernbereich + Vegetation – Design

Stand: 2026-12-18 · baut auf `2026-12-18-geoguesser-lernen-design.md` auf (Seite ist live).

## Absicht und Warum

Beim Spielen fiel dem Nutzer auf: Zu Vegetation steht fast nichts in den Hinweisen; im Dschungel helfen sie nicht. Außerdem will er **vor dem Spielen Grundwissen lernen**, nicht erst nach dem Tipp – am liebsten **mit Bildern**.

## Ziele

1. **Vegetation pro Land:** neue Kategorie „Vegetation & Boden“ mit 1–3 konkreten Hinweisen je Land (Pflanzennamen und wie sie aussehen, Bodenfarbe, Feldfrüchte, typische Bäume) – für alle 107 Länder.
2. **Verwechslungs-Hinweise:** bei häufig verwechselten Ländern ein Satz „Nicht verwechseln mit …: Unterschied …“ (neue Kategorie „Verwechslungsgefahr“).
3. **Neuer Menüpunkt „Lernen“**, gegliedert **nach Thema** (vom Nutzer gewählt, Ansatz A). Kapitel:
   - Fahrseite
   - Schriften & Sprachen
   - Kennzeichen
   - Poller / Leitpfosten
   - Strommasten
   - Straßenlinien & Schilder
   - Vegetation & Boden (Abschnitte je Vegetationstyp: Regenwald/Dschungel, tropisch-trocken & Savanne, Steppe & Grasland, Wüste & Halbwüste, Nadelwald/Taiga, Laub- & Mischwald, Mittelmeer, Hochgebirge & Hochland, baumlos/Tundra/Inseln)

   Jeder Abschnitt: kurzer Erklärtext, **welche Länder in Frage kommen** (als antippbare Länder-Chips) und **wie man sie unterscheidet**.
4. **Bilder** aus zwei Quellen, beide kostenlos:
   - **Wikimedia Commons** (freie Lizenzen) für Pflanzen, Schriften, Kennzeichen, Poller, Masten, Landschaftstypen. Unter jedem Bild: Fotograf, Lizenz, Link zur Quelle.
   - **Street-View-Eindrücke** aus dem eigenen Ortsvorrat: Antippen eines Länder-Chips zeigt die Lernkarte des Landes plus „Eindrücke“ – einige zufällige Orte des Landes als Street View (erst auf Antippen geladen).

## Nicht-Ziele

- Kein Quiz/Abfragemodus (kann später kommen).
- Keine Bilder offline speichern; keine eigenen Fotos.
- Kein Umbau von Spiel oder Statistik.

## Anti-Ziele

- Bilder ohne korrekte Lizenz/Namensnennung, oder Bilder, die etwas anderes zeigen als behauptet.
- Lernseiten, die so lang sind, dass man sie nicht durcharbeitet – Texte kurz, Vergleich im Vordergrund.
- Mobile Datenmenge explodiert (Bilder nur als Vorschaugröße, Street View nur auf Antippen).

## Ansätze

- **A – nach Thema (gewählt):** vergleicht Länder nebeneinander, so wie man im Spiel denkt („gelbe Mittellinie + Nadelwald → ?“).
- B – nach Land: verworfen, existiert in kleiner Form schon unter „Meine Länder“, Vergleiche fallen schwer.

Bilder: Kombination Wikimedia Commons + Street-View-Embed (vom Nutzer gewählt). Street View Static API wurde nicht gewählt (Kontingent, Seiten-Schlüssel müsste erweitert werden).

## Aufbau (Claudes Vorschläge)

- `data/learn.json`: Kapitel → Abschnitte `{title, text, countries: [Codes], tips: [Text], images: [{file, thumb, author, license, source}]}`.
- Hinweis-Kategorien in `js/categories.js` um `vegetation` und `verwechslung` erweitert; „Landschaft“ bleibt für Bauweise/Gelände. Grenze pro Land von 8 auf 10 Hinweise angehoben.
- Bildquelle geprüft (Nutzerwunsch): Eine fertige freie Galerie für GeoGuessr-Merkmale gibt es nicht (GeoHints/Plonk It/KI-Datensätze bestehen aus Google-Screenshots). Wikimedia Commons hat aber länderweise Kategorien, z. B. „Delineators in Poland“ (62 Dateien), „Utility poles in Japan“ (58), „Utility poles in Hungary“ (73) – daraus wird gezielt ausgewählt, plus Pflanzen- und Landschaftskategorien.
- Bilder: nur Wikimedia-Dateien mit CC0, Public Domain, CC BY oder CC BY-SA; eingebunden als Vorschaubild (~640 px) von `upload.wikimedia.org`. Claude prüft jedes Bild vor Aufnahme per Ansicht, dass es zeigt, was es soll. Ziel: mindestens ein Bild pro Abschnitt, wo es eines gibt; lieber kein Bild als ein falsches.
- „Gelesen“-Häkchen pro Kapitel (im Store, mit Export/Import gesichert).
- Tests (GitHub Actions): Struktur von `learn.json`, alle Länder-Codes gültig, jedes Bild mit Autor/Lizenz/Quelle und erlaubter Lizenz, jedes Land hat ≥1 `vegetation`-Hinweis, `verwechslung`-Hinweise verweisen auf gültige Länder.

## Dem Builder überlassen

Texte im Detail, Auswahl der Bilder, Layout der Lernseiten, wie viele Street-View-Eindrücke (Vorschlag 3).
