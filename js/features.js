/* Progress, review schedule, shortcuts, theme, export/import, offline, links to past papers, mobile nav */
(function () {
  var X = window.HSCX, H = HSC.H;
  if (!X) return;
  var $ = function (id) { return document.getElementById(id); };
  var view = X.view, SUBS = window.HSC_SUBJECTS || [];
  var NAMES = { physics: 'Physics', chemistry: 'Chemistry', engineering: 'Engineering Studies', software: 'Software Engineering' };
  var DAY = 864e5;
  function esc(t) { return String(t == null ? '' : t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function jget(k, d) { try { var v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } }
  function crumb(t) { $('crumbs').innerHTML = '<b>' + t + '</b>'; }
  function el(tag, cls, parent, html) { var e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; if (parent) parent.appendChild(e); return e; }

  /* ---------- theme ---------- */
  function setTheme(t) { document.documentElement.dataset.theme = t; try { localStorage.setItem('hsc-theme', t); } catch (e) { } }
  function toggleTheme() { setTheme(document.documentElement.dataset.theme === 'light' ? 'dark' : 'light'); }

  /* ---------- tools panel (slides in from the right) ---------- */
  var top = $('top');
  var bTools = el('button', 'tbtn toolsbtn', null, 'Tools'); bTools.id = 'bTools'; bTools.setAttribute('aria-haspopup', 'true');
  top.insertBefore(bTools, top.querySelector('.pager'));
  var panel = el('aside', 'tpanel', document.body); panel.id = 'tpanel'; panel.setAttribute('aria-label', 'Tools');
  var ph = el('div', 'tp-h', panel, '<b>Tools</b>'); var pclose = el('button', 'tp-x', ph, 'Close'); 
  var pb = el('div', 'tp-b', panel);
  function group(t) { el('div', 'tp-g', pb, t); }
  function pitem(label, fn, key) { var b = el('button', 'pbtn', pb, '<span>' + label + '</span>' + (key ? '<kbd>' + key + '</kbd>' : '')); b.onclick = function (e) { e.stopPropagation(); fn(b.firstChild, b); }; return b; }
  function adopt(id, label, key) { var b = $(id); b.className = 'pbtn'; b.innerHTML = '<span>' + label + '</span>' + (key ? '<kbd>' + key + '</kbd>' : ''); pb.appendChild(b); var f = b.onclick; b.onclick = function (e) { closePanel(); if (f) f.call(b, e); }; return b; }
  var bDash;
  group('Study');
  bDash = $('brandRing'); /* the ring beside the title opens the progress page (no longer a Tools entry) */
  adopt('bLocal', 'Past papers', 'l'); adopt('bPaper', 'Build a practice paper', 'p'); adopt('bWeak', 'Review due questions', 'r');
  group('Reference');
  adopt('bForm', 'Formulas and unit traps', 'f'); adopt('bPad', 'Sketch pad', 's');
  group('Settings');
  var themeB = pitem('', function () { toggleTheme(); setThemeLabel(); }, 't');
  function setThemeLabel() { themeB.firstChild.textContent = document.documentElement.dataset.theme === 'light' ? 'Switch to dark mode' : 'Switch to light mode'; }
  setThemeLabel();
  pitem('Keyboard shortcuts', function () { closePanel(); shortcuts(); }, '?');
  pitem('Change subjects', function () { closePanel(); window.hscHome(); }, 'h');
  group('Your data');
  pitem('Download for offline use', function (lab) { offline(lab); });
  pitem('Export my progress', function () { exportProgress(); });
  pitem('Import progress file', function () { closePanel(); importProgress(); });
  pitem('Storage and data', function () { closePanel(); storageScreen(); });
  pitem('About and copyright', function () { closePanel(); aboutScreen(); });
  /* ---------- storage and data screen ---------- */
  var KEYINFO = { 'hsc-visual-lab-understood-v1': 'Understood ticks', 'hsc-grades': 'Self-marks', 'hsc-history': 'Self-mark history', 'hsc-srs': 'Review schedule', 'hsc-local-papers-v1': 'Imported papers', 'hsc-pad': 'Sketch pad', 'hsc-subjects': 'Chosen subjects', 'hsc-theme': 'Theme' };
  function fmt(n) { return n > 1e6 ? (n / 1e6).toFixed(2) + ' MB' : Math.max(1, Math.round(n / 1024)) + ' KB'; }
  function storageScreen() {
    X.closeAll(); view.innerHTML = ''; crumb('Storage and data');
    var w = el('div', 'sheet', view); el('h1', 'page', w, 'Storage and data');
    var u = HSC.store.usage();
    var p = el('p', 'note', w, 'This app keeps progress, ink and imported papers in your browser (localStorage, about 5 MB per site). Currently using <b>' + fmt(u.total) + '</b>.');
    if (navigator.storage && navigator.storage.estimate) navigator.storage.estimate().then(function (e) { if (e && e.quota) p.innerHTML += ' Whole-site storage including the offline cache: ' + fmt(e.usage) + ' of ' + fmt(e.quota) + '.'; });
    if (u.total > HSC.store.WARN_BYTES) el('p', 'note', w, '<b>Storage is getting full.</b> Export your progress, then clear ink or imported papers below.');
    var t = el('table', 'dtab', w);
    var pen = 0, penN = 0; u.rows.forEach(function (r) { if (r.key.indexOf('hsc-pen:') === 0) { pen += r.bytes; penN++; } });
    function row(label, bytes, key, clearFn) { var tr = el('tr', null, t, '<td>' + esc(label) + '</td><td>' + fmt(bytes) + '</td><td></td>'); if (clearFn) { var b = el('button', 'btn', tr.lastChild, 'Clear'); b.onclick = function () { if (confirm('Clear ' + label + '? This cannot be undone. Export first if unsure.')) { clearFn(); storageScreen(); } }; } }
    if (penN) row('Handwriting on ' + penN + ' questions', pen, null, function () { u.rows.forEach(function (r) { if (r.key.indexOf('hsc-pen:') === 0) HSC.store.remove(r.key); }); });
    u.rows.forEach(function (r) { if (r.key.indexOf('hsc-pen:') === 0) return; var clearable = r.key === 'hsc-pad' || r.key === 'hsc-local-papers-v1' || r.key === 'hsc-history'; row(KEYINFO[r.key] || r.key, r.bytes, r.key, clearable ? function () { HSC.store.remove(r.key); if (r.key === 'hsc-local-papers-v1') location.reload(); } : null); });
    var c = el('div', 'controls', w); var b1 = el('button', 'btn', c, 'Export my progress'); b1.onclick = exportProgress;
    var b2 = el('button', 'btn', c, 'Clear offline cache and reload'); b2.onclick = function () { if (confirm('Delete the offline copy and reload? Your progress is kept.')) clearOffline(); };
  }
  function clearOffline() {
    var jobs = []; if (window.caches) jobs.push(caches.keys().then(function (ks) { return Promise.all(ks.filter(function (k) { return k.indexOf('hsc-') === 0; }).map(function (k) { return caches.delete(k); })); }));
    if (navigator.serviceWorker) jobs.push(navigator.serviceWorker.getRegistrations().then(function (rs) { return Promise.all(rs.map(function (r) { return r.unregister(); })); }));
    Promise.all(jobs).then(function () { location.reload(); }, function () { location.reload(); });
  }
  function aboutScreen() {
    X.closeAll(); view.innerHTML = ''; crumb('About and copyright');
    var w = el('div', 'sheet', view); el('h1', 'page', w, 'About, sources and copyright');
    el('p', null, w, 'HSC Study Lab is an <b>unofficial</b> study aid. It is not affiliated with, endorsed by or connected to the NSW Education Standards Authority (NESA) or the NSW Government.');
    el('p', null, w, 'Past-paper questions, marking guidelines and syllabus wording are © NSW Education Standards Authority (NESA) for and on behalf of the Crown in right of the State of New South Wales. They are reproduced here as images or short extracts for personal study. No licence is claimed over them. The official sources are <a href="https://www.nsw.gov.au/education-and-training/nesa" target="_blank" rel="noopener">NESA</a> and the <a href="https://curriculum.nsw.edu.au/" target="_blank" rel="noopener">NSW Curriculum site</a>; always check the current syllabus and exam rules there.');
    el('p', null, w, 'Lesson explanations, diagrams and worked quick checks were written for this app and may contain mistakes. Use them alongside the official materials.');
    el('p', null, w, '<b>Takedown:</b> if you hold rights in anything shown here and want it removed, open an issue at <a href="https://github.com/claude2001-code/hsc-app/issues" target="_blank" rel="noopener">github.com/claude2001-code/hsc-app/issues</a> and it will be taken down promptly.');
  }
  window.hscShowStorage = storageScreen; window.hscShowAbout = aboutScreen;
  function openPanel() { X.closeAll(); panel.classList.add('open'); bTools.setAttribute('aria-expanded', 'true'); setThemeLabel(); var f = panel.querySelector('.pbtn'); }
  function closePanel() { panel.classList.remove('open'); bTools.setAttribute('aria-expanded', 'false'); }
  function togglePanel() { panel.classList.contains('open') ? closePanel() : openPanel(); }
  bTools.onclick = function (e) { e.stopPropagation(); togglePanel(); };
  pclose.onclick = closePanel;
  document.addEventListener('click', function (e) { if (panel.classList.contains('open') && !panel.contains(e.target) && e.target !== bTools) closePanel(); });

  /* ---------- review schedule badge ---------- */
  function dueIds() { var s = X.srs(), n = Date.now(); return Object.keys(s).filter(function (k) { return s[k].due <= n && X.byId[k]; }); }
  function badge() { var n = dueIds().length; $('bWeak').dataset.n = n; bTools.dataset.n = n; var bn = $('bnReview'); if (bn) bn.dataset.n = n; }
  window.addEventListener('hsc-graded', badge); badge();

  /* ---------- progress dashboard ---------- */
  function latest() { var m = {}; X.hist().forEach(function (h) { m[h.id] = h; }); return m; }
  function scoreOf(g) { return g === 1 ? 1 : g === 2 ? 0.5 : 0; }
  function bandFor(p) { return p >= 90 ? 'Band 6' : p >= 80 ? 'Band 5' : p >= 70 ? 'Band 4' : p >= 60 ? 'Band 3' : p >= 50 ? 'Band 2' : 'Band 1'; }
  function sj(p) { return p._mod && p._mod.subject; }
  function colorOf(s) { return HSC.subjects[s] ? HSC.subjects[s].color : 'var(--accent)'; }
  function dashboard() {
    X.closeAll(); view.innerHTML = ''; crumb('Your progress');
    var w = el('div', 'sheet', view);
    el('h1', 'page', w, 'Your progress');
    el('p', 'note', w, 'Built from your own self-marks, so treat it as a guide to where to spend time. Everything stays on this device.');
    var lat = latest(), ids = Object.keys(lat).filter(function (k) { return X.byId[k]; });
    var und = jget('hsc-visual-lab-understood-v1', {}), undN = Object.keys(und).filter(function (k) { return X.byId[k]; }).length;
    var totalDots = 0; HSC.modules.forEach(function (m) { m.topics.forEach(function (t) { totalDots += t.points.length; }); });
    var avg = ids.length ? Math.round(100 * ids.reduce(function (a, k) { return a + scoreOf(lat[k].g); }, 0) / ids.length) : null;
    var due = dueIds().length;
    var g = el('div', 'dashgrid', w);
    [[undN + ' / ' + totalDots, 'dot points marked understood'], [ids.length, 'questions self-marked'], [avg == null ? 'n/a' : avg + '%', 'average self-marked score'], [due, 'due for review today']].forEach(function (s) { el('div', 'stat', g, '<b>' + s[0] + '</b><span>' + s[1] + '</span>'); });
    if (due) { var rb = el('button', 'btn', w, 'Review the ' + due + ' due now'); rb.onclick = function () { $('bWeak').click(); }; rb.style.marginBottom = '20px'; }
    // by subject
    var bySub = {}; ids.forEach(function (k) { var s = sj(X.byId[k]); (bySub[s] = bySub[s] || []).push(scoreOf(lat[k].g)); });
    el('h2', null, w, 'By subject');
    var t1 = el('table', 'dtab', w, '<tr><th>Subject</th><th>Marked</th><th>Average</th><th>Rough band</th></tr>');
    SUBS.forEach(function (s) {
      var a = bySub[s] || [], p = a.length ? Math.round(100 * a.reduce(function (x, y) { return x + y; }, 0) / a.length) : null;
      el('tr', null, t1, '<td><span class="dot" style="--sc:' + colorOf(s) + '"></span>' + NAMES[s] + '</td><td>' + a.length + '</td><td>' + (p == null ? 'n/a' : p + '%') + '</td><td>' + (a.length >= 8 ? bandFor(p) : 'Mark at least 8 questions') + '</td>');
    });
    // by topic
    var topics = {};
    ids.forEach(function (k) { var q = X.byId[k], key = sj(q) + '|' + q._topic.title; var o = topics[key] = topics[key] || { s: sj(q), t: q._topic.title, n: 0, sum: 0 }; o.n++; o.sum += scoreOf(lat[k].g); });
    var rows = Object.keys(topics).map(function (k) { var o = topics[k]; o.p = Math.round(100 * o.sum / o.n); return o; }).sort(function (a, b) { return a.p - b.p || b.n - a.n; });
    el('h2', null, w, 'Accuracy by topic');
    if (!rows.length) el('p', 'note', w, 'Nothing here yet. Open a quick check or a past-paper question, show the solution and self-mark it.');
    else {
      var t2 = el('table', 'dtab', w, '<tr><th>Topic</th><th>Marked</th><th>Accuracy</th><th></th></tr>');
      rows.forEach(function (o) { el('tr', null, t2, '<td><span class="dot" style="--sc:' + colorOf(o.s) + '"></span>' + esc(o.t) + '</td><td>' + o.n + '</td><td>' + o.p + '%</td><td style="width:34%"><div class="bar2" style="--sc:' + (o.p < 50 ? 'var(--bad)' : o.p < 75 ? 'var(--warn)' : 'var(--good)') + '"><i style="width:' + o.p + '%"></i></div></td>'); });
    }
    // 14 days
    el('h2', null, w, 'Last 14 days');
    var days = [], now = new Date(); now.setHours(0, 0, 0, 0);
    for (var i = 13; i >= 0; i--) days.push({ t: now.getTime() - i * DAY, n: 0, sum: 0 });
    X.hist().forEach(function (h) { var d = days.filter(function (x) { return h.t >= x.t && h.t < x.t + DAY; })[0]; if (d) { d.n++; d.sum += scoreOf(h.g); } });
    var mx = Math.max(4, Math.max.apply(null, days.map(function (d) { return d.n; })));
    var svg = '<svg viewBox="0 0 700 170" width="100%" role="img" aria-label="Questions marked per day, with average score">';
    days.forEach(function (d, i) { var x = 20 + i * 48, h = Math.round(110 * d.n / mx); svg += '<rect x="' + x + '" y="' + (130 - h) + '" width="30" height="' + h + '" rx="4" fill="var(--accent)" opacity=".85"/><text x="' + (x + 15) + '" y="150" text-anchor="middle" font-size="11" fill="var(--muted)">' + new Date(d.t).getDate() + '</text>'; if (d.n) svg += '<text x="' + (x + 15) + '" y="' + (124 - h) + '" text-anchor="middle" font-size="11" fill="var(--fg2)">' + d.n + '</text>'; });
    var pts = days.map(function (d, i) { return d.n ? [35 + i * 48, 130 - 110 * d.sum / d.n / 1] : null; }).filter(Boolean);
    if (pts.length > 1) svg += '<polyline points="' + pts.map(function (p) { return p.join(','); }).join(' ') + '" fill="none" stroke="var(--good)" stroke-width="2"/>';
    pts.forEach(function (p) { svg += '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="3.5" fill="var(--good)"/>'; });
    svg += '</svg>';
    el('div', null, w, svg);
    el('p', 'note', w, 'Bars are questions self-marked per day. The green line is the average score that day (top of the chart is 100%).');
    // schedule
    var s = X.srs(), nowT = Date.now(), k2 = Object.keys(s).filter(function (k) { return X.byId[k]; });
    var today = k2.filter(function (k) { return s[k].due <= nowT; }).length, tom = k2.filter(function (k) { return s[k].due > nowT && s[k].due <= nowT + DAY; }).length, wk = k2.filter(function (k) { return s[k].due > nowT + DAY && s[k].due <= nowT + 7 * DAY; }).length;
    el('h2', null, w, 'Review schedule');
    el('p', null, w, 'A question you mark Partial or Missed comes back after 1 day. Mark it Full marks and it returns after 3 days, then 7, then it leaves the list. <b>' + today + '</b> due now, <b>' + tom + '</b> in the next day, <b>' + wk + '</b> later this week.');
  }
  if (bDash) bDash.onclick = function (e) { e.stopPropagation(); dashboard(); };

  /* ---------- export / import ---------- */
  function exportProgress() {
    var o = {}; for (var i = 0; i < localStorage.length; i++) { var k = localStorage.key(i); if (k.indexOf('hsc') === 0) o[k] = localStorage.getItem(k); }
    var a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify({ app: 'hsc-study-lab', version: 1, saved: new Date().toISOString(), data: o })], { type: 'application/json' }));
    a.download = 'hsc-progress-' + new Date().toISOString().slice(0, 10) + '.json'; a.click();
  }
  function importProgress() {
    var f = document.createElement('input'); f.type = 'file'; f.accept = '.json,application/json';
    f.onchange = function () {
      var r = new FileReader(); r.onload = function () {
        try { var j = JSON.parse(r.result); if (j.app !== 'hsc-study-lab' || !j.data) throw new Error('This is not a progress file from this app.'); }
        catch (e) { alert(e.message); return; }
        if (!confirm('Replace the progress on this device with the file you chose?')) return;
        Object.keys(j.data).forEach(function (k) { if (k.indexOf('hsc') === 0) localStorage.setItem(k, j.data[k]); });
        location.reload();
      }; r.readAsText(f.files[0]);
    }; f.click();
  }

  /* ---------- offline ---------- */
  var offBtn = null;
  function offline(btnLabel) {
    if (!('serviceWorker' in navigator) || !window.caches) { alert('Offline mode needs the site to be opened over https or localhost.'); return; }
    fetch('data/files.json').then(function (r) { return r.json(); }).then(function (files) {
      var urls = []; SUBS.forEach(function (s) { urls = urls.concat(files[s] || []); });
      return caches.open('hsc-data-v1').then(function (c) {
        var i = 0, done = 0;
        function next() {
          if (i >= urls.length) { btnLabel.textContent = 'Saved for offline (' + urls.length + ' files)'; return; }
          var batch = urls.slice(i, i + 8); i += 8;
          return Promise.all(batch.map(function (u) { return c.match(u).then(function (m) { return m || c.add(u); }); })).then(function () { done += batch.length; btnLabel.textContent = 'Saving ' + Math.min(done, urls.length) + ' / ' + urls.length; return next(); });
        }
        return next();
      });
    }).catch(function (e) { btnLabel.textContent = 'Could not save: ' + e.message; });
  }

  var menu = null;
  function closeMenu() { closePanel(); }
  function openMenu() { togglePanel(); }
  function shortcuts() {
    X.closeAll(); view.innerHTML = ''; crumb('Keyboard shortcuts');
    var w = el('div', 'sheet kbd', view); el('h1', 'page', w, 'Keyboard shortcuts');
    var rows = [['/', 'Search lessons'], ['j and k', 'Next and previous topic'], ['u', 'Mark the lesson in view as understood (use the button to un-mark)'], ['p', 'Build a practice paper'], ['l', 'Past papers'], ['r', 'Review due questions'], ['d', 'Progress'], ['f', 'Formulas'], ['s', 'Sketch pad'], ['t', 'Light or dark mode'], ['h', 'Choose subjects'], ['?', 'This list'], ['Esc', 'Close a panel or menu']];
    var t = el('table', 'dtab', w); rows.forEach(function (r) { el('tr', null, t, '<td style="width:150px"><kbd>' + r[0] + '</kbd></td><td>' + r[1] + '</td>'); });
  }
  document.addEventListener('keydown', function (e) {
    var a = document.activeElement, tn = a && a.tagName;
    if (/INPUT|TEXTAREA|SELECT/.test(tn) || (a && a.isContentEditable) || e.ctrlKey || e.metaKey || e.altKey) return;
    var k = e.key;
    if (k === 'Escape') { closePanel(); return; }
    var map = { p: 'bPaper', l: 'bLocal', r: 'bWeak', f: 'bForm', s: 'bPad', d: 'bDash' };
    if (map[k]) { $(map[k]).click(); e.preventDefault(); }
    else if (k === 't') toggleTheme();
    else if (k === 'h') window.hscHome();
    else if (k === '?') shortcuts();
    else if (k === 'j') { var n = $('nextBtn'); if (n && !n.disabled) n.click(); }
    else if (k === 'k') { var p = $('prevBtn'); if (p && !p.disabled) p.click(); }
    else if (k === 'u') {
      var best = null, bh = 0, vh = innerHeight; document.querySelectorAll('#view article.card').forEach(function (c) { var r = c.getBoundingClientRect(), vis = Math.min(r.bottom, vh) - Math.max(r.top, 0); if (vis > bh) { bh = vis; best = c; } });
      if (best) { var cb = best.querySelector('.mkbtn'); if (cb && !cb.classList.contains('on')) cb.click(); } /* idempotent: only ever marks, never un-marks */
    }
  });

  /* ---------- lesson card ↔ past-paper questions ---------- */
  var STOP = { using: 1, with: 1, that: 1, this: 1, from: 1, their: 1, about: 1, into: 1, which: 1, the: 1, and: 1 };
  function toks(s) { return (String(s).toLowerCase().match(/[a-zà-ÿ]{4,}/g) || []).filter(function (w) { return !STOP[w]; }); }
  function modKey(t) { var m = /^Module (\d+)/.exec(t || ''); return m ? 'm' + m[1] : String(t || '').toLowerCase().replace(/\s+/g, ' ').trim(); }
  var localQs = null;
  function locals() { if (!localQs) localQs = Object.keys(X.byId).map(function (k) { return X.byId[k]; }).filter(function (p) { return p._local && !p._ref; }); return localQs; }
  var cache = {};
  function matches(p) {
    if (cache[p.id]) return cache[p.id];
    var text = (p._topic.title + ' ' + p.title + ' ' + (p.syllabus || '')).toLowerCase().replace(/<[^>]+>/g, ' '), mk = modKey(p._mod.title), s = sj(p);
    var res = locals().filter(function (q) {
      if (sj(q) !== s || modKey(q._mod.title) !== mk) return false;
      var t = toks(q._topic.title); if (!t.length) return false;
      var hit = t.filter(function (w) { return text.indexOf(w) > -1; }).length;
      return hit / t.length >= 0.6 && (t.length > 1 || hit === 1);
    });
    return cache[p.id] = res;
  }
  var backTo = null;
  window.addEventListener('popstate', function () { if (backTo) { var id = backTo; backTo = null; HSC.go(id); } });
  function decorate() {
    document.querySelectorAll('#view article.card:not([data-pp])').forEach(function (c) {
      c.dataset.pp = '1'; var p = X.byId[c.id.slice(3)]; if (!p || p._local) return;
      var list = matches(p); if (!list.length) return;
      var hd = c.querySelector('.card-h > div'); if (!hd) return;
      var b = el('button', 'ppchip', hd, 'Past-paper questions on this topic <b>' + list.length + '</b>');
      b.onclick = function () {
        var pick = list.slice().sort(function () { return Math.random() - .5; }).slice(0, 12); X.showPaper(pick, 'Past papers: ' + p._topic.title);
        var w = view.querySelector('.paper'); if (w) { var bk = el('button', 'btn noprint', null, 'Back to lesson'); bk.style.margin = '0 0 12px'; bk.onclick = function () { backTo = null; HSC.go(p.id); }; w.insertBefore(bk, w.firstChild); }
        backTo = p.id; try { history.pushState({ pp: 1 }, '', '#practice'); } catch (e) { }
      };
    });
  }
  new MutationObserver(decorate).observe(view, { childList: true }); decorate();
  window.addEventListener('hsc-reindexed', function () { localQs = null; cache = {}; });

  /* ---------- mobile bottom nav ---------- */
  var bn = el('nav', null, document.body); bn.id = 'bnav';
  var ic = { lessons: '<svg viewBox="0 0 24 24"><path d="M4 6h16M4 12h16M4 18h10"/></svg>', papers: '<svg viewBox="0 0 24 24"><path d="M7 3h8l4 4v14H7z"/><path d="M15 3v4h4"/></svg>', review: '<svg viewBox="0 0 24 24"><path d="M4 12a8 8 0 1 0 3-6.2"/><path d="M4 4v5h5"/></svg>', prog: '<svg viewBox="0 0 24 24"><path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/></svg>', more: '<svg viewBox="0 0 24 24"><circle cx="5" cy="12" r="1.5"/><circle cx="12" cy="12" r="1.5"/><circle cx="19" cy="12" r="1.5"/></svg>' };
  [['Lessons', 'lessons', function () { document.body.classList.toggle('navopen'); }], ['Papers', 'papers', function () { $('bLocal').click(); }], ['Review', 'review', function () { $('bWeak').click(); }, 'bnReview'], ['More', 'more', function () { openMenu(); }]].forEach(function (x) {
    var b = el('button', null, bn, ic[x[1]] + '<span>' + x[0] + '</span>'); if (x[3]) b.id = x[3]; b.onclick = function (e) { e.stopPropagation(); x[2](); };
  });
  /* ---------- motion: heavy transitions between non-lesson pages, none inside lessons ---------- */
  var calm = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!calm) {
    var lastKind = '';
    new MutationObserver(function () {
      var isLesson = !!view.querySelector('.card'), kind = isLesson ? 'lesson' : 'page';
      if (isLesson || !view.firstElementChild) { lastKind = kind; return; }
      if (view.dataset.fx === 'in') return;
      view.dataset.fx = 'in';
      var kids = view.children, n = Math.min(kids.length, 9);
      for (var i = 0; i < n; i++) kids[i].style.setProperty('--i', i);
      setTimeout(function () { delete view.dataset.fx; }, 950);
      lastKind = kind;
    }).observe(view, { childList: true });
  }

  /* ---------- squishy scroll bar: a custom thumb that squashes when you hit the top or bottom ---------- */
  (function () {
    var sc = $('main'); if (!sc || !window.matchMedia || !matchMedia('(hover:hover) and (pointer:fine)').matches) return;
    var tr = el('div', 'sqb', document.body); tr.setAttribute('aria-hidden', 'true'); var th = el('i', null, tr);
    document.body.classList.add('sqb-on');
    var hideT = 0, over = 0, relT = 0, raf = 0;
    function layout() {
      var h = sc.clientHeight, sh = sc.scrollHeight, can = sh > h + 4; tr.style.display = can ? '' : 'none'; if (!can) return;
      var th_h = Math.max(36, h * h / sh), y = (h - th_h) * (sc.scrollTop / (sh - h));
      th.style.height = th_h + 'px'; th.dataset.y = y; apply();
    }
    function apply() {
      var y = +th.dataset.y || 0, sq = Math.min(Math.abs(over), 1), top = over < 0, s = 1 - sq * 0.45, sx = 1 + sq * 0.7;
      th.style.transformOrigin = top ? '50% 0' : '50% 100%';
      th.style.transform = 'translateY(' + y + 'px) scale(' + sx + ',' + s + ')';
    }
    function wake() { tr.classList.add('on'); clearTimeout(hideT); hideT = setTimeout(function () { tr.classList.remove('on'); }, 1100); }
    function release() {
      cancelAnimationFrame(raf); var t0 = performance.now(), from = over;
      (function step(now) { var k = Math.min(1, (now - t0) / 520), e = Math.exp(-5.5 * k) * Math.cos(k * 9); over = from * e; apply(); if (k < 1) raf = requestAnimationFrame(step); else { over = 0; apply(); } })(t0);
    }
    sc.addEventListener('scroll', function () { layout(); wake(); }, { passive: true });
    sc.addEventListener('wheel', function (e) {
      var atTop = sc.scrollTop <= 0 && e.deltaY < 0, atBot = sc.scrollTop >= sc.scrollHeight - sc.clientHeight - 1 && e.deltaY > 0;
      if (!atTop && !atBot) return;
      over += (atTop ? -1 : 1) * Math.min(Math.abs(e.deltaY), 60) / 160; over = Math.max(-1, Math.min(1, over)); layout(); wake(); apply();
      clearTimeout(relT); relT = setTimeout(release, 90);
    }, { passive: true });
    window.addEventListener('resize', layout);
    new MutationObserver(function () { setTimeout(layout, 30); }).observe(view, { childList: true });
    layout();
  })();
  badge();
})();
