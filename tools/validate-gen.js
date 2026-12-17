#!/usr/bin/env node
/* Re-validates every data/gen/*.json: node tools/validate-gen.js (exit 1 on any problem). Built-ins only. */
'use strict';
const fs = require('fs'), path = require('path');
const S = require('./gen/schema.js'), F = require('./gen/figures.js'), P = require('./predeploy.js');
const dir = path.join(P.ROOT, 'data', 'gen'), errs = [];
if (!fs.existsSync(dir)) { console.log('validate-gen: no data/gen, nothing to check'); process.exit(0); }
/* real dot point ids, from the module files */
const ids = {}; P.SUBJECTS.forEach(s => { const ctx = P.sandbox(); P.runIn(ctx, 'js/core.js', P.rd('js/core.js'));
  (P.ex('js/mods/' + s) ? fs.readdirSync(path.join(P.ROOT, 'js/mods', s)) : []).forEach(f => P.runIn(ctx, 'js/mods/' + s + '/' + f, P.rd('js/mods/' + s + '/' + f)));
  ctx.HSC.modules.forEach(m => m.topics.forEach(t => t.points.forEach(p => ids[p.id] = s))); });
const seen = {}; let count = 0;
fs.readdirSync(dir).filter(f => f.endsWith('.json') && f !== 'index.json').forEach(f => {
  let j; try { j = JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8')); } catch (e) { return errs.push(f + ': invalid JSON'); }
  if (j.format !== 'hsc-gen-v1' || !Array.isArray(j.questions)) return errs.push(f + ': bad format');
  j.questions.forEach(q => {
    count++;
    try {
      S.validateQuestion(q);
      if (S.FIGURE_TYPES.indexOf(q.figure.type) < 0) throw new Error('unknown figure type');
      if (!F[q.figure.type]) throw new Error('no renderer for ' + q.figure.type);
      if (F.render(q.figure).indexOf('<svg') !== 0) throw new Error('renderer output is not svg');
      if (ids[q._dotPoint] !== q._subject) throw new Error('dotPoint ' + q._dotPoint + ' is not a ' + q._subject + ' dot point');
      if (q.check.criteria.reduce((a, r) => a + r[1], 0) !== q.check.marks) throw new Error('criteria do not sum to marks');
      const k = S.dedupeKey(q); if (seen[k]) throw new Error('duplicate ' + k); seen[k] = 1;
    } catch (e) { errs.push(f + ' ' + q.id + ': ' + e.message); }
  });
});
if (fs.existsSync(path.join(dir, 'index.json'))) { try { const ix = JSON.parse(fs.readFileSync(path.join(dir, 'index.json'), 'utf8')); if (ix.length !== count) errs.push('index.json has ' + ix.length + ' entries, files have ' + count); } catch (e) { errs.push('index.json invalid'); } }
if (errs.length) { console.error('validate-gen: ' + errs.length + ' problem(s):\n - ' + errs.slice(0, 20).join('\n - ')); process.exit(1); }
console.log('validate-gen: OK (' + count + ' generated questions)');
