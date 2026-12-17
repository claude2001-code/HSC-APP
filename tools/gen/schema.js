/* Generator contract + validation. Plain Node/browser-safe CommonJS, no dependencies. See docs/CONTENT_AUTHORING.md §13. */
'use strict';
var FIGURE_TYPES = ['coil_in_field', 'wire_in_field', 'trapezium_rule'];
var DOT_RE = /^[a-z]\d+[a-z]?-t\d+-\d+$/;

/* mulberry32: same seed -> same sequence, on every JS engine */
function rng(seed) {
  var a = seed >>> 0;
  function next() { a = (a + 0x6D2B79F5) >>> 0; var t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }
  next.int = function (lo, hi) { return lo + Math.floor(next() * (hi - lo + 1)); };            /* inclusive */
  next.step = function (lo, hi, step) { return +(lo + step * Math.floor(next() * (Math.round((hi - lo) / step) + 1))).toFixed(6); }; /* lo, lo+step, … hi */
  next.pick = function (arr) { return arr[Math.floor(next() * arr.length)]; };
  return next;
}
/* stable string -> uint32, used to give each family its own stream from one seed */
function hash(s) { var h = 2166136261; for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }

function makeQuestion(o) {
  return {
    id: o.id, params: o.params, answer: o.answer, figure: o.figure,
    check: { q: o.stem, marks: o.marks, steps: o.steps, solution: o.solution, criteria: o.criteria, visual: undefined },
    _gen: true, _family: o.family, _subject: o.subject, _module: o.module, _topic: o.topic, _dotPoint: o.dotPoint
  };
}
function dedupeKey(q) { return (q._family || q.family) + ':' + JSON.stringify(q.params); }

function validateQuestion(q) {
  var w = 'question ' + (q && q.id) + ': ';
  function bad(m) { throw new Error(w + m); }
  if (!q || typeof q !== 'object') throw new Error('question is not an object');
  var c = q.check || bad('missing check');
  if (typeof c.q !== 'string' || !c.q.trim()) bad('missing or empty stem');
  if (typeof c.marks !== 'number' || !(c.marks > 0)) bad('marks must be a positive number');
  if (!Array.isArray(c.criteria) || !c.criteria.length || c.criteria.some(function (r) { return !Array.isArray(r) || typeof r[0] !== 'string' || typeof r[1] !== 'number'; })) bad('criteria must be [[text, marks], …]');
  var sum = c.criteria.reduce(function (a, r) { return a + r[1]; }, 0);
  if (sum !== c.marks) bad('marks (' + c.marks + ') != sum of criteria (' + sum + ')');
  if (!Array.isArray(c.steps) || !c.steps.length) bad('steps missing');
  if (q.answer == null || q.answer === '') bad('answer missing');
  if (!q.params || typeof q.params !== 'object') bad('params missing');
  if (!q.figure || typeof q.figure !== 'object' || typeof q.figure.type !== 'string') bad('figure missing or invalid');
  if (FIGURE_TYPES.indexOf(q.figure.type) < 0) bad('unknown figure type ' + q.figure.type);
  if (!q.figure.spec || typeof q.figure.spec !== 'object') bad('figure.spec missing');
  if (q._gen !== true || !q._family || !q._subject || !q._module || !q._topic) bad('missing generator metadata');
  var dp = q._dotPoint;
  if (typeof dp !== 'string' || !DOT_RE.test(dp)) bad('dotPoint "' + dp + '" is not a dot point id');
  var reg = typeof window !== 'undefined' && window.HSC && window.HSC.byId;
  if (reg && Object.keys(reg).length && !reg[dp]) bad('dotPoint "' + dp + '" not found in HSC.byId');
  return true;
}
module.exports = { FIGURE_TYPES: FIGURE_TYPES, rng: rng, hash: hash, makeQuestion: makeQuestion, validateQuestion: validateQuestion, dedupeKey: dedupeKey };
