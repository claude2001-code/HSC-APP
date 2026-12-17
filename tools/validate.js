#!/usr/bin/env node
/* Validation for CI and before deploy: node tools/validate.js   (exit 1 on any problem). No dependencies. */
'use strict';
const fs = require('fs'), path = require('path'), cp = require('child_process');
const P = require('./predeploy.js');
const { ROOT, rd, ex, walk, sandbox, runIn } = P;
const errs = [], warn = [];
const bad = m => errs.push(m);

/* 1. syntax of every JS file */
const jsAll = ['sw.js'].concat(walk('js', '.js'), walk('data', '.js'), walk('tools', '.js'));
jsAll.forEach(f => { const r = cp.spawnSync(process.execPath, ['--check', path.join(ROOT, f)], { encoding: 'utf8' }); if (r.status) bad('syntax: ' + f + '\n' + r.stderr.split('\n').slice(0, 4).join('\n')); });
['data/files.json', 'data/qtext.json', 'vercel.json'].forEach(f => { try { JSON.parse(rd(f)); } catch (e) { bad('invalid JSON: ' + f + ' ' + e.message); } });

/* 2. manifest */
const mctx = sandbox(); runIn(mctx, 'js/manifest.js', rd('js/manifest.js'));
const M = mctx.HSC_MANIFEST;
if (!M || !M.mods) bad('js/manifest.js does not define HSC_MANIFEST.mods');
else {
  if (ex('data/manifest.json')) bad('data/manifest.json must not exist (js/manifest.js is the only manifest)');
  P.SUBJECTS.forEach(s => {
    if (!M.mods[s]) return bad('manifest has no mods for ' + s);
    const ctx = sandbox(); runIn(ctx, 'js/core.js', rd('js/core.js'));
    M.mods[s].forEach(id => {
      const f = 'js/mods/' + s + '/' + id + '.js';
      if (!ex(f)) return bad('manifest mod missing: ' + f);
      const before = ctx.HSC.modules.length;
      try { runIn(ctx, f, rd(f)); } catch (e) { return bad('module does not load: ' + f + ' ' + e.message); }
      const m = ctx.HSC.modules.filter(x => x.id === id)[0];
      if (!m) bad(f + ' did not register a module with id "' + id + '"'); else if (m.subject !== s) bad(f + ' registers subject "' + m.subject + '", expected "' + s + '"');
      (M.detail[id] || []).forEach(p => { if (!ex('js/detail/' + id + '-' + p + '.js')) bad('manifest detail missing: ' + id + '-' + p); });
      ['part1', 'part2'].forEach(p => { if (ex('js/detail/' + id + '-' + p + '.js') && (M.detail[id] || []).indexOf(p) < 0) bad('detail file not in manifest: ' + id + '-' + p); });
      ex('js/detail/' + id + '-part2.js') || (M.detail[id] || []).indexOf('part2') > -1 || warn.push('no part2 detail for ' + id + ' (intentional if the module is small)');
    });
  });
  walk('js/detail', '.js').forEach(f => { const id = path.basename(f).split('-')[0]; if (!Object.keys(M.mods).some(s => M.mods[s].indexOf(id) > -1)) bad('detail file for unknown module: ' + f); });
}

/* 2b. content schemas (see docs/CONTENT_AUTHORING.md) */
{
  const all = {}, ids = {}, dkeys = {}; let idOdd = 0;
  P.SUBJECTS.forEach(s => {
    const ctx = sandbox(); runIn(ctx, 'js/core.js', rd('js/core.js'));
    (M.mods[s] || []).forEach(id => { try { runIn(ctx, 'js/mods/' + s + '/' + id + '.js', rd('js/mods/' + s + '/' + id + '.js')); } catch (e) {} });
    ctx.HSC.modules.forEach(m => {
      const w = 'module ' + m.id + ': ';
      if (typeof m.title !== 'string' || typeof m.order !== 'number') bad(w + 'needs string title and numeric order');
      if (!Array.isArray(m.topics) || !m.topics.length) bad(w + 'no topics');
      (m.topics || []).forEach(t => {
        const tw = 'topic ' + t.id + ': ';
        if (!t.id || typeof t.title !== 'string' || !Array.isArray(t.points) || !t.points.length) bad(tw + 'needs id, title, points[]');
        if (ids[t.id]) bad('duplicate topic id ' + t.id); ids[t.id] = 1;
        (t.points || []).forEach(p => {
          const pw = 'point ' + p.id + ': ';
          if (typeof p.id !== 'string' || !p.id) bad(pw + 'needs a string id'); else if (p.id.indexOf(t.id + '-') !== 0) idOdd++;
          if (ids[p.id]) bad('duplicate point id ' + p.id); ids[p.id] = 1; all[p.id] = 1;
          ['title', 'syllabus', 'intuition'].forEach(k => { if (typeof p[k] !== 'string' || !p[k]) bad(pw + 'missing string ' + k); });
          ['formula', 'trap'].forEach(k => { if (p[k] != null && typeof p[k] !== 'string') bad(pw + k + ' must be an HTML string'); });
          if (p.visual != null && !(typeof p.visual === 'function' || (typeof p.visual === 'object' && (typeof p.visual.init === 'function' || typeof p.visual.html === 'string')))) bad(pw + 'visual must be a function(root,H) or {init(root,H), html?}');
          const c = p.check;
          if (!c) warn.push(pw + 'no check');
          else {
            if (typeof c.q !== 'string' || typeof c.marks !== 'number') bad(pw + 'check needs string q and numeric marks');
            if (c.steps != null && !Array.isArray(c.steps)) bad(pw + 'check.steps must be an array of HTML strings');
            if (c.criteria != null) { if (!Array.isArray(c.criteria) || c.criteria.some(r => !Array.isArray(r) || typeof r[0] !== 'string' || typeof r[1] !== 'number')) bad(pw + 'check.criteria must be [[text, marks], …]'); else if (c.criteria.reduce((a, r) => a + r[1], 0) !== c.marks) warn.push(pw + 'criteria marks do not sum to check.marks');}
          }
        });
      });
    });
    walk('js/detail', '.js').filter(f => (M.mods[s] || []).indexOf(path.basename(f).split('-')[0]) > -1).forEach(f => {
      const c = sandbox(); try { runIn(c, f, rd(f)); } catch (e) { return bad('detail file does not load: ' + f + ' ' + e.message); }
      const D = (c.HSC && c.HSC.detail) || {};
      Object.keys(D).forEach(k => { dkeys[k] = 1; const d = D[k];
        ['more', 'exam'].forEach(x => { if (d[x] != null && typeof d[x] !== 'string') bad('detail ' + k + '.' + x + ' must be a string'); });
        if (d.terms != null && (!Array.isArray(d.terms) || d.terms.some(t => !Array.isArray(t) || t.length !== 2))) bad('detail ' + k + '.terms must be [[term, definition], …]');
        if (d.steps != null && !Array.isArray(d.steps)) bad('detail ' + k + '.steps must be an array'); });
    });
  });
  if (idOdd) warn.push(idOdd + ' point ids do not start with their topic id (legacy in e2b and s2b; ids are keys for detail files and saved progress, never rename)');
  const missing = Object.keys(all).filter(k => !dkeys[k]);
  if (missing.length) bad(missing.length + ' dot points have no HSC.detail entry (In depth/Key terms/approach/exam would not render): ' + missing.slice(0, 8).join(', ') + (missing.length > 8 ? ', …' : ''));
  Object.keys(dkeys).forEach(k => { if (!all[k]) bad('detail entry "' + k + '" matches no dot point id'); });
}

/* 3. shell list, files.json, index.html references */
const sw = rd('sw.js'), shellM = /var BUILD="([0-9a-f]+)",SHELL=(\[[\s\S]*?\]);/.exec(sw);
if (!shellM) bad('sw.js GEN block not found'); else {
  const shell = JSON.parse(shellM[2]);
  shell.forEach(u => { const f = u.split('?')[0]; if (f !== './' && !ex(f)) bad('SHELL file missing: ' + u); });
  ['data/qtext.json', 'data/files.json', 'js/manifest.js?v=' + shellM[1], 'js/swirl.js?v=' + shellM[1]].forEach(u => { if (shell.indexOf(u) < 0) bad('SHELL lacks ' + u); });
  if (!/'hsc-shell-'\+BUILD/.test(sw)) bad('sw.js must derive its cache name from BUILD');
  if (/ignoreSearch/.test(sw.replace(/\/\*[\s\S]*?\*\//g, ''))) bad('sw.js must not use ignoreSearch');
}
const idx = rd('index.html');
(idx.match(/(?:src|href)="[^"#]+"/g) || []).forEach(a => { const u = a.slice(a.indexOf('"') + 1, -1).split('?')[0]; if (!/^(https?:|data:)/.test(u) && !ex(u)) bad('index.html references missing file: ' + u); });
const files = JSON.parse(rd('data/files.json'));
Object.keys(files).forEach(s => files[s].forEach(u => { if (!ex(u.split('?')[0])) bad('data/files.json entry missing: ' + u); }));

/* 4. preload papers: images exist and are listed in files.json, question text exists for printed papers */
const qt = JSON.parse(rd('data/qtext.json'));
/* Known gap: text search does not cover these papers yet (their PDFs have not been text-extracted). Remove from this list once qtext.json has them. */
const KNOWN_NO_QTEXT = ['2017-engineering', '2018-engineering'], noText = {};
const listed = {}; Object.keys(files).forEach(s => files[s].forEach(u => listed[u] = 1));
P.SUBJECTS.forEach(s => {
  const c = sandbox(); runIn(c, 'data/meta-' + s + '.js', rd('data/meta-' + s + '.js'));
  ((c.HSC_PRELOAD && c.HSC_PRELOAD.papers) || []).forEach(p => {
    if (p.subject !== s) bad('paper ' + p.id + ' in meta-' + s + '.js has subject ' + p.subject);
    const seen = {};
    p.questions.forEach(q => {
      if (seen[q.id]) bad('duplicate question id ' + p.id + ':' + q.id); seen[q.id] = 1;
      (q.images || []).concat(q.solutionImages || []).forEach(u => { if (!ex(u.split('?')[0])) bad('image missing: ' + u + ' (' + p.id + ' ' + q.id + ')'); else if (!listed[u]) bad('image not in data/files.json (or stale ?h=): ' + u); });
      if (!p.ref && !(qt[p.id] && qt[p.id][q.id])) { if (KNOWN_NO_QTEXT.indexOf(p.id) > -1) noText[p.id] = (noText[p.id] || 0) + 1; else bad('no data/qtext.json entry for ' + p.id + ' ' + q.id); }
    });
  });
});

Object.keys(noText).forEach(k => warn.push('past-paper text search does not cover ' + k + ' (' + noText[k] + ' questions; known gap)'));

/* 5. generated files current */
const g = cp.spawnSync(process.execPath, [path.join(__dirname, 'predeploy.js'), '--check'], { encoding: 'utf8' });
if (g.status) bad(g.stderr.trim());

/* 6. generated questions (data/gen) */
const gv = cp.spawnSync(process.execPath, [path.join(__dirname, 'validate-gen.js')], { encoding: 'utf8' });
if (gv.status) bad((gv.stderr || gv.stdout).trim());

warn.length && console.warn('warnings (' + warn.length + '):\n  ' + warn.slice(0, 15).join('\n  ') + (warn.length > 15 ? '\n  …' : ''));
if (errs.length) { console.error('\n' + errs.length + ' problem(s):\n' + errs.map(e => ' - ' + e).join('\n')); process.exit(1); }
console.log('validate: OK (' + jsAll.length + ' JS files, manifest, shell, images, generated files)');
