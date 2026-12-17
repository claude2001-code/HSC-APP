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

  /* angleDeg = angle between B and the coil's normal. 0 (the exam case) is drawn face-on with B into the page; other angles are a side view with the coil tilted. */
  function coil_in_field(s) {
    var th = +s.angleDeg || 0, o = open('Coil of N turns, area A, in a changing uniform magnetic field B'), i, j;
    var cx = 180, cy = 118, lab = 'N = ' + n(s.turns) + ' turns';
    if (th < 5) {
      for (i = 0; i < 4; i++) for (j = 0; j < 7; j++) { var x = 40 + j * 46, y = 36 + i * 52; o += '<circle cx="' + x + '" cy="' + y + '" r="7" style="stroke:' + ACC + '" stroke-width="1.2"/>' + line(x - 4, y - 4, x + 4, y + 4, ACC, 1.2) + line(x - 4, y + 4, x + 4, y - 4, ACC, 1.2); }
      for (i = 0; i < 3; i++) o += '<rect x="' + (112 + i * 6) + '" y="' + (64 + i * 6) + '" width="' + (136 - i * 12) + '" height="' + (108 - i * 12) + '" rx="6" style="stroke:currentColor;fill:' + (i ? 'none' : 'var(--bg,#0f141d)') + '" stroke-width="' + (i ? 1.2 : 2.4) + '"/>';
      o += text(cx, cy + 6, 'A = ' + n(s.areaCm2) + ' cm²', 'currentColor', 'middle') + text(cx, 22, lab, 'currentColor', 'middle') + text(cx, 230, 'B into the page, increasing at ' + (Math.round(s.dBdt * 1000) / 1000) + ' T/s', ACC, 'middle');
      return o + '</svg>';
    }
    for (i = 0; i < 6; i++) o += arrow(24, 36 + i * 34, 120, 36 + i * 34, ACC, 1.8) + arrow(240, 36 + i * 34, 336, 36 + i * 34, ACC, 1.8);
    o += text(24, 22, 'B', ACC) + '<g transform="rotate(' + n(th) + ' ' + cx + ' ' + cy + ')"><rect x="' + (cx - 7) + '" y="' + (cy - 55) + '" width="14" height="110" rx="3" style="stroke:currentColor;fill:rgba(122,162,255,.15)" stroke-width="2.4"/>' + arrow(cx, cy, cx + 50, cy, FRC, 2.2) + text(cx + 54, cy + 4, 'n', FRC) + '</g>';
    o += text(cx, 14, lab + ', A = ' + n(s.areaCm2) + ' cm²', 'currentColor', 'middle') + text(24, 232, 'θ = ' + n(th) + '° between B and n', MUT);
    return o + '</svg>';
  }

  function wire_in_field(s) {
    var th = rad(s.angleDeg), cx = 180, cy = 120, len = 100, rev = s.direction === 'reverse', o = '';
    var dx = Math.cos(th) * len, dy = -Math.sin(th) * len;
    o += open('Current-carrying wire at an angle to a uniform magnetic field');
    for (var y = 36; y <= 212; y += 44) o += arrow(24, y, 340, y, ACC, 1.4);
    o += text(26, 28, 'B = ' + (Math.round(s.fieldT * 100) / 100) + ' T', ACC);
    var x1 = cx - dx, y1 = cy - dy, x2 = cx + dx, y2 = cy + dy; if (rev) { var t = x1; x1 = x2; x2 = t; t = y1; y1 = y2; y2 = t; }
    var ux = (x2 - x1) / (2 * len), uy = (y2 - y1) / (2 * len), px = uy * 20, py = -ux * 20; /* unit direction, and a perpendicular offset so the current arrow sits beside the wire */
    o += line(x1, y1, x2, y2, 'currentColor', 5) + arrow(cx + px - ux * 34, cy + py - uy * 34, cx + px + ux * 34, cy + py + uy * 34, 'currentColor', 3);
    o += text(cx + px + ux * 34 + (ux >= 0 ? 6 : -6), cy + py + uy * 34 - 4, 'I = ' + n(s.currentA) + ' A', 'currentColor', ux >= 0 ? 'start' : 'end');
    o += '<path d="M' + n(cx + 36) + ' ' + cy + ' A 36 36 0 0 0 ' + n(cx + 36 * Math.cos(th)) + ' ' + n(cy - 36 * Math.sin(th)) + '" style="stroke:' + MUT + '"/>' + text(cx + 42, cy - 8, n(s.angleDeg) + '°', MUT);
    /* force is perpendicular to the page: forward current -> into page (x), reverse -> out of page (dot) */
    var fx = 300, fy = 170;
    o += '<circle cx="' + fx + '" cy="' + fy + '" r="13" style="stroke:' + FRC + ';fill:var(--bg,#0f141d)" stroke-width="2.2"/>';
    o += rev ? '<circle cx="' + fx + '" cy="' + fy + '" r="3.5" style="fill:' + FRC + ';stroke:none"/>' : line(fx - 8, fy - 8, fx + 8, fy + 8, FRC, 2.2) + line(fx - 8, fy + 8, fx + 8, fy - 8, FRC, 2.2);
    o += text(fx, fy + 30, 'F ' + (rev ? '(out of page)' : '(into page)'), FRC, 'middle') + text(24, 232, 'L = ' + (Math.round(s.lengthM * 100) / 100) + ' m');
    return o + '</svg>';
  }

  var api = { coil_in_field: coil_in_field, wire_in_field: wire_in_field };
  api.render = function (fig) { if (!fig || !Object.prototype.hasOwnProperty.call(api, fig.type) || fig.type === 'render') throw new Error('unknown figure type'); return api[fig.type](fig.spec); };
  return api;
});
