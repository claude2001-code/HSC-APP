# Decisions (short ADRs)

Format: context → decision → consequences.

## ADR-1 No build step
**Context:** a student/teacher-maintained project; edits are made by people and agents who should not need a toolchain; hosting is static. **Decision:** ship hand-written files served as-is; no framework, bundler, transpiler or npm dependencies. A zero-dependency Node script (`tools/predeploy.js`) generates *only* stamps and lists; `tools/validate.js` checks. **Consequences:** ES5-style globals and IIFEs, load order managed by the boot script, no tree-shaking (JS is ~3 MB, cached by the worker). Do not add a build step; extend the scripts instead.

## ADR-2 MathML instead of MathJax
**Context:** the app must work offline and stay small; MathJax is large and slow to load. **Decision:** a ~40-line LaTeX→MathML converter (`HSC.tex` in `extras.js`) for the formulas drawer; lessons use styled HTML (`.eq`, `.frac`, `.vN`). **Consequences:** supports only common notation (see FEATURES); needs a MathML-capable browser; no dependency to update.

## ADR-3 localStorage for progress
**Context:** no accounts, no backend, privacy-friendly, works offline. **Decision:** progress, grades, SRS, ink and imports live in `localStorage` through `HSC.store`; users move data with export/import files. **Consequences:** ~5 MB limit (caps and a quota UI exist), data is per browser/profile, clearing site data deletes it. Key names are a contract (DATA_AND_STORAGE.md).

## ADR-4 Local JSON import for past papers
**Context:** copyright and size: not every paper can be bundled, users may have their own. **Decision:** a documented `hsc-local-papers-v1` schema and an extraction prompt let users convert PDFs to JSON with an AI and import it; bundled papers use the same schema (images). **Consequences:** imported content is untrusted and sanitised; it competes for storage; bundled papers (images) are not editable by users.

## ADR-5 Subject gating
**Context:** students take 1–3 of the four subjects; loading everything is ~3 MB JS and slows boot. **Decision:** the user picks subjects once; the boot script loads only those subjects' modules/meta/detail; everything else filters by `HSC_SUBJECTS`. Switching reloads the page. **Consequences:** `HSC_SUBJECTS` must be respected by every feature; the service worker still caches all subjects (offline is complete).

## ADR-6 Detail split into part1/part2
**Context:** the in-depth content is large (≈2 MB) and was authored in halves; single huge files were hard to edit and diff. **Decision:** `js/detail/<id>-part1.js` and `-part2.js`, loaded as *soft* dependencies (failure → logged, lessons still work without "In depth"). The generator records which parts exist in `HSC_MANIFEST.detail`. **Consequences:** a module may legitimately have only part1 (`s3`).

## ADR-7 Exact-URL service-worker matching with generated versions
**Context:** hand-maintained `BUILD`, `VER` and `?v=` lists drifted and `ignoreSearch` served stale JS. **Decision:** one generator derives a content-hash `VER` and all lists from the file tree; the worker matches URLs exactly. Images are content-hashed by query (`?h=`) so they can be immutable-cached. **Consequences:** every content change bumps the shell cache (a full re-download of the shell, ~4 MB); never hand-edit stamps.

## ADR-8 One registry (`HSC.byId`)
**Context:** `app.js` and `extras.js` each kept their own `byId`, and they diverged (`HSC.go` could not open past-paper questions). **Decision:** `HSC.byId` is the single registry; local/preloaded questions are added as `L:` pseudo-points and `HSC.go` routes them to a one-question paper. **Consequences:** code iterating `byId` must skip `L:`/`_local` entries when it means lessons.
