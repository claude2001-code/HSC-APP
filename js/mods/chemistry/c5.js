(function(){
  var R = 8.314;
  function C(){ return HSC.H.colors; }

  /* ---------- equilibrium engine (extent-of-reaction relaxation; always stable) ---------- */
  // sys: {sp:[{n,c}], nu:[...stoich: -reactant, +product, 0 = not in K], K:function(T){}, tau}
  function lnQ(sys, xi){
    var s = 0;
    for (var i=0;i<sys.sp.length;i++){ var nu = sys.nu[i]; if (!nu) continue; var c = Math.max(1e-12, sys.sp[i].c + nu*xi); s += nu*Math.log(c); }
    return s;
  }
  function eqExtent(sys, T){
    var lo = -1e9, hi = 1e9;
    for (var i=0;i<sys.sp.length;i++){ var nu = sys.nu[i]; if (nu<0) hi = Math.min(hi, sys.sp[i].c/(-nu)); if (nu>0) lo = Math.max(lo, -sys.sp[i].c/nu); }
    if (hi <= lo) return 0;
    var lk = Math.log(sys.K(T));
    for (var k=0;k<70;k++){ var m = (lo+hi)/2; if (lnQ(sys,m) > lk) hi = m; else lo = m; }
    return (lo+hi)/2;
  }
  function relax(sys, T, dt){
    var xi = eqExtent(sys, T); var f = 1 - Math.exp(-dt/(sys.tau||0.8));
    var d = xi*f;
    for (var i=0;i<sys.sp.length;i++){ sys.sp[i].c = Math.max(0, sys.sp[i].c + sys.nu[i]*d); }
  }
  function Qval(sys){ return Math.exp(lnQ(sys,0)); }
  // kinetic-style rates for display: forward = kf*prod(react^|nu|), reverse = kr*prod(prod^nu)
  function rates(sys, T){
    var K = sys.K(T), kr = sys.kr ? sys.kr(T) : 1, kf = K*kr, f = kf, r = kr;
    for (var i=0;i<sys.sp.length;i++){ var nu = sys.nu[i]; if (nu<0) f *= Math.pow(sys.sp[i].c, -nu); if (nu>0) r *= Math.pow(sys.sp[i].c, nu); }
    return {f:f, r:r};
  }
  function vh(K0, dH, T){ return K0*Math.exp(-dH/R*(1/T - 1/298)); }

  /* ---------- scrolling time graph on canvas ---------- */
  function timeGraph(root, H, o){
    var cv = H.canvas(root, o.w||720, o.h||220); var hist = []; var win = o.win||20;
    var api = {
      push: function(t, vals, mark){ hist.push({t:t, v:vals.slice(), m:mark}); while (hist.length && hist[0].t < t - win) hist.shift(); },
      mark: null,
      clear: function(){ hist = []; cv.clear(); },
      draw: function(){
        cv.clear(); if (!hist.length) return;
        var t1 = Math.max(win, hist[hist.length-1].t), t0 = t1 - win, ym = o.ymin || 0.0001;
        hist.forEach(function(h){ h.v.forEach(function(v){ if (v > ym) ym = v; }); });
        ym *= 1.15;
        var ax = H.axes(cv, {x0:0, x1:win, y0:0, y1:ym, xlabel:o.xlabel||'time (s) →', ylabel:o.ylabel, xfmt:function(){return '';}, yfmt:function(v){ return H.fmt(v,2); }});
        var ctx = cv.ctx;
        hist.forEach(function(h){ if (h.m){ var x = ax.X(h.t - t0); ctx.save(); ctx.strokeStyle = H.colors.c5; ctx.setLineDash([4,4]); ctx.beginPath(); ctx.moveTo(x, ax.pad.t); ctx.lineTo(x, cv.h-ax.pad.b); ctx.stroke(); ctx.setLineDash([]); ctx.fillStyle = H.colors.c5; ctx.font='11px system-ui'; ctx.textAlign='left'; ctx.fillText(h.m, x+4, ax.pad.t+12); ctx.restore(); } });
        var used = [];
        o.series.forEach(function(s, k){
          ctx.save(); ctx.strokeStyle = s.color(); ctx.lineWidth = 2.4; ctx.beginPath();
          hist.forEach(function(h, j){ var x = ax.X(h.t - t0), y = ax.Y(h.v[k]); if (j) ctx.lineTo(x,y); else ctx.moveTo(x,y); });
          ctx.stroke();
          var last = hist[hist.length-1]; ctx.fillStyle = s.color(); ctx.font='bold 12px system-ui'; ctx.textAlign='right';
          var ly = ax.Y(last.v[k]) - 6; used.forEach(function(u){ if (Math.abs(u-ly) < 14) ly = u + 14; }); used.push(ly);
          ctx.fillText(s.label, cv.w - 20, ly);
          ctx.restore();
        });
      }
    };
    return api;
  }

  function mix(c1, c2, t){ // hex colours
    function p(h){ h = h.replace('#',''); return [parseInt(h.substr(0,2),16), parseInt(h.substr(2,2),16), parseInt(h.substr(4,2),16)]; }
    var a = p(c1), b = p(c2); t = Math.max(0, Math.min(1, t));
    return 'rgb(' + [0,1,2].map(function(i){ return Math.round(a[i] + (b[i]-a[i])*t); }).join(',') + ')';
  }

  function tube(g, H, x, y, w, h, fill, label){
    H.svgEl(g,'rect',{x:x, y:y+h*0.25, width:w, height:h*0.75, rx:w/2, fill:fill});
    H.svgEl(g,'path',{d:'M'+x+','+y+' L'+x+','+(y+h-w/2)+' A'+(w/2)+','+(w/2)+' 0 0 0 '+(x+w)+','+(y+h-w/2)+' L'+(x+w)+','+y, fill:'none', stroke:H.colors.fg2, 'stroke-width':2});
    if (label) H.svgEl(g,'text',{x:x+w/2, y:y+h+20, fill:H.colors.fg2, 'font-size':12, 'text-anchor':'middle'}, label);
  }

  /* =================== card visuals =================== */

  // 1. reversibility investigations
  function visReversibility(root, H){
    var s = H.svg(root, 720, 320); var g = H.svgEl(s,'g'); var c = H.controls(root); var ro = H.readout(root);
    var EX = {
      co: {name:'Cobalt(II) chloride', eq:'CoCl₂·6H₂O(s) ⇌ CoCl₂(s) + 6H₂O(g)', a:'#e07aa8', b:'#3b6fe0', la:'pink (hydrated)', lb:'blue (anhydrous)', fwd:'heat', rev:'add water', rv:true, note:'Heat drives water off (blue); adding water rehydrates it (pink). Reversible.'},
      fe: {name:'Iron(III) thiocyanate', eq:'Fe³⁺(aq) + SCN⁻(aq) ⇌ FeSCN²⁺(aq)', a:'#d8b54a', b:'#9a1020', la:'pale yellow', lb:'blood red', fwd:'add SCN⁻', rev:'add Ag⁺ (removes SCN⁻)', rv:true, note:'Colour deepens or fades as ions are added or removed: reaction runs both ways in a closed beaker.'},
      mg: {name:'Burning magnesium', eq:'2Mg(s) + O₂(g) → 2MgO(s)   ΔH ≪ 0', a:'#b8bcc4', b:'#f2f2f2', la:'silver ribbon', lb:'white MgO powder', fwd:'ignite', rev:'try to reverse', rv:false, note:'Very exothermic, open system, energy and light escape. Reverse needs huge energy input: irreversible in the lab.'},
      sw: {name:'Burning steel wool', eq:'4Fe(s) + 3O₂(g) → 2Fe₂O₃(s)   ΔH ≪ 0', a:'#9aa0a8', b:'#6b3a22', la:'grey steel', lb:'brown-black oxide', fwd:'ignite', rev:'try to reverse', rv:false, note:'Mass increases (O₂ gained); the oxide does not turn back into iron on cooling: irreversible.'}
    };
    var cur = 'co', state = 0, msg = '';
    var tg = H.toggle(c, {label:'Experiment', options:[{value:'co',label:'CoCl₂'},{value:'fe',label:'Fe³⁺/SCN⁻'},{value:'mg',label:'Mg'},{value:'sw',label:'Steel wool'}], value:'co', onChange:function(v){ cur=v; state=0; msg=''; draw(); }});
    var bf = H.button(c, '▶ Forward', function(){ state = 1; msg=''; draw(); });
    var br = H.button(c, '◀ Reverse', function(){ var e = EX[cur]; if (e.rv) { state = 0; msg=''; } else msg = '✗ Cannot be reversed by simple lab conditions'; draw(); });
    function draw(){
      H.clear(g); var e = EX[cur];
      H.svgEl(g,'text',{x:360,y:30,fill:H.colors.fg,'font-size':17,'text-anchor':'middle','font-weight':600}, e.eq);
      var col = state ? e.b : e.a;
      if (cur==='mg' || cur==='sw'){
        // crucible / tongs
        H.svgEl(g,'path',{d:'M290,200 L310,270 L410,270 L430,200 Z', fill:'#2a3344', stroke:H.colors.fg2,'stroke-width':2});
        if (cur==='mg') H.svgEl(g,'rect',{x:320,y:state?235:120,width:state?80:12,height:state?25:90,fill:col,rx:3});
        else for (var i=0;i<26;i++) H.svgEl(g,'circle',{cx:320+((i*37)%80),cy:215+((i*13)%40),r:9,fill:'none',stroke:col,'stroke-width':2});
        if (state) for (var k=0;k<8;k++){ var a = k*Math.PI/4; H.arrow(g, 360+Math.cos(a)*90, 180+Math.sin(a)*60, 360+Math.cos(a)*140, 180+Math.sin(a)*95, H.colors.c2, 2); }
        if (state) H.svgEl(g,'text',{x:560,y:120,fill:H.colors.c2,'font-size':13}, 'heat + light lost');
        H.svgEl(g,'text',{x:560,y:140,fill:H.colors.c2,'font-size':13}, state ? 'to surroundings (open)' : '');
      } else {
        tube(g, H, 335, 65, 50, 170, col, '');
        if (cur==='co' && state){ H.svgEl(g,'path',{d:'M330,290 q10,-15 0,-30 M360,295 q10,-15 0,-30 M390,290 q10,-15 0,-30', stroke:H.colors.c2, fill:'none','stroke-width':2}); }
      }
      H.svgEl(g,'text',{x:140,y:170,fill:e.a,'font-size':14,'text-anchor':'middle','font-weight':600}, e.la);
      H.svgEl(g,'text',{x:140,y:190,fill:H.colors.muted,'font-size':12,'text-anchor':'middle'}, 'start');
      H.svgEl(g,'text',{x:580,y:200,fill:e.b,'font-size':14,'text-anchor':'middle','font-weight':600}, e.lb);
      H.svgEl(g,'text',{x:580,y:220,fill:H.colors.muted,'font-size':12,'text-anchor':'middle'}, 'after '+e.fwd);
      if (e.rv) H.arrow(g, 200, 275, 520, 275, H.colors.c3, 2.2, {double:true}); else H.arrow(g, 200, 275, 520, 275, H.colors.c4, 2.2);
      H.svgEl(g,'text',{x:360,y:305,fill: e.rv ? H.colors.c3 : H.colors.c4,'font-size':13,'text-anchor':'middle'}, e.rv ? 'reversible (⇌)' : 'irreversible (→)');
      bf.innerHTML = '▶ ' + e.fwd; br.innerHTML = '◀ ' + e.rev;
      ro.innerHTML = '<b>'+e.name+':</b> ' + e.note + (msg ? '<br><span style="color:'+H.colors.c4+'">'+msg+'</span>' : '');
    }
    draw();
  }

  // 2. dynamic equilibrium particle simulation + open/closed
  function visDynamic(root, H){
    var cv = H.canvas(root, 720, 260); var c = H.controls(root);
    var N = 120, P = [], kf = 0.35, kr = 0.35, open = false, mode = 'dynamic', t = 0, fA = 0, fB = 0;
    function reset(){ P = []; for (var i=0;i<N;i++) P.push({x:20+Math.random()*320, y:20+Math.random()*220, vx:(Math.random()-0.5)*120, vy:(Math.random()-0.5)*120, s:0, flash:0}); t = 0; acc = 0; fA = 0; fB = 0; gr.clear(); gr.push(0,[N,0]); }
    var sKf = H.slider(c, {label:'<span class="v1">k<sub>f</sub></span> forward', min:0.05, max:1, step:0.05, value:kf, color:H.colors.c1, onInput:function(v){ kf=v; }});
    var sKr = H.slider(c, {label:'<span class="v2">k<sub>r</sub></span> reverse', min:0.05, max:1, step:0.05, value:kr, color:H.colors.c2, onInput:function(v){ kr=v; }});
    var tOpen = H.toggle(c, {label:'System', options:[{value:false,label:'Closed'},{value:true,label:'Open (B escapes)'}], value:false, onChange:function(v){ open=v; }});
    var tMode = H.toggle(c, {label:'Model', options:[{value:'dynamic',label:'Dynamic'},{value:'static',label:'Static'}], value:'dynamic', onChange:function(v){ mode=v; }});
    H.button(c, '↺ Reset', function(){ kf = 0.35; kr = 0.35; open = false; mode = 'dynamic'; sKf.value = kf; sKr.value = kr; tOpen.value = false; tMode.value = 'dynamic'; reset(); });
    var ro = H.readout(root);
    var gr = timeGraph(root, H, {h:180, win:25, ylabel:'particles', series:[{label:'A', color:function(){return H.colors.c1;}},{label:'B', color:function(){return H.colors.c2;}}]});
    function hist(){ gr = gr; }
    reset();
    var acc = 0;
    H.loop(root, function(tt, dt){
      t += dt; var ctx = cv.ctx; cv.clear();
      var nA = 0, nB = 0, cA = 0, cB = 0;
      var settled = mode === 'static' && t > 6;
      P.forEach(function(p){
        if (p.gone) return;
        var sp = settled ? 0 : 1;
        p.x += p.vx*dt*sp; p.y += p.vy*dt*sp;
        if (p.x < 10){ p.x = 10; p.vx *= -1; } if (p.x > 350){ p.x = 350; p.vx *= -1; }
        if (p.y > 250){ p.y = 250; p.vy *= -1; }
        if (p.y < 10){ if (open && p.s===1 && p.x > 120 && p.x < 240) { p.gone = true; return; } p.y = 10; p.vy *= -1; }
        if (!settled){
          if (p.s===0 && Math.random() < kf*dt){ p.s = 1; p.flash = 0.4; cA++; }
          else if (p.s===1 && Math.random() < kr*dt){ p.s = 0; p.flash = 0.4; cB++; }
        }
        p.flash = Math.max(0, p.flash - dt);
        if (p.s) nB++; else nA++;
        ctx.beginPath(); ctx.arc(p.x, p.y, p.flash>0?6:4.5, 0, 7); ctx.fillStyle = p.s ? H.colors.c2 : H.colors.c1; ctx.fill();
        if (p.flash>0){ ctx.strokeStyle = '#fff'; ctx.lineWidth = 1; ctx.stroke(); }
      });
      // vessel
      ctx.strokeStyle = H.colors.fg2; ctx.lineWidth = 2; ctx.beginPath();
      if (open){ ctx.moveTo(120,4); ctx.lineTo(4,4); ctx.lineTo(4,256); ctx.lineTo(356,256); ctx.lineTo(356,4); ctx.lineTo(240,4); }
      else ctx.rect(4,4,352,252);
      ctx.stroke();
      if (open){ ctx.fillStyle = H.colors.c4; ctx.font='12px system-ui'; ctx.fillText('open: B lost to surroundings', 120, 20); }
      fA = fA*0.97 + (dt>0 ? cA/dt : 0)*0.03; fB = fB*0.97 + (dt>0 ? cB/dt : 0)*0.03;
      // rate bars
      var bx = 400; ctx.font='13px system-ui'; ctx.fillStyle = H.colors.fg; ctx.fillText('A ⇌ B   conversions per second', bx, 30);
      [[fA, H.colors.c1, 'forward rate (A→B)'], [fB, H.colors.c2, 'reverse rate (B→A)']].forEach(function(b, i){
        var y = 60 + i*60; ctx.fillStyle = '#1a2333'; ctx.fillRect(bx, y, 290, 24); ctx.fillStyle = b[1]; ctx.fillRect(bx, y, Math.min(290, b[0]*6), 24);
        ctx.fillStyle = H.colors.fg2; ctx.fillText(b[2] + ': ' + b[0].toFixed(1) + ' s⁻¹', bx, y+42);
      });
      var eq = settled ? 'Static: nothing is reacting (rates = 0). Not how chemical equilibrium works.' : (open ? 'Open: B escapes, reverse rate can never catch up → no equilibrium.' : (Math.abs(fA-fB) < 0.15*(fA+fB+0.01) && t > 8 ? 'Dynamic equilibrium: rate forward = rate reverse, counts constant (but particles still changing!)' : 'Approaching equilibrium…'));
      ctx.fillStyle = H.colors.c5; ctx.font='12.5px system-ui'; wrap(ctx, eq, bx, 200, 300, 16);
      acc += dt; if (acc > 0.1){ acc = 0; gr.push(t, [nA, nB]); gr.draw(); }
      ro.innerHTML = 'N<sub>A</sub> = <b style="color:'+H.colors.c1+'">'+nA+'</b> · N<sub>B</sub> = <b style="color:'+H.colors.c2+'">'+nB+'</b> · predicted equilibrium ratio B/A = <span class="v1">k<sub>f</sub></span>/<span class="v2">k<sub>r</sub></span> = '+H.fmt(kf/kr,3) + (open ? ' (not reached: open system)' : '');
    });
  }
  function wrap(ctx, text, x, y, w, lh){
    var words = text.split(' '), line = '';
    words.forEach(function(wd){ var tl = line + wd + ' '; if (ctx.measureText(tl).width > w && line){ ctx.fillText(line, x, y); y += lh; line = wd + ' '; } else line = tl; });
    ctx.fillText(line, x, y);
  }

  // 3. entropy / enthalpy: ΔG = ΔH − TΔS
  function visGibbs(root, H){
    var cv = H.canvas(root, 720, 300); var c = H.controls(root); var ro = H.readout(root);
    var RX = {
      comb: {n:'CH₄ combustion', eq:'CH₄(g) + 2O₂(g) → CO₂(g) + 2H₂O(l)', dH:-890, dS:-243},
      photo: {n:'Photosynthesis', eq:'6CO₂(g) + 6H₂O(l) → C₆H₁₂O₆(s) + 6O₂(g)', dH:2803, dS:-262},
      no2: {n:'N₂O₄ → 2NO₂ (equilibrium)', eq:'N₂O₄(g) ⇌ 2NO₂(g)', dH:57.2, dS:176},
      caco3: {n:'CaCO₃ decomposition', eq:'CaCO₃(s) → CaO(s) + CO₂(g)', dH:178, dS:161}
    };
    var cur = 'comb', T = 298;
    H.toggle(c, {label:'Reaction', options:[{value:'comb',label:'Combustion'},{value:'photo',label:'Photosynthesis'},{value:'no2',label:'N₂O₄ ⇌ 2NO₂'},{value:'caco3',label:'CaCO₃'}], value:cur, onChange:function(v){ cur=v; draw(); }});
    H.slider(c, {label:'<span class="v3">T</span>', min:200, max:2000, step:1, value:T, unit:'K', color:H.colors.c3, onInput:function(v){ T=v; draw(); }});
    function draw(){
      var r = RX[cur]; cv.clear();
      var g = function(t){ return r.dH - t*r.dS/1000; };
      var ys = [g(0), g(2000), 0]; var ymin = Math.min.apply(null, ys), ymax = Math.max.apply(null, ys); var pad = (ymax-ymin)*0.12 + 10;
      var ax = H.axes(cv, {x0:0, x1:2000, y0:ymin-pad, y1:ymax+pad+(ymax-ymin)*0.22, xlabel:'temperature T (K)', ylabel:'ΔG° (kJ mol⁻¹)', yfmt:function(v){ return Math.round(v); }});
      var ctx = cv.ctx;
      ctx.strokeStyle = H.colors.fg2; ctx.setLineDash([5,4]); ctx.beginPath(); ctx.moveTo(ax.X(0), ax.Y(0)); ctx.lineTo(ax.X(2000), ax.Y(0)); ctx.stroke(); ctx.setLineDash([]);
      ax.plot(g, H.colors.c4, 2.6);
      var x = ax.X(T), y = ax.Y(g(T));
      ctx.fillStyle = H.colors.c3; ctx.beginPath(); ctx.arc(x, y, 6, 0, 7); ctx.fill();
      ctx.fillStyle = H.colors.fg; ctx.font = '13px system-ui'; ctx.textAlign='left'; ctx.fillText(r.eq, 70, 30);
      ctx.fillStyle = H.colors.muted; ctx.fillText('spontaneous below dashed line (ΔG° < 0)', 70, 48);
      var G = g(T); var cross = r.dH/(r.dS/1000);
      var verdict = G < -50 ? 'ΔG° ≪ 0: goes essentially to completion (non-equilibrium; reverse not spontaneous)' : (G > 50 ? 'ΔG° ≫ 0: not spontaneous; needs continuous energy input (e.g. light)' : 'ΔG° ≈ 0: significant amounts of reactants AND products → equilibrium system');
      ro.innerHTML = '<span class="v1">ΔH°</span> = '+r.dH+' kJ mol⁻¹ · <span class="v2">ΔS°</span> = '+r.dS+' J K⁻¹ mol⁻¹ · <span class="v4">ΔG°</span> = <b>'+H.fmt(G,4)+' kJ mol⁻¹</b>' + (cross > 0 ? ' · ΔG° = 0 at T = '+H.fmt(cross,3)+' K' : ' · same sign at all T') + '<br>' + verdict;
    }
    draw();
  }

  // Maxwell–Boltzmann
  function mbFrac(T, Ea){ // fraction of molecules with E >= Ea (2D-style: exp(-Ea/RT)) using chi-like 3D form numerically
    var kT = R*T/1000, s = 0, tot = 0, dE = 0.2;
    for (var E=0; E<200; E+=dE){ var f = Math.sqrt(E)*Math.exp(-E/kT); tot += f; if (E >= Ea) s += f; }
    return s/tot;
  }
  function visCollision(root, H){
    var cv = H.canvas(root, 720, 300); var c = H.controls(root); var ro = H.readout(root);
    var T = 300, Ea = 12, cat = false, conc = 1;
    H.slider(c, {label:'<span class="v3">T</span>', min:250, max:600, step:5, value:T, unit:'K', color:H.colors.c3, onInput:function(v){ T=v; draw(); }});
    H.slider(c, {label:'<span class="v4">E<sub>a</sub></span> (model)', min:5, max:25, step:0.5, value:Ea, unit:'kJ mol⁻¹', color:H.colors.c4, onInput:function(v){ Ea=v; draw(); }});
    H.slider(c, {label:'concentration ×', min:0.5, max:3, step:0.1, value:1, color:H.colors.c1, onInput:function(v){ conc=v; draw(); }});
    H.toggle(c, {label:'Catalyst', options:[{value:false,label:'Off'},{value:true,label:'On'}], value:false, onChange:function(v){ cat=v; draw(); }});
    function draw(){
      cv.clear(); var kT = R*T/1000, Eeff = cat ? Ea*0.6 : Ea;
      var norm = function(t){ var m = t*R/1000/2; return Math.sqrt(m)*Math.exp(-0.5)/Math.pow(t*R/1000,1.5); };
      var f = function(E){ return Math.sqrt(E)*Math.exp(-E/kT)/Math.pow(kT,1.5); };
      var ymax = 0.23;
      var ax = H.axes(cv, {x0:0, x1:30, y0:0, y1:ymax, xlabel:'kinetic energy of collision (kJ mol⁻¹)', ylabel:'fraction of particles', yfmt:function(){ return ''; }});
      var ctx = cv.ctx;
      ctx.fillStyle = 'rgba(240,120,170,0.35)'; ctx.beginPath(); ctx.moveTo(ax.X(Eeff), ax.Y(0));
      for (var E=Eeff; E<=30; E+=0.2) ctx.lineTo(ax.X(E), ax.Y(f(E))); ctx.lineTo(ax.X(30), ax.Y(0)); ctx.fill();
      ax.plot(function(E){ return f(E); }, H.colors.c3, 2.6);
      ax.plot(function(E){ return Math.sqrt(E)*Math.exp(-E/(R*300/1000))/Math.pow(R*300/1000,1.5); }, H.colors.muted, 1.2);
      [[Ea, H.colors.c4, 'Eₐ'], cat ? [Eeff, H.colors.c5, 'Eₐ (catalysed)'] : null].forEach(function(m){ if (!m) return; ctx.strokeStyle = m[1]; ctx.lineWidth = 2; ctx.setLineDash([5,4]); ctx.beginPath(); ctx.moveTo(ax.X(m[0]), ax.Y(0)); ctx.lineTo(ax.X(m[0]), ax.Y(ymax*0.9)); ctx.stroke(); ctx.setLineDash([]); ctx.fillStyle = m[1]; ctx.font='12px system-ui'; ctx.textAlign='left'; ctx.fillText(m[2], ax.X(m[0])+4, ax.Y(ymax*0.85)); });
      ctx.fillStyle = H.colors.muted; ctx.font='11px system-ui'; ctx.fillText('grey: 300 K reference', ax.X(20), ax.Y(ymax*0.97));
      var fr = mbFrac(T, Eeff), fr0 = mbFrac(300, Ea);
      var rate = conc*conc*Math.sqrt(T/300)*fr/fr0;
      ro.innerHTML = 'Fraction of collisions with E ≥ <span class="v4">E<sub>a</sub></span>: <b>'+H.fmt(fr*100,3)+'%</b> · collision frequency ∝ [reactant]² = '+H.fmt(conc*conc,3)+' · relative rate ≈ <b>'+H.fmt(rate,3)+'×</b> (vs 300 K, no catalyst)' + (cat ? '<br>Catalyst lowers Eₐ for BOTH forward and reverse equally → faster to reach equilibrium, same position.' : '');
    }
    draw();
  }

  // Le Chatelier N2O4 ⇌ 2NO2
  function no2Sys(){ return {sp:[{n:'N₂O₄', c:0.030},{n:'NO₂', c:0.010}], nu:[-1, 2], K:function(T){ return vh(0.0061, 57200, T); }, kr:function(T){ return 50*Math.exp(-10000/R*(1/T-1/298)); }, tau:0.9}; }
  function visNO2(root, H, showRates){
    var s = H.svg(root, 720, 170); var g = H.svgEl(s,'g'); var c = H.controls(root); var ro = H.readout(root);
    var sys = no2Sys(), T = 298, V = 1.0, t = 0, mark = null, acc = 0;
    for (var i=0;i<20;i++) relax(sys, T, 5);
    var sT = H.slider(c, {label:'<span class="v3">T</span>', min:273, max:373, step:1, value:298, unit:'K', color:H.colors.c3, onInput:function(v){ T=v; mark = (v>T?'':'') + 'T → '+v+' K'; }});
    var sV = H.slider(c, {label:'<span class="v5">V</span> (syringe)', min:0.5, max:2, step:0.05, value:1, unit:'L', color:H.colors.c5, onInput:function(v){ var f = V/v; sys.sp.forEach(function(x){ x.c *= f; }); V = v; mark = 'V → '+v+' L'; }});
    H.button(c, '+ N₂O₄', function(){ sys.sp[0].c += 0.015; mark = '+N₂O₄'; });
    H.button(c, '+ NO₂', function(){ sys.sp[1].c += 0.015; mark = '+NO₂'; });
    var series = showRates ? [{label:'forward rate', color:function(){return H.colors.c1;}},{label:'reverse rate', color:function(){return H.colors.c2;}}]
                           : [{label:'[N₂O₄]', color:function(){return H.colors.c1;}},{label:'[NO₂]', color:function(){return H.colors.c2;}}];
    var gr = timeGraph(root, H, {h:210, win:20, ylabel: showRates ? 'rate (mol L⁻¹ s⁻¹)' : 'concentration (mol L⁻¹)', series:series});
    H.loop(root, function(tt, dt){
      t += dt; relax(sys, T, dt);
      acc += dt; if (acc < 0.08) return; acc = 0;
      var rr = rates(sys, T);
      gr.push(t, showRates ? [rr.f, rr.r] : [sys.sp[0].c, sys.sp[1].c], mark); mark = null; gr.draw();
      // syringe
      H.clear(g); var len = 300*V/2; var bx = 60;
      var brown = mix('#1b2230', '#8a3d10', Math.min(1, sys.sp[1].c/0.06));
      H.svgEl(g,'rect',{x:bx, y:50, width:len, height:70, fill:brown});
      H.svgEl(g,'path',{d:'M'+bx+',45 L'+(bx+360)+',45 M'+bx+',125 L'+(bx+360)+',125 M'+bx+',45 L'+bx+',125', stroke:H.colors.fg2, 'stroke-width':2.5, fill:'none'});
      H.svgEl(g,'rect',{x:bx+len, y:48, width:8, height:74, fill:H.colors.fg2});
      H.svgEl(g,'rect',{x:bx+len+8, y:80, width:330-len, height:10, fill:H.colors.fg2});
      H.svgEl(g,'text',{x:bx+len/2, y:150, fill:H.colors.c5, 'font-size':12, 'text-anchor':'middle'}, 'V = '+V.toFixed(2)+' L');
      H.svgEl(g,'text',{x:520, y:55, fill:H.colors.fg, 'font-size':15}, 'N₂O₄(g) ⇌ 2NO₂(g)');
      H.svgEl(g,'text',{x:520, y:76, fill:H.colors.muted, 'font-size':12}, 'colourless      brown');
      H.svgEl(g,'text',{x:520, y:98, fill:H.colors.c2, 'font-size':12}, 'ΔH = +57 kJ mol⁻¹ (forward endo)');
      var Q = sys.sp[1].c*sys.sp[1].c/sys.sp[0].c, K = sys.K(T);
      var dir = Math.abs(Math.log(Q/K)) < 0.03 ? 'at equilibrium' : (Q < K ? 'Q < K → shifting right (→ NO₂)' : 'Q > K → shifting left (→ N₂O₄)');
      H.svgEl(g,'text',{x:520, y:122, fill:H.colors.c5, 'font-size':12.5, 'font-weight':600}, dir);
      ro.innerHTML = '[<span class="v1">N₂O₄</span>] = '+H.fmt(sys.sp[0].c,3)+' · [<span class="v2">NO₂</span>] = '+H.fmt(sys.sp[1].c,3)+' mol L⁻¹ · <span class="v6">Q</span> = '+H.fmt(Q,3)+' · <span class="v6">K<sub>eq</sub></span>('+T+' K) = '+H.fmt(K,3) + (showRates ? ' · rate<sub>f</sub> = '+H.fmt(rr.f,3)+', rate<sub>r</sub> = '+H.fmt(rr.r,3) : '');
    });
  }

  // FeSCN / CoCl2 concentration & temperature
  function visIons(root, H){
    var s = H.svg(root, 720, 190); var g = H.svgEl(s,'g'); var c = H.controls(root); var bc = H.controls(root); var ro = H.readout(root);
    var SYS = {
      fe: function(){ return {sp:[{n:'Fe³⁺',c:0.010},{n:'SCN⁻',c:0.010},{n:'FeSCN²⁺',c:0}], nu:[-1,-1,1], K:function(T){ return vh(150,-30000,T); }, tau:0.7}; },
      co: function(){ return {sp:[{n:'[Co(H₂O)₆]²⁺',c:0.10},{n:'Cl⁻',c:2.0},{n:'[CoCl₄]²⁻',c:0}], nu:[-1,-4,1], K:function(T){ return vh(0.0123,50000,T); }, tau:0.7}; }
    };
    var cur = 'fe', sys = SYS.fe(), T = 298, t = 0, mark = null, acc = 0;
    function settle(){ for (var i=0;i<30;i++) relax(sys, T, 5); }
    settle();
    var grS = [{label:'', color:function(){return H.colors.c5;}},{label:'', color:function(){return H.colors.c1;}},{label:'', color:function(){return H.colors.c4;}}];
    function labels(){ sys.sp.forEach(function(x,i){ grS[i].label = '['+x.n+']'; }); }
    labels();
    H.toggle(c, {label:'System', options:[{value:'fe',label:'Fe³⁺ / SCN⁻'},{value:'co',label:'CoCl₂ in HCl'}], value:'fe', onChange:function(v){ cur=v; sys = SYS[v](); settle(); labels(); buttons(); }});
    H.slider(c, {label:'<span class="v3">T</span>', min:273, max:373, step:1, value:298, unit:'K', color:H.colors.c3, onInput:function(v){ T=v; mark='T → '+v+' K'; }});
    function buttons(){
      H.clear(bc);
      if (cur==='fe'){
        H.button(bc, '+ Fe(NO₃)₃', function(){ sys.sp[0].c += 0.006; mark='+Fe³⁺'; });
        H.button(bc, '+ KSCN', function(){ sys.sp[1].c += 0.006; mark='+SCN⁻'; });
        H.button(bc, '+ AgNO₃ (AgSCN↓)', function(){ sys.sp[1].c = Math.max(0, sys.sp[1].c - 0.004); mark='Ag⁺ removes SCN⁻'; });
        H.button(bc, '+ water (dilute ×2)', function(){ sys.sp.forEach(function(x){ x.c/=2; }); mark='diluted'; });
      } else {
        H.button(bc, '+ conc. HCl', function(){ sys.sp[1].c += 2; mark='+Cl⁻'; });
        H.button(bc, '+ AgNO₃ (AgCl↓)', function(){ sys.sp[1].c = Math.max(0, sys.sp[1].c - 1); mark='Ag⁺ removes Cl⁻'; });
        H.button(bc, '+ water (dilute ×2)', function(){ sys.sp.forEach(function(x){ x.c/=2; }); mark='diluted'; });
      }
    }
    buttons();
    var gr = timeGraph(root, H, {h:210, win:20, ylabel:'concentration (mol L⁻¹)', series:grS});
    H.loop(root, function(tt, dt){
      t += dt; relax(sys, T, dt);
      acc += dt; if (acc < 0.08) return; acc = 0;
      var sc = cur==='co' ? [0.1/0.012, 1/0.25, 0.1/0.012] : [1,1,1];
      // plot Cl- scaled down for co so all visible: show Cl⁻ /25
      var vals = cur==='co' ? [sys.sp[0].c, sys.sp[1].c/40, sys.sp[2].c] : [sys.sp[0].c, sys.sp[1].c, sys.sp[2].c];
      if (cur==='co') grS[1].label = '[Cl⁻] ÷ 40';
      gr.push(t, vals, mark); mark=null; gr.draw();
      H.clear(g);
      var col, eqn, note;
      if (cur==='fe'){ var fr = sys.sp[2].c/0.008; col = mix('#d8c070', '#8a0a18', Math.min(1, fr)); eqn = 'Fe³⁺(aq) + SCN⁻(aq) ⇌ FeSCN²⁺(aq)'; note = 'yellow          colourless        blood red   (ΔH < 0)'; }
      else { var tot = sys.sp[0].c + sys.sp[2].c; var fb = sys.sp[2].c/Math.max(1e-9,tot); col = mix('#e07aa8', '#2f5fd8', fb); eqn = '[Co(H₂O)₆]²⁺ + 4Cl⁻ ⇌ [CoCl₄]²⁻ + 6H₂O'; note = 'pink                                    blue        (ΔH > 0)'; }
      H.svgEl(g,'path',{d:'M80,30 L90,170 L190,170 L200,30', fill:'none', stroke:H.colors.fg2, 'stroke-width':2.5});
      H.svgEl(g,'path',{d:'M84,70 L90,168 L190,168 L196,70 Z', fill:col});
      H.svgEl(g,'text',{x:240, y:60, fill:H.colors.fg, 'font-size':16}, eqn);
      H.svgEl(g,'text',{x:240, y:82, fill:H.colors.muted, 'font-size':12, style:'white-space:pre'}, note);
      var Q = Qval(sys), K = sys.K(T);
      var dir = Math.abs(Math.log(Q/K)) < 0.03 ? 'At equilibrium (Q = K)' : (Q < K ? 'Q < K → net forward reaction' : 'Q > K → net reverse reaction');
      H.svgEl(g,'text',{x:240, y:120, fill:H.colors.c5, 'font-size':14, 'font-weight':600}, dir);
      H.svgEl(g,'text',{x:240, y:145, fill:H.colors.fg2, 'font-size':12}, 'K(T) = '+H.fmt(K,3)+'   Q = '+H.fmt(Q,3));
      ro.innerHTML = sys.sp.map(function(x,i){ return '[<span class="v'+[5,1,4][i]+'">'+x.n+'</span>] = '+H.fmt(x.c,3); }).join(' · ') + ' mol L⁻¹';
    });
  }

  // energy profile
  function visProfile(root, H){
    var s = H.svg(root, 720, 340); var g = H.svgEl(s,'g'); var c = H.controls(root); var ro = H.readout(root);
    var Ea = 80, dH = -40, cat = false, T = 298;
    H.slider(c, {label:'<span class="v4">E<sub>a</sub></span> forward', min:20, max:150, step:1, value:Ea, unit:'kJ mol⁻¹', color:H.colors.c4, onInput:function(v){ Ea=v; draw(); }});
    H.slider(c, {label:'<span class="v2">ΔH</span>', min:-100, max:100, step:1, value:dH, unit:'kJ mol⁻¹', color:H.colors.c2, onInput:function(v){ dH=v; draw(); }});
    H.slider(c, {label:'<span class="v3">T</span>', min:273, max:600, step:1, value:T, unit:'K', color:H.colors.c3, onInput:function(v){ T=v; draw(); }});
    H.toggle(c, {label:'Catalyst', options:[{value:false,label:'Off'},{value:true,label:'On'}], value:false, onChange:function(v){ cat=v; draw(); }});
    function draw(){
      H.clear(g); if (Ea < dH + 5) Ea = dH + 5;
      var sc = 1.1, y0 = 220, x0 = 80, x1 = 640;
      var yR = y0, yP = y0 - dH*sc, yTS = y0 - Ea*sc, yTSc = y0 - Math.max(dH, 0)*sc - (Ea - Math.max(dH,0))*0.55*sc;
      H.svgEl(g,'line',{x1:60,y1:330,x2:60,y2:20,stroke:H.colors.line2,'stroke-width':1.5});
      H.svgEl(g,'text',{x:40,y:180,fill:H.colors.fg2,'font-size':12,transform:'rotate(-90 40 180)','text-anchor':'middle'}, 'potential energy');
      H.svgEl(g,'text',{x:360,y:336,fill:H.colors.fg2,'font-size':12,'text-anchor':'middle'}, 'reaction progress →');
      function curve(yts, col, dash){ H.svgEl(g,'path',{d:'M'+x0+','+yR+' L180,'+yR+' C260,'+yR+' 280,'+yts+' 340,'+yts+' C400,'+yts+' 420,'+yP+' 500,'+yP+' L'+x1+','+yP, fill:'none', stroke:col, 'stroke-width':3, 'stroke-dasharray':dash||null}); }
      H.svgEl(g,'line',{x1:140,y1:yTS,x2:580,y2:yTS,stroke:H.colors.muted,'stroke-dasharray':'3 4'});
      curve(yTS, H.colors.fg);
      if (cat) curve(yTSc, H.colors.c5, '7 5');
      H.arrow(g, 150, yR, 150, yTS, H.colors.c4, 2, {label:'Eₐ(fwd) = '+Ea, dx:-60, dy:-8});
      H.arrow(g, 560, yP, 560, yTS, H.colors.c1, 2, {label:'Eₐ(rev) = '+(Ea-dH), dx:-30, dy:-8});
      H.arrow(g, 610, yR, 610, yP, H.colors.c2, 2, {label:'ΔH', dx:6, dy:(yP-yR)/2+5});
      H.svgEl(g,'line',{x1:120,y1:yR,x2:640,y2:yR,stroke:H.colors.muted,'stroke-dasharray':'3 4'});
      H.svgEl(g,'text',{x:x0,y:yR+18,fill:H.colors.fg2,'font-size':12}, 'reactants');
      H.svgEl(g,'text',{x:520,y:yP+(dH>0?-8:18),fill:H.colors.fg2,'font-size':12}, 'products');
      var K = vh(1, dH*1000, T);
      ro.innerHTML = '<span class="v4">E<sub>a</sub>(fwd)</span> = '+Ea+' kJ mol⁻¹ · <span class="v1">E<sub>a</sub>(rev)</span> = E<sub>a</sub>(fwd) − ΔH = <b>'+(Ea-dH)+' kJ mol⁻¹</b> · reaction is '+(dH<0?'exothermic':(dH>0?'endothermic':'thermoneutral')) +
        '<br>K('+T+' K) / K(298 K) ≈ <b>'+H.fmt(K,3)+'</b> → '+(Math.abs(Math.log(K))<0.01 ? 'no change in position' : (K>1 ? 'equilibrium lies further RIGHT' : 'equilibrium lies further LEFT')) +
        (cat ? '<br><span style="color:'+H.colors.c5+'">Catalyst lowers both barriers by the same amount: ΔH and K unchanged; equilibrium reached sooner.</span>' : '');
    }
    draw();
  }

  /* =================== module =================== */
  HSC.registerModule({
    subject:'chemistry', id:'c5', title:'Module 5: Equilibrium and Acid Reactions', order:5, part:1,
    topics:[
    { id:'c5a-t1', title:'Static and Dynamic Equilibrium',
      iq:'Inquiry question: What happens when chemical reactions do not go through to completion?',
      points:[
      { id:'c5a-t1-1', title:'Investigating reversibility of reactions',
        syllabus:'conduct practical investigations to analyse the reversibility of chemical reactions, e.g. cobalt(II) chloride hydrated and dehydrated; iron(III) nitrate and potassium thiocyanate; burning magnesium; burning steel wool',
        intuition:'<p>A reaction is <b>reversible</b> if its products can turn back into reactants under similar conditions; you see a colour change go back and forth. Combustion reactions release so much energy (to an open surroundings) that the products cannot practically be turned back.</p>',
        visual:{ init:visReversibility },
        formula:'<div class="eq"><span class="e"><span class="v4">CoCl₂·6H₂O(s)</span> ⇌ <span class="v1">CoCl₂(s)</span> + 6H₂O(g)</span><span class="e">Fe³⁺(aq) + SCN⁻(aq) ⇌ <span class="v4">FeSCN²⁺(aq)</span></span><span class="e">2Mg(s) + O₂(g) <span class="v2">→</span> 2MgO(s)</span></div><ul class="vars"><li><b>⇌</b> reversible: both directions occur</li><li><b class="v2">→</b> irreversible (goes to completion)</li><li><b class="v4">pink / red</b>, <b class="v1">blue</b> observable indicators of direction</li></ul>',
        trap:'<b>Trap:</b> &quot;The colour changed back&quot; is evidence of reversibility only if the <i>same chemical species</i> reform. For combustion, say <i>why</i> it is irreversible: large negative ΔH, products in an open system, reverse reaction has an extremely high E<sub>a</sub> and is non-spontaneous.',
        check:{
          q:'A student heats pink hydrated cobalt(II) chloride, which turns blue, then adds water and it turns pink again. The student then burns magnesium ribbon in air. Using equations, explain why the first reaction is classified as reversible but the second is not. (4 marks)',
          marks:4,
          steps:['Reversible: CoCl₂·6H₂O(s) (pink) ⇌ CoCl₂(s) (blue) + 6H₂O(g). Heating drives off water (forward, endothermic); adding water reforms the hydrate (reverse).','The same species are regenerated under laboratory conditions, shown by the colour returning to pink.','Irreversible: 2Mg(s) + O₂(g) → 2MgO(s); highly exothermic, energy (heat and light) is released to the surroundings in an open system.','The reverse reaction would require a very large energy input / has a very high activation energy and is non-spontaneous (ΔG ≫ 0), so MgO does not revert to Mg and O₂.'],
          criteria:[['Correct balanced equation for CoCl₂ hydration with ⇌ and colour link',1],['Explains reversibility: same species reform when conditions change',1],['Correct equation for Mg combustion',1],['Explains irreversibility in terms of energy released / open system / reverse not feasible',1]]
        }
      },
      { id:'c5a-t1-2', title:'Static vs dynamic equilibrium; open vs closed',
        syllabus:'model static and dynamic equilibrium and analyse the differences between open and closed systems',
        intuition:'<p>In a <b>dynamic</b> equilibrium both reactions keep happening, but at equal rates, so concentrations stay constant. A <b>static</b> equilibrium has nothing happening (like a balanced see-saw). Equilibrium only forms in a <b>closed</b> system: if a product escapes (open system), the reverse reaction can never catch up.</p>',
        visual:{ init:visDynamic },
        formula:'<div class="eq"><span class="e">A ⇌ B</span><span class="e">at equilibrium: <span class="v1">rate<sub>forward</sub></span> = <span class="v2">rate<sub>reverse</sub></span></span><span class="e">macroscopic properties constant</span></div><ul class="vars"><li><b class="v1">rate<sub>f</sub></b> A → B conversions per second</li><li><b class="v2">rate<sub>r</sub></b> B → A conversions per second</li><li><b>closed system</b> matter cannot enter/leave; energy can</li><li><b>open system</b> matter and energy exchanged</li></ul>',
        trap:'<b>Trap:</b> Equilibrium does <b>not</b> mean equal concentrations of reactants and products, and it does not mean the reaction has stopped. Say &quot;rates of forward and reverse reactions are equal, so concentrations remain constant&quot;.',
        check:{
          q:'Calcium carbonate is heated strongly in (i) a sealed steel container and (ii) an open crucible. CaCO₃(s) ⇌ CaO(s) + CO₂(g). Explain, with reference to reaction rates, why equilibrium is established in only one case, and justify why the equilibrium is described as dynamic. (4 marks)',
          marks:4,
          steps:['(i) Sealed container is a closed system: CO₂ cannot escape, so [CO₂] builds up and the reverse rate (CaO + CO₂ → CaCO₃) increases.','Forward rate stays essentially constant (solid), so eventually rate<sub>forward</sub> = rate<sub>reverse</sub> and equilibrium is established; amount of CO₂ then stays constant.','(ii) Open crucible: CO₂ escapes, reverse reaction rate stays near zero, so decomposition goes to completion; no equilibrium.','Dynamic: at equilibrium both reactions continue at equal rates at the particle level (e.g. isotopically labelled ¹⁴CO₂ would appear in CaCO₃), even though macroscopic properties are constant.'],
          criteria:[['Identifies closed system → CO₂ retained, reverse rate increases',1],['States equilibrium when forward rate = reverse rate',1],['Explains open system: CO₂ lost, reaction goes to completion',1],['Justifies dynamic: both reactions continue at equal rates',1]]
        }
      },
      { id:'c5a-t1-3', title:'Entropy, enthalpy and non-equilibrium systems',
        syllabus:'analyse examples of non-equilibrium systems in terms of the effect of entropy and enthalpy, e.g. combustion reactions, photosynthesis',
        intuition:'<p>Reactions are driven by two tendencies: releasing energy (ΔH &lt; 0) and spreading out / increasing disorder (ΔS &gt; 0). ΔG° combines them. If ΔG° is hugely negative (combustion) the reaction goes to completion; if hugely positive (photosynthesis) it only happens with continuous energy input. Only when ΔG° is near zero do we see a real equilibrium mixture.</p>',
        visual:{ init:visGibbs },
        formula:'<div class="eq"><span class="e"><span class="v4">ΔG°</span> = <span class="v1">ΔH°</span> − <span class="v3">T</span><span class="v2">ΔS°</span></span></div><ul class="vars"><li><b class="v4">ΔG°</b> Gibbs free energy change (kJ mol⁻¹); &lt; 0 spontaneous</li><li><b class="v1">ΔH°</b> enthalpy change (kJ mol⁻¹)</li><li><b class="v3">T</b> absolute temperature (K)</li><li><b class="v2">ΔS°</b> entropy change (J K⁻¹ mol⁻¹ → divide by 1000)</li></ul>',
        trap:'<b>Trap:</b> Units! ΔS° is in J K⁻¹ mol⁻¹ and ΔH° in kJ mol⁻¹, so convert ΔS° to kJ (÷1000) before using ΔG° = ΔH° − TΔS°. And &quot;spontaneous&quot; says nothing about rate: methane + O₂ needs a spark (E<sub>a</sub>).',
        check:{
          q:'For the combustion of methane, CH₄(g) + 2O₂(g) → CO₂(g) + 2H₂O(l), ΔH° = −890 kJ mol⁻¹ and ΔS° = −243 J K⁻¹ mol⁻¹. (a) Calculate ΔG° at 298 K. (b) Calculate the temperature above which the reaction would no longer be spontaneous. (c) Explain why combustion is regarded as a non-equilibrium system. (4 marks)',
          marks:4,
          steps:['(a) ΔG° = ΔH° − TΔS° = −890 − (298)(−0.243) = −890 + 72.4 = <b>−818 kJ mol⁻¹</b>','(b) ΔG° = 0 when T = ΔH°/ΔS° = (−890)/(−0.243) = <b>3.66 × 10³ K</b>','(c) ΔG° is very large and negative at normal temperatures (enthalpy term dominates the unfavourable entropy decrease), so the reaction goes essentially to completion.','The reverse reaction is non-spontaneous (ΔG° = +818 kJ mol⁻¹) and the system is open (heat and gaseous products escape), so no equilibrium is established.'],
          criteria:[['Correct ΔG° with unit conversion of ΔS° and units',1],['Correct temperature 3.66 × 10³ K',1],['Explains ΔG° ≪ 0: reaction goes to completion, enthalpy-driven',1],['Links to reverse non-spontaneous / open system → non-equilibrium',1]]
        }
      },
      { id:'c5a-t1-4', title:'Collision theory, reaction rate and equilibrium',
        syllabus:'investigate the relationship between collision theory and reaction rate in order to analyse chemical equilibrium reactions',
        intuition:'<p>Particles react only when they collide with enough energy (≥ E<sub>a</sub>) and the right orientation. Raising temperature shifts the energy distribution so many more collisions clear the barrier; higher concentration means more frequent collisions. At equilibrium, the forward and reverse collision-success rates are equal.</p>',
        visual:{ init:visCollision },
        formula:'<div class="eq"><span class="e">rate ∝ (collision frequency) × (fraction with E ≥ <span class="v4">E<sub>a</sub></span>) × (orientation factor)</span></div><ul class="vars"><li><b class="v4">E<sub>a</sub></b> activation energy (kJ mol⁻¹)</li><li><b class="v3">T</b> temperature: widens/flattens the distribution</li><li><b class="v1">concentration</b> raises collision frequency</li><li><b class="v5">catalyst</b> alternative pathway, lower E<sub>a</sub></li></ul>',
        trap:'<b>Trap:</b> Temperature increases rate mainly because a much larger <i>fraction of collisions have E ≥ E<sub>a</sub></i>, not just because collisions are more frequent. A catalyst speeds up forward <i>and</i> reverse equally: it does not shift the equilibrium position.',
        check:{
          q:'For the reaction H₂(g) + I₂(g) ⇌ 2HI(g), explain using collision theory how (a) increasing the temperature and (b) adding a catalyst affect the rates of the forward and reverse reactions and the time taken to reach equilibrium. (4 marks)',
          marks:4,
          steps:['(a) Higher T → particles have greater average kinetic energy, so a greater fraction of collisions have energy ≥ E<sub>a</sub> (and collisions are more frequent).','Both forward and reverse rates increase, so equilibrium is reached in less time (the position may also change depending on ΔH).','(b) A catalyst provides an alternative pathway with lower E<sub>a</sub> for both forward and reverse reactions, so a greater fraction of collisions are successful in both directions.','Forward and reverse rates increase by the same factor, so equilibrium is reached faster but the equilibrium position (and K) is unchanged.'],
          criteria:[['Links temperature to fraction of collisions with E ≥ Eₐ',1],['States both forward and reverse rates increase → equilibrium reached faster',1],['Explains catalyst lowers Eₐ via alternative pathway for both directions',1],['States catalyst does not change equilibrium position',1]]
        }
      }]
    },
    { id:'c5a-t2', title:'Factors that Affect Equilibrium',
      iq:'Inquiry question: What factors affect equilibrium and how?',
      points:[
      { id:'c5a-t2-1', title:'Le Chatelier: temperature, pressure & volume (NO₂/N₂O₄)',
        syllabus:'investigate the effects of temperature, concentration, volume and/or pressure on a system at equilibrium and explain how Le Chatelier\u2019s principle can be used to predict such effects (e.g. nitrogen dioxide and dinitrogen tetroxide)',
        intuition:'<p>Le Chatelier: if a system at equilibrium is disturbed, it shifts to <b>partially counteract</b> the change. Squash the syringe and the system makes fewer gas molecules (more N₂O₄); heat it and the endothermic direction is favoured (more brown NO₂).</p>',
        visual:{ init:function(root,H){ visNO2(root, H, false); } },
        formula:'<div class="eq"><span class="e"><span class="v1">N₂O₄(g)</span> ⇌ <span class="v2">2NO₂(g)</span>   ΔH = +57 kJ mol⁻¹</span><span class="e"><span class="v6">K<sub>eq</sub></span> = <span class="frac"><span>[<span class="v2">NO₂</span>]<sup>2</sup></span><span>[<span class="v1">N₂O₄</span>]</span></span></span></div><ul class="vars"><li><b class="v1">N₂O₄</b> colourless</li><li><b class="v2">NO₂</b> brown</li><li><b class="v3">T</b> only factor that changes K</li><li><b class="v5">V</b> smaller V → higher pressure → shift to fewer gas moles</li></ul>',
        trap:'<b>Trap:</b> When the syringe is compressed the colour first gets <i>darker</i> (every concentration rises), then partially <i>lightens</i> as the shift to N₂O₄ occurs; it never returns to the original colour. &quot;Partially counteracts&quot; is the key phrase, and only temperature changes K<sub>eq</sub>.',
        check:{
          q:'A sealed gas syringe contains an equilibrium mixture: N₂O₄(g) ⇌ 2NO₂(g), ΔH = +57 kJ mol⁻¹. (a) The plunger is quickly pushed in to halve the volume at constant temperature. Describe and explain the colour changes observed. (b) The syringe is then placed in an ice bath. Predict and explain the effect on the colour and on K<sub>eq</sub>. (5 marks)',
          marks:5,
          steps:['(a) Immediately, concentrations of both gases double, so the mixture appears darker brown.','By Le Chatelier\u2019s principle the system partially counteracts the increase in pressure by shifting to the side with fewer moles of gas (1 mol N₂O₄ vs 2 mol NO₂): net reverse reaction.','[NO₂] decreases somewhat, so the colour lightens, but remains darker than the original (change only partially counteracted).','(b) Cooling: the system shifts in the exothermic direction (reverse) to partially counteract the decrease in temperature → more colourless N₂O₄, colour becomes paler.','Because the forward reaction is endothermic, decreasing temperature decreases K<sub>eq</sub>.'],
          criteria:[['Initial darkening due to increased concentration',1],['Shift to fewer gas moles explained with Le Chatelier',1],['Final colour lighter than immediately after but darker than original',1],['Cooling favours exothermic reverse → paler',1],['K<sub>eq</sub> decreases with justification',1]]
        }
      },
      { id:'c5a-t2-2', title:'Le Chatelier: concentration (FeSCN²⁺, CoCl₂)',
        syllabus:'investigate effects of concentration and temperature: heating cobalt(II) chloride hydrate; iron(III) thiocyanate and varying concentration of ions',
        intuition:'<p>Adding a reactant raises Q below K, so the forward reaction speeds up until balance returns; removing a species (e.g. precipitating it with Ag⁺) does the opposite. Diluting with water favours the side with more dissolved particles. Colour tells you which way it went.</p>',
        visual:{ init:visIons },
        formula:'<div class="eq"><span class="e"><span class="v5">Fe³⁺</span>(aq) + <span class="v1">SCN⁻</span>(aq) ⇌ <span class="v4">FeSCN²⁺</span>(aq)</span><span class="e">K<sub>eq</sub> = <span class="frac"><span>[<span class="v4">FeSCN²⁺</span>]</span><span>[<span class="v5">Fe³⁺</span>][<span class="v1">SCN⁻</span>]</span></span></span><span class="e"><span class="v5">[Co(H₂O)₆]²⁺</span> + 4<span class="v1">Cl⁻</span> ⇌ <span class="v4">[CoCl₄]²⁻</span> + 6H₂O   ΔH &gt; 0</span></div><ul class="vars"><li><b class="v6">Q &lt; K</b> net forward</li><li><b class="v6">Q &gt; K</b> net reverse</li><li><b>Ag⁺</b> removes SCN⁻ / Cl⁻ as a precipitate</li><li><b>H₂O(l)</b> solvent: not in K expression</li></ul>',
        trap:'<b>Trap:</b> Adding Fe³⁺ shifts the equilibrium right, but [Fe³⁺] at the new equilibrium is still <i>higher</i> than before. Also, adding water to the CoCl₂ system is a <i>dilution</i> effect (fewer particles per volume → shift to side with more aqueous particles), not &quot;adding a product&quot;.',
        check:{
          q:'A solution containing the equilibrium [Co(H₂O)₆]²⁺(aq) + 4Cl⁻(aq) ⇌ [CoCl₄]²⁻(aq) + 6H₂O(l) is purple. (a) Concentrated HCl is added. (b) A sample is placed in an ice bath and turns pink. Predict the colour change in (a), explain both observations using Le Chatelier\u2019s principle, and deduce the sign of ΔH. (4 marks)',
          marks:4,
          steps:['(a) Adding HCl increases [Cl⁻]; the system partially counteracts this by consuming Cl⁻: net forward reaction.','More [CoCl₄]²⁻ forms → solution turns blue.','(b) Cooling: system shifts in the exothermic direction to release heat. Pink [Co(H₂O)₆]²⁺ forms, so the reverse reaction is exothermic.','Therefore the forward reaction is endothermic: ΔH &gt; 0.'],
          criteria:[['Identifies increased [Cl⁻] → forward shift',1],['Predicts blue colour',1],['Applies Le Chatelier to cooling (shift in exothermic direction)',1],['Deduces ΔH positive with reasoning',1]]
        }
      },
      { id:'c5a-t2-3', title:'Collision theory explains equilibrium shifts',
        syllabus:'explain the overall observations about equilibrium in terms of the collision theory',
        intuition:'<p>Le Chatelier is a shortcut; collision theory is the reason. A disturbance changes the forward and reverse collision rates <b>unequally</b>, so one direction wins until the concentrations change enough to make the rates equal again, at a new set of concentrations.</p>',
        visual:{ init:function(root,H){ visNO2(root, H, true); } },
        formula:'<div class="eq"><span class="e"><span class="v1">rate<sub>f</sub></span> = k<sub>f</sub>[N₂O₄]</span><span class="e"><span class="v2">rate<sub>r</sub></span> = k<sub>r</sub>[NO₂]<sup>2</sup></span><span class="e">equilibrium: <span class="v1">rate<sub>f</sub></span> = <span class="v2">rate<sub>r</sub></span></span></div><ul class="vars"><li><b class="v1">rate<sub>f</sub></b> successful N₂O₄ → NO₂ events</li><li><b class="v2">rate<sub>r</sub></b> successful NO₂ + NO₂ → N₂O₄ collisions</li><li><b class="v3">T↑</b> both k increase; endothermic direction more</li><li><b class="v5">V↓</b> rate<sub>r</sub> (2nd order) rises more than rate<sub>f</sub></li></ul>',
        trap:'<b>Trap:</b> Never say &quot;increasing temperature only speeds up the endothermic reaction&quot;. <b>Both</b> rates increase; the endothermic (higher E<sub>a</sub>) one increases <i>more</i>, so there is a net shift until the rates are equal again.',
        check:{
          q:'For N₂O₄(g) ⇌ 2NO₂(g), ΔH = +57 kJ mol⁻¹, a student says &quot;heating the mixture stops the reverse reaction, so more NO₂ forms&quot;. Use collision theory to correct this statement and explain how a new equilibrium is reached. (3 marks)',
          marks:3,
          steps:['Heating increases the average kinetic energy, so a greater fraction of collisions exceed E<sub>a</sub> for <b>both</b> forward and reverse reactions: both rates increase (the reverse does not stop).','The forward reaction is endothermic and has the higher activation energy, so its rate increases by a greater factor: rate<sub>f</sub> &gt; rate<sub>r</sub> and there is a net forward reaction.','As [NO₂] increases and [N₂O₄] decreases, rate<sub>r</sub> rises and rate<sub>f</sub> falls until they are equal again: new equilibrium with more NO₂.'],
          criteria:[['States both rates increase (corrects misconception) using fraction of successful collisions',1],['Explains endothermic forward rate increases more (higher Eₐ) → net forward',1],['Explains rates converge to new equilibrium via concentration changes',1]]
        }
      },
      { id:'c5a-t2-4', title:'Activation energy, ΔH and equilibrium position',
        syllabus:'examine how activation energy and heat of reaction affect the position of equilibrium',
        intuition:'<p>The reverse barrier is the forward barrier minus ΔH. For an exothermic reaction the reverse has the bigger barrier, so heating helps the reverse more and the equilibrium shifts left (K falls). E<sub>a</sub> sets <i>how fast</i> equilibrium is reached; ΔH sets <i>which way</i> temperature moves it.</p>',
        visual:{ init:visProfile },
        formula:'<div class="eq"><span class="e"><span class="v1">E<sub>a(reverse)</sub></span> = <span class="v4">E<sub>a(forward)</sub></span> − <span class="v2">ΔH</span></span></div><ul class="vars"><li><b class="v4">E<sub>a(fwd)</sub></b> barrier from reactants (kJ mol⁻¹)</li><li><b class="v1">E<sub>a(rev)</sub></b> barrier from products</li><li><b class="v2">ΔH</b> heat of reaction: &lt; 0 exo, &gt; 0 endo</li><li><b class="v3">T↑</b> exo: K↓, endo: K↑</li></ul>',
        trap:'<b>Trap:</b> A catalyst lowers E<sub>a</sub> of forward and reverse by the same amount, so ΔH and K are unchanged. Only temperature changes K; the direction depends on the sign of ΔH, not on the size of E<sub>a</sub>.',
        check:{
          q:'A reversible reaction has E<sub>a(forward)</sub> = 75 kJ mol⁻¹ and ΔH = −40 kJ mol⁻¹. (a) Calculate E<sub>a(reverse)</sub>. (b) A catalyst lowers E<sub>a(forward)</sub> to 55 kJ mol⁻¹; state the new E<sub>a(reverse)</sub>. (c) Explain the effect of increasing temperature on the position of equilibrium and on K. (4 marks)',
          marks:4,
          steps:['(a) E<sub>a(rev)</sub> = E<sub>a(fwd)</sub> − ΔH = 75 − (−40) = <b>115 kJ mol⁻¹</b>','(b) Catalyst lowers both barriers equally (ΔH unchanged): E<sub>a(rev)</sub> = 55 + 40 = <b>95 kJ mol⁻¹</b>','(c) Forward reaction is exothermic. Increasing T increases both rates, but the reverse (endothermic, higher E<sub>a</sub>) increases more, so equilibrium shifts left.','Hence K decreases at higher temperature.'],
          criteria:[['Correct E<sub>a(rev)</sub> = 115 kJ mol⁻¹',1],['Correct catalysed E<sub>a(rev)</sub> = 95 kJ mol⁻¹',1],['Explains shift left due to reverse endothermic / higher Eₐ increasing more',1],['States K decreases',1]]
        }
      }]
    }]
  });
})();
;
(function(){
  var C = function(k){ return HSC.H.colors[k]; };
  /* ---------- shared helpers ---------- */
  function T(H, g, x, y, s, o){ o = o||{}; return H.svgEl(g,'text',{x:x,y:y,fill:o.fill||H.colors.fg,'font-size':o.size||13,'font-weight':o.bold?700:(o.w||400),'text-anchor':o.anchor||'start','font-style':o.italic?'italic':null}, s); }
  function rng(seed){ return function(){ seed = (seed*16807) % 2147483647; return (seed-1)/2147483646; }; }
  function beaker(H, g, x, y, w, h, liquid, level){
    level = level==null?0.82:level;
    var ly = y + h*(1-level);
    H.svgEl(g,'rect',{x:x+2,y:ly,width:w-4,height:y+h-ly-2,fill:liquid||'rgba(90,150,230,0.16)'});
    H.svgEl(g,'path',{d:'M'+(x-6)+','+y+' L'+x+','+(y+6)+' L'+x+','+(y+h)+' L'+(x+w)+','+(y+h)+' L'+(x+w)+','+(y+6)+' L'+(x+w+6)+','+y,fill:'none',stroke:H.colors.fg2,'stroke-width':2.2,'stroke-linejoin':'round'});
    return {x:x+4, y:ly+4, w:w-8, h:y+h-ly-8};
  }
  function ion(H, g, x, y, r, col, lab){ H.svgEl(g,'circle',{cx:x,cy:y,r:r,fill:col,'fill-opacity':0.85,stroke:'#0f141d','stroke-width':1}); if (lab) T(H,g,x,y+3.5,lab,{size:9,anchor:'middle',fill:'#0f141d',bold:1}); }
  function water(H, g, x, y, ang, sc){ sc = sc||1; var d = 8.5*sc;
    [ang+0.92, ang-0.92].forEach(function(a){ H.svgEl(g,'circle',{cx:x+d*Math.cos(a),cy:y+d*Math.sin(a),r:3.3*sc,fill:'#e8eef7'}); });
    H.svgEl(g,'circle',{cx:x,cy:y,r:5.6*sc,fill:'#ff6b6b'}); }
  /* log gauge: Q vs K */
  function gauge(H, g, x, y, w, lo, hi, logQ, logK, qLab, kLab){
    var X = function(v){ return x + (H.clamp(v,lo,hi)-lo)/(hi-lo)*w; };
    H.svgEl(g,'line',{x1:x,y1:y,x2:x+w,y2:y,stroke:H.colors.line2,'stroke-width':6,'stroke-linecap':'round'});
    for (var i=Math.ceil(lo); i<=hi; i++){ H.svgEl(g,'line',{x1:X(i),y1:y+5,x2:X(i),y2:y+10,stroke:H.colors.muted}); if ((i-Math.ceil(lo)) % Math.max(1,Math.round((hi-lo)/8))===0) T(H,g,X(i),y+23,'10'+H.sup(i),{size:10,anchor:'middle',fill:H.colors.muted}); }
    var kx = X(logK), qx = X(logQ);
    H.svgEl(g,'line',{x1:kx,y1:y-22,x2:kx,y2:y+6,stroke:H.colors.c3,'stroke-width':3});
    T(H,g,kx,y-28,kLab||'K',{fill:H.colors.c3,anchor:'middle',bold:1});
    H.svgEl(g,'path',{d:'M'+qx+','+(y+4)+' l-7,14 l14,0 z',fill:H.colors.c2});
    T(H,g,qx,y+44,qLab||'Q',{fill:H.colors.c2,anchor:'middle',bold:1});
    if (Math.abs(logQ-logK) > 0.02){ var dir = logQ<logK?1:-1; H.arrow(g, qx, y-10, qx + dir*Math.min(70,Math.abs(kx-qx)*0.8+20), y-10, H.colors.c5, 2.4); }
    return {X:X};
  }
  function bisect(f, a, b){ var fa=f(a); for (var i=0;i<200;i++){ var m=(a+b)/2, fm=f(m); if ((fm>0)===(fa>0)){ a=m; fa=fm; } else b=m; } return (a+b)/2; }
  function tloop(H, root, fps, fn){ var acc = 1; return H.loop(root, function(t,dt){ acc += dt; if (acc < 1/fps) return; var d = acc; acc = 0; fn(t, Math.min(d,0.1)); }); }
  function SV(H, root, h){ var s = H.svg(root,720,h); s.style.maxHeight = Math.round(h*0.92)+'px'; return s; }
  function CV(H, root, h){ var cv = H.canvas(root,720,h); cv.canvas.style.width='auto'; cv.canvas.style.maxWidth='100%'; cv.canvas.style.height=Math.round(h*0.92)+'px'; cv.canvas.style.display='block'; cv.canvas.style.margin='0 auto'; return cv; }
  function frac(n,d){ return '<span class="frac"><span>'+n+'</span><span>'+d+'</span></span>'; }

  /* ================= TOPIC 1: Keq ================= */
  var RX = [
    {lab:'Fe³⁺ + SCN⁻', eq:'Fe³⁺(aq) + SCN⁻(aq) ⇌ FeSCN²⁺(aq)', R:[['Fe³⁺',1,0.01],['SCN⁻',1,0.01]], P:[['FeSCN²⁺',1,0.012]], note:'All species are aqueous ions, so all appear.'},
    {lab:'Cr₂O₇²⁻ / CrO₄²⁻', eq:'Cr₂O₇²⁻(aq) + H₂O(l) ⇌ 2CrO₄²⁻(aq) + 2H⁺(aq)', R:[['Cr₂O₇²⁻',1,0.1]], P:[['CrO₄²⁻',2,0.001],['H⁺',2,0.001]], note:'H₂O(l) is the solvent: its concentration is effectively constant, so it is left out.'},
    {lab:'Co(II) chloride', eq:'[Co(H₂O)₆]²⁺(aq) + 4Cl⁻(aq) ⇌ [CoCl₄]²⁻(aq) + 6H₂O(l)', R:[['Co(H₂O)₆²⁺',1,0.05],['Cl⁻',4,1]], P:[['CoCl₄²⁻',1,0.01]], note:'Coefficient 4 on Cl⁻ becomes a power of 4; water is omitted.'},
    {lab:'2NO₂ ⇌ N₂O₄', eq:'2NO₂(g) ⇌ N₂O₄(g)', R:[['NO₂',2,0.1]], P:[['N₂O₄',1,0.08]], note:'Homogeneous gas system: every species is in the same phase.'}
  ];
  function concTerm(H, parent, list, cols, x, y){
    var t = H.svgEl(parent,'text',{x:x,y:y,'text-anchor':'middle','font-size':22,'font-family':'Cambria,Georgia,serif'});
    list.forEach(function(sp,i){
      H.svgEl(t,'tspan',{fill:cols[i]}, '['+sp[0]+']');
      if (sp[1]>1){ H.svgEl(t,'tspan',{fill:cols[i],dy:-9,'font-size':14}, String(sp[1])); H.svgEl(t,'tspan',{dy:9,'font-size':22}, ' '); }
    });
    return t;
  }

  function visExpr(root, H){
    var cols = [H.colors.c1, H.colors.c4, H.colors.c2, H.colors.c3];
    var s = SV(H,root,330), g = H.svgEl(s,'g');
    var c = H.controls(root), dyn = H.el('div',{'class':'controls'}, root), ro = H.readout(root);
    var cur = 0, sl = [];
    H.toggle(c,{label:'Reaction',options:RX.map(function(r,i){return {value:i,label:r.lab};}),value:0,onChange:function(v){ cur=v; build(); }});
    function build(){
      H.clear(dyn); sl = [];
      var r = RX[cur], all = r.R.concat(r.P);
      all.forEach(function(sp,i){ sl.push(H.slider(dyn,{label:'<span style="color:'+cols[i]+'">['+sp[0]+']</span> (mol L⁻¹)',min:-4,max:0,step:0.01,value:Math.log10(sp[2]),fmt:function(v){return H.fmt(Math.pow(10,v));},onInput:draw})); });
      draw();
    }
    function draw(){
      H.clear(g); var r = RX[cur], nR = r.R.length, all = r.R.concat(r.P);
      var vals = sl.map(function(x){ return Math.pow(10,x.value); });
      T(H,g,360,30,r.eq,{size:17,anchor:'middle',fill:H.colors.fg});
      T(H,g,120,128,'K',{size:30,anchor:'middle',fill:H.colors.c5,italic:1}); T(H,g,138,134,'eq',{size:13,fill:H.colors.c5});
      T(H,g,172,128,'=',{size:26,anchor:'middle'});
      concTerm(H,g,r.P,cols.slice(nR),330,108);
      H.svgEl(g,'line',{x1:200,y1:120,x2:460,y2:120,stroke:H.colors.fg,'stroke-width':1.6});
      concTerm(H,g,r.R,cols.slice(0,nR),330,150);
      var num=1, den=1; all.forEach(function(sp,i){ var v=Math.pow(vals[i],sp[1]); if (i<nR) den*=v; else num*=v; });
      var K = num/den;
      T(H,g,480,128,'= '+H.fmt(K,3),{size:22,fill:H.colors.c5});
      // bars
      var bx = 90, bw = 540/all.length;
      all.forEach(function(sp,i){
        var hgt = H.map(Math.log10(vals[i]),-4,0,4,110), x0 = bx + i*bw + bw*0.25;
        H.svgEl(g,'rect',{x:x0,y:300-hgt,width:bw*0.5,height:hgt,fill:cols[i],'fill-opacity':0.75,rx:3});
        T(H,g,x0+bw*0.25,318,sp[0]+(i<nR?' (reactant)':' (product)'),{size:11,anchor:'middle',fill:cols[i]});
      });
      T(H,g,20,200,'log scale',{size:10,fill:H.colors.muted});
      ro.innerHTML = 'Products on top, reactants underneath; coefficients become <b>powers</b>.\n'+r.note+'\nK<sub>eq</sub> = '+H.fmt(K,3)+(K>1e3?'  → products strongly favoured':K<1e-3?'  → reactants strongly favoured':'  → significant amounts of both');
    }
    build();
  }

  function visICE(root, H){
    var s = SV(H,root,340), g = H.svgEl(s,'g'), c = H.controls(root), ro = H.readout(root);
    var sK = H.slider(c,{label:'<span class="v5">K<sub>eq</sub></span>',min:0,max:3,step:0.01,value:Math.log10(49),fmt:function(v){return H.fmt(Math.pow(10,v));},onInput:draw});
    var sA = H.slider(c,{label:'<span class="v1">[H₂]₀</span>',min:0,max:0.2,step:0.005,value:0.1,unit:'M',onInput:draw});
    var sB = H.slider(c,{label:'<span class="v4">[I₂]₀</span>',min:0,max:0.2,step:0.005,value:0.1,unit:'M',onInput:draw});
    var sC = H.slider(c,{label:'<span class="v2">[HI]₀</span>',min:0,max:0.2,step:0.005,value:0,unit:'M',onInput:draw});
    function draw(){
      H.clear(g); var K=Math.pow(10,sK.value), a=sA.value, b=sB.value, h=sC.value;
      var x = 0;
      if (a+b+h > 0){ var lo=-h/2, hi=Math.min(a,b); x = bisect(function(x){ return (h+2*x)*(h+2*x) - K*(a-x)*(b-x); }, lo, hi); }
      var E = [a-x, b-x, h+2*x], I = [a,b,h], Cc = [-x,-x,2*x];
      var cols = [H.colors.c1, H.colors.c4, H.colors.c2], names = ['H₂(g)','I₂(g)','2HI(g)'];
      T(H,g,200,26,'H₂(g)  +  I₂(g)  ⇌  2HI(g)',{size:16,anchor:'middle'});
      var x0=40, cw=105, y0=48, rh=40;
      ['','I','C','E'].forEach(function(r,ri){ T(H,g,x0+15,y0+ri*rh+26,r,{bold:1,fill:ri===3?H.colors.c3:H.colors.fg2,anchor:'middle'}); });
      for (var j=0;j<3;j++){
        T(H,g,x0+40+cw*j+cw/2,y0+26,names[j],{fill:cols[j],anchor:'middle',bold:1});
        T(H,g,x0+40+cw*j+cw/2,y0+rh+26,H.fmt(I[j],3),{anchor:'middle'});
        var cs = j<2 ? (x>=0?'−':'+')+H.fmt(Math.abs(x),3) : (x>=0?'+':'−')+H.fmt(Math.abs(2*x),3);
        T(H,g,x0+40+cw*j+cw/2,y0+2*rh+26,(j<2?'−x':'+2x')+'  ('+cs+')',{anchor:'middle',fill:H.colors.c5,size:12});
        T(H,g,x0+40+cw*j+cw/2,y0+3*rh+26,H.fmt(E[j],3),{anchor:'middle',fill:H.colors.c3,bold:1});
      }
      for (var r=0;r<=4;r++) H.svgEl(g,'line',{x1:x0,y1:y0+r*rh,x2:x0+40+3*cw,y2:y0+r*rh,stroke:H.colors.line2});
      // bars: initial vs equilibrium
      var bx=440, by=300, sc=1100;
      T(H,g,560,26,'Initial (faded) → Equilibrium',{size:12,anchor:'middle',fill:H.colors.fg2});
      for (j=0;j<3;j++){
        var xx = bx + j*85;
        H.svgEl(g,'rect',{x:xx,y:by-I[j]*sc*0.55,width:30,height:I[j]*sc*0.55,fill:cols[j],'fill-opacity':0.25});
        H.svgEl(g,'rect',{x:xx+34,y:by-E[j]*sc*0.55,width:30,height:Math.max(0,E[j]*sc*0.55),fill:cols[j],'fill-opacity':0.9});
        T(H,g,xx+32,by+18,names[j].replace('2',''),{anchor:'middle',fill:cols[j],size:12});
      }
      H.svgEl(g,'line',{x1:bx-10,y1:by,x2:bx+250,y2:by,stroke:H.colors.line2});
      var Q0 = (a*b>0)? h*h/(a*b) : (h>0?Infinity:NaN);
      T(H,g,40,250,'Substitute E row:',{fill:H.colors.fg2,size:13});
      T(H,g,40,276,'K = (2x+'+H.fmt(h,2)+')² / ((' +H.fmt(a,2)+'−x)('+H.fmt(b,2)+'−x)) = '+H.fmt(K,3),{size:13,fill:H.colors.c5});
      T(H,g,40,302,'x = '+H.fmt(x,3)+' mol L⁻¹',{size:14,fill:H.colors.c3,bold:1});
      ro.innerHTML = 'Initial Q = '+(isFinite(Q0)?H.fmt(Q0,3):(h>0?'∞ (no reactants)':'undefined'))+'  vs  K = '+H.fmt(K,3)+'  →  '+(Math.abs(x)<1e-9?'already at equilibrium':(x>0?'net <b>forward</b> reaction':'net <b>reverse</b> reaction'))+'\nCheck: [HI]²/([H₂][I₂]) = '+(E[0]*E[1]>0?H.fmt(E[2]*E[2]/(E[0]*E[1]),3):'—');
    }
    draw();
  }

  function visQK(root, H){
    var s = SV(H,root,330), g = H.svgEl(s,'g'), c = H.controls(root), ro = H.readout(root);
    var K = 8.0, st = {m:0.5, n:1.5}, relax = false;
    var sm = H.slider(c,{label:'<span class="v2">[NO₂]</span>',min:0.05,max:1.5,step:0.01,value:0.5,unit:'M',onInput:function(v){ st.m=v; relax=false; draw(); }});
    var sn = H.slider(c,{label:'<span class="v1">[N₂O₄]</span>',min:0.05,max:3,step:0.01,value:1.5,unit:'M',onInput:function(v){ st.n=v; relax=false; draw(); }});
    H.button(c,'▶ Let it reach equilibrium',function(){ relax = true; });
    function eqm(){ var m=st.m, n=st.n; var y = bisect(function(y){ return (n+y) - K*(m-2*y)*(m-2*y); }, -n, m/2); return {m:m-2*y, n:n+y}; }
    tloop(H,root,20,function(t,dt){ if (!relax) return; var e = eqm(); var k = 1-Math.exp(-dt*2.2); st.m += (e.m-st.m)*k; st.n += (e.n-st.n)*k; if (Math.abs(e.m-st.m)<1e-4) relax=false; draw(); });
    function draw(){
      H.clear(g); var Q = st.n/(st.m*st.m);
      T(H,g,360,26,'2NO₂(g, brown) ⇌ N₂O₄(g, colourless)     K = 8.0',{size:15,anchor:'middle'});
      // flask
      var br = H.clamp(st.m/1.5,0,1);
      H.svgEl(g,'circle',{cx:120,cy:170,r:72,fill:'rgba(170,80,20,'+(0.08+0.8*br)+')',stroke:H.colors.fg2,'stroke-width':2});
      H.svgEl(g,'rect',{x:105,y:72,width:30,height:30,fill:'#0f141d',stroke:H.colors.fg2,'stroke-width':2});
      var R = rng(5); for (var i=0;i<Math.round(st.m*20);i++){ var a=R()*6.28, d=Math.sqrt(R())*60; H.svgEl(g,'circle',{cx:120+d*Math.cos(a),cy:170+d*Math.sin(a),r:3,fill:H.colors.c2}); }
      for (i=0;i<Math.round(st.n*10);i++){ var a2=R()*6.28, d2=Math.sqrt(R())*60, px=120+d2*Math.cos(a2), py=170+d2*Math.sin(a2); H.svgEl(g,'circle',{cx:px-3,cy:py,r:3,fill:H.colors.c1}); H.svgEl(g,'circle',{cx:px+3,cy:py,r:3,fill:H.colors.c1}); }
      T(H,g,120,268,'orange = NO₂, blue pair = N₂O₄',{size:11,anchor:'middle',fill:H.colors.muted});
      T(H,g,270,90,'Q = ',{size:20,fill:H.colors.c2,italic:1});
      T(H,g,318,80,'['+'N₂O₄]',{size:16,fill:H.colors.c1}); H.svgEl(g,'line',{x1:310,y1:86,x2:390,y2:86,stroke:H.colors.fg});
      T(H,g,318,106,'[NO₂]²',{size:16,fill:H.colors.c2});
      T(H,g,400,92,'= '+H.fmt(st.n,3)+' / '+H.fmt(st.m,3)+'² = '+H.fmt(Q,3),{size:16,fill:H.colors.c2});
      gauge(H,g,270,200,420,-1,3,Math.log10(Q),Math.log10(K),'Q','K');
      var msg = Math.abs(Math.log10(Q/K))<0.01 ? 'Q = K: at equilibrium, no net change' : (Q<K ? 'Q < K: net FORWARD reaction → more N₂O₄, paler' : 'Q > K: net REVERSE reaction → more NO₂, browner');
      T(H,g,480,290,msg,{size:14,anchor:'middle',fill:H.colors.c5,bold:1});
      ro.innerHTML = 'Q = '+H.fmt(Q,3)+'   K = 8.0   ratio Q/K = '+H.fmt(Q/K,3)+'\nPress ▶ to watch concentrations relax until Q = K.';
    }
    draw();
  }

  function visTemp(root, H){
    var cv = CV(H,root,340), c = H.controls(root), ro = H.readout(root);
    var dH = -57, Tn = 298;
    var tg = H.toggle(c,{label:'System',options:[{value:-57,label:'2NO₂ ⇌ N₂O₄ (ΔH = −57 kJ)'},{value:50,label:'[Co(H₂O)₆]²⁺ + 4Cl⁻ ⇌ [CoCl₄]²⁻ (endo)'}],value:-57,onChange:function(v){ dH=v; sd.value=v; draw(); }});
    var sd = H.slider(c,{label:'<span class="v4">ΔH</span> (forward)',min:-100,max:100,step:1,value:-57,unit:'kJ mol⁻¹',onInput:function(v){ dH=v; draw(); }});
    var sT = H.slider(c,{label:'<span class="v2">T</span>',min:250,max:600,step:1,value:298,unit:'K',onInput:function(v){ Tn=v; draw(); }});
    function Kof(T){ return Math.exp(-dH*1000/8.314*(1/T-1/298)); }
    function draw(){
      cv.clear(); var ctx = cv.ctx;
      var ax = H.axes(cv,{x0:250,x1:600,y0:-6,y1:6,xlabel:'Temperature (K)',ylabel:'log₁₀(K / K₂₉₈)',xticks:7,yticks:6,pad:{l:56,r:190,t:14,b:38}});
      ax.plot(function(T){ return Math.log10(Kof(T)); }, H.colors.c3, 2.6);
      var px = ax.X(Tn), py = ax.Y(H.clamp(Math.log10(Kof(Tn)),-6,6));
      ctx.fillStyle = H.colors.c2; ctx.beginPath(); ctx.arc(px,py,6,0,7); ctx.fill();
      ctx.strokeStyle = H.colors.c2; ctx.setLineDash([4,4]); ctx.beginPath(); ctx.moveTo(px,ax.Y(-6)); ctx.lineTo(px,py); ctx.stroke(); ctx.setLineDash([]);
      // side panel: colour swatch for the active system
      var K = Kof(Tn), f = K/(1+K); var col;
      if (tg.value===-57) col = 'rgba(170,80,20,'+(0.15+0.8*(1-f))+')'; else col = 'rgb('+Math.round(H.lerp(230,40,f))+','+Math.round(H.lerp(120,90,f))+','+Math.round(H.lerp(170,230,f))+')';
      ctx.fillStyle = col; ctx.beginPath(); ctx.arc(625,110,48,0,7); ctx.fill(); ctx.strokeStyle = H.colors.fg2; ctx.lineWidth=2; ctx.stroke();
      ctx.fillStyle = H.colors.fg2; ctx.font = '12px system-ui'; ctx.textAlign='center';
      ctx.fillText(tg.value===-57?'brown NO₂ ↔ colourless':'pink ↔ blue', 625, 180);
      ctx.fillText('product fraction ≈ '+Math.round(f*100)+'%', 625, 198);
      ctx.fillStyle = dH<0?H.colors.c1:H.colors.c4; ctx.font='bold 13px system-ui';
      ctx.fillText(dH<0?'EXOTHERMIC':(dH>0?'ENDOTHERMIC':'ΔH = 0'), 625, 230);
      ctx.fillStyle = H.colors.fg2; ctx.font='12px system-ui';
      ctx.fillText(dH<0?'↑T ⇒ K decreases':(dH>0?'↑T ⇒ K increases':'K independent of T'), 625, 250);
      ro.innerHTML = 'At T = '+Tn+' K, K/K₂₉₈ = '+H.fmt(K,3)+'\n'+(dH<0?'Heating an exothermic system favours the endothermic (reverse) reaction → K falls.':dH>0?'Heating an endothermic system favours the forward reaction → K rises.':'')+'\nOnly temperature changes the value of K; concentration, pressure and catalysts do not.';
    }
    draw();
  }

  function visSpec(root, H){
    var s = SV(H,root,340), g = H.svgEl(s,'g'), c = H.controls(root), ro = H.readout(root);
    var KT = 125, eps = 4.70e3, l = 1.00, c0 = 2.00e-3;
    var sV = H.slider(c,{label:'Volume of 2.00×10⁻³ M <span class="v1">Fe³⁺</span> (rest is <span class="v4">SCN⁻</span>, total 10.0 mL)',min:1,max:9,step:0.5,value:5,unit:'mL',onInput:draw});
    function draw(){
      H.clear(g); var V=sV.value, a=c0*V/10, b=c0*(10-V)/10;
      var B = KT*(a+b)+1, x = (B - Math.sqrt(B*B-4*KT*KT*a*b))/(2*KT);
      var A = Math.round(eps*l*x*1000)/1000, cx = A/(eps*l), Kc = cx/((a-cx)*(b-cx));
      // spectrometer
      H.svgEl(g,'rect',{x:20,y:70,width:70,height:60,rx:8,fill:'#1b2638',stroke:H.colors.fg2});
      T(H,g,55,104,'lamp',{anchor:'middle',fill:H.colors.fg2,size:12}); T(H,g,55,148,'λ ≈ 450 nm',{anchor:'middle',fill:H.colors.muted,size:11});
      H.arrow(g,92,100,185,100,H.colors.c5,4,{label:'I₀',dy:-10,dx:-30});
      var red = H.clamp(x/2.5e-4,0,1);
      H.svgEl(g,'rect',{x:190,y:50,width:56,height:110,fill:'rgba(190,30,30,'+(0.08+0.85*red)+')',stroke:H.colors.fg,'stroke-width':2});
      H.dimension(g,190,166,246,166,'l = 1.00 cm',14);
      T(H,g,218,40,'FeSCN²⁺',{anchor:'middle',fill:H.colors.c2,size:12,bold:1});
      var It = Math.pow(10,-A);
      H.arrow(g,250,100,340,100,'rgba(240,200,80,'+(0.2+0.8*It)+')',Math.max(1,4*It),{label:'I',dy:-10,dx:-30});
      H.svgEl(g,'rect',{x:344,y:70,width:70,height:60,rx:8,fill:'#1b2638',stroke:H.colors.fg2});
      T(H,g,379,104,'detector',{anchor:'middle',fill:H.colors.fg2,size:12});
      // calibration plot
      var px=470, py=40, pw=220, ph=140;
      H.svgEl(g,'rect',{x:px,y:py,width:pw,height:ph,fill:'none',stroke:H.colors.line2});
      H.svgEl(g,'line',{x1:px,y1:py+ph,x2:px+pw,y2:py+ph-ph*(eps*3e-4/1.5),stroke:H.colors.c3,'stroke-width':2});
      var dx = px + pw*x/3e-4, dy = py+ph - ph*A/1.5;
      H.svgEl(g,'line',{x1:dx,y1:dy,x2:dx,y2:py+ph,stroke:H.colors.c2,'stroke-dasharray':'3 3'});
      H.svgEl(g,'line',{x1:px,y1:dy,x2:dx,y2:dy,stroke:H.colors.c2,'stroke-dasharray':'3 3'});
      H.svgEl(g,'circle',{cx:dx,cy:dy,r:5,fill:H.colors.c2});
      T(H,g,px+pw/2,py+ph+18,'[FeSCN²⁺] (0 – 3×10⁻⁴ M)',{anchor:'middle',fill:H.colors.muted,size:11});
      T(H,g,px-6,py+10,'A',{anchor:'end',fill:H.colors.c3,size:13,bold:1});
      T(H,g,px+8,py+16,'calibration: A = εlc',{fill:H.colors.c3,size:11});
      // ICE summary
      var y0=230;
      T(H,g,20,y0,'Initial (after mixing):   [Fe³⁺]₀ = '+H.fmt(a,3)+'   [SCN⁻]₀ = '+H.fmt(b,3)+' M',{size:13,fill:H.colors.fg2});
      T(H,g,20,y0+26,'Measured A = '+A.toFixed(3)+'  ⇒  [FeSCN²⁺] = A/εl = '+H.fmt(cx,3)+' M',{size:13,fill:H.colors.c2});
      T(H,g,20,y0+52,'Equilibrium:  [Fe³⁺] = '+H.fmt(a-cx,3)+'   [SCN⁻] = '+H.fmt(b-cx,3)+' M',{size:13,fill:H.colors.fg2});
      T(H,g,20,y0+84,'K = [FeSCN²⁺] / ([Fe³⁺][SCN⁻]) = '+H.fmt(Kc,3),{size:16,fill:H.colors.c5,bold:1});
      ro.innerHTML = 'ε = 4.70×10³ L mol⁻¹ cm⁻¹ (from a calibration curve made with excess Fe³⁺ so all SCN⁻ → FeSCN²⁺).\nChange the mixture: K stays ≈ constant (temperature fixed) even though every concentration changes.';
    }
    draw();
  }

  function visTypes(root, H){
    var s = SV(H,root,340), g = H.svgEl(s,'g'), c = H.controls(root), ro = H.readout(root);
    var TY = [
      {k:'ksp',lab:'Ionic solid (K<sub>sp</sub>)',eq:'AgCl(s) ⇌ Ag⁺(aq) + Cl⁻(aq)',ex:'Ksp = [Ag⁺][Cl⁻]',K:1.77e-10},
      {k:'ka',lab:'Weak acid (K<sub>a</sub>)',eq:'CH₃COOH + H₂O ⇌ CH₃COO⁻ + H₃O⁺',ex:'Ka = [CH₃COO⁻][H₃O⁺] / [CH₃COOH]',K:1.8e-5},
      {k:'kb',lab:'Weak base (K<sub>b</sub>)',eq:'NH₃ + H₂O ⇌ NH₄⁺ + OH⁻',ex:'Kb = [NH₄⁺][OH⁻] / [NH₃]',K:1.8e-5},
      {k:'sa',lab:'Strong acid',eq:'HCl + H₂O → H₃O⁺ + Cl⁻',ex:'Ka ≫ 1 (≈ complete ionisation)',K:1e6},
      {k:'kw',lab:'Water (K<sub>w</sub>)',eq:'2H₂O ⇌ H₃O⁺ + OH⁻',ex:'Kw = [H₃O⁺][OH⁻] = 1.0×10⁻¹⁴',K:1e-14}
    ];
    var cur = 1;
    H.toggle(c,{label:'Type',options:TY.map(function(t,i){return {value:i,label:t.lab};}),value:1,onChange:function(v){cur=v;draw();}});
    var sc = H.slider(c,{label:'<span class="v1">c</span> (initial concentration)',min:-3,max:0,step:0.01,value:-1,fmt:function(v){return H.fmt(Math.pow(10,v));},unit:'M',onInput:draw});
    function draw(){
      H.clear(g); var t = TY[cur], cc = Math.pow(10,sc.value), K = t.K, alpha, extra='';
      T(H,g,20,28,t.eq,{size:16}); T(H,g,20,54,t.ex,{size:15,fill:H.colors.c5});
      var bx = beaker(H,g,40,80,260,230);
      var R = rng(11), N = 30;
      if (t.k==='ka'||t.k==='kb'){ var x = (-K+Math.sqrt(K*K+4*K*cc))/2; alpha = x/cc; extra = (t.k==='ka'?'[H₃O⁺]':'[OH⁻]')+' = '+H.fmt(x,3)+' M,  % ionised = '+H.fmt(alpha*100,3)+'%'; }
      else if (t.k==='sa'){ alpha = 1; extra = '[H₃O⁺] = '+H.fmt(cc,3)+' M (100% ionised)'; }
      else if (t.k==='kw'){ alpha = 0; extra = '[H₃O⁺] = [OH⁻] = 1.0×10⁻⁷ M at 25 °C (concentration slider not relevant)'; }
      else { alpha = 0; extra = 'Saturated: s = √Ksp = '+H.fmt(Math.sqrt(K),3)+' M (solid in excess, slider not relevant)'; }
      var nIon = (t.k==='kw'||t.k==='ksp') ? 1 : Math.max(alpha>0?1:0, Math.round(alpha*N));
      if (t.k==='ksp'){ for (var i=0;i<24;i++) H.svgEl(g,'rect',{x:bx.x+60+(i%8)*16,y:bx.y+bx.h-14-Math.floor(i/8)*12,width:14,height:10,fill:'#d9dde6'}); }
      for (i=0;i<N;i++){
        var px = bx.x+15+R()*(bx.w-30), py = bx.y+15+R()*(bx.h-60);
        if (t.k==='ksp' || t.k==='kw'){ if (i<nIon){ ion(H,g,px,py,7,H.colors.c2,'+'); ion(H,g,px+22,py+10,7,H.colors.c1,'−'); } continue; }
        if (i<nIon){ ion(H,g,px,py,7,H.colors.c2,'+'); ion(H,g,px+20,py+8,7,H.colors.c1,'−'); }
        else { H.svgEl(g,'circle',{cx:px,cy:py,r:6,fill:H.colors.muted}); H.svgEl(g,'circle',{cx:px+9,cy:py,r:6,fill:H.colors.muted}); }
      }
      // log K scale
      var lx = 420, lw = 260, X = function(v){ return lx + (v+16)/(8+16)*lw; };
      H.svgEl(g,'line',{x1:lx,y1:200,x2:lx+lw,y2:200,stroke:H.colors.line2,'stroke-width':5});
      [-15,-10,-5,0,5].forEach(function(v){ T(H,g,X(v),222,'10'+H.sup(v),{size:10,anchor:'middle',fill:H.colors.muted}); });
      TY.forEach(function(tt,j){ var xx = X(Math.log10(tt.K)); H.svgEl(g,'circle',{cx:xx,cy:200,r:j===cur?8:4,fill:j===cur?H.colors.c5:H.colors.fg2}); });
      T(H,g,X(Math.log10(K)),182,'K = '+H.fmt(K,3),{anchor:'middle',fill:H.colors.c5,bold:1});
      T(H,g,lx,260,'small K → mostly undissociated',{size:12,fill:H.colors.fg2}); T(H,g,lx,280,'large K → (almost) fully dissociated',{size:12,fill:H.colors.fg2});
      T(H,g,lx,120,'grey pairs = undissociated',{size:12,fill:H.colors.muted}); T(H,g,lx,140,'orange/blue = ions',{size:12,fill:H.colors.muted});
      ro.innerHTML = extra + '\nPure solids and liquids (incl. H₂O solvent) never appear in K expressions.';
    }
    draw();
  }

  /* ================= TOPIC 2: Solubility ================= */
  function visDissolve(root, H){
    var s = SV(H,root,360), g = H.svgEl(s,'g'), c = H.controls(root), ro = H.readout(root);
    var sT = H.slider(c,{label:'<span class="v5">Temperature</span> (kinetic energy)',min:5,max:80,step:1,value:25,unit:'°C'});
    var tog = H.toggle(c,{label:'Zoom',options:[{value:0,label:'Whole beaker'},{value:1,label:'Ion–dipole close-up'}],value:0});
    var parts = [], R = rng(3);
    for (var i=0;i<10;i++) parts.push({x:80+R()*560, y:60+R()*150, vx:R()-0.5, vy:R()-0.5, cat:i%2===0, ph:R()*6});
    tloop(H,root,15,function(t,dt){
      H.clear(g); var sp = sT.value/25;
      if (tog.value===1){
        T(H,g,180,30,'Cation: O (δ−) faces Na⁺',{anchor:'middle',fill:H.colors.c2,bold:1});
        T(H,g,540,30,'Anion: H (δ+) faces Cl⁻',{anchor:'middle',fill:H.colors.c1,bold:1});
        for (var k=0;k<6;k++){ var a = k*Math.PI/3 + 0.2*Math.sin(t*sp+k);
          water(H,g,180+52*Math.cos(a),190+52*Math.sin(a),a,1.6);
          water(H,g,540+56*Math.cos(a),190+56*Math.sin(a),a+Math.PI,1.6); }
        ion(H,g,180,190,20,H.colors.c2,'Na⁺'); ion(H,g,540,190,28,H.colors.c1,'Cl⁻');
        T(H,g,360,330,'red = O (δ−), white = H (δ+): ion–dipole attractions release hydration energy',{anchor:'middle',size:12,fill:H.colors.fg2});
        return;
      }
      beaker(H,g,40,30,640,320,null,0.92);
      // lattice
      var L = 24, lx0 = 270, ly0 = 220;
      for (var r=0;r<4;r++) for (var q=0;q<7;q++){ var cat=(r+q)%2===0; if (r===0 && (q===0||q===6)) continue; ion(H,g,lx0+q*L,ly0+r*L,cat?8:11,cat?H.colors.c2:H.colors.c1); }
      // an edge ion being pulled off
      var ph = (t*0.5*sp)%1, ex = lx0 - 10 - 60*ph, ey = ly0 - 50*ph;
      ion(H,g,ex,ey,8,H.colors.c2); for (k=0;k<3;k++){ var a2=-1.2+k*1.0+Math.PI*0.6; water(H,g,ex+18*Math.cos(a2)*(1+0.5*(1-ph)),ey+18*Math.sin(a2)*(1+0.5*(1-ph)),a2,0.8); }
      // hydrated ions wandering
      parts.forEach(function(p){
        p.x += p.vx*dt*60*sp; p.y += p.vy*dt*60*sp;
        if (p.x<80||p.x>640) p.vx*=-1; if (p.y<70||p.y>215) p.vy*=-1;
        for (var k2=0;k2<4;k2++){ var a3 = k2*Math.PI/2 + t*0.6; water(H,g,p.x+17*Math.cos(a3),p.y+17*Math.sin(a3),p.cat?a3:a3+Math.PI,0.75); }
        ion(H,g,p.x,p.y,p.cat?7:10,p.cat?H.colors.c2:H.colors.c1);
      });
      T(H,g,lx0+72,ly0+96,'ionic lattice NaCl(s)',{anchor:'middle',fill:H.colors.muted,size:12});
    });
    function info(){ ro.innerHTML = 'NaCl(s) ⇌ Na⁺(aq) + Cl⁻(aq)\n1. Break lattice (ion–ion attractions): <b>endothermic</b>\n2. Hydration: ion–dipole bonds form with water: <b>exothermic</b>\n3. Entropy increases as ions disperse. Soluble when hydration + entropy outweigh lattice energy.\nWarmer → faster particles → faster dissolution (rate), and solubility of most salts rises.'; }
    info();
  }

  function visCycad(root, H){
    var cv = CV(H,root,340), c = H.controls(root), ro = H.readout(root);
    var sz = H.toggle(c,{label:'Preparation',options:[{value:1,label:'Whole kernels'},{value:3,label:'Sliced'},{value:8,label:'Crushed / pounded'}],value:3});
    var wt = H.toggle(c,{label:'Water',options:[{value:0,label:'Still pool (never changed)'},{value:1,label:'Running stream'}],value:1});
    var sD = H.slider(c,{label:'<span class="v2">Days soaked</span>',min:0,max:21,step:0.5,value:0});
    var play = false; H.button(c,'▶ Play time',function(){ play = true; sD.value = 0; });
    function toxin(d, area, run){ var k = 0.06*area; if (run) return 100*Math.exp(-k*d); var eq = 35; return eq + (100-eq)*Math.exp(-k*d*1.4); }
    tloop(H,root,15,function(t,dt){
      if (play){ sD.value = Math.min(21, sD.value + dt*3); if (sD.value>=21) play=false; }
      cv.clear(); var ctx = cv.ctx, area = sz.value, run = wt.value===1, d = sD.value;
      var ax = H.axes(cv,{x0:0,x1:21,y0:0,y1:100,xlabel:'Days soaking',ylabel:'Toxin left in kernel (%)',xticks:7,yticks:5,pad:{l:56,r:230,t:14,b:38}});
      ctx.save(); ctx.setLineDash([6,4]); ctx.strokeStyle = H.colors.c3; ctx.beginPath(); ctx.moveTo(ax.X(0),ax.Y(5)); ctx.lineTo(ax.X(21),ax.Y(5)); ctx.stroke(); ctx.restore();
      ctx.fillStyle = H.colors.c3; ctx.font='11px system-ui'; ctx.textAlign='left'; ctx.fillText('safe level', ax.X(15.5), ax.Y(5)-5);
      ax.plot(function(x){ return toxin(x,area,!run); }, 'rgba(160,170,190,0.45)', 1.5);
      ax.plot(function(x){ return toxin(x,area,run); }, H.colors.c4, 2.6, 0, d);
      var tv = toxin(d,area,run);
      ctx.fillStyle = H.colors.c4; ctx.beginPath(); ctx.arc(ax.X(d),ax.Y(tv),5,0,7); ctx.fill();
      // scene
      var bx = 520, by = 60;
      ctx.fillStyle = run? 'rgba(80,150,230,0.35)' : 'rgba(80,150,230,'+(0.2+0.25*(1-tv/100))+')';
      ctx.fillRect(bx,by,180,150); ctx.strokeStyle = H.colors.fg2; ctx.strokeRect(bx,by,180,150);
      if (run){ for (var i=0;i<5;i++){ var xx = bx + ((t*60*1 + i*40) % 180); H.ctxArrow(ctx, xx, by+20+i*25, Math.min(bx+178,xx+18), by+20+i*25, 'rgba(200,225,255,0.6)', 1.5, 6); } }
      var n = area===1?3:area===3?8:22, R = rng(7);
      for (i=0;i<n;i++){ var r = area===1?16:area===3?10:5; var px = bx+20+R()*140, py = by+110+R()*30;
        var tox = tv/100; ctx.fillStyle = 'rgb('+Math.round(H.lerp(235,190,tox))+','+Math.round(H.lerp(220,120,tox))+','+Math.round(H.lerp(170,60,tox))+')';
        ctx.beginPath(); ctx.arc(px,py,r,0,7); ctx.fill(); }
      ctx.fillStyle = H.colors.fg2; ctx.font='12px system-ui'; ctx.textAlign='center';
      ctx.fillText(run?'fresh water keeps [toxin(aq)] ≈ 0':'water saturates with toxin', bx+90, by+172);
      ctx.fillText(run?'→ Q < K: dissolving continues':'→ Q = K: leaching stops', bx+90, by+190);
      ctx.fillStyle = H.colors.c4; ctx.font='bold 13px system-ui'; ctx.fillText('Toxin left: '+Math.round(tv)+'%', bx+90, by+225);
      ro.innerHTML = 'toxin(in kernel) ⇌ toxin(aq)    (water-soluble glycosides such as cycasin)\nBigger surface area → faster leaching. Changing/running water removes dissolved toxin so equilibrium keeps shifting right.\n'+(tv<=5?'<b>Below the safe level.</b>':'Not yet safe to process into flour.');
    });
  }

  var PAIRS = [
    {lab:'KCl + AgNO₃', a:['K⁺','Cl⁻'], b:['Ag⁺','NO₃⁻'], ppt:'AgCl', col:'#f2f2f2', net:'Ag⁺(aq) + Cl⁻(aq) → AgCl(s)', spect:'K⁺, NO₃⁻', rule:'Chlorides are soluble EXCEPT Ag⁺, Pb²⁺ (sparingly)'},
    {lab:'KI + Pb(NO₃)₂', a:['K⁺','I⁻'], b:['Pb²⁺','NO₃⁻'], ppt:'PbI₂', col:'#f4d03f', net:'Pb²⁺(aq) + 2I⁻(aq) → PbI₂(s)', spect:'K⁺, NO₃⁻', rule:'Iodides are soluble EXCEPT Ag⁺, Pb²⁺ (bright yellow PbI₂)'},
    {lab:'Na₂SO₄ + Ba(NO₃)₂', a:['Na⁺','SO₄²⁻'], b:['Ba²⁺','NO₃⁻'], ppt:'BaSO₄', col:'#e8e8e8', net:'Ba²⁺(aq) + SO₄²⁻(aq) → BaSO₄(s)', spect:'Na⁺, NO₃⁻', rule:'Sulfates are soluble EXCEPT Ba²⁺, Pb²⁺, (Ca²⁺, Ag⁺ slightly)'},
    {lab:'NaCl + KNO₃', a:['Na⁺','Cl⁻'], b:['K⁺','NO₃⁻'], ppt:null, net:'No reaction: all combinations soluble', spect:'Na⁺, Cl⁻, K⁺, NO₃⁻', rule:'All Na⁺, K⁺, NH₄⁺ and NO₃⁻ salts are soluble'}
  ];
  function visMix(root, H){
    var s = SV(H,root,340), g = H.svgEl(s,'g'), c = H.controls(root), ro = H.readout(root);
    var cur = 0, mixP = 1;
    H.toggle(c,{label:'Mix',options:PAIRS.map(function(p,i){return {value:i,label:p.lab};}),value:0,onChange:function(v){ cur=v; mixP=0; }});
    H.button(c,'↺ Pour again',function(){ mixP = 0; });
    var drawn = -1;
    tloop(H,root,20,function(t,dt){
      mixP = Math.min(1, mixP + dt*0.5);
      if (mixP>=1 && drawn===cur) return; if (mixP>=1) drawn = cur; else drawn = -1;
      H.clear(g); var p = PAIRS[cur], R = rng(21);
      // two small beakers
      var b1 = beaker(H,g,30,60,110,110,'rgba(90,150,230,'+(0.25*(1-mixP)+0.05)+')',0.8*(1-mixP)+0.05);
      var b2 = beaker(H,g,170,60,110,110,'rgba(90,150,230,'+(0.25*(1-mixP)+0.05)+')',0.8*(1-mixP)+0.05);
      T(H,g,85,190,p.a.join(' + '),{anchor:'middle',fill:H.colors.c1,size:13}); T(H,g,225,190,p.b.join(' + '),{anchor:'middle',fill:H.colors.c2,size:13});
      H.arrow(g,290,120,340,150,H.colors.fg2,2);
      var big = beaker(H,g,360,40,320,260,null,0.25+0.6*mixP);
      var cols = [H.colors.c1,H.colors.c1,H.colors.c2,H.colors.c2], labs = [p.a[0],p.a[1],p.b[0],p.b[1]];
      var pptN = p.ppt ? Math.round(14*mixP) : 0;
      for (var i=0;i<24;i++){
        var sp = i%4, isPpt = p.ppt && (sp===1||sp===2) && i < pptN*2+4 && i>=4 && mixP>0.3;
        if (isPpt) continue;
        if (R()>mixP+0.05) continue;
        var px = big.x+20+R()*(big.w-40), py = big.y+10+R()*Math.max(10,big.h-60) ;
        ion(H,g,px,py,10,cols[sp]); T(H,g,px,py-13,labs[sp],{size:10,anchor:'middle',fill:H.colors.fg2});
      }
      if (p.ppt && mixP>0.3){
        var nn = Math.round(30*(mixP-0.3)/0.7);
        for (i=0;i<nn;i++) H.svgEl(g,'circle',{cx:big.x+20+(i*37)%(big.w-40),cy:big.y+big.h-6-Math.floor(i/8)*8,r:5,fill:p.col});
        T(H,g,520,330,p.ppt+'(s) precipitate',{anchor:'middle',fill:p.col,bold:1,size:14});
      } else if (!p.ppt) T(H,g,520,330,'stays clear — no precipitate',{anchor:'middle',fill:H.colors.fg2,size:14});
      T(H,g,30,240,'Swap partners:',{size:13,fill:H.colors.fg2});
      T(H,g,30,262,p.a[0]+' + '+p.b[1]+'  → soluble (spectators)',{size:12,fill:H.colors.muted});
      T(H,g,30,284,p.b[0]+' + '+p.a[1]+(p.ppt?'  → INSOLUBLE: '+p.ppt:'  → soluble'),{size:12,fill:p.ppt?H.colors.c5:H.colors.muted,bold:!!p.ppt});
    });
    function info(){ var p = PAIRS[cur]; ro.innerHTML = 'Net ionic: <b>'+p.net+'</b>\nSpectator ions: '+p.spect+'\nRule: '+p.rule; }
    info(); c.addEventListener('click',info);
  }

  var SALTS = [
    {f:'AgCl',  K:1.77e-10, a:1,b:1, cat:'Ag⁺', an:'Cl⁻', M:143.32},
    {f:'BaSO₄', K:1.08e-10, a:1,b:1, cat:'Ba²⁺', an:'SO₄²⁻', M:233.39},
    {f:'PbI₂',  K:9.8e-9,  a:1,b:2, cat:'Pb²⁺', an:'I⁻', M:461.0},
    {f:'Ag₂CO₃',K:8.46e-12, a:2,b:1, cat:'Ag⁺', an:'CO₃²⁻', M:275.75},
    {f:'Ca(OH)₂',K:5.02e-6, a:1,b:2, cat:'Ca²⁺', an:'OH⁻', M:74.10},
    {f:'Mg(OH)₂',K:5.61e-12, a:1,b:2, cat:'Mg²⁺', an:'OH⁻', M:58.33},
    {f:'Ca₃(PO₄)₂',K:2.07e-29, a:3,b:2, cat:'Ca²⁺', an:'PO₄³⁻', M:310.18}
  ];
  function solS(sa, Cc, Ca){ // Cc added cation, Ca added anion
    var s0 = Math.pow(sa.K/(Math.pow(sa.a,sa.a)*Math.pow(sa.b,sa.b)),1/(sa.a+sa.b));
    if (!Cc && !Ca) return s0;
    return bisect(function(s){ return Math.log(Math.pow(sa.a*s+Cc,sa.a)*Math.pow(sa.b*s+Ca,sa.b)+1e-300) - Math.log(sa.K); }, 0, s0);
  }
  function exprKsp(sa){ return 'Ksp = ['+sa.cat+']'+(sa.a>1?H_sup(sa.a):'')+'['+sa.an+']'+(sa.b>1?H_sup(sa.b):''); }
  function H_sup(n){ return HSC.H.sup(n); }
  function visKsp(root, H){
    var s = SV(H,root,340), g = H.svgEl(s,'g'), c = H.controls(root), ro = H.readout(root);
    var cur = 2;
    H.toggle(c,{label:'Salt (data-sheet K<sub>sp</sub>, 25 °C)',options:SALTS.map(function(x,i){return {value:i,label:x.f};}),value:2,onChange:function(v){cur=v;draw();}});
    var side = H.toggle(c,{label:'Common ion added',options:[{value:0,label:'none'},{value:1,label:'anion'},{value:2,label:'cation'}],value:0,onChange:draw});
    var sc = H.slider(c,{label:'<span class="v4">[common ion] added</span>',min:-4,max:0,step:0.05,value:-1,fmt:function(v){return H.fmt(Math.pow(10,v));},unit:'M',onInput:draw});
    function draw(){
      H.clear(g); var sa = SALTS[cur], C0 = Math.pow(10,sc.value), sd = side.value;
      var s0 = solS(sa,0,0), sv = solS(sa, sd===2?C0:0, sd===1?C0:0);
      T(H,g,20,30,sa.f+'(s) ⇌ '+(sa.a>1?sa.a:'')+sa.cat+'(aq) + '+(sa.b>1?sa.b:'')+sa.an+'(aq)',{size:17});
      T(H,g,20,58,exprKsp(sa)+' = '+H.fmt(sa.K,3),{size:16,fill:H.colors.c5});
      var t = H.svgEl(g,'text',{x:20,y:88,'font-size':16,fill:H.colors.fg});
      H.svgEl(t,'tspan',{fill:H.colors.c5},'Ksp'); H.svgEl(t,'tspan',null,' = ('+(sa.a>1?sa.a:'')+'s)'+(sa.a>1?H.sup(sa.a):'')+'('+(sa.b>1?sa.b:'')+'s)'+(sa.b>1?H.sup(sa.b):'')+' = '+((Math.pow(sa.a,sa.a)*Math.pow(sa.b,sa.b))>1?(Math.pow(sa.a,sa.a)*Math.pow(sa.b,sa.b)):'')+'s'+H.sup(sa.a+sa.b)+'  ⇒  ');
      H.svgEl(t,'tspan',{fill:H.colors.c3,'font-weight':700},'s = '+H.fmt(s0,3)+' mol L⁻¹');
      var bx = beaker(H,g,40,110,220,210);
      for (var i=0;i<30;i++) H.svgEl(g,'rect',{x:bx.x+20+(i%10)*17,y:bx.y+bx.h-12-Math.floor(i/10)*10,width:15,height:9,fill:'#d9dde6'});
      var R = rng(9), n = Math.round(H.clamp(H.map(Math.log10(sv),-12,-1,2,22),1,24));
      for (i=0;i<n;i++){ var px=bx.x+15+R()*(bx.w-40), py=bx.y+10+R()*(bx.h-60); for (var k=0;k<sa.a;k++) ion(H,g,px+k*9,py,5,H.colors.c2); for (k=0;k<sa.b;k++) ion(H,g,px+k*9,py+13,5,H.colors.c1); }
      if (sd){ for (i=0;i<14;i++) ion(H,g,bx.x+10+R()*(bx.w-20),bx.y+10+R()*(bx.h-50),4,H.colors.c4); }
      // bars of log s
      var X = function(v){ return 330 + (v+16)/16*350; };
      H.svgEl(g,'line',{x1:330,y1:300,x2:680,y2:300,stroke:H.colors.line2});
      [-15,-12,-9,-6,-3,0].forEach(function(v){ T(H,g,X(v),318,'10'+H.sup(v),{size:10,anchor:'middle',fill:H.colors.muted}); });
      T(H,g,330,150,'Solubility (mol L⁻¹, log scale)',{size:12,fill:H.colors.fg2});
      H.svgEl(g,'rect',{x:330,y:175,width:X(Math.log10(s0))-330,height:36,fill:H.colors.c3,'fill-opacity':0.8});
      T(H,g,336,198,'pure water: '+H.fmt(s0,3),{size:12,fill:'#0f141d',bold:1});
      H.svgEl(g,'rect',{x:330,y:225,width:Math.max(2,X(Math.log10(sv))-330),height:36,fill:H.colors.c4,'fill-opacity':0.8});
      T(H,g,336,248,(sd?'with common ion: ':'(no common ion) ')+H.fmt(sv,3),{size:12,fill:sd?'#0f141d':H.colors.fg,bold:1});
      ro.innerHTML = 'Solubility in pure water: s = '+H.fmt(s0,3)+' mol L⁻¹ = '+H.fmt(s0*sa.M,3)+' g L⁻¹ (M = '+sa.M+' g mol⁻¹)\n'+(sd?'With '+H.fmt(C0,3)+' M '+(sd===1?sa.an:sa.cat)+' added: s = '+H.fmt(sv,3)+' mol L⁻¹ (common ion effect: equilibrium shifts left).':'Toggle a common ion to see Le Chatelier suppress solubility.');
    }
    draw();
  }

  var PP = [
    {lab:'AgNO₃ + NaCl', s1:'AgNO₃', s2:'NaCl', sa:SALTS[0], n1:1, n2:1, col:'#f2f2f2'},
    {lab:'Pb(NO₃)₂ + NaCl', s1:'Pb(NO₃)₂', s2:'NaCl', sa:{f:'PbCl₂',K:1.70e-5,a:1,b:2,cat:'Pb²⁺',an:'Cl⁻'}, n1:1, n2:1, col:'#f2f2f2'},
    {lab:'Pb(NO₃)₂ + KI', s1:'Pb(NO₃)₂', s2:'KI', sa:SALTS[2], n1:1, n2:1, col:'#f4d03f'},
    {lab:'CaCl₂ + Na₂SO₄', s1:'CaCl₂', s2:'Na₂SO₄', sa:{f:'CaSO₄',K:4.93e-5,a:1,b:1,cat:'Ca²⁺',an:'SO₄²⁻'}, n1:1, n2:1, col:'#f2f2f2'},
    {lab:'MgCl₂ + NaOH', s1:'MgCl₂', s2:'NaOH', sa:SALTS[5], n1:1, n2:1, col:'#f2f2f2'}
  ];
  function visPred(root, H){
    var s = SV(H,root,340), g = H.svgEl(s,'g'), c = H.controls(root), ro = H.readout(root);
    var cur = 3;
    H.toggle(c,{label:'Mix',options:PP.map(function(p,i){return {value:i,label:p.lab};}),value:3,onChange:function(v){cur=v;draw();}});
    var s1 = H.slider(c,{label:'<span class="v2">c(solution 1)</span>',min:-5,max:0,step:0.001,value:Math.log10(0.02),fmt:function(v){return H.fmt(Math.pow(10,v));},unit:'M',onInput:draw});
    var v1 = H.slider(c,{label:'<span class="v2">V₁</span>',min:10,max:200,step:5,value:100,unit:'mL',onInput:draw});
    var s2 = H.slider(c,{label:'<span class="v1">c(solution 2)</span>',min:-5,max:0,step:0.001,value:Math.log10(0.02),fmt:function(v){return H.fmt(Math.pow(10,v));},unit:'M',onInput:draw});
    var v2 = H.slider(c,{label:'<span class="v1">V₂</span>',min:10,max:200,step:5,value:100,unit:'mL',onInput:draw});
    function draw(){
      H.clear(g); var p = PP[cur], sa = p.sa, Vt = v1.value+v2.value;
      var cc = Math.pow(10,s1.value)*v1.value/Vt, ca = Math.pow(10,s2.value)*v2.value/Vt;
      var Q = Math.pow(cc,sa.a)*Math.pow(ca,sa.b), ppt = Q > sa.K;
      T(H,g,20,28,p.s1+' + '+p.s2+'  →  possible precipitate '+sa.f+'   (Ksp = '+H.fmt(sa.K,3)+')',{size:15});
      T(H,g,20,56,'After mixing (V = '+Vt+' mL):  ['+sa.cat+'] = '+H.fmt(cc,3)+' M,   ['+sa.an+'] = '+H.fmt(ca,3)+' M',{size:13,fill:H.colors.fg2});
      var t = H.svgEl(g,'text',{x:20,y:84,'font-size':15});
      H.svgEl(t,'tspan',{fill:H.colors.c2},'Q = ['+sa.cat+']'+(sa.a>1?H.sup(sa.a):'')+'['+sa.an+']'+(sa.b>1?H.sup(sa.b):'')+' = '+H.fmt(Q,3));
      H.svgEl(t,'tspan',{fill:H.colors.fg},ppt?'  >  ':'  ≤  '); H.svgEl(t,'tspan',{fill:H.colors.c3},'Ksp');
      var lk = Math.log10(sa.K), lo = Math.floor(Math.min(lk,Math.log10(Q))-2), hi = Math.ceil(Math.max(lk,Math.log10(Q))+2);
      gauge(H,g,40,170,400,lo,hi,Math.log10(Q),lk,'Q (ion product)','Ksp');
      var bx = beaker(H,g,500,110,180,190,'rgba(90,150,230,0.14)');
      if (ppt){ var n = Math.round(H.clamp(Math.log10(Q/sa.K)*8,4,40)); for (var i=0;i<n;i++) H.svgEl(g,'circle',{cx:bx.x+12+(i*29)%(bx.w-20),cy:bx.y+bx.h-6-Math.floor(i/6)*8,r:5,fill:p.col}); }
      T(H,g,590,322,ppt?'PRECIPITATE forms':'no precipitate',{anchor:'middle',bold:1,fill:ppt?H.colors.c5:H.colors.fg2});
      T(H,g,240,270,ppt?'Q > Ksp: solution supersaturated → solid forms until Q = Ksp':'Q ≤ Ksp: unsaturated (or just saturated) → stays clear',{anchor:'middle',size:13,fill:ppt?H.colors.c5:H.colors.fg2});
      ro.innerHTML = 'Always dilute first: c(after) = c × V(own)/V(total).\nQ / Ksp = '+H.fmt(Q/sa.K,3);
    }
    draw();
  }

  /* ---------- register ---------- */
  HSC.registerModule({
    subject:'chemistry', id:'c5', title:'Module 5: Equilibrium and Acid Reactions', order:5, part:2,
    topics:[
    { id:'c5b-t1', title:'Calculating the Equilibrium Constant', iq:'Inquiry question: How can the position of equilibrium be described and what does the equilibrium constant represent?',
      points:[
      { id:'c5b-t1-1', title:'Writing the Keq expression', syllabus:'deduce the equilibrium expression (in terms of Keq) for homogeneous reactions occurring in solution',
        intuition:'<p>K<sub>eq</sub> is a fixed ratio of products to reactants once a system has stopped changing at a given temperature. Each concentration is raised to the power of its coefficient, because the coefficient tells you how many of that particle must meet. Pure liquids such as the solvent water and pure solids do not appear, since their "concentration" never changes.</p>',
        visual:{init:visExpr},
        formula:'<div class="eq"><span class="e">aA + bB ⇌ cC + dD</span><span class="e"><span class="v5">K<sub>eq</sub></span> = '+frac('<span class="v2">[C]</span><sup>c</sup><span class="v3">[D]</span><sup>d</sup>','<span class="v1">[A]</span><sup>a</sup><span class="v4">[B]</span><sup>b</sup>')+'</span></div><ul class="vars"><li><b class="v5">K<sub>eq</sub></b> equilibrium constant (temperature dependent)</li><li><b class="v1">[A]</b>,<b class="v4">[B]</b> reactant equilibrium concentrations (mol L⁻¹)</li><li><b class="v2">[C]</b>,<b class="v3">[D]</b> product equilibrium concentrations</li><li><b>a, b, c, d</b> coefficients → powers</li></ul>',
        trap:'<b>Trap:</b> Leaving H₂O(l) in the expression when it is the solvent, or writing coefficients as multipliers (2[NO₂]) instead of powers ([NO₂]²). Products always go on top: for the reverse reaction K\' = 1/K.',
        check:{ q:'For Fe³⁺(aq) + SCN⁻(aq) ⇌ FeSCN²⁺(aq), an equilibrium mixture at 25 °C contains [Fe³⁺] = 2.0 × 10⁻³ mol L⁻¹, [SCN⁻] = 1.5 × 10⁻³ mol L⁻¹ and [FeSCN²⁺] = 3.6 × 10⁻⁴ mol L⁻¹.<br>(a) Write the equilibrium expression. (b) Calculate K<sub>eq</sub> and comment on the position of equilibrium.', marks:3,
          steps:['K<sub>eq</sub> = [FeSCN²⁺] / ([Fe³⁺][SCN⁻])','K<sub>eq</sub> = 3.6×10⁻⁴ / (2.0×10⁻³ × 1.5×10⁻³) = 3.6×10⁻⁴ / 3.0×10⁻⁶ = 1.2 × 10² (2 s.f.)','K > 1, so at equilibrium the products (FeSCN²⁺) are favoured, although significant reactant remains.'],
          criteria:[['Correct expression with products over reactants',1],['Correct K value with 2 s.f.',1],['Valid comment linking K > 1 to position of equilibrium',1]] } },
      { id:'c5b-t1-2', title:'ICE tables: finding K and concentrations', syllabus:'perform calculations to find the value of Keq and concentrations of substances within an equilibrium system',
        intuition:'<p>An ICE table is bookkeeping: Initial amounts, the Change forced by the stoichiometry, and the Equilibrium amounts left over. Everything changes in the ratio of the coefficients, so one unknown x describes the whole system. Substituting the E row into K lets you solve for x.</p>',
        visual:{init:visICE},
        formula:'<div class="eq"><span class="e">H₂ + I₂ ⇌ 2HI</span><span class="e"><span class="v5">K<sub>eq</sub></span> = '+frac('<span class="v2">[HI]</span><sup>2</sup>','<span class="v1">[H₂]</span><span class="v4">[I₂]</span>')+' = '+frac('(2<span class="v3">x</span>)<sup>2</sup>','([H₂]₀ − <span class="v3">x</span>)([I₂]₀ − <span class="v3">x</span>)')+'</span><span class="e">c = '+frac('n','V')+'</span></div><ul class="vars"><li><b class="v3">x</b> change in concentration (mol L⁻¹)</li><li><b class="v1">[H₂]</b>,<b class="v4">[I₂]</b>,<b class="v2">[HI]</b> concentrations</li><li><b class="v5">K<sub>eq</sub></b> equilibrium constant</li></ul>',
        trap:'<b>Trap:</b> Putting moles (not concentrations) into K when the volume is not 1 L, or using initial instead of equilibrium values. Convert n → c with c = n/V first, and use the coefficient ratio in the C row (−x, −x, +2x).',
        check:{ q:'0.200 mol of H₂(g) and 0.200 mol of I₂(g) are sealed in a 2.00 L vessel at 450 °C, where K<sub>eq</sub> = 49.0 for H₂(g) + I₂(g) ⇌ 2HI(g). Calculate the equilibrium concentration of each species.', marks:4,
          steps:['Initial: [H₂] = [I₂] = 0.200/2.00 = 0.100 mol L⁻¹; [HI] = 0','ICE: E row [H₂] = [I₂] = 0.100 − x, [HI] = 2x','49.0 = (2x)²/(0.100 − x)² ⇒ take square roots: 2x/(0.100 − x) = 7.00 ⇒ 9x = 0.700 ⇒ x = 0.0778 mol L⁻¹','[HI] = 0.156 mol L⁻¹; [H₂] = [I₂] = 0.0222 mol L⁻¹ (check: 0.156²/0.0222² ≈ 49 ✓)'],
          criteria:[['Converts moles to concentrations',1],['Correct ICE table / expression in terms of x',1],['Solves for x correctly',1],['All three equilibrium concentrations correct with units',1]] } },
      { id:'c5b-t1-3', title:'Q vs K: predicting the direction of change', syllabus:'use values of Keq and concentrations to make predictions on the direction in which a reaction may proceed',
        intuition:'<p>The reaction quotient Q uses the same expression as K but with the concentrations you have right now. If Q is smaller than K there is "too little product", so the forward reaction wins until Q rises to K. If Q is bigger than K the reverse reaction wins.</p>',
        visual:{init:visQK},
        formula:'<div class="eq"><span class="e"><span class="v6">Q</span> = '+frac('<span class="v1">[N₂O₄]</span>','<span class="v2">[NO₂]</span><sup>2</sup>')+'</span><span class="e"><span class="v6">Q</span> &lt; <span class="v3">K</span> → forward</span><span class="e"><span class="v6">Q</span> = <span class="v3">K</span> → equilibrium</span><span class="e"><span class="v6">Q</span> &gt; <span class="v3">K</span> → reverse</span></div><ul class="vars"><li><b class="v6">Q</b> reaction quotient (any instant)</li><li><b class="v3">K</b> equilibrium constant</li></ul>',
        trap:'<b>Trap:</b> Saying the system shifts "towards K". State it chemically: "Q &lt; K so the rate of the forward reaction exceeds the reverse until Q = K; [product] increases". Also, changing concentrations changes Q, never K.',
        check:{ q:'For 2NO₂(g) ⇌ N₂O₄(g), K<sub>eq</sub> = 8.0 at a certain temperature. A mixture is prepared with [NO₂] = 0.50 mol L⁻¹ and [N₂O₄] = 1.5 mol L⁻¹. Determine whether the mixture is at equilibrium, and predict any observable change (NO₂ is brown, N₂O₄ colourless).', marks:3,
          steps:['Q = [N₂O₄]/[NO₂]² = 1.5/(0.50)² = 6.0','Q (6.0) &lt; K (8.0), so not at equilibrium; net forward reaction occurs until Q = K','[NO₂] decreases, so the brown colour fades (becomes paler).'],
          criteria:[['Correct Q calculation',1],['Compares Q with K and states net forward reaction',1],['Links to decrease in NO₂ and paler colour',1]] } },
      { id:'c5b-t1-4', title:'Effect of temperature on Keq', syllabus:'qualitatively analyse the effect of temperature on the value of Keq',
        intuition:'<p>Temperature is the only change that alters the value of K. Heating favours whichever direction absorbs heat: for an exothermic forward reaction that is the reverse reaction, so K falls; for an endothermic forward reaction K rises.</p>',
        visual:{init:visTemp},
        formula:'<div class="eq"><span class="e"><span class="v4">ΔH</span> &lt; 0 : <span class="v2">T</span>↑ ⇒ <span class="v3">K</span>↓</span><span class="e"><span class="v4">ΔH</span> &gt; 0 : <span class="v2">T</span>↑ ⇒ <span class="v3">K</span>↑</span><span class="e">ΔG° = ΔH° − TΔS°</span></div><ul class="vars"><li><b class="v4">ΔH</b> enthalpy change of forward reaction</li><li><b class="v2">T</b> temperature (K)</li><li><b class="v3">K</b> equilibrium constant</li></ul>',
        trap:'<b>Trap:</b> Claiming a catalyst, pressure or concentration change alters K. They may change the rate or the position (Q), but K only changes with temperature. Also don\'t say "heat increases K" without referring to the sign of ΔH.',
        check:{ q:'A reaction A(aq) + B(aq) ⇌ C(aq) has K<sub>eq</sub> = 4.5 × 10³ at 300 K and K<sub>eq</sub> = 2.1 × 10² at 400 K. Deduce whether the forward reaction is exothermic or endothermic and explain, with reference to Le Chatelier\'s principle, what this means for the yield of C at higher temperature.', marks:3,
          steps:['K decreases as temperature increases, so fewer products are present at equilibrium at the higher temperature.','By Le Chatelier\'s principle, raising T favours the endothermic direction; here the reverse reaction is favoured, so the forward reaction is exothermic (ΔH &lt; 0).','Therefore the equilibrium yield of C is lower at 400 K (though the rate is faster).'],
          criteria:[['Identifies K decreasing with T',1],['Concludes forward reaction exothermic with Le Chatelier reasoning',1],['States lower yield of C at higher T',1]] } },
      { id:'c5b-t1-5', title:'Investigation: Keq of iron(III) thiocyanate', syllabus:'conduct an investigation to determine Keq of a chemical equilibrium system, e.g. Keq of the iron(III) thiocyanate equilibrium',
        intuition:'<p>FeSCN²⁺ is blood-red, so the deeper the colour the more product formed. A colorimeter or spectrophotometer measures absorbance, which is proportional to concentration (A = εlc), giving [FeSCN²⁺]. An ICE table then gives the other equilibrium concentrations, and K should come out the same for every starting mixture at that temperature.</p>',
        visual:{init:visSpec},
        formula:'<div class="eq"><span class="e"><span class="v3">A</span> = ε<span class="v6">l</span><span class="v2">c</span> = log<sub>10</sub>'+frac('<span class="v5">I<sub>o</sub></span>','<span class="v5">I</span>')+'</span><span class="e">K = '+frac('<span class="v2">[FeSCN²⁺]</span>','<span class="v1">[Fe³⁺]</span><span class="v4">[SCN⁻]</span>')+'</span></div><ul class="vars"><li><b class="v3">A</b> absorbance (no units)</li><li><b>ε</b> molar absorptivity (L mol⁻¹ cm⁻¹)</li><li><b class="v6">l</b> path length (cm)</li><li><b class="v2">c</b> concentration of FeSCN²⁺</li><li><b class="v5">I<sub>o</sub>, I</b> incident and transmitted intensity</li></ul>',
        trap:'<b>Trap:</b> Forgetting dilution on mixing (5 mL + 5 mL halves each concentration), and using initial [Fe³⁺] and [SCN⁻] in K instead of subtracting the FeSCN²⁺ formed. Validity: keep temperature constant and use the same wavelength (λ<sub>max</sub>) and cuvette.',
        check:{ q:'5.00 mL of 2.00 × 10⁻³ mol L⁻¹ Fe(NO₃)₃ is mixed with 5.00 mL of 2.00 × 10⁻³ mol L⁻¹ KSCN. The absorbance of the equilibrium mixture is 0.470 in a 1.00 cm cell. For FeSCN²⁺, ε = 4.70 × 10³ L mol⁻¹ cm⁻¹. Calculate K<sub>eq</sub>.', marks:4,
          steps:['After mixing: [Fe³⁺]₀ = [SCN⁻]₀ = 2.00×10⁻³ × 5.00/10.00 = 1.00×10⁻³ mol L⁻¹','c = A/(εl) = 0.470/(4.70×10³ × 1.00) = 1.00×10⁻⁴ mol L⁻¹ FeSCN²⁺','Equilibrium: [Fe³⁺] = [SCN⁻] = 1.00×10⁻³ − 1.00×10⁻⁴ = 9.0×10⁻⁴ mol L⁻¹','K = 1.00×10⁻⁴ / (9.0×10⁻⁴)² = 1.2 × 10²'],
          criteria:[['Accounts for dilution on mixing',1],['Uses A = εlc to find [FeSCN²⁺]',1],['Equilibrium concentrations of reactants via ICE',1],['Correct K value',1]] } },
      { id:'c5b-t1-6', title:'K for dissociation of ionic solids, acids and bases', syllabus:'explore the use of Keq for different types of chemical reactions, including dissociation of ionic solutions and dissociation of acids and bases',
        intuition:'<p>Every equilibrium has its own K, just with a different subscript: K<sub>sp</sub> for a dissolving ionic solid, K<sub>a</sub> for an acid ionising, K<sub>b</sub> for a base, K<sub>w</sub> for water itself. The size of K tells you how far dissociation goes: tiny K means mostly intact particles, huge K means essentially complete.</p>',
        visual:{init:visTypes},
        formula:'<div class="eq"><span class="e"><span class="v5">K<sub>a</sub></span> = '+frac('<span class="v2">[H₃O⁺]</span><span class="v1">[A⁻]</span>','[HA]')+'</span><span class="e">K<sub>sp</sub> = [Ag⁺][Cl⁻]</span><span class="e">K<sub>w</sub> = [H₃O⁺][OH⁻] = 1.0×10⁻¹⁴</span><span class="e">pK<sub>a</sub> = −log<sub>10</sub>[K<sub>a</sub>]</span><span class="e">pH = −log<sub>10</sub>[H⁺]</span></div><ul class="vars"><li><b class="v5">K<sub>a</sub></b> acid dissociation constant</li><li><b class="v2">[H₃O⁺]</b> hydronium ion</li><li><b class="v1">[A⁻]</b> conjugate base</li></ul>',
        trap:'<b>Trap:</b> Confusing strength with concentration: a dilute strong acid is still 100% ionised; a concentrated weak acid has small K<sub>a</sub>. Also, a weak acid\'s percentage ionisation <i>increases</i> on dilution even though K<sub>a</sub> is constant.',
        check:{ q:'A 0.100 mol L⁻¹ solution of ethanoic acid has a pH of 2.88 at 25 °C. Write the K<sub>a</sub> expression for ethanoic acid and calculate K<sub>a</sub>. Explain what the value shows about the acid.', marks:4,
          steps:['CH₃COOH(aq) + H₂O(l) ⇌ CH₃COO⁻(aq) + H₃O⁺(aq); K<sub>a</sub> = [CH₃COO⁻][H₃O⁺]/[CH₃COOH]','[H₃O⁺] = 10⁻²·⁸⁸ = 1.32×10⁻³ mol L⁻¹ = [CH₃COO⁻]','K<sub>a</sub> = (1.32×10⁻³)² / (0.100 − 0.00132) = 1.76×10⁻⁵ ≈ 1.8×10⁻⁵','K<sub>a</sub> ≪ 1: only ~1.3% ionised, so ethanoic acid is a weak acid; equilibrium lies to the left.'],
          criteria:[['Correct K<sub>a</sub> expression (water omitted)',1],['Calculates [H₃O⁺] from pH',1],['Correct K<sub>a</sub> value',1],['Links small K<sub>a</sub> to weak acid / partial ionisation',1]] } }
      ] },
    { id:'c5b-t2', title:'Solution Equilibria', iq:'Inquiry question: How does solubility relate to chemical equilibrium?',
      points:[
      { id:'c5b-t2-1', title:'Dissolution of ionic compounds in water', syllabus:'describe and analyse the processes involved in the dissolution of ionic compounds in water',
        intuition:'<p>Water molecules are polar: the slightly negative O end is attracted to cations and the slightly positive H ends to anions. These ion–dipole attractions pull ions off the edge of the lattice and surround them with a hydration shell. Dissolving is a balance between breaking the lattice (costs energy) and hydrating ions (releases energy), helped by the increase in entropy.</p>',
        visual:{init:visDissolve},
        formula:'<div class="eq"><span class="e">NaCl(s) ⇌ <span class="v2">Na⁺(aq)</span> + <span class="v1">Cl⁻(aq)</span></span><span class="e">ΔH<sub>soln</sub> = ΔH<sub>lattice break</sub> (+) + ΔH<sub>hydration</sub> (−)</span><span class="e">ΔG° = ΔH° − TΔS°</span></div><ul class="vars"><li><b class="v2">Na⁺</b> cation, hydrated by O (δ−) of water</li><li><b class="v1">Cl⁻</b> anion, hydrated by H (δ+) of water</li><li><b>ΔS</b> &gt; 0 as ions disperse</li></ul>',
        trap:'<b>Trap:</b> Drawing water with H pointing at the cation (it is O, δ−), or saying ionic bonds "break into molecules". Dissolution is a dynamic equilibrium: in a saturated solution ions are still dissolving and precipitating at equal rates.',
        check:{ q:'Calcium chloride dissolves readily in water. Describe the processes involved at the particle level, including the role of intermolecular forces and energy changes, and write a balanced equation with states.', marks:4,
          steps:['CaCl₂(s) → Ca²⁺(aq) + 2Cl⁻(aq) (equilibrium ⇌ once saturated)','Water is polar; the δ− O atoms are attracted to Ca²⁺ and δ+ H atoms to Cl⁻ (ion–dipole forces) at the lattice surface.','Energy is absorbed to overcome the electrostatic attractions in the lattice; energy is released as ions become hydrated (surrounded by water molecules).','Ions disperse (entropy increases); dissolution occurs because hydration energy plus entropy gain outweigh the lattice energy.'],
          criteria:[['Balanced equation with states',1],['Describes ion–dipole attraction with correct orientation',1],['Identifies lattice breaking (endothermic) and hydration (exothermic)',1],['Refers to dispersal/entropy or overall balance',1]] } },
      { id:'c5b-t2-2', title:'Aboriginal removal of toxins from cycad seeds', syllabus:'investigate the use of solubility equilibria by Aboriginal and Torres Strait Islander Peoples when removing toxicity from foods, e.g. toxins in cycad fruit',
        intuition:'<p>Cycad seeds (e.g. <i>Macrozamia</i>, <i>Cycas</i>) contain water-soluble toxins such as cycasin. Aboriginal Peoples developed processing methods over thousands of years: seeds were sliced or pounded and leached for days to weeks, often in running water, before being ground into flour. Crushing increases surface area (faster dissolving), and running water keeps the dissolved toxin concentration near zero so the equilibrium never "stops".</p>',
        visual:{init:visCycad},
        formula:'<div class="eq"><span class="e">toxin(in seed) ⇌ <span class="v4">toxin(aq)</span></span><span class="e">fresh water: [<span class="v4">toxin(aq)</span>] ↓ ⇒ Q &lt; K ⇒ more dissolves</span></div><ul class="vars"><li><b class="v4">toxin(aq)</b> dissolved toxin (e.g. cycasin, a glycoside)</li><li><b>surface area</b> ↑ (slicing, pounding) ⇒ rate ↑</li></ul>',
        trap:'<b>Trap:</b> Saying the toxin is "destroyed" by soaking. Leaching physically transfers the soluble toxin into water; it is a solubility-equilibrium process. Explain using Le Chatelier (removal of product) and rate (surface area), and acknowledge this as sophisticated Aboriginal knowledge, not trial-and-error trivia.',
        check:{ q:'Aboriginal Peoples processed cycad seeds by crushing them and leaving them in running water for several days. Using equilibrium principles, explain why this method effectively removes water-soluble toxins.', marks:4,
          steps:['The toxin establishes a solubility equilibrium: toxin(in seed) ⇌ toxin(aq).','Crushing/slicing increases surface area, so the rate of dissolution increases.','Running water continually removes dissolved toxin, keeping [toxin(aq)] low so Q &lt; K; by Le Chatelier\'s principle the equilibrium shifts right and more toxin dissolves.','In still water the solution would reach equilibrium (Q = K) and leaching would stop with toxin still in the seed; repeated/continuous fresh water allows almost complete removal.'],
          criteria:[['Writes/describes the solubility equilibrium',1],['Links crushing to surface area and rate',1],['Explains running water removing product, shifting equilibrium right',1],['Contrasts with still water / reaching equilibrium',1]] } },
      { id:'c5b-t2-3', title:'Solubility rules & mixing ionic solutions', syllabus:'conduct an investigation to determine solubility rules, and predict and analyse the composition of substances when two ionic solutions are mixed (KCl + AgNO₃, KI + Pb(NO₃)₂, Na₂SO₄ + Ba(NO₃)₂)',
        intuition:'<p>When two ionic solutions mix, the ions "swap partners". If any new cation–anion combination is insoluble, it crashes out as a precipitate and the other ions stay dissolved as spectators. Solubility rules (nitrates and Group 1 salts always soluble; Ag⁺/Pb²⁺ halides and Ba²⁺/Pb²⁺ sulfates insoluble) let you predict which one.</p>',
        visual:{init:visMix},
        formula:'<div class="eq"><span class="e"><span class="v2">Ag⁺(aq)</span> + <span class="v1">Cl⁻(aq)</span> → AgCl(s)</span><span class="e"><span class="v2">Pb²⁺(aq)</span> + 2<span class="v1">I⁻(aq)</span> → PbI₂(s)</span><span class="e"><span class="v2">Ba²⁺(aq)</span> + <span class="v1">SO₄²⁻(aq)</span> → BaSO₄(s)</span></div><ul class="vars"><li><b class="v2">cation</b> from one solution</li><li><b class="v1">anion</b> from the other</li><li><b>spectators</b> K⁺, Na⁺, NO₃⁻ (always soluble)</li></ul>',
        trap:'<b>Trap:</b> Including spectator ions in the net ionic equation, or omitting states. PbI₂ is yellow; AgCl, BaSO₄ are white. Limiting reagent still applies to precipitate mass.',
        check:{ q:'50.0 mL of 0.100 mol L⁻¹ Pb(NO₃)₂ is mixed with 50.0 mL of 0.100 mol L⁻¹ KI.<br>(a) Write the net ionic equation and identify the spectator ions. (b) Calculate the mass of precipitate formed.', marks:4,
          steps:['Pb²⁺(aq) + 2I⁻(aq) → PbI₂(s); spectators K⁺ and NO₃⁻','n(Pb²⁺) = 0.100 × 0.0500 = 5.00×10⁻³ mol; n(I⁻) = 5.00×10⁻³ mol','I⁻ is limiting (needs 2:1): n(PbI₂) = 5.00×10⁻³/2 = 2.50×10⁻³ mol','M(PbI₂) = 207.2 + 2(126.9) = 461.0 g mol⁻¹; m = 2.50×10⁻³ × 461.0 = 1.15 g'],
          criteria:[['Correct net ionic equation with states',1],['Identifies spectator ions',1],['Identifies limiting reagent',1],['Correct mass with units',1]] } },
      { id:'c5b-t2-4', title:'Ksp expressions and solubility', syllabus:'derive equilibrium expressions for saturated solutions in terms of Ksp and calculate the solubility of an ionic substance from its Ksp value',
        intuition:'<p>A saturated solution sitting on excess solid is at equilibrium, so it has its own constant, K<sub>sp</sub>; the solid is left out. If s mol L⁻¹ dissolves, each ion\'s concentration is s times its coefficient, so K<sub>sp</sub> becomes a power of s that you can solve. Adding an ion that is already present (common ion) pushes the equilibrium left and lowers s.</p>',
        visual:{init:visKsp},
        formula:'<div class="eq"><span class="e">A<sub>x</sub>B<sub>y</sub>(s) ⇌ x<span class="v2">A</span>(aq) + y<span class="v1">B</span>(aq)</span><span class="e"><span class="v5">K<sub>sp</sub></span> = [<span class="v2">A</span>]<sup>x</sup>[<span class="v1">B</span>]<sup>y</sup> = (x<span class="v3">s</span>)<sup>x</sup>(y<span class="v3">s</span>)<sup>y</sup></span><span class="e">n = '+frac('m','MM')+'</span></div><ul class="vars"><li><b class="v5">K<sub>sp</sub></b> solubility product (data sheet, 25 °C)</li><li><b class="v3">s</b> molar solubility (mol L⁻¹)</li><li><b class="v2">A</b> cation, <b class="v1">B</b> anion</li><li><b class="v4">common ion</b> lowers s</li></ul>',
        trap:'<b>Trap:</b> For PbI₂, writing K<sub>sp</sub> = s × 2s instead of s(2s)² = 4s³. Also, you cannot compare solubilities by K<sub>sp</sub> alone unless the salts have the same ion ratio.',
        check:{ q:'The K<sub>sp</sub> of lead(II) iodide at 25 °C is 9.8 × 10⁻⁹. Write the K<sub>sp</sub> expression and calculate the solubility of PbI₂ in g L⁻¹.', marks:4,
          steps:['PbI₂(s) ⇌ Pb²⁺(aq) + 2I⁻(aq); K<sub>sp</sub> = [Pb²⁺][I⁻]²','Let solubility = s: [Pb²⁺] = s, [I⁻] = 2s ⇒ K<sub>sp</sub> = s(2s)² = 4s³','s = ∛(9.8×10⁻⁹ / 4) = ∛(2.45×10⁻⁹) = 1.35×10⁻³ mol L⁻¹','M(PbI₂) = 461.0 g mol⁻¹ ⇒ solubility = 1.35×10⁻³ × 461.0 = 0.62 g L⁻¹'],
          criteria:[['Correct K<sub>sp</sub> expression',1],['Relates ion concentrations to s (4s³)',1],['Correct molar solubility',1],['Converts to g L⁻¹ correctly',1]] } },
      { id:'c5b-t2-5', title:'Predicting precipitation with Ksp', syllabus:'predict the formation of a precipitate given the standard reference values for Ksp',
        intuition:'<p>Right after mixing, work out the ion product Q using the diluted concentrations. If Q exceeds K<sub>sp</sub> the solution holds more ions than it can at equilibrium, so solid precipitates until Q falls to K<sub>sp</sub>. If Q is at or below K<sub>sp</sub>, everything stays dissolved.</p>',
        visual:{init:visPred},
        formula:'<div class="eq"><span class="e"><span class="v6">Q</span> = [<span class="v2">cation</span>]<sup>x</sup>[<span class="v1">anion</span>]<sup>y</sup></span><span class="e"><span class="v6">Q</span> &gt; <span class="v3">K<sub>sp</sub></span> ⇒ precipitate</span><span class="e">c<sub>after</sub> = '+frac('c × V','V<sub>total</sub>')+'</span></div><ul class="vars"><li><b class="v6">Q</b> ion product after mixing</li><li><b class="v3">K<sub>sp</sub></b> data-sheet value</li><li><b class="v2">cation</b> from solution 1, <b class="v1">anion</b> from solution 2</li></ul>',
        trap:'<b>Trap:</b> Using the stock concentrations instead of the diluted ones after mixing (equal volumes halve each concentration), and forgetting to square the concentration for 1:2 salts such as PbCl₂ or Mg(OH)₂.',
        check:{ q:'100 mL of 0.020 mol L⁻¹ CaCl₂ is mixed with 100 mL of 0.020 mol L⁻¹ Na₂SO₄ (K<sub>sp</sub>(CaSO₄) = 4.93 × 10⁻⁵).<br>(a) Predict whether a precipitate forms. (b) Would a precipitate form if both solutions were 0.010 mol L⁻¹? Justify with calculations.', marks:4,
          steps:['After mixing (volume doubles): [Ca²⁺] = [SO₄²⁻] = 0.010 mol L⁻¹','Q = (0.010)(0.010) = 1.0×10⁻⁴ &gt; K<sub>sp</sub> = 4.93×10⁻⁵ ⇒ CaSO₄ precipitates','(b) After mixing each = 0.0050 mol L⁻¹; Q = 2.5×10⁻⁵','2.5×10⁻⁵ &lt; 4.93×10⁻⁵ ⇒ no precipitate'],
          criteria:[['Accounts for dilution on mixing',1],['Correct Q and comparison for (a)',1],['Correct Q for (b)',1],['Correct conclusion for (b) with justification',1]] } }
      ] }
    ]
  });
})();
