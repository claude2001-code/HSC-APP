# Testing

Automated: `node tools/validate.js` (see OPERATIONS.md). There is no browser test suite; use this manual checklist. Use a fresh browser profile (or *Clear site data*) unless a step says otherwise, and serve over `localhost` or https.

## 1. First load
- [ ] Subject picker appears with 4 cards, correct lesson counts, NESA notice, swirl animation.
- [ ] "Start studying" is disabled until a subject is chosen. Choose Software only → lessons load, no console errors, `HSC_MISSING` is `[]`.
- [ ] Reload: goes straight to the app (no picker).

## 2. Subject switch
- [ ] Brand click or key `h` → picker; add Physics → *Start studying* reloads; both subject tabs present; paper builder lists both.
- [ ] Remove a subject: its lessons, papers and weak spots disappear; its progress is kept in storage.

## 3. Lessons
- [ ] Open `#s1a-t1-1`: every section renders; slider/toggle visuals respond; quick-check opens with steps and criteria; self-mark buttons appear.
- [ ] Key `u` marks; pressing `u` again keeps it marked; the button un-marks; ring/counts update.

## 4. Paper builder
- [ ] Software only, tick a topic, source *Past papers* → a paper of quick checks with the explanatory note (not an empty paper).
- [ ] Nothing ticked → questions drawn from all your subjects. Physics topics + *Past papers* → question images.
- [ ] Exam mode: timer starts, solutions locked, *Finish exam* unlocks.

## 5. Past papers and local import
- [ ] *Past papers* filters (subject, year, topic, type): *Written* includes short **and** extended questions.
- [ ] Import `hsc-local-papers-v1` JSON containing `<img src=x onerror=alert(1)>` and `<script>` in `question`, `module`, `topic`, `title`: nothing executes, text is shown as text/plain formatting; `HSC.go('L:<paper>:<q>')` opens that question.
- [ ] Export library, delete the paper, import the exported file: restored.

## 6. Offline install
- [ ] Load online, wait ~5 s, DevTools → Cache Storage shows `hsc-shell-<BUILD>` with every file (~65 entries).
- [ ] Network → Offline, reload: app boots, lessons work, formulas work, past-paper **text** search works (needs `qtext.json` in the shell).
- [ ] Tools → *Download for offline use* (online), go offline: question images load.

## 7. Stale-cache upgrade
- [ ] Serve version A, load, confirm cache `hsc-shell-A`. Change a visible string in `js/app.js`, run `node tools/predeploy.js`. Reload twice. Expect: only `hsc-shell-B` remains, the new string is visible, no mix of old JS with new HTML.
- [ ] Break it deliberately: delete a file listed in `SHELL`, run the worker install → install fails and version A keeps serving (and `validate.js` fails).
- [ ] Replace a question image, run predeploy: its URL gets a new `?h=`; reload shows the new image; old image entry is pruned from `hsc-data-v1` on activate.

## 8. Boot recovery
- [ ] Block one `js/mods/...` request (DevTools → Network → block URL) and reload: message plus **Retry** and **Clear offline cache and reload**. Unblock, press Retry → app loads. Press *Clear offline cache* → caches/workers removed, page reloads, progress intact.

## 9. Import/export progress
- [ ] Tick lessons, self-mark a few, export; clear site data; import: ticks, grades, theme and subjects restored after reload.

## 10. Pen storage and quota
- [ ] Pen mode on a question image; draw heavily: after ~120 KB a toast says oldest strokes were dropped. Ink persists after reload.
- [ ] In the console fill storage (`localStorage.setItem('hscfill','x'.repeat(4.5e6))`) then draw/import: one toast about full storage, no alert dialogs, app keeps working. Storage screen lists sizes; Clear buttons work. Remove `hscfill` afterwards.

## 11. Mobile (≈390 px wide, or a device)
- [ ] ☰ opens the sidebar; bottom nav buttons work; paper builder dropdowns usable; pen mode with finger; stylus does not draw with palm; no horizontal scroll.

## 12. Light mode and print
- [ ] Key `t` toggles; refresh keeps it without flash. Print/PDF of a paper shows questions (and solutions only if ticked).
