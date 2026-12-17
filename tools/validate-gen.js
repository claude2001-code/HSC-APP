#!/usr/bin/env node
/* Re-validates every data/gen/*.json: node tools/validate-gen.js (exit 1 on any problem). Built-ins only.
 * Besides the schema it checks (a) the dot point really belongs to the claimed subject, module AND topic, (b) ids carry the file's seed,
 * (c) every answer against an INDEPENDENT recomputation from the params (formulas below are deliberately not imported from the families). */
'use strict';
const fs = require('fs'), path = require('path');
const S = require('./gen/schema.js'), F = require('./gen/figures.js'), P = require('./predeploy.js');
const dir = path.join(P.ROOT, 'data', 'gen'), errs = [];
if (!fs.existsSync(dir)) { console.log('validate-gen: no data/gen, nothing to check'); process.exit(0); }
const pts = {}; /* point id -> {subject, module title, topic title} */
P.SUBJECTS.forEach(s => { const ctx = P.sandbox(); P.runIn(ctx, 'js/core.js', P.rd('js/core.js'));
  (P.ex('js/mods/' + s) ? fs.readdirSync(path.join(P.ROOT, 'js/mods', s)) : []).forEach(f => P.runIn(ctx, 'js/mods/' + s + '/' + f, P.rd('js/mods/' + s + '/' + f)));
  ctx.HSC.modules.forEach(m => m.topics.forEach(t => t.points.forEach(p => pts[p.id] = { subject: s, module: m.title, topic: t.title }))); });
const close = (a, b) => Math.abs(a - b) <= 0.0051 * Math.abs(b);
const CHECK = {
  faraday_coil(q) { const p = q.params, mV = p.turns * p.areaCm2 * 1e-4 * p.dBdt * 1000; if (!close(q.answer.value, mV)) throw new Error('emf ' + q.answer.value + ' mV, expected ' + mV);
    if (q.answer.unit !== 'mV') throw new Error('unit'); const dB = p.dBdt * p.dtMs; if (q.check.q.indexOf(p.turns + ' turns') < 0 || q.check.q.indexOf(p.areaCm2 + ' cm²') < 0 || q.check.q.indexOf(+dB.toFixed(3) + ' mT in ' + p.dtMs + ' ms') < 0) throw new Error('stem does not state the params'); },
  magnetic_force_wire(q) { const p = q.params, f = p.fieldT * p.currentA * p.lengthM * Math.sin(p.angleDeg * Math.PI / 180); if (!close(q.answer.value, f)) throw new Error('force ' + q.answer.value + ', expected ' + f);
    if (q.answer.unit !== 'N') throw new Error('unit'); const st = q.check.q; if (st.indexOf(p.lengthM + ' m') < 0 || st.indexOf(p.currentA + ' A') < 0 || st.indexOf(p.fieldT + ' T') < 0) throw new Error('stem does not state the params');
    if (p.angleDeg === 90 ? /angle of/.test(st) || /lower left/.test(st) : st.indexOf(p.angleDeg + '° with the field') < 0) throw new Error('stem angle/direction wording inconsistent with angleDeg');
    if (p.angleDeg === 90 && q.answer.text.indexOf(p.direction === 'forward' ? 'into the page' : 'out of the page') < 0) throw new Error('direction answer'); }
};
const seen = {}; let count = 0;
fs.readdirSync(dir).filter(f => f.endsWith('.json') && f !== 'index.json').forEach(f => {
  let j; try { j = JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8')); } catch (e) { return errs.push(f + ': invalid JSON'); }
  if (j.format !== 'hsc-gen-v1' || !Array.isArray(j.questions) || typeof j.seed !== 'number') return errs.push(f + ': bad format or missing seed');
  j.questions.forEach(q => {
    count++;
    try {
      S.validateQuestion(q);
      if (S.FIGURE_TYPES.indexOf(q.figure.type) < 0 || !F[q.figure.type]) throw new Error('unknown figure type ' + q.figure.type);
      if (F.render(q.figure).indexOf('<svg') !== 0) throw new Error('renderer output is not svg');
      const d = pts[q._dotPoint]; if (!d) throw new Error('dotPoint ' + q._dotPoint + ' not found');
      if (d.subject !== q._subject) throw new Error('dotPoint is a ' + d.subject + ' point, not ' + q._subject);
      if (d.module !== q._module) throw new Error('dotPoint belongs to module "' + d.module + '", not "' + q._module + '"');
      if (d.topic.replace(/&amp;/g, '&') !== q._topic) throw new Error('dotPoint belongs to topic "' + d.topic + '", not "' + q._topic + '"');
      if (q.id.indexOf('G:s' + j.seed + ':' + q._family + ':') !== 0) throw new Error('id must start with G:s' + j.seed + ':' + q._family + ':');
      if (!CHECK[q._family]) throw new Error('no independent arithmetic check for family ' + q._family + ' (add one in tools/validate-gen.js)');
      CHECK[q._family](q);
      const k = S.dedupeKey(q); if (seen[k]) throw new Error('duplicate ' + k); if (seen[q.id]) throw new Error('duplicate id'); seen[k] = seen[q.id] = 1;
    } catch (e) { errs.push(f + ' ' + q.id + ': ' + e.message); }
  });
});
const ip = path.join(dir, 'index.json');
if (fs.existsSync(ip)) { try { const ix = JSON.parse(fs.readFileSync(ip, 'utf8')); if (ix.length !== count) errs.push('index.json has ' + ix.length + ' entries, files have ' + count); ix.forEach(e => { if (!seen[e.id]) errs.push('index.json lists unknown id ' + e.id); }); } catch (e) { errs.push('index.json invalid'); } }
if (errs.length) { console.error('validate-gen: ' + errs.length + ' problem(s):\n - ' + errs.slice(0, 20).join('\n - ')); process.exit(1); }
console.log('validate-gen: OK (' + count + ' generated questions)');
