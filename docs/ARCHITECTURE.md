# Architecture

> Status labels: **Current** = what the code does today. **Intended** = what is meant to happen but is not guaranteed. **Gotcha / Invariant** = read before editing.

## 1. The static-site model

Everything is plain files served as-is: `index.html`, `css/`, `js/`, `data/`. There is no server code and no build. A tiny Node toolchain (`tools/`) only *generates version stamps/manifests* and *validates*; its output is committed. The page loads scripts itself, in a fixed order, from an inline boot script in `index.html`. Progress is stored in `localStorage`. A service worker (`sw.js`) precaches the shell so the app works offline.

```
index.html            shell + inline boot script (subject picker, script loader, error recovery)
css/                  app.css (layout), theme.css (editorial theme, light mode), lesson.css (lesson cards), orange.css (orange accent, glossy cards, motion; loaded last)
js/manifest.js        GENERATED: HSC_MANIFEST {mods, detail, info}
js/swirl.js           home-screen particle ribbon (window.hscSwirl) + expanding-button transition and magnetic buttons (window.hscFx)
js/core.js            HSC registry, HSC.store, HSC.H drawing/UI helpers, HSC.registerModule
js/mods/<subject>/<id>.js   lesson content, one file per module (HSC.registerModule({...}))
js/detail/<id>-part1|part2.js   long-form "In depth" content keyed by dot point id (HSC.detail)
data/meta-<subject>.js   past-paper metadata (pushes onto HSC_PRELOAD.papers); image URLs carry ?h=hash
data/files.json       every image URL per subject (offline download + SW pruning)
data/qtext.json       printed question text per paper/question, for past-paper search
data/img/<paper>/qN-q.jpg, qN-m.jpg   question / marking-guideline images
js/app.js             sidebar, lesson rendering, progress ticks, routing by #hash
js/extras.js          formulas drawer, sketch pad, self-marking+SRS, paper builder, local papers (exports HSCX)
js/features.js        Tools panel, progress dashboard, export/import, offline download, shortcuts, theme, mobile nav, storage/about screens
js/tools.js           pen mode on question images, exam countdown, past-paper text search
sw.js                 service worker (GEN block generated)
tools/predeploy.js    generator;  tools/validate.js  checker
```

## 2. Boot sequence (exact, `index.html`)

1. `<head>`: inline script applies saved theme (`hsc-theme`) to `<html data-theme>` before paint.
2. `<script src="js/manifest.js?v=VER">` defines `window.HSC_MANIFEST`. `<script src="js/swirl.js?v=VER">` defines `window.hscSwirl`.
3. Inline boot script reads `hsc-subjects` (array of subject ids, validated against the four known ids).
   - If present → `boot(chosen)`. If absent → `home([])` shows the subject picker (and `boot` is called when the user continues).
4. `boot(chosen)` sets `window.HSC_SUBJECTS = chosen`, hides the picker, shows `#loadMsg`, then builds an ordered file list and loads each with a sequential `<script async=false>` (each with `?v=VER`):
   1. `js/core.js`
   2. for each chosen subject, for each module id in `HSC_MANIFEST.mods[subject]`: `js/mods/<subject>/<id>.js` (hard-required), then `data/meta-<subject>.js` (hard-required)
   3. soft detail parts: for every loaded module id, every part in `HSC_MANIFEST.detail[id]` → `js/detail/<id>-<part>.js` (**soft**: a missing file is pushed to `window.HSC_MISSING` and `console.warn`ed, and boot continues)
   4. `js/app.js`, `js/extras.js`, `js/features.js`, `js/tools.js` (hard-required, in this order)
5. On success: show `#app` and `#extraUi`, fill the subject label, intercept the brand click to call `hscHome()`, and register `sw.js` (only on `https:` / `localhost` / `127.0.0.1`).
6. On failure of any hard file: `#loadMsg` shows the error plus **Retry** (reload) and **Clear offline cache and reload** (unregisters service workers, deletes `hsc-*` caches, reloads). Progress in `localStorage` is untouched.

**Invariant:** order matters. `core.js` before modules; modules and meta before `app.js`; `app.js` before `extras.js` (extras reads `HSC.byId`, filled by app); `extras.js` before `features.js` and `tools.js` (they require `window.HSCX` and silently `return` if it is missing).

Switching subjects (`hscHome()` → Continue with a different set) writes `hsc-subjects` and does `location.reload()`, so subject gating happens only at boot.

## 3. Global contracts

| Global | Defined in | Shape / purpose |
|---|---|---|
| `HSC` | core.js | `{modules[], subjects{id→{name,color,short}}, errors[], registerModule(), store, byId, H, tex (added by extras), go (added by app), detail (added by detail files), reportError()}` |
| `HSC.modules` | core.js | array of module objects after merging parts (see §4) |
| `HSC.byId` | core.js (object), filled by app.js and extras.js | **The one registry.** `byId["s1a-t1-1"]` = a built-in point (with `_mod`, `_topic`, `_i` added). `byId["L:<paperId>:<questionId>"]` = a past-paper question wrapped as a pseudo-point (`_local:1`, optional `_ref:true`, `_paper`, `_mod`, `_topic`, `check` with getters). `HSCX.byId === HSC.byId`. |
| `HSC.H` | core.js | helpers for lesson visuals: `el, svg, svgEl, clear, slider, toggle, button, controls, colors, clamp, …` |
| `HSC.store` | core.js | `get, set(k,v,{cap,label})→bool, remove, usage(), toast(msg), WARN_BYTES`. All app code writes `localStorage` through this. |
| `HSC.go(pointId)` | app.js | navigate to a lesson. For `L:` ids it opens a one-question paper via `HSCX.showPaper` instead. |
| `HSC_MANIFEST` | js/manifest.js (generated) | `{mods:{subject:[ids]}, detail:{moduleId:["part1","part2"]}, info:{subject:{dots,papers,questions}}}` |
| `HSC_SUBJECTS` | boot script | the subject ids chosen by the user, in canonical order. Everything filters by it. |
| `HSC_PRELOAD` | data/meta-*.js | `{format:"hsc-local-papers-v1", papers:[…]}`, built by each meta file pushing its papers. |
| `HSC.detail` | js/detail/*.js | `{pointId: {more, terms, steps, exam}}`, merged with `Object.assign`. |
| `HSCX` | extras.js | extras API: `{byId, showPaper(list,title,opts), locAll(), log, hist(), srs(), closeAll(), view, reindex()}`. features.js and tools.js are built on it. **Ask before changing its shape.** |
| `window.hscHome()` | index.html | show the subject picker (also bound to key `h`). |
| `window.hscSwirl` | swirl.js | `start(canvas)` / `stop()` for the picker's particle ribbon (name is historical). |
| `window.hscFx` | swirl.js | `expand(el, midFn)`: accent circle grows from `el`, `midFn` runs under it. |
| `window.hscShowStorage / hscShowAbout` | features.js | open the Storage and About screens. |
| `window.HSC_MISSING` | boot script | list of soft files that failed to load. |

Events on `window`: `hsc-graded` (a self-mark was saved), `hsc-reindexed` (local/preloaded question registry rebuilt).

## 4. `HSC.registerModule()` part-merging protocol

A module may be split across files, each calling `HSC.registerModule({subject, id, title, order, part, topics})` with the **same `id`**. The first call registers the module; later calls append their `topics` as another part. Parts are ordered by `part` number and topics concatenated in that order; the title/`part` of the *lowest-numbered* part wins. **Gotcha:** `id` collisions across subjects would merge unrelated modules, so ids are globally unique (`p5`…`s4`). Today every module has one file (`js/mods/<subject>/<id>.js`) and almost every file calls `registerModule` **twice** with the same `id`: once with `part:1` and once with `part:2` (it was authored in two halves; point ids carry `a`/`b` markers such as `p5a-…` and `p5b-…` for that reason). `s3.js` calls it once. A single call with `part:1` (or no `part`) is fine for new modules.

`app.js` then sorts modules by subject order and `order`, and for each point sets `_mod`, `_topic`, `_i` and registers it in `HSC.byId`.

## 5. Detail-key lookup

`HSC.detail[pointId]` is looked up by the point's `id` when a lesson is rendered (`app.js`, `D = (HSC.detail||{})[p.id]`). Missing detail simply omits sections 3, 4, 6 and 8 (In depth, Key terms, How to approach it, In the exam). Detail keys that match no point are harmless at runtime but `tools/validate.js` reports them as errors.

## 6. Lesson rendering order

For each point card: header + "Mark as understood" → stepper → 1 Overview (`intuition`) → 2 Explore it (`visual`, lazily initialised by an `IntersectionObserver`) → 3 In depth (`detail.more`) → 4 Key terms → 5 The maths (`formula`) → 6 How to approach it (`detail.steps`) → 7 Marker trap (`trap`) → 8 In the exam (`detail.exam`) → 9 Test yourself (`check`, with solution, criteria and optional `check.visual`). Self-marking buttons are attached by `extras.js` (a `MutationObserver`) to every opened `details.sol`.

## 7. Observer / loop patterns

- `IntersectionObserver` (app.js): initialise a visual only when scrolled near. A visual throwing is caught and shown via `HSC.reportError`.
- `MutationObserver` on `#view` (extras.js): attaches self-mark buttons under each solution. (tools.js): wraps each `img.qimg` with the pen layer.
- `requestAnimationFrame` loops live inside individual visuals and `swirl.js`; the swirl is stopped on `hscSwirl.stop()` when the app boots. Visuals are expected to stop their own loops when removed from the DOM.
- **Gotcha:** features that depend on `HSCX` return silently when it is undefined (`if (!X) return;`), so a failed `extras.js` makes the Tools panel, dashboard, shortcuts and pen mode vanish without an error. If those are missing, check the console for the `extras.js` failure first.

## 8. Known failure points and TODOs

- `js/detail/s3-part2.js` does not exist; `HSC_MANIFEST.detail.s3` lists only `part1` (intentional, generated from the tree).
- `data/qtext.json` has no entries for `2017-engineering` and `2018-engineering`, so keyword search matches only their metadata (`tools/validate.js` lists them in `KNOWN_NO_QTEXT`). Software papers are reference-only and have no printed question text.
- 21 legacy point ids in `e2b` and `s2b` do not start with their topic id. Cosmetic: never rename (they key progress and detail).
- `c6a-t1-1`: criteria are tiered alternatives (full/partial rows), so their marks do not sum to `check.marks`; intentional, validate warns.
- Old 2017/2018 science papers (previous syllabus) are not included.
- `hsc-img-v3` migration in `extras.js` (~line 162) exists only to drop stale preloaded copies from the imported library; it can be deleted once no user has older data.
- Imported papers and ink live in `localStorage` (about 5 MB); heavy image imports may not persist (the user is told via a toast).
