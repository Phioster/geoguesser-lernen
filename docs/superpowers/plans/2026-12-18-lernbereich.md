# Lernbereich + Vegetation – Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add vegetation + confusion hints for all 107 countries and a topic-based "Lernen" section with Wikimedia Commons images and Street View impressions.

**Architecture:** Content lives in `data/hints.json` (extended categories) and new `data/learn.json` (chapters → sections). Images are Wikimedia Commons thumbnails chosen via a small helper script that queries the Commons API for file, author, license; Claude views each thumbnail before adding it. A new `learn` screen renders chapters; country chips open the existing hint card plus 3 Street View embeds from the pool.

**Tech Stack:** as before (vanilla ES modules, Leaflet, Node 22 tests in GitHub Actions, Python helper scripts for content).

**Spec:** `docs/superpowers/specs/2026-12-18-lernbereich-design.md`

## Global Constraints

- No local test runs; tests via push + `gh run watch`. Image downloads for viewing are light (single thumbnails, ≤ 640 px) and go to the scratchpad.
- Allowed licenses only: CC0, Public domain, CC BY (any version), CC BY-SA (any version). Every image stores `author`, `license`, `source` (Commons file page URL) and is shown with that attribution.
- Lieber kein Bild als ein falsches: an image is only added after Claude has viewed it and it shows what the section claims.
- Texts German, own wording, short.
- New categories: `vegetation` („Vegetation & Boden“), `verwechslung` („Verwechslungsgefahr“). Max hints per country 10.
- Bump `?v=` in `index.html` with every UI change.

## Review Focus

1. Stored data from before this change (no `read` field) must load unchanged → test in Task 1.
2. Commons thumbnail missing/blocked → section still readable, image area hidden (`onerror`).
3. Country chip for a country with no pool entries (none today, but possible) → hint card only, no crash.
4. Many images on one chapter page on mobile data → images `loading="lazy"`, thumbnails ≤ 640 px.
5. A `verwechslung` hint referencing an unknown code → test in Task 2.

---

### Task 1: Categories and "gelesen" state

**Files:** Modify `js/categories.js`, `js/store.js`, `tests/store.test.mjs`, `tests/hints.test.mjs`

**Interfaces:**
- `CATEGORIES` gains `vegetation: "Vegetation & Boden"` (placed after `landschaft`) and `verwechslung: "Verwechslungsgefahr"` (last).
- Store data gains `read: string[]` (chapter ids); old data without `read` stays valid and gets `[]`.
- `store.setChapterRead(id: string, read: boolean)`, `store.isChapterRead(id) -> boolean`.

- [ ] Tests first: old-format data (no `read`) loads with its guesses; `setChapterRead("schrift", true)` → `isChapterRead` true, survives export/import; hints test: max 10 items, every expected country has ≥1 `vegetation` item, `verwechslung` items have `vs: [codes]` all in coverage. Push → red. Implement → green. Commit.

### Task 2: Vegetation + confusion content

**Files:** Modify `tools/hints/{europa,amerika_ozeanien,asien_afrika}.py`, `tools/hints/merge.py` (pass through optional `vs`), `data/hints.json`

- [ ] Each region file: per country 1–3 `vegetation` items (plants by name + look, soil colour, crops, typical trees) and, for commonly confused pairs, a `verwechslung` item with `vs`. Item tuple form extended to `(cat, short, text)` or `(cat, short, text, ["CZ"])`.
- [ ] Merge all three, push → green. Commit.

### Task 3: Commons helper + learn content with images

**Files:** Create `tools/commons.py`, `data/learn.json`, `tests/learn.test.mjs`

**Interfaces:**
- `tools/commons.py list "<Category name>" [n]` → prints up to n files with license, author, 640 px thumb URL; `tools/commons.py info "File:…"` → JSON `{file, thumb, author, license, source}` ready to paste. User-Agent `geolernen-content/0.1`.
- `data/learn.json`: `[{id, title, intro, sections: [{id, title, text, tips: [string], countries: [code], images: [{file, thumb, author, license, source, caption}]}]}]`. Chapter ids: `fahrseite, schrift, kennzeichen, poller, masten, linien, vegetation`.

- [ ] Test first (`tests/learn.test.mjs`): chapter ids exactly the seven; unique section ids; every country code in coverage; images have all fields, `thumb` on `upload.wikimedia.org`, `license` matches `/^(CC0|Public domain|PD.*|CC BY(-SA)? [0-9.]+)$/i`; each section text 20–600 chars. Push → red.
- [ ] Write chapters/sections. For images: list candidate files from country categories (e.g. "Delineators in Poland", "Utility poles in Japan", plant/landscape categories), download thumb to scratchpad, view, keep only correct ones. Push → green. Commit.

### Task 4: Lernen screen

**Files:** Create `js/ui/learn.js`; modify `js/app.js`, `js/ui/menu.js`, `css/style.css`, `index.html` (`?v=4`)

**Interfaces:** `renderLearn(root, ctx, {chapter?: id})` — without chapter: list with „✓ gelesen“ state; with chapter: intro, sections (text, tips, lazy images with caption + „Foto: author · license“ linking `source`, country chips), „Als gelesen markieren“ toggle at the end. Chip tap → panel below the section: `renderHintCard(code, ctx, {back: {screen:"learn", params:{chapter}}})` + button „Eindrücke laden“ → 3 random pool entries of that country as inline iframes (`embedUrl`, height 220px, same overscan wrapper).
- [ ] `ctx.learn` loaded in `app.js` with the other data; menu entry „Lernen“ after „Spielen“. Push (syntax check + tests green); phone check by user. Commit.
