# Content authoring

All schemas below are checked by `node tools/validate.js` (section 2b and 4). "Required" means validate fails without it; "optional" means the UI simply omits that section. Strings that are HTML are rendered with `innerHTML` for **built-in content** (trusted, written in this repo). Only *imported* local papers are sanitised (see §9).

## 1. Module object (`js/mods/<subject>/<id>.js`)

```js
HSC.registerModule({
  subject: 'software',            // required: physics | chemistry | engineering | software
  id: 's1',                       // required, globally unique; also the file name
  title: 'Secure software architecture',   // required
  order: 1,                       // required number: sort order within the subject
  part: 1,                        // optional (default 1): see ARCHITECTURE §4
  topics: [ /* topic objects */ ]
});
```

## 2. Topic

```js
{ id: 's1a-t1',                   // required, unique
  title: 'Designing software',    // required
  iq: 'Why build security in from the start…?',   // optional inquiry question (HTML), shown under the title
  points: [ /* point objects, at least one */ ] }
```

## 3. Point (a dot point / lesson)

| Field | Required | Meaning |
|---|---|---|
| `id` | yes | unique string. Convention: `<topicId>-<n>` (e.g. `s1a-t1-1`). **Key for saved progress and detail files: never rename.** |
| `title` | yes | plain/HTML title |
| `syllabus` | yes | the NESA wording, shown in a collapsible box |
| `intuition` | yes | 2–3 sentence HTML mental model (`<p>…</p>`) |
| `visual` | optional | a function `(root, H)` **or** `{ init(root,H), html? }`. `html` is inserted first, then `init` runs. Lazy: runs when scrolled near. |
| `formula` | optional | HTML: `<div class="eq"><span class="e">…</span></div>`; variables are coloured with `<span class="v1">`…`v6` (CSS classes) to match diagram colours; fractions use `<span class="frac"><span>num</span><span>den</span></span>`. No MathJax. |
| `trap` | optional | HTML "marker trap" callout |
| `check` | optional (warned if absent) | see §4 |

Complete example (tiny, valid):

```js
{ id:'s1a-t1-9', title:'Example point',
  syllabus:'describe an example',
  intuition:'<p>One plain-English sentence that builds the mental model.</p>',
  visual:{ init:function(root,H){ var s=H.svg(root,720,200); H.svgEl(s,'circle',{cx:360,cy:100,r:40,fill:H.colors.accent}); } },
  formula:'<div class="eq"><span class="e"><span class="v1">v</span> = <span class="v2">d</span> / <span class="v3">t</span></span></div>',
  trap:'<p>Markers penalise stating X without linking it to the scenario.</p>',
  check:{ q:'Explain one benefit of Y.', marks:2,
          steps:['State the benefit.','Link it to the scenario.'],
          solution:'<p>Optional extra worked text.</p>',
          criteria:[['Identifies a benefit',1],['Explains it with reference to the scenario',1]] } }
```

## 4. Check (quick check)

| Field | Required | Shape |
|---|---|---|
| `q` | yes | HTML question |
| `marks` | yes | number (3–5 typical) |
| `steps` | optional | array of HTML strings (worked solution, numbered) |
| `solution` | optional | HTML shown after the steps |
| `criteria` | optional | `[[text, marks], …]`; marks **should sum to `marks`** (validate warns) |
| `visual` | optional | `{init(root,H)}` drawn inside the solution when opened |

## 5. Detail file (`js/detail/<moduleId>-part1.js`, `-part2.js`)

Long-form content keyed by point id, merged into `HSC.detail`. Which parts exist is recorded in the generated `HSC_MANIFEST.detail`, so add/remove a part file and run predeploy.

```js
window.HSC=window.HSC||{};HSC.detail=HSC.detail||{};
Object.assign(HSC.detail,{
 "s1a-t1-9":{
  more:"<p>Several paragraphs of HTML. Shown as 'In depth'.</p>",
  terms:[["Term","Definition."],["Other term","Definition."]],   // [[term, definition], …]
  steps:["Step one of how to approach this question type.","Step two."],   // optional array
  exam:"<p>What the exam usually asks, command words, mark allocation.</p>"
 }
});
```
Every key must equal an existing point id (validate errors otherwise). All four fields are optional.

## 6. Preload meta (`data/meta-<subject>.js`)

Each file pushes whole papers onto `HSC_PRELOAD`:

```js
(window.HSC_PRELOAD=window.HSC_PRELOAD||{format:"hsc-local-papers-v1",papers:[]}).papers.push.apply(window.HSC_PRELOAD.papers,[
 { "id":"2019-physics", "title":"2019 HSC Physics", "subject":"physics", "year":2019,
   "ref":false,                                 // true = reference only (marking guidelines, no question paper): excluded from the paper builder
   "questions":[
    { "id":"q1", "number":"1", "marks":1, "type":"mcq",            // type: mcq | short | extended
      "module":"Module 5: Advanced Mechanics", "topic":"Projectile Motion",
      "question":"Question 1 (see image)", "answer":"D", "solution":"Answer: D",
      "images":["data/img/2019-physics/q1-q.jpg?h=3f2fcf8b"] },
    { "id":"q21", "number":"21", "marks":2, "type":"short", "module":"…", "topic":"…",
      "question":"Question 21 (see image)",
      "images":["data/img/2019-physics/q21-q.jpg?h=eed3d15b"],
      "solutionImages":["data/img/2019-physics/q21-m.jpg?h=863e768e"] } ]}
]);
```
Rules: `paper.subject` must equal the file's subject; question ids unique within a paper; every image path must exist **and** be listed in `data/files.json`; the `?h=` suffix is generated (write plain `data/img/...jpg`, then run predeploy). The in-app id of a question is `L:<paper.id>:<question.id>`.

## 7. `data/files.json` and `data/qtext.json`

```json
// data/files.json: every image URL per subject (used by "Download for offline use" and SW cache pruning)
{ "physics": ["data/img/2019-physics/q1-q.jpg?h=3f2fcf8b", "…"], "chemistry": [], "engineering": [], "software": [] }

// data/qtext.json: printed question text for search; paperId → questionId → text
{ "2019-physics": { "q1": "1 A projectile is launched by a cannon as shown. Which arrow …" } }
```
`qtext` is required for every non-`ref` preload question except the papers listed in `KNOWN_NO_QTEXT` in `tools/validate.js` (2017/2018 engineering).

## 8. Local-paper import schema (user-imported JSON)

Imported via *Past papers → Import*. Same shape as preload papers, minus images paths rules, plus plain-text fields:

```json
{ "format":"hsc-local-papers-v1",
  "papers":[{ "id":"2025-physics", "title":"2025 HSC Physics", "subject":"physics", "year":2025,
    "questions":[{ "id":"2025-physics-q21a","number":"21(a)","marks":3,"type":"short",
      "module":"Module 6: Electromagnetism","topic":"Electromagnetic Induction","difficulty":"band 5",
      "question":"Text with <sub>/<sup> formulas.",
      "options":["A. …","B. …","C. …","D. …"],"answer":"B","solution":"Worked answer",
      "criteria":[["Criterion text",1],["Next criterion",2]] }]}]}
```
Required: `papers[].id` (string), `title` (string), `questions[]`; `questions[].id` (string), `question`. `type: mcq | short | extended` (the "Written" filter means "not mcq"). Re-importing a paper id replaces it. The exact prompt given to Claude is the `PROMPT` constant in `js/extras.js` and is shown in the Local papers screen.

## 9. Security rules for imported text

`rich()` in `js/extras.js` allowlists these tags and strips **all** attributes: `b i em strong u sub sup br p ul ol li span code pre small table thead tbody tr td th`. `script/style/iframe/object/embed/svg/math/template` are removed with their content; other tags are unwrapped. Images from imports must be `data/img/…` paths or `data:image/(png|jpeg|webp);base64,…`. Module/topic/title strings are HTML-escaped. **Never** pass imported data to `innerHTML` without `esc()`/`rich()`.

## 10. ID conventions

- Module: `<subjectLetter><number>`: `p5`–`p8`, `c5`–`c8`, `e1`–`e4`, `s1`–`s4`. Also the file name and detail prefix.
- Topic: `<module><half>-t<n>`: `p5a-t1`. (`a`/`b` = which half of the module file; just keep them unique.)
- Point: `<topicId>-<n>`: `p5a-t1-1`. 21 legacy ids in `e2b` and `s2b` deviate; they stay.
- Paper: `<year>-<subject>` (`2024-chemistry`); question: `q<N>` as printed. Image: `data/img/<paperId>/q<N>-q.jpg` (question) / `q<N>-m.jpg` (marking guideline).
- Pseudo-point id: `L:<paperId>:<questionId>`.

## 11. Worked walkthrough: add one dot point

Goal: add dot point 3 to topic `s1a-t1`.

1. Open `js/mods/software/s1.js`, find the topic `s1a-t1`, append a point object to its `points` (see §3). Use id `s1a-t1-3`. Never reuse or renumber ids.
2. (Optional) add detail: in `js/detail/s1-part1.js` add a `"s1a-t1-3": { more, terms, steps, exam }` entry to the `Object.assign` call.
3. Run `node tools/predeploy.js`. This updates `HSC_MANIFEST.info.software.dots`, the content-hash version `VER` in `index.html`, and `BUILD`/`SHELL` in `sw.js`, so existing users receive the change.
4. Run `node tools/validate.js`; fix anything reported.
5. Serve locally, choose Software Engineering, open `#s1a-t1-3`, test the visual, quick check, and the paper builder.
6. Commit all generated changes together with the content.

## 11b. Live experiments (optional)

`js/experiments.js` registers extra simulations by point id: `HSC.exp['p6a-t1-6'] = function(root, H){...}`. `app.js` runs it after the point's `visual`, inside the same "Explore it" box, so a point keeps its existing visual and gains a "Live experiment" block. Use `lab(root,H,title,note)` for the heading, `H.loop` for animation (stops off-screen), `H.slider/H.toggle/H.button` for controls and `H.readout` for the live numbers. Keep it local canvas only, offline, no decorative motion; point ids are keys, never rename.

## 12. What must be updated when content changes

| Change | Edit by hand | Regenerate (`predeploy`) |
|---|---|---|
| New/changed point, topic or detail | the mod and/or detail file | `VER`, `BUILD`, `SHELL`, `info.dots` |
| New detail part file | the file | `HSC_MANIFEST.detail`, `SHELL` |
| New module file | `js/mods/<subject>/<id>.js` | `HSC_MANIFEST.mods`, `info`, `SHELL` |
| New paper | `data/img/<paper>/…`, entry in `data/meta-<subject>.js`, `data/files.json`, `data/qtext.json` | `?h=` hashes, `info.papers/questions`, `VER`, `SHELL` |
| Replaced image (same name) | the file | new `?h=` in meta and files.json: users get the new image |
| New subject | `HSC.subjects` (core.js), `SUBJ` in index.html, `SUBJN`/`FS` formulas in extras.js, `NAMES` in features.js, `SUBJ_ORDER` in app.js, CSS colour var, `SUBJECTS` and `SUBJ_PREFIX` in tools/predeploy.js | everything |
