#!/usr/bin/env node
/* node tools/gen/run.js --seed 12345 --n 40 [--out data/gen] [--generatedAt ISO]  → data/gen/<subject>-<module>.json + index.json */
'use strict';
var fs = require('fs'), path = require('path'), S = require('./schema.js');
var argv = process.argv.slice(2);
function arg(k, d) { var i = argv.indexOf('--' + k); return i > -1 ? argv[i + 1] : d; }
var seed = parseInt(arg('seed', '12345'), 10), n = parseInt(arg('n', '40'), 10), out = path.resolve(__dirname, '..', '..', arg('out', 'data/gen'));
var at = arg('generatedAt', null); /* omitted by default so the output is byte-for-byte reproducible */
var tag = 's' + seed;
var fams = require('./families/physics-p6.js'), files = {}, index = [], seen = {}, fails = 0;
fams.forEach(function (f) {
  var qs = f.generate(S.rng((seed ^ S.hash(f.id)) >>> 0), n, tag), kept = 0;
  qs.forEach(function (q) {
    try { S.validateQuestion(q); } catch (e) { console.error('FAIL ' + e.message); fails++; return; }
    var k = S.dedupeKey(q); if (seen[k]) return; seen[k] = 1; kept++;
    var file = f.subject + '-' + f.moduleId + '.json';
    (files[file] = files[file] || []).push(q);
    index.push({ id: q.id, subject: f.subject, module: f.module, topic: f.topic, dotPoint: f.dotPoint, family: f.id, marks: q.check.marks, hasFigure: !!q.figure, file: file });
  });
  if (kept < n) { console.error('FAIL ' + f.id + ' produced only ' + kept + ' unique questions (need ' + n + ')'); fails++; }
});
if (fails) { console.error(fails + ' problem(s); nothing written'); process.exit(1); }
fs.mkdirSync(out, { recursive: true });
Object.keys(files).forEach(function (file) { fs.writeFileSync(path.join(out, file), JSON.stringify(Object.assign({ format: 'hsc-gen-v1', seed: seed }, at ? { generatedAt: at } : {}, { questions: files[file] })) + '\n'); });
fs.writeFileSync(path.join(out, 'index.json'), JSON.stringify(index) + '\n');
console.log('wrote ' + index.length + ' questions in ' + Object.keys(files).length + ' file(s) to ' + path.relative(process.cwd(), out));
