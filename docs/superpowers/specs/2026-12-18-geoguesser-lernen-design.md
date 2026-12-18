# GeoGuesser lernen – Design

Stand: 2026-12-18

## Absicht und Warum

Eine eigene, kostenlose GeoGuessr-artige Webseite (ähnlich OpenGuessr), mit der der Nutzer GeoGuessr **lernt**, nicht nur spielt. Jede Runde soll beibringen, *woran* man eine Gegend erkennt: Strommasten, Poller, Schilder, Schrift, Fahrseite, Nummernschilder usw. Nur für den Nutzer selbst, gespielt im Handy-Browser.

## Ziele

- **Ein einziger Modus**, kein Moduswechsel. Die Orte sind ein Mix aus:
  - zufälligen Orten mit Street View (Großteil),
  - Hauptstädten,
  - „Lehrbuch-Orten“: Orte, an denen ein Erkennungsmerkmal deutlich sichtbar ist (keine Wahrzeichen – zu leicht). Diese sammelt der Nutzer selbst beim Spielen (siehe unten).
- **Lerneffekt nach jedem Tipp:** Auflösung (Land, Entfernung, Punkte) plus Merkmalsliste des Landes.
- **Persönliche Bilanz pro Land**, direkt bei den Merkmalen angezeigt: wie oft gespielt, wie oft das Land verfehlt, mit welchen Ländern verwechselt (z. B. „Polen: 12× gespielt, 5× Land verfehlt, meist mit Tschechien verwechselt“).
- **Schwächen kommen öfter dran:** Länder mit hoher Fehlerquote werden bei der Ortsauswahl stärker gewichtet.
- Dauerhaft **kostenlos**.

## Nicht-Ziele

- Keine Konten, keine Bestenliste, kein Mehrspieler.
- Kein eigener Server/Backend.
- Keine Wahrzeichen-Runden.

## Anti-Ziele (wäre ein Fehlschlag, auch wenn es technisch läuft)

- Die Seite verrät die Lösung (Adresse, Google-Link im Street-View-Fenster sichtbar).
- Es entstehen Google-Kosten oder der Schlüssel kann von Fremden missbraucht werden.
- Runden laden lange oder landen auf „kein Bild verfügbar“.
- Merkmale sind so vage, dass man nichts lernt.

## Rahmenbedingungen

- Läuft im mobilen Browser (Hochformat zuerst), funktioniert aber auch am Desktop.
- Entwicklung auf einem Android-Handy (Termux): keine schweren lokalen Jobs, **keine lokalen Testläufe** – Tests laufen über GitHub Actions.
- GitHub: Repo **öffentlich** (GitHub Pages im Gratis-Tarif, Actions für öffentliche Repos kostenlos). Codespaces werden nicht benutzt.

## Ansätze

1. **A – Vorab gesammelter Ortsvorrat (gewählt).** Ein GitHub-Actions-Lauf würfelt Punkte, prüft sie über die kostenlose Street View Metadata API, bestimmt das Land offline und schreibt eine statische Datei mit geprüften Orten. Die Seite lädt nur diese Datei. Sofortiger Rundenstart, nie „kein Bild“, Land zuverlässig bekannt. Nachteil: endlicher Vorrat (z. B. ~20.000), jederzeit neu erzeugbar.
2. **B – Live würfeln im Browser.** Unendlich viele Orte, aber mehrere Fehlversuche pro Runde, langsamer, Land müsste zusätzlich bestimmt werden, und die kostenlose Abfrage aus dem Browser passt nicht sauber zum Embed-Weg. Verworfen.
3. Eigener Server (z. B. auf dem Serverhandy) – verworfen: nicht nötig und dort soll nichts geändert werden.

Gewählt vom Nutzer: **A**.

## Vom Nutzer entschiedene Teile des Wie

- **Street View:** Google **Maps Embed API** (`/maps/embed/v1/streetview`) als iframe – unbegrenzt kostenlos. So macht es auch WorldGuessr (und offenbar OpenGuessr).
- **Tipp-Karte:** **OpenStreetMap** (nicht Google-Karte; die klickbare Google-Karte bräuchte die kostenpflichtige JS-API). Vorteil fürs Lernen: Ortsnamen in Landesschrift.
- **Ortsvorrat:** Ansatz A, Sammellauf in GitHub Actions.
- **Schlüssel:** zwei Google-Schlüssel, beide eingeschränkt:
  - *Seiten-Schlüssel* (öffentlich im Code): HTTP-Referrer = nur die GitHub-Pages-Adresse; API-Einschränkung = nur Maps Embed API.
  - *Sammel-Schlüssel* (GitHub Secret, nie im Code): API-Einschränkung = nur Street View Static API (deren Metadata-Endpunkt ist kostenlos und unbegrenzt).
- **Bewegung:** Herumlaufen und Umsehen in Street View ist erlaubt (Embed-Standard). Overlays decken nur Adresse/Google-Link ab, nicht die Bedienung.
- **Lehrbuch-Orte entstehen beim Spielen:** Knopf „Als Lehrbuch-Ort merken“ → Merkmal auswählen (Kategorie + kurze Notiz). Gespeichert in localStorage (mit Export/Import als JSON-Datei, damit nichts verloren geht). Zum Start gibt es keine; solange es keine bzw. zu wenige gibt, fällt ihr Anteil im Mix an die anderen Typen. Gemerkte Orte erscheinen später wieder als Runden. Der Sammellauf erzeugt deshalb nur `random` und `capital`.
- **Merkmale:** Fakten aus mehreren Quellen und Claudes Wissen, **in eigenen Worten** formuliert; keine fremden Texte/Bilder kopieren und keine Quelle Land für Land komplett übernehmen. Zunächst nur Text. Jeder Hinweis hat einen Knopf „stimmt nicht“ (lokal gespeichert, exportierbar), damit Fehler auffallen. Bilder später: (a) eigene Lehrbuch-Orte als Beispiel zum Merkmal, (b) optional frei lizenzierte Fotos von Wikimedia Commons mit Namensnennung.
- Hosting: GitHub Pages. Statistik: im Browser des Handys (localStorage).
- Nutzer legt den Google-Cloud-Account und die Schlüssel selbst an (Zahlungsart muss hinterlegt sein, es wird nichts abgebucht); der Builder liefert eine Schritt-für-Schritt-Anleitung dafür.

## Aufbau (Vorschläge von Claude, vom Nutzer als „passt so“ bestätigt)

### Seite (statisch: HTML/CSS/JS, Leaflet für OSM)

Rundenablauf:
1. Ort aus dem Mix wählen (siehe Auswahl), Street-View-iframe per Panorama-ID laden.
2. Nutzer schaut sich um, setzt auf der OSM-Karte (ausklappbar unten rechts) einen Tipp, bestätigt.
3. Auflösung: Linie Tipp→Ziel, Entfernung, Punkte, Land getroffen ja/nein.
4. Lernkarte des Ziellands: Merkmale + persönliche Bilanz. Bei Verfehlen zusätzlich kurz die Merkmale des getippten Landes, damit der Unterschied klar wird.
5. „Weiter“ → nächste Runde.

Verraten verhindern: die Bereiche des Embed-Fensters, die Adresse/„In Google Maps ansehen“ zeigen, werden mit Overlays abgedeckt (wie WorldGuessr).

### Hauptmenü (vom Nutzer gewünscht)

Einträge: **Spielen**, **Meine Länder** (Bilanz + Merkmale je Land), **Top 10 Tipps**, **Lehrbuch-Sammlung**, **Sichern / Laden** (Export/Import aller lokalen Daten).

- **Runde beenden:** im Spiel stets sichtbarer Knopf → kurze Sitzungs-Zusammenfassung (Orte, Länder richtig, Punkteschnitt) → Hauptmenü. Ein angefangener Ort ohne Tipp zählt nicht (keine Statistik). *(Zusammenfassung und Nicht-Zählen: Claudes Vorschlag.)*
- **Top 10 Tipps:** die 10 Tipps mit der geringsten Entfernung zum Ziel, mit Land, Entfernung, Datum. Antippen öffnet den Ort erneut in Street View. *(Erneut öffnen: Claudes Vorschlag.)* Dafür wird pro Tipp mindestens Panorama-ID, Ziel- und Tippkoordinaten, Entfernung, Datum gespeichert.

### Ortsvorrat (`data/locations.json`)

Pro Eintrag: Panorama-ID, Koordinaten, ISO-Ländercode, Typ (`random` | `capital` | `lehrbuch`), bei Lehrbuch-Orten das gezeigte Merkmal.
Sammellauf (GitHub Action, manuell startbar):
- zufällige Orte: Land aus Liste der Länder mit offizieller Street-View-Abdeckung wählen, Zufallspunkt im Land, Metadata-Abfrage mit Suchradius und `source=outdoor`, nur offizielle Google-Aufnahmen; Land per Offline-Punkt-in-Polygon (Natural Earth).
- Hauptstädte: Liste der Hauptstädte, Zufallspunkte im Stadtgebiet, gleiche Prüfung.
- Gedrosselt, Ergebnis wird committet.

### Lern-Hinweise (`data/hints/<land>.json` oder eine Datei)

Pro Land strukturierte Merkmale in Kategorien: Fahrseite, Schrift/Sprache (Sonderzeichen), Poller, Strommasten, Schilder/Straßenmarkierung, Nummernschilder, Google-Auto/Kamera-Besonderheiten, Landschaft/Vegetation. Kurz und konkret. Startet mit den Ländern der Street-View-Abdeckung, wächst mit der Zeit.

### Statistik und Gewichtung (localStorage)

Pro Land: gespielt, Land verfehlt, Verwechslungen (getipptes Land → Anzahl), Punkteschnitt. Das getippte Land wird im Browser per Punkt-in-Polygon bestimmt (vereinfachte Ländergrenzen).
Auswahl der nächsten Runde: Typ nach Mischverhältnis, Land gewichtet nach Fehlerquote.

## Von Claude entschieden (zur Prüfung durch den Nutzer)

- **„Land“ = Land oder Gebiet wie in der GeoGuessr-Szene:** Gebiete mit eigenem Aussehen (z. B. Puerto Rico, Guam, Grönland, Färöer, Hongkong, Réunion) zählen separat – für Länderliste, Hinweise, Statistik und Grenzpolygone. Früh festgelegt, weil spätere Änderung gespeicherte Statistik ungültig machen würde.
- Endloser Rundenfluss statt fester 5-Runden-Spiele.
- Vorrat ~20.000 Orte zum Start.

## Dem Builder überlassen

- Genaues Mischverhältnis (Startvorschlag: 70 % zufällig, 15 % Hauptstädte, 15 % Lehrbuch) und Stärke der Schwächen-Gewichtung.
- Punkteformel (Vorschlag: GeoGuessr-ähnlich, max. 5000, exponentiell mit der Entfernung abfallend).
- Vorratsgröße, Länderliste der Abdeckung, Auflösung der Ländergrenzen.
- Datenformate, Dateistruktur, Layout-Details, Gestaltung.
- Tests (laufen in GitHub Actions).
