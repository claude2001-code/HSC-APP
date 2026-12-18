/* Live experiments: optional extra simulations shown under a dot point's static visual.
   HSC.exp['<pointId>'] = function(root, H){...}. Rendered by app.js initVisual. Local canvas only, no libraries.
   Same style as the equilibrium simulation in js/mods/chemistry/c5.js. */
(function(){
  var E = HSC.exp = HSC.exp || {};
  function rnd(a, b){ return a + Math.random()*(b-a); }
  function gauss(){ var u = 0, v = 0; while (!u) u = Math.random(); while (!v) v = Math.random(); return Math.sqrt(-2*Math.log(u))*Math.cos(6.2831853*v); }
  function pal(H){ var o = {}; ['c1','c2','c3','c4','c5','c6','fg','fg2','muted','accent','line2','bad','good'].forEach(function(k){ o[k] = H.colors[k]; }); return o; }
  function ylab(cv, ax, txt){ var x = cv.ctx; x.save(); x.fillStyle = '#8ba0be'; x.font = '12px system-ui'; x.textAlign = 'center'; x.translate(ax.pad.l - 40, (ax.pad.t + cv.h - ax.pad.b)/2); x.rotate(-Math.PI/2); x.fillText(txt, 0, 0); x.restore(); }
  function lab(root, H, title, note){
    var d = H.el('div',{'class':'exp'}, root); H.el('div',{'class':'exp-h'}, d, 'Live experiment · ' + title);
    if (note) H.caption(d, note); return d;
  }
  /* rolling time graph: series [{label,color}], push(t, [values], markLabel) */
  function trace(root, H, o){
    var cv = H.canvas(root, 720, o.h||150), hist = [], win = o.win||20;
    return {
      clear: function(){ hist = []; },
      push: function(t, v, m){ hist.push({t:t, v:v, m:m}); while (hist.length && hist[0].t < t - win) hist.shift(); },
      draw: function(){
        cv.clear(); if (!hist.length) return;
        var t1 = Math.max(win, hist[hist.length-1].t), t0 = t1 - win, ym = o.ymax || 0;
        if (!ym){ hist.forEach(function(h){ h.v.forEach(function(v){ if (v > ym) ym = v; }); }); ym = Math.max(ym*1.15, 1e-3); }
        var ax = H.axes(cv, {x0:0, x1:win, y0:0, y1:ym, xlabel:o.xlabel||'time →', ylabel:o.ylabel, xfmt:function(){ return ''; }, yfmt:function(v){ return H.fmt(v,2); }}), ctx = cv.ctx;
        hist.forEach(function(h){ if (h.m){ var x = ax.X(h.t - t0); ctx.save(); ctx.strokeStyle = H.colors.c5; ctx.setLineDash([4,4]); ctx.beginPath(); ctx.moveTo(x, ax.pad.t); ctx.lineTo(x, cv.h-ax.pad.b); ctx.stroke(); ctx.setLineDash([]); ctx.fillStyle = H.colors.c5; ctx.font = '11px system-ui'; ctx.textAlign = 'left'; ctx.fillText(h.m, x+4, ax.pad.t+12); ctx.restore(); } });
        var used = [];
        o.series.forEach(function(s, k){
          ctx.save(); ctx.strokeStyle = s.color; ctx.lineWidth = 2.2; ctx.beginPath();
          hist.forEach(function(h, j){ var x = ax.X(h.t - t0), y = ax.Y(Math.min(h.v[k], ym)); if (j) ctx.lineTo(x, y); else ctx.moveTo(x, y); });
          ctx.stroke(); var last = hist[hist.length-1]; ctx.fillStyle = s.color; ctx.font = 'bold 12px system-ui'; ctx.textAlign = 'right';
          var ly = ax.Y(Math.min(last.v[k], ym)) - 6; used.forEach(function(u){ if (Math.abs(u-ly) < 14) ly = u + 14; }); used.push(ly);
          ctx.fillText(s.label, cv.w - 20, ly); ctx.restore();
        });
      }
    };
  }

  /* ================= PHYSICS ================= */

  // Module 6: charged particles in crossed E and B fields (velocity selector)
  E['p6a-t1-6'] = function(root, H){
    var d = lab(root, H, 'velocity selector', 'Fire charged particles into crossed fields. The electric force and the magnetic force both act on the particle: only one speed lets them cancel. Scaled units, q/m = 1 for the light particle.');
    var K = pal(H), cv = H.canvas(d, 720, 260), c = H.controls(d), ro = H.readout(d);
    var v0 = 120, B = 1, Ef = 120, q = 1, m = 1, ps = [], acc = 0, fired = 0, passed = 0;
    function reset(){ ps = []; fired = 0; passed = 0; }
    H.slider(c, {label:'speed <span class="v1">v</span>', min:40, max:300, step:5, value:v0, unit:'m/s', color:K.c1, onInput:function(v){ v0 = v; reset(); }});
    H.slider(c, {label:'<span class="v2">B</span> field', min:0, max:2, step:0.1, value:B, unit:'T', color:K.c2, onInput:function(v){ B = v; reset(); }});
    H.slider(c, {label:'<span class="v3">E</span> field', min:0, max:300, step:10, value:Ef, unit:'V/m', color:K.c3, onInput:function(v){ Ef = v; reset(); }});
    H.toggle(c, {label:'Charge', options:[{value:1,label:'Positive'},{value:-1,label:'Negative'}], value:1, onChange:function(v){ q = v; reset(); }});
    H.toggle(c, {label:'Mass', options:[{value:1,label:'Light'},{value:4,label:'Heavy (4×)'}], value:1, onChange:function(v){ m = v; reset(); }});
    H.loop(d, function(t, dt){
      acc += dt; if (acc > 0.45){ acc = 0; ps.push({x:120, y:0, vx:v0, vy:0, tr:[], done:0}); fired++; }
      var n = 8, h = dt/n, i, s;
      ps.forEach(function(p){
        if (p.done) return;
        for (s = 0; s < n; s++){
          var inF = p.x >= 120 && p.x <= 600, ax = 0, ay = 0;
          if (inF){ ax = (q/m)*(-B*p.vy); ay = (q/m)*(B*p.vx - Ef); }
          p.vx += ax*h; p.vy += ay*h; p.x += p.vx*h; p.y += p.vy*h;
          if (p.x >= 640 && !p.hit){ p.hit = 1; if (Math.abs(p.y) < 9){ passed++; p.ok = 1; } else { p.done = 1; } }
          if (p.x > 705 || Math.abs(p.y) > 125) p.done = 1;
        }
        p.tr.push([p.x, p.y]); if (p.tr.length > 140) p.tr.shift();
      });
      ps = ps.filter(function(p){ return !p.done; });
      var ctx = cv.ctx; cv.clear();
      ctx.fillStyle = '#16202f'; ctx.fillRect(120, 14, 480, 8); ctx.fillRect(120, 238, 480, 8);
      ctx.fillStyle = K.fg2; ctx.font = '12px system-ui'; ctx.textAlign = 'left'; ctx.fillText('+ plate', 126, 12); ctx.fillText('− plate', 126, 258);
      ctx.fillStyle = K.c3; ctx.font = '13px system-ui'; ctx.fillText('E ↓', 580, 42);
      ctx.fillStyle = 'rgba(139,160,190,.45)'; ctx.font = '15px system-ui'; ctx.textAlign = 'center';
      for (i = 160; i < 600; i += 48) for (var j = 56; j < 220; j += 40) ctx.fillText('×', i, j+5);
      ctx.fillStyle = K.c2; ctx.textAlign = 'left'; ctx.font = '13px system-ui'; ctx.fillText('B into page', 130, 232);
      ctx.fillStyle = K.fg2; ctx.fillRect(636, 0, 6, 121); ctx.fillRect(636, 139, 6, 121);
      ctx.fillStyle = K.muted; ctx.fillText('slit', 648, 134);
      ps.forEach(function(p){
        ctx.strokeStyle = q > 0 ? K.c1 : K.c2; ctx.globalAlpha = 0.45; ctx.lineWidth = 1.6; ctx.beginPath();
        p.tr.forEach(function(a, k){ if (k) ctx.lineTo(a[0], 130 - a[1]); else ctx.moveTo(a[0], 130 - a[1]); }); ctx.stroke(); ctx.globalAlpha = 1;
        if (!p.done){ ctx.fillStyle = q > 0 ? K.c1 : K.c2; ctx.beginPath(); ctx.arc(p.x, 130 - p.y, m > 1 ? 6 : 4, 0, 7); ctx.fill(); }
      });
      var vs = B > 0 ? Ef/B : Infinity;
      ro.innerHTML = 'Straight-line speed <span class="v1">v</span> = <span class="v3">E</span>/<span class="v2">B</span> = ' + (B > 0 ? H.fmt(vs,3) + ' m/s' : 'undefined (B = 0)') + ' · your speed = ' + v0 + ' m/s · ' + (fired > 0 ? passed + ' of ' + fired + ' fired passed through the slit' : '') + '\n' +
        (B > 0 && Math.abs(v0 - vs) < 6 ? 'Forces cancel (qE = qvB), so the path is straight. This does not depend on the charge or the mass.' : (v0 > vs ? 'Too fast: magnetic force qvB is bigger than qE.' : 'Too slow: electric force qE is bigger than qvB.'));
    });
  };

  // Module 7: photoelectric effect
  E['p7b-t1-2'] = function(root, H){
    var d = lab(root, H, 'photoelectric effect', 'Each photon gives all of its energy hf to one electron. Change frequency and intensity separately and watch what each one controls.');
    var K = pal(H), cv = H.canvas(d, 720, 250), c = H.controls(d), ro = H.readout(d);
    var MET = {Na:{n:'Sodium', w:2.28}, Zn:{n:'Zinc', w:4.3}, Pt:{n:'Platinum', w:5.65}};
    var met = 'Na', f = 5, I = 4, ph = [], el = [], acc = 0, cnt = [], rate = 0;
    H.slider(c, {label:'frequency <span class="v1">f</span>', min:3, max:16, step:0.1, value:f, unit:'×10¹⁴ Hz', color:K.c1, onInput:function(v){ f = v; }});
    H.slider(c, {label:'intensity (photons per second)', min:1, max:10, step:1, value:I, color:K.c3, onInput:function(v){ I = v; }});
    H.toggle(c, {label:'Metal', options:[{value:'Na',label:'Sodium'},{value:'Zn',label:'Zinc'},{value:'Pt',label:'Platinum'}], value:met, onChange:function(v){ met = v; }});
    function col(){ if (f < 4.3) return '#9a7b7b'; if (f > 7.5) return '#c9b3ff'; return 'hsl(' + Math.round((f-4.3)/3.2*270) + ',90%,62%)'; }
    H.loop(d, function(t, dt){
      var W = MET[met].w, Eph = 0.4136*f, KE = Math.max(0, Eph - W), ctx = cv.ctx, i;
      acc += dt*I*1.6; while (acc >= 1){ acc -= 1; ph.push({x:rnd(10,150), y:-6, c:col()}); }
      ph.forEach(function(p){ p.x += 150*dt; p.y += 200*dt; if (p.y >= 232){ p.dead = 1; if (KE > 0){ var sp = 70 + 60*Math.sqrt(KE*rnd(0.35,1)), a = rnd(-0.9, 0.6); el.push({x:p.x, y:232, vx:sp*Math.sin(a+0.6), vy:-sp*Math.cos(a+0.6), life:1.6}); cnt.push(t); } } });
      ph = ph.filter(function(p){ return !p.dead; });
      el.forEach(function(e){ e.x += e.vx*dt; e.y += e.vy*dt; e.life -= dt; }); el = el.filter(function(e){ return e.life > 0 && e.x < 395; });
      while (cnt.length && cnt[0] < t - 2) cnt.shift(); rate = cnt.length/2;
      cv.clear(); ctx.fillStyle = '#2a3446'; ctx.fillRect(10, 232, 380, 10); ctx.fillStyle = K.muted; ctx.font = '12px system-ui'; ctx.textAlign = 'left'; ctx.fillText(MET[met].n + ' surface', 14, 226);
      ph.forEach(function(p){ ctx.strokeStyle = p.c; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(p.x - 5, p.y - 7); ctx.stroke(); });
      el.forEach(function(e){ ctx.fillStyle = K.c2; ctx.globalAlpha = Math.min(1, e.life*2); ctx.beginPath(); ctx.arc(e.x, e.y, 3.5, 0, 7); ctx.fill(); ctx.globalAlpha = 1; });
      ctx.fillStyle = K.fg2; ctx.fillText('photons in', 14, 18); ctx.fillStyle = K.c2; ctx.fillText('● electrons out', 300, 18);
      var ax = H.axes(cv, {x0:3, x1:16, y0:0, y1:8, pad:{l:440,r:14,t:20,b:38}, xlabel:'frequency (×10¹⁴ Hz)', xticks:13, yfmt:function(v){ return H.fmt(v,2); }}); ylab(cv, ax, 'KE max (eV)');
      Object.keys(MET).forEach(function(k){ ax.plot(function(x){ return Math.max(0, 0.4136*x - MET[k].w); }, k === met ? K.c4 : '#2b3a52', k === met ? 2.6 : 1.5); });
      ctx.fillStyle = col(); ctx.beginPath(); ctx.arc(ax.X(f), ax.Y(KE), 6, 0, 7); ctx.fill();
      ro.innerHTML = 'photon energy <span class="v1">hf</span> = ' + H.fmt(Eph,3) + ' eV · work function <span class="v2">φ</span> = ' + W + ' eV · <span class="v3">KE<sub>max</sub></span> = ' + (KE > 0 ? H.fmt(KE,3) + ' eV' : '0 (no emission)') + ' · electrons/s ≈ ' + H.fmt(rate,2) + '\n' +
        (KE > 0 ? 'Brighter light = more photons = more electrons per second, but the same KE<sub>max</sub>. Higher f raises KE<sub>max</sub>.' : 'hf < φ: no single photon has enough energy, so nothing is emitted, however intense the light.');
    });
  };

  // Module 8: radioactive decay and half-life
  E['p8b-t1-2'] = function(root, H){
    var d = lab(root, H, 'half-life of a nuclear sample', 'Each nucleus decays at random. Watch a small and a large sample follow the same smooth law.');
    var K = pal(H), cv = H.canvas(d, 720, 260), c = H.controls(d), ro = H.readout(d);
    var N0 = 100, T = 3, nuc = [], t = 0, hist = [], prev = [];
    function reset(keep){ if (keep && hist.length > 2) { prev.unshift(hist); prev = prev.slice(0, 2); } else if (!keep) prev = []; nuc = []; for (var i = 0; i < N0; i++) nuc.push(1); hist = [[0, N0]]; t = 0; }
    H.slider(c, {label:'half-life <span class="v1">T<sub>½</sub></span>', min:1, max:6, step:0.5, value:T, unit:'s', color:K.c1, onInput:function(v){ T = v; reset(false); }});
    H.slider(c, {label:'sample size <span class="v2">N<sub>0</sub></span>', choices:['25','100','400'], min:0, value:1, color:K.c2, onInput:function(v){ N0 = [25,100,400][v]; reset(false); }});
    H.button(c, '↺ Run again', function(){ reset(true); });
    reset(false);
    H.loop(d, function(tt, dt){
      var X1 = 5*T, ctx = cv.ctx, i, alive = 0;
      if (t < X1){ t += dt; var p = 1 - Math.pow(2, -dt/T); for (i = 0; i < N0; i++) if (nuc[i] === 1 && Math.random() < p) nuc[i] = t; hist.push([t, 0]); }
      for (i = 0; i < N0; i++) if (nuc[i] === 1) alive++;
      if (hist.length) hist[hist.length-1][1] = alive;
      cv.clear(); var cols = Math.ceil(Math.sqrt(N0*1.35)), rows = Math.ceil(N0/cols), cs = Math.min(380/cols, 230/rows), r = Math.max(1.8, cs*0.32);
      for (i = 0; i < N0; i++){ var cx = 20 + (i % cols)*cs + cs/2, cy = 16 + Math.floor(i/cols)*cs + cs/2; ctx.beginPath(); ctx.arc(cx, cy, r, 0, 7); ctx.fillStyle = nuc[i] === 1 ? K.c1 : (t - nuc[i] < 0.35 ? K.c3 : '#243044'); ctx.fill(); }
      var ax = H.axes(cv, {x0:0, x1:X1, y0:0, y1:N0, pad:{l:450,r:14,t:16,b:38}, xlabel:'time (s)', xfmt:function(v){ return H.fmt(v,2); }, yfmt:function(v){ return Math.round(v); }}); ylab(cv, ax, 'undecayed nuclei');
      ax.plot(function(x){ return N0*Math.pow(2, -x/T); }, K.muted, 1.6);
      prev.forEach(function(h){ ctx.strokeStyle = '#3a4b66'; ctx.lineWidth = 1.4; ctx.beginPath(); h.forEach(function(a, k){ if (k) ctx.lineTo(ax.X(a[0]), ax.Y(a[1])); else ctx.moveTo(ax.X(a[0]), ax.Y(a[1])); }); ctx.stroke(); });
      ctx.strokeStyle = K.c1; ctx.lineWidth = 2.4; ctx.beginPath(); hist.forEach(function(a, k){ if (k) ctx.lineTo(ax.X(a[0]), ax.Y(a[1])); else ctx.moveTo(ax.X(a[0]), ax.Y(a[1])); }); ctx.stroke();
      ctx.fillStyle = K.muted; ctx.font = '11px system-ui'; ctx.textAlign = 'left'; ctx.fillText('grey line: N₀·2^(−t/T½)', ax.X(X1*0.45), ax.Y(N0*0.9));
      var half = Math.round(100*alive/N0);
      ro.innerHTML = 't = ' + H.fmt(t,3) + ' s = ' + H.fmt(t/T,2) + ' half-lives · undecayed ' + alive + ' of ' + N0 + ' (' + half + '%) · law predicts ' + H.fmt(100*Math.pow(2, -t/T), 3) + '%\n' + (N0 < 50 ? 'Small sample: the count wobbles around the law. You cannot say which nucleus goes next.' : 'Large sample: the average behaviour is very close to the exponential law, even though each decay is random.');
    });
  };

  /* ================= CHEMISTRY ================= */

  // Module 5: Le Chatelier on the NO2/N2O4 gas equilibrium
  E['c5a-t2-1'] = function(root, H){
    var d = lab(root, H, 'NO₂ ⇌ N₂O₄ in a syringe', '2NO₂ (brown) ⇌ N₂O₄ (colourless), exothermic forwards. Heat the gas or push the plunger in and watch the system respond; the dashed marks show when you changed something.');
    var K = pal(H), cv = H.canvas(d, 720, 230), c = H.controls(d), ro = H.readout(d);
    var gr = trace(d, H, {h:150, win:30, ylabel:'particles', ymax:40, series:[{label:'NO₂', color:'#c0763a'},{label:'N₂O₄', color:K.c1}]});
    var T = 300, W = 340, P = [], t = 0, mk = null, acc = 0, qs = 0, HGT = 214;
    function init(){ P = []; for (var i = 0; i < 36; i++) P.push(mono(rnd(12,W-12), rnd(12,HGT-12))); t = 0; gr.clear(); }
    function mono(x, y){ var s = 36*Math.sqrt(T/300); return {x:x, y:y, vx:gauss()*s, vy:gauss()*s, d:0}; }
    H.slider(c, {label:'temperature <span class="v3">T</span>', min:250, max:450, step:5, value:T, unit:'K', color:K.c3, onInput:function(v){ mk = (v > T ? 'T ↑ ' : 'T ↓ ') + v + ' K'; T = v; var s = Math.sqrt(T/300); P.forEach(function(p){ var f = (p.d ? 0.6 : 1)*36*s/Math.max(8, Math.hypot(p.vx, p.vy)/1.25); p.vx *= f; p.vy *= f; }); }});
    H.slider(c, {label:'volume (plunger)', min:150, max:380, step:5, value:W, color:K.c1, onInput:function(v){ mk = v < W ? 'compress' : 'expand'; W = v; P.forEach(function(p){ p.x = Math.min(p.x, W-10); }); }});
    init();
    H.loop(d, function(tt, dt){
      t += dt; var ctx = cv.ctx, i, j, kd = 0.5*Math.exp(2600*(1/300 - 1/T)), n1 = 0, n2 = 0, born = [];
      P.forEach(function(p){ var r = p.d ? 8 : 4.5; p.x += p.vx*dt; p.y += p.vy*dt; if (p.x < r){ p.x = r; p.vx = Math.abs(p.vx); } if (p.x > W-r){ p.x = W-r; p.vx = -Math.abs(p.vx); } if (p.y < r){ p.y = r; p.vy = Math.abs(p.vy); } if (p.y > HGT-r){ p.y = HGT-r; p.vy = -Math.abs(p.vy); } });
      for (i = 0; i < P.length; i++){ var a = P[i]; if (a.dead) continue;
        if (a.d){ if (Math.random() < 1 - Math.exp(-kd*dt)){ a.dead = 1; var s = 36*Math.sqrt(T/300), th = rnd(0, 6.28); [1,-1].forEach(function(sg){ var m = mono(a.x + sg*6*Math.cos(th), a.y + sg*6*Math.sin(th)); m.vx = a.vx + sg*s*Math.cos(th); m.vy = a.vy + sg*s*Math.sin(th); m.flash = 0.3; born.push(m); }); } continue; }
        for (j = i+1; j < P.length; j++){ var b = P[j]; if (b.dead || b.d) continue; if (Math.hypot(a.x-b.x, a.y-b.y) < 11 && Math.random() < 1 - Math.exp(-40*dt)){ a.dead = b.dead = 1; var nd = mono((a.x+b.x)/2, (a.y+b.y)/2); nd.d = 1; nd.vx = (a.vx+b.vx)*0.35; nd.vy = (a.vy+b.vy)*0.35; nd.flash = 0.3; born.push(nd); break; } } }
      P = P.filter(function(p){ return !p.dead; }).concat(born);
      cv.clear(); ctx.fillStyle = '#131c2a'; ctx.fillRect(2, 2, W, HGT); ctx.strokeStyle = K.fg2; ctx.lineWidth = 2; ctx.strokeRect(2, 2, W, HGT);
      ctx.fillStyle = K.fg2; ctx.fillRect(W+2, 2, 8, HGT); ctx.fillRect(W+10, HGT/2 - 3, 60, 6);
      P.forEach(function(p){ if (p.flash > 0) p.flash -= dt; if (p.d) n2++; else n1++; ctx.beginPath(); ctx.arc(p.x+2, p.y+2, p.d ? 8 : 4.5, 0, 7); ctx.fillStyle = p.d ? K.c1 : '#c0763a'; ctx.fill(); if (p.flash > 0){ ctx.strokeStyle = '#fff'; ctx.lineWidth = 1; ctx.stroke(); } });
      var Q = (n2/(W*HGT/1e4)) / Math.pow(n1/(W*HGT/1e4), 2); if (isFinite(Q)) qs = qs ? qs*0.98 + Q*0.02 : Q;
      var al = 0.08 + 0.85*(n1/(n1 + 2*n2 + 0.001)); ctx.fillStyle = 'rgba(190,100,30,' + al.toFixed(2) + ')'; ctx.fillRect(480, 30, 200, 100); ctx.strokeStyle = K.fg2; ctx.lineWidth = 1.4; ctx.strokeRect(480, 30, 200, 100);
      ctx.fillStyle = K.muted; ctx.font = '12px system-ui'; ctx.textAlign = 'left'; ctx.fillText('colour you would see', 480, 22); ctx.fillText('darker brown = more NO₂', 480, 150);
      ctx.fillStyle = '#c0763a'; ctx.fillText('● NO₂ (brown)', 480, 180); ctx.fillStyle = K.c1; ctx.fillText('● N₂O₄ (colourless)', 480, 200);
      acc += dt; if (acc > 0.1){ acc = 0; gr.push(t, [n1, n2], mk); mk = null; gr.draw(); }
      ro.innerHTML = 'NO₂ = <b style="color:#c0763a">' + n1 + '</b> · N₂O₄ = <b style="color:' + K.c1 + '">' + n2 + '</b> · Q ∝ [N₂O₄]/[NO₂]² = ' + H.fmt(qs,3) + ' (settles near K for the current T)\nHigher T favours the endothermic reverse reaction (more NO₂, K falls). A smaller volume favours the side with fewer gas particles (N₂O₄), but the extra NO₂ colour appears first as the gas is squeezed.';
    });
  };

  // Module 5: collision theory, rate
  E['c5a-t1-4'] = function(root, H){
    var d = lab(root, H, 'collisions and rate', 'A + B collisions only react when the particles have at least the activation energy and meet in a suitable orientation. Change T, concentration or add a catalyst and compare effective collisions per second.');
    var K = pal(H), cv = H.canvas(d, 720, 230), c = H.controls(d), ro = H.readout(d);
    var gr = trace(d, H, {h:140, win:25, ylabel:'per second', series:[{label:'all collisions', color:K.muted},{label:'effective', color:K.c3}]});
    var T = 300, n = 40, cat = false, P = [], t = 0, acc = 0, tot = 0, eff = 0, sa = 0, se = 0, mk = null, cT = 0, cE = 0;
    function sd(){ return 40*Math.sqrt(T/300); }
    function add(){ P.push({x:rnd(10,350), y:rnd(10,220), vx:gauss()*sd(), vy:gauss()*sd(), a:P.length % 2 === 0, fl:0}); }
    for (var i = 0; i < n; i++) add();
    H.slider(c, {label:'temperature <span class="v1">T</span>', min:250, max:450, step:5, value:T, unit:'K', color:K.c1, onInput:function(v){ mk = 'T = ' + v + ' K'; var f = Math.sqrt(v/T); T = v; P.forEach(function(p){ p.vx *= f; p.vy *= f; }); }});
    H.slider(c, {label:'particles (concentration)', min:20, max:70, step:2, value:n, color:K.c2, onInput:function(v){ mk = 'n = ' + v; n = v; while (P.length < n) add(); while (P.length > n) P.pop(); }});
    H.toggle(c, {label:'Catalyst', options:[{value:false,label:'None'},{value:true,label:'Added'}], value:false, onChange:function(v){ cat = v; mk = v ? 'catalyst' : 'no catalyst'; }});
    H.loop(d, function(tt, dt){
      t += dt; var ctx = cv.ctx, Ea = cat ? 6500 : 14000, i, j, nc = 0, ne = 0;
      P.forEach(function(p){ p.x += p.vx*dt; p.y += p.vy*dt; if (p.x < 6){ p.x = 6; p.vx = Math.abs(p.vx); } if (p.x > 354){ p.x = 354; p.vx = -Math.abs(p.vx); } if (p.y < 6){ p.y = 6; p.vy = Math.abs(p.vy); } if (p.y > 224){ p.y = 224; p.vy = -Math.abs(p.vy); } p.fl = Math.max(0, p.fl - dt); });
      for (i = 0; i < P.length; i++) for (j = i+1; j < P.length; j++){
        var a = P[i], b = P[j], dx = b.x - a.x, dy = b.y - a.y, r2 = dx*dx + dy*dy;
        if (r2 < 100 && r2 > 0){ var rvx = b.vx - a.vx, rvy = b.vy - a.vy, along = rvx*dx + rvy*dy; if (along < 0){
          var E2 = rvx*rvx + rvy*rvy, sc = along/r2; a.vx += sc*dx; a.vy += sc*dy; b.vx -= sc*dx; b.vy -= sc*dy;
          if (a.a !== b.a){ nc++; if (E2 >= Ea && Math.random() < 0.5){ ne++; a.fl = b.fl = 0.3; } } } } }
      cT += nc; cE += ne;
      cv.clear(); ctx.strokeStyle = K.fg2; ctx.lineWidth = 2; ctx.strokeRect(2, 2, 356, 226);
      P.forEach(function(p){ ctx.beginPath(); ctx.arc(p.x, p.y, p.fl > 0 ? 6.5 : 4.5, 0, 7); ctx.fillStyle = p.a ? K.c1 : K.c2; ctx.fill(); if (p.fl > 0){ ctx.strokeStyle = '#fff'; ctx.lineWidth = 1; ctx.stroke(); } });
      if (dt > 0){ sa = sa*0.985 + (nc/dt)*0.015; se = se*0.985 + (ne/dt)*0.015; }
      var bx = 400; ctx.font = '13px system-ui'; ctx.textAlign = 'left'; ctx.fillStyle = K.fg; ctx.fillText('A–B collisions per second', bx, 26);
      [[sa, K.muted, 'all collisions'], [se, K.c3, 'effective (energy ≥ Eₐ and right orientation)']].forEach(function(b, k){ var y = 40 + k*58; ctx.fillStyle = '#1a2333'; ctx.fillRect(bx, y, 290, 22); ctx.fillStyle = b[1]; ctx.fillRect(bx, y, Math.min(290, b[0]*2.2), 22); ctx.fillStyle = K.fg2; ctx.font = '12px system-ui'; ctx.fillText(b[2] + ': ' + b[0].toFixed(1), bx, y + 38); });
      ctx.fillStyle = K.c5; ctx.fillText('Activation energy ' + (cat ? 'LOWERED by catalyst' : 'barrier: high') + ' → ' + Math.round(100*se/(sa || 1)) + '% of collisions react', bx, 180);
      acc += dt; if (acc > 0.1){ acc = 0; gr.push(t, [sa, se], mk); mk = null; gr.draw(); }
      ro.innerHTML = 'Rate ∝ effective collisions per second = ' + H.fmt(se,3) + ' s⁻¹ · overall ' + (cT ? Math.round(100*cE/cT) : 0) + '% of collisions effective since start\nMore T: more particles above E<sub>a</sub> and more collisions. More particles: more collisions per second. Catalyst: lower E<sub>a</sub>, so more collisions are effective.';
    });
  };

  // Module 6: titration, live
  E['c6b-t1-2'] = function(root, H){
    var d = lab(root, H, 'run a titration', 'Open the tap and add 0.100 M NaOH to 25.0 mL of 0.100 M acid. The curve builds as you go, and the indicator colour comes from the real pH.');
    var K = pal(H), cv = H.canvas(d, 720, 300), c = H.controls(d), ro = H.readout(d);
    var acid = 'sa', ind = 'pp', V = 0, run = false, rate = 1.5, drop = 0, pts = [[0, 0]];
    var ACID = {sa:{n:'HCl (strong)', Ka:1e9}, wa:{n:'CH₃COOH (weak)', Ka:1.74e-5}};
    var IND = {pp:{n:'phenolphthalein', lo:8.2, hi:10, a:[255,255,255,0.05], b:[238,60,150,0.95]}, mo:{n:'methyl orange', lo:3.1, hi:4.4, a:[235,60,60,0.9], b:[250,210,60,0.9]}, bb:{n:'bromothymol blue', lo:6, hi:7.6, a:[240,210,60,0.9], b:[60,110,235,0.9]}};
    function pH(v){ var Na = 0.1*v/(25 + v), ca = 0.1*25/(25 + v), Ka = ACID[acid].Ka, lo = -14, hi = 0, k; for (k = 0; k < 60; k++){ var m = (lo + hi)/2, h = Math.pow(10, m), f = h + Na - 1e-14/h - ca*Ka/(Ka + h); if (f > 0) hi = m; else lo = m; } return -(lo + hi)/2; }
    function colour(p){ var I = IND[ind], f = Math.max(0, Math.min(1, (p - I.lo)/(I.hi - I.lo))), o = I.a.map(function(x, i){ return x + (I.b[i] - x)*f; }); return 'rgba(' + Math.round(o[0]) + ',' + Math.round(o[1]) + ',' + Math.round(o[2]) + ',' + o[3].toFixed(2) + ')'; }
    function reset(){ V = 0; run = false; pts = [[0, pH(0)]]; btn.innerHTML = '▶ Open tap'; }
    H.toggle(c, {label:'Acid in flask', options:[{value:'sa',label:'HCl'},{value:'wa',label:'CH₃COOH'}], value:acid, onChange:function(v){ acid = v; reset(); }});
    H.toggle(c, {label:'Indicator', options:[{value:'pp',label:'Phenolphthalein'},{value:'mo',label:'Methyl orange'},{value:'bb',label:'Bromothymol blue'}], value:ind, onChange:function(v){ ind = v; }});
    H.slider(c, {label:'flow rate', min:0.2, max:3, step:0.1, value:rate, unit:'mL/s', color:K.c1, onInput:function(v){ rate = v; }});
    var btn = H.button(c, '▶ Open tap', function(){ run = !run; btn.innerHTML = run ? '⏸ Close tap' : '▶ Open tap'; });
    H.button(c, '+0.1 mL', function(){ V = Math.min(50, V + 0.1); pts.push([V, pH(V)]); });
    pts = [[0, pH(0)]];
    H.loop(d, function(tt, dt){
      if (run && V < 50){ V = Math.min(50, V + rate*dt); pts.push([V, pH(V)]); drop += dt; } else if (V >= 50) run = false;
      var ctx = cv.ctx, p = pH(V); cv.clear();
      ctx.strokeStyle = K.fg2; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(100, 14); ctx.lineTo(100, 146); ctx.moveTo(130, 14); ctx.lineTo(130, 146); ctx.moveTo(100, 146); ctx.lineTo(112, 160); ctx.lineTo(118, 160); ctx.lineTo(130, 146); ctx.stroke();
      ctx.fillStyle = 'rgba(70,110,200,.35)'; var lv = 14 + 132*V/50; ctx.fillRect(101, lv, 28, 146 - lv);
      ctx.fillStyle = K.muted; ctx.font = '11px system-ui'; ctx.textAlign = 'left'; ctx.fillText('0.100 M NaOH', 140, 40); ctx.fillText('burette: ' + H.fmt(50 - V, 3) + ' mL left', 140, 58);
      if (run){ var dy = (drop*6 % 1)*34; ctx.fillStyle = 'rgba(110,150,240,.9)'; ctx.beginPath(); ctx.arc(115, 170 + dy, 3, 0, 7); ctx.fill(); }
      ctx.strokeStyle = K.fg2; ctx.beginPath(); ctx.moveTo(85, 222); ctx.lineTo(60, 276); ctx.lineTo(170, 276); ctx.lineTo(145, 222); ctx.lineTo(145, 206); ctx.lineTo(85, 206); ctx.closePath(); ctx.stroke();
      ctx.fillStyle = colour(p); ctx.beginPath(); ctx.moveTo(83, 234); ctx.lineTo(62, 274); ctx.lineTo(168, 274); ctx.lineTo(147, 234); ctx.closePath(); ctx.fill();
      ctx.fillStyle = K.fg2; ctx.textAlign = 'center'; ctx.fillText('25.0 mL ' + ACID[acid].n, 115, 294);
      var ax = H.axes(cv, {x0:0, x1:50, y0:0, y1:14, pad:{l:290,r:14,t:14,b:38}, xlabel:'volume NaOH added (mL)', xticks:10, yticks:7, yfmt:function(v){ return Math.round(v); }}); ylab(cv, ax, 'pH');
      var I = IND[ind]; ctx.fillStyle = 'rgba(240,160,60,.14)'; ctx.fillRect(ax.X(0), ax.Y(I.hi), ax.X(50) - ax.X(0), ax.Y(I.lo) - ax.Y(I.hi)); ctx.fillStyle = K.c5; ctx.font = '11px system-ui'; ctx.fillText(I.n + ' changes here', ax.X(26), ax.Y(I.hi) + 12);
      ctx.save(); ctx.strokeStyle = '#33445f'; ctx.setLineDash([4,4]); ax.plot(pH, '#33445f', 1.4, 0, 50, 200); ctx.beginPath(); ctx.moveTo(ax.X(25), ax.Y(0)); ctx.lineTo(ax.X(25), ax.Y(14)); ctx.stroke(); ctx.restore();
      ctx.strokeStyle = K.c1; ctx.lineWidth = 2.6; ctx.beginPath(); pts.forEach(function(a, k){ if (k) ctx.lineTo(ax.X(a[0]), ax.Y(a[1])); else ctx.moveTo(ax.X(a[0]), ax.Y(a[1])); }); ctx.stroke();
      ctx.fillStyle = K.c3; ctx.beginPath(); ctx.arc(ax.X(V), ax.Y(p), 5.5, 0, 7); ctx.fill();
      var near = Math.abs(V - 25) < 0.6, msg = V < 24.4 ? 'Before equivalence: acid in excess.' : (V <= 25.6 ? 'Equivalence region: one drop moves the pH by several units.' : 'Past equivalence: excess NaOH.');
      ro.innerHTML = 'V(NaOH) = ' + H.fmt(V,3) + ' mL · pH = <b>' + p.toFixed(2) + '</b> · equivalence point (dashed) at 25.0 mL, pH ' + pH(25).toFixed(2) + (acid === 'wa' ? ' (above 7: the conjugate base CH₃COO⁻ is basic)' : ' (pH 7)') + '\n' + msg + (near ? ' Slow the tap and go drop by drop.' : '');
    });
  };

  /* ================= ENGINEERING ================= */

  // Materials: tensile test to fracture, with unloading
  E['e1a-t4-3'] = function(root, H){
    var d = lab(root, H, 'tensile test', 'Pull the specimen and watch the stress–strain curve draw itself. Release the load after yield to see the permanent set. The bar\'s stretch is exaggerated so you can see it.');
    var K = pal(H), cv = H.canvas(d, 720, 290), c = H.controls(d), ro = H.readout(d);
    var MAT = {
      steel:{n:'Mild steel', E:200, xmax:0.3, ymax:450, neck:[0.18,0.27], pts:[[0,0],[0.00125,250],[0.02,250],[0.06,320],[0.12,380],[0.18,400],[0.23,380],[0.27,300]], yi:1, ui:5},
      alu:{n:'Aluminium alloy', E:70, xmax:0.2, ymax:380, neck:[0.12,0.17], pts:[[0,0],[0.004,270],[0.03,295],[0.08,312],[0.12,315],[0.15,290],[0.17,240]], yi:1, ui:4},
      cer:{n:'Alumina ceramic', E:370, xmax:0.001, ymax:380, neck:null, pts:[[0,0],[0.0008,296]], yi:-1, ui:1},
      pol:{n:'Nylon (polymer)', E:3, xmax:0.7, ymax:90, neck:[0.03,0.5], pts:[[0,0],[0.03,60],[0.08,45],[0.45,42],[0.6,75]], yi:1, ui:4}
    };
    var mat = 'steel', eps = 0, sig = 0, mode = 'hold', sU = 0, eU = 0, path = [[0,0]], broke = false, perm = 0, sp = 1;
    function M(){ return MAT[mat]; }
    function sigOf(e){ var P = M().pts, i; for (i = 1; i < P.length; i++) if (e <= P[i][0]) return P[i-1][1] + (P[i][1] - P[i-1][1])*(e - P[i-1][0])/(P[i][0] - P[i-1][0]); return 0; }
    function reset(){ eps = 0; sig = 0; mode = 'hold'; path = [[0,0]]; broke = false; perm = 0; }
    H.toggle(c, {label:'Material', options:[{value:'steel',label:'Mild steel'},{value:'alu',label:'Aluminium'},{value:'cer',label:'Ceramic'},{value:'pol',label:'Nylon'}], value:mat, onChange:function(v){ mat = v; reset(); }});
    H.slider(c, {label:'pull speed', min:0.3, max:3, step:0.1, value:sp, color:K.c1, onInput:function(v){ sp = v; }});
    H.button(c, '▶ Pull', function(){ if (!broke && mode !== 'unload') mode = 'pull'; });
    H.button(c, '⏸ Hold', function(){ if (mode === 'pull') mode = 'hold'; });
    H.button(c, '⤓ Release load', function(){ if (!broke && eps > 0 && mode !== 'unload'){ mode = 'unload'; sU = sig; eU = eps; } });
    H.loop(d, function(tt, dt){
      var m = M(), ctx = cv.ctx, P = m.pts, last = P[P.length-1][0];
      if (mode === 'pull'){ eps += dt*sp*m.xmax/7; if (eps >= last){ eps = last; broke = true; mode = 'hold'; } sig = sigOf(eps); path.push([eps, sig]); }
      else if (mode === 'unload'){ sig = Math.max(0, sig - dt*sp*m.ymax*0.5); eps = eU - (sU - sig)/(m.E*1000); perm = eU - sU/(m.E*1000); path.push([eps, sig]); if (sig <= 0){ mode = 'hold'; eps = perm; } }
      cv.clear();
      var sc = Math.min(1.6, 0.45/m.xmax), L0 = 130, w0 = 30, L = L0*(1 + eps*sc), x0 = 40, cy = 150, i;
      ctx.fillStyle = '#2a3446'; ctx.fillRect(x0 - 24, cy - 40, 24, 80); ctx.fillRect(x0 + 34 + L, cy - 40, 24, 80);
      var prog = m.neck ? Math.max(0, Math.min(1, (eps - m.neck[0])/(m.neck[1] - m.neck[0]))) : 0;
      function half(x){ var u = (x - (x0 + 17 + L/2))/(L*0.1); return w0/2*(1 - 0.5*prog*Math.exp(-u*u)); }
      ctx.fillStyle = broke ? '#3a6fb0' : '#4a78b8';
      function bar(a, b){ ctx.beginPath(); for (i = a; i <= b; i += 4) ctx.lineTo(i, cy - half(i)); for (i = b; i >= a; i -= 4) ctx.lineTo(i, cy + half(i)); ctx.closePath(); ctx.fill(); }
      if (!broke) bar(x0, x0 + 34 + L); else { var gap = 16; var mid = x0 + 17 + L/2; bar(x0, mid - gap/2); ctx.save(); ctx.translate(gap, 0); bar(mid + gap/2 - gap, x0 + 34 + L); ctx.restore(); }
      ctx.fillStyle = K.fg2; ctx.font = '12px system-ui'; ctx.textAlign = 'left'; ctx.fillText(m.n + (m.neck && prog > 0 && !broke ? ' · necking' : '') + (broke ? ' · fractured' : ''), 16, 30);
      ctx.fillStyle = K.muted; ctx.fillText('F → pulls ends apart', 16, 258); ctx.fillText('σ = F/A  ·  ε = ΔL/L₀', 16, 276);
      var ax = H.axes(cv, {x0:0, x1:m.xmax, y0:0, y1:m.ymax, pad:{l:350,r:16,t:16,b:38}, xlabel:'strain ε', xfmt:function(v){ return H.fmt(v,2); }, yfmt:function(v){ return Math.round(v); }}); ylab(cv, ax, 'stress σ (MPa)');
      ctx.strokeStyle = '#33445f'; ctx.setLineDash([4,4]); ax.plot(sigOf, '#33445f', 1.4, 0, last, 240); ctx.setLineDash([]);
      ctx.strokeStyle = K.c1; ctx.lineWidth = 2.6; ctx.beginPath(); path.forEach(function(a, k){ if (k) ctx.lineTo(ax.X(a[0]), ax.Y(a[1])); else ctx.moveTo(ax.X(a[0]), ax.Y(a[1])); }); ctx.stroke();
      var peak = 0; path.forEach(function(a){ if (a[1] > peak) peak = a[1]; });
      function tag(e, s, txt, col){ ctx.fillStyle = col; ctx.beginPath(); ctx.arc(ax.X(e), ax.Y(s), 4.5, 0, 7); ctx.fill(); ctx.font = '11px system-ui'; ctx.textAlign = 'left'; ctx.fillText(txt, ax.X(e) + 7, ax.Y(s) - 7); }
      var maxE = 0; path.forEach(function(a){ if (a[0] > maxE) maxE = a[0]; });
      if (m.yi >= 0 && maxE >= P[m.yi][0] - 1e-9 && P[m.yi][0] > 0) tag(P[m.yi][0], P[m.yi][1], 'yield', K.c3);
      if (maxE >= P[m.ui][0] - 1e-9 && m.ui > 0) tag(P[m.ui][0], P[m.ui][1], m.ui === m.yi ? '' : 'UTS', K.c5);
      if (broke) tag(last, P[P.length-1][1], 'fracture', K.bad);
      ctx.fillStyle = K.c1; ctx.beginPath(); ctx.arc(ax.X(eps), ax.Y(sig), 5, 0, 7); ctx.fill();
      var slope = 'Hooke slope E = ' + m.E + ' GPa';
      ro.innerHTML = 'σ = ' + H.fmt(sig,3) + ' MPa · ε = ' + H.fmt(eps,3) + ' · ' + slope + (perm > 1e-6 ? ' · permanent strain after release = ' + H.fmt(perm,3) : '') + '\n' + (mode === 'unload' ? 'Unloading follows a line parallel to the elastic slope, so the strain that was plastic does not come back.' : (broke ? (m.neck ? 'Ductile fracture after necking: large plastic strain before it breaks.' : 'Brittle fracture: no yield, no necking, almost no plastic strain.') : 'Below yield the bar springs back (elastic). Past yield the deformation is plastic.'));
    });
  };

  // Aeronautics: flow over a wing, lift and stall
  E['e3a-t3-2'] = function(root, H){
    var d = lab(root, H, 'airflow over a wing', 'Tracer particles slide round the wing. A bigger angle of attack turns more air downwards (more lift), until the flow separates and the wing stalls. Qualitative model; lift and drag use typical coefficients.');
    var K = pal(H), cv = H.canvas(d, 720, 230), c = H.controls(d), ro = H.readout(d), cc = H.canvas(d, 720, 150);
    var al = 6, V = 60, P = [], acc = 0;
    function CL(a){ return a <= 15 ? 0.1*(a + 1.5) : Math.max(0.7, 1.65 - 0.22*(a - 15)); }
    function CD(a){ var l = CL(a); return 0.012 + 0.0065*l*l + (a > 15 ? 0.045*(a - 15) : 0); }
    H.slider(c, {label:'angle of attack <span class="v1">α</span>', min:-4, max:22, step:1, value:al, unit:'°', color:K.c1, onInput:function(v){ al = v; chart(); }});
    H.slider(c, {label:'airspeed <span class="v2">V</span>', min:30, max:100, step:5, value:V, unit:'m/s', color:K.c2, onInput:function(v){ V = v; }});
    function chart(){
      cc.clear(); var ctx = cc.ctx, ax = H.axes(cc, {x0:-4, x1:22, y0:0, y1:2, xlabel:'angle of attack α (°)', ylabel:'C_L', xticks:13, yticks:4, yfmt:function(v){ return H.fmt(v,2); }});
      ax.plot(CL, K.c1, 2.4); ctx.fillStyle = 'rgba(240,90,90,.12)'; ctx.fillRect(ax.X(15), ax.pad.t, ax.X(22) - ax.X(15), cc.h - ax.pad.t - ax.pad.b); ctx.fillStyle = K.bad; ctx.font = '11px system-ui'; ctx.textAlign = 'left'; ctx.fillText('stall', ax.X(15) + 6, ax.pad.t + 14);
      ctx.fillStyle = K.c3; ctx.beginPath(); ctx.arc(ax.X(al), ax.Y(CL(al)), 6, 0, 7); ctx.fill();
    }
    chart();
    H.loop(d, function(t, dt){
      var ctx = cv.ctx, cl = CL(al), th = -al*Math.PI/180, co = Math.cos(th), si = Math.sin(th), U = V*2.2, i;
      acc += dt*U/3.2; while (acc >= 1 && P.length < 520){ acc -= 1; P.push({x:-4, y:rnd(8,222), vy:0}); } if (acc > 6) acc = 0;
      P.forEach(function(p){
        var dx = p.x - 360, dy = p.y - 115, near = Math.abs(dx) < 120 && Math.abs(dy) < 70, k = 1;
        if (near && dy < 0 && dx > -60) k = 1 + 0.3*cl/1.65;
        var tgt = 0; if (dx > 60 && near) tgt = cl*30; else if (dx < -40 && dx > -140 && Math.abs(dy) < 60) tgt = -cl*10;
        p.vy += (tgt - p.vy)*Math.min(1, dt*6);
        if (al > 15 && dx > -10 && dx < 220 && dy < 8 && dy > -60) { p.vy += gauss()*260*dt; k *= 0.7; }
        p.x += U*k*dt; p.y += p.vy*dt;
        var xp = dx*co + dy*si, yp = -dx*si + dy*co, f = (xp/75)*(xp/75) + (yp/9)*(yp/9);
        if (f < 1.3){ var s = 1.14/Math.sqrt(Math.max(f, 1e-4)); xp *= s; yp *= s; p.x = 360 + xp*co - yp*si; p.y = 115 + xp*si + yp*co; }
        if (p.y < 0 || p.y > 230) p.x = 9999;
      });
      P = P.filter(function(p){ return p.x < 730; });
      cv.clear(); ctx.fillStyle = K.c1; P.forEach(function(p){ ctx.globalAlpha = 0.85; ctx.fillRect(p.x - 1.6, p.y - 1.6, 3.2, 3.2); }); ctx.globalAlpha = 1;
      ctx.save(); ctx.translate(360, 115); ctx.rotate(th); ctx.beginPath(); ctx.ellipse(0, 0, 75, 9, 0, 0, 7); ctx.fillStyle = '#d9e2f2'; ctx.fill(); ctx.restore();
      var Lf = 0.5*1.225*V*V*16*cl;
      var ay = 115 - Math.min(90, Lf/1000*1.6) - 12; if (Lf > 200 && al <= 15){ H.ctxArrow(ctx, 360, 112, 360, ay, K.c3, 3, 9); ctx.fillStyle = K.c3; ctx.font = '12px system-ui'; ctx.textAlign = 'left'; ctx.fillText('lift', 368, ay + 12); }
      ctx.fillStyle = K.muted; ctx.font = '12px system-ui'; ctx.textAlign = 'left'; ctx.fillText('relative wind →', 10, 18); if (al > 15){ ctx.fillStyle = K.bad; ctx.fillText('stalled: flow separates, lift collapses', 440, 20); }
      ro.innerHTML = '<span class="v1">α</span> = ' + al + '° · C<sub>L</sub> = ' + H.fmt(cl,3) + ' · C<sub>D</sub> = ' + H.fmt(CD(al),3) + ' · L/D = ' + H.fmt(cl/CD(al),3) + ' · lift = ½ρV²S·C<sub>L</sub> = ' + H.fmt(Lf/1000,3) + ' kN (S = 16 m², ρ = 1.225 kg/m³)';
    });
  };

  // Telecommunications: attenuation, noise and repeaters
  E['e4b-t2-2'] = function(root, H){
    var d = lab(root, H, 'signal down a cable', 'A 16-bit message is sent along a cable of 8 sections. Every section weakens the signal and adds noise. Compare doing nothing, amplifying, and regenerating. A new message with new noise is sent every few seconds.');
    var K = pal(H), cv = H.canvas(d, 720, 270), c = H.controls(d), ro = H.readout(d);
    var loss = 5, noise = 0.08, mode = 'none', every = 2, tAcc = 0, tot = 0, bad = 0, msg = [], strips = [], dec = [], err = 0, NB = 16, SPB = 3;
    function run(){
      msg = []; for (var i = 0; i < NB; i++) msg.push(Math.random() < 0.5 ? 1 : 0);
      var sig = [], k, s; for (i = 0; i < NB; i++) for (k = 0; k < SPB; k++) sig.push(msg[i]);
      strips = [sig.slice()]; var G = 1, a = Math.pow(10, -loss/20);
      for (s = 1; s <= 8; s++){
        sig = sig.map(function(v){ return v*a + noise*gauss(); }); G *= a;
        if (s < 8 && mode !== 'none' && s % every === 0){
          if (mode === 'amp') { sig = sig.map(function(v){ return v/G; }); G = 1; }
          else { var out = []; for (i = 0; i < NB; i++){ var m = 0; for (k = 0; k < SPB; k++) m += sig[i*SPB + k]; m /= SPB; for (k = 0; k < SPB; k++) out.push(m > 0.5*G ? 1 : 0); } sig = out; G = 1; }
          strips.push(sig.slice(), 'rep'); continue;
        }
        strips.push(sig.slice());
      }
      dec = []; err = 0; for (i = 0; i < NB; i++){ var mm = 0; for (k = 0; k < SPB; k++) mm += sig[i*SPB + k]; mm /= SPB; dec.push(mm > 0.5*G ? 1 : 0); if (dec[i] !== msg[i]) err++; }
      tot += NB; bad += err; draw();
    }
    function draw(){
      cv.clear(); var ctx = cv.ctx, x = 20, st = [], i;
      strips.forEach(function(s){ if (s !== 'rep') st.push(s); });
      var pos = 0, rpos = {}; strips.forEach(function(s){ if (s === 'rep') rpos[pos - 1] = 1; else pos++; });
      st.forEach(function(s, j){
        var x0 = 14 + j*78, y0 = 62, h = 44, mx = 1.4;
        ctx.strokeStyle = '#223049'; ctx.lineWidth = 1; ctx.strokeRect(x0, y0 - h/2 - 4, 68, h + 8); ctx.beginPath(); ctx.moveTo(x0, y0 + h/2); ctx.lineTo(x0 + 68, y0 + h/2); ctx.stroke();
        ctx.strokeStyle = rpos[j] ? K.c3 : K.c1; ctx.lineWidth = 1.6; ctx.beginPath(); s.forEach(function(v, k){ var X = x0 + k*68/(s.length - 1), Y = y0 + h/2 - Math.max(-0.2, Math.min(mx, v))/mx*h; if (k) ctx.lineTo(X, Y); else ctx.moveTo(X, Y); }); ctx.stroke();
        ctx.fillStyle = K.muted; ctx.font = '11px system-ui'; ctx.textAlign = 'center'; ctx.fillText(j === 0 ? 'sent' : (j === 8 ? 'received' : 'section ' + j), x0 + 34, 128);
        if (rpos[j]){ ctx.fillStyle = K.c3; ctx.beginPath(); ctx.moveTo(x0 + 34, 140); ctx.lineTo(x0 + 24, 160); ctx.lineTo(x0 + 44, 160); ctx.closePath(); ctx.fill(); ctx.fillText(mode === 'amp' ? 'amplifier' : 'regenerator', x0 + 34, 174); }
        if (j > 0){ ctx.strokeStyle = '#2a3446'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x0 - 10, 134); ctx.lineTo(x0 + 2, 134); ctx.stroke(); }
      });
      ctx.fillStyle = K.fg2; ctx.font = '12px system-ui'; ctx.textAlign = 'left'; ctx.fillText('bits sent:', 14, 206); ctx.fillText('bits read:', 14, 232);
      for (i = 0; i < NB; i++){ ctx.font = '15px ui-monospace,monospace'; ctx.fillStyle = K.fg; ctx.fillText(String(msg[i]), 92 + i*28, 206); ctx.fillStyle = dec[i] === msg[i] ? K.good : K.bad; ctx.fillText(String(dec[i]), 92 + i*28, 232); }
      ctx.fillStyle = err ? K.bad : K.good; ctx.font = '13px system-ui'; ctx.fillText(err ? err + ' bit error' + (err > 1 ? 's' : '') + ' this message' : 'no errors this message', 560, 232);
      ro.innerHTML = 'Each section: ' + loss + ' dB loss (amplitude × ' + H.fmt(Math.pow(10, -loss/20), 2) + ') plus noise ' + H.fmt(noise, 2) + ' · total errors so far ' + bad + ' of ' + tot + ' bits\n' + (mode === 'none' ? 'No repeaters: by the end the signal is weaker than the noise.' : (mode === 'amp' ? 'An amplifier boosts the noise along with the signal, so the noise builds up over the whole cable.' : 'A regenerator decides 1 or 0 and sends a fresh clean pulse, so noise is removed at every repeater (the advantage of digital).'));
    }
    H.slider(c, {label:'loss per section', min:1, max:10, step:1, value:loss, unit:'dB', color:K.c1, onInput:function(v){ loss = v; tot = bad = 0; run(); }});
    H.slider(c, {label:'noise level', min:0, max:0.3, step:0.02, value:noise, color:K.c2, onInput:function(v){ noise = v; tot = bad = 0; run(); }});
    H.toggle(c, {label:'Repeaters', options:[{value:'none',label:'None'},{value:'amp',label:'Amplifier'},{value:'reg',label:'Regenerator'}], value:mode, onChange:function(v){ mode = v; tot = bad = 0; run(); }});
    H.toggle(c, {label:'Spacing', options:[{value:4,label:'every 4'},{value:2,label:'every 2'},{value:1,label:'every 1'}], value:every, onChange:function(v){ every = v; tot = bad = 0; run(); }});
    H.button(c, '▶ Send again', run);
    run();
    H.loop(d, function(t, dt){ tAcc += dt; if (tAcc > 3.5){ tAcc = 0; run(); } });
  };

  /* ================= SOFTWARE ================= */

  // Packets crossing a network
  E['s2a-t1-2'] = function(root, H){
    var d = lab(root, H, 'packets across a network', 'A message is split into 10 numbered packets. Each takes its own route, some are dropped, and they can arrive in a different order. Compare a protocol that resends lost packets with one that does not.');
    var K = pal(H), cv = H.canvas(d, 720, 250), c = H.controls(d), ro = H.readout(d);
    var N = 10, loss = 12, tcp = true, spd = 1, pk = [], q = [], buf = [], order = [], clock = 0, lost = 0, resent = 0, fx = [];
    var NODE = {S:[50,125], A:[170,55], B:[170,195], C:[310,55], D:[310,195], R:[430,125]}, PATHS = [['S','A','C','R'],['S','A','D','R'],['S','B','C','R'],['S','B','D','R']];
    var EDGES = [['S','A'],['S','B'],['A','C'],['A','D'],['B','C'],['B','D'],['C','R'],['D','R']];
    function send(){ pk = []; q = []; buf = []; order = []; lost = 0; resent = 0; clock = 0; fx = []; for (var i = 1; i <= N; i++) q.push({seq:i, at:(i-1)*0.3}); }
    H.slider(c, {label:'packet loss per hop', min:0, max:40, step:2, value:loss, unit:'%', color:K.c4, onInput:function(v){ loss = v; }});
    H.toggle(c, {label:'Protocol', options:[{value:true,label:'Resends lost (TCP-like)'},{value:false,label:'No resend (UDP-like)'}], value:tcp, onChange:function(v){ tcp = v; send(); }});
    H.slider(c, {label:'speed', min:0.5, max:2, step:0.25, value:spd, color:K.c1, onInput:function(v){ spd = v; }});
    H.button(c, '▶ Send message', send);
    send();
    H.loop(d, function(t, dt){
      clock += dt*spd; var ctx = cv.ctx, i;
      q = q.filter(function(it){ if (it.at <= clock){ pk.push({seq:it.seq, path:PATHS[Math.floor(Math.random()*4)], u:0, s:rnd(0.75, 1.3)}); return false; } return true; });
      pk.forEach(function(p){ var a = Math.floor(p.u); p.u += dt*spd*p.s*0.9; var b = Math.floor(p.u);
        if (b > a){ if (Math.random()*100 < loss){ p.dead = 1; lost++; var P0 = NODE[p.path[Math.min(b, 3)]]; fx.push({x:P0[0], y:P0[1], l:0.7}); if (tcp){ q.push({seq:p.seq, at:clock + 1.4}); resent++; } }
          else if (b >= 3){ p.dead = 1; if (!buf[p.seq]){ buf[p.seq] = 1; order.push(p.seq); } } } });
      pk = pk.filter(function(p){ return !p.dead; }); fx.forEach(function(f){ f.l -= dt; }); fx = fx.filter(function(f){ return f.l > 0; });
      cv.clear(); ctx.strokeStyle = '#2a3446'; ctx.lineWidth = 2; EDGES.forEach(function(e){ ctx.beginPath(); ctx.moveTo(NODE[e[0]][0], NODE[e[0]][1]); ctx.lineTo(NODE[e[1]][0], NODE[e[1]][1]); ctx.stroke(); });
      Object.keys(NODE).forEach(function(k){ var n = NODE[k]; ctx.fillStyle = '#16202f'; ctx.strokeStyle = K.fg2; ctx.beginPath(); ctx.arc(n[0], n[1], 14, 0, 7); ctx.fill(); ctx.stroke(); ctx.fillStyle = K.fg2; ctx.font = '12px system-ui'; ctx.textAlign = 'center'; ctx.fillText(k === 'S' ? 'sender' : (k === 'R' ? 'receiver' : 'router ' + k), n[0], n[1] + 30); });
      pk.forEach(function(p){ var e = Math.min(2, Math.floor(p.u)), f = p.u - e, a = NODE[p.path[e]], b = NODE[p.path[e+1]], x = a[0] + (b[0]-a[0])*f, y = a[1] + (b[1]-a[1])*f; ctx.fillStyle = K.c1; ctx.fillRect(x - 9, y - 7, 18, 14); ctx.fillStyle = '#0b1018'; ctx.font = 'bold 10px system-ui'; ctx.textAlign = 'center'; ctx.fillText(p.seq, x, y + 3.5); });
      fx.forEach(function(f){ ctx.globalAlpha = f.l/0.7; ctx.fillStyle = K.bad; ctx.font = 'bold 22px system-ui'; ctx.textAlign = 'center'; ctx.fillText('✕', f.x, f.y - 20 - (0.7-f.l)*20); ctx.globalAlpha = 1; });
      ctx.fillStyle = K.fg2; ctx.font = '12px system-ui'; ctx.textAlign = 'left'; ctx.fillText('receiver buffer (slot = packet number)', 500, 28);
      for (i = 1; i <= N; i++){ var bx = 500 + ((i-1) % 5)*42, by = 44 + Math.floor((i-1)/5)*44; ctx.strokeStyle = '#33445f'; ctx.fillStyle = buf[i] ? K.c1 : '#0f141d'; ctx.fillRect(bx, by, 36, 34); ctx.strokeRect(bx, by, 36, 34); ctx.fillStyle = buf[i] ? '#0b1018' : K.muted; ctx.textAlign = 'center'; ctx.font = 'bold 12px system-ui'; ctx.fillText(i, bx + 18, by + 22); }
      var got = order.length, done = got === N, inOrder = order.every(function(v, k){ return k === 0 || v > order[k-1]; });
      ctx.textAlign = 'left'; ctx.fillStyle = done ? K.good : K.muted; ctx.font = '13px system-ui'; ctx.fillText(done ? 'message complete' : (!tcp && !q.length && !pk.length ? 'gaps remain: message incomplete' : 'receiving…'), 500, 150);
      ro.innerHTML = 'arrived (in order of arrival): ' + (order.join(', ') || '—') + '\ndelivered ' + got + ' of ' + N + ' · dropped ' + lost + ' · resent ' + resent + (done && !inOrder ? ' · arrived out of order, but the packet numbers let the receiver put them back in order' : (!inOrder ? ' · arriving out of order' : ''));
    });
  };

  // k-nearest neighbour classifier
  E['s3a-t1-6'] = function(root, H){
    var d = lab(root, H, 'k-nearest neighbours', 'Click anywhere to ask the model to classify a new point. It looks at the k closest labelled examples and takes a vote. Turn on the regions to see the boundary the model has learned.');
    var K = pal(H), cv = H.canvas(d, 720, 300), c = H.controls(d), ro = H.readout(d);
    var k = 5, spread = 55, pts = [], q = [470, 120], regions = true;
    function gen(){ pts = []; for (var i = 0; i < 28; i++){ pts.push({x:260 + gauss()*spread, y:130 + gauss()*spread*0.9, c:0}); pts.push({x:460 + gauss()*spread, y:170 + gauss()*spread*0.9, c:1}); } pts.forEach(function(p){ p.x = Math.max(12, Math.min(708, p.x)); p.y = Math.max(12, Math.min(288, p.y)); }); }
    function vote(x, y, skip){ var arr = []; pts.forEach(function(p, i){ if (i !== skip) arr.push({p:p, d:Math.hypot(p.x - x, p.y - y)}); }); arr.sort(function(a, b){ return a.d - b.d; }); var nn = arr.slice(0, k), v1 = 0; nn.forEach(function(n){ v1 += n.p.c; }); return {nn:nn, v1:v1, cls:v1*2 > nn.length ? 1 : 0}; }
    function draw(){
      var ctx = cv.ctx, x, y; cv.clear();
      if (regions) for (x = 0; x < 720; x += 12) for (y = 0; y < 300; y += 12){ ctx.fillStyle = vote(x + 6, y + 6, -1).cls ? 'rgba(230,140,60,.14)' : 'rgba(80,150,240,.14)'; ctx.fillRect(x, y, 12, 12); }
      var r = vote(q[0], q[1], -1); ctx.strokeStyle = K.muted; ctx.lineWidth = 1; r.nn.forEach(function(n){ ctx.beginPath(); ctx.moveTo(q[0], q[1]); ctx.lineTo(n.p.x, n.p.y); ctx.stroke(); });
      pts.forEach(function(p){ ctx.fillStyle = p.c ? K.c2 : K.c1; ctx.beginPath(); if (p.c) ctx.rect(p.x - 5, p.y - 5, 10, 10); else ctx.arc(p.x, p.y, 5.5, 0, 7); ctx.fill(); });
      r.nn.forEach(function(n){ ctx.strokeStyle = '#fff'; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.arc(n.p.x, n.p.y, 9, 0, 7); ctx.stroke(); });
      ctx.fillStyle = '#fff'; ctx.strokeStyle = r.cls ? K.c2 : K.c1; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(q[0], q[1], 8, 0, 7); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#0b1018'; ctx.font = 'bold 11px system-ui'; ctx.textAlign = 'center'; ctx.fillText('?', q[0], q[1] + 4);
      ctx.fillStyle = K.c1; ctx.textAlign = 'left'; ctx.font = '12px system-ui'; ctx.fillText('● class A', 14, 20); ctx.fillStyle = K.c2; ctx.fillText('■ class B', 14, 38);
      var ok = 0; pts.forEach(function(p, i){ if (vote(p.x, p.y, i).cls === p.c) ok++; });
      ro.innerHTML = 'k = ' + k + ' · nearest ' + k + ': ' + (r.nn.length - r.v1) + ' × A, ' + r.v1 + ' × B → predicts <b style="color:' + (r.cls ? K.c2 : K.c1) + '">class ' + (r.cls ? 'B' : 'A') + '</b>\nLeave-one-out accuracy on the training data at this k: ' + Math.round(100*ok/pts.length) + '%. k = 1 copies every noisy point (jagged boundary, overfits); a very large k smooths away real structure.';
    }
    H.slider(c, {label:'<span class="v1">k</span> neighbours', min:1, max:15, step:2, value:k, color:K.c1, onInput:function(v){ k = v; draw(); }});
    H.slider(c, {label:'class overlap', min:30, max:90, step:5, value:spread, color:K.c2, onInput:function(v){ spread = v; gen(); draw(); }});
    H.toggle(c, {label:'Boundary', options:[{value:true,label:'Show regions'},{value:false,label:'Hide'}], value:true, onChange:function(v){ regions = v; draw(); }});
    H.button(c, '↺ New data', function(){ gen(); draw(); });
    cv.canvas.style.cursor = 'crosshair'; cv.canvas.addEventListener('click', function(e){ var r = cv.canvas.getBoundingClientRect(); q = [(e.clientX - r.left)*720/r.width, (e.clientY - r.top)*300/r.height]; draw(); });
    gen(); draw();
  };

  // Training a regression model by gradient descent
  E['s3a-t2-1'] = function(root, H){
    var d = lab(root, H, 'training a model', 'Gradient descent nudges the slope and intercept a little on every step to shrink the error. Press train, then try a learning rate that is too small, about right, and too big.');
    var K = pal(H), cv = H.canvas(d, 720, 250), c = H.controls(d), ro = H.readout(d);
    var gr = trace(d, H, {h:140, win:12, ylabel:'error (MSE)', xlabel:'training steps →', series:[{label:'MSE', color:K.c3}]});
    var D = [], i, lr = 0.3, m, b, step = 0, run = false, acc = 0, loss = 0;
    for (i = 0; i < 22; i++){ var x = rnd(0, 10); D.push([x, 2*x + 1 + gauss()*2]); }
    function mse(){ var s = 0; D.forEach(function(p){ var e = (m*p[0]/10 + b) - p[1]; s += e*e; }); return s/D.length; }
    function reset(){ m = -5; b = 16; step = 0; run = false; gr.clear(); loss = mse(); gr.push(0, [loss]); btn.innerHTML = '▶ Train'; }
    function tick(){ var gm = 0, gb = 0; D.forEach(function(p){ var xs = p[0]/10, e = (m*xs + b) - p[1]; gm += 2*e*xs; gb += 2*e; }); m -= lr*gm/D.length; b -= lr*gb/D.length; step++; loss = mse(); if (!isFinite(loss) || loss > 1e9){ loss = 1e9; run = false; btn.innerHTML = '▶ Train'; } gr.push(step/25, [Math.min(loss, 1e5)]); }
    H.slider(c, {label:'learning rate <span class="v1">α</span>', min:0.05, max:1, step:0.05, value:lr, color:K.c1, onInput:function(v){ lr = v; }});
    var btn = H.button(c, '▶ Train', function(){ run = !run; btn.innerHTML = run ? '⏸ Pause' : '▶ Train'; });
    H.button(c, 'Step ×1', function(){ tick(); });
    reset();
    H.loop(d, function(t, dt){
      if (run){ acc += dt*25; while (acc >= 1){ acc -= 1; tick(); } }
      var ctx = cv.ctx, ax; cv.clear(); ax = H.axes(cv, {x0:0, x1:10, y0:-2, y1:26, xlabel:'x (input)', ylabel:'y (output)', yfmt:function(v){ return Math.round(v); }});
      ctx.strokeStyle = 'rgba(240,160,60,.45)'; ctx.lineWidth = 1; D.forEach(function(p){ var yh = m*p[0]/10 + b; ctx.beginPath(); ctx.moveTo(ax.X(p[0]), ax.Y(p[1])); ctx.lineTo(ax.X(p[0]), ax.Y(Math.max(-2, Math.min(26, yh)))); ctx.stroke(); });
      D.forEach(function(p){ ctx.fillStyle = K.c2; ctx.beginPath(); ctx.arc(ax.X(p[0]), ax.Y(p[1]), 4.5, 0, 7); ctx.fill(); });
      ctx.save(); ctx.beginPath(); ctx.rect(ax.pad.l, ax.pad.t, cv.w - ax.pad.l - ax.pad.r, cv.h - ax.pad.t - ax.pad.b); ctx.clip(); ax.plot(function(x){ return m*x/10 + b; }, K.c1, 2.8); ctx.restore();
      acc2 = (acc2 || 0) + dt; if (acc2 > 0.08){ acc2 = 0; gr.draw(); }
      ro.innerHTML = 'ŷ = <span class="v1">' + H.fmt(m/10, 3) + '</span>·x + <span class="v2">' + H.fmt(b, 3) + '</span> · step ' + step + ' · MSE = ' + (loss >= 1e9 ? 'diverged' : H.fmt(loss, 3)) + ' · true pattern is about y = 2x + 1\n' + (step === 0 ? 'Press Train to start, or Step once at a time.' : loss >= 1e9 ? 'Learning rate too large: each step overshoots the minimum by more than it corrects, so the error explodes.' : (lr < 0.12 ? 'Small learning rate: safe but slow.' : (lr > 0.8 ? 'Large learning rate: the steps may overshoot and bounce, or diverge.' : 'The error falls quickly at first and then levels off as the slope reaches zero.')));
    });
    var acc2 = 0;
  };

  /* Every experiment gets one Reset button that rebuilds it from scratch (state, particles, charts, timers, controls). The old copy is removed, which stops its H.loop. */
  Object.keys(E).forEach(function(id){
    var fn = E[id];
    E[id] = function(root, H){
      (function run(){
        fn(root, H);
        var d = root.lastElementChild, ctl = d && d.querySelector('.controls');
        if (ctl) H.button(ctl, '↺ Reset', function(){ d.remove(); run(); });
        root._expRestart = function(){ d.remove(); run(); };  /* app.js go() calls this when a lesson is opened again */
      })();
    };
  });
})();
