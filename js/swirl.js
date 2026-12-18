/* Swirling maths symbols that start fast and slow to a gentle drift (home screen backdrop) */
(function () {
  var SYM = ['∫', '∑', 'π', '√', 'θ', 'λ', 'Δ', '∞', 'ε₀', 'ħ', 'μ', 'σ', 'Ω', 'φ', '∂', '≈', '⇌', 'pH', 'ΔG', 'Kₐ', 'E=mc²', 'F=ma', 'v=fλ', 'V=IR', 'sin θ', 'dy/dx', 'x²', 'e', 'β', 'γ', '→', '±', 'kN', 'ΔH', 'PV=nRT', 'n₁sinθ₁', '∇', 'α', 'ρ', 'τ'];
  var COL = ['#f1edcf', '#9db7ff', '#7fe0c5', '#ffb26b', '#c9b4ff'];
  var raf = 0, cv, ctx, W, H, P = [], t0 = 0, last = 0, dpr = 1;
  var still = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  function rnd(a, b) { return a + Math.random() * (b - a); }
  function size() {
    dpr = Math.min(window.devicePixelRatio || 1, 2); W = cv.clientWidth; H = cv.clientHeight;
    cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  function build() {
    P = []; var n = W < 700 ? 38 : 78, R = Math.hypot(W, H) * 0.5;
    for (var i = 0; i < n; i++) {
      var depth = Math.random();
      P.push({ s: SYM[i % SYM.length], a: rnd(0, 6.283), r: rnd(0.1, 1) * R, k: depth, sz: 15 + depth * 30, w: rnd(0.8, 1.25), c: Math.random() < 0.72 ? 0 : 1 + (i % 4), it: Math.random() < 0.5 });
    }
  }
  function frame(now) {
    if (!cv || !cv.getClientRects().length) { raf = 0; return; }
    if (!t0) t0 = now; var t = (now - t0) / 1000, dt = Math.min((now - (last || now)) / 1000, 0.05); last = now;
    ctx.clearRect(0, 0, W, H); var cx = W / 2, cy = H / 2;
    var fade = Math.min(1, t / 0.9);
    for (var i = 0; i < P.length; i++) {
      var p = P[i];
      /* angular speed decays exponentially from a fast spin to a slow drift */
      var om = (0.05 + 4.2 * Math.exp(-t / 1.5)) * p.w * (0.6 + p.k * 0.8);
      p.a += om * dt;
      /* the whole field starts tight and spreads out as it slows */
      var spread = 0.12 + 0.88 * (1 - Math.exp(-t / 1.9));
      var rr = p.r * spread, x = cx + Math.cos(p.a) * rr, y = cy + Math.sin(p.a) * rr * 0.62;
      var al = (0.16 + p.k * 0.5) * fade * (0.45 + 0.55 * (1 - Math.exp(-t / 2.2)));
      ctx.globalAlpha = al; ctx.fillStyle = COL[p.c];
      ctx.font = (p.it ? 'italic ' : '') + p.sz + 'px "Latin Modern Roman","Iowan Old Style","Palatino Linotype",Palatino,Georgia,serif';
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(p.s, x, y);
    }
    ctx.globalAlpha = 1; raf = requestAnimationFrame(frame);
  }
  window.hscSwirl = {
    start: function (canvas) {
      cv = canvas; if (!cv) return; ctx = cv.getContext('2d'); size(); build(); t0 = 0; last = 0;
      if (raf) cancelAnimationFrame(raf);
      if (still) { t0 = performance.now() - 6000; frame(performance.now()); cancelAnimationFrame(raf); raf = 0; return; }
      raf = requestAnimationFrame(frame);
    },
    stop: function () { if (raf) cancelAnimationFrame(raf); raf = 0; }
  };
  window.addEventListener('resize', function () { if (cv && cv.getClientRects().length) { size(); build(); } });
})();
