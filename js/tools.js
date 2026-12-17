/* Pen mode on past-paper images, exam countdown, keyword search in past papers */
(function () {
  var X = window.HSCX; if (!X) return;
  var $ = function (id) { return document.getElementById(id); };
  var view = X.view, SUBS = window.HSC_SUBJECTS || [];
  function el(tag, cls, parent, html) { var e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; if (parent) parent.appendChild(e); return e; }
  function esc(t) { return String(t == null ? '' : t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function jget(k, d) { try { var v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } }
  function jset(k, v) { return HSC.store.set(k, v); }

  /* ================= pen mode ================= */
  var PK = 'hsc-pen:', COLS = ['#ff5d5d', '#4da3ff', '#222222', '#2bb673'], lastCol = localStorage.getItem('hsc-pen-col') || COLS[0], sawPen = false;
  function key(img) { var m = (img.getAttribute('src') || '').match(/data\/img\/([^?]+)/); return m ? m[1] : null; }
  function wrap(img) {
    var k = key(img); if (!k || /-m\.jpg$/.test(k) || img.closest('.steps,.sols,.sol') || img.dataset.pen) return;
    img.dataset.pen = '1';
    var w = el('div', 'penwrap'); img.parentNode.insertBefore(w, img); w.appendChild(img);
    var cv = el('canvas', 'pencv', w);
    var bar = el('div', 'penbar', w);
    var strokes = jget(PK + k, []), redo = [], cur = null, mode = 'pen', col = lastCol;
    var on = el('button', 'penon', bar, strokes.length ? 'Pen mode · saved ink' : 'Pen mode');
    var tools = el('span', 'pentools', bar); tools.hidden = true;
    var bPen = el('button', 'on', tools, 'Pen'), bEr = el('button', null, tools, 'Eraser');
    var cols = el('span', 'pencols', tools); COLS.forEach(function (c) { var b = el('button', 'pcol', cols); b.style.background = c; b.setAttribute('aria-label', 'Ink ' + c); b.onclick = function () { col = lastCol = c; localStorage.setItem('hsc-pen-col', c); mode = 'pen'; sync(); }; b._c = c; });
    var bUn = el('button', null, tools, 'Undo'), bRe = el('button', null, tools, 'Redo'), bCl = el('button', null, tools, 'Clear');
    function sync() { bPen.classList.toggle('on', mode === 'pen'); bEr.classList.toggle('on', mode === 'er'); [].forEach.call(cols.children, function (b) { b.classList.toggle('on', mode === 'pen' && b._c === col); }); }
    function size() { var r = img.getBoundingClientRect(), d = Math.min(window.devicePixelRatio || 1, 2); if (!r.width) return; cv.style.width = r.width + 'px'; cv.style.height = r.height + 'px'; cv.style.top = img.offsetTop + 'px'; cv.style.left = img.offsetLeft + 'px'; cv.width = r.width * d; cv.height = r.height * d; draw(); }
    function seg(c, s, i, W, Hh, d) { var a = s.p[i - 1], b = s.p[i]; c.beginPath(); c.moveTo(a[0] * W, a[1] * Hh); c.lineTo(b[0] * W, b[1] * Hh); c.lineWidth = (s.er ? 16 : 2.2) * d * (s.er ? 1 : (0.35 + 1.3 * b[2])); c.stroke(); }
    function stroke(c, s, W, Hh, d) {
      c.globalCompositeOperation = s.er ? 'destination-out' : 'source-over'; c.strokeStyle = s.c || '#f00'; c.fillStyle = c.strokeStyle; c.lineCap = c.lineJoin = 'round';
      if (s.p.length === 1) { c.beginPath(); c.arc(s.p[0][0] * W, s.p[0][1] * Hh, (s.er ? 8 : 1.4) * d, 0, 7); c.fill(); }
      for (var i = 1; i < s.p.length; i++) seg(c, s, i, W, Hh, d);
    }
    function draw() { var c = cv.getContext('2d'), d = cv.width / (cv.clientWidth || 1); c.clearRect(0, 0, cv.width, cv.height); strokes.forEach(function (s) { stroke(c, s, cv.width, cv.height, d); }); c.globalCompositeOperation = 'source-over'; }
    function save() {
      /* caps: 120 KB of ink per question, 1.5 MB of ink in total; oldest strokes are dropped first */
      var n = 0; while (strokes.length > 1 && JSON.stringify(strokes).length > 120000) { strokes.shift(); n++; }
      if (n) HSC.store.toast('This question holds a lot of ink, so the oldest strokes were dropped.');
      var tot = 0; HSC.store.usage().rows.forEach(function (r) { if (r.key.indexOf(PK) === 0 && r.key !== PK + k) tot += r.bytes / 2; });
      if (tot > 1.5e6) HSC.store.toast('Handwriting uses over 1.5 MB. Open Tools → Storage and data to clear some.');
      HSC.store.set(PK + k, strokes, { label: 'Ink' }); on.textContent = (tools.hidden ? (strokes.length ? 'Pen mode · saved ink' : 'Pen mode') : 'Done'); }
    function pt(e) { var r = cv.getBoundingClientRect(); return [+((e.clientX - r.left) / r.width).toFixed(4), +((e.clientY - r.top) / r.height).toFixed(4), +(e.pressure > 0 ? e.pressure : .5).toFixed(2)]; }
    cv.addEventListener('pointerdown', function (e) {
      if (e.pointerType === 'pen') sawPen = true; if (e.pointerType === 'touch' && sawPen) return; if (e.pointerType === 'mouse' && e.button !== 0) return;
      cv.setPointerCapture(e.pointerId); cur = { c: col, er: mode === 'er', p: [pt(e)] }; strokes.push(cur); redo = []; e.preventDefault();
    });
    cv.addEventListener('pointermove', function (e) {
      if (!cur) return; var c = cv.getContext('2d'), d = cv.width / cv.clientWidth, ev = e.getCoalescedEvents ? e.getCoalescedEvents() : [e]; if (!ev.length) ev = [e];
      ev.forEach(function (x) { var q = pt(x), l = cur.p[cur.p.length - 1]; q[2] = l[2] * .6 + q[2] * .4; cur.p.push(q); c.strokeStyle = cur.c; c.lineCap = 'round'; c.globalCompositeOperation = cur.er ? 'destination-out' : 'source-over'; seg(c, cur, cur.p.length - 1, cv.width, cv.height, d); });
      c.globalCompositeOperation = 'source-over';
    });
    function up() { if (cur) { cur = null; save(); } }
    cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
    cv.addEventListener('contextmenu', function (e) { if (w.classList.contains('inking')) e.preventDefault(); });
    on.onclick = function () { var o = !w.classList.contains('inking'); w.classList.toggle('inking', o); tools.hidden = !o; on.textContent = o ? 'Done' : (strokes.length ? 'Pen mode · saved ink' : 'Pen mode'); if (o) { size(); sync(); } };
    bPen.onclick = function () { mode = 'pen'; sync(); }; bEr.onclick = function () { mode = 'er'; sync(); };
    bUn.onclick = function () { if (strokes.length) { redo.push(strokes.pop()); draw(); save(); } }; bRe.onclick = function () { if (redo.length) { strokes.push(redo.pop()); draw(); save(); } };
    bCl.onclick = function () { if (strokes.length && confirm('Clear all handwriting on this question?')) { strokes = []; redo = []; draw(); try { localStorage.removeItem(PK + k); } catch (e) { } } };
    function ready() { size(); if (window.ResizeObserver) new ResizeObserver(size).observe(img); }
    if (img.complete && img.naturalWidth) ready(); else img.addEventListener('load', ready);
    window.addEventListener('resize', size);
  }
  function scan() { view.querySelectorAll('img.qimg:not([data-pen])').forEach(wrap); }
  new MutationObserver(scan).observe(view, { childList: true, subtree: true }); scan();
  document.addEventListener('keydown', function (e) { if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') { var w = view.querySelector('.penwrap.inking'); if (w) { e.preventDefault(); var b = [].filter.call(w.querySelectorAll('.pentools button'), function (x) { return x.textContent === (e.shiftKey ? 'Redo' : 'Undo'); })[0]; if (b) b.click(); } } });

  /* ================= exam countdown ================= */
  var NAMES = { physics: 'Physics', chemistry: 'Chemistry', engineering: 'Engineering Studies', software: 'Software Engineering' };
  var CK = 'hsc-exam-dates', ex = jget(CK, {});
  // NESA has not published the 2027 timetable yet; the 2026 exam period began Tue 13 Oct, so 12 Oct 2027 is a placeholder start of the exam period.
  var EST = '2027-10-12';
  function days(d) { var t = new Date(d + 'T09:00:00'); return Math.ceil((t - new Date()) / 864e5); }
  var top = $('top'), chip = el('button', 'cdchip', null); chip.id = 'cdChip'; top.insertBefore(chip, $('bTools'));
  function nextExam() { var best = null; SUBS.forEach(function (s) { var d = ex[s]; if (!d) return; var n = days(d); if (n >= 0 && (!best || n < best.n)) best = { s: s, n: n }; }); return best; }
  function paintChip() { var b = nextExam(); if (b) chip.innerHTML = '<b>' + b.n + '</b> days to ' + esc(NAMES[b.s]); else { var n = days(EST); chip.innerHTML = '<b>' + n + '</b> days to HSC exams (est.)'; } }
  paintChip();
  function showCountdown() {
    X.closeAll(); view.innerHTML = ''; $('crumbs').innerHTML = '<b>Exam countdown</b>';
    el('h1', 'page', view, 'Exam countdown');
    el('p', 'note', view, 'NESA has not published the 2027 HSC timetable yet. Until it does, the date below is a placeholder: the 2026 exams started on Tuesday 13 October, so I have assumed Tuesday 12 October 2027. Enter your real dates from <a href="https://studentsonline.nesa.nsw.edu.au/" target="_blank" rel="noopener">Students Online</a> when they appear. They are saved on this device.');
    var g = el('div', 'cdgrid', view);
    SUBS.forEach(function (s) {
      var c = el('div', 'cdcard', g), d = ex[s], n = d ? days(d) : days(EST);
      c.style.setProperty('--sc', 'var(--' + ({ physics: 'phys', chemistry: 'chem', engineering: 'eng', software: 'soft' })[s] + ')');
      el('div', 'cdname', c, NAMES[s]);
      el('div', 'cdnum', c, d ? (n < 0 ? 'Done' : '<b>' + n + '</b> days') : '<b>' + n + '</b> days <small>est. exam period start</small>');
      var l = el('label', 'cdin', c, 'Exam date '), i = el('input', null, l); i.type = 'date'; i.value = d || '';
      i.onchange = function () { if (i.value) ex[s] = i.value; else delete ex[s]; jset(CK, ex); paintChip(); showCountdown(); };
    });
  }
  chip.onclick = showCountdown;

  /* ================= search past papers ================= */
  var QT = null, QTp = null;
  function loadText() { if (QT) return Promise.resolve(); return QTp || (QTp = fetch('data/qtext.json').then(function (r) { return r.json(); }).then(function (j) { QT = j; }).catch(function () { QT = {}; })); }
  function showSearch(pre) {
    X.closeAll(); view.innerHTML = ''; $('crumbs').innerHTML = '<b>Search past papers</b>';
    el('h1', 'page', view, 'Search past papers');
    el('p', 'note', view, 'Search question wording (from the printed papers), topic names, modules and years. Text search does not yet cover 2017 and 2018 Engineering (those match on year, module and topic only). Try "titration", "back emf", "bending moment" or "2023 transformer".');
    var f = el('div', 'psearch', view), inp = el('input', null, f); inp.type = 'search'; inp.placeholder = 'Search every past-paper question'; inp.value = pre || ''; inp.setAttribute('aria-label', 'Search past papers');
    var out = el('div', 'presults', view), stat = el('p', 'note', view); view.insertBefore(stat, out);
    function run() {
      var terms = inp.value.toLowerCase().split(/\s+/).filter(Boolean); out.innerHTML = '';
      if (!terms.length) { stat.textContent = ''; return; }
      var hits = [];
      X.locAll().forEach(function (p) {
        var tx = QT[p.id] || {};
        (p.questions || []).forEach(function (q) {
          var body = (tx[q.id] || '').toLowerCase(), meta = (p.title + ' ' + p.year + ' q' + q.number + ' ' + (q.module || '') + ' ' + (q.topic || '') + ' ' + (q.type || '')).toLowerCase(), sc = 0, ok = true;
          terms.forEach(function (t) { var a = meta.indexOf(t) > -1, b = body.indexOf(t) > -1; if (!a && !b) ok = false; sc += (a ? 3 : 0) + (b ? 1 : 0); });
          if (ok) hits.push({ p: p, q: q, s: sc, t: tx[q.id] || '' });
        });
      });
      hits.sort(function (a, b) { return b.s - a.s || b.p.year - a.p.year; });
      stat.textContent = hits.length + ' question' + (hits.length === 1 ? '' : 's') + (hits.length > 60 ? ', showing the best 60' : '') + '.';
      hits.slice(0, 60).forEach(function (h) {
        var r = el('button', 'pres', out), sn = snippet(h.t, terms);
        r.innerHTML = '<span class="pr-h"><b>' + esc(h.p.title) + ' · Q' + esc(h.q.number) + '</b><small>' + esc(h.q.topic || '') + ' · ' + h.q.marks + ' mark' + (h.q.marks == 1 ? '' : 's') + '</small></span>' + (sn ? '<span class="pr-s">' + sn + '</span>' : '');
        r.onclick = function () { var o = X.byId['L:' + h.p.id + ':' + h.q.id]; if (o) { X.showPaper([o], h.p.title + ' · Q' + h.q.number); var w = view.querySelector('.paper'); if (w) { var bk = el('button', 'btn noprint', null, 'Back to search results'); bk.style.margin = '0 0 12px'; bk.onclick = function () { showSearch(inp.value); }; w.insertBefore(bk, w.firstChild); } } };
      });
    }
    function snippet(t, terms) {
      if (!t) return ''; var low = t.toLowerCase(), i = -1; for (var k = 0; k < terms.length && i < 0; k++) i = low.indexOf(terms[k]); if (i < 0) i = 0;
      var s = Math.max(0, i - 70), e = Math.min(t.length, i + 150), x = esc((s ? '… ' : '') + t.slice(s, e) + (e < t.length ? ' …' : ''));
      terms.forEach(function (w) { x = x.replace(new RegExp('(' + w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + ')', 'ig'), '<mark>$1</mark>'); }); return x;
    }
    var tm; inp.oninput = function () { clearTimeout(tm); tm = setTimeout(run, 120); };
    loadText().then(function () { run(); }); inp.focus();
  }

  /* ---- Tools panel entries ---- */
  var pb = document.querySelector('#tpanel .tp-b');
  if (pb) {
    el('div', 'tp-g', pb, 'Exam practice');
    [['Search past papers', showSearch], ['Exam countdown', showCountdown]].forEach(function (x) {
      var b = el('button', 'pbtn', pb, '<span>' + x[0] + '</span>'); b.onclick = function (e) { e.stopPropagation(); $('tpanel').classList.remove('open'); x[1](); };
    });
  }
  var bn = $('bnav'); // phone: papers button already opens Local papers, which gets a search link
  X.showSearch = showSearch; X.showCountdown = showCountdown;
})();
