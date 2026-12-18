# Features and user guide

Where each feature lives is in brackets. Behaviour below is **current**.

## Subject picker (home) [index.html boot script, swirl.js]
First visit shows cards for the four subjects with lesson and past-paper counts (from `HSC_MANIFEST.info`). Choose one or more and press *Start studying*; the choice is saved (`hsc-subjects`). Only chosen subjects' files are loaded, and lessons, paper builder, past papers and weak spots all show only those. *Change subjects* (Tools or key `h`, or click the brand) reopens it; changing the set reloads the page. The notice about NESA is shown here.

## Sidebar, tabs, search [app.js]
Sidebar is Subject tab → Module → Topic → Dot point, each with a progress ring and count. The search box (key `/`) filters dot points, formulas and traps live. One topic is shown at a time ("focus mode": always on; the focus toggle button is hidden). Topics have a stepper of numbered buttons and Previous/Next at the foot. The URL hash (`#s1a-t1-1`) deep-links to a dot point.

## Understood ticks [app.js]
*Mark as understood* on each lesson (or *Got it, next →* which marks and advances). Saved in `hsc-visual-lab-understood-v1`; drives rings and the dashboard. Key `u` marks the lesson in view (it only ever marks; use the button to un-mark). The sidebar *Reset* clears all ticks.

## Lesson structure [app.js, core.js visuals]
Overview, interactive diagram with sliders/toggles, In depth, Key terms, The maths (colour-coded variables), How to approach it, Marker trap, In the exam, Test yourself.

## Live experiments [experiments.js, app.js]
Twelve optional canvas simulations (see CHANGELOG) shown under a point's static visual. Registry `HSC.exp` keyed by point id; authoring notes in CONTENT_AUTHORING §11b.

## Quick checks and self-grading [app.js, extras.js]
Each lesson has an exam-style question with hidden worked steps and criteria. Opening a solution shows *Self-mark*: Full marks / Partial / Missed. Grades are stored (`hsc-grades`, `hsc-history`) and feed Weak spots and the spaced review schedule.

## Weak spots and spaced review (SRS) [extras.js, features.js]
A question graded Partial or Missed returns after 1 day. Graded Full marks it returns after 3 days, then 7, then leaves the list. *Review due questions* (`r`) opens a paper of those questions, due ones first, with links back to the lesson.

## Progress dashboard [features.js]
Tools → Progress (`d`): lessons understood per subject, self-mark scores by subject and topic, review schedule counts (due now / next day / this week).

## Practice paper builder [extras.js]
Tools → Build a practice paper (`p`). Per-subject and per-module dropdowns of topics with *select all*, a question count slider (3–25), a source (**Past papers** (original images), **Built-in quick checks**, **Both**) and an optional **Exam mode** (full-length timer at 1.8 min/mark, solutions locked until time runs out or *Finish exam*). With nothing ticked it draws from everything in your subjects. If the chosen topics have no past-paper questions (all Software Engineering topics, since NESA publishes no question papers for that course) it falls back to quick checks and says so; if nothing is available at all it shows a message instead of an empty paper. Papers have a timer, solutions, self-marking and *Print / PDF* (optionally with solutions).

## Past papers, local papers, import/export [extras.js, data/meta-*.js]
Tools → Past papers (`l`) lists bundled papers (images, from NESA PDFs) and any you imported. Filters: subject, year, topic, type (*Multiple choice* / *Written*; Written = everything that is not multiple choice). Open a full paper, the filtered questions, or build a shuffled 10. *Exam mode* is available for papers with questions; reference-only papers (software marking guidelines) cannot be used for exam mode or the builder. **Import** accepts `hsc-local-papers-v1` JSON (made with the extraction prompt, *Copy extraction prompt*), **Export library** downloads imported papers. Imported content is sanitised (CONTENT_AUTHORING §9).

## Past-paper search [tools.js]
Search question wording, topic, module and year across all bundled and imported papers (uses `data/qtext.json`, so not available for 2017–2018 Engineering text). Opens the single question with a *Back to search results* button.

## Pen mode [tools.js]
On any past-paper question image, *Pen mode* lets you draw with a stylus, finger or mouse (4 colours, eraser, undo/redo, clear). Ink is saved per image (`hsc-pen:<path>`), size-capped, and disabled on marking-guideline images.

## Sketch pad [extras.js]
Tools → Sketch pad (`s`): free canvas drawer with pen/eraser, colour, width, undo/redo, clear; saved (`hsc-pad`, capped).

## Formulas drawer and LaTeX parser [extras.js]
Tools → Formulas and unit traps (`f`): NESA-style equations by subject typeset as MathML from LaTeX by a small built-in parser (`HSC.tex`): fractions, sub/superscripts, roots, Greek, `\text`, `\vec`, common symbols. You can type LaTeX to preview. Each row has a unit/sign trap. No MathJax (decision in DECISIONS.md). Unsupported LaTeX is rendered as plain operators rather than failing.

## Exam countdown [tools.js]
Button in the top bar: "N days to HSC exams (est.)". Click to enter your own exam date per subject (`hsc-exam-dates`); once dates are set it shows the nearest one.

## Theme [features.js]
Dark by default; light mode with `t` or Tools. Saved (`hsc-theme`), applied before first paint.

## Mobile [features.js, CSS]
Below the tablet breakpoint the sidebar becomes a drawer (☰) and a bottom navigation bar gives quick access to Lessons, Papers, Review, Progress and Tools. Pen mode works with touch; if a stylus is detected, finger touches stop drawing (palm rejection).

## Offline, export, storage, about [features.js]
Tools → *Download for offline use* (saves all past-paper images for your subjects), *Export my progress* / *Import progress file*, *Storage and data*, *About and copyright* (NESA non-affiliation, copyright and takedown).

## Keyboard shortcuts
Ignored while typing in an input, and with Ctrl/Cmd/Alt held.

| Key | Action | Key | Action |
|---|---|---|---|
| `/` | search lessons | `p` | paper builder |
| `j` / `k` | next / previous topic | `l` | past papers |
| `u` | mark lesson in view understood | `r` | review due questions |
| `d` | progress dashboard | `f` | formulas |
| `s` | sketch pad | `t` | light/dark |
| `h` | choose subjects | `?` | shortcut list |
| `Esc` | close panel/menu | `Ctrl/Cmd+Z` | undo ink (with Shift: redo on the sketch pad) |
