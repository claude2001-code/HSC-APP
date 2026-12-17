# Data and storage

All user data is in the browser's `localStorage` (about 5 MB per origin, synchronous). Nothing is sent to any server; there are no cookies and no analytics. Write everything through `HSC.store.set(key, value, {cap,label})`, which returns `true` only if the value was persisted, enforces an optional per-key size cap, and shows one non-blocking toast on quota errors.

## Keys

| Key | Written by | Read by | Value shape | Retention / limits | Exported? |
|---|---|---|---|---|---|
| `hsc-subjects` | index.html boot (`Start studying`) | index.html boot | `["physics","software"]` canonical order, only the 4 known ids | permanent | yes |
| `hsc-theme` | features.js `setTheme` | inline `<head>` script, features.js | `"light"` or `"dark"` (raw string, not JSON) | permanent | yes |
| `hsc-visual-lab-understood-v1` | app.js `save()` | app.js, features.js (dashboard) | `{ "<pointId>": <ms timestamp> }` | permanent; one entry per ticked lesson | yes |
| `hsc-visual-lab-understood-v1-subj` | app.js | app.js | last-viewed subject id (raw string) | permanent | yes |
| `hsc-visual-lab-understood-v1-open` | app.js | app.js | `{ "<moduleId>": true }` expanded sidebar modules | permanent | yes |
| `hsc-grades` | extras.js `setGrade` | extras.js (Weak spots), features.js | `{ "<pointId or L:paper:q>": 1|2|3 }` 1 full, 2 partial, 3 missed (latest self-mark) | permanent | yes |
| `hsc-history` | extras.js `setGrade` | features.js (dashboard) | `[{t:ms, id, g}]` | **capped at the newest 2,000 entries** | yes |
| `hsc-srs` | extras.js `setGrade` | extras.js, features.js | `{ "<id>": {step:0..2, due:ms} }` spaced review: miss → due in 1 day; full marks → step++ then due in 1/3/7 days, removed after step 3 | entries removed when graduated | yes |
| `hsc-local-papers-v1` | extras.js import/delete | extras.js | array of paper objects (CONTENT_AUTHORING §8) | **capped at 3 MB**; over-cap or quota failure → kept in memory for the session only, user toast | yes (and *Export library*) |
| `hsc-img-v3` | extras.js migration | extras.js | `"1"` flag | set **only after** the filtered library was successfully persisted | yes |
| `hsc-pad` | extras.js sketch pad | extras.js | array of strokes `{c,w,er,p:[[x,y,pressure],…]}` in CSS px | **~300 KB**; oldest strokes dropped with a toast; at most 400 strokes | yes |
| `hsc-pen:<path>` | tools.js pen mode | tools.js | strokes for one question image; `<path>` = image path under `data/img/` without query (e.g. `hsc-pen:2019-physics/q21-q.jpg`); stroke `{c, er, p:[[x,y,pressure],…]}` with x,y as fractions (4 d.p.) | **120 KB per image** (oldest strokes dropped, toast); toast when all ink exceeds 1.5 MB | yes |
| `hsc-pen-col` | tools.js | tools.js | last ink colour (raw string) | permanent | yes |
| `hsc-exam-dates` | tools.js | tools.js | `{ "<subjectId>": "YYYY-MM-DD" }` | permanent | yes |

Not in `localStorage`: the offline copy (Cache Storage, see OFFLINE_AND_CACHING.md) and in-memory state (timers, `HSC.byId`, `HSCX.log/srs/hist` mirrors).

**Raw vs JSON:** `hsc-theme`, `hsc-pen-col` and the `-subj` key are stored as raw strings; everything else is `JSON.stringify`ed. `hsc-img-v3` is `"1"` raw (legacy) or `"\"1\""` (new); both are truthy and only truthiness is tested.

## Writes that intentionally bypass `HSC.store.set` (exemption list)
Everything else must go through `HSC.store.set`. These are raw on purpose:

| Write | Where | Why |
|---|---|---|
| `hsc-theme` | features.js `setTheme` | stored as a raw string and read by the inline `<head>` script **before** `core.js` exists, to avoid a flash of the wrong theme |
| `hsc-pen-col` | tools.js | raw colour string, tiny, no cap needed |
| `hsc-visual-lab-understood-v1-subj` | app.js | raw subject-id string, tiny |
| `hsc-subjects` | index.html boot script | written before `core.js` loads (the picker runs first) |
| every `hsc*` key | features.js *Import progress* | restores exported raw strings verbatim (see Export / import) |
| `localStorage.removeItem(...)` | tools.js (clear ink) | removal only; `HSC.store.remove` is preferred for new code |

`hsc-visual-lab-understood-v1` and `-open` (app.js) now use `HSC.store.set`.

## Export / import

*Tools → Export my progress* writes `{app:"hsc-study-lab", version:1, saved, data:{key: rawString}}` containing **every key starting with `hsc`**. *Import* validates `app` and `data`, asks for confirmation, writes each `hsc*` key back **raw** (replacing, not merging), and reloads. **Gotcha:** import does not apply size caps or run migrations, and it does not delete keys missing from the file.

## Storage screen and quota

*Tools → Storage and data* (`hscShowStorage()`) lists size per key and total, with Clear buttons for ink, sketch pad, history and imported papers, plus *Clear offline cache and reload*. A toast is shown once per session when total `hsc*` data exceeds `HSC.store.WARN_BYTES` (3.5 MB), and on every failed write.

## Migration rules

Key names and value shapes are a public contract with users' browsers. To change one: (1) read the old shape, (2) write the new key with the new shape, (3) set a migration flag **only after `HSC.store.set` returned `true`**, (4) keep reading the old key until the flag is set, (5) document it here. Never silently change a shape. Example in the repo: the `hsc-img-v3` migration in `extras.js` removes saved copies of papers that are now preloaded and sets its flag only after the filtered library is persisted.

## Privacy

Data stays on the device. It includes study behaviour (what you marked as missed, when), handwriting on questions, and any papers you imported. Anyone with access to the browser profile can read it. There is no sync; clearing site data erases it, so export first. The service worker never stores user data.
