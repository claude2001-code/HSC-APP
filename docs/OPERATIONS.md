# Operations

## Run locally
```
python3 -m http.server 8000     # then http://localhost:8000
```
Use `localhost` (not a LAN IP over http) to get a service worker. Or any static server (`npx serve`, nginx).

## Deploy
1. `node tools/predeploy.js` then `node tools/validate.js` (both must succeed; commit the generated changes).
2. Push. Vercel: import the repo, framework "Other", no build command, no output directory. `vercel.json` supplies headers. Other hosts: upload the repo root; make sure `/sw.js` is served with `Cache-Control: no-cache` and `.js`/`.json`/`.jpg` have correct MIME types. Serve over HTTPS.
3. CI (`.github/workflows/validate.yml`) runs `node tools/validate.js` on every push and pull request. Node 18+ locally; no `npm install`.

## What `tools/validate.js` checks
`node --check` on every JS file; JSON parse of `files.json`, `qtext.json`, `vercel.json`; every `HSC_MANIFEST.mods` file exists, registers the right id/subject; detail parts listed exist and vice versa; module/topic/point/check/detail schemas (CONTENT_AUTHORING); every `SHELL` URL exists; `sw.js` derives its cache name from `BUILD` and never uses `ignoreSearch`; every `src/href` in `index.html` exists; every `data/files.json` URL exists; every preload image exists and is listed in `files.json` with the current `?h=`; every non-reference preload question has a `qtext` entry (except the known gaps); generated files are up to date (`predeploy --check`). Warnings (non-fatal) list known content gaps.

## Browser support
Evergreen Chrome/Edge, Firefox, Safari (desktop and mobile) from about 2023: needs ES2015 `Promise`/`Object.assign`, `IntersectionObserver`, Pointer Events, MathML Core (Chrome 109+, Firefox, Safari), Cache Storage and service workers (https or localhost). Without service-worker support the site works online only. Private windows may have small or non-persistent storage.

## Debugging service workers
Chrome: DevTools → Application → *Service Workers* (tick *Update on reload* while developing, *Unregister* to reset) and *Cache Storage* (expect `hsc-shell-<BUILD>` and `hsc-data-v1`). Firefox: `about:debugging#/runtime/this-firefox`. Offline testing: DevTools → Network → Offline. In the page console: `HSC_MISSING` (soft files that failed), `HSC.store.usage()`, `caches.keys()`. User-facing reset: Tools → Storage and data → *Clear offline cache and reload*.

## Common failure modes
| Symptom | Likely cause | Fix |
|---|---|---|
| "Something failed to load: Could not load js/…" with Retry buttons | file missing on host, mismatched `?v=`, or stale cache | `node tools/validate.js`; redeploy; *Clear offline cache and reload* |
| Old content after a deploy | stale worker/cache, or generator not run | run `predeploy`, redeploy, reload twice; check `hsc-shell-<BUILD>` matches `BUILD` in the deployed `sw.js` |
| Tools panel, shortcuts, dashboard or pen mode missing | `extras.js` failed; later files return silently without `HSCX` | read the console error from `extras.js` |
| Lesson has no "In depth" | detail file missing/not in manifest | check `HSC_MISSING`, run predeploy |
| Paper builder says no questions | topics chosen have no questions in the chosen source | choose "Both" or quick checks; Software has no past-paper questions |
| Imported papers vanish after reload | storage quota or 3 MB cap | toast explains; export library; clear ink on the Storage screen |
| Past-paper images missing offline | not viewed/downloaded before going offline | Tools → Download for offline use (while online) |
| `validate` fails "generated files are stale" | edited a source file | `node tools/predeploy.js` and commit |

## Rolling back
Revert the commit (including generated files) and redeploy; the worker installs the older shell as a new `BUILD`. Users get it on their next visit.

## Known gaps
- **Past-paper text search does not cover 2017 and 2018 Engineering.** `data/qtext.json` has no entries for them (their question text has not been extracted), so they match only on year, module and topic. The search screen says so. `tools/validate.js` lists them in `KNOWN_NO_QTEXT` and warns; remove them from that list once the text is added. Software Engineering papers are marking guidelines only and have no printed question text.
- `s3` has only `part1` detail (intentional: every `s3` dot point has an entry; `HSC_MANIFEST.detail` is generated from the tree).
- 21 legacy point ids in `e2b` and `s2b` do not start with their topic id. They key saved progress and detail, so they stay.
- See CHANGELOG.md for the running list.

## Installability (PWA)
The site is **offline-capable but not installable as a PWA**: there is no `manifest.webmanifest` or icon set, so browsers will not offer "Install app". Offline use works through the service worker only (OFFLINE_AND_CACHING.md). Adding a manifest and icons would be a small, separate change.
