# GeoGuesser lernen – Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** A free, static GeoGuessr-style learning site: Google Street View (Embed API) to look around, OpenStreetMap to guess, and after every guess a per-country hint card with the player's own record.

**Architecture:** Static site on GitHub Pages (vanilla ES modules, Leaflet from CDN). A pre-built location pool (`data/locations.json`) is produced by a GitHub Actions collector that checks random points against the free Street View Metadata API. All player data lives in `localStorage` behind a small store module; pure logic modules (geo, countries, store, picker, session) are unit-tested with `node --test` in GitHub Actions.

**Tech Stack:** HTML/CSS/JS (ES modules, no build step), Leaflet 1.9 via unpkg, Node 22 (tests + collector, no runtime deps), mapshaper via `npx` (borders build, Actions only), GitHub Actions + Pages.

**Spec:** `docs/superpowers/specs/2026-12-18-geoguesser-lernen-design.md`

## Global Constraints

- **No local test runs on the phone.** Every "run tests" step = `git push` then `gh run watch --exit-status` (or `gh run view --log-failed`). Locally only: edit files, git, gh.
- No heavy local jobs. Borders build and collector run in GitHub Actions only.
- Repo is **public**, name `geoguesser-lernen`, Pages served from `main` branch root. Creating the repo / enabling Pages is outward-facing: confirm with the user first.
- Two Google keys: page key in `js/config.js` (`EMBED_KEY`, referrer = Pages URL, API = Maps Embed API only); collector key only as GitHub Secret `STREETVIEW_KEY` (API = Street View Static API only). Never commit the collector key.
- Street View: `https://www.google.com/maps/embed/v1/streetview?key=…&pano=…` iframe. Walking and looking around allowed; overlays cover only address / Google link.
- Guess map: OpenStreetMap tiles via Leaflet (`https://tile.openstreetmap.org/{z}/{x}/{y}.png`, OSM attribution visible).
- Hints: own wording, German, facts from several sources + Claude's knowledge; never copy foreign text or images.
- "Land" = country or territory as the GeoGuessr community separates them (e.g. PR, GU, GL, FO, HK, RE count separately). Codes = ISO 3166-1 alpha-2.
- UI language German. Mobile portrait first, works on desktop.
- Endless round flow; "Runde beenden" always visible; an unfinished location (no guess) is not recorded.
- Mix start values: random 0.70, capital 0.15, lehrbuch 0.15; lehrbuch share redistributes to the others while the collection is empty.
- Score: `round(5000 * exp(-distanceKm / 1492.7))`, max 5000.
- Pool target ~20,000 locations (≈17,000 random, ≈3,000 capital).

## Review Focus

1. **Embed reveals the answer** (address label, "In Google Maps ansehen" link) → must be covered; checked by eye on the phone in Task 12 (no automated test possible on a cross-origin iframe).
2. **Guess in the ocean / outside every polygon** → `guessCountry = null`, counts as "Land verfehlt", no confusion entry, no crash. Test in Task 3 (`recordGuess with null guessCountry`).
3. **Corrupt localStorage or bad/foreign import file** → app starts with empty data, import is rejected with a German message, existing data untouched. Tests in Task 3.
4. **Missing `EMBED_KEY`** → readable German notice on the game screen instead of a blank Google error. Test in Task 9 (`embedUrl` throws on empty key) + UI check.
5. **Same place repeating** (heavy miss-weighting on a country with few entries) → recently played panos (last 50) are excluded while alternatives exist. Test in Task 4.

---

### Task 1: Repo, CI and geo basics

**Files:**
- Create: `package.json`, `.gitignore`, `.github/workflows/test.yml`, `js/geo.js`, `tests/geo.test.mjs`

**Interfaces:**
- Produces: `distanceKm(a: {lat,lng}, b: {lat,lng}) -> number` (haversine, R = 6371), `score(distanceKm: number) -> integer 0..5000`

- [ ] **Step 1:** Ask the user to confirm creating the public GitHub repo `geoguesser-lernen`. Then `git init`, add the existing `docs/`, `gh repo create geoguesser-lernen --public --source . --push`.
- [ ] **Step 2:** `package.json` with `"type": "module"`, `"scripts": {"test": "node --test tests/"}`, no dependencies. Workflow `test.yml`: on push + pull_request, `actions/setup-node@v4` node 22, `npm test`.
- [ ] **Step 3: Write failing tests** `tests/geo.test.mjs`:
  - `distanceKm({lat:52.52,lng:13.405},{lat:48.8566,lng:2.3522})` within 5 of 878
  - `distanceKm(p,p) === 0`
  - across antimeridian: `distanceKm({lat:0,lng:179.5},{lat:0,lng:-179.5})` within 1 of 111.2
  - `score(0) === 5000`, `score(1492.7) === 1839`, `score(20000) === 0`, `score(-1)` throws
- [ ] **Step 4:** Push, `gh run watch --exit-status` → expected FAIL (module missing).
- [ ] **Step 5:** Implement `js/geo.js`.
- [ ] **Step 6:** Push, run watch → PASS.
- [ ] **Step 7:** Commit `feat: geo distance and score` (pushed in step 6; commit before pushing).

### Task 2: Country borders, coverage list and `countryAt`

**Files:**
- Create: `tools/build-borders.mjs`, `.github/workflows/borders.yml`, `data/countries.geojson` (generated in Actions, committed by the workflow), `data/coverage.json`, `js/countries.js`, `tests/countries.test.mjs`, `tests/fixtures/mini-borders.geojson`

**Interfaces:**
- Produces:
  - `data/countries.geojson`: FeatureCollection, each feature `properties: {code: "PL"}`, Polygon or MultiPolygon, plus `bbox` per feature.
  - `data/coverage.json`: `[{code: "PL", weight: number}]` — countries/territories with official Google Street View coverage; `weight` ≈ relative amount of coverage (US≈10 … tiny territories≈0.3), builder's estimate.
  - `js/countries.js`: `pointInFeature(lat, lng, feature) -> boolean` (even-odd ray casting, holes respected, bbox prefilter), `countryAt(lat, lng, features) -> string|null`, `loadCountries(url = "data/countries.geojson") -> Promise<Feature[]>` (browser fetch; Node callers pass parsed JSON to `countryAt` directly).

- [ ] **Step 1:** Write `data/coverage.json` from this list (builder adds weights): Europe AD AL AT BE BG CH CZ DE DK EE ES FI FO FR GB GR HR HU IE IM IS IT JE LI LT LU LV MC ME MK MT NL NO PL PT RO RS RU SE SI SK SM TR UA; Americas US CA MX GT PA DO PR VI CW BM GL MQ CO EC PE BO CL AR UY BR; Asia JP KR TW HK MO PH TH KH LA MY SG ID IN LK BD BT MN KG KZ IL JO AE QA OM LB; Oceania AU NZ GU MP AS; Africa ZA LS SZ BW NA SN GH NG KE UG RW TN RE.
- [ ] **Step 2:** `tools/build-borders.mjs` (runs in Actions only): download Natural Earth 1:50m `ne_50m_admin_0_countries` GeoJSON, code = `ISO_A2_EH` (fallback `ISO_A2`). Split French overseas parts out of France's MultiPolygon by bounding box into own features: RE (lat −21.5…−20.8, lng 55.1…56), MQ (14.3…15, −61.3…−60.7), plus GF/GP/YT the same way. Keep only `code`. Simplify via `npx mapshaper -simplify 15% keep-shapes`, add `bbox`, write `data/countries.geojson`; fail if file > 1.5 MB or if any `coverage.json` code is missing. Workflow `borders.yml`: `workflow_dispatch`, runs the script, commits the result.
- [ ] **Step 3:** Fixture `tests/fixtures/mini-borders.geojson`: square "AA" (0..10/0..10) with hole (4..6/4..6) containing island "BB" (4.5..5.5/4.5..5.5); MultiPolygon "CC" with two squares (20..21/20..21 and 30..31/30..31).
- [ ] **Step 4: Write failing tests** `tests/countries.test.mjs`: `countryAt(2,2)==="AA"`, `countryAt(5,5)==="BB"`, `countryAt(4.2,4.2)===null` (hole), `countryAt(30.5,30.5)==="CC"`, `countryAt(-50,-50)===null`; plus a test that every `coverage.json` code exists in `data/countries.geojson` (skips if file not yet generated) and weights are > 0.
- [ ] **Step 5:** Implement `js/countries.js`; push → PASS.
- [ ] **Step 6:** Run `gh workflow run borders.yml`, watch, `git pull`; push → coverage test PASS. Commit.

### Task 3: Store (all player data) and session summary

**Files:**
- Create: `js/store.js`, `js/session.js`, `tests/store.test.mjs`, `tests/session.test.mjs`

**Interfaces:**
- Produces (`js/store.js`), storage injected so Node tests can pass a fake (`{getItem,setItem}`), key `"geolernen.v1"`:
  - `createStore(storage = localStorage) -> Store`
  - Data shape: `{version: 1, guesses: Guess[], lehrbuch: LehrbuchEntry[], hintReports: HintReport[]}`
  - `Guess = {pano, lat, lng, country, type, guessLat, guessLng, guessCountry: string|null, distanceKm, score, at: ISOString}`
  - `LehrbuchEntry = {pano, lat, lng, country, category, note, at}`; `HintReport = {country, hintId, at}`
  - `store.recordGuess(g: Guess)`, `store.countryStats(code) -> {played, missed, avgScore, confusions: [{code, count}] sorted desc}`, `store.allCountryStats() -> {[code]: stats}`, `store.topGuesses(n = 10) -> Guess[]` (ascending distance, ties: earlier first), `store.addLehrbuch(e)`, `store.removeLehrbuch(pano)`, `store.lehrbuch() -> LehrbuchEntry[]`, `store.toggleHintReport(country, hintId) -> boolean (now reported)`, `store.isHintReported(country, hintId)`, `store.exportJson() -> string`, `store.importJson(text) -> {ok: true} | {ok: false, error: string}`
- Produces (`js/session.js`): `summarize(guesses: Guess[]) -> {places, countriesRight, avgScore}` (avgScore rounded; empty → `{0,0,0}`)
- Category ids (used by Tasks 7–11): `fahrseite, schrift, poller, masten, schilder, kennzeichen, kamera, landschaft`

- [ ] **Step 1: Write failing tests:**
  - record 3 guesses for PL (one with guessCountry "CZ", one "CZ", one "PL") → `countryStats("PL")` = `{played:3, missed:2, confusions:[{code:"CZ",count:2}]}`
  - `recordGuess` with `guessCountry: null` → missed +1, confusions empty
  - `topGuesses(10)` returns at most 10, sorted by distance
  - corrupt storage value (`"{nope"`) → `createStore` works, empty data
  - `importJson("garbage")` and `importJson('{"version":99}')` → `{ok:false}` with German error, existing data unchanged; `importJson(exportJson())` round-trips
  - `toggleHintReport` twice → false again
  - `summarize` on 2 guesses (1 right, scores 4000/2000) → `{places:2, countriesRight:1, avgScore:3000}`
- [ ] **Step 2:** Push → FAIL. **Step 3:** Implement both modules. **Step 4:** Push → PASS. **Step 5:** Commit `feat: local store and session summary`.

### Task 4: Location picker

**Files:**
- Create: `js/picker.js`, `tests/picker.test.mjs`

**Interfaces:**
- Consumes: `Location = {pano, lat, lng, country, type: "random"|"capital"}` (pool file, Task 5), `LehrbuchEntry` and `allCountryStats()` (Task 3)
- Produces: `pickNext({pool, lehrbuch, stats, recent: string[], rng = Math.random, mix = {random:0.7, capital:0.15, lehrbuch:0.15}}) -> Location & {type}`
  - Type by `mix`; empty lehrbuch → its share split proportionally onto the others.
  - Within a type: country weight = (pool entries of that country in that type) × `(1 + 3 * missed / (played + 2))`; then uniform entry within country.
  - Exclude panos in `recent` (caller keeps last 50) unless that leaves nothing.

- [ ] **Step 1: Write failing tests** (seeded rng, e.g. mulberry32 in the test file): with empty lehrbuch, 10,000 picks → lehrbuch never chosen, random share 0.82±0.02; with stats PL `{played:10, missed:10}` and equal pool for PL/DE → PL picked clearly more often (ratio > 2); `recent` containing all but one pano of the chosen country → that one is returned; `recent` containing all panos → still returns something.
- [ ] **Step 2:** Push → FAIL. **Step 3:** Implement. **Step 4:** Push → PASS. **Step 5:** Commit.

### Task 5: Collector and location pool

**Files:**
- Create: `tools/collect.mjs`, `data/capitals.json`, `.github/workflows/collect.yml`, `tests/collect.test.mjs`
- Output: `data/locations.json` (generated in Actions, committed by workflow)

**Interfaces:**
- Consumes: `countryAt`, `pointInFeature` (Task 2), `data/coverage.json`, `data/countries.geojson`
- Produces:
  - `data/capitals.json`: `[{country: "PL", name: "Warschau", lat, lng}]` for every coverage code (for territories: their main town).
  - `data/locations.json`: `Location[]` (see Task 4), deduplicated by `pano`.
  - `collect({features, coverage, capitals, fetchFn, key, targetRandom = 17000, targetCapital = 3000, concurrency = 8, rng}) -> Promise<Location[]>`; `randomPointIn(feature, rng) -> {lat,lng}` (bbox rejection sampling).
  - Metadata request: `https://maps.googleapis.com/maps/api/streetview/metadata?location={lat},{lng}&radius=1000&source=outdoor&key={key}`. Accept only `status === "OK"` and `copyright` containing `"Google"`; use the returned `location` and `pano_id`; keep only if `countryAt(returned) === intended code`.
  - Random target per country ∝ coverage weight; capitals: random point within 5 km of the capital, ~3000 spread evenly.

- [ ] **Step 1: Write failing tests** with a fake `fetchFn` and the mini fixture: OK + Google copyright → kept; `ZERO_RESULTS` → skipped; third-party copyright → skipped; returned location in a different country → skipped; duplicate pano returned twice → kept once; `randomPointIn` 1000× → all inside the feature.
- [ ] **Step 2:** Push → FAIL. **Step 3:** Implement; CLI entry reads `STREETVIEW_KEY` from env, aborts if missing, writes `data/locations.json`, logs per-country counts and request total. Workflow `collect.yml`: `workflow_dispatch` with inputs `random`/`capital`, uses secret, commits result.
- [ ] **Step 4:** Push → PASS. **Step 5:** Commit. (Real run happens in Task 12 once the user has the key.)

### Tasks 6–8: Hint content

Shared format `data/hints.json`:
```json
{ "PL": { "name": "Polen", "items": [ { "id": "PL-poller", "cat": "poller", "text": "Weiße Poller mit rotem Streifen und Reflektor oben." } ] } }
```
Rules: German, own wording, concrete and visual (what you *see*), 3–8 items per country, `fahrseite` always present, `id` = `CODE-shortname`, unique. Where countries are commonly confused, name the distinguishing detail ("anders als in Tschechien …").

### Task 6: Hints validation + Europe

**Files:** Create `data/hints.json`, `tests/hints.test.mjs`

- [ ] **Step 1: Write failing test:** every `coverage.json` code has an entry (test list filtered to the codes listed in this task until Task 8, then all — use an `EXPECTED_REGIONS` constant extended by each task); each entry has `name`, 3–8 items, a `fahrseite` item, valid `cat` from the category list (Task 3), unique ids, text length 15–220.
- [ ] **Step 2:** Push → FAIL. **Step 3:** Write the Europe entries (codes from Task 2 Europe list). **Step 4:** Push → PASS. **Step 5:** Commit.

### Task 7: Hints Americas + Oceania

- [ ] Extend `EXPECTED_REGIONS`, push → FAIL, write entries for the Americas and Oceania codes from Task 2, push → PASS, commit.

### Task 8: Hints Asia + Africa

- [ ] Extend `EXPECTED_REGIONS` to all coverage codes, push → FAIL, write entries, push → PASS, commit.

### Task 9: App shell, menu and game screen

**Files:**
- Create: `index.html`, `css/style.css`, `js/config.js`, `js/app.js`, `js/streetview.js`, `js/ui/menu.js`, `js/ui/game.js`, `js/ui/result.js`, `js/ui/hintcard.js`, `tests/streetview.test.mjs`

**Interfaces:**
- Consumes: everything from Tasks 1–8.
- Produces:
  - `js/config.js`: `export const EMBED_KEY = "";`
  - `js/streetview.js`: `embedUrl(key, pano, heading = 0) -> string` (throws `Error("EMBED_KEY fehlt")` on empty key; URL-encodes values; `&fov=90`)
  - `js/app.js`: `show(screenName, params)` router over `menu | game | result | countries | top10 | lehrbuch | backup | viewer`; loads pool, borders, hints once.
  - `js/ui/hintcard.js`: `renderHintCard(code, {hints, stats, lehrbuch, store}) -> HTMLElement` (name, items grouped by category, "stimmt nicht" toggle per item, stats line "12× gespielt, 5× Land verfehlt, meist mit Tschechien verwechselt", "Beispiel ansehen" for categories with a Lehrbuch entry). Reused by Task 10.
- Screens:
  - **Menu:** Spielen, Meine Länder, Top 10 Tipps, Lehrbuch-Sammlung, Sichern / Laden.
  - **Game:** full-screen Street View iframe; overlays covering address/link areas (exact positions set on real device in Task 12, as CSS variables); collapsible Leaflet map bottom-right with OSM tiles + attribution, tap places marker, "Tipp abgeben" enabled once a marker exists; "Als Lehrbuch-Ort merken" (dialog: category select + note); "Runde beenden" always visible → session summary (`summarize`) → menu. Unguessed location discarded. If `EMBED_KEY` empty: German notice "Google-Schlüssel fehlt – siehe docs/GOOGLE-SETUP.md".
  - **Result:** map with guess, target, line; distance, score, country hit yes/no; hint card of target; if missed and guessed country known, compact hint card of guessed country under "Du hast getippt: …"; "Weiter".
- [ ] **Step 1:** Failing test `tests/streetview.test.mjs`: URL contains `pano=`, `key=`, `heading=`, `fov=90`; empty key throws. Push → FAIL.
- [ ] **Step 2:** Implement `streetview.js`; push → PASS.
- [ ] **Step 3:** Build the shell and the three screens. `recordGuess` called on "Tipp abgeben" with `guessCountry = countryAt(guess)`; game keeps `recent` (last 50 panos) in memory.
- [ ] **Step 4:** Push, wait for Pages, user opens the Pages URL on the phone: menu → play 3 rounds → end round → summary → menu works (with key from Task 12, or notice without key). Commit.

### Task 10: Remaining screens

**Files:**
- Create: `js/ui/countries.js`, `js/ui/top10.js`, `js/ui/viewer.js`, `js/ui/lehrbuch.js`, `js/ui/backup.js`

- [ ] **Step 1:** **Meine Länder:** list of all hint countries sorted by miss rate (unplayed last), each opens `renderHintCard`.
- [ ] **Step 2:** **Top 10 Tipps:** `store.topGuesses(10)`: rank, country name, distance (km, one decimal under 10 km), date; tap → `viewer` (Street View of that pano + small map with both points, no guessing).
- [ ] **Step 3:** **Lehrbuch-Sammlung:** grouped by country, each entry: category, note, open in viewer, delete.
- [ ] **Step 4:** **Sichern / Laden:** download `exportJson()` as `geolernen-YYYY-MM-DD.json`; file picker → `importJson`, show German success or error message.
- [ ] **Step 5:** Push; user checks each screen on the phone. Commit.

### Task 11: Google setup guide

**Files:** Create `docs/GOOGLE-SETUP.md`, `README.md`

- [ ] **Step 1:** German step-by-step: Google Cloud project, billing account (no charges with Embed + Metadata), enable Maps Embed API + Street View Static API, create page key (HTTP referrer `https://<user>.github.io/geoguesser-lernen/*`, API restriction Maps Embed API), create collector key (API restriction Street View Static API), put page key into `js/config.js`, collector key via `gh secret set STREETVIEW_KEY`. Recommend a budget alert at 1 €.
- [ ] **Step 2:** README: what it is, how to run the borders/collector workflows, data licences (OSM © OpenStreetMap contributors, Natural Earth public domain). Commit.

### Task 12: Go live

- [ ] **Step 1:** Confirm with the user, then enable Pages (`main`, root) via `gh api`.
- [ ] **Step 2:** User follows `docs/GOOGLE-SETUP.md`; then `gh workflow run collect.yml`, watch, check log counts (≥ 15,000 total, every coverage code present or listed as missing), `git pull`.
- [ ] **Step 3:** On the phone: tune overlay CSS variables until no address / Google link is visible; verify walking works; verify ocean guess shows "Land verfehlt" without crash.
- [ ] **Step 4:** Commit and push final tweaks.
