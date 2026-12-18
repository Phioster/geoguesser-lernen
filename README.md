# GeoGuesser lernen

Eigene, kostenlose GeoGuessr-artige Lernseite: Street View (Google Maps Embed API) zum Umschauen,
OpenStreetMap zum Tippen, und nach jedem Tipp eine Lernkarte mit Merkmalen des Landes
(Fahrseite, Schrift, Poller, Masten, Schilder, Kennzeichen …) plus deiner eigenen Bilanz.

- Spielen: <https://phioster.github.io/geoguesser-lernen/>
- Einrichtung der Google-Schlüssel: [docs/GOOGLE-SETUP.md](docs/GOOGLE-SETUP.md)
- Design: [docs/superpowers/specs/2026-12-18-geoguesser-lernen-design.md](docs/superpowers/specs/2026-12-18-geoguesser-lernen-design.md)

## Daten

| Datei | Herkunft |
|---|---|
| `data/countries.geojson` | Natural Earth 1:10m (gemeinfrei), gebaut von `.github/workflows/borders.yml` |
| `data/coverage.json` | Länder mit offizieller Street-View-Abdeckung, Gewichte geschätzt |
| `data/capitals.json` | Hauptstädte bzw. Hauptorte |
| `data/locations.json` | Ortsvorrat, erzeugt von `.github/workflows/collect.yml` (braucht Secret `STREETVIEW_KEY`) |
| `data/hints.json` | Lern-Hinweise in eigenen Worten, Quellen in `tools/hints/*.py` |

Karte: © OpenStreetMap-Mitwirkende. Alle Spielerdaten bleiben im Browser (localStorage) und
lassen sich unter „Sichern / Laden“ als Datei sichern.

## Tests

Laufen in GitHub Actions (`npm test`, Node 22), nicht lokal.
