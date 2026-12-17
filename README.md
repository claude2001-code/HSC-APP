# HSC Study Lab

An offline-capable, **static** study site for NSW HSC students: interactive lessons for every Year 12 dot point, 1,000+ past-paper question images with marking guidelines, a timed practice-paper builder, self-marking, spaced review and progress tracking. No framework, no bundler, no server code.

> **Unofficial.** Not affiliated with, endorsed by or connected to the NSW Education Standards Authority (NESA) or the NSW Government. Past-paper questions, marking guidelines and syllabus wording are © NESA / State of NSW and are shown here for personal study only; no licence is claimed. **Takedown:** if you hold rights in anything here and want it removed, open an issue at <https://github.com/claude2001-code/hsc-app/issues> and it will be removed promptly. The same notice is in the app under *Tools → About and copyright* and on the subject picker.

## What is in it

| Subject (id) | Scope | Lessons (dot points) |
|---|---|---|
| Physics (`physics`) | Year 12 Modules 5–8 (`p5`–`p8`) | 86 |
| Chemistry (`chemistry`) | Year 12 Modules 5–8 (`c5`–`c8`) | 89 |
| Engineering Studies (`engineering`) | Civil Structures, Personal & Public Transport, Aeronautical, Telecommunications (`e1`–`e4`) | 136 |
| Software Engineering (`software`) | Secure architecture, programming for the web, automation, the project (`s1`–`s4`) | 85 |

Past papers: Physics and Chemistry 2019–2025, Engineering Studies 2017–2025, Software Engineering 2025/2026 marking guidelines only (NESA publishes no question papers for that course, so those are reference-only and the paper builder falls back to lesson quick checks). Counts are generated into `js/manifest.js`.

## Run locally

```
python3 -m http.server 8000      # any static file server works
# open http://localhost:8000
```

Service workers need `https:` or `localhost`.

## Deploy

Plain static hosting (Vercel "Other" framework, GitHub Pages, Netlify, S3). **There is no build step.** Before deploying after any content or code change:

```
node tools/predeploy.js    # regenerates version stamps, SHELL list, manifest, image hashes
node tools/validate.js     # syntax, manifest, schemas, files, images, generated files up to date
```

CI runs `node tools/validate.js` on every push (`.github/workflows/validate.yml`). `vercel.json` sets cache headers (see [docs/OFFLINE_AND_CACHING.md](docs/OFFLINE_AND_CACHING.md)).

## Generated practice questions
Physics Module 6 has deterministic generated questions with diagrams (`tools/gen`, data in `data/gen`, lazy-loaded, not in the offline shell). Regenerate with `node tools/gen/run.js --seed 12345 --n 40`; do not change the committed seed (see `docs/CONTENT_AUTHORING.md` §13).

## Documentation index

Start with [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md). Everyone changing the code should read [CLAUDE.md](CLAUDE.md) first.

| Doc | Read it when you… |
|---|---|
| [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) | need the boot sequence, global contracts, module/part protocol, failure modes |
| [docs/CONTENT_AUTHORING.md](docs/CONTENT_AUTHORING.md) | add or edit lessons, detail files, past papers; every schema, with examples |
| [docs/DATA_AND_STORAGE.md](docs/DATA_AND_STORAGE.md) | touch anything stored in `localStorage` |
| [docs/OFFLINE_AND_CACHING.md](docs/OFFLINE_AND_CACHING.md) | touch `sw.js`, `vercel.json`, versioning or images |
| [docs/FEATURES.md](docs/FEATURES.md) | want the user-facing behaviour of every feature and shortcut |
| [docs/OPERATIONS.md](docs/OPERATIONS.md) | run, deploy, debug service workers, triage failures |
| [docs/TESTING.md](docs/TESTING.md) | need the manual QA checklist |
| [docs/DECISIONS.md](docs/DECISIONS.md) | wonder why something is the way it is |
| [docs/GLOSSARY.md](docs/GLOSSARY.md) | meet an unfamiliar term |

## Constraints worth knowing up front

- **No build step, no framework, no npm dependencies.** `tools/*.js` are plain Node scripts that only *generate or check* files; the site itself is hand-written ES5-style JavaScript served as-is.
- Version stamps (`VER`, `BUILD`, `?v=`, `?h=`) are generated. Never hand-edit them.
- Licence and takedown: see [LICENSE](LICENSE) (MIT for code; `data/` third-party content excluded) and [TAKEDOWN.md](TAKEDOWN.md). Changes: [CHANGELOG.md](CHANGELOG.md).
- Progress lives only in the browser (`localStorage`); there is no account or server. Use *Tools → Export my progress* to move it.
