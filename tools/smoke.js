#!/usr/bin/env node
/* Browser smoke test (CI): boots the site in headless Chromium and checks the core flows.
 * Needs Playwright (`npm i --no-save playwright` in CI only; the site itself has no dependencies). */
'use strict';
const http = require('http'), fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const ROOT = path.resolve(__dirname, '..'), TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.jpg': 'image/jpeg' };
const srv = http.createServer((q, r) => { let p = decodeURIComponent(q.url.split('?')[0]); if (p.endsWith('/')) p += 'index.html'; const f = path.join(ROOT, p); if (!f.startsWith(ROOT) || !fs.existsSync(f)) { r.statusCode = 404; return r.end(); } r.setHeader('Content-Type', TYPES[path.extname(f)] || 'application/octet-stream'); r.end(fs.readFileSync(f)); });
(async () => {
  await new Promise(r => srv.listen(0, r)); const url = 'http://localhost:' + srv.address().port + '/';
  const b = await chromium.launch(), pg = await b.newPage(), errs = [];
  pg.on('pageerror', e => errs.push(e.message));
  await pg.addInitScript(() => localStorage.setItem('hsc-subjects', '["software","physics"]'));
  await pg.goto(url); await pg.waitForSelector('#app:not([hidden])', { timeout: 30000 });
  const fail = m => { console.error('FAIL: ' + m); process.exitCode = 1; };
  if (await pg.evaluate(() => HSC_MISSING.length)) fail('soft files missing');
  // Software paper builder must never produce an empty paper
  await pg.click('#bTools'); await pg.click('#bPaper'); await pg.click('summary:text-is("Software Engineering")');
  await pg.click('button:has-text("Generate paper")'); await pg.waitForSelector('.paper');
  if (!(await pg.$$eval('.paper details.sol', e => e.length))) fail('software paper is empty');
  // generated questions: registered in the shared registry, offered by the builder with nothing ticked, rendered with a figure and a solution
  await pg.waitForFunction(() => Object.keys(HSCX.byId).some(k => k.indexOf('G:') === 0), null, { timeout: 15000 }).catch(() => fail('generated questions were not registered in HSCX.byId'));
  await pg.click('#bTools'); await pg.click('#bPaper'); await pg.selectOption('#view select', 'gen'); await pg.click('button:has-text("Generate paper")');
  await pg.waitForSelector('#view .paper .q', { timeout: 10000 }).catch(() => fail('generated paper did not render'));
  if (!(await pg.$$eval('#view .paper .genfig svg', e => e.length))) fail('generated question has no figure');
  await pg.click('#view .paper details.sol > summary');
  if (!/Answer/.test(await pg.$eval('#view .paper details.sol', e => e.textContent))) fail('generated solution not shown');
  // sidebar progress rings render for every module header
  const rings = await pg.$$eval('#nav .mod > .mh svg.ring', e => e.length), mods = await pg.$$eval('#nav .mod', e => e.length);
  if (!mods || rings < mods) fail('sidebar module rings missing (' + rings + '/' + mods + ')');
  // opening a dot point renders a detail section when a detail entry exists
  const did = await pg.evaluate(() => { const k = Object.keys(HSC.detail).filter(x => HSC.byId[x] && HSC.detail[x].more)[0]; if (k) location.hash = '#' + k; return k; });
  await pg.waitForTimeout(500);
  if (!did) fail('no detail entries loaded'); else if (!(await pg.$$eval('#dp-' + did + ' .more', e => e.length))) fail('detail "In depth" section not rendered for ' + did);
  // u twice keeps the lesson marked
  await pg.evaluate(() => { location.hash = '#' + Object.keys(HSC.byId).filter(k => k.indexOf('L:') !== 0)[0]; }); await pg.waitForTimeout(400);
  await pg.keyboard.press('u'); await pg.keyboard.press('u');
  if (!/Understood/.test(await pg.$eval('.mkbtn', e => e.textContent))) fail('u shortcut toggled off');
  // hostile import must not execute
  const evil = { format: 'hsc-local-papers-v1', papers: [{ id: 'x', title: '<img src=x onerror=window.PWNED=1>', subject: 'physics', year: 2030, questions: [{ id: '1', number: '1', marks: 2, type: 'extended', module: 'm', topic: 't', question: '<img src=x onerror=window.PWNED=2><b onclick="window.PWNED=3">hi</b>' }] }] };
  await pg.click('#bTools'); await pg.click('#bLocal'); await pg.setInputFiles('input[type=file]', { name: 'e.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify(evil)) }); await pg.waitForTimeout(400);
  await pg.evaluate(() => HSCX.showPaper([HSCX.byId['L:x:1']], 'x')); await pg.waitForTimeout(300);
  if (await pg.evaluate(() => window.PWNED)) fail('imported HTML executed');
  if (errs.length) fail('page errors: ' + errs.join('; '));
  await b.close(); srv.close(); if (!process.exitCode) console.log('smoke: OK');
})().catch(e => { console.error(e); process.exit(1); });
