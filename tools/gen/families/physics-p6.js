/* Module 6 families. Every number is computed here from params; nothing is looked up or LLM-written. */
'use strict';
var S = require('../schema.js');
var MOD = 'Module 6: Electromagnetism';
function sf(v, d) { return Number(v).toPrecision(d || 3); }
function fill(fam, rng, n, make) {
  var out = [], seen = {}, tries = 0;
  while (out.length < n && tries++ < n * 200) {
    var q = make(rng, 'G:' + fam + ':' + (out.length + 1)), k = S.dedupeKey(q);
    if (!seen[k]) { seen[k] = 1; out.push(q); }
  }
  return out;
}
var base = { subject: 'physics', module: MOD, moduleId: 'p6' };

var faraday = Object.assign({ id: 'faraday_coil', topic: 'Electromagnetic Induction', dotPoint: 'p6b-t1-2' }, base, {
  generate: function (rng, n) {
    return fill('faraday_coil', rng, n, function (r, id) {
      var N = r.step(20, 120, 5), A = r.int(4, 30), dBdt = r.step(0.05, 0.8, 0.05), dt = r.step(5, 100, 5);
      var dB_mT = +(dBdt * dt).toFixed(3), Am2 = A * 1e-4, emf = -N * Am2 * dBdt, mag = Math.abs(emf) * 1000, ans = sf(mag) + ' mV';
      return S.makeQuestion({ id: id, subject: 'physics', module: MOD, topic: 'Electromagnetic Induction', dotPoint: 'p6b-t1-2', family: 'faraday_coil', marks: 3,
        stem: 'A flat coil of ' + N + ' turns and cross-sectional area ' + A + ' cm² has its plane perpendicular to a uniform magnetic field. The field is increased steadily by ' + dB_mT + ' mT in ' + dt + ' ms. Calculate the magnitude of the average emf induced in the coil.',
        params: { turns: N, areaCm2: A, dBdt: dBdt, dtMs: dt }, answer: { value: +mag.toPrecision(3), unit: 'mV', text: ans },
        steps: ['Faraday: ε = −N ΔΦ/Δt = −N A ΔB/Δt (field ⟂ plane, cos θ = 1).', 'A = ' + A + ' cm² = ' + A + ' × 10⁻⁴ m² = ' + sf(Am2) + ' m².', 'ΔB/Δt = ' + dB_mT + ' × 10⁻³ T ÷ ' + dt + ' × 10⁻³ s = ' + dBdt + ' T s⁻¹.', 'ε = −' + N + ' × ' + sf(Am2) + ' × ' + dBdt + ' = <b>' + sf(emf) + ' V</b>, magnitude ' + ans + '.'],
        solution: '<b>Answer: ' + ans + '</b> (negative sign: Lenz, opposes the increase).',
        criteria: [['Uses Faraday’s law ε = −N ΔΦ/Δt with Φ = BA', 1], ['Converts area from cm² to m² and time from ms to s', 1], ['Correct magnitude (' + ans + ') with unit', 1]],
        figure: { type: 'coil_in_field', spec: { turns: N, areaCm2: A, dBdt: dBdt, angleDeg: 0 } } });
    });
  }
});

var wire = Object.assign({ id: 'magnetic_force_wire', topic: 'The Motor Effect', dotPoint: 'p6a-t2-1' }, base, {
  generate: function (rng, n) {
    return fill('magnetic_force_wire', rng, n, function (r, id) {
      var I = r.int(1, 12), B = r.step(0.05, 0.6, 0.05), L = r.step(0.1, 1.2, 0.1), th = r.pick([30, 45, 60, 90]), dir = r.pick(['forward', 'reverse']);
      var F = B * I * L * Math.sin(th * Math.PI / 180), ans = sf(F) + ' N', at90 = th === 90, dirTxt = dir === 'forward' ? 'into the page' : 'out of the page';
      var dirWords = dir === 'forward' ? 'from the lower left to the upper right' : 'from the upper right to the lower left';
      return S.makeQuestion({ id: id, subject: 'physics', module: MOD, topic: 'The Motor Effect', dotPoint: 'p6a-t2-1', family: 'magnetic_force_wire', marks: 3,
        stem: 'A straight wire of length ' + L + ' m carries a current of ' + I + ' A ' + dirWords + ' in a uniform magnetic field of ' + B + ' T directed left to right across the page. The wire makes an angle of ' + th + '° with the field. Calculate the magnitude of the force on the wire' + (at90 ? ' and state its direction.' : '.'),
        params: { currentA: I, fieldT: B, lengthM: L, angleDeg: th, direction: dir }, answer: { value: +F.toPrecision(3), unit: 'N', text: ans + (at90 ? ', ' + dirTxt : '') },
        steps: ['F = B I L sin θ, where θ is the angle between the wire (current) and B.', 'F = ' + B + ' × ' + I + ' × ' + L + ' × sin ' + th + '° = ' + B + ' × ' + I + ' × ' + L + ' × ' + sf(Math.sin(th * Math.PI / 180), 4) + '.', '<b>F = ' + ans + '</b>' + (at90 ? '; right-hand rule (fingers along B, thumb along I): force is <b>' + dirTxt + '</b>.' : '.')],
        solution: '<b>Answer: ' + ans + (at90 ? ', ' + dirTxt : '') + '</b>',
        criteria: [['States F = BIL sin θ with the correct angle', 1], ['Correct substitution (all quantities in SI units)', 1], ['Correct magnitude (' + ans + ')' + (at90 ? ' and direction' : '') + ' with unit', 1]],
        figure: { type: 'wire_in_field', spec: { currentA: I, fieldT: B, lengthM: L, angleDeg: th, direction: dir } } });
    });
  }
});

var trap = Object.assign({ id: 'trapezium_rule', topic: 'Electromagnetic Induction', dotPoint: 'p6b-t1-1' }, base, {
  generate: function (rng, n) {
    return fill('trapezium_rule', rng, n, function (r, id) {
      var top = r.pick([3, 4]), xs = [], i;
      while (xs.length < 4) { var v = r.step(0, top, 0.5); if (xs.indexOf(v) < 0) xs.push(v); }
      xs.sort(function (a, b) { return a - b; });
      var g = xs.map(function () { return r.step(0.5, 2.5, 0.1); }), f = g.map(function (v) { return +(v + r.step(0.5, 3, 0.1)).toFixed(1); });
      var h = f.map(function (v, k) { return Math.round(v * 10) - Math.round(g[k] * 10); }), A10 = 0, parts = [];
      for (i = 0; i < 3; i++) { var w = Math.round((xs[i + 1] - xs[i]) * 10); A10 += w * (h[i] + h[i + 1]) / 2; parts.push('(' + (w / 10) + ')(' + h[i] / 10 + ' + ' + h[i + 1] / 10 + ')/2'); }
      var area = A10 / 100, ans = area.toFixed(3);
      var cell = 'style="border:1px solid var(--line2,#444);padding:4px 12px;text-align:center"', head = 'style="border:1px solid var(--line2,#444);padding:4px 12px;text-align:left;background:var(--panel2,#1a1f2b);font-weight:600"';
      function row(l, a) { return '<tr><th ' + head + '>' + l + '</th>' + a.map(function (v) { return '<td ' + cell + '>' + v + '</td>'; }).join('') + '</tr>'; }
      var tbl = '<div style="overflow-x:auto;margin:8px 0"><table style="border-collapse:collapse;min-width:260px">' + row('x', xs) + row('f(x)', f) + row('g(x)', g) + '</table></div>';
      return S.makeQuestion({ id: id, subject: 'physics', module: MOD, topic: 'Electromagnetic Induction', dotPoint: 'p6b-t1-1', family: 'trapezium_rule', marks: 4,
        stem: 'The values of two functions, f(x) and g(x), are given in the table below. Over this interval f(x) &gt; g(x), so the curves enclose a region between them.' + tbl + 'Use the trapezium rule with the three strips given by these four x-values to estimate the area between the curves. Give your answer to 3 decimal places.',
        params: { x: xs, f: f, g: g, strips: 3 }, answer: { value: area, unit: 'square units', text: ans },
        steps: ['Height of the region at each x: h = f − g = ' + h.map(function (v) { return v / 10; }).join(', ') + '.', 'Each strip: ½ × width × (h<sub>left</sub> + h<sub>right</sub>) (widths are unequal).', 'Area ≈ ' + parts.join(' + ') + '.', '<b>Area ≈ ' + ans + '</b> square units.'],
        solution: '<b>Answer: ' + ans + '</b>',
        criteria: [['Uses trapezium rule on h = f − g (or integrates each curve and subtracts)', 1], ['Correct strip widths and function values substituted', 2], ['Correct answer (' + ans + ')', 1]],
        figure: { type: 'trapezium_rule', spec: { x: xs, f: f, g: g, strips: 3 } } });
    });
  }
});
module.exports = [faraday, wire, trap];
