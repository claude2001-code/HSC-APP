# Changelog

## Unreleased

### Live experiments
- New `js/experiments.js`: `HSC.exp['<pointId>'] = function(root, H)` adds an optional canvas simulation under a dot point's static visual (rendered by `initVisual` in `app.js`; no schema change to modules). Same style as the equilibrium particle simulation in `c5.js`: local canvas, no libraries, runs only while on screen.
- 12 experiments: Physics `p6a-t1-6` (velocity selector), `p7b-t1-2` (photoelectric), `p8b-t1-2` (half-life); Chemistry `c5a-t1-4` (collisions and rate), `c5a-t2-1` (NO2/N2O4 Le Chatelier), `c6b-t1-2` (live titration); Engineering `e1a-t4-3` (tensile test), `e3a-t3-2` (airflow and stall), `e4b-t2-2` (attenuation and repeaters); Software `s2a-t1-2` (packets), `s3a-t1-6` (k-nearest neighbours), `s3a-t2-1` (gradient descent).

### Orange motion restyle
- New `css/orange.css`: orange accent on warm near-black, dark glossy cards, mono labels. Home screen has a big headline and a slow growing particle ribbon (replaces the swirling symbols), thin corner brackets, and an expanding-circle transition between screens.
- Progress ring beside the title replaces the Progress entry in Tools and the bottom nav (the ring opens the progress page). New logo.
- Spring press animation on buttons, magnetic lean on fine pointers, staggered page entrance outside lessons (none inside lessons), squishy custom scrollbar.
- Paper builder: slider with live summary (questions, marks, minutes, topics) and a wrapping controls row.

### Fix pass (PR 3)
- Smoke test now also checks that every sidebar module header shows a progress ring and that opening a dot point renders its "In depth" detail section.
- Progress ticks and the sidebar open-state now write through `HSC.store.set`; remaining raw writes are listed as exemptions in `docs/DATA_AND_STORAGE.md` and `CLAUDE.md`.
- Past-paper search screen states that 2017/2018 Engineering text is not indexed; gap documented in `docs/OPERATIONS.md`.
- Documented that the app is offline-capable but not an installable PWA.
- Added `TAKEDOWN.md` and `LICENSE` (MIT for code; third-party content in `data/` excluded).
- Already fine, no change needed: sidebar rings (`ring()` draws the SVG and renders), dead `MathJax`/`scrollIntoView&&0` lines (already removed).

### Earlier on the version-2 line (PR 2)
Generated service-worker versioning, validation CI, storage caps, sanitised imports, boot recovery, detail search, docs. See PR 2.

## Known gaps
- 2017/2018 Engineering have no `data/qtext.json` entries (search matches metadata only).
- `s3` has only `part1` detail (intentional).
- 21 legacy `e2b`/`s2b` point ids do not start with their topic id (never rename).
- Storage writes that bypass `HSC.store.set` (intentional, see `docs/DATA_AND_STORAGE.md`): `hsc-theme`, `hsc-pen-col`, `-subj`, `hsc-subjects`, progress import, ink removal.
- Not installable as a PWA (no manifest/icons).
- `c6a-t1-1` uses tiered criteria (c6a-t1-2 was rewritten to sum to 4), so criteria marks do not sum to the check marks (intentional).
