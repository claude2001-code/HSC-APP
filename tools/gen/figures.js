/* Pure SVG string renderers. No DOM; works in Node and the browser (window.HSCGenFigures). Only numbers and fixed strings are interpolated. */
(function (root, factory) { if (typeof module === 'object' && module.exports) module.exports = factory(); else root.HSCGenFigures = factory(); })(typeof self !== 'undefined' ? self : this, function () {
  var ACC = 'var(--accent,#7aa2ff)', FRC = 'var(--compression,#ff6b6b)', TEN = 'var(--tension,#4dabf7)', MUT = 'var(--muted,#8b9bb0)';
  function n(v) { v = +v; return isFinite(v) ? (Math.round(v * 10) / 10).toString() : '0'; }
  function open(label) { return '<svg viewBox="0 0 360 240" width="360" height="240" role="img" aria-label="' + label + '" style="max-width:100%;height:auto;color:currentColor" font-family="system-ui,sans-serif" font-size="13" fill="none" stroke="currentColor" stroke-width="1.6">'; }
  function line(x1, y1, x2, y2, col, w, dash) { return '<line x1="' + n(x1) + '" y1="' + n(y1) + '" x2="' + n(x2) + '" y2="' + n(y2) + '" style="stroke:' + (col || 'currentColor') + '"' + (w ? ' stroke-width="' + w + '"' : '') + (dash ? ' stroke-dasharray="' + dash + '"' : '') + '/>'; }
  function arrow(x1, y1, x2, y2, col, w) {
    var a = Math.atan2(y2 - y1, x2 - x1), L = 9, s = 0.45;
    var p = n(x2) + ',' + n(y2) + ' ' + n(x2 - L * Math.cos(a - s)) + ',' + n(y2 - L * Math.sin(a - s)) + ' ' + n(x2 - L * Math.cos(a + s)) + ',' + n(y2 - L * Math.sin(a + s));
    return line(x1, y1, x2 - 5 * Math.cos(a), y2 - 5 * Math.sin(a), col, w || 2) + '<polygon points="' + p + '" style="fill:' + col + ';stroke:none"/>';
  }
  function text(x, y, s, col, anchor) { return '<text x="' + n(x) + '" y="' + n(y) + '" text-anchor="' + (anchor || 'start') + '" style="fill:' + (col || 'currentColor') + ';stroke:none">' + s + '</text>'; }
  function rad(d) { return d * Math.PI / 180; }

  function coil_in_field(s) {
    var th = rad(s.angleDeg || 0), w = 12 + 70 * Math.abs(Math.sin(th)), cx = 190, h = 90, o = '';
    o += open('Coil of N turns, area A, in a changing uniform magnetic field B');
    for (var y = 40; y <= 200; y += 32) o += arrow(30, y, 110, y, ACC, 1.8) + arrow(270, y, 335, y, ACC, 1.8);
    o += text(24, 24, 'B', ACC);
    o += '<rect x="' + n(cx - w / 2) + '" y="' + n(120 - h / 2) + '" width="' + n(w) + '" height="' + h + '" rx="3" style="stroke:currentColor;fill:rgba(122,162,255,.12)" stroke-width="2.4"/>';
    o += '<rect x="' + n(cx - w / 2 + 6) + '" y="' + n(120 - h / 2 + 6) + '" width="' + n(Math.max(w - 12, 2)) + '" height="' + (h - 12) + '" rx="2" stroke-dasharray="3 3" style="stroke:' + MUT + '"/>';
    o += arrow(cx, 120, cx + 46, 120, FRC, 2.2) + text(cx + 50, 124, 'n', FRC);
    o += '<path d="M' + (cx + 60) + ' 70 A 40 40 0 0 1 ' + (cx + 60) + ' 36" style="stroke:' + TEN + '"/>' + arrow(cx + 60, 38, cx + 56, 33, TEN, 1.6);
    o += text(cx - 40, 22, 'N = ' + n(s.turns) + ' turns', 'currentColor') + text(cx - 40, 212, 'A = ' + n(s.areaCm2) + ' cm²', 'currentColor');
    o += text(36, 232, 'B changing at ' + (Math.round(s.dBdt * 1000) / 1000) + ' T/s', ACC);
    return o + '</svg>';
  }

  function wire_in_field(s) {
    var th = rad(s.angleDeg), cx = 180, cy = 120, len = 100, rev = s.direction === 'reverse', o = '';
    var dx = Math.cos(th) * len, dy = -Math.sin(th) * len;
    o += open('Current-carrying wire at an angle to a uniform magnetic field');
    for (var y = 36; y <= 212; y += 44) o += arrow(24, y, 340, y, ACC, 1.4);
    o += text(26, 28, 'B = ' + (Math.round(s.fieldT * 100) / 100) + ' T', ACC);
    var x1 = cx - dx, y1 = cy - dy, x2 = cx + dx, y2 = cy + dy; if (rev) { var t = x1; x1 = x2; x2 = t; t = y1; y1 = y2; y2 = t; }
    o += line(x1, y1, x2, y2, 'currentColor', 5) + arrow(cx, cy, cx + (x2 - x1) * 0.3, cy + (y2 - y1) * 0.3, 'currentColor', 3);
    o += text(cx + (x2 - x1) * 0.3 + 6, cy + (y2 - y1) * 0.3 - 6, 'I = ' + n(s.currentA) + ' A');
    o += '<path d="M' + n(cx + 36) + ' ' + cy + ' A 36 36 0 0 0 ' + n(cx + 36 * Math.cos(th)) + ' ' + n(cy - 36 * Math.sin(th)) + '" style="stroke:' + MUT + '"/>' + text(cx + 42, cy - 8, n(s.angleDeg) + '°', MUT);
    /* force is perpendicular to the page: forward current -> into page (x), reverse -> out of page (dot) */
    var fx = 300, fy = 170;
    o += '<circle cx="' + fx + '" cy="' + fy + '" r="13" style="stroke:' + FRC + ';fill:var(--bg,#0f141d)" stroke-width="2.2"/>';
    o += rev ? '<circle cx="' + fx + '" cy="' + fy + '" r="3.5" style="fill:' + FRC + ';stroke:none"/>' : line(fx - 8, fy - 8, fx + 8, fy + 8, FRC, 2.2) + line(fx - 8, fy + 8, fx + 8, fy - 8, FRC, 2.2);
    o += text(fx, fy + 30, 'F ' + (rev ? '(out of page)' : '(into page)'), FRC, 'middle') + text(24, 232, 'L = ' + (Math.round(s.lengthM * 100) / 100) + ' m');
    return o + '</svg>';
  }

  function trapezium_rule(s) {
    var X = s.x, F = s.f, G = s.g, x0 = 44, x1 = 330, y0 = 200, y1 = 24, xmin = X[0], xmax = X[X.length - 1], ymax = Math.max.apply(null, F) * 1.15 || 1;
    function px(v) { return x0 + (v - xmin) / (xmax - xmin || 1) * (x1 - x0 - 10); }
    function py(v) { return y0 - v / ymax * (y0 - y1); }
    var o = open('Region between two curves f and g split into trapezium strips'), i, pf = [], pg = [];
    o += line(x0, y0, x1, y0) + line(x0, y0, x0, y1) + text(x1 - 4, y0 + 18, 'x', 'currentColor', 'end') + text(x0 - 8, y1 + 4, 'y', 'currentColor', 'end');
    for (i = 0; i < X.length; i++) { pf.push(n(px(X[i])) + ',' + n(py(F[i]))); pg.push(n(py(G[i]))); }
    var poly = pf.join(' ') + ' ' + X.map(function (v, k) { return n(px(v)) + ',' + n(py(G[k])); }).reverse().join(' ');
    o += '<polygon points="' + poly + '" style="fill:' + ACC + ';fill-opacity:.22;stroke:none"/>';
    for (i = 0; i < X.length; i++) { o += line(px(X[i]), py(F[i]), px(X[i]), py(G[i]), MUT, 1, '3 3') + line(px(X[i]), y0, px(X[i]), y0 + 5) + text(px(X[i]), y0 + 18, n(X[i]), 'currentColor', 'middle'); }
    o += '<polyline points="' + pf.join(' ') + '" style="stroke:' + FRC + '" stroke-width="2.2"/>';
    o += '<polyline points="' + X.map(function (v, k) { return n(px(v)) + ',' + n(py(G[k])); }).join(' ') + '" style="stroke:' + TEN + '" stroke-width="2.2"/>';
    o += text(px(X[X.length - 1]) - 4, py(F[F.length - 1]) - 8, 'f(x)', FRC, 'end') + text(px(X[X.length - 1]) - 4, py(G[G.length - 1]) + 16, 'g(x)', TEN, 'end');
    o += text(x0 + 6, y1 + 4, (s.strips || X.length - 1) + ' strips', MUT);
    return o + '</svg>';
  }
  var api = { coil_in_field: coil_in_field, wire_in_field: wire_in_field, trapezium_rule: trapezium_rule };
  api.render = function (fig) { if (!fig || !Object.prototype.hasOwnProperty.call(api, fig.type) || fig.type === 'render') throw new Error('unknown figure type'); return api[fig.type](fig.spec); };
  return api;
});
