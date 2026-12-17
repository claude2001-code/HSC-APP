/* Lazy loader for generated questions (tools/gen). Loaded after js/core.js and the module files, before js/app.js.
 * Registers each generated question in HSC.byId as "G:<family>:<n>" so the paper builder, weak spots and SRS see it
 * like a built-in quick check. Never in the service-worker shell; any failure (offline, not generated) is silent. */
(function () {
  var HSC = window.HSC; if (!HSC) return;
  var idx = null, loaded = {}, figP = null;
  function getJson(u) { return fetch(u).then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); }); }
  function figures() {
    if (window.HSCGenFigures) return Promise.resolve(window.HSCGenFigures);
    return figP || (figP = new Promise(function (res, rej) { var s = document.createElement('script'); s.src = 'tools/gen/figures.js'; s.onload = function () { res(window.HSCGenFigures); }; s.onerror = rej; document.head.appendChild(s); }));
  }
  function find(dp) { var hit = null; HSC.modules.some(function (m) { return (m.topics || []).some(function (t) { return (t.points || []).some(function (p) { if (p.id === dp) { hit = { m: m, t: t, p: p }; return true; } }); }); }); return hit; }
  function register(q, F) {
    var at = find(q._dotPoint); if (!at || HSC.byId[q.id]) return;
    var fig = F.render(q.figure), c = q.check;
    HSC.byId[q.id] = { id: q.id, title: 'Practice: ' + at.p.title, _gen: true, _family: q._family, _dotPoint: q._dotPoint, _mod: at.m, _topic: at.t, params: q.params, answer: q.answer,
      check: { q: c.q + '<div class="genfig" style="max-width:380px;margin:8px 0">' + fig + '</div>', marks: c.marks, steps: c.steps, solution: c.solution, criteria: c.criteria, visual: { html: fig, init: function () { /* static figure */ } } } };
  }
  HSC.loadGenQuestions = function (subject) {
    HSC.genStatus = { state: 'loading', error: '' };
    return (idx || (idx = getJson('data/gen/index.json').catch(function (e) { idx = null; throw e; }))).then(function (list) {
      var files = {}; list.forEach(function (e) { if (e.subject === subject && e.file) files[e.file] = 1; });
      return Promise.all(Object.keys(files).filter(function (f) { return !loaded[f]; }).map(function (f) {
        return Promise.all([getJson('data/gen/' + f), figures()]).then(function (r) { loaded[f] = 1; r[0].questions.forEach(function (q) { try { register(q, r[1]); } catch (e) {} }); });
      }));
    }).then(function () { HSC.genStatus = { state: 'ready', error: '' }; window.dispatchEvent(new Event('hsc-gen-loaded')); }, function (e) { /* offline or not generated: stay silent at startup, the builder reports it */ HSC.genStatus = { state: 'failed', error: String(e && e.message || e) }; });
  };
  (window.HSC_SUBJECTS || []).forEach(function (s) { HSC.loadGenQuestions(s); });
})();
