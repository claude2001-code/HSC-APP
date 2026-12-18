#!/usr/bin/env node
/*
 * Predeploy generator. The ONLY thing that writes version stamps and file lists.
 *
 *   node tools/predeploy.js           rewrite generated files in place
 *   node tools/predeploy.js --check   exit 1 if any generated file is stale (used by CI)
 *
 * Generates, from the real file tree:
 *   js/manifest.js     HSC_MANIFEST {mods, detail, info}      (data/manifest.json is gone; this is the only manifest)
 *   data/meta-*.js, data/files.json   image URLs get ?h=<content hash> so a changed image gets a new URL
 *   index.html         VER (inline constant and the two ?v= on manifest.js / swirl.js)
 *   sw.js              BUILD and SHELL between the GEN:START and GEN:END marker comments
 * VER = hash of every shell file, so it changes exactly when something the browser caches changes.
 * No dependencies; plain Node 18+.
 */
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm'), crypto = require('crypto');
const ROOT = path.resolve(__dirname, '..');
const SUBJECTS = ['physics', 'chemistry', 'engineering', 'software'];
const SUBJ_PREFIX = { physics: 'p', chemistry: 'c', engineering: 'e', software: 's' };
const rd = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
const ex = f => fs.existsSync(path.join(ROOT, f));
const md5 = b => crypto.createHash('md5').update(b).digest('hex');
function walk(dir, ext, out = []) {
  for (const n of fs.readdirSync(path.join(ROOT, dir)).sort()) {
    const rel = dir + '/' + n, st = fs.statSync(path.join(ROOT, rel));
    if (st.isDirectory()) walk(rel, ext, out); else if (n.endsWith(ext)) out.push(rel);
  }
  return out;
}
function sandbox() {
  const ctx = { console }; ctx.window = ctx;
  ctx.document = { createElementNS() { return {}; }, createElement() { return { style: {}, setAttribute() {}, appendChild() {} }; }, getElementById() { return null; }, head: { appendChild() {} }, body: { appendChild() {} } };
  return vm.createContext(ctx);
}
function runIn(ctx, file, src) { vm.runInContext(src, ctx, { filename: file }); }

/* ---- 1. image hashing: data/img/... URLs inside meta-*.js and files.json ---- */
const IMG_RE = /data\/img\/[\w\-./]+?\.jpg(\?h=[0-9a-f]+)?/g;
function stampImages(src) {
  return src.replace(IMG_RE, (m) => {
    const p = m.split('?')[0];
    if (!ex(p)) return m; /* missing file: leave as is, validate.js reports it */
    return p + '?h=' + md5(fs.readFileSync(path.join(ROOT, p))).slice(0, 8);
  });
}

/* ---- 2. manifest from the tree ---- */
function buildManifest(metaSrc) {
  const mods = {}, detail = {}, info = {};
  const core = rd('js/core.js');
  for (const s of SUBJECTS) {
    const dir = 'js/mods/' + s;
    const ids = ex(dir) ? fs.readdirSync(path.join(ROOT, dir)).filter(n => n.endsWith('.js')).map(n => n.slice(0, -3)).sort((a, b) => a.localeCompare(b, 'en', { numeric: true })) : [];
    mods[s] = ids;
    const ctx = sandbox(); runIn(ctx, 'js/core.js', core);
    ids.forEach(id => {
      runIn(ctx, dir + '/' + id + '.js', rd(dir + '/' + id + '.js'));
      detail[id] = ['part1', 'part2'].filter(p => ex('js/detail/' + id + '-' + p + '.js'));
    });
    let dots = 0; ctx.HSC.modules.forEach(m => m.topics.forEach(t => dots += (t.points || []).length));
    const mc = sandbox(); mc.HSC_PRELOAD = undefined;
    runIn(mc, 'data/meta-' + s + '.js', metaSrc[s]);
    const papers = (mc.HSC_PRELOAD && mc.HSC_PRELOAD.papers) || [];
    info[s] = { dots, papers: papers.length, questions: papers.reduce((a, p) => a + p.questions.length, 0) };
  }
  return 'window.HSC_MANIFEST=' + JSON.stringify({ mods, detail, info }) + ';\n';
}

/* ---- 3. everything, in memory ---- */
function compute() {
  const files = {}; /* path -> new content */
  const meta = {};
  for (const s of SUBJECTS) { meta[s] = stampImages(rd('data/meta-' + s + '.js')); files['data/meta-' + s + '.js'] = meta[s]; }
  files['data/files.json'] = stampImages(rd('data/files.json'));
  files['js/manifest.js'] = buildManifest(meta);
  /* shell = everything the page needs to boot offline */
  const jsFiles = ['js/manifest.js', 'js/swirl.js', 'js/core.js', 'js/experiments.js', 'js/app.js', 'js/extras.js', 'js/features.js', 'js/tools.js']
    .concat(walk('js/mods', '.js'), walk('js/detail', '.js'), walk('data', '.js'));
  const unique = [...new Set(jsFiles)].sort();
  const cssFiles = walk('css', '.css');
  const plain = ['index.html'].concat(cssFiles, ['data/files.json', 'data/qtext.json']);
  const content = f => files[f] != null ? files[f] : rd(f);
  const indexNorm = rd('index.html').replace(/(manifest\.js\?v=|swirl\.js\?v=|VER=')[0-9a-f]{12}/g, '$1000000000000');
  const h = crypto.createHash('sha1');
  h.update(indexNorm);
  unique.concat(cssFiles, ['data/files.json', 'data/qtext.json']).sort().forEach(f => { h.update(f); h.update(f === 'data/qtext.json' ? fs.readFileSync(path.join(ROOT, f)) : content(f)); });
  const VER = h.digest('hex').slice(0, 12);
  files['index.html'] = rd('index.html').replace(/(manifest\.js\?v=|swirl\.js\?v=|VER=')[0-9a-f]{12}/g, '$1' + VER);
  const shell = ['./'].concat(plain, unique.map(f => f + '?v=' + VER));
  const gen = '/*GEN:START*/\nvar BUILD=' + JSON.stringify(VER) + ',SHELL=' + JSON.stringify(shell, null, 0).replace(/","/g, '",\n"') + ';\n/*GEN:END*/';
  const sw = rd('sw.js');
  if (!/\/\*GEN:START\*\/[\s\S]*\/\*GEN:END\*\//.test(sw)) throw new Error('sw.js is missing its GEN markers');
  files['sw.js'] = sw.replace(/\/\*GEN:START\*\/[\s\S]*\/\*GEN:END\*\//, () => gen);
  return { files, VER, shell };
}

function main() {
  const check = process.argv.includes('--check');
  const { files, VER } = compute();
  const stale = Object.keys(files).filter(f => rd(f) !== files[f]);
  if (check) {
    if (stale.length) { console.error('Generated files are stale (run: node tools/predeploy.js):\n  ' + stale.join('\n  ')); process.exit(1); }
    console.log('generated files up to date, VER=' + VER); return;
  }
  stale.forEach(f => fs.writeFileSync(path.join(ROOT, f), files[f]));
  console.log('VER=' + VER + '; rewrote ' + (stale.length ? stale.join(', ') : 'nothing (already current)'));
}
module.exports = { ROOT, SUBJECTS, rd, ex, walk, sandbox, runIn, compute };
if (require.main === module) main();
