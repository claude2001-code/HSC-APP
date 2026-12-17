# Changelog

## Unreleased

### Generator polish (gen-alpha-2)
- Removed `trapezium_rule` (a maths question under Physics Module 6); the Physics bank is now `faraday_coil` and `magnetic_force_wire` only (80 questions, ~90 KB).
- Question ids are now `G:s<seed>:<family>:<n>`; generated JSON has no timestamp (byte-reproducible).
- `tools/validate-gen.js` checks the dot point against subject, module and topic, and recomputes every answer independently.
- Coil figure redrawn (no stray arc, face-on view at 0°); wire stem wording depends on the angle; clearer Faraday steps.
- Paper builder controls wrap cleanly; "Generated practice" works with nothing ticked and explains empty selections.
- Smoke test covers generated questions (registry, builder, figure, solution).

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
- `c6a-t1-1` and `c6a-t1-2` use tiered criteria, so criteria marks do not sum to the check marks (intentional).
