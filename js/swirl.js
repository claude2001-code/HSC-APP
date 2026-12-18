/* Home-screen visuals, loaded in <head> before the boot script (no dependencies, fully offline):
 *  - window.hscSwirl.start(canvas) / stop(): slow, growing ribbon of orange particles behind the home headline.
 *    (The name is historical; the old swirling-symbols animation was replaced.)
 *  - window.hscFx.expand(originEl, midFn): an accent-coloured circle grows out of a button, midFn() runs while the
 *    screen is covered, then the circle fades away. Used for screen-to-screen changes outside lessons.
 *  - window.hscFx.magnet: buttons lean toward the cursor (fine pointers only).
 * File name and global kept so index.html, sw.js and docs keep working. */
(function () {
  var raf = 0, cv, ctx, W, H, P = [], t0 = 0, last = 0, dpr = 1, running = false;
  var still = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  function rnd(a, b) { return a + Math.random() * (b - a); }
  function size() {
    dpr = Math.min(window.devicePixelRatio || 1, 1.5); W = cv.clientWidth; H = cv.clientHeight;
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  function build() {
    var n = W < 700 ? 260 : 700; P = [];
    for (var i = 0; i < n; i++) {
      var k = Math.random();
      P.push({ u: Math.pow(Math.random(), 0.9), v: (Math.random() + Math.random() + Math.random() - 1.5) / 1.5, r: 0.5 + k * 1.3, a: 0.3 + k * 0.6, ph: rnd(0, 6.283), hot: Math.random() < 0.18 });
    }
  }
  /* centre line of the ribbon: a slow double wave across the screen, twisting so its width pinches and opens */
  function frame(now) {
    if (!running) { raf = 0; return; }
    if (!cv.getClientRects().length) { raf = 0; running = false; return; }
    if (!t0) t0 = now;
    var t = (now - t0) / 1000; last = now;
    ctx.clearRect(0, 0, W, H);
    var grow = Math.min(1, t / 9); grow = 1 - Math.pow(1 - grow, 3);         /* ribbon slowly grows in from the left */
    var cy = H * (W < 700 ? 0.3 : 0.4), amp = H * (W < 700 ? 0.1 : 0.17), wid = H * (W < 700 ? 0.1 : 0.2);
    ctx.globalCompositeOperation = 'lighter';
    for (var i = 0; i < P.length; i++) {
      var p = P[i], u = p.u;
      if (u > grow) continue;
      var edge = Math.min(1, (grow - u) * 9) * Math.min(1, u * 8 + 0.15) * Math.min(1, (1 - u) * 6 + 0.1);
      var s = t * 0.18;
      var x = -W * 0.05 + u * W * 1.1;
      var c = cy + Math.sin(u * 4.2 + s) * amp + Math.sin(u * 9.1 - s * 1.6) * amp * 0.22;
      var tw = Math.sin(u * 5.5 - s * 1.2 + p.ph * 0.02);                         /* twist: -1..1 */
      var w = wid * (0.18 + 0.82 * Math.abs(tw));
      var y = c + p.v * w + Math.sin(t * 0.5 + p.ph) * 2.2;
      var al = p.a * edge * (0.4 + 0.6 * Math.abs(tw)) * 1.15;
      ctx.fillStyle = p.hot ? 'rgba(255,196,140,' + al + ')' : 'rgba(255,106,10,' + al + ')';
      ctx.beginPath(); ctx.arc(x, y, p.r, 0, 6.2832); ctx.fill();
    }
    ctx.globalCompositeOperation = 'source-over';
    if (still) { running = false; raf = 0; return; }
    raf = requestAnimationFrame(frame);
  }
  function vis() { if (document.hidden) { if (raf) cancelAnimationFrame(raf); raf = 0; running = false; } else if (cv && !running && cv.getClientRects().length && !still) { running = true; raf = requestAnimationFrame(frame); } }
  document.addEventListener('visibilitychange', vis);
  window.hscSwirl = {
    start: function (canvas) {
      cv = canvas; if (!cv) return; ctx = cv.getContext('2d'); size(); build(); t0 = 0; last = 0;
      if (raf) cancelAnimationFrame(raf);
      running = true;
      if (still) { t0 = performance.now() - 9000; frame(performance.now()); return; }
      raf = requestAnimationFrame(frame);
    },
    stop: function () { running = false; if (raf) cancelAnimationFrame(raf); raf = 0; }
  };
  var rz = 0;
  window.addEventListener('resize', function () { clearTimeout(rz); rz = setTimeout(function () { if (cv && cv.getClientRects().length) { size(); build(); if (still) { t0 = performance.now() - 9000; frame(performance.now()); } } }, 120); });

  /* ---- expanding-button screen transition ---- */
  var busy = false;
  function expand(el, mid) {
    if (busy || !el || !el.getBoundingClientRect || !document.body.animate || still) { mid(); return; }
    busy = true;
    var r = el.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2;
    var o = document.createElement('div'); o.className = 'fx-expand'; o.setAttribute('aria-hidden', 'true');
    document.body.appendChild(o);
    var big = 'circle(' + Math.ceil(Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y)) + 8) + 'px at ' + x + 'px ' + y + 'px)', small = 'circle(' + Math.max(r.width, r.height) / 2 + 'px at ' + x + 'px ' + y + 'px)';
    var a = o.animate([{ clipPath: small }, { clipPath: big }], { duration: 480, easing: 'cubic-bezier(.7,0,.2,1)', fill: 'forwards' });
    var done = false;
    function end() { busy = false; if (o.parentNode) o.parentNode.removeChild(o); }
    a.onfinish = function () {
      if (done) return; done = true;
      try { mid(); } catch (e) { setTimeout(function () { throw e; }); }
      setTimeout(function () { var b = o.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 380, easing: 'ease-out', fill: 'forwards' }); b.onfinish = end; setTimeout(end, 700); }, 60);
    };
    setTimeout(function () { if (!done) a.onfinish(); }, 900);
  }

  /* ---- magnetic buttons ---- */
  var MSEL = '[data-mag],.tbtn,#homeGo,#homeBack,.pager button,.hrow,.pbtn,#fabT,.paper .btn,.controls>button,.bld-row .btn';
  var cur = null;
  function reset(el) { el.style.setProperty('--mx', '0px'); el.style.setProperty('--my', '0px'); el.classList.remove('mag-on'); }
  if (window.matchMedia && matchMedia('(hover:hover) and (pointer:fine)').matches && !still) {
    document.addEventListener('pointermove', function (e) {
      if (e.pointerType && e.pointerType !== 'mouse') return;
      var t = e.target && e.target.closest ? e.target.closest(MSEL) : null;
      if (t && t.closest('.vis')) t = null;                                      /* lesson visuals stay still */
      if (cur && cur !== t) { reset(cur); cur = null; }
      if (!t) return;
      var r = t.getBoundingClientRect(), dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height / 2);
      var k = t.matches('.hrow') ? 0.04 : 0.22, m = t.matches('.hrow') ? 5 : 9;
      t.classList.add('mag-on'); cur = t;
      t.style.setProperty('--mx', Math.max(-m, Math.min(m, dx * k)).toFixed(1) + 'px');
      t.style.setProperty('--my', Math.max(-m, Math.min(m, dy * k)).toFixed(1) + 'px');
    }, { passive: true });
    document.documentElement.addEventListener('mouseleave', function () { if (cur) { reset(cur); cur = null; } });
  }
  window.hscFx = { expand: expand };
})();
