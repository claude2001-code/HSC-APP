/* Module 6 families. Every number is computed here from params; nothing is looked up or LLM-written. */
'use strict';
var S = require('../schema.js');
var MOD = 'Module 6: Electromagnetism';
function sf(v, d) { return Number(v).toPrecision(d || 3); }
/* tag = 's<seed>': part of every id, so regenerating with another seed never reuses an id (saved self-marks/SRS stay attached to the right question) */
function fill(fam, rng, n, tag, make) {
  var out = [], seen = {}, tries = 0;
  while (out.length < n && tries++ < n * 200) {
    var q = make(rng, 'G:' + tag + ':' + fam + ':' + (out.length + 1)), k = S.dedupeKey(q);
    if (!seen[k]) { seen[k] = 1; out.push(q); }
  }
  return out;
}
var base = { subject: 'physics', module: MOD, moduleId: 'p6' };

var faraday = Object.assign({ id: 'faraday_coil', topic: 'Electromagnetic Induction', dotPoint: 'p6b-t1-2' }, base, {
  generate: function (rng, n, tag) {
    return fill('faraday_coil', rng, n, tag, function (r, id) {
      var N = r.step(20, 120, 5), A = r.int(4, 30), dBdt = r.step(0.05, 0.8, 0.05), dt = r.step(5, 100, 5);
      var dB = +(dBdt * dt).toFixed(3), Am2 = A * 1e-4, emf = N * Am2 * dBdt, mV = emf * 1000, ans = sf(mV) + ' mV';
      return S.makeQuestion({ id: id, subject: 'physics', module: MOD, topic: 'Electromagnetic Induction', dotPoint: 'p6b-t1-2', family: 'faraday_coil', marks: 3,
        stem: 'A flat coil of ' + N + ' turns and cross-sectional area ' + A + ' cm² is placed with its plane perpendicular to a uniform magnetic field. The field is increased steadily by ' + dB + ' mT in ' + dt + ' ms. Calculate the magnitude of the average emf induced in the coil.',
        params: { turns: N, areaCm2: A, dBdt: dBdt, dtMs: dt }, answer: { value: +mV.toPrecision(3), unit: 'mV', text: ans },
        steps: ['ε = −N ΔΦ/Δt = −N A ΔB cos θ / Δt. The plane is perpendicular to B, so the coil’s normal is parallel to B: θ = 0°, cos θ = 1.',
          'A = ' + A + ' cm² = ' + A + ' × 10⁻⁴ m² = ' + sf(Am2) + ' m².',
          'ΔB/Δt = ' + dB + ' mT ÷ ' + dt + ' ms = ' + dBdt + ' T s⁻¹.',
          '|ε| = ' + N + ' × ' + sf(Am2) + ' × ' + dBdt + ' = <b>' + sf(emf) + ' V = ' + ans + '</b> (the minus sign means it opposes the increase: Lenz).'],
        solution: '<b>Answer: ' + ans + '</b>',
        criteria: [['Faraday’s law with Φ = BA cos θ', 1], ['Area in m², rate of change in T s⁻¹', 1], ['Correct magnitude with unit', 1]],
        figure: { type: 'coil_in_field', spec: { turns: N, areaCm2: A, dBdt: dBdt, angleDeg: 0 } } });
    });
  }
});

var wire = Object.assign({ id: 'magnetic_force_wire', topic: 'The Motor Effect', dotPoint: 'p6a-t2-1' }, base, {
  generate: function (rng, n, tag) {
    return fill('magnetic_force_wire', rng, n, tag, function (r, id) {
      var I = r.int(1, 12), B = r.step(0.05, 0.6, 0.05), L = r.step(0.1, 1.2, 0.1), th = r.pick([30, 45, 60, 90]), dir = r.pick(['forward', 'reverse']);
      var F = B * I * L * Math.sin(th * Math.PI / 180), ans = sf(F) + ' N', at90 = th === 90, dirTxt = dir === 'forward' ? 'into the page' : 'out of the page';
      var cur = at90 ? (dir === 'forward' ? 'up the page' : 'down the page') : (dir === 'forward' ? 'from the lower left to the upper right' : 'from the upper right to the lower left');
      return S.makeQuestion({ id: id, subject: 'physics', module: MOD, topic: 'The Motor Effect', dotPoint: 'p6a-t2-1', family: 'magnetic_force_wire', marks: 3,
        stem: 'A straight wire of length ' + L + ' m carries a current of ' + I + ' A ' + cur + ' in a uniform magnetic field of ' + B + ' T directed left to right across the page. ' + (at90 ? 'The wire is perpendicular to the field. ' : 'The wire makes an angle of ' + th + '° with the field. ') + 'Calculate the magnitude of the force on the wire' + (at90 ? ' and state its direction.' : '.'),
        params: { currentA: I, fieldT: B, lengthM: L, angleDeg: th, direction: dir }, answer: { value: +F.toPrecision(3), unit: 'N', text: ans + (at90 ? ', ' + dirTxt : '') },
        steps: ['F = B I L sin θ, θ = angle between the current and B.', 'F = ' + B + ' × ' + I + ' × ' + L + ' × sin ' + th + '° = <b>' + ans + '</b>' + (at90 ? '.' : '.'), at90 ? 'Right-hand rule (fingers along B, thumb along I): force is <b>' + dirTxt + '</b>.' : 'Direction is perpendicular to both I and B (into or out of the page).'].slice(0, at90 ? 3 : 2),
        solution: '<b>Answer: ' + ans + (at90 ? ', ' + dirTxt : '') + '</b>',
        criteria: [['F = BIL sin θ with the correct angle', 1], ['Correct substitution in SI units', 1], ['Correct magnitude' + (at90 ? ' and direction' : '') + ' with unit', 1]],
        figure: { type: 'wire_in_field', spec: { currentA: I, fieldT: B, lengthM: L, angleDeg: th, direction: dir } } });
    });
  }
});
module.exports = [faraday, wire];
