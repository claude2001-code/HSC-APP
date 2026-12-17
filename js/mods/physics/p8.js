(function(){
  /* ===== shared helpers for p8a ===== */
  var NSH = 6.626e-34, NSC = 3.00e8, QE = 1.602e-19, ME = 9.109e-31, RH = 1.097e7, UKG = 1.661e-27, WB = 2.898e-3;
  function S(root, w, h){ var s = HSC.H.svg(root, w, h); HSC.H.svgEl(s,'rect',{x:0,y:0,width:w,height:h,rx:8,fill:'#0f141d'}); return s; }
  function tx(g, x, y, t, o){ o = o||{}; var e = HSC.H.svgEl(g,'text',{x:x,y:y,fill:o.c||HSC.H.colors.fg2,'font-size':o.s||12,'text-anchor':o.a||'start','font-weight':o.w||400}); e.innerHTML = t; return e; }
  function ln(g, x1,y1,x2,y2, c, w, dash){ return HSC.H.svgEl(g,'line',{x1:x1,y1:y1,x2:x2,y2:y2,stroke:c,'stroke-width':w||1.5,'stroke-dasharray':dash||null}); }
  function ct(ctx, t, x, y, c, font, al){ ctx.save(); ctx.fillStyle = c; ctx.font = font||'12px system-ui,sans-serif'; ctx.textAlign = al||'left'; ctx.fillText(t, x, y); ctx.restore(); }
  function wlRGB(nm){
    var r=0,g=0,b=0;
    if (nm>=380 && nm<440){ r=-(nm-440)/60; b=1; } else if (nm>=440 && nm<490){ g=(nm-440)/50; b=1; }
    else if (nm>=490 && nm<510){ g=1; b=-(nm-510)/20; } else if (nm>=510 && nm<580){ r=(nm-510)/70; g=1; }
    else if (nm>=580 && nm<645){ r=1; g=-(nm-645)/65; } else if (nm>=645 && nm<=780){ r=1; }
    var f = 0; if (nm>=380 && nm<420) f = 0.3+0.7*(nm-380)/40; else if (nm>=420 && nm<=700) f = 1; else if (nm>700 && nm<=780) f = 0.3+0.7*(780-nm)/80;
    return [r*f, g*f, b*f];
  }
  function wlCss(nm, I){ I = I==null?1:I; var c = wlRGB(nm); if (nm<380) return 'rgba(180,120,255,'+(0.8*I)+')'; if (nm>780) return 'rgba(200,80,80,'+(0.8*I)+')'; return 'rgb('+Math.round(255*c[0]*I)+','+Math.round(255*c[1]*I)+','+Math.round(255*c[2]*I)+')'; }
  function planck(nm, T){ var l = nm*1e-9; return 1/(Math.pow(l,5)*(Math.exp(0.014388/(l*T))-1)); }
  var STARC = [[2400,[255,120,60]],[3500,[255,170,110]],[5000,[255,214,165]],[5800,[255,244,232]],[7500,[248,247,255]],[10000,[202,216,255]],[30000,[155,176,255]],[50000,[140,165,255]]];
  function starCol(T){ var i; if (T<=STARC[0][0]) return 'rgb('+STARC[0][1].join(',')+')'; for (i=1;i<STARC.length;i++){ if (T<=STARC[i][0]){ var a=STARC[i-1], b=STARC[i], f=(T-a[0])/(b[0]-a[0]); return 'rgb('+[0,1,2].map(function(k){ return Math.round(a[1][k]+(b[1][k]-a[1][k])*f); }).join(',')+')'; } } return 'rgb(140,165,255)'; }
  function specClass(T){ return T>=30000?'O':T>=10000?'B':T>=7500?'A':T>=6000?'F':T>=5200?'G':T>=3700?'K':'M'; }
  /* draws a spectrum strip on canvas: lines = [[nm, depth]] absorption; mode 'abs'|'emis'|'cont' */
  function strip(ctx, x, y, w, h, l0, l1, mode, lines, contFn){
    for (var i=0;i<w;i++){
      var nm = l0 + (l1-l0)*i/w, I = 1;
      if (contFn) I = contFn(nm);
      if (mode==='emis'){ I = 0; lines.forEach(function(L){ I += L[1]*Math.exp(-Math.pow((nm-L[0])/(L[2]||0.8),2)); }); I = Math.min(1, I); }
      else if (mode==='abs'){ lines.forEach(function(L){ I *= 1 - Math.min(0.95, L[1])*Math.exp(-Math.pow((nm-L[0])/(L[2]||0.8),2)); }); }
      ctx.fillStyle = wlCss(nm, Math.max(0, Math.min(1, I))); ctx.fillRect(x+i, y, 1.2, h);
    }
    ctx.save(); ctx.strokeStyle = '#33415a'; ctx.strokeRect(x, y, w, h); ctx.restore();
    ctx.save(); ctx.font = '10px system-ui,sans-serif'; ctx.fillStyle = HSC.H.colors.muted; ctx.textAlign='center';
    for (var t=Math.ceil(l0/50)*50; t<=l1; t+=50){ var px = x + (t-l0)/(l1-l0)*w; ctx.fillRect(px, y+h, 1, 4); ctx.fillText(t, px, y+h+14); }
    ctx.restore();
  }
  var HLINES = [[656.3,1],[486.1,0.8],[434.0,0.6],[410.2,0.45]];
  var HELINES = [[447.1,0.6],[471.3,0.4],[492.2,0.45],[501.6,0.6],[587.6,1],[667.8,0.7]];
  var NALINES = [[589.0,1,0.7],[589.6,0.9,0.7]];

  HSC.registerModule({
    subject: 'physics', id: 'p8', title: 'Module 8: From the Universe to the Atom', order: 8, part: 1,
    topics: [
    /* =================== TOPIC 1 =================== */
    { id: 'p8a-t1', title: 'Origins of the Elements',
      iq: 'Inquiry question: What evidence is there for the origins of the elements?',
      points: [
      { id: 'p8a-t1-1', title: 'Big Bang: radiation turning into matter',
        syllabus: 'investigate the processes that led to the transformation of radiation into matter that followed the ‘Big Bang’',
        intuition: '<p>The early Universe was pure, unimaginably hot radiation. Photons with enough energy could turn into particle–antiparticle pairs (<i>E = mc²</i> in reverse). As space expanded the radiation cooled, so pair production stopped for heavier particles first; quarks became protons and neutrons, these fused into H and He nuclei in the first few minutes, and only after ~380 000 years was it cool enough for electrons to bind into neutral atoms.</p>',
        visual: { init: function(root, H){
          var C = H.colors, s = S(root, 720, 350), g = H.svgEl(s,'g'), c = H.controls(root);
          var ev = [[-43,'Planck epoch','All four forces unified; current physics breaks down.'],[-36,'Inflation','Space expands by ~10²⁶ in ~10⁻³² s.'],[-12,'Quark–lepton soup','Photons pair-produce quarks, leptons and their antiparticles (and they annihilate back).'],[-6,'Hadrons form','Quarks combine into protons and neutrons (T ≈ 10¹² K).'],[0,'e⁺e⁻ annihilation','kT drops below 2m<sub>e</sub>c²: e⁺e⁻ pair production stops; a tiny excess of matter survives.'],[2.3,'Nucleosynthesis','≈3 min: p + n fuse → ≈75% H, ≈25% He-4 by mass, traces of D, Li.'],[13.08,'Recombination','≈380 000 yr, T ≈ 3000 K: nuclei capture electrons → neutral atoms; photons travel freely (CMB).'],[15.8,'First stars','≈200 Myr: gravity collapses H/He clouds; stellar fusion makes heavier elements.'],[17.64,'Today','13.8 Gyr: CMB cooled to 2.7 K.']];
          var sl = H.slider(c,{label:'log<sub>10</sub>(time since Big Bang / s)', min:-43, max:17.64, step:0.01, value:-6, color:C.c2, fmt:function(v){ return v.toFixed(1); }, onInput:draw});
          var ro = H.readout(root);
          function X(lt){ return 40 + (lt+43)/60.64*640; }
          function temp(t){ return t<1.2e13 ? 1.0e10/Math.sqrt(t) : 1.0e10/Math.sqrt(1.2e13)*Math.pow(t/1.2e13,-2/3); }
          function draw(){
            H.clear(g); var lt = sl.value, t = Math.pow(10, lt), T = temp(t), kT = 1.38e-23*T;
            var heat = H.clamp((Math.log10(T)-0.4)/12, 0, 1);
            H.svgEl(g,'rect',{x:10,y:10,width:700,height:120,rx:8,fill:'rgb('+Math.round(20+200*heat)+','+Math.round(20+90*heat*heat)+','+Math.round(40+40*(1-heat))+')',opacity:0.55});
            var cur = ev[0]; ev.forEach(function(e){ if (e[0] <= lt) cur = e; });
            tx(g, 360, 42, cur[1], {a:'middle', s:20, w:700, c:C.fg});
            tx(g, 360, 68, cur[2], {a:'middle', s:12.5, c:C.fg});
            tx(g, 360, 112, 'T ≈ '+H.fmt(T,2)+' K      typical photon energy kT ≈ '+H.fmt(kT,2)+' J', {a:'middle', s:13, c:C.c5});
            ln(g, 40, 220, 680, 220, C.line2, 3);
            var rowY = [196,250,196,250,178,250,196,250,178]; ev.forEach(function(e, i){ var x = X(e[0]); ln(g, x, 212, x, 228, C.fg2, 1.5); tx(g, i===8?x+8:x, rowY[i], e[1], {a:i===8?'end':'middle', s:10.5, c: e===cur?C.c2:C.muted}); });
            [-40,-30,-20,-10,0,10].forEach(function(v){ tx(g, X(v), 275, '10'+H.sup(v)+' s', {a:'middle', s:10, c:C.muted}); });
            tx(g, X(Math.log10(3.156e7)), 290, '1 yr', {a:'middle', s:10, c:C.muted});
            var x = X(lt); ln(g, x, 140, x, 232, C.c2, 2); H.svgEl(g,'circle',{cx:x, cy:220, r:7, fill:C.c2});
            /* threshold bars */
            var thr = [['p p̄ pair production (2m<sub>p</sub>c² = 3.0×10⁻¹⁰ J)', 3.0e-10, C.c1], ['e⁺e⁻ pair production (2m<sub>e</sub>c² = 1.6×10⁻¹³ J)', 1.64e-13, C.c3]];
            thr.forEach(function(r, i){ var on = kT > r[1]; H.svgEl(g,'rect',{x:40+i*340, y:304, width:14, height:14, rx:3, fill:on?r[2]:'none', stroke:r[2]}); tx(g, 60+i*340, 316, r[0]+(on?' — ON':' — frozen out'), {s:11.5, c:on?r[2]:C.muted}); });
            var yrs = t/3.156e7;
            ro.innerHTML = 't = <b>'+H.fmt(t,2)+' s</b>'+(yrs>1?' (≈ '+H.fmt(yrs,2)+' years)':'')+'   T ≈ <b>'+H.fmt(T,2)+' K</b>\nPhotons can create a particle pair only if photon energy ≥ 2mc² of the pair. Expansion → cooling → each pair process "freezes out".';
          }
          draw();
        } },
        formula: '<div class="eq"><span class="e"><span class="v5">E</span> = <span class="v1">m</span><span class="v2">c</span><sup>2</sup></span><span class="e">γ + γ → <span class="v1">e⁻</span> + <span class="v3">e⁺</span> (needs <span class="v5">E</span><sub>γ</sub> ≥ <span class="v1">m</span><sub>e</sub><span class="v2">c</span><sup>2</sup> each)</span><span class="e"><span class="v5">E</span> = <span class="v4">h</span><span class="v6">f</span></span></div><ul class="vars"><li><b class="v5">E</b> photon / rest energy (J); colour-matched to the kT readout</li><li><b class="v1">m</b> rest mass created (kg)</li><li><b class="v2">c</b> 3.00×10⁸ m s⁻¹</li><li><b class="v4">h</b> 6.626×10⁻³⁴ J s</li><li><b class="v6">f</b> photon frequency (Hz)</li></ul><table class="crit"><tr><th>Sequence (memorise the order)</th><th>When</th></tr><tr><td>Inflation → quark/lepton pair production → hadrons (p, n) → e⁺e⁻ annihilation → H/He nucleosynthesis → recombination (atoms, CMB) → stars</td><td>10⁻³⁶ s → 380 kyr → 200 Myr</td></tr></table>',
        trap: '<b>Trap:</b> Recombination (≈380 000 yr) is when <i>atoms</i> formed — nuclei (H, He) formed in the first ~3–20 minutes. Do not say the Big Bang made all the elements: only H, He and traces of Li; everything heavier comes from stars.',
        check: {
          q: 'Shortly after the Big Bang, pairs of identical photons collided to produce electron–positron pairs.<br>(a) Calculate the minimum frequency of each photon needed to produce an electron–positron pair at rest. (m<sub>e</sub> = 9.109×10⁻³¹ kg) (2 marks)<br>(b) Explain why electron–positron pair production effectively stopped about 1 second after the Big Bang. (2 marks)',
          marks: 4,
          steps: ['Total energy needed = 2m<sub>e</sub>c², so each photon needs E = m<sub>e</sub>c² = 9.109×10⁻³¹ × (3.00×10⁸)² = 8.20×10⁻¹⁴ J.', 'f = E/h = 8.20×10⁻¹⁴ / 6.626×10⁻³⁴ = <b>1.24×10²⁰ Hz</b>.', 'The Universe expanded and cooled; the average photon energy (∝ temperature) fell as photon wavelengths were stretched.', 'Once typical photon energies fell below m<sub>e</sub>c² (T ≈ 10¹⁰ K, ~1 s), photons could no longer create pairs, while e⁺e⁻ annihilation continued, leaving only the small excess of electrons.'],
          criteria: [['Uses E = mc² with the correct (per-photon) mass', 1], ['Correct frequency 1.24×10²⁰ Hz', 1], ['Links expansion to cooling / falling photon energy', 1], ['Relates photon energy dropping below the pair-production threshold to the end of pair production', 1]]
        } },

      { id: 'p8a-t1-2', title: 'Hubble: evidence for an expanding Universe',
        syllabus: 'investigate the evidence that led to the discovery of the expansion of the Universe by Hubble',
        intuition: '<p>Hubble (using Leavitt’s Cepheid distances and Slipher’s redshifts) found that almost every galaxy’s spectral lines are shifted to longer wavelengths, and the further away the galaxy, the bigger the redshift. A straight line through the origin on a v–d graph means space itself is stretching uniformly: no centre, every observer sees the same thing.</p>',
        visual: { init: function(root, H){
          var C = H.colors, cv = H.canvas(root, 720, 380), c = H.controls(root);
          var pts = []; var seed = 7; function rnd(){ seed = (seed*16807)%2147483647; return seed/2147483647; }
          for (var i=0;i<22;i++){ var d = 15+rnd()*360; pts.push([d, 70*d*(1+(rnd()-0.5)*0.3)]); }
          var sH = H.slider(c,{label:'Fitted <span class="v1">H<sub>0</sub></span>', min:40, max:110, step:1, value:55, unit:'km s⁻¹ Mpc⁻¹', color:C.c1, onInput:draw});
          var sD = H.slider(c,{label:'Galaxy distance <span class="v3">d</span>', min:5, max:400, step:1, value:150, unit:'Mpc', color:C.c3, onInput:draw});
          var ro = H.readout(root);
          function draw(){
            cv.clear(); var ctx = cv.ctx, H0 = sH.value, d = sD.value, v = H0*d, z = v/3.0e5;
            var ax = H.axes({ctx:ctx, w:720, h:380}, {x0:0, x1:400, y0:0, y1:32000, pad:{l:62,t:92,b:40,r:20}, xlabel:'distance d (Mpc)', ylabel:'recession velocity v (km/s)', xticks:8, yticks:4});
            pts.forEach(function(p){ ctx.fillStyle = C.fg2; ctx.beginPath(); ctx.arc(ax.X(p[0]), ax.Y(p[1]), 3.5, 0, 7); ctx.fill(); });
            ax.plot(function(x){ return H0*x; }, C.c1, 2.5);
            var res = 0; pts.forEach(function(p){ res += Math.pow(p[1]-H0*p[0],2); }); res = Math.sqrt(res/pts.length);
            ctx.fillStyle = C.c3; ctx.beginPath(); ctx.arc(ax.X(d), ax.Y(Math.min(v,32000)), 7, 0, 7); ctx.fill();
            ct(ctx, 'v = H₀d', ax.X(340), ax.Y(Math.min(H0*340, 31000))-8, C.c1, 'bold 13px system-ui');
            /* spectrum strips */
            ct(ctx, 'lab (rest)', 8, 28, C.muted, '11px system-ui'); ct(ctx, 'galaxy', 8, 64, C.muted, '11px system-ui');
            strip(ctx, 62, 16, 638, 18, 380, 720, 'abs', HLINES, function(){ return 0.85; });
            strip(ctx, 62, 52, 638, 18, 380, 720, 'abs', HLINES.map(function(L){ return [L[0]*(1+z), L[1]]; }), function(){ return 0.85; });
            var age = 3.086e19/H0/3.156e7;
            ro.innerHTML = 'Fit H₀ = <b>'+H0+'</b> km s⁻¹ Mpc⁻¹  (rms residual '+H.fmt(res,2)+' km/s — best near 70)\nGalaxy at d = '+d+' Mpc → v = H₀d = <b>'+H.fmt(v,3)+' km/s</b>, z = Δλ/λ ≈ v/c = '+H.fmt(z,3)+'\nHα 656.3 nm observed at <b>'+(656.3*(1+z)).toFixed(1)+' nm</b>.   Hubble time 1/H₀ ≈ <b>'+H.fmt(age/1e9,3)+' Gyr</b>';
          }
          draw();
        } },
        formula: '<div class="eq"><span class="e"><span class="v2">v</span> = <span class="v1">H<sub>0</sub></span><span class="v3">d</span></span><span class="e"><span class="frac"><span>Δ<span class="v4">λ</span></span><span><span class="v4">λ</span><sub>0</sub></span></span> ≈ <span class="frac"><span><span class="v2">v</span></span><span>c</span></span></span><span class="e">age ≈ <span class="frac"><span>1</span><span><span class="v1">H<sub>0</sub></span></span></span></span></div><ul class="vars"><li><b class="v2">v</b> recession velocity (km s⁻¹)</li><li><b class="v1">H<sub>0</sub></b> Hubble constant = gradient (≈70 km s⁻¹ Mpc⁻¹)</li><li><b class="v3">d</b> distance (Mpc; 1 Mpc = 3.086×10¹⁹ km)</li><li><b class="v4">λ</b> wavelength of a spectral line</li></ul>',
        trap: '<b>Trap:</b> Redshift alone is not the evidence — it is the <i>proportionality</i> between redshift (velocity) and independently measured distance (Cepheids) that shows uniform expansion. Galaxies are not flying through space from a central point; space between them is stretching.',
        check: {
          q: 'The Hα line (rest wavelength 656.3 nm) in the spectrum of a distant galaxy is observed at 669.4 nm.<br>(a) Calculate the recession velocity of the galaxy. (2 marks)<br>(b) Using H<sub>0</sub> = 70 km s⁻¹ Mpc⁻¹, calculate the distance to the galaxy and estimate the age of the Universe in years. (1 Mpc = 3.086×10¹⁹ km) (2 marks)',
          marks: 4,
          steps: ['z = Δλ/λ₀ = (669.4 − 656.3)/656.3 = 13.1/656.3 = 0.0200', 'v ≈ zc = 0.0200 × 3.00×10⁸ = <b>5.99×10⁶ m s⁻¹</b> (5.99×10³ km s⁻¹), away from us (redshift).', 'd = v/H₀ = 5990/70 = <b>85.5 Mpc</b>.', 'Age ≈ 1/H₀ = 3.086×10¹⁹ km ÷ 70 km s⁻¹ = 4.41×10¹⁷ s ÷ 3.156×10⁷ s yr⁻¹ = <b>1.40×10¹⁰ years</b>.'],
          criteria: [['Calculates fractional wavelength shift', 1], ['Correct velocity with unit', 1], ['Correct distance in Mpc', 1], ['Correct age estimate with unit conversion', 1]]
        } },

      { id: 'p8a-t1-3', title: 'E = mc²: mass defect powers the stars',
        syllabus: 'analyse and apply Einstein’s description of the equivalence of energy and mass and relate this to the nuclear reactions that occur in stars',
        intuition: '<p>When light nuclei fuse, the product has slightly <i>less</i> mass than the reactants. That missing mass (the mass defect) has not vanished — it is released as kinetic energy of particles and gamma photons, E = Δmc². Because c² is enormous, a tiny loss of mass gives a huge energy, which is why the Sun can shine for ~10¹⁰ years.</p>',
        visual: { init: function(root, H){
          var C = H.colors, s = S(root, 720, 340), g = H.svgEl(s,'g'), c = H.controls(root);
          var R = { pp:['4 ¹H → ⁴He (pp chain / CNO net)', 4*1.007825, 4.002603, '4 × ¹H', '⁴He'], ta:['3 ⁴He → ¹²C (triple-alpha)', 3*4.002603, 12.000000, '3 × ⁴He', '¹²C'], ac:['¹²C + ⁴He → ¹⁶O', 12.000000+4.002603, 15.994915, '¹²C + ⁴He', '¹⁶O'] };
          var tg = H.toggle(c,{label:'Reaction', options:[{value:'pp',label:'H → He'},{value:'ta',label:'He → C'},{value:'ac',label:'C → O'}], value:'pp', onChange:draw});
          var sm = H.slider(c,{label:'Fuel fused (log<sub>10</sub> kg)', min:0, max:12, step:0.1, value:0, color:C.c5, fmt:function(v){ return '10^'+v.toFixed(1); }, onInput:draw});
          var ro = H.readout(root);
          function draw(){
            H.clear(g); var r = R[tg.value], before = r[1], after = r[2], dm = before-after;
            tx(g, 360, 30, r[0], {a:'middle', s:16, w:600, c:C.fg});
            var base = 280, lo = after - 3*dm, sc = 200/(before - lo);
            var hb = (before-lo)*sc, ha = (after-lo)*sc;
            H.svgEl(g,'rect',{x:140, y:base-hb, width:120, height:hb, fill:C.c1, opacity:0.8, rx:4});
            H.svgEl(g,'rect',{x:420, y:base-ha, width:120, height:ha, fill:C.c3, opacity:0.8, rx:4});
            H.svgEl(g,'rect',{x:420, y:base-hb, width:120, height:hb-ha, fill:'none', stroke:C.c4, 'stroke-dasharray':'5 4', 'stroke-width':2, rx:4});
            tx(g, 200, base+20, r[3]+' = '+before.toFixed(6)+' u', {a:'middle', s:12, c:C.c1});
            tx(g, 480, base+20, r[4]+' = '+after.toFixed(6)+' u', {a:'middle', s:12, c:C.c3});
            tx(g, 560, base-(hb+ha)/2+4, 'Δm = '+dm.toFixed(6)+' u', {s:13, w:700, c:C.c4});
            H.arrow(g, 280, base-hb/2, 400, base-hb/2, C.fg2, 2.5); tx(g, 340, base-hb/2-10, 'fusion', {a:'middle', s:12});
            H.arrow(g, 480, base-hb-4, 480, 50, C.c5, 2.5, {label:'E = Δmc²'});
            ln(g, 120, base, 560, base, C.line2, 1.5); tx(g, 70, base-4, '(axis zoomed)', {a:'middle', s:10, c:C.muted});
            var dmkg = dm*UKG, E = dmkg*NSC*NSC, frac = dm/before, M = Math.pow(10, sm.value), Etot = frac*M*NSC*NSC;
            ro.innerHTML = 'Δm = '+dm.toFixed(6)+' u = <b>'+H.fmt(dmkg,4)+' kg</b> per reaction  →  E = Δmc² = <b>'+H.fmt(E,3)+' J</b> ('+H.fmt(E/QE/1e6,3)+' MeV)\nFraction of mass converted: '+(frac*100).toFixed(3)+' %   Fusing '+H.fmt(M,2)+' kg releases <b>'+H.fmt(Etot,3)+' J</b>\n(Sun: L = 3.85×10²⁶ W ⇒ loses L/c² ≈ 4.3×10⁹ kg of mass every second)';
          }
          draw();
        } },
        formula: '<div class="eq"><span class="e"><span class="v5">E</span> = <span class="v4">m</span><span class="v2">c</span><sup>2</sup></span><span class="e">Δ<span class="v4">m</span> = Σ<span class="v1">m</span><sub>reactants</sub> − Σ<span class="v3">m</span><sub>products</sub></span></div><ul class="vars"><li><b class="v5">E</b> energy released (J)</li><li><b class="v4">Δm</b> mass defect (kg; 1 u = 1.661×10⁻²⁷ kg)</li><li><b class="v1">m</b> reactant mass (blue bar)</li><li><b class="v3">m</b> product mass (green bar)</li><li><b class="v2">c</b> 3.00×10⁸ m s⁻¹</li></ul>',
        trap: '<b>Trap:</b> Convert u → kg <i>before</i> using E = mc² (or use 931.5 MeV per u, then convert MeV → J). Also: mass is not "destroyed and turned into energy" in a loose sense — total mass-energy is conserved; the rest mass decreases and the energy appears as KE and photons.',
        check: {
          q: 'In the Sun the net effect of the proton–proton chain is 4 ¹H → ⁴He (+ released energy). Mass of ¹H = 1.007825 u, mass of ⁴He = 4.002603 u, 1 u = 1.661×10⁻²⁷ kg.<br>(a) Calculate the energy released per helium nucleus formed. (2 marks)<br>(b) The Sun’s luminosity is 3.85×10²⁶ W. Calculate the rate at which the Sun loses mass. (2 marks)',
          marks: 4,
          steps: ['Δm = 4(1.007825) − 4.002603 = 4.031300 − 4.002603 = 0.028697 u', 'Δm = 0.028697 × 1.661×10⁻²⁷ = 4.767×10⁻²⁹ kg; E = Δmc² = 4.767×10⁻²⁹ × (3.00×10⁸)² = <b>4.29×10⁻¹² J</b>', 'Each second 3.85×10²⁶ J is radiated, so Δm/Δt = P/c²', '= 3.85×10²⁶ / 9.00×10¹⁶ = <b>4.28×10⁹ kg s⁻¹</b>'],
          criteria: [['Correct mass defect in kg', 1], ['Correct energy per reaction', 1], ['Relates power to mass loss rate (P = Δm c²/Δt)', 1], ['Correct mass loss rate with unit', 1]]
        } },

      { id: 'p8a-t1-4', title: 'Emission, absorption & black body spectra',
        syllabus: 'account for the production of emission and absorption spectra and compare these with a continuous black body spectrum',
        intuition: '<p>A hot dense object (a star’s surface) emits a continuous black body spectrum whose peak shifts to shorter wavelengths as it gets hotter. A hot, low-density gas only emits photons at the energies matching jumps between its electron levels — bright lines. If cooler gas sits in front of a continuous source it absorbs exactly those same wavelengths — dark lines.</p>',
        visual: { init: function(root, H){
          var C = H.colors, cv = H.canvas(root, 720, 380), c = H.controls(root);
          var tm = H.toggle(c,{label:'Spectrum', options:[{value:'cont',label:'Continuous (black body)'},{value:'emis',label:'Emission (hot thin gas)'},{value:'abs',label:'Absorption (cool gas in front)'}], value:'abs', onChange:draw});
          var tgas = H.toggle(c,{label:'Gas', options:['H','He','Na'], value:'H', onChange:draw});
          var sT = H.slider(c,{label:'Source temperature <span class="v1">T</span>', min:2500, max:20000, step:50, value:5800, unit:'K', color:C.c1, onInput:draw});
          var ro = H.readout(root);
          function draw(){
            cv.clear(); var ctx = cv.ctx, T = sT.value, mode = tm.value, lines = {H:HLINES, He:HELINES, Na:NALINES}[tgas.value];
            var lmax = WB/T*1e9, pk = planck(lmax, T);
            var cont = function(nm){ return 0.25+0.75*planck(nm,T)/Math.max(pk, planck(380,T), planck(720,T)); };
            ct(ctx, {cont:'Continuous spectrum: all wavelengths', emis:'Emission spectrum of '+tgas.value+': bright lines on dark', abs:'Absorption spectrum: '+tgas.value+' dark lines on continuum'}[mode], 360, 20, C.fg, 'bold 13px system-ui', 'center');
            strip(ctx, 60, 30, 640, 42, 380, 720, mode, lines, mode==='emis'?null:cont);
            var ax = H.axes({ctx:ctx, w:720, h:380}, {x0:0, x1:2000, y0:0, y1:1.1, pad:{l:60,t:110,b:40,r:20}, xlabel:'wavelength λ (nm)', ylabel:'relative intensity', xticks:10, yticks:2});
            var ref = planck(WB/20000*1e9, 20000);
            ctx.save(); for (var nm=380; nm<720; nm+=4){ ctx.fillStyle = wlCss(nm,0.18); ctx.fillRect(ax.X(nm), 110, ax.X(nm+4)-ax.X(nm), 230); } ctx.restore();
            ax.plot(function(l){ return l<20?0:planck(l,T)/pk; }, C.c1, 2.5, 20, 2000);
            ctx.save(); ctx.setLineDash([5,4]); ctx.strokeStyle = C.c2; ctx.beginPath(); ctx.moveTo(ax.X(lmax), ax.Y(0)); ctx.lineTo(ax.X(lmax), ax.Y(1)); ctx.stroke(); ctx.restore();
            ct(ctx, 'λmax = '+lmax.toFixed(0)+' nm', Math.min(ax.X(lmax)+6, 600), ax.Y(1)+16, C.c2, 'bold 12px system-ui');
            ct(ctx, 'curve normalised to its peak (total power ∝ T⁴)', 700, 128, C.muted, '10px system-ui', 'right');
            ro.innerHTML = 'Wien: λ<sub>max</sub> = b/T = 2.898×10⁻³ / '+T+' = <b>'+lmax.toFixed(0)+' nm</b>  ('+(lmax<380?'UV peak → star looks blue-white':lmax>700?'IR peak → star looks red':'visible peak')+')\nLines ('+tgas.value+'): '+lines.map(function(l){ return l[0]+' nm'; }).join(', ')+' — same λ in emission and absorption (same electron transitions).';
          }
          draw();
        } },
        formula: '<div class="eq"><span class="e"><span class="v2">λ</span><sub>max</sub> = <span class="frac"><span>b</span><span><span class="v1">T</span></span></span></span><span class="e"><span class="v5">E</span> = <span class="v6">h</span><span class="v3">f</span> = <span class="frac"><span><span class="v6">h</span>c</span><span><span class="v4">λ</span></span></span></span></div><ul class="vars"><li><b class="v2">λ<sub>max</sub></b> peak wavelength (orange marker)</li><li><b>b</b> 2.898×10⁻³ m K</li><li><b class="v1">T</b> surface temperature (K) — blue curve</li><li><b class="v5">E</b> photon energy = gap between levels</li><li><b class="v4">λ</b> line wavelength</li></ul><table class="crit"><tr><th>Spectrum</th><th>Source</th></tr><tr><td>Continuous (black body)</td><td>hot, dense solid/liquid/gas</td></tr><tr><td>Emission lines</td><td>hot, low-density gas</td></tr><tr><td>Absorption lines</td><td>continuous source seen through cooler gas</td></tr></table>',
        trap: '<b>Trap:</b> In absorption, the gas <i>does</i> re-emit the absorbed photons — but in all directions, so fewer reach the observer along the line of sight and the line appears dark (not black). Emission and absorption lines of an element occur at the <i>same</i> wavelengths.',
        check: {
          q: 'The continuous spectrum of star X peaks at 290 nm and shows dark lines at 656 nm, 486 nm and 434 nm.<br>(a) Calculate the surface temperature of star X. (1 mark)<br>(b) Account for the production of the dark lines and identify the element responsible. (3 marks)',
          marks: 4,
          steps: ['T = b/λ<sub>max</sub> = 2.898×10⁻³ / 2.90×10⁻⁷ = <b>1.0×10⁴ K</b>', 'The hot dense photosphere emits a continuous black body spectrum.', 'Cooler, lower-density gas in the star’s outer atmosphere absorbs photons whose energy E = hc/λ exactly equals the energy difference between its electron energy levels; the excited atoms re-emit in random directions, so less intensity reaches us at those λ → dark lines.', '656, 486 and 434 nm are the Balmer lines (transitions to/from n = 2), so the element is <b>hydrogen</b>.'],
          criteria: [['Correct temperature', 1], ['Continuous spectrum from hot dense photosphere', 1], ['Absorption by cooler gas at energies matching level differences, re-emitted in all directions', 1], ['Identifies hydrogen (Balmer series)', 1]]
        } },

      { id: 'p8a-t1-5', title: 'Stellar spectra: classifying stars',
        syllabus: 'investigate the key features of stellar spectra and describe how these are used to classify stars',
        intuition: '<p>A star’s spectrum is a fingerprint. The peak of the continuum gives its surface temperature; which absorption lines are strong also depends mainly on temperature (hot stars ionise He, medium stars show strong H, cool stars show metals and even molecules). That gives the spectral classes O B A F G K M. Line width reveals atmospheric density (giants have narrow lines), and Doppler shifts give motion and rotation.</p>',
        visual: { init: function(root, H){
          var C = H.colors, cv = H.canvas(root, 720, 340), c = H.controls(root);
          var K = ['O','B','A','F','G','K','M'], TT = [40000,20000,8500,6700,5600,4400,3100];
          var STR = { H:[0.3,0.6,1,0.7,0.4,0.2,0.1], He2:[0.8,0.1,0,0,0,0,0], He1:[0.4,0.8,0.1,0,0,0,0], Ca:[0,0.05,0.3,0.7,1,1,0.8], Na:[0,0,0,0.2,0.5,0.7,0.8], Fe:[0,0,0.1,0.4,0.7,0.8,0.6], TiO:[0,0,0,0,0,0.15,1] };
          var tk = H.toggle(c,{label:'Spectral class', options:K, value:'G', onChange:draw});
          var tl = H.toggle(c,{label:'Luminosity class', options:[{value:'V',label:'Dwarf (V)'},{value:'III',label:'Giant (III)'}], value:'V', onChange:draw});
          var ro = H.readout(root);
          function draw(){
            cv.clear(); var ctx = cv.ctx, i = K.indexOf(tk.value), T = TT[i], w = tl.value==='V'?1.3:0.5, L = [];
            HLINES.forEach(function(l){ L.push([l[0], 0.9*STR.H[i], w*1.4]); });
            [468.6,541.1].forEach(function(l){ L.push([l, 0.7*STR.He2[i], w]); });
            [447.1,492.2,587.6].forEach(function(l){ L.push([l, 0.7*STR.He1[i], w]); });
            [393.4,396.8].forEach(function(l){ L.push([l, 0.95*STR.Ca[i], w*1.4]); });
            L.push([589.3, 0.8*STR.Na[i], w*1.2]);
            [430.8,438.4,527.0,532.8,516.7].forEach(function(l){ L.push([l, 0.6*STR.Fe[i], w]); });
            [476,496,517,545,585,616,665,705].forEach(function(l){ L.push([l, 0.8*STR.TiO[i], 6]); });
            var lmax = WB/T*1e9, pk = Math.max(planck(Math.max(380,Math.min(720,lmax)),T), 1e-30);
            /* star disc */
            var grd = ctx.createRadialGradient(90,110,5,90,110,70); grd.addColorStop(0, '#fff'); grd.addColorStop(0.35, starCol(T)); grd.addColorStop(1, 'rgba(0,0,0,0)');
            ctx.fillStyle = grd; ctx.beginPath(); ctx.arc(90,110,70,0,7); ctx.fill();
            ct(ctx, tk.value+'-type', 90, 200, C.fg, 'bold 15px system-ui', 'center'); ct(ctx, '≈ '+T+' K', 90, 218, C.c1, '12px system-ui', 'center');
            strip(ctx, 190, 40, 510, 60, 380, 720, 'abs', L, function(nm){ return 0.3+0.7*planck(nm,T)/Math.max(planck(380,T),planck(720,T),pk); });
            ct(ctx, 'Absorption spectrum (380–720 nm)', 190, 30, C.fg2, '12px system-ui');
            /* line-strength bars */
            var names = [['H Balmer','H',C.c1],['He II','He2',C.c6],['He I','He1',C.c4],['Ca II','Ca',C.c2],['Metals (Fe)','Fe',C.c5],['TiO bands','TiO',C.c3]];
            names.forEach(function(n, j){ var x0 = 190 + j*86, hh = 90*STR[n[1]][i]; ctx.fillStyle = n[2]; ctx.fillRect(x0+20, 300-hh, 40, hh); ct(ctx, n[0], x0+40, 318, n[2], '11px system-ui', 'center'); });
            ct(ctx, 'relative line strength', 190, 200, C.muted, '11px system-ui');
            ctx.strokeStyle = C.line2; ctx.beginPath(); ctx.moveTo(190,300); ctx.lineTo(705,300); ctx.stroke();
            ro.innerHTML = 'Class <b>'+tk.value+'</b>: T ≈ '+T+' K, colour '+['blue','blue-white','white','yellow-white','yellow','orange','red'][i]+', λ<sub>max</sub> = b/T ≈ '+lmax.toFixed(0)+' nm\nLines '+(tl.value==='V'?'broad: dense atmosphere (pressure broadening) → main-sequence dwarf':'narrow: low-density extended atmosphere → giant (same T, higher luminosity)')+'\nAlso from spectra: composition, radial velocity (Doppler shift), rotation (line broadening).';
          }
          draw();
        } },
        formula: '<div class="eq"><span class="e"><span class="v2">λ</span><sub>max</sub> = <span class="frac"><span>b</span><span><span class="v1">T</span></span></span></span><span class="e">O B A F G K M &nbsp;(hot <span class="v1">→</span> cool)</span></div><ul class="vars"><li><b class="v1">T</b> surface temperature (sets class)</li><li><b class="v2">λ<sub>max</sub></b> peak of continuum</li><li><b class="v6">He II</b> only in hottest (O) stars</li><li><b class="v1">H Balmer</b> strongest in A stars</li><li><b class="v2">Ca II</b>, <b class="v5">metals</b> in G/K</li><li><b class="v3">TiO</b> molecular bands in M stars</li></ul>',
        trap: '<b>Trap:</b> Line strength depends mainly on <i>temperature</i>, not composition — most stars are ~74% H, but cool M stars show weak H lines because few electrons are in n = 2, and O stars show weak H lines because hydrogen is ionised. Spectral class = temperature class.',
        check: {
          q: 'Star P has a continuous spectrum peaking at 805 nm with strong TiO molecular bands and very narrow absorption lines. Star Q shows strong ionised helium (He II) lines and its spectrum peaks at 72 nm.<br>Determine the surface temperature and spectral class of each star, and explain what the narrow lines indicate about star P. (4 marks)',
          marks: 4,
          steps: ['T<sub>P</sub> = b/λ<sub>max</sub> = 2.898×10⁻³ / 8.05×10⁻⁷ = <b>3.6×10³ K</b> → class <b>M</b> (red); TiO molecules only survive in cool atmospheres, consistent with M.', 'T<sub>Q</sub> = 2.898×10⁻³ / 7.2×10⁻⁸ = <b>4.0×10⁴ K</b> → class <b>O</b> (blue); He II lines require very high T to ionise helium.', 'Narrow lines mean low pressure/density in the atmosphere (little pressure broadening).', 'So P is a <b>red giant</b> (luminosity class III), not a red dwarf.'],
          criteria: [['Correct temperature for P and class M with justification', 1], ['Correct temperature for Q and class O with justification', 1], ['Narrow lines → low-density atmosphere', 1], ['Concludes P is a giant', 1]]
        } },

      { id: 'p8a-t1-6', title: 'The Hertzsprung–Russell diagram',
        syllabus: 'investigate the Hertzsprung-Russell diagram and how it can be used to determine a star’s characteristics and evolutionary stage, surface temperature, colour and luminosity',
        intuition: '<p>The HR diagram plots luminosity (up) against surface temperature (decreasing to the right). Where a star sits tells you its colour, its stage of life and even its size: stars on the main sequence fuse H in their cores; stars above and to the right are cool but very bright, so they must be huge (giants); stars bottom-left are hot but dim, so they are tiny (white dwarfs).</p>',
        visual: { init: function(root, H){
          var C = H.colors, cv = H.canvas(root, 720, 420), c = H.controls(root);
          var sT = H.slider(c,{label:'Surface temperature <span class="v1">T</span>', min:3.4, max:4.6, step:0.005, value:3.762, color:C.c1, fmt:function(v){ return Math.round(Math.pow(10,v))+' K'; }, onInput:draw});
          var sL = H.slider(c,{label:'Luminosity <span class="v2">L</span>', min:-4, max:6, step:0.05, value:0, color:C.c2, fmt:function(v){ return H.fmt(Math.pow(10,v),2)+' L☉'; }, onInput:draw});
          var tt = H.toggle(c,{label:'Show', options:[{value:0,label:'Stars only'},{value:1,label:'1 M☉ evolution track'}], value:1, onChange:draw});
          var ro = H.readout(root);
          var seed = 3; function rnd(){ seed = (seed*16807)%2147483647; return seed/2147483647; }
          function ms(x){ return x>3.762 ? 6.5*(x-3.762) : 9*(x-3.762); }
          var stars = []; var i;
          for (i=0;i<150;i++){ var x = 3.45+rnd()*1.1; stars.push([x, ms(x)+(rnd()-0.5)*0.6]); }
          for (i=0;i<35;i++){ var x2 = 3.55+rnd()*0.2; stars.push([x2, 1.5+rnd()*2]); }
          for (i=0;i<12;i++){ stars.push([3.5+rnd()*0.7, 4.2+rnd()*1.5]); }
          for (i=0;i<20;i++){ var x3 = 3.8+rnd()*0.6; stars.push([x3, -3.6+(x3-3.8)*3+rnd()*0.5]); }
          var track = [[3.762,0],[3.78,0.25],[3.70,0.4],[3.66,1.2],[3.60,2.5],[3.56,3.3],[3.68,1.7],[3.70,1.7],[3.62,2.6],[3.53,3.5],[4.0,3.6],[4.8,3.2],[4.9,1.0],[4.6,-1.0],[4.2,-2.6],[4.0,-3.4]];
          function draw(){
            cv.clear(); var ctx = cv.ctx;
            var ax = H.axes({ctx:ctx, w:720, h:420}, {x0:4.6, x1:3.4, y0:-4, y1:6, pad:{l:60,t:16,b:44,r:20}, xlabel:'surface temperature (K)  ← hotter', ylabel:'luminosity (L☉)', xticks:6, yticks:10, xfmt:function(v){ var T = Math.pow(10,v), e = Math.pow(10, Math.floor(Math.log10(T))-1); return String(Math.round(T/e)*e); }, yfmt:function(v){ return '10'+H.sup(Math.round(v)); }});
            stars.forEach(function(s){ ctx.fillStyle = starCol(Math.pow(10,s[0])); ctx.globalAlpha = 0.7; ctx.beginPath(); ctx.arc(ax.X(s[0]), ax.Y(s[1]), 2.6, 0, 7); ctx.fill(); }); ctx.globalAlpha = 1;
            ct(ctx, 'Main sequence', ax.X(4.25), ax.Y(3.2), C.fg2, 'italic 12px system-ui'); ct(ctx, 'Red giants', ax.X(3.62), ax.Y(3.9)+30, C.fg2, 'italic 12px system-ui'); ct(ctx, 'Supergiants', ax.X(4.0), ax.Y(5.7), C.fg2, 'italic 12px system-ui'); ct(ctx, 'White dwarfs', ax.X(4.35), ax.Y(-3.4), C.fg2, 'italic 12px system-ui');
            if (tt.value){ ctx.save(); ctx.strokeStyle = C.c6; ctx.lineWidth = 2; ctx.setLineDash([6,4]); ctx.beginPath(); track.forEach(function(p, k){ var px = ax.X(Math.min(p[0],4.6)), py = ax.Y(p[1]); if (k) ctx.lineTo(px,py); else ctx.moveTo(px,py); }); ctx.stroke(); ctx.restore(); ct(ctx, 'Sun: MS → red giant → horizontal branch → AGB → planetary nebula → white dwarf', 70, 34, C.c6, '11px system-ui'); }
            var x = sT.value, y = sL.value, T = Math.pow(10,x), L = Math.pow(10,y), Rr = Math.sqrt(L)/Math.pow(T/5772,2);
            var dl = y - ms(x), reg = Math.abs(dl)<0.7 ? 'Main sequence: core H fusion (pp chain / CNO)' : (dl>0.7 ? (y>4 ? 'Supergiant: massive post-MS star fusing heavier elements' : 'Red giant / giant branch: post-MS, H-shell (later He-core) fusion') : (y<-1 ? 'White dwarf: no fusion, hot remnant core cooling' : 'Below MS (subdwarf)'));
            var rad = Math.max(4, Math.min(30, 6+3*Math.log10(Rr+0.01)));
            ctx.fillStyle = starCol(T); ctx.beginPath(); ctx.arc(ax.X(x), ax.Y(y), rad, 0, 7); ctx.fill(); ctx.strokeStyle = C.c2; ctx.lineWidth = 2; ctx.stroke();
            ro.innerHTML = 'T = <b>'+Math.round(T)+' K</b> (class '+specClass(T)+', colour <span style="color:'+starCol(T)+'">■</span>)   L = <b>'+H.fmt(L,2)+' L☉</b>\nRegion: <b>'+reg+'</b>\nRadius (from L ∝ R²T⁴): R ≈ <b>'+H.fmt(Rr,2)+' R☉</b>';
          }
          draw();
        } },
        formula: '<div class="eq"><span class="e"><span class="v2">L</span> ∝ <span class="v3">R</span><sup>2</sup><span class="v1">T</span><sup>4</sup></span><span class="e"><span class="v4">λ</span><sub>max</sub> = <span class="frac"><span>b</span><span><span class="v1">T</span></span></span></span></div><ul class="vars"><li><b class="v2">L</b> luminosity (vertical, log scale)</li><li><b class="v1">T</b> surface temperature (horizontal, <i>decreasing</i> to the right)</li><li><b class="v3">R</b> radius: same T but higher L ⇒ larger star</li><li><b class="v4">λ<sub>max</sub></b> sets colour</li></ul><table class="crit"><tr><th>Region</th><th>Stage / fusion</th></tr><tr><td>Main sequence</td><td>core H → He (pp, CNO); mass sets position</td></tr><tr><td>Red giants / supergiants</td><td>post-MS: H shell, He core (triple-α) and heavier</td></tr><tr><td>White dwarfs</td><td>no fusion; remnant core</td></tr></table>',
        trap: '<b>Trap:</b> The temperature axis runs <i>backwards</i> (hot on the left) and both axes are logarithmic. Stars do not "move along" the main sequence as they age — their position on it is set by mass; evolution moves them off it.',
        check: {
          q: 'A star has a surface temperature of 4000 K and a luminosity of 100 L☉. Using the HR diagram, determine the star’s colour and spectral class, identify its evolutionary stage with a justification, and compare its radius with the Sun’s (T☉ ≈ 5800 K). (4 marks)',
          marks: 4,
          steps: ['4000 K → orange-red, class <b>K</b>.', 'A main-sequence star at 4000 K would have L ≈ 0.1 L☉; this star is ~10³ times brighter, so it lies above the MS in the <b>red giant</b> region.', 'It is a <b>post-main-sequence</b> star: core H exhausted, fusing H in a shell around a contracting He core, outer layers expanded and cooled.', 'It is cooler than the Sun yet 100× more luminous, so its surface area must be much larger: R/R☉ = √100 × (5800/4000)² ≈ 21, i.e. about 20× the Sun’s radius.'],
          criteria: [['Correct colour and spectral class', 1], ['Identifies red giant region using its position relative to the MS', 1], ['Describes post-main-sequence stage (shell fusion / expanded envelope)', 1], ['Correctly reasons radius is much larger than the Sun’s', 1]]
        } },

      { id: 'p8a-t1-7', title: 'Nucleosynthesis: pp chain, CNO cycle & beyond',
        syllabus: 'investigate the types of nucleosynthesis reactions involved in Main Sequence and Post-Main Sequence stars, including the proton–proton chain and the CNO cycle',
        intuition: '<p>Main-sequence stars turn hydrogen into helium. Low-mass stars like the Sun do it mostly by the proton–proton chain; hotter cores of stars above ~1.3 M☉ use carbon, nitrogen and oxygen as catalysts (CNO cycle), which is extremely temperature-sensitive. After core H runs out, post-main-sequence stars contract and heat up enough to fuse He into C (triple-alpha), then heavier elements up to iron.</p>',
        visual: { init: function(root, H){
          var C = H.colors, s = S(root, 720, 380), g = H.svgEl(s,'g'), c = H.controls(root);
          var RX = { pp:{t:'Proton–proton chain (main sequence, M ≲ 1.3 M☉)', s:['¹H + ¹H → ²H + e⁺ + ν<tspan font-size="9">e</tspan>','²H + ¹H → ³He + γ','³He + ³He → ⁴He + 2 ¹H'], n:'Net: 4 ¹H → ⁴He + 2e⁺ + 2ν + γ  (26.7 MeV)'},
                     cno:{t:'CNO cycle (main sequence, M ≳ 1.3 M☉; C is a catalyst)', s:['¹²C + ¹H → ¹³N + γ','¹³N → ¹³C + e⁺ + ν','¹³C + ¹H → ¹⁴N + γ','¹⁴N + ¹H → ¹⁵O + γ','¹⁵O → ¹⁵N + e⁺ + ν','¹⁵N + ¹H → ¹²C + ⁴He'], n:'Net: 4 ¹H → ⁴He + 2e⁺ + 2ν + γ  (¹²C returned)'},
                     ta:{t:'Triple-alpha (post-main sequence, core T ≈ 10⁸ K)', s:['⁴He + ⁴He ⇌ ⁸Be','⁸Be + ⁴He → ¹²C + γ','¹²C + ⁴He → ¹⁶O + γ'], n:'Then C, O, Ne, Si burning in massive stars … up to ⁵⁶Fe'} };
          var tr = H.toggle(c,{label:'Process', options:[{value:'pp',label:'pp chain'},{value:'cno',label:'CNO cycle'},{value:'ta',label:'Triple-α'}], value:'pp', onChange:function(){ k = 0; }});
          var sT = H.slider(c,{label:'Core temperature <span class="v1">T</span>', min:5, max:40, step:0.5, value:15, unit:'MK', color:C.c1});
          var ro = H.readout(root); var k = 0, acc = 0, lastKey = '';
          function draw(){
            H.clear(g); var r = RX[tr.value], n = r.s.length, T = sT.value;
            tx(g, 20, 30, r.t, {s:15, w:600, c:C.fg});
            if (tr.value==='cno'){
              r.s.forEach(function(st, j){ var a = -Math.PI/2 + j*2*Math.PI/n, cx = 220+140*Math.cos(a), cy = 200+120*Math.sin(a);
                H.svgEl(g,'rect',{x:cx-95, y:cy-14, width:190, height:26, rx:6, fill:j===k?'#2a3550':'#151c28', stroke:j===k?C.c2:C.line2});
                var t = tx(g, cx, cy+4, st, {a:'middle', s:12, c:j===k?C.c2:C.fg2}); });
              tx(g, 220, 205, '↻', {a:'middle', s:40, c:C.c3});
            } else {
              r.s.forEach(function(st, j){ var y = 80+j*62;
                H.svgEl(g,'rect',{x:30, y:y-20, width:360, height:36, rx:7, fill:j===k?'#2a3550':'#151c28', stroke:j===k?C.c2:C.line2});
                tx(g, 210, y+4, st, {a:'middle', s:14, c:j===k?C.c2:C.fg2});
                if (j<n-1) H.arrow(g, 210, y+17, 210, y+40, C.muted, 1.5); });
            }
            tx(g, 20, 360, r.n, {s:13, c:C.c3, w:600});
            /* rate bars */
            var pp = Math.pow(T/17,4), cno = Math.pow(T/17,17), ta = T>=30 ? Math.pow(T/30,40)*0.02 : 0, mx = Math.max(pp,cno,1);
            tx(g, 470, 70, 'Relative energy output at '+T+' MK', {s:12, c:C.fg2});
            [['pp chain ∝ T⁴',pp,C.c1],['CNO ∝ T¹⁷',cno,C.c4]].forEach(function(b, j){ var y = 95+j*60, w = 210*Math.log10(1+9*b[1]/mx); H.svgEl(g,'rect',{x:470, y:y, width:Math.max(2,w), height:26, rx:4, fill:b[2]}); tx(g, 470, y+44, b[0], {s:11.5, c:b[2]}); });
            tx(g, 470, 240, T<17?'pp chain dominates (Sun ≈ 15 MK)':'CNO dominates (hotter, more massive stars)', {s:12.5, c:C.c5, w:600});
            tx(g, 470, 268, 'Triple-α needs ≈ 100 MK:', {s:11.5, c:C.muted});
            tx(g, 470, 286, 'higher Coulomb barrier (Z = 2 nuclei)', {s:11.5, c:C.muted});
            ro.innerHTML = 'Step '+(k+1)+' of '+n+'.  Both pp and CNO turn 4 protons into one ⁴He; mass defect → energy (E = Δmc²).\nCNO rate rises ~T¹⁷ so it wins above ≈17 MK; ¹²C, ¹⁴N, ¹⁵O are recycled (catalysts).';
          }
          H.loop(root, function(t, dt){ acc += dt; var key = tr.value+sT.value; if (acc > 1.1){ acc = 0; k = (k+1)%RX[tr.value].s.length; key += 'x'; } if (key !== lastKey){ lastKey = key; draw(); } });
          draw();
        } },
        formula: '<div class="eq"><span class="e">4 <span class="v1">¹H</span> → <span class="v3">⁴He</span> + 2<span class="v4">e⁺</span> + 2<span class="v6">ν</span><sub>e</sub> + <span class="v5">γ</span></span><span class="e">3 <span class="v3">⁴He</span> → <span class="v2">¹²C</span> + <span class="v5">γ</span></span></div><ul class="vars"><li><b class="v1">¹H</b> protons consumed</li><li><b class="v3">⁴He</b> product (MS) / fuel (post-MS)</li><li><b class="v4">e⁺</b> positrons (annihilate → more γ)</li><li><b class="v6">ν</b> neutrinos escape the star</li><li><b class="v5">γ</b> energy from mass defect</li><li><b class="v2">¹²C</b> catalyst in CNO; product of triple-α</li></ul>',
        trap: '<b>Trap:</b> In the CNO cycle carbon is a <i>catalyst</i>, not a fuel — the net reaction is the same as the pp chain. And post-MS fusion stops at iron: fusing beyond ⁵⁶Fe absorbs energy (heavier elements come from neutron capture in supernovae/neutron-star mergers).',
        check: {
          q: '(a) Compare the proton–proton chain and the CNO cycle, referring to the type of star in which each dominates. (2 marks)<br>(b) In red giants, the triple-alpha process converts three ⁴He nuclei (4.002603 u each) into one ¹²C nucleus (12.000000 u). Calculate the energy released. (1 u = 1.661×10⁻²⁷ kg) (2 marks)',
          marks: 4,
          steps: ['Both convert four protons into one helium-4 nucleus with release of positrons, neutrinos and energy (same net reaction).', 'pp chain dominates in lower-mass main-sequence stars (core T < ~17 MK, e.g. the Sun); CNO uses C, N, O as catalysts and dominates in more massive, hotter-core main-sequence stars because its rate rises far more steeply with T.', 'Δm = 3(4.002603) − 12.000000 = 0.007809 u = 0.007809 × 1.661×10⁻²⁷ = 1.297×10⁻²⁹ kg', 'E = Δmc² = 1.297×10⁻²⁹ × (3.00×10⁸)² = <b>1.17×10⁻¹² J</b>'],
          criteria: [['States same net reaction (4 H → He) / similarity', 1], ['Distinguishes star mass / core temperature where each dominates and catalyst role of C', 1], ['Correct mass defect in kg', 1], ['Correct energy with unit', 1]]
        } }
      ] },

    /* =================== TOPIC 2 =================== */
    { id: 'p8a-t2', title: 'Structure of the Atom',
      iq: 'Inquiry question: How is it known that atoms are made up of protons, neutrons and electrons?',
      points: [
      { id: 'p8a-t2-1', title: 'Cathode rays: waves or particles?',
        syllabus: 'investigate, assess and model the experimental evidence supporting the existence and properties of the electron, including early experiments examining the nature of cathode rays',
        intuition: '<p>In an evacuated tube with a high voltage, "rays" stream from the cathode and make the glass glow. They cast sharp shadows (travel in straight lines), spin a paddle wheel (carry momentum), and bend toward a positive plate and in magnetic fields (negatively charged). Together these showed cathode rays are streams of negative particles — electrons — not electromagnetic waves.</p>',
        visual: { init: function(root, H){
          var C = H.colors, s = S(root, 720, 320), g = H.svgEl(s,'g'), c = H.controls(root);
          var tf = H.toggle(c,{label:'Field', options:[{value:'none',label:'None'},{value:'E',label:'Electric (plates)'},{value:'B',label:'Magnetic (into page)'}], value:'E'});
          var to = H.toggle(c,{label:'Object in tube', options:[{value:'none',label:'None'},{value:'cross',label:'Maltese cross'},{value:'wheel',label:'Paddle wheel'}], value:'none'});
          var ro = H.readout(root); var ang = 0;
          var parts = []; for (var i=0;i<26;i++) parts.push({x:Math.random(), y:(Math.random()-0.5)*16});
          function yOf(x, f, y0){ /* x 0..1 along tube from 110 to 640 */ var px = 110 + x*530;
            if (f==='E'){ if (px<300) return y0; if (px<440) return y0 - 0.0022*Math.pow(px-300,2); return y0 - 0.0022*140*140 - 0.0022*2*140*(px-440); }
            if (f==='B'){ if (px<300) return y0; var R = 260, dx = Math.min(px-300, 200), yy = R - Math.sqrt(R*R-dx*dx); if (px<=500) return y0 + yy; var slope = dx/Math.sqrt(R*R-dx*dx); return y0 + yy + slope*(px-500); }
            return y0; }
          function draw(){
            H.clear(g); var f = tf.value, ob = to.value;
            H.svgEl(g,'path',{d:'M60,110 Q60,80 110,80 L560,80 Q640,60 670,60 L670,260 Q640,260 560,240 L110,240 Q60,240 60,210 Z', fill:'#141c2a', stroke:C.line2, 'stroke-width':2});
            H.svgEl(g,'rect',{x:80, y:140, width:10, height:40, fill:C.c4}); tx(g, 85, 130, 'cathode (−)', {a:'middle', s:11, c:C.c4});
            H.svgEl(g,'rect',{x:150, y:120, width:8, height:30, fill:C.c1}); H.svgEl(g,'rect',{x:150, y:170, width:8, height:30, fill:C.c1}); tx(g, 154, 112, 'anode (+)', {a:'middle', s:11, c:C.c1});
            H.svgEl(g,'rect',{x:662, y:62, width:8, height:196, fill:'#3c5a3c'}); tx(g, 680, 50, 'fluorescent screen', {a:'end', s:11, c:C.c3});
            if (f==='E'){ H.svgEl(g,'rect',{x:300, y:96, width:140, height:7, fill:C.c2}); H.svgEl(g,'rect',{x:300, y:217, width:140, height:7, fill:C.c2}); tx(g, 370, 92, '+ + + + +', {a:'middle', s:13, c:C.c2}); tx(g, 370, 238, '− − − − −', {a:'middle', s:13, c:C.c2}); H.arrow(g, 455, 200, 455, 120, C.c2, 2, {label:'F on e⁻'}); }
            if (f==='B'){ for (var bx=310; bx<500; bx+=36) for (var by=100; by<230; by+=36){ tx(g, bx, by, '×', {a:'middle', s:15, c:C.c6}); } tx(g, 400, 248, 'B into page', {a:'middle', s:11, c:C.c6}); }
            if (ob==='cross'){ H.svgEl(g,'path',{d:'M545,140 L555,140 L555,150 L565,150 L565,170 L555,170 L555,180 L545,180 L545,170 L535,170 L535,150 L545,150 Z', fill:C.c5}); }
            if (ob==='wheel'){ var cx = 530, cy = (f==='none'?160:yOf((530-110)/530, f, 160)); var gw = H.svgEl(g,'g',{transform:'rotate('+ang+' '+cx+' '+cy+')'}); for (var k=0;k<6;k++){ var a = k*Math.PI/3; ln(gw, cx, cy, cx+22*Math.cos(a), cy+22*Math.sin(a), C.c5, 4); } H.svgEl(g,'circle',{cx:cx, cy:cy, r:4, fill:C.c5}); }
            parts.forEach(function(p){ var px = 110+p.x*530, py = yOf(p.x, f, 160+p.y);
              if (ob==='cross' && px>560 && Math.abs(py-160)<16) return; if (ob==='wheel' && px>520) return;
              H.svgEl(g,'circle',{cx:px, cy:py, r:2.6, fill:C.c4}); });
            var hy = yOf(1, f, 160);
            if (ob!=='wheel'){ H.svgEl(g,'ellipse',{cx:664, cy:H.clamp(hy,75,245), rx:5, ry:22, fill:C.c3, opacity:0.75}); if (ob==='cross') H.svgEl(g,'rect',{x:660, y:H.clamp(hy,75,245)-10, width:8, height:20, fill:'#0b0f16'}); }
            ro.innerHTML = {none:'No field: rays travel straight, causing fluorescence where they strike the glass/screen.', E:'Deflected toward the + plate ⇒ cathode rays carry <b>negative charge</b> (Thomson 1897; Hertz failed earlier because his tube’s poor vacuum let ionised gas screen the field).', B:'Deflected by a magnetic field like a moving negative charge (F = qvB, right-hand rule reversed for −q) ⇒ charged particles, not EM waves (EM waves are not deflected).'}[f] + '\n' + {none:'', cross:'Sharp shadow of the cross ⇒ rays travel in <b>straight lines</b> from the cathode (consistent with both waves and particles).', wheel:'Paddle wheel turns ⇒ rays carry <b>momentum</b> ⇒ particles with mass (though heating effects were later argued to contribute).'}[ob];
          }
          H.loop(root, function(t, dt){ parts.forEach(function(p){ p.x += dt*0.45; if (p.x>1) { p.x -= 1; p.y = (Math.random()-0.5)*16; } }); ang += dt*(to.value==='wheel'?140:0); draw(); });
          draw();
        } },
        formula: '<div class="eq"><span class="e"><span class="v2">F</span> = q<span class="v2">E</span></span><span class="e"><span class="v6">F</span> = q<span class="v4">v</span><sub>⊥</sub><span class="v6">B</span> = q<span class="v4">v</span><span class="v6">B</span> sin θ</span></div><ul class="vars"><li><b class="v2">E</b> field between plates (orange); force toward + plate for e⁻</li><li><b class="v6">B</b> magnetic field (purple ×)</li><li><b class="v4">v</b> speed of the cathode ray particles</li></ul><table class="crit"><tr><th>Observation</th><th>Conclusion</th></tr><tr><td>Shadow of Maltese cross</td><td>travel in straight lines from cathode</td></tr><tr><td>Paddle wheel turns</td><td>carry momentum ⇒ particles</td></tr><tr><td>Deflected by E and B fields</td><td>negatively charged particles (not EM waves)</td></tr><tr><td>Same properties for any cathode metal / gas</td><td>a universal constituent of all atoms</td></tr></table>',
        trap: '<b>Trap:</b> "Travels in straight lines / casts shadows" does <i>not</i> distinguish waves from particles — light does that too. Only deflection by E and B fields (charge) decides it. Also: the force on electrons is <i>opposite</i> to E, and opposite to the right-hand-rule direction for positive charges.',
        check: {
          q: 'In the late 19th century there was debate about whether cathode rays were electromagnetic waves or charged particles. Assess how experimental observations of cathode rays resolved this debate. (4 marks)',
          marks: 4,
          steps: ['Wave supporters (e.g. Hertz) noted cathode rays could pass through thin metal foils and initially appeared undeflected by electric fields, like light.', 'Rays casting sharp shadows showed straight-line travel but could not distinguish the two models.', 'Thomson, with a better vacuum, showed deflection toward a positive plate and in magnetic fields, and a paddle wheel showed momentum transfer — EM waves are uncharged and are not deflected, so cathode rays are negatively charged particles.', 'Judgement: the field-deflection evidence was decisive; the rays were identical for all cathode materials, so they are a fundamental particle (the electron).'],
          criteria: [['Identifies evidence used to support the wave model', 1], ['Explains evidence that could not distinguish the models', 1], ['Explains deflection in E/B fields (and momentum) as evidence for charged particles', 1], ['Makes a clear assessment / judgement', 1]]
        } },

      { id: 'p8a-t2-2', title: 'Thomson’s charge-to-mass ratio',
        syllabus: 'investigate, assess and model Thomson’s charge-to-mass experiment',
        intuition: '<p>Thomson sent cathode rays through crossed electric and magnetic fields. When the electric force exactly cancels the magnetic force the beam goes straight, which reveals the particles’ speed v = E/B. Switching off E, the beam bends in a circle of radius r = mv/qB, so q/m can be calculated — about 1800 times larger than for a hydrogen ion, so the particle must be tiny.</p>',
        visual: { init: function(root, H){
          var C = H.colors, cv = H.canvas(root, 720, 340), c = H.controls(root);
          var sV = H.slider(c,{label:'Plate voltage <span class="v2">V</span> (d = 1.0 cm)', min:0, max:400, step:1, value:150, unit:'V', color:C.c2, onInput:draw});
          var sB = H.slider(c,{label:'Magnetic field <span class="v6">B</span>', min:0, max:3, step:0.01, value:0.5, unit:'mT', color:C.c6, onInput:draw});
          var sA = H.slider(c,{label:'Accelerating voltage', min:200, max:2000, step:10, value:1000, unit:'V', color:C.c1, onInput:draw});
          var ro = H.readout(root); var qm = QE/ME;
          function draw(){
            cv.clear(); var ctx = cv.ctx, d = 0.01, E = sV.value/d, B = sB.value*1e-3, v = Math.sqrt(2*qm*sA.value);
            var L = 0.05, x0 = 160, ppm = 4000, py = 4000, yc = 170;
            ctx.fillStyle = C.c2; ctx.fillRect(x0, yc-20-6, L*ppm, 6); ctx.fillRect(x0, yc+20, L*ppm, 6);
            ct(ctx, '+', x0-14, yc-16, C.c2, 'bold 16px system-ui'); ct(ctx, '−', x0-14, yc+30, C.c2, 'bold 16px system-ui');
            ctx.fillStyle = C.c6; for (var bx=x0+10; bx<x0+L*ppm; bx+=30) ct(ctx, '×', bx, yc+4, C.c6, '13px system-ui');
            ct(ctx, 'e⁻ gun', 40, yc+4, C.c1, '13px system-ui'); ctx.fillStyle = '#3c5a3c'; ctx.fillRect(660, 40, 8, 260); ct(ctx, 'screen', 664, 32, C.c3, '11px system-ui', 'center');
            /* integrate */
            var x = 0, y = 0, vx = v, vy = 0, dt = L/v/400, hit = false; ctx.strokeStyle = C.c4; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(90, yc);
            ctx.lineTo(x0, yc);
            var steps = 0;
            while (x0 + x*ppm < 660 && steps < 20000){ steps++;
              var inF = x < L; var ay = 0, ax2 = 0;
              if (inF){ ay = qm*(E - vx*B); ax2 = qm*(vy*B); } /* electron: F = −e(E_down + v×B); E points down (top +) gives up force */
              vx += ax2*dt; vy += ay*dt; x += vx*dt; y += vy*dt;
              var Y = yc - y*py; ctx.lineTo(x0 + x*ppm, Y);
              if (inF && Math.abs(y) > 0.005){ hit = true; break; }
              if (Y < 40 || Y > 300) break;
            }
            ctx.stroke();
            var Fe = QE*E, Fb = QE*v*B, bal = E>0 && Math.abs(Fe-Fb)/Fe < 0.03;
            H.ctxArrow(ctx, 600, yc, 600, yc - 40*Math.min(2, Fe/Math.max(Fe,Fb,1e-30))*1, C.c2, 3); ct(ctx, 'F = qE', 610, yc-30, C.c2, '12px system-ui');
            H.ctxArrow(ctx, 600, yc, 600, yc + 40*Math.min(2, Fb/Math.max(Fe,Fb,1e-30)), C.c6, 3); ct(ctx, 'F = qvB', 610, yc+36, C.c6, '12px system-ui');
            if (bal) ct(ctx, 'BALANCED: beam undeflected', 360, 30, C.c3, 'bold 14px system-ui', 'center');
            if (hit) ct(ctx, 'beam hits a plate', 360, 320, C.bad||C.c4, '12px system-ui', 'center');
            var r = B>0 ? v/(qm*B) : Infinity;
            ro.innerHTML = 'v (from accelerating V) = <b>'+H.fmt(v,3)+' m/s</b>   E = V/d = '+H.fmt(E,3)+' V/m   E/B = '+(B>0?H.fmt(E/B,3):'∞')+' m/s\nqE = '+H.fmt(Fe,3)+' N   qvB = '+H.fmt(Fb,3)+' N  '+(bal?'→ <b>v = E/B</b>':'(adjust V or B to balance)')+'\nB alone: r = mv/qB = '+(isFinite(r)?H.fmt(r,3)+' m':'—')+' ⇒ q/m = v/(Br) = <b>'+H.fmt(qm,3)+' C/kg</b>';
          }
          draw();
        } },
        formula: '<div class="eq"><span class="e">q<span class="v2">E</span> = q<span class="v1">v</span><span class="v6">B</span> ⇒ <span class="v1">v</span> = <span class="frac"><span><span class="v2">E</span></span><span><span class="v6">B</span></span></span></span><span class="e">q<span class="v1">v</span><span class="v6">B</span> = <span class="frac"><span>m<span class="v1">v</span><sup>2</sup></span><span><span class="v4">r</span></span></span> ⇒ <span class="frac"><span>q</span><span>m</span></span> = <span class="frac"><span><span class="v1">v</span></span><span><span class="v6">B</span><span class="v4">r</span></span></span> = <span class="frac"><span><span class="v2">E</span></span><span><span class="v6">B</span><sup>2</sup><span class="v4">r</span></span></span></span><span class="e"><span class="v2">E</span> = <span class="frac"><span><span class="v2">V</span></span><span>d</span></span></span></div><ul class="vars"><li><b class="v2">E, V</b> electric field / plate voltage (orange)</li><li><b class="v6">B</b> magnetic field (purple)</li><li><b class="v1">v</b> electron speed</li><li><b class="v4">r</b> radius of circular path in B only (pink beam)</li></ul>',
        trap: '<b>Trap:</b> Thomson measured <i>q/m</i>, not q or m separately. The balance condition qE = qvB gives v (independent of q and m) — you need the second step (bending radius or deflection) to get q/m. The derivation combines F = qvB with F<sub>c</sub> = mv²/r.',
        check: {
          q: 'In a Thomson-type experiment, parallel plates 5.0 mm apart have a potential difference of 200 V. A magnetic field of 2.0 mT applied perpendicular to the beam makes the beam pass undeflected. When the electric field is switched off the beam follows a circular arc of radius 5.7 cm.<br>Calculate the speed of the particles and their charge-to-mass ratio. (4 marks)',
          marks: 4,
          steps: ['E = V/d = 200 / 5.0×10⁻³ = 4.0×10⁴ V m⁻¹', 'Undeflected: qE = qvB ⇒ v = E/B = 4.0×10⁴ / 2.0×10⁻³ = <b>2.0×10⁷ m s⁻¹</b>', 'B only: qvB = mv²/r ⇒ q/m = v/(Br)', 'q/m = 2.0×10⁷ / (2.0×10⁻³ × 0.057) = <b>1.8×10¹¹ C kg⁻¹</b> (≈1.75×10¹¹)'],
          criteria: [['Calculates E = V/d', 1], ['Uses balance condition to obtain v', 1], ['Equates magnetic force to centripetal force', 1], ['Correct q/m with unit', 1]]
        } },

      { id: 'p8a-t2-3', title: 'Millikan’s oil drop experiment',
        syllabus: 'investigate, assess and model Millikan’s oil drop experiment',
        intuition: '<p>Tiny charged oil drops fall between two horizontal plates. Adjust the voltage until the upward electric force exactly balances a drop’s weight, then qE = mg gives its charge. Every charge Millikan measured was a whole-number multiple of 1.6×10⁻¹⁹ C — charge is quantised and that is the charge of one electron.</p>',
        visual: { init: function(root, H){
          var C = H.colors, cv = H.canvas(root, 720, 340), c = H.controls(root);
          var d = 0.010, g0 = 9.8, drop = {}, yy = 170;
          var sV = H.slider(c,{label:'Plate voltage <span class="v2">V</span> (top plate +)', min:0, max:2600, step:1, value:800, unit:'V', color:C.c2});
          H.button(c, 'New drop', newDrop);
          var ro = H.readout(root); var found = [];
          function newDrop(){ drop.n = 1+Math.floor(Math.random()*6); drop.m = (1.0+Math.random()*3.0)*1e-15; yy = 170; }
          newDrop();
          var mist = []; for (var i=0;i<40;i++) mist.push([60+Math.random()*600, 70+Math.random()*200, Math.random()]);
          H.loop(root, function(t, dt){
            var ctx = cv.ctx; cv.clear(); var V = sV.value, q = drop.n*QE, E = V/d, Fe = q*E, W = drop.m*g0, net = Fe - W;
            yy -= dt*60*net/W; if (yy < 78) yy = 78; if (yy > 262) yy = 262;
            ctx.fillStyle = C.c2; ctx.fillRect(40, 54, 640, 12); ctx.fillRect(40, 274, 640, 12);
            ct(ctx, '+ '+V+' V', 50, 48, C.c2, 'bold 12px system-ui'); ct(ctx, '0 V', 50, 304, C.c2, 'bold 12px system-ui'); ct(ctx, 'd = 1.0 cm', 690, 175, C.muted, '11px system-ui', 'right');
            mist.forEach(function(p){ ctx.fillStyle = 'rgba(200,210,230,0.18)'; ctx.beginPath(); ctx.arc(p[0], (p[1]+t*8*p[2])%200+70, 1.6, 0, 7); ctx.fill(); });
            ctx.fillStyle = C.c5; ctx.beginPath(); ctx.arc(360, yy, 9, 0, 7); ctx.fill(); ct(ctx, '−', 360, yy+4, '#0f141d', 'bold 12px system-ui', 'center');
            var s = 50/Math.max(W, Fe); H.ctxArrow(ctx, 380, yy, 380, yy + Math.max(3,W*s), C.c1, 3); ct(ctx, 'mg', 386, yy+Math.max(3,W*s), C.c1, 'bold 12px system-ui');
            H.ctxArrow(ctx, 340, yy, 340, yy - Math.max(Fe>0?3:0, Fe*s), C.c3, 3); ct(ctx, 'qE', 312, yy-Math.max(3,Fe*s), C.c3, 'bold 12px system-ui');
            ct(ctx, 'microscope view', 600, 90, C.muted, '11px system-ui');
            var bal = Math.abs(net)/W < 0.015;
            if (bal){ ct(ctx, 'BALANCED: drop stationary', 360, 30, C.c3, 'bold 14px system-ui', 'center'); var qq = W*d/V, key = drop.m.toFixed(20); if (!found.some(function(f){ return f[0]===key; })) found.push([key, qq/QE]); }
            ro.innerHTML = 'Drop mass m = <b>'+H.fmt(drop.m,3)+' kg</b>, weight mg = '+H.fmt(W,3)+' N, E = V/d = '+H.fmt(E,3)+' V/m\n'+(bal?'Balanced ⇒ q = mgd/V = <b>'+H.fmt(W*d/V,3)+' C = '+(W*d/V/QE).toFixed(2)+' e</b>':'Net force '+(net>0?'up':'down')+' — adjust V until the drop is stationary.')+'\nCharges found: '+(found.length?found.map(function(f){ return f[1].toFixed(2)+'e'; }).join(', '):'none yet')+'  → always whole-number multiples of e';
          });
        } },
        formula: '<div class="eq"><span class="e">q<span class="v2">E</span> = <span class="v1">m</span>g</span><span class="e"><span class="v2">E</span> = <span class="frac"><span><span class="v2">V</span></span><span><span class="v6">d</span></span></span></span><span class="e">q = <span class="frac"><span><span class="v1">m</span>g<span class="v6">d</span></span><span><span class="v2">V</span></span></span> = n e</span></div><ul class="vars"><li><b class="v1">mg</b> weight of the drop (blue arrow)</li><li><b class="v3">qE</b> electric force (green arrow)</li><li><b class="v2">V</b> plate p.d.; <b class="v2">E</b> field</li><li><b class="v6">d</b> plate separation</li><li><b>e</b> = 1.602×10⁻¹⁹ C</li></ul>',
        trap: '<b>Trap:</b> A negatively charged drop needs the <i>top</i> plate positive (E points downward, force on −q upward). Millikan found m from the drop’s terminal velocity (Stokes’ law) with the field off — the key result is that every charge is an integer multiple of e, i.e. charge is quantised.',
        check: {
          q: 'An oil drop of mass 3.27×10⁻¹⁵ kg is held stationary between horizontal plates 1.50 cm apart when the potential difference is 1000 V.<br>(a) Calculate the charge on the drop and the number of excess electrons. (3 marks)<br>(b) State the polarity of the upper plate. (1 mark)',
          marks: 4,
          steps: ['Stationary: qE = mg, with E = V/d ⇒ q = mgd/V', 'q = 3.27×10⁻¹⁵ × 9.8 × 0.0150 / 1000 = <b>4.81×10⁻¹⁹ C</b>', 'n = q/e = 4.81×10⁻¹⁹ / 1.602×10⁻¹⁹ = <b>3 electrons</b>', 'Excess electrons ⇒ negative drop; electric force must be upward so E points down ⇒ upper plate is <b>positive</b>.'],
          criteria: [['Equates electric force and weight with E = V/d', 1], ['Correct charge', 1], ['Correct number of electrons (integer)', 1], ['Upper plate positive with reason', 1]]
        } },

      { id: 'p8a-t2-4', title: 'Geiger–Marsden & Rutherford’s nuclear model',
        syllabus: 'investigate, assess and model the experimental evidence supporting the nuclear model of the atom, including the Geiger-Marsden experiment and Rutherford’s atomic model',
        intuition: '<p>Alpha particles fired at thin gold foil mostly went straight through, but about 1 in 8000 bounced back by more than 90°. In Thomson’s "plum pudding" the positive charge is spread out, so the forces are far too weak for that. Rutherford concluded nearly all the mass and all the positive charge are concentrated in a tiny nucleus, with electrons orbiting far away in mostly empty space.</p>',
        visual: { init: function(root, H){
          var C = H.colors, cv = H.canvas(root, 720, 380), c = H.controls(root);
          var tm = H.toggle(c,{label:'Atom model', options:[{value:'R',label:'Rutherford (nucleus)'},{value:'T',label:'Thomson (plum pudding)'}], value:'R', onChange:reset});
          var sE = H.slider(c,{label:'Alpha speed (∝ √KE)', min:120, max:300, step:5, value:200, color:C.c2});
          var ro = H.readout(root); var P = [], cnt = {n:0, s10:0, s90:0}, spawn = 0, cx = 400, cy = 190, Kc = 400000;
          var plum = []; for (var i=0;i<14;i++){ var a = Math.random()*6.28, r = Math.random()*120; plum.push([cx+r*Math.cos(a), cy+r*Math.sin(a)]); }
          function reset(){ P = []; cnt = {n:0, s10:0, s90:0}; }
          H.loop(root, function(t, dt){
            var ctx = cv.ctx; cv.clear(); var v0 = sE.value, R = tm.value==='R';
            spawn += dt; if (spawn > 0.12){ spawn = 0; P.push({x:20, y:cy+(Math.random()-0.5)*300, vx:v0, vy:0, tr:[], done:false}); }
            if (R){ ctx.strokeStyle = '#2a3550'; ctx.setLineDash([3,4]); ctx.beginPath(); ctx.arc(cx, cy, 130, 0, 7); ctx.stroke(); ctx.setLineDash([]); var gr = ctx.createRadialGradient(cx,cy,1,cx,cy,9); gr.addColorStop(0, '#fff'); gr.addColorStop(1, C.c4); ctx.fillStyle = gr; ctx.beginPath(); ctx.arc(cx, cy, 7, 0, 7); ctx.fill(); ct(ctx, 'Au nucleus (+79e)', cx+12, cy-12, C.c4, '12px system-ui'); }
            else { ctx.fillStyle = 'rgba(247,131,172,0.14)'; ctx.beginPath(); ctx.arc(cx, cy, 130, 0, 7); ctx.fill(); plum.forEach(function(p){ ctx.fillStyle = C.c1; ctx.beginPath(); ctx.arc(p[0], p[1], 3, 0, 7); ctx.fill(); }); ct(ctx, 'diffuse + charge with embedded e⁻', cx, cy-140, C.c4, '12px system-ui', 'center'); }
            P.forEach(function(p){
              for (var k=0;k<6;k++){ var h = dt/6, dx = p.x-cx, dy = p.y-cy, r2 = dx*dx+dy*dy, r = Math.sqrt(r2), a;
                if (R){ a = Kc/Math.max(r2, 25); p.vx += a*dx/r*h; p.vy += a*dy/r*h; }
                else if (r < 130){ a = Kc/(130*130)*(r/130)*0.15; p.vx += a*dx/r*h; p.vy += a*dy/r*h; }
                p.x += p.vx*h; p.y += p.vy*h; }
              p.tr.push([p.x, p.y]); if (p.tr.length > 140) p.tr.shift();
              if (!p.done && (p.x<0 || p.x>720 || p.y<0 || p.y>380)){ p.done = true; var th = Math.abs(Math.atan2(p.vy, p.vx))*180/Math.PI; cnt.n++; if (th>10) cnt.s10++; if (th>90) cnt.s90++; }
            });
            P = P.filter(function(p){ return !(p.done && (p.x<-200 || p.x>920 || p.y<-200 || p.y>580)); });
            P.forEach(function(p){ ctx.strokeStyle = 'rgba(255,169,77,0.45)'; ctx.lineWidth = 1.3; ctx.beginPath(); p.tr.forEach(function(q, j){ if (j) ctx.lineTo(q[0], q[1]); else ctx.moveTo(q[0], q[1]); }); ctx.stroke(); ctx.fillStyle = C.c2; ctx.beginPath(); ctx.arc(p.x, p.y, 3, 0, 7); ctx.fill(); });
            ct(ctx, 'α source →', 10, 20, C.c2, '12px system-ui'); ct(ctx, 'one gold atom (nucleus enlarged ~10³× for visibility)', 710, 370, C.muted, '11px system-ui', 'right');
            var d0 = 2*Kc/(v0*v0);
            ro.innerHTML = 'Model: <b>'+(R?'Rutherford':'Thomson')+'</b>   α counted: '+cnt.n+'   deflected >10°: <b>'+cnt.s10+'</b>   >90° (back-scattered): <b>'+cnt.s90+'</b>\n'+(R?'Closest head-on approach ∝ 1/KE: here '+d0.toFixed(0)+' px. Faster α get closer but are deflected less. Real ratio: ~1 in 8000 back-scatter ⇒ nucleus ≈ 10⁻¹⁴ m in an atom ≈ 10⁻¹⁰ m.':'Spread-out charge ⇒ weak field everywhere ⇒ only tiny deflections. Cannot explain back-scattering.');
          });
        } },
        formula: '<div class="eq"><span class="e"><span class="v2">F</span> = <span class="frac"><span>1</span><span>4πε<sub>0</sub></span></span><span class="frac"><span><span class="v3">q</span><sub>1</sub><span class="v4">q</span><sub>2</sub></span><span><span class="v1">r</span><sup>2</sup></span></span></span></div><ul class="vars"><li><b class="v2">F</b> repulsive force on the α (orange paths)</li><li><b class="v3">q<sub>1</sub></b> α charge = +2e</li><li><b class="v4">q<sub>2</sub></b> nuclear charge = +79e (pink)</li><li><b class="v1">r</b> separation: tiny r ⇒ huge F ⇒ large-angle scattering</li></ul><table class="crit"><tr><th>Observation</th><th>Inference (Rutherford model)</th></tr><tr><td>Most α pass straight through</td><td>atom is mostly empty space</td></tr><tr><td>Few deflected by large angles</td><td>positive charge concentrated in a tiny region</td></tr><tr><td>~1 in 8000 back-scattered</td><td>nucleus very small and holds most of the mass</td></tr></table>',
        trap: '<b>Trap:</b> Rutherford’s model came from the <i>large-angle</i> scattering, not from most α passing through (Thomson’s model also predicts that). Also, Rutherford’s model put electrons in orbit but could not explain atomic stability or line spectra, and did not include neutrons.',
        check: {
          q: 'An alpha particle (charge +2e, mass 6.64×10⁻²⁷ kg) is 5.0×10⁻¹⁴ m from the centre of a gold nucleus (charge +79e).<br>(a) Calculate the electrostatic force on the alpha particle. (1 mark)<br>(b) In Thomson’s model the same positive charge is spread through a sphere of radius 1.0×10⁻¹⁰ m. Calculate the maximum force the alpha particle could experience, and use your answers to explain the Geiger–Marsden results. (3 marks)',
          marks: 4,
          steps: ['F = (1/4πε₀)q₁q₂/r² = 8.99×10⁹ × (2×1.602×10⁻¹⁹)(79×1.602×10⁻¹⁹) / (5.0×10⁻¹⁴)² = <b>15 N</b> (14.6 N), giving a ≈ 2×10²⁷ m s⁻²', 'Thomson: maximum force at the sphere’s surface, r = 1.0×10⁻¹⁰ m: F = 3.65×10⁻²⁶ / (1.0×10⁻¹⁰)² = <b>3.6×10⁻⁶ N</b>', 'The concentrated nucleus can exert a force ~4×10⁶ times larger, enough to deflect fast α through large angles or back-scatter them; the diffuse Thomson atom cannot.', 'Most α pass undeflected because the nucleus is so small that few pass close to it ⇒ atom is mostly empty space with a tiny, dense, positive nucleus.'],
          criteria: [['Correct force near the nucleus', 1], ['Correct maximum force for the Thomson model', 1], ['Links very large force from concentrated charge to large-angle scattering', 1], ['Explains most passing straight through (empty space / small nucleus)', 1]]
        } },

      { id: 'p8a-t2-5', title: 'Chadwick’s discovery of the neutron',
        syllabus: 'investigate, assess and model the experimental evidence supporting the nuclear model of the atom, including Chadwick’s discovery of the neutron',
        intuition: '<p>Alpha particles hitting beryllium produced a penetrating neutral radiation that knocked fast protons out of paraffin wax. If it were gamma rays, the photons would need impossibly high energies. Chadwick showed, using conservation of momentum and energy in collisions with hydrogen and nitrogen nuclei, that it was a neutral particle with about the proton’s mass: the neutron.</p>',
        visual: { init: function(root, H){
          var C = H.colors, s = S(root, 720, 340), g = H.svgEl(s,'g'), gA = H.svgEl(s,'g'), c = H.controls(root);
          var tt = H.toggle(c,{label:'Target', options:[{value:'H',label:'Paraffin (H)'},{value:'N',label:'Nitrogen gas'}], value:'H', onChange:draw});
          var sm = H.slider(c,{label:'Trial mass of neutral particle <span class="v3">m</span>', min:0.1, max:3, step:0.01, value:0.5, unit:'u', color:C.c3, onInput:draw});
          var ro = H.readout(root);
          function draw(){
            H.clear(g); var m = sm.value, tg = tt.value, M = tg==='H'?1:14;
            H.svgEl(g,'rect',{x:30, y:130, width:50, height:50, rx:6, fill:'#3a2b4a', stroke:C.c6}); tx(g, 55, 200, 'Po (α)', {a:'middle', s:12, c:C.c6});
            H.svgEl(g,'rect',{x:180, y:120, width:24, height:70, fill:'#4a4a4a', stroke:C.fg2}); tx(g, 192, 210, 'Be', {a:'middle', s:12, c:C.fg2});
            H.svgEl(g,'rect',{x:400, y:110, width:34, height:90, fill:tg==='H'?'#e8e0c8':'#1f3a5a', opacity:0.85}); tx(g, 417, 222, tg==='H'?'paraffin':'N₂', {a:'middle', s:12, c:C.fg2});
            H.svgEl(g,'rect',{x:600, y:115, width:90, height:80, rx:8, fill:'#162033', stroke:C.c5}); tx(g, 645, 150, 'ionisation', {a:'middle', s:11, c:C.c5}); tx(g, 645, 166, 'chamber', {a:'middle', s:11, c:C.c5});
            tx(g, 130, 105, 'α', {a:'middle', s:13, c:C.c2}); tx(g, 300, 105, 'neutral, penetrating', {a:'middle', s:12, c:C.c3}); tx(g, 520, 105, tg==='H'?'recoil protons':'recoil N nuclei', {a:'middle', s:12, c:C.c4});
            tx(g, 360, 30, '⁹Be + ⁴He → ¹²C + ¹n', {a:'middle', s:17, w:600, c:C.fg});
            var ratio = (m+14)/(m+1), meas = 3.3e7/4.7e6;
            tx(g, 30, 262, 'Head-on elastic collision: v<tspan font-size="9">target</tspan> = 2m·u/(m+M)', {s:13, c:C.fg2});
            tx(g, 30, 288, 'Predicted v<tspan font-size="9">H</tspan>/v<tspan font-size="9">N</tspan> = (m+14)/(m+1) = '+ratio.toFixed(2)+'     measured: 3.3×10⁷ / 4.7×10⁶ = '+meas.toFixed(2), {s:13, c:C.c3});
            var ok = Math.abs(ratio-meas) < 0.15;
            tx(g, 30, 318, ok ? '✓ Match: m ≈ '+m.toFixed(2)+' u ≈ proton mass ⇒ NEUTRON' : (ratio>meas?'Predicted ratio too large → increase m':'Predicted ratio too small → decrease m'), {s:14, w:700, c:ok?C.c3:C.c5});
          }
          var ph = 0;
          H.loop(root, function(t, dt){ ph = (ph + dt*0.6)%1; H.clear(gA);
            for (var k=0;k<4;k++){ var f = (ph + k/4)%1;
              H.svgEl(gA,'circle',{cx:80+f*100, cy:155, r:5, fill:C.c2});
              H.svgEl(gA,'circle',{cx:204+f*196, cy:155+Math.sin(k*2.3)*15, r:5, fill:'none', stroke:C.c3, 'stroke-width':2});
              var M = tt.value==='H'?1:14, sp = (2*sm.value/(sm.value+M));
              H.svgEl(gA,'circle',{cx:434+((f*sp*1.2)%1)*166, cy:155+Math.sin(k*1.7)*20, r:tt.value==='H'?4:7, fill:C.c4}); } });
          draw();
          ro.innerHTML = 'Gamma hypothesis fails: to give protons 5.7 MeV by Compton-type collision, photons would need ≈ 50 MeV — far more than any known nuclear γ, and nitrogen recoils would need even more.\nA neutral particle of mass ≈ m<sub>p</sub> explains both recoil speeds with ordinary momentum and energy conservation.';
        } },
        formula: '<div class="eq"><span class="e">Σm<span class="v3">v</span><sub>before</sub> = Σm<span class="v3">v</span><sub>after</sub></span><span class="e">Σ½m<span class="v3">v</span><sup>2</sup><sub>before</sub> = Σ½m<span class="v3">v</span><sup>2</sup><sub>after</sub></span><span class="e"><span class="v4">v</span><sub>target</sub> = <span class="frac"><span>2<span class="v3">m</span>u</span><span><span class="v3">m</span> + M</span></span></span></div><ul class="vars"><li><b class="v3">m</b> mass of unknown neutral particle (green)</li><li><b>u</b> its speed before collision</li><li><b>M</b> target nucleus mass (1 u for H, 14 u for N)</li><li><b class="v4">v<sub>target</sub></b> recoil speed (pink)</li></ul>',
        trap: '<b>Trap:</b> The radiation was not identified by being "deflected" — it was <i>undeflected</i> (neutral) and very penetrating. The decisive argument is momentum/energy conservation: photons cannot transfer that much momentum to protons, but a particle of mass ≈ m<sub>p</sub> can. The neutron also explained why atomic mass ≈ 2× atomic number.',
        check: {
          q: 'Chadwick bombarded hydrogen and nitrogen with the neutral radiation from beryllium. The maximum recoil speeds were 3.3×10⁷ m s⁻¹ for hydrogen nuclei (1 u) and 4.7×10⁶ m s⁻¹ for nitrogen nuclei (14 u). For an elastic head-on collision, a particle of mass m and speed u gives a stationary target of mass M a speed v = 2mu/(m + M).<br>Determine the mass of the neutral particle and explain why this supported the existence of the neutron. (4 marks)',
          marks: 4,
          steps: ['v<sub>H</sub>/v<sub>N</sub> = [2mu/(m+1)] / [2mu/(m+14)] = (m+14)/(m+1); u cancels (unknown).', '(m+14)/(m+1) = 3.3×10⁷ / 4.7×10⁶ = 7.02', 'm + 14 = 7.02m + 7.02 ⇒ 6.02m = 6.98 ⇒ <b>m ≈ 1.16 u</b> (≈ 1 u)', 'A neutral particle with mass ≈ proton mass (not a massless γ photon) — Rutherford’s proposed neutron — explains the recoils using conservation of momentum and energy; nuclear equation ⁹Be + ⁴He → ¹²C + ¹n.'],
          criteria: [['Forms ratio so that unknown speed cancels', 1], ['Correct equation for ratio = 7.0', 1], ['Correct mass ≈ 1.2 u', 1], ['Explains that a neutral particle of ≈ proton mass (not γ) is required', 1]]
        } }
      ] },

    /* =================== TOPIC 3 =================== */
    { id: 'p8a-t3', title: 'Quantum Mechanical Nature of the Atom',
      iq: 'Inquiry question: How is it known that classical physics cannot explain the properties of the atom?',
      points: [
      { id: 'p8a-t3-1', title: 'Limitations of the Rutherford & Bohr models',
        syllabus: 'assess the limitations of the Rutherford and Bohr atomic models',
        intuition: '<p>Classically, an orbiting electron is accelerating, so it should radiate EM waves continuously, lose energy and spiral into the nucleus in about 10⁻¹¹ s — atoms would be unstable and give continuous spectra. Bohr fixed this by decree: only certain orbits are allowed and no radiation is emitted in them. That explained hydrogen’s lines, but Bohr could not say <i>why</i>, and the model fails for multi-electron atoms.</p>',
        visual: { init: function(root, H){
          var C = H.colors, cv = H.canvas(root, 720, 340), c = H.controls(root);
          var tm = H.toggle(c,{label:'Model', options:[{value:'R',label:'Rutherford (classical)'},{value:'B',label:'Bohr (quantised orbits)'}], value:'R', onChange:function(){ st = 0; }});
          var ro = H.readout(root); var st = 0, waves = [], n = 3, jumpT = 0, ph = 0;
          var LIM = { R:'Rutherford limitations:\n• Accelerating orbiting e⁻ should radiate → spiral in (~10⁻¹¹ s): atoms unstable\n• Predicts continuous, not line, spectra\n• No explanation of electron arrangement; neutron unknown',
                      B:'Bohr limitations:\n• Only works for hydrogen / one-electron ions (He⁺, Li²⁺)\n• Cannot explain relative line intensities, fine structure, Zeeman splitting\n• Mixes classical orbits with ad-hoc quantisation (no reason why L = nh/2π)\n• Treats electron as a particle in a definite orbit (violates uncertainty)' };
          H.loop(root, function(t, dt){
            var ctx = cv.ctx; cv.clear(); var cx = 220, cy = 170;
            ctx.fillStyle = C.c4; ctx.beginPath(); ctx.arc(cx, cy, 7, 0, 7); ctx.fill();
            if (tm.value==='R'){
              st += dt; if (st > 6) { st = 0; waves = []; }
              var r = 130*Math.max(0.06, 1 - st/5), w = 2.5/Math.pow(r/130,1.5); ph += w*dt;
              var ex = cx + r*Math.cos(ph), ey = cy + r*Math.sin(ph);
              ctx.strokeStyle = 'rgba(90,176,255,0.35)'; ctx.beginPath(); for (var k=0;k<200;k++){ var s2 = Math.max(0, st - k*0.02), rr = 130*Math.max(0.06, 1-s2/5), pp = ph - k*0.02*w; if (k) ctx.lineTo(cx+rr*Math.cos(pp), cy+rr*Math.sin(pp)); else ctx.moveTo(cx+rr*Math.cos(pp), cy+rr*Math.sin(pp)); } ctx.stroke();
              if (Math.random() < 0.3) waves.push([ex, ey, 0]);
              waves.forEach(function(wv){ wv[2] += dt*90; ctx.strokeStyle = 'rgba(255,212,59,'+Math.max(0, 0.6 - wv[2]/150)+')'; ctx.beginPath(); ctx.arc(wv[0], wv[1], wv[2], 0, 7); ctx.stroke(); });
              waves = waves.filter(function(wv){ return wv[2] < 150; });
              ctx.fillStyle = C.c1; ctx.beginPath(); ctx.arc(ex, ey, 6, 0, 7); ctx.fill();
              ct(ctx, r < 15 ? 'COLLAPSE!' : 'radiating EM energy → spiralling in', cx, 330, r<15?C.c4:C.c5, 'bold 13px system-ui', 'center');
            } else {
              for (var k2=1;k2<=4;k2++){ ctx.strokeStyle = '#33415a'; ctx.beginPath(); ctx.arc(cx, cy, 25*k2*k2/3+12, 0, 7); ctx.stroke(); ct(ctx, 'n='+k2, cx+25*k2*k2/3+16, cy-4, C.muted, '10px system-ui'); }
              jumpT += dt; if (jumpT > 2.2){ jumpT = 0; var nn = n>1 ? n-1 : 4; if (nn < n) waves.push([cx, cy, 0, n, nn]); n = nn; }
              ph += dt*3/(n*n*0.6);
              var rB = 25*n*n/3+12; ctx.fillStyle = C.c1; ctx.beginPath(); ctx.arc(cx+rB*Math.cos(ph), cy+rB*Math.sin(ph), 6, 0, 7); ctx.fill();
              waves.forEach(function(wv){ wv[2] += dt*120; var x = 380+wv[2]*0.0+wv[2]; ctx.strokeStyle = C.c5; ctx.lineWidth = 2; ctx.beginPath(); for (var q=0;q<50;q++){ var xx = cx + 60 + wv[2] + q*2; ctx.lineTo(xx, cy-120 + 8*Math.sin(q*0.7)); } ctx.stroke(); ctx.lineWidth = 1; ct(ctx, 'photon: n='+wv[3]+'→'+wv[4], cx+70+wv[2], cy-135, C.c5, '11px system-ui'); });
              waves = waves.filter(function(wv){ return wv[2] < 200; });
              ct(ctx, 'stable orbits; photon only when e⁻ jumps between levels', cx, 330, C.c3, 'bold 13px system-ui', 'center');
            }
            ctx.fillStyle = '#121a27'; ctx.fillRect(440, 20, 270, 300); ctx.strokeStyle = C.line2; ctx.strokeRect(440, 20, 270, 300);
            var yW = 44; LIM[tm.value].split('\n').forEach(function(line, i){ var y = yW; var words = line, maxw = 255; ctx.font = (i===0?'bold 13px':'12px')+' system-ui'; var wds = words.split(' '), cur = ''; wds.forEach(function(wd){ if (ctx.measureText(cur+wd).width > maxw){ ct(ctx, cur, 450, y, i?C.fg2:C.c2, ctx.font); y += 15; cur = '  '+wd+' '; } else cur += wd+' '; }); ct(ctx, cur, 450, y, i?C.fg2:C.c2, ctx.font); yW = y + 22; });
          });
          ro.innerHTML = 'Bohr’s postulates: (1) electrons occupy stationary states and do not radiate; (2) photon emitted/absorbed only on a transition, E = hf = E<sub>i</sub> − E<sub>f</sub>; (3) angular momentum quantised, mvr = nh/2π.';
        } },
        formula: '<div class="eq"><span class="e">Δ<span class="v5">E</span> = <span class="v6">h</span><span class="v3">f</span> = <span class="v1">E<sub>i</sub></span> − <span class="v4">E<sub>f</sub></span></span><span class="e">m<span class="v2">v</span>r = <span class="frac"><span>n<span class="v6">h</span></span><span>2π</span></span></span></div><ul class="vars"><li><b class="v5">ΔE</b> photon energy (yellow wave)</li><li><b class="v1">E<sub>i</sub></b>, <b class="v4">E<sub>f</sub></b> initial / final level energies</li><li><b class="v6">h</b> Planck constant</li><li><b class="v3">f</b> photon frequency</li><li><b class="v2">v</b> orbital speed; n = 1, 2, 3 …</li></ul><table class="crit"><tr><th>Model</th><th>Key failure</th></tr><tr><td>Rutherford</td><td>Classical EM: accelerating charge radiates ⇒ unstable atom, continuous spectrum</td></tr><tr><td>Bohr</td><td>H only; no intensities / fine structure / Zeeman; quantisation postulated, not explained</td></tr></table>',
        trap: '<b>Trap:</b> "Assess" requires a judgement: state strengths as well as limitations (Bohr <i>did</i> correctly predict hydrogen line wavelengths and the Rydberg constant). The electron in a circular orbit is accelerating (centripetal) even at constant speed — that is why classical physics predicts radiation.',
        check: {
          q: 'Assess the limitations of the Rutherford and Bohr models of the atom. (4 marks)',
          marks: 4,
          steps: ['Rutherford: electrons orbiting a nucleus are accelerating, so by classical EM theory they would radiate continuously, lose energy and spiral into the nucleus — atoms would be unstable and emit continuous spectra, contrary to observation.', 'Bohr addressed this by postulating stationary states (no radiation) and quantised angular momentum, successfully predicting hydrogen’s line spectrum (Balmer series, Rydberg constant).', 'But Bohr’s model only works for one-electron atoms/ions; it cannot explain relative line intensities, the splitting of lines in magnetic fields (Zeeman effect) or fine structure, and its postulates have no theoretical justification (mixing classical and quantum ideas).', 'Judgement: each model was an improvement but both are inadequate; they were superseded by the quantum mechanical (Schrödinger) model.'],
          criteria: [['Explains Rutherford’s instability problem using classical EM theory', 1], ['Identifies a strength of Bohr’s model', 1], ['Explains at least two limitations of Bohr’s model', 1], ['Provides an overall assessment', 1]]
        } },

      { id: 'p8a-t3-2', title: 'The Balmer series of hydrogen',
        syllabus: 'investigate the line emission spectra to examine the Balmer series in hydrogen',
        intuition: '<p>Hydrogen’s visible emission spectrum is just four bright lines (red 656 nm, cyan 486 nm, blue 434 nm, violet 410 nm). Balmer noticed they follow a simple formula; we now know every Balmer line comes from an electron dropping from a higher level down to n = 2. The lines crowd together toward a series limit at 365 nm as n<sub>i</sub> → ∞.</p>',
        visual: { init: function(root, H){
          var C = H.colors, cv = H.canvas(root, 720, 340), c = H.controls(root);
          var sn = H.slider(c,{label:'Initial level <span class="v1">n<sub>i</sub></span> (→ <span class="v4">n<sub>f</sub></span> = 2)', min:3, max:10, step:1, value:3, color:C.c1, onInput:draw});
          var ro = H.readout(root);
          function lam(ni){ return 1/(RH*(0.25 - 1/(ni*ni)))*1e9; }
          function draw(){
            cv.clear(); var ctx = cv.ctx, ni = sn.value, L = lam(ni);
            var X = function(nm){ return 40 + (nm-350)/(700-350)*640; };
            ctx.fillStyle = '#05070b'; ctx.fillRect(40, 40, 640, 60);
            for (var k=3;k<=30;k++){ var l = lam(k); ctx.fillStyle = wlCss(l, k===ni?1:0.7); ctx.fillRect(X(l)-(k===ni?2:1), 40, k===ni?4:2, 60); }
            ctx.strokeStyle = C.c2; ctx.setLineDash([4,3]); ctx.beginPath(); ctx.moveTo(X(364.6), 34); ctx.lineTo(X(364.6), 108); ctx.stroke(); ctx.setLineDash([]);
            ct(ctx, 'series limit 365 nm', X(364.6), 28, C.c2, '11px system-ui');
            for (var t=350; t<=700; t+=50){ ctx.fillStyle = C.muted; ctx.fillRect(X(t), 100, 1, 5); ct(ctx, t+' nm', X(t), 118, C.muted, '10px system-ui', 'center'); }
            ctx.strokeStyle = C.c1; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(X(L), 100); ctx.lineTo(X(L), 130); ctx.stroke(); ctx.lineWidth = 1;
            ct(ctx, L.toFixed(1)+' nm', X(L), 145, C.c1, 'bold 13px system-ui', 'center');
            /* level diagram */
            var lv = function(n){ return 330 - 700*(0.25 - 1/(n*n)); };
            for (var n=2;n<=10;n++){ var y = lv(n); ctx.strokeStyle = n===2?C.c4:'#3a4760'; ctx.beginPath(); ctx.moveTo(200, y); ctx.lineTo(520, y); ctx.stroke(); if (n<=5) ct(ctx, 'n='+n+'  '+(-13.6/(n*n)).toFixed(2)+' eV', 530, y+4, n===2?C.c4:C.muted, '10.5px system-ui'); }
            ct(ctx, 'n = 2  (−3.40 eV)', 120, lv(2)+4, C.c4, 'bold 11px system-ui', 'center'); ct(ctx, 'n = '+ni, 190, lv(ni)+4, C.c1, 'bold 11px system-ui', 'right');
            for (var m2=3;m2<=6;m2++){ var xx = 230 + (m2-3)*40; H.ctxArrow(ctx, xx, lv(m2), xx, lv(2), wlCss(lam(m2),0.55), 1.5); }
            H.ctxArrow(ctx, 420, lv(ni), 420, lv(2), wlCss(L), 3.5);
            ct(ctx, 'H'+['α','β','γ','δ','ε','ζ','η','θ'][ni-3], 430, (lv(ni)+lv(2))/2, wlCss(L), 'bold 13px system-ui');
            ro.innerHTML = '1/λ = R(1/2² − 1/'+ni+'²) = 1.097×10⁷ × '+(0.25-1/(ni*ni)).toFixed(4)+' = '+H.fmt(1/(L*1e-9),4)+' m⁻¹  ⇒  λ = <b>'+L.toFixed(1)+' nm</b>\nPhoton energy E = hc/λ = <b>'+H.fmt(NSH*NSC/(L*1e-9),3)+' J</b> ('+(1240/L).toFixed(2)+' eV)   '+(L>=380?'visible':'near-UV');
          }
          draw();
        } },
        formula: '<div class="eq"><span class="e"><span class="frac"><span>1</span><span><span class="v3">λ</span></span></span> = R<span style="font-size:1.3em">(</span><span class="frac"><span>1</span><span><span class="v4">2</span><sup>2</sup></span></span> − <span class="frac"><span>1</span><span><span class="v1">n<sub>i</sub></span><sup>2</sup></span></span><span style="font-size:1.3em">)</span></span></div><ul class="vars"><li><b class="v3">λ</b> wavelength of the emitted line</li><li><b>R</b> Rydberg constant 1.097×10⁷ m⁻¹</li><li><b class="v4">n<sub>f</sub> = 2</b> final level for Balmer (pink)</li><li><b class="v1">n<sub>i</sub></b> = 3, 4, 5 … initial level</li></ul><table class="crit"><tr><th>Line</th><th>n<sub>i</sub> → 2, λ</th></tr><tr><td>Hα red</td><td>3 → 2, 656 nm</td></tr><tr><td>Hβ cyan</td><td>4 → 2, 486 nm</td></tr><tr><td>Hγ blue</td><td>5 → 2, 434 nm</td></tr><tr><td>Hδ violet</td><td>6 → 2, 410 nm</td></tr></table>',
        trap: '<b>Trap:</b> Balmer = transitions <i>ending</i> on n = 2 (Lyman ends on n = 1, UV; Paschen on n = 3, IR). The <i>largest</i> energy gap gives the <i>shortest</i> wavelength — Hα (3→2) is the smallest drop and the reddest line.',
        check: {
          q: '(a) Calculate the wavelength of the Balmer line produced when an electron in hydrogen falls from n = 5. (2 marks)<br>(b) Explain why the lines in the Balmer series get closer together at shorter wavelengths, and calculate the wavelength of the series limit. (1 mark)',
          marks: 3,
          steps: ['1/λ = R(1/2² − 1/5²) = 1.097×10⁷ × (0.25 − 0.04) = 2.304×10⁶ m⁻¹', 'λ = <b>4.34×10⁻⁷ m (434 nm)</b>, violet-blue (Hγ).', 'Energy levels get closer together as n increases (E ∝ −1/n²), so successive transitions to n = 2 differ less in energy; as n<sub>i</sub> → ∞, 1/λ → R/4, λ<sub>limit</sub> = 4/R = <b>365 nm</b>.'],
          criteria: [['Correct substitution into the Rydberg equation with n<sub>f</sub> = 2', 1], ['Correct wavelength', 1], ['Explains convergence (levels closer at high n) and gives 365 nm', 1]]
        } },

      { id: 'p8a-t3-3', title: 'Energy levels, photons & the Rydberg equation',
        syllabus: 'relate qualitatively and quantitatively the quantised energy levels of the hydrogen atom and the law of conservation of energy to the line emission spectrum of hydrogen using E = hf, E = hc/λ and 1/λ = R(1/n<sub>f</sub>² − 1/n<sub>i</sub>²)',
        intuition: '<p>The electron in hydrogen can only have certain energies. When it drops from a higher level to a lower one, energy is conserved: the atom loses exactly ΔE and a single photon carries it away with E = hf = hc/λ. Since only certain ΔE values exist, only certain wavelengths appear — a line spectrum. Absorption is the reverse: only photons of exactly those energies are absorbed.</p>',
        visual: { init: function(root, H){
          var C = H.colors, s = S(root, 720, 380), g = H.svgEl(s,'g'), c = H.controls(root);
          var si = H.slider(c,{label:'Initial level <span class="v1">n<sub>i</sub></span>', min:1, max:6, step:1, value:4, color:C.c1, onInput:draw});
          var sf = H.slider(c,{label:'Final level <span class="v4">n<sub>f</sub></span>', min:1, max:6, step:1, value:2, color:C.c4, onInput:draw});
          var ro = H.readout(root);
          function Y(n){ return 40 + 300/n; }
          function draw(){
            H.clear(g); var ni = si.value, nf = sf.value;
            ln(g, 120, 40, 470, 40, C.fg2, 1.5, '6 4'); tx(g, 480, 44, 'n = ∞   0 eV (ionised)', {s:11, c:C.muted});
            for (var n=1;n<=6;n++){ var y = Y(n), col = n===ni?C.c1:(n===nf?C.c4:C.line2); ln(g, 120, y, 470, y, col, n===ni||n===nf?3:1.6); tx(g, 480, y+4, 'n = '+n+'   '+(-13.6/(n*n)).toFixed(2)+' eV', {s:11.5, c:n===ni?C.c1:(n===nf?C.c4:C.muted)}); }
            tx(g, 290, 372, 'Energy levels of hydrogen  E<tspan font-size="9">n</tspan> = −13.6/n² eV  (not to scale)', {a:'middle', s:11, c:C.muted});
            if (ni === nf){ tx(g, 20, 200, 'n<tspan font-size="9">i</tspan> = n<tspan font-size="9">f</tspan>:', {s:12, c:C.muted}); tx(g, 20, 216, 'no transition', {s:12, c:C.muted}); ro.innerHTML = 'Choose different levels.'; return; }
            var emis = ni > nf, dE = 13.6*Math.abs(1/(nf*nf) - 1/(ni*ni)), EJ = dE*QE, inv = RH*Math.abs(1/(nf*nf) - 1/(ni*ni)), lam = 1/inv, f = NSC/lam, nm = lam*1e9;
            var col = (nm>=380 && nm<=750) ? wlCss(nm) : (nm<380 ? C.c6 : '#d66');
            H.arrow(g, 250, Y(ni), 250, Y(nf), emis?C.c1:C.c4, 3.5);
            var x0 = emis?260:60, x1 = emis?440:240, ym = (Y(ni)+Y(nf))/2, d = 'M'+x0+','+ym;
            for (var k=0;k<=60;k++){ var xx = x0 + (x1-x0)*k/60; d += ' L'+xx+','+(ym + 7*Math.sin(k*0.9)); }
            H.svgEl(g,'path',{d:d, stroke:col, fill:'none', 'stroke-width':2.2});
            H.arrow(g, emis?x1:x1+4, ym, emis?x1+18:x1+6, ym, col, 2.2);
            tx(g, emis?350:150, ym-14, (emis?'photon emitted':'photon absorbed')+'  hf = '+dE.toFixed(2)+' eV', {a:'middle', s:12, c:col, w:600});
            var series = {1:'Lyman (UV)', 2:'Balmer (visible/near-UV)', 3:'Paschen (IR)', 4:'Brackett (IR)', 5:'Pfund (IR)'}[Math.min(ni,nf)];
            ro.innerHTML = (emis?'Emission':'Absorption')+' '+ni+' → '+nf+'  ('+series+' series)\nΔE = 13.6|1/'+nf+'² − 1/'+ni+'²| = <b>'+dE.toFixed(3)+' eV = '+H.fmt(EJ,4)+' J</b>\n1/λ = R|1/n<sub>f</sub>² − 1/n<sub>i</sub>²| = '+H.fmt(inv,4)+' m⁻¹ ⇒ λ = <b>'+H.fmt(nm,4)+' nm</b>   f = c/λ = <b>'+H.fmt(f,3)+' Hz</b>\nCheck: E = hc/λ = '+H.fmt(NSH*NSC/lam,4)+' J ✓ (energy conserved: ΔE<sub>atom</sub> = E<sub>photon</sub>)';
          }
          draw();
        } },
        formula: '<div class="eq"><span class="e"><span class="v5">E</span> = <span class="v6">h</span><span class="v3">f</span></span><span class="e"><span class="v5">E</span> = <span class="frac"><span><span class="v6">h</span>c</span><span><span class="v2">λ</span></span></span></span><span class="e"><span class="frac"><span>1</span><span><span class="v2">λ</span></span></span> = R<span style="font-size:1.3em">(</span><span class="frac"><span>1</span><span><span class="v4">n<sub>f</sub></span><sup>2</sup></span></span> − <span class="frac"><span>1</span><span><span class="v1">n<sub>i</sub></span><sup>2</sup></span></span><span style="font-size:1.3em">)</span></span></div><ul class="vars"><li><b class="v5">E</b> photon energy = level difference (J)</li><li><b class="v6">h</b> 6.626×10⁻³⁴ J s</li><li><b class="v3">f</b> photon frequency (Hz)</li><li><b class="v2">λ</b> wavelength (m) — wavy photon</li><li><b class="v1">n<sub>i</sub></b> initial level (blue)</li><li><b class="v4">n<sub>f</sub></b> final level (pink)</li><li><b>R</b> 1.097×10⁷ m⁻¹</li></ul>',
        trap: '<b>Trap:</b> Convert eV → J (× 1.602×10⁻¹⁹) before using E = hf; and remember n<sub>f</sub> is the <i>lower</i> level for emission — putting n<sub>i</sub> and n<sub>f</sub> the wrong way round gives a negative 1/λ. One transition produces one photon, not a range of energies.',
        check: {
          q: 'An electron in a hydrogen atom falls from the n = 4 level to the n = 1 level.<br>Calculate the wavelength, energy and frequency of the emitted photon, and identify the region of the EM spectrum. (4 marks)',
          marks: 4,
          steps: ['1/λ = R(1/1² − 1/4²) = 1.097×10⁷ × 0.9375 = 1.028×10⁷ m⁻¹ ⇒ λ = <b>9.72×10⁻⁸ m (97.2 nm)</b>', 'E = hc/λ = 6.626×10⁻³⁴ × 3.00×10⁸ / 9.72×10⁻⁸ = <b>2.04×10⁻¹⁸ J</b> (12.8 eV)', 'f = E/h = c/λ = <b>3.09×10¹⁵ Hz</b>', 'Ultraviolet (Lyman series); by conservation of energy the photon energy equals E<sub>4</sub> − E<sub>1</sub>.'],
          criteria: [['Correct wavelength using Rydberg equation', 1], ['Correct photon energy', 1], ['Correct frequency', 1], ['Identifies UV / Lyman series', 1]]
        } },

      { id: 'p8a-t3-4', title: 'de Broglie matter waves',
        syllabus: 'investigate de Broglie’s matter waves, and the experimental evidence that developed the formula λ = h/mv',
        intuition: '<p>De Broglie proposed that if light waves can act like particles, particles can act like waves, with λ = h/mv. An electron orbit is only stable if a whole number of wavelengths fits around it — a standing wave — which explains Bohr’s quantised orbits. Davisson and Germer (and G.P. Thomson) confirmed it: electrons diffract off crystals exactly as waves with λ = h/mv would.</p>',
        visual: { init: function(root, H){
          var C = H.colors, cv = H.canvas(root, 720, 360), c = H.controls(root);
          var sn = H.slider(c,{label:'Wavelengths per orbit <span class="v4">n</span>', min:1, max:8, step:0.05, value:3, color:C.c4});
          var sV = H.slider(c,{label:'Electron accelerating voltage <span class="v2">V</span>', min:10, max:1000, step:1, value:54, unit:'V', color:C.c2});
          var ro = H.readout(root); var last = '';
          H.loop(root, function(t){
            var ctx = cv.ctx; cv.clear(); var n = sn.value, cx = 200, cy = 180, R = 110, A = 18, integer = Math.abs(n - Math.round(n)) < 0.03;
            ctx.strokeStyle = '#2a3550'; ctx.setLineDash([4,4]); ctx.beginPath(); ctx.arc(cx, cy, R, 0, 7); ctx.stroke(); ctx.setLineDash([]);
            ctx.fillStyle = C.c4; ctx.beginPath(); ctx.arc(cx, cy, 6, 0, 7); ctx.fill();
            var laps = integer ? 1 : 3;
            for (var L=0; L<laps; L++){ ctx.strokeStyle = integer ? C.c3 : 'rgba(255,169,77,'+(0.9-L*0.25)+')'; ctx.lineWidth = 2.2; ctx.beginPath();
              for (var k=0;k<=360;k++){ var th = k/360*2*Math.PI, phase = n*(th + L*2*Math.PI), rr = R + A*Math.sin(phase)*Math.cos(t*3); var px = cx + rr*Math.cos(th), py = cy + rr*Math.sin(th); if (k) ctx.lineTo(px, py); else ctx.moveTo(px, py); }
              ctx.stroke(); }
            ctx.lineWidth = 1;
            ct(ctx, integer ? 'Standing wave: 2πr = nλ  ✓ allowed orbit' : 'Wave does not join up → destructive interference: orbit NOT allowed', cx, 335, integer?C.c3:C.c2, 'bold 12.5px system-ui', 'center');
            /* right panel: electron diffraction */
            var V = sV.value, K = QE*V, v = Math.sqrt(2*K/ME), lam = NSH/(ME*v), dNi = 2.15e-10;
            ct(ctx, 'Davisson–Germer: electrons on a nickel crystal', 545, 30, C.fg, 'bold 12px system-ui', 'center');
            ctx.fillStyle = '#3a4760'; for (var i=0;i<9;i++) for (var j=0;j<3;j++){ ctx.beginPath(); ctx.arc(420+i*30, 300+j*16, 4, 0, 7); ctx.fill(); }
            H.ctxArrow(ctx, 545, 60, 545, 290, C.c1, 2.5); ct(ctx, 'e⁻ beam', 552, 80, C.c1, '11px system-ui');
            var sinT = lam/dNi;
            if (sinT < 1){ var th2 = Math.asin(sinT); for (var sgn=-1; sgn<=1; sgn+=2){ H.ctxArrow(ctx, 545, 295, 545 + sgn*170*Math.sin(th2), 295 - 170*Math.cos(th2), C.c5, 2.5); } ct(ctx, 'diffraction peak θ = '+(th2*180/Math.PI).toFixed(1)+'°', 545, 130, C.c5, '12px system-ui', 'center'); }
            else ct(ctx, 'λ > d: no diffraction peak', 545, 130, C.c5, '12px system-ui', 'center');
            var key = n+'|'+V;
            if (key !== last){ last = key; var r1 = 5.29e-11, v1 = NSH/(ME*2*Math.PI*r1);
              ro.innerHTML = 'Orbit: n = '+n.toFixed(2)+(integer?' (integer ⇒ mvr = nh/2π)':' (non-integer)')+'.  n = 1 orbit (r = 5.29×10⁻¹¹ m): λ = 2πr = 3.32×10⁻¹⁰ m ⇒ v = h/mλ = '+H.fmt(v1,3)+' m/s\nElectron through '+V+' V: KE = qV = '+H.fmt(K,3)+' J, v = √(2qV/m) = '+H.fmt(v,3)+' m/s\nλ = h/mv = <b>'+H.fmt(lam,3)+' m</b>  vs Ni atomic spacing d = 2.15×10⁻¹⁰ m ⇒ d sin θ = λ (comparable ⇒ diffraction)'; }
          });
        } },
        formula: '<div class="eq"><span class="e"><span class="v3">λ</span> = <span class="frac"><span>h</span><span>m<span class="v1">v</span></span></span></span><span class="e">2πr = <span class="v4">n</span><span class="v3">λ</span> ⇒ m<span class="v1">v</span>r = <span class="frac"><span><span class="v4">n</span>h</span><span>2π</span></span></span><span class="e">q<span class="v2">V</span> = ½m<span class="v1">v</span><sup>2</sup></span></div><ul class="vars"><li><b class="v3">λ</b> de Broglie wavelength (green standing wave)</li><li><b>h</b> 6.626×10⁻³⁴ J s</li><li><b class="v1">v</b> particle speed (blue beam)</li><li><b class="v4">n</b> whole number of wavelengths in orbit</li><li><b class="v2">V</b> accelerating p.d.</li></ul>',
        trap: '<b>Trap:</b> The evidence for matter waves is electron <i>diffraction/interference</i> (Davisson–Germer, G.P. Thomson) — not the photoelectric effect (that is evidence for light as particles). Use λ = h/mv only for particles with mass; for photons use λ = hc/E or p = h/λ.',
        check: {
          q: 'In the Davisson–Germer experiment electrons were accelerated from rest through a potential difference of 54 V and directed at a nickel crystal (atomic spacing 2.15×10⁻¹⁰ m).<br>(a) Calculate the de Broglie wavelength of the electrons. (3 marks)<br>(b) Explain why this result supported de Broglie’s hypothesis. (1 mark)',
          marks: 4,
          steps: ['KE = qV = 1.602×10⁻¹⁹ × 54 = 8.65×10⁻¹⁸ J', 'v = √(2KE/m) = √(2 × 8.65×10⁻¹⁸ / 9.109×10⁻³¹) = 4.36×10⁶ m s⁻¹', 'λ = h/mv = 6.626×10⁻³⁴ / (9.109×10⁻³¹ × 4.36×10⁶) = <b>1.67×10⁻¹⁰ m</b>', 'λ is comparable to the atomic spacing, so the crystal acts as a diffraction grating; the observed diffraction maximum matched the angle predicted with λ = h/mv ⇒ electrons behave as waves.'],
          criteria: [['Calculates KE = qV', 1], ['Calculates speed', 1], ['Correct de Broglie wavelength', 1], ['Links comparable λ / observed diffraction pattern to wave nature of electrons', 1]]
        } },

      { id: 'p8a-t3-5', title: 'Schrödinger and the quantum mechanical atom',
        syllabus: 'analyse the contribution of Schrödinger to the current model of the atom',
        intuition: '<p>Schrödinger wrote a wave equation for the electron. Its solutions (wavefunctions ψ) do not give orbits at all — |ψ|² gives the <i>probability</i> of finding the electron at each point, forming 3-D "clouds" called orbitals. The allowed energies (quantum numbers) come out naturally from the maths, instead of being assumed as Bohr did, and the model works for multi-electron atoms.</p>',
        visual: { init: function(root, H){
          var C = H.colors, cv = H.canvas(root, 720, 360), c = H.controls(root);
          var ORB = {
            '1s':{R:function(r){ return 2*Math.exp(-r); }, Y:function(){ return 1; }, view:5, n:1},
            '2s':{R:function(r){ return (2-r)*Math.exp(-r/2); }, Y:function(){ return 1; }, view:14, n:2},
            '2p':{R:function(r){ return r*Math.exp(-r/2); }, Y:function(ct2){ return ct2; }, view:14, n:2},
            '3s':{R:function(r){ return (27-18*r+2*r*r)*Math.exp(-r/3); }, Y:function(){ return 1; }, view:26, n:3},
            '3d':{R:function(r){ return r*r*Math.exp(-r/3); }, Y:function(ct2){ return 3*ct2*ct2-1; }, view:26, n:3} };
          var to = H.toggle(c,{label:'Orbital', options:['1s','2s','2p','3s','3d'], value:'1s', onChange:draw});
          var tb = H.toggle(c,{label:'Overlay', options:[{value:1,label:'Bohr orbit'},{value:0,label:'None'}], value:1, onChange:draw});
          var ro = H.readout(root); var seed = 11; function rnd(){ seed = (seed*16807)%2147483647; return seed/2147483647; }
          function draw(){
            cv.clear(); var ctx = cv.ctx, o = ORB[to.value], V = o.view, cx = 180, cy = 180, sc = 160/V;
            var dens = function(x, z){ var r = Math.sqrt(x*x+z*z)+1e-9, cth = z/r, v = o.R(r)*o.Y(cth); return v*v; };
            var mx = 0, i; for (i=0;i<3000;i++){ var a = (rnd()*2-1)*V, b = (rnd()*2-1)*V; mx = Math.max(mx, dens(a,b)); }
            var count = 0, tries = 0; ctx.fillStyle = 'rgba(90,176,255,0.55)';
            while (count < 3500 && tries < 200000){ tries++; var x = (rnd()*2-1)*V, z = (rnd()*2-1)*V; if (rnd()*mx < dens(x,z)){ count++; ctx.fillRect(cx + x*sc, cy - z*sc, 1.6, 1.6); } }
            ctx.fillStyle = C.c4; ctx.beginPath(); ctx.arc(cx, cy, 3, 0, 7); ctx.fill();
            if (tb.value){ ctx.strokeStyle = C.c2; ctx.lineWidth = 2; ctx.setLineDash([6,4]); ctx.beginPath(); ctx.arc(cx, cy, o.n*o.n*sc, 0, 7); ctx.stroke(); ctx.setLineDash([]); ctx.lineWidth = 1; ct(ctx, 'Bohr orbit r = n²a₀', cx, 350, C.c2, '11px system-ui', 'center'); }
            ct(ctx, to.value+' orbital: |ψ|² cloud (slice)', cx, 18, C.fg, 'bold 12px system-ui', 'center');
            /* radial probability */
            var ax = H.axes({ctx:ctx, w:720, h:360}, {x0:0, x1:V, y0:0, y1:1.1, pad:{l:400,t:30,b:40,r:20}, xlabel:'r (Bohr radii a₀)', ylabel:'', xticks:5, yticks:2, yfmt:function(){ return ''; }});
            var P = function(r){ var R = o.R(r); return r*r*R*R; }, pm = 0, rm = 0; for (var r=0.01; r<V; r+=V/500){ var pv = P(r); if (pv > pm){ pm = pv; rm = r; } }
            ax.plot(function(r){ return P(r)/pm; }, C.c3, 2.5);
            if (tb.value){ ctx.strokeStyle = C.c2; ctx.setLineDash([5,4]); ctx.beginPath(); ctx.moveTo(ax.X(o.n*o.n), ax.Y(0)); ctx.lineTo(ax.X(o.n*o.n), ax.Y(1.1)); ctx.stroke(); ctx.setLineDash([]); }
            ct(ctx, 'radial probability P(r) = r²|R(r)|²', 410, 22, C.c3, '12px system-ui');
            ro.innerHTML = to.value+': most probable radius ≈ <b>'+rm.toFixed(1)+' a₀</b>'+(tb.value?' (Bohr orbit: '+(o.n*o.n)+' a₀)':'')+'. The electron has no definite path — only a probability distribution.\n'+(to.value==='2s'||to.value==='3s'?'Radial nodes (zero probability shells) cannot be explained by any orbit picture.':(to.value==='2p'||to.value==='3d'?'Angular shape (lobes) comes from the angular part of ψ — orbitals have shapes, not circles.':'Ground state: spherically symmetric cloud; peak at a₀ = 5.29×10⁻¹¹ m matches Bohr’s radius.'));
          }
          draw();
        } },
        formula: '<div class="eq"><span class="e">P ∝ |<span class="v1">ψ</span>|<sup>2</sup></span><span class="e">quantum numbers: <span class="v2">n</span>, l, m<sub>l</sub> (+ spin m<sub>s</sub>)</span></div><ul class="vars"><li><b class="v1">ψ</b> wavefunction; |ψ|² = probability density (blue cloud)</li><li><b class="v3">P(r)</b> radial probability (green curve)</li><li><b class="v2">n</b> principal quantum number; Bohr radius n²a₀ (orange)</li></ul><table class="crit"><tr><th>Bohr model</th><th>Schrödinger model</th></tr><tr><td>Electron = particle in definite circular orbit</td><td>Electron = wavefunction; probability cloud (orbital)</td></tr><tr><td>Quantisation postulated</td><td>Quantisation arises from boundary conditions on standing waves</td></tr><tr><td>Hydrogen only</td><td>All atoms (with approximations); explains orbital shapes, line intensities, Zeeman splitting, chemical bonding</td></tr></table>',
        trap: '<b>Trap:</b> Do not describe orbitals as "paths" or say the electron moves "in the shape of" a p-orbital. Schrödinger built on de Broglie (electron as a wave) — answers that only say "he invented the wave equation" without linking to probability, orbitals and the limitations of Bohr’s model lose marks in an "analyse" question.',
        check: {
          q: 'Analyse the contribution of Schrödinger to the current model of the atom. (4 marks)',
          marks: 4,
          steps: ['Schrödinger extended de Broglie’s matter-wave idea by formulating a wave equation whose solutions (wavefunctions ψ) describe the electron in an atom.', 'Quantised energy levels and the quantum numbers n, l, m<sub>l</sub> arise naturally from the allowed (standing-wave) solutions, rather than being postulated as in Bohr’s model.', '|ψ|² gives the probability of finding the electron in a region: electrons occupy orbitals (probability clouds) with characteristic shapes, not fixed orbits.', 'This model applies to multi-electron atoms and explains features Bohr could not (relative line intensities, Zeeman splitting, chemical bonding), forming the basis of the current quantum mechanical model.'],
          criteria: [['Links Schrödinger’s wave equation to de Broglie matter waves', 1], ['Explains quantisation emerging from the wave solutions', 1], ['Describes probabilistic orbitals replacing orbits', 1], ['Shows how this overcame limitations of the Bohr model', 1]]
        } }
      ] }
    ]
  });
})();
;
(function(){
  /* ---------- shared helpers for p8b ---------- */
  function nuc(A, Z, X){ return '<span style="display:inline-flex;flex-direction:column;font-size:.62em;line-height:1.05;text-align:right;vertical-align:middle;margin-right:1px">'+A+'<span>'+Z+'</span></span>'+X; }
  function txt(ctx, s, x, y, col, size, align, weight){ ctx.save(); ctx.fillStyle = col; ctx.font = (weight||'')+' '+(size||12)+'px system-ui,sans-serif'; ctx.textAlign = align||'left'; ctx.fillText(s, x, y); ctx.restore(); }
  function T(g, x, y, s, col, size, anchor, weight){ return HSC.H.svgEl(g,'text',{x:x,y:y,fill:col,'font-size':size||13,'text-anchor':anchor||'start','font-weight':weight||400}, s); }
  var U = 931.5; // MeV per u

  HSC.registerModule({
    subject: 'physics', id: 'p8', title: 'Module 8: From the Universe to the Atom', order: 8, part: 2,
    topics: [
    /* ======================= IQ4 ======================= */
    {
      id: 'p8b-t1', title: 'Properties of the Nucleus',
      iq: 'Inquiry question: How can the energy of the atomic nucleus be harnessed?',
      points: [
      /* ---------- 1. alpha beta gamma ---------- */
      {
        id: 'p8b-t1-1', title: 'Alpha, beta and gamma radiation',
        syllabus: 'analyse the spontaneous decay of unstable nuclei, and the properties of the alpha, beta and gamma radiation emitted',
        intuition: '<p>An unstable nucleus (too many neutrons, too many protons, or simply too big) spontaneously sheds energy and/or changes identity. <b>Alpha</b> is a heavy, slow, doubly-charged helium nucleus — it ionises strongly so it is stopped by paper. <b>Beta</b> is a fast, light electron (or positron) — stopped by a few mm of aluminium. <b>Gamma</b> is an uncharged photon — only thick lead or concrete reduces it, and fields cannot bend it.</p>',
        visual: { init: function(root, H){
          var cv = H.canvas(root, 720, 360), ctx = cv.ctx;
          var c = H.controls(root);
          var field = H.toggle(c, {label:'Field', options:[{value:'none',label:'None'},{value:'E',label:'E field'},{value:'B',label:'B field (into page)'}], value:'E'});
          var abs = H.toggle(c, {label:'Absorber', options:[{value:0,label:'None'},{value:1,label:'Paper'},{value:2,label:'3 mm Al'},{value:3,label:'5 cm Pb'}], value:0});
          var str = H.slider(c, {label:'Field strength', min:0, max:1, step:0.01, value:0.6, fmt:function(v){return Math.round(v*100)+'%';}});
          var ro = H.readout(root);
          var types = { a:{col:H.colors.c2, v:170, k:0.22, r:4.5, name:'α'}, b:{col:H.colors.c1, v:300, k:-1, r:2.5, name:'β⁻'}, g:{col:H.colors.c5, v:420, k:0, r:2, name:'γ'} };
          var ps = [], hits = {a:0,b:0,g:0}, acc = 0, F0 = 200, F1 = 440, AX = 520;
          H.loop(root, function(t, dt){
            acc += dt;
            while (acc > 0.07){ acc -= 0.07; var keys = ['a','b','g']; var k = keys[Math.floor(Math.random()*3)]; var ty = types[k]; ps.push({k:k, x:60, y:180+(Math.random()-0.5)*6, vx:ty.v, vy:(Math.random()-0.5)*8}); }
            var s = str.value, fm = field.value;
            ps.forEach(function(p){
              var ty = types[p.k];
              if (p.x > F0 && p.x < F1 && fm !== 'none' && ty.k !== 0){
                if (fm === 'E'){ p.vy += ty.k * 900 * s * dt; }
                else { var ang = Math.atan2(p.vy, p.vx), sp = Math.hypot(p.vx,p.vy); ang -= ty.k * 3.2 * s * dt * (p.k==='b'?1.2:1); p.vx = sp*Math.cos(ang); p.vy = sp*Math.sin(ang); }
              }
              var ox = p.x; p.x += p.vx*dt; p.y += p.vy*dt;
              var a = abs.value;
              if (ox < AX && p.x >= AX && p.y > 60 && p.y < 300){
                if ((p.k==='a' && a>=1) || (p.k==='b' && a>=2) || (p.k==='g' && a===3 && Math.random()<0.75)) p.dead = true;
              }
              if (p.x > 680){ p.dead = true; if (p.y>40 && p.y<330) hits[p.k]++; }
              if (p.y < 0 || p.y > 360 || p.x < 0) p.dead = true;
            });
            ps = ps.filter(function(p){ return !p.dead; });
            cv.clear();
            // source
            ctx.fillStyle = '#3a4a63'; ctx.fillRect(20, 160, 40, 40); txt(ctx,'source',40,220,H.colors.muted,11,'center');
            // field region
            if (field.value === 'E'){
              ctx.fillStyle = '#c0392b55'; ctx.fillRect(F0, 50, F1-F0, 8); ctx.fillStyle = '#2e86de55'; ctx.fillRect(F0, 302, F1-F0, 8);
              txt(ctx,'+ + + + + + + +', (F0+F1)/2, 45, H.colors.c4, 13, 'center','600'); txt(ctx,'− − − − − − − −', (F0+F1)/2, 326, H.colors.c1, 13, 'center','600');
              for (var i=0;i<6;i++){ var xx = F0+20+i*(F1-F0-40)/5; H.ctxArrow(ctx, xx, 70, xx, 110, '#5b6b85', 1.2, 7); }
              txt(ctx,'E', F0+8, 95, H.colors.muted, 12);
            } else if (field.value === 'B'){
              ctx.strokeStyle = '#2a3850'; ctx.strokeRect(F0, 50, F1-F0, 260);
              for (var gx=F0+20; gx<F1; gx+=40) for (var gy=70; gy<310; gy+=40){ txt(ctx,'×',gx,gy+4,'#5b6b85',14,'center'); }
              txt(ctx,'B into page', F0+6, 46, H.colors.muted, 11);
            }
            // absorber
            var aw = [0,2,8,28][abs.value], acol = ['', '#e8e2c8', '#9aa5b5', '#6a7080'][abs.value];
            if (abs.value){ ctx.fillStyle = acol; ctx.fillRect(AX, 60, aw, 240); txt(ctx, ['','paper','aluminium','lead'][abs.value], AX+aw/2, 316, H.colors.fg2, 11, 'center'); }
            // detector
            ctx.fillStyle = '#26324a'; ctx.fillRect(682, 40, 12, 290); txt(ctx,'detector',688,346,H.colors.muted,11,'center');
            ps.forEach(function(p){ var ty = types[p.k]; ctx.fillStyle = ty.col; ctx.beginPath(); ctx.arc(p.x, p.y, ty.r, 0, 7); ctx.fill(); });
            // legend
            txt(ctx,'● α (⁴₂He²⁺)',80,30,types.a.col,12); txt(ctx,'● β⁻ (e⁻)',190,30,types.b.col,12); txt(ctx,'● γ (photon)',275,30,types.g.col,12);
          });
          setInterval(function(){ if (!root.isConnected) return; ro.innerHTML = 'Reaching detector (last few s): <b style="color:'+types.a.col+'">α '+hits.a+'</b> · <b style="color:'+types.b.col+'">β '+hits.b+'</b> · <b style="color:'+types.g.col+'">γ '+hits.g+'</b> &nbsp;|&nbsp; ionising ability α ≫ β ≫ γ, penetration γ ≫ β ≫ α'; hits = {a:0,b:0,g:0}; }, 2500);
          ro.innerHTML = 'Toggle the field and absorber. α bends slightly toward −, β bends strongly the opposite way, γ goes straight.';
        } },
        formula: '<div class="eq"><span class="e"><span class="v2">α:</span> '+nuc('A','Z','X')+' → '+nuc('A−4','Z−2','Y')+' + '+nuc(4,2,'He')+'</span><span class="e"><span class="v1">β⁻:</span> '+nuc('A','Z','X')+' → '+nuc('A','Z+1','Y')+' + '+nuc(0,'−1','e')+' + <span style="text-decoration:overline">ν</span></span><span class="e"><span class="v1">β⁺:</span> '+nuc('A','Z','X')+' → '+nuc('A','Z−1','Y')+' + '+nuc(0,'+1','e')+' + ν</span><span class="e"><span class="v5">γ:</span> '+nuc('A','Z','X')+'* → '+nuc('A','Z','X')+' + γ</span></div>'+
          '<ul class="vars"><li><b class="v2">α</b> charge +2, mass 4 u, ~0.05c, stopped by paper / few cm air, highly ionising</li><li><b class="v1">β</b> charge ∓1, mass 1/1836 u, up to ~0.99c, stopped by few mm Al</li><li><b class="v5">γ</b> no charge, no mass, speed c, reduced by cm of Pb, weakly ionising, undeflected</li><li><b>Why unstable?</b> n:p ratio above band → β⁻; below → β⁺; Z &gt; 82 → α</li></ul>',
        trap: '<b>Trap:</b> In a magnetic field α and β curve in <i>opposite</i> directions, but α curves far less because its q/m is ~4000× smaller — not because it is "slower". Also β⁻ decay must include the antineutrino (it explains the continuous β energy spectrum).',
        check: {
          q: '(a) Write balanced nuclear equations for the α decay of '+nuc(238,92,'U')+' and the β⁻ decay of '+nuc(14,6,'C')+'. (2 marks)<br>(b) A narrow beam containing α, β⁻ and γ radiation passes between two parallel plates, the upper plate positive. Describe and explain the path of each type of radiation. (2 marks)',
          marks: 4,
          steps: [
            '(a) α decay removes 2 protons and 2 neutrons: '+nuc(238,92,'U')+' → '+nuc(234,90,'Th')+' + '+nuc(4,2,'He')+'. Check: 238 = 234 + 4, 92 = 90 + 2.',
            'β⁻ decay converts a neutron into a proton: '+nuc(14,6,'C')+' → '+nuc(14,7,'N')+' + '+nuc(0,'−1','e')+' + <span style="text-decoration:overline">ν</span>. A unchanged, Z increases by 1.',
            '(b) The E field points from the + plate down to the − plate. Positive α particles experience a force along E and deflect downward (toward −); β⁻ deflect upward toward the + plate.',
            'β⁻ deflection is much larger because its charge-to-mass ratio is far greater; γ rays are uncharged so pass straight through undeflected.'
          ],
          criteria: [['Correct balanced α decay equation (thorium-234)', 1], ['Correct balanced β⁻ decay equation (nitrogen-14, electron, antineutrino)', 1], ['Identifies α toward negative plate, β toward positive plate, γ undeflected', 1], ['Explains via charge and relative charge-to-mass ratio (β deflected more)', 1]]
        }
      },
      /* ---------- 2. half-life ---------- */
      {
        id: 'p8b-t1-2', title: 'Half-life and the decay law',
        syllabus: 'examine the model of half-life in radioactive decay and make quantitative predictions about the activity or amount of a radioactive sample using N<sub>t</sub> = N<sub>0</sub>e<sup>−λt</sup> and λ = ln2 / t<sub>½</sub>',
        intuition: '<p>Each nucleus has the same fixed chance of decaying per second, no matter how old it is. So a fixed <i>fraction</i> decays each interval, giving an exponential curve: every half-life the amount halves, whatever amount you start with. Activity (decays per second) is proportional to how many nuclei remain, so it halves too.</p>',
        visual: { init: function(root, H){
          var cv = H.canvas(root, 720, 340), ctx = cv.ctx;
          var c = H.controls(root);
          var th = H.slider(c, {label:'<span class="v3">t<sub>½</sub></span> half-life', min:1, max:20, step:0.5, value:6, unit:'days', color:H.colors.c3, onInput:draw});
          var ts = H.slider(c, {label:'<span class="v4">t</span> elapsed time', min:0, max:50, step:0.5, value:12, unit:'days', color:H.colors.c4, onInput:draw});
          var ro = H.readout(root);
          var N0 = 200, order = []; for (var i=0;i<N0;i++) order.push(Math.random());
          function draw(){
            cv.clear();
            var h = th.value, t = ts.value, lam = Math.LN2/h, Nt = N0*Math.exp(-lam*t);
            var ax = H.axes(cv, {x0:0,x1:50,y0:0,y1:N0,xticks:10,yticks:4,xlabel:'time t (days)',ylabel:'N (nuclei remaining)',pad:{l:52,r:250,t:16,b:38}});
            ctx.save(); ctx.setLineDash([4,4]); ctx.strokeStyle = H.colors.c3; ctx.lineWidth=1;
            for (var k=1;k<=6;k++){ var x = k*h; if (x>50) break; var y = N0/Math.pow(2,k); ctx.beginPath(); ctx.moveTo(ax.X(x), ax.Y(0)); ctx.lineTo(ax.X(x), ax.Y(y)); ctx.lineTo(ax.X(0), ax.Y(y)); ctx.stroke(); }
            ctx.restore();
            txt(ctx, 'N₀/2', ax.X(0)+4, ax.Y(N0/2)-4, H.colors.c3, 11);
            ax.plot(function(x){ return N0*Math.exp(-lam*x); }, H.colors.c1, 2.5);
            ctx.fillStyle = H.colors.c4; ctx.beginPath(); ctx.arc(ax.X(t), ax.Y(Nt), 6, 0, 7); ctx.fill();
            txt(ctx, 'N(t) = '+H.fmt(Nt), ax.X(t)+9, ax.Y(Nt)-8, H.colors.c4, 12, 'left', '600');
            // dot grid
            var gx0 = 500, gy0 = 30, n = 0;
            for (var j=0;j<N0;j++){ var r = Math.floor(j/14), cc = j%14; var alive = order[j] < Nt/N0; if (alive) n++; ctx.fillStyle = alive? H.colors.c1 : '#2c3a52'; ctx.beginPath(); ctx.arc(gx0+cc*14, gy0+r*17, 5, 0, 7); ctx.fill(); }
            txt(ctx,'●', 500, 300, H.colors.c1, 12); txt(ctx,'undecayed', 512, 300, H.colors.muted, 11); txt(ctx,'●', 590, 300, '#3a4a63', 12); txt(ctx,'decayed (daughter)', 602, 300, H.colors.muted, 11);
            var A = lam/86400*Nt;
            ro.innerHTML = '<span class="v3">λ</span> = ln2 / t<sub>½</sub> = <b>'+H.fmt(lam,3)+' day⁻¹</b> &nbsp;·&nbsp; <span class="v1">N<sub>t</sub></span> = '+N0+'·e<sup>−'+H.fmt(lam*t,3)+'</sup> = <b>'+H.fmt(Nt,3)+'</b> ('+H.fmt(100*Nt/N0,3)+'% left, '+H.fmt(t/h,3)+' half-lives) &nbsp;·&nbsp; activity A = λN = <b>'+H.fmt(A,3)+' Bq</b>';
          }
          draw();
        } },
        formula: '<div class="eq"><span class="e"><span class="v1">N<sub>t</sub></span> = <span class="v2">N<sub>0</sub></span>e<sup>−<span class="v3">λ</span><span class="v4">t</span></sup></span><span class="e"><span class="v3">λ</span> = <span class="frac"><span>ln 2</span><span><span class="v3">t<sub>½</sub></span></span></span></span><span class="e">A = <span class="v3">λ</span><span class="v1">N</span> &nbsp;⇒&nbsp; A<sub>t</sub> = A<sub>0</sub>e<sup>−<span class="v3">λ</span><span class="v4">t</span></sup></span></div>'+
          '<ul class="vars"><li><b class="v1">N<sub>t</sub></b> undecayed nuclei at time t</li><li><b class="v2">N<sub>0</sub></b> nuclei at t = 0</li><li><b class="v3">λ</b> decay constant (s⁻¹, or day⁻¹ — match t)</li><li><b class="v3">t<sub>½</sub></b> half-life</li><li><b class="v4">t</b> elapsed time</li><li><b>A</b> activity, Bq = decays s⁻¹</li></ul>',
        trap: '<b>Trap:</b> λ and t must be in matching units — if t<sub>½</sub> is in days and you want activity in Bq, λ must be converted to s⁻¹ before A = λN. Also: decay is random for one nucleus; half-life only predicts large populations.',
        check: {
          q: 'Iodine-131 has a half-life of 8.02 days. A medical sample has an initial activity of 4.0 × 10<sup>6</sup> Bq.<br>(a) Calculate the decay constant in day⁻¹. (1 mark)<br>(b) Calculate the activity after 20.0 days. (2 marks)<br>(c) How long until the activity falls to 1.0 × 10<sup>5</sup> Bq? (1 mark)',
          marks: 4,
          steps: [
            '(a) λ = ln2 / t<sub>½</sub> = 0.693 / 8.02 = <b>0.0864 day⁻¹</b>',
            '(b) Activity ∝ N, so A = A<sub>0</sub>e<sup>−λt</sup> = 4.0 × 10<sup>6</sup> × e<sup>−0.0864 × 20.0</sup> = 4.0 × 10<sup>6</sup> × e<sup>−1.729</sup>',
            'A = 4.0 × 10<sup>6</sup> × 0.1775 = <b>7.1 × 10<sup>5</sup> Bq</b>',
            '(c) 1.0 × 10<sup>5</sup> = 4.0 × 10<sup>6</sup>e<sup>−λt</sup> ⇒ t = ln(40) / λ = 3.689 / 0.0864 = <b>42.7 days</b>'
          ],
          criteria: [['Correct decay constant with unit', 1], ['Substitutes correctly into exponential decay relation', 1], ['Correct activity 7.1 × 10⁵ Bq', 1], ['Correct time ≈ 43 days using logarithms', 1]]
        }
      },
      /* ---------- 3. fission chain reaction ---------- */
      {
        id: 'p8b-t1-3', title: 'Fission and chain reactions',
        syllabus: 'model and explain the process of nuclear fission, including the concepts of controlled and uncontrolled chain reactions, and account for the release of energy in the process',
        intuition: '<p>A slow neutron is absorbed by U-235, making an unstable U-236 that wobbles and splits into two medium nuclei plus 2–3 fast neutrons. The fragments are more tightly bound (higher binding energy per nucleon), so total mass drops and the difference appears as kinetic energy (~200 MeV per fission). If on average more than one released neutron causes another fission, the reaction grows explosively; control rods soak up neutrons to hold it at exactly one.</p>',
        visual: { init: function(root, H){
          var cv = H.canvas(root, 720, 360), ctx = cv.ctx;
          var c = H.controls(root);
          var rods = H.slider(c, {label:'Control rod insertion', min:0, max:100, step:1, value:45, unit:'%', color:H.colors.c6});
          var mod = H.toggle(c, {label:'Moderator', options:[{value:1,label:'On (slows neutrons)'},{value:0,label:'Off'}], value:1});
          H.button(c, 'Reset / fire neutron', reset);
          var ro = H.readout(root);
          var nuclei, ns, fissions, frags, hist;
          var RODX = [180, 360, 540];
          function reset(){
            nuclei = []; for (var y=40; y<330; y+=26) for (var x=30; x<700; x+=26){ if (RODX.some(function(rx){ return Math.abs(x-rx)<14; })) continue; nuclei.push({x:x+(Math.random()-0.5)*6, y:y+(Math.random()-0.5)*6, ok:true}); }
            ns = [{x:265, y:170, vx:120, vy:0}]; fissions = 0; frags = []; hist = [];
          }
          reset();
          var tAcc = 0;
          H.loop(root, function(t, dt){
            var depth = rods.value/100*300;
            var slow = mod.value ? 1 : 0.18;  // without moderator fast neutrons rarely cause fission
            ns.forEach(function(n){
              n.x += n.vx*dt; n.y += n.vy*dt;
              if (n.x<0||n.x>720||n.y<20||n.y>350) n.dead = true;
              RODX.forEach(function(rx){ if (Math.abs(n.x-rx)<6 && n.y < 30+depth) n.dead = true; });
              if (n.dead) return;
              for (var i=0;i<nuclei.length;i++){ var u = nuclei[i]; if (!u.ok) continue; if (Math.abs(u.x-n.x)<8 && Math.abs(u.y-n.y)<8){ if (Math.random() < slow){ u.ok = false; n.dead = true; fissions++; frags.push({x:u.x,y:u.y,a:0}); var k = Math.random()<0.5?2:3; for (var j=0;j<k;j++){ var ang = Math.random()*6.283; ns.push({x:u.x,y:u.y,vx:110*Math.cos(ang),vy:110*Math.sin(ang)}); } } break; } }
            });
            ns = ns.filter(function(n){ return !n.dead; });
            if (ns.length > 400) ns.length = 400;
            frags.forEach(function(f){ f.a += dt; });
            tAcc += dt; if (tAcc > 0.25){ tAcc = 0; hist.push(ns.length); if (hist.length>60) hist.shift(); }
            cv.clear();
            nuclei.forEach(function(u){ ctx.fillStyle = u.ok? H.colors.c3 : '#2b3446'; ctx.beginPath(); ctx.arc(u.x,u.y,u.ok?5:3,0,7); ctx.fill(); });
            frags.forEach(function(f){ if (f.a < 0.6){ ctx.strokeStyle = H.colors.c2; ctx.globalAlpha = 1-f.a/0.6; ctx.beginPath(); ctx.arc(f.x,f.y,6+f.a*30,0,7); ctx.stroke(); ctx.globalAlpha = 1; } });
            RODX.forEach(function(rx){ ctx.fillStyle = '#6b4fa0'; ctx.fillRect(rx-5, 20, 10, 10+depth); });
            txt(ctx,'control rods (Cd/B)', RODX[0]+8, 16, H.colors.c6, 11);
            ns.forEach(function(n){ ctx.fillStyle = H.colors.fg; ctx.beginPath(); ctx.arc(n.x,n.y,2.2,0,7); ctx.fill(); });
            // mini graph
            ctx.fillStyle = '#0f141dcc'; ctx.fillRect(560, 290, 150, 62); ctx.strokeStyle = '#2a3850'; ctx.strokeRect(560,290,150,62);
            ctx.strokeStyle = H.colors.c5; ctx.beginPath(); var mx = Math.max(10, Math.max.apply(null, hist.concat([1])));
            hist.forEach(function(v,i){ var x = 562+i*2.4, y = 350-56*v/mx; if (i) ctx.lineTo(x,y); else ctx.moveTo(x,y); }); ctx.stroke();
            txt(ctx,'free neutrons vs time', 565, 302, H.colors.c5, 10);
            var h0 = hist.length>8 ? hist[hist.length-8] : 0, h1 = ns.length; var state = h1===0 ? 'chain reaction has stopped (sub-critical, k &lt; 1) — press Reset' : (h1 > h0*1.3 && h1 > 6 ? 'neutron population growing → supercritical (k &gt; 1): uncontrolled unless rods go in' : 'neutron population roughly steady → controlled (k ≈ 1)');
            ro.innerHTML = '<span class="v3">●</span> U-235 &nbsp; ○ neutron &nbsp;|&nbsp; fissions: <b>'+fissions+'</b> &nbsp;·&nbsp; free neutrons: <b>'+ns.length+'</b> &nbsp;·&nbsp; energy ≈ '+fissions+' × 200 MeV = <b class="v2">'+H.fmt(fissions*200*1.602e-13,3)+' J</b><br>'+state;
          });
        } },
        formula: '<div class="eq"><span class="e">'+nuc(1,0,'n')+' + '+nuc(235,92,'U')+' → '+nuc(236,92,'U')+'* → '+nuc(141,56,'Ba')+' + '+nuc(92,36,'Kr')+' + 3'+nuc(1,0,'n')+' + <span class="v2">energy</span></span><span class="e"><span class="v2">E</span> = <span class="v4">Δm</span>c<sup>2</sup></span><span class="e">k = <span class="frac"><span>neutrons causing fission (gen n+1)</span><span>neutrons (gen n)</span></span></span></div>'+
          '<ul class="vars"><li><b>k &lt; 1</b> sub-critical: dies out</li><li><b>k = 1</b> critical: <span class="v6">controlled</span> (reactor)</li><li><b>k &gt; 1</b> supercritical: uncontrolled (weapon)</li><li><b class="v6">Control rods</b> (Cd, B) absorb neutrons</li><li><b>Moderator</b> (water, graphite) slows neutrons so U-235 captures them</li><li><b class="v2">Energy</b> appears mainly as KE of fragments → heat</li></ul>',
        trap: '<b>Trap:</b> Energy is NOT released because "bonds break". Account for it with mass defect: products have greater binding energy per nucleon, so total rest mass decreases and E = Δmc² is released. Also: the moderator slows neutrons — it does not absorb them (that’s the control rods).',
        check: {
          q: 'One fission of uranium-235 is: '+nuc(1,0,'n')+' + '+nuc(235,92,'U')+' → '+nuc(141,56,'Ba')+' + '+nuc(92,36,'Kr')+' + 3'+nuc(1,0,'n')+'<br>Masses: U-235 = 235.0439 u, Ba-141 = 140.9144 u, Kr-92 = 91.9262 u, n = 1.00867 u.<br>(a) Calculate the energy released in MeV. (3 marks)<br>(b) Explain how a reactor keeps this chain reaction controlled. (2 marks)',
          marks: 5,
          steps: [
            'Mass before = 235.0439 + 1.00867 = 236.05257 u',
            'Mass after = 140.9144 + 91.9262 + 3(1.00867) = 235.86661 u ⇒ Δm = 0.18596 u',
            'E = 0.18596 u × 931.5 MeV u⁻¹ = <b>173 MeV</b> (released as KE of fragments and neutrons)',
            '(b) Each fission releases ~2–3 neutrons. Control rods (cadmium/boron) absorb excess neutrons so on average exactly one neutron per fission causes another fission (k = 1); a moderator slows neutrons so they are readily captured by U-235. Rods are inserted further to reduce power.'
          ],
          criteria: [['Correct mass before and after', 1], ['Correct mass defect', 1], ['Correct energy ≈ 173 MeV', 1], ['Identifies that control rods absorb neutrons', 1], ['Links to keeping one fission-causing neutron per fission (k = 1)', 1]]
        }
      },
      /* ---------- 4. conservation in transmutations ---------- */
      {
        id: 'p8b-t1-4', title: 'Conservation of mass–energy in transmutations',
        syllabus: 'analyse relationships that represent conservation of mass-energy in spontaneous and artificial nuclear transmutations, including alpha decay, beta decay, nuclear fission and nuclear fusion',
        intuition: '<p>In every nuclear reaction the nucleon number A and the charge Z balance on both sides — but the rest mass does not quite balance. If the products have less mass, the "missing" mass became kinetic energy (spontaneous, exothermic). If they have more mass, the incoming particle had to supply that energy (artificial transmutation, e.g. Rutherford’s first one).</p>',
        visual: { init: function(root, H){
          var s = H.svg(root, 720, 360), g = H.svgEl(s,'g');
          var c = H.controls(root);
          var R = {
            alpha: {name:'α decay (spontaneous)', L:[[226,88,'Ra',226.0254]], Rr:[[222,86,'Rn',222.0176],[4,2,'He',4.0026]]},
            beta:  {name:'β⁻ decay (spontaneous)', L:[[14,6,'C',14.003242]], Rr:[[14,7,'N',14.003074],[0,-1,'e',0],[0,0,'ν̄',0]], note:'atomic masses used: electron mass is already counted in N atom'},
            fission:{name:'fission (induced)', L:[[1,0,'n',1.00867],[235,92,'U',235.0439]], Rr:[[141,56,'Ba',140.9144],[92,36,'Kr',91.9262],[3,0,'3n',3.02601]]},
            fusion:{name:'fusion D–T', L:[[2,1,'H',2.014102],[3,1,'H',3.016049]], Rr:[[4,2,'He',4.002603],[1,0,'n',1.008665]]},
            art:   {name:'artificial: Rutherford 1919', L:[[14,7,'N',14.003074],[4,2,'He',4.002603]], Rr:[[17,8,'O',16.999131],[1,1,'H',1.007825]]}
          };
          var tg = H.toggle(c, {label:'Reaction', options:[{value:'alpha',label:'α decay'},{value:'beta',label:'β⁻ decay'},{value:'fission',label:'Fission'},{value:'fusion',label:'Fusion'},{value:'art',label:'Artificial'}], value:'alpha', onChange:draw});
          var ro = H.readout(root);
          function sum(arr, i){ return arr.reduce(function(a,b){ return a + (b[2]==='3n' && i<2 ? (i===0?3:0) : b[i]); }, 0); }
          function species(x, y, sp){
            var A = sp[2]==='3n'?1:sp[0], pre = sp[2]==='3n'?'3':'', sym = sp[2]==='3n'?'n':sp[2];
            T(g, x, y, pre, H.colors.fg, 26, 'end', 600);
            T(g, x+2, y-16, String(A), H.colors.c1, 13); T(g, x+2, y+6, String(sp[1]), H.colors.c4, 13);
            T(g, x+26, y, sym, H.colors.fg, 26, 'start', 600);
            return x + 26 + 18*sym.length + 14;
          }
          function draw(){
            H.clear(g); var r = R[tg.value];
            T(g, 360, 30, r.name, H.colors.fg2, 15, 'middle', 600);
            var x = 60;
            r.L.forEach(function(sp, i){ if (i){ T(g, x, 92, '+', H.colors.fg2, 22); x += 26; } x = species(x, 92, sp); });
            T(g, x, 92, '→', H.colors.fg, 24); x += 40;
            r.Rr.forEach(function(sp, i){ if (i){ T(g, x, 92, '+', H.colors.fg2, 22); x += 26; } x = species(x, 92, sp); });
            var AL = sum(r.L,0), AR = sum(r.Rr,0), ZL = r.L.reduce(function(a,b){return a+b[1];},0), ZR = r.Rr.reduce(function(a,b){return a+b[1];},0);
            T(g, 60, 140, 'Σ A (nucleons): '+AL+' → '+AR+(AL===AR?'  ✓ conserved':''), H.colors.c1, 14);
            T(g, 380, 140, 'Σ Z (charge): '+ZL+' → '+ZR+(ZL===ZR?'  ✓ conserved':''), H.colors.c4, 14);
            var mL = r.L.reduce(function(a,b){return a+b[3];},0), mR = r.Rr.reduce(function(a,b){return a+b[3];},0), dm = mL - mR;
            // bars: show zoomed top portion
            var base = Math.min(mL, mR) - Math.max(Math.abs(dm)*1.5, 1e-4), scale = 150/(Math.max(mL,mR)-base);
            var y0 = 330;
            H.svgEl(g,'rect',{x:180,y:y0-(mL-base)*scale,width:110,height:(mL-base)*scale,fill:H.colors.c1,opacity:0.8});
            H.svgEl(g,'rect',{x:430,y:y0-(mR-base)*scale,width:110,height:(mR-base)*scale,fill:H.colors.c3,opacity:0.8});
            T(g, 235, y0+20, 'mass before', H.colors.fg2, 12, 'middle'); T(g, 485, y0+20, 'mass after', H.colors.fg2, 12, 'middle');
            T(g, 235, y0-(mL-base)*scale-6, mL.toFixed(6)+' u', H.colors.c1, 12, 'middle'); T(g, 485, y0-(mR-base)*scale-6, mR.toFixed(6)+' u', H.colors.c3, 12, 'middle');
            H.svgEl(g,'line',{x1:170,y1:y0,x2:560,y2:y0,stroke:H.colors.line2});
            T(g, 600, 230, 'Δm = '+dm.toFixed(6)+' u', H.colors.c4, 13, 'middle', 600);
            T(g, 600, 252, (dm>0?'released: ':'absorbed: ')+Math.abs(dm*U).toFixed(2)+' MeV', H.colors.c2, 13, 'middle', 600);
            T(g, 600, 290, 'bars zoomed: axis starts', H.colors.muted, 11, 'middle'); T(g, 600, 305, 'near '+base.toFixed(3)+' u', H.colors.muted, 11, 'middle');
            ro.innerHTML = 'Δm = m<sub>before</sub> − m<sub>after</sub> = <b class="v4">'+dm.toFixed(6)+' u</b> → E = Δm × 931.5 MeV/u = <b class="v2">'+(dm*U).toFixed(2)+' MeV</b> '+(dm>0?'(exothermic: appears as KE of products)':'(endothermic: incoming α must supply ≥ this KE)')+(r.note?'<br><small>'+r.note+'</small>':'');
          }
          draw();
        } },
        formula: '<div class="eq"><span class="e">Σ<span class="v1">A</span><sub>before</sub> = Σ<span class="v1">A</span><sub>after</sub></span><span class="e">Σ<span class="v4">Z</span><sub>before</sub> = Σ<span class="v4">Z</span><sub>after</sub></span><span class="e">Σm<sub>before</sub>c<sup>2</sup> + K<sub>before</sub> = Σm<sub>after</sub>c<sup>2</sup> + K<sub>after</sub></span><span class="e"><span class="v2">E</span> = <span class="v4">Δm</span>c<sup>2</sup></span></div>'+
          '<ul class="vars"><li><b class="v1">A</b> mass (nucleon) number</li><li><b class="v4">Z</b> atomic (charge) number</li><li><b class="v4">Δm</b> mass defect = m<sub>before</sub> − m<sub>after</sub></li><li><b class="v2">E</b> energy released (Δm &gt; 0) or required (Δm &lt; 0)</li><li>1 u = 1.661 × 10⁻²⁷ kg = 931.5 MeV/c²</li></ul>',
        trap: '<b>Trap:</b> "Mass is conserved" is wrong — <i>nucleon number</i> and <i>charge</i> are conserved, while rest mass is converted to energy. Say "mass–energy is conserved". In β decay write the antineutrino: without it energy and momentum would appear not to be conserved.',
        check: {
          q: 'Consider: (i) '+nuc(226,88,'Ra')+' → X + '+nuc(4,2,'He')+' &nbsp; (ii) '+nuc(14,7,'N')+' + '+nuc(4,2,'He')+' → '+nuc(17,8,'O')+' + Y<br>(a) Identify X and Y, showing conservation. (2 marks)<br>(b) In (ii) the products have 0.001279 u <i>more</i> mass than the reactants. Explain how this reaction is consistent with conservation of mass–energy, and calculate the minimum energy involved. (2 marks)',
          marks: 4,
          steps: [
            '(i) A: 226 = A<sub>X</sub> + 4 ⇒ 222; Z: 88 = Z<sub>X</sub> + 2 ⇒ 86 ⇒ X = '+nuc(222,86,'Rn')+' (radon-222).',
            '(ii) A: 14 + 4 = 17 + A<sub>Y</sub> ⇒ 1; Z: 7 + 2 = 8 + Z<sub>Y</sub> ⇒ 1 ⇒ Y = '+nuc(1,1,'H')+' (a proton).',
            '(b) E = Δmc² = 0.001279 × 931.5 = <b>1.19 MeV</b>. The products’ extra rest mass must come from the kinetic energy of the incoming α particle.',
            'So total (rest-mass energy + kinetic energy) is the same before and after: the α must carry at least 1.19 MeV (more in practice, to conserve momentum and overcome Coulomb repulsion).'
          ],
          criteria: [['Correctly identifies X as radon-222 with A and Z balanced', 1], ['Correctly identifies Y as a proton with A and Z balanced', 1], ['Calculates 1.19 MeV', 1], ['Explains that kinetic energy of the incident α is converted to rest mass', 1]]
        }
      },
      /* ---------- 5. fusion & BE curve ---------- */
      {
        id: 'p8b-t1-5', title: 'Fusion and the binding energy curve',
        syllabus: 'account for the release of energy in the process of nuclear fusion',
        intuition: '<p>Binding energy per nucleon measures how tightly each nucleon is held. Light nuclei sit low on the curve, so joining them (fusion) makes a more tightly bound product — mass drops and energy is released. Heavy nuclei are past the peak at iron-56, so they release energy by splitting instead. Fusion needs huge temperatures so nuclei overcome their electrostatic repulsion and get close enough for the strong force.</p>',
        visual: { init: function(root, H){
          var cv = H.canvas(root, 720, 360), ctx = cv.ctx;
          var c = H.controls(root);
          var sl = H.slider(c, {label:'Mass number <span class="v1">A</span>', min:2, max:240, step:1, value:4, color:H.colors.c1, onInput:draw});
          var ro = H.readout(root);
          var pts = [[2,1.112,'²H'],[3,2.827,'³H'],[3,2.573,'³He'],[4,7.074,'⁴He'],[6,5.332,'⁶Li'],[7,5.606,'⁷Li'],[9,6.463,'⁹Be'],[12,7.680,'¹²C'],[16,7.976,'¹⁶O'],[20,8.032,''],[56,8.790,'⁵⁶Fe'],[62,8.795,''],[90,8.71,''],[120,8.51,''],[141,8.33,'¹⁴¹Ba'],[92,8.69,''],[208,7.87,'²⁰⁸Pb'],[235,7.59,'²³⁵U'],[238,7.57,'²³⁸U']];
          var tbl = [[2,1.112],[3,2.7],[4,7.074],[6,5.332],[7,5.606],[9,6.463],[12,7.68],[16,7.976],[20,8.03],[24,8.26],[28,8.45],[32,8.49],[40,8.55],[48,8.67],[56,8.79],[62,8.795],[80,8.71],[100,8.6],[120,8.51],[140,8.38],[160,8.25],[180,8.1],[200,7.92],[208,7.87],[220,7.77],[235,7.59],[240,7.56]];
          function ba(A){ for (var i=0;i<tbl.length-1;i++){ if (A>=tbl[i][0] && A<=tbl[i+1][0]) return H.lerp(tbl[i][1], tbl[i+1][1], (A-tbl[i][0])/(tbl[i+1][0]-tbl[i][0])); } return tbl[tbl.length-1][1]; }
          function draw(){
            cv.clear();
            var ax = H.axes(cv, {x0:0,x1:240,y0:0,y1:10,xticks:8,yticks:5,xlabel:'mass number A',ylabel:'binding energy per nucleon (MeV)'});
            ctx.fillStyle = '#e3622b18'; ctx.fillRect(ax.X(0), ax.Y(10), ax.X(56)-ax.X(0), ax.Y(0)-ax.Y(10));
            ctx.fillStyle = '#4c8bf518'; ctx.fillRect(ax.X(56), ax.Y(10), ax.X(240)-ax.X(56), ax.Y(0)-ax.Y(10));
            txt(ctx,'FUSION releases energy →', ax.X(4), ax.Y(9.6), H.colors.c2, 12, 'left', '600');
            txt(ctx,'← FISSION releases energy', ax.X(236), ax.Y(9.6), H.colors.c1, 12, 'right', '600');
            ctx.save(); ctx.strokeStyle = H.colors.c3; ctx.lineWidth = 2.5; ctx.beginPath();
            for (var A=2; A<=240; A++){ var x = ax.X(A), y = ax.Y(ba(A)); if (A===2) ctx.moveTo(x,y); else ctx.lineTo(x,y); } ctx.stroke(); ctx.restore();
            pts.forEach(function(p){ ctx.fillStyle = H.colors.fg2; ctx.beginPath(); ctx.arc(ax.X(p[0]), ax.Y(p[1]), 3, 0, 7); ctx.fill(); if (p[2]) txt(ctx, p[2], ax.X(p[0])+5, ax.Y(p[1])+(p[0]<10?12:-6), H.colors.muted, 11); });
            ctx.setLineDash([4,4]); ctx.strokeStyle = H.colors.c5; ctx.beginPath(); ctx.moveTo(ax.X(56), ax.Y(0)); ctx.lineTo(ax.X(56), ax.Y(8.79)); ctx.stroke(); ctx.setLineDash([]);
            txt(ctx,'peak ≈ Fe-56/Ni-62 (most stable)', ax.X(60), ax.Y(9.25), H.colors.c5, 11);
            // fusion arrow: 2H + 3H -> 4He
            H.ctxArrow(ctx, ax.X(2.5)+4, ax.Y(2.0), ax.X(4)+2, ax.Y(6.8), H.colors.c2, 2, 8);
            H.ctxArrow(ctx, ax.X(232), ax.Y(7.2), ax.X(122), ax.Y(8.1), H.colors.c1, 2, 8);
            var a = sl.value, b = ba(a);
            ctx.fillStyle = H.colors.c1; ctx.beginPath(); ctx.arc(ax.X(a), ax.Y(b), 6, 0, 7); ctx.fill();
            var where = a < 56 ? 'left of the peak: fusing into larger nuclei raises B/A → energy released' : (a <= 62 ? 'at the peak: neither fusion nor fission releases energy' : 'right of the peak: splitting into mid-mass nuclei raises B/A → energy released');
            ro.innerHTML = 'A = '+a+': B/A ≈ <b class="v3">'+b.toFixed(2)+' MeV</b>, total binding energy ≈ <b>'+H.fmt(a*b,3)+' MeV</b> — '+where+'.<br>Example: ²H (1.11) + ³H (2.83) → ⁴He (7.07): ΔE ≈ 4×7.07 − (2×1.11 + 3×2.83) ≈ <b class="v2">17.6 MeV</b>';
          }
          draw();
        } },
        formula: '<div class="eq"><span class="e">'+nuc(2,1,'H')+' + '+nuc(3,1,'H')+' → '+nuc(4,2,'He')+' + '+nuc(1,0,'n')+' + <span class="v2">17.6 MeV</span></span><span class="e"><span class="v2">E</span><sub>released</sub> = ΣE<sub>B, products</sub> − ΣE<sub>B, reactants</sub> = <span class="v4">Δm</span>c<sup>2</sup></span></div>'+
          '<ul class="vars"><li><b class="v3">B/A</b> binding energy per nucleon (curve)</li><li><b class="v2">E</b> energy released</li><li><b class="v4">Δm</b> decrease in rest mass</li><li><b>Sun</b>: proton–proton chain, 4 ¹H → ⁴He + 2e⁺ + 2ν + 26.7 MeV</li><li>Needs T ~10⁷–10⁸ K to overcome Coulomb barrier</li></ul>',
        trap: '<b>Trap:</b> Products with <i>higher</i> binding energy have <i>lower</i> mass — binding energy is energy you must ADD to pull a nucleus apart, not energy "stored inside it". Fusion beyond iron-56 absorbs energy (2025 syllabus note: iron-group limit).',
        check: {
          q: 'Deuterium nuclei can fuse: '+nuc(2,1,'H')+' + '+nuc(2,1,'H')+' → '+nuc(3,2,'He')+' + '+nuc(1,0,'n')+'<br>Masses: ²H = 2.014102 u, ³He = 3.016029 u, n = 1.008665 u.<br>(a) Calculate the energy released in MeV. (2 marks)<br>(b) Using the binding energy per nucleon curve, explain why fusing two light nuclei releases energy, but fusing two nuclei heavier than iron does not. (2 marks)',
          marks: 4,
          steps: [
            'Δm = 2(2.014102) − (3.016029 + 1.008665) = 4.028204 − 4.024694 = 0.003510 u',
            'E = 0.003510 × 931.5 = <b>3.27 MeV</b>',
            '(b) For light nuclei B/A rises steeply with A, so the product is more tightly bound: total binding energy increases, rest mass decreases, and the difference is released (E = Δmc²).',
            'Beyond the peak at Fe-56, B/A decreases with A, so a fused product would be less tightly bound — energy must be supplied, so no net energy is released.'
          ],
          criteria: [['Correct mass defect', 1], ['Correct energy 3.27 MeV', 1], ['Links increase in binding energy per nucleon to energy release for light nuclei', 1], ['Explains decreasing B/A past iron means energy must be absorbed', 1]]
        }
      },
      /* ---------- 6. mass defect calculator ---------- */
      {
        id: 'p8b-t1-6', title: 'Mass defect, binding energy & E = mc²',
        syllabus: 'predict quantitatively the energy released in nuclear decays or transmutations, including nuclear fission and nuclear fusion, by applying: the law of conservation of energy, mass defect, binding energy, Einstein’s mass–energy equivalence relationship E = mc²',
        intuition: '<p>Weigh the separate protons and neutrons, then weigh the assembled nucleus: the nucleus is lighter. That missing mass (the mass defect) is the binding energy — the energy given out when the nucleus formed, and the energy you would need to tear it apart. Any reaction’s energy is just the mass decrease × c².</p>',
        visual: { init: function(root, H){
          var s = H.svg(root, 720, 360), g = H.svgEl(s,'g');
          var c = H.controls(root);
          var mp = 1.007276, mn = 1.008665;
          var D = { he:['He',4,2,4.001506], c:['C',12,6,11.996709], o:['O',16,8,15.990528], fe:['Fe',56,26,55.920662], u:['U',235,92,234.993422] };
          var tg = H.toggle(c, {label:'Nucleus', options:[{value:'he',label:'⁴He'},{value:'c',label:'¹²C'},{value:'o',label:'¹⁶O'},{value:'fe',label:'⁵⁶Fe'},{value:'u',label:'²³⁵U'}], value:'he', onChange:draw});
          var ro = H.readout(root);
          function draw(){
            H.clear(g); var d = D[tg.value], A = d[1], Z = d[2], N = A - Z, mN = d[3];
            var mParts = Z*mp + N*mn, dm = mParts - mN;
            // nucleon cluster (left)
            var n = Math.min(A, 60), cx = 110, cy = 170;
            for (var i=0;i<n;i++){ var r = 9.5*Math.sqrt(i), a = i*2.4; H.svgEl(g,'circle',{cx:cx+r*Math.cos(a), cy:cy+r*Math.sin(a), r:7, fill: i < n*Z/A ? H.colors.c4 : H.colors.c1, stroke:'#0f141d','stroke-width':1}); }
            T(g, cx, 300, Z+' p + '+N+' n'+(A>60?' (not all drawn)':''), H.colors.fg2, 12, 'middle');
            T(g, cx, 40, '●', H.colors.c4, 13, 'end'); T(g, cx+2, 40, 'proton', H.colors.fg2, 12); T(g, cx, 58, '●', H.colors.c1, 13, 'end'); T(g, cx+2, 58, 'neutron', H.colors.fg2, 12);
            // balance bars (zoomed)
            var base = mN - dm*0.6, sc = 220/(mParts-base), y0 = 310;
            H.svgEl(g,'rect',{x:300,y:y0-(mParts-base)*sc,width:120,height:(mParts-base)*sc,fill:H.colors.c1,opacity:0.75});
            H.svgEl(g,'rect',{x:480,y:y0-(mN-base)*sc,width:120,height:(mN-base)*sc,fill:H.colors.c3,opacity:0.75});
            H.svgEl(g,'line',{x1:290,y1:y0,x2:620,y2:y0,stroke:H.colors.line2});
            T(g, 360, y0+20, 'Zmₚ + Nmₙ', H.colors.c1, 13, 'middle'); T(g, 540, y0+20, 'm(nucleus)', H.colors.c3, 13, 'middle');
            T(g, 360, y0-(mParts-base)*sc-8, mParts.toFixed(6)+' u', H.colors.fg2, 12, 'middle'); T(g, 540, y0-(mN-base)*sc-8, mN.toFixed(6)+' u', H.colors.fg2, 12, 'middle');
            var yt = y0-(mParts-base)*sc, yb = y0-(mN-base)*sc;
            H.svgEl(g,'line',{x1:470,y1:yt,x2:620,y2:yt,stroke:H.colors.c4,'stroke-dasharray':'4 3'});
            H.arrow(g, 610, yt, 610, yb, H.colors.c4, 2, {double:true});
            T(g, 626, (yt+yb)/2+4, 'Δm', H.colors.c4, 15, 'start', 700);
            T(g, 450, 340, 'vertical scale zoomed: bars start at '+base.toFixed(3)+' u', H.colors.muted, 11, 'middle');
            var E = dm*U, kg = dm*1.661e-27, J = kg*9e16;
            ro.innerHTML = '<span class="v4">Δm</span> = '+Z+'(1.007276) + '+N+'(1.008665) − '+mN.toFixed(6)+' = <b class="v4">'+dm.toFixed(6)+' u</b> = '+H.fmt(kg,4)+' kg<br><span class="v2">E<sub>B</sub></span> = Δmc² = '+H.fmt(kg,4)+' × (3.00×10⁸)² = <b class="v2">'+H.fmt(J,3)+' J</b> = <b class="v2">'+E.toFixed(1)+' MeV</b> &nbsp;·&nbsp; per nucleon: <b class="v3">'+(E/A).toFixed(2)+' MeV</b>';
          }
          draw();
        } },
        formula: '<div class="eq"><span class="e"><span class="v4">Δm</span> = (Z<span class="v1">m<sub>p</sub></span> + N<span class="v1">m<sub>n</sub></span>) − <span class="v3">m<sub>nucleus</sub></span></span><span class="e"><span class="v2">E</span> = <span class="v4">m</span>c<sup>2</sup></span><span class="e"><span class="frac"><span><span class="v2">E<sub>B</sub></span></span><span>A</span></span> = binding energy per nucleon</span></div>'+
          '<ul class="vars"><li><b class="v4">Δm</b> mass defect (kg in E = mc², or u × 931.5 MeV)</li><li><b class="v1">m<sub>p</sub>, m<sub>n</sub></b> 1.673 × 10⁻²⁷ kg, 1.675 × 10⁻²⁷ kg</li><li><b class="v3">m<sub>nucleus</sub></b> measured nuclear mass</li><li><b class="v2">E<sub>B</sub></b> binding energy</li><li>c = 3.00 × 10⁸ m s⁻¹; 1 MeV = 1.602 × 10⁻¹³ J</li><li>Reaction energy: E = (Σm<sub>reactants</sub> − Σm<sub>products</sub>)c²</li></ul>',
        trap: '<b>Trap:</b> Don’t mix units — either convert u → kg (×1.661 × 10⁻²⁷) and use c² to get joules, or multiply u by 931.5 to get MeV directly; never multiply 931.5 MeV by c². Keep at least 5–6 significant figures in masses: the defect is a tiny difference of big numbers.',
        check: {
          q: 'The nucleus of lithium-7 (3 protons, 4 neutrons) has a mass of 7.014356 u. Mass of proton = 1.007276 u, mass of neutron = 1.008665 u.<br>(a) Calculate the mass defect in u. (1 mark)<br>(b) Calculate the binding energy in joules using E = mc². (2 marks)<br>(c) Calculate the binding energy per nucleon in MeV. (1 mark)',
          marks: 4,
          steps: [
            '(a) Δm = 3(1.007276) + 4(1.008665) − 7.014356 = 3.021828 + 4.034660 − 7.014356 = <b>0.042132 u</b>',
            '(b) Δm = 0.042132 × 1.661 × 10⁻²⁷ = 6.998 × 10⁻²⁹ kg',
            'E = Δmc² = 6.998 × 10⁻²⁹ × (3.00 × 10⁸)² = <b>6.30 × 10⁻¹² J</b>',
            '(c) E = 0.042132 × 931.5 = 39.25 MeV; per nucleon = 39.25 / 7 = <b>5.61 MeV</b>'
          ],
          criteria: [['Correct mass defect 0.04213 u', 1], ['Converts mass defect to kg', 1], ['Correct binding energy 6.30 × 10⁻¹² J', 1], ['Correct binding energy per nucleon 5.61 MeV', 1]]
        }
      }
      ]
    },
    /* ======================= IQ5 ======================= */
    {
      id: 'p8b-t2', title: 'Deep Inside the Atom',
      iq: 'Inquiry question: How is it known that human understanding of matter is still incomplete?',
      points: [
      /* ---------- 7. evidence ---------- */
      {
        id: 'p8b-t2-1', title: 'Evidence: nucleons have structure; new particles',
        syllabus: 'analyse the evidence that suggests: that protons and neutrons are not fundamental particles; the existence of subatomic particles other than protons, neutrons and electrons',
        intuition: '<p>To see detail you need a probe whose de Broglie wavelength is smaller than the target. Very high-energy electrons (SLAC, 1968) fired at protons sometimes bounced back at large angles — like Rutherford’s gold foil, revealing three hard point-like charges (quarks) inside. Meanwhile cloud and bubble chambers, cosmic rays and accelerators kept revealing new particles (positron, muon, pions, kaons…) — a "particle zoo" no simple p-n-e model could explain.</p>',
        visual: { init: function(root, H){
          var cv = H.canvas(root, 720, 340), ctx = cv.ctx;
          var c = H.controls(root);
          var en = H.slider(c, {label:'Electron energy <span class="v2">E</span>', min:-1, max:1.4, step:0.01, value:-0.6, fmt:function(v){ return H.fmt(Math.pow(10,v),3); }, unit:'GeV', color:H.colors.c2});
          var ro = H.readout(root);
          var es = [], acc = 0, big = 0, tot = 0, cx = 400, cy = 170, R = 70;
          var quarks = [[-25,-18,'u'],[26,-12,'u'],[0,28,'d']];
          H.loop(root, function(t, dt){
            var E = Math.pow(10, en.value), lam = 1.24e-15/E; // m (hc/E with E in GeV)
            var resolved = lam < 1.7e-15;
            acc += dt; while (acc > 0.05){ acc -= 0.05; es.push({x:0, y:cy+(Math.random()-0.5)*2*R*1.1, vx:380, vy:0, done:false}); }
            es.forEach(function(e){
              e.x += e.vx*dt; e.y += e.vy*dt;
              if (!e.done && e.x > cx-10){ e.done = true; tot++; var b = e.y - cy;
                var hit = null; if (resolved) quarks.forEach(function(q){ if (Math.abs(e.y-(cy+q[1])) < 6) hit = q; });
                if (hit && Math.random()<0.8){ var ang = (Math.random()*0.6+0.5)*Math.PI*(Math.random()<0.5?1:-1); e.vx = 380*Math.cos(ang); e.vy = 380*Math.sin(ang); big++; }
                else if (Math.abs(b) < R){ var d = (resolved?0.06:0.35)*b/R; e.vy = 380*Math.sin(d); e.vx = 380*Math.cos(d); }
              }
              if (e.x>720||e.x<0||e.y<0||e.y>340) e.dead = true;
            });
            es = es.filter(function(e){ return !e.dead; });
            cv.clear();
            var gr = ctx.createRadialGradient(cx,cy,5,cx,cy,R); gr.addColorStop(0, resolved?'#3a2a4a':'#8a5ab0'); gr.addColorStop(1, '#3a2a4a00');
            ctx.fillStyle = gr; ctx.beginPath(); ctx.arc(cx,cy,R,0,7); ctx.fill();
            if (resolved) quarks.forEach(function(q){ ctx.fillStyle = q[2]==='u'? H.colors.c4 : H.colors.c3; ctx.beginPath(); ctx.arc(cx+q[0], cy+q[1], 7, 0, 7); ctx.fill(); txt(ctx, q[2], cx+q[0], cy+q[1]+4, '#0f141d', 11, 'center', '700'); });
            else txt(ctx, 'proton looks like a smooth blob', cx, cy+R+22, H.colors.muted, 12, 'center');
            es.forEach(function(e){ ctx.fillStyle = H.colors.c2; ctx.beginPath(); ctx.arc(e.x,e.y,2.2,0,7); ctx.fill(); });
            // wavelength bar
            var lpx = Math.min(300, lam/1.7e-15*2*R);
            ctx.strokeStyle = H.colors.c2; ctx.lineWidth = 2; ctx.beginPath(); for (var x=0;x<=lpx;x+=2){ var y = 310 + 8*Math.sin(x/lpx*2*Math.PI); if (x) ctx.lineTo(20+x,y); else ctx.moveTo(20,y); } ctx.stroke();
            txt(ctx, 'electron λ (to scale with proton)', 20, 290, H.colors.c2, 11);
            ctx.strokeStyle = H.colors.c6; ctx.beginPath(); ctx.moveTo(cx-R, 330); ctx.lineTo(cx+R, 330); ctx.stroke(); txt(ctx, 'proton ≈ 1.7 fm', cx, 325, H.colors.c6, 11, 'center');
            ro.innerHTML = '<span class="v2">λ</span> = h/p ≈ hc/E = <b class="v2">'+H.fmt(lam,3)+' m</b> vs proton diameter ≈ 1.7×10⁻¹⁵ m → '+(resolved?'<b class="v3">λ small enough to resolve internal structure: rare large-angle scattering off point-like quarks</b>':'<b>λ too large: electrons only see a smooth charge cloud (small deflections)</b>')+' &nbsp;|&nbsp; large-angle events: '+big+' / '+tot;
          });
        } },
        formula: '<div class="eq"><span class="e"><span class="v2">λ</span> = <span class="frac"><span>h</span><span>m<span class="v1">v</span></span></span> &nbsp;(ultra-relativistic: λ ≈ <span class="frac"><span>hc</span><span><span class="v2">E</span></span></span>)</span><span class="e">resolve detail ⇔ <span class="v2">λ</span> ≲ size of structure</span></div>'+
          '<table class="tbl"><tr><th>Evidence</th><th>What it showed</th></tr><tr><td>Deep inelastic e⁻–p scattering (SLAC 1968)</td><td>Large-angle scattering ⇒ 3 point-like charged constituents (partons = quarks), fractional charge</td></tr><tr><td>Proton magnetic moment ≠ point-particle value; neutron has a magnetic moment despite zero charge</td><td>Nucleons have internal charged structure</td></tr><tr><td>Anderson 1932 (cloud chamber, cosmic rays)</td><td>Positron — antimatter predicted by Dirac</td></tr><tr><td>Muon 1936, pion 1947, kaons, Λ…</td><td>Particle zoo ⇒ underlying quark model (Gell-Mann, 1964)</td></tr><tr><td>β-decay energy spectrum continuous</td><td>Neutrino (Pauli 1930; detected 1956)</td></tr></table>',
        trap: '<b>Trap:</b> Don’t just name experiments — link evidence to conclusion: large-angle scattering implies concentrated point-like charges <i>inside</i> the proton, which is why it cannot be fundamental. Higher energy → shorter λ → finer resolution is the key reason accelerators keep getting bigger.',
        check: {
          q: 'In deep inelastic scattering experiments, electrons with momentum 1.07 × 10⁻¹⁷ kg m s⁻¹ were fired at protons (diameter ≈ 1.7 × 10⁻¹⁵ m).<br>(a) Calculate the de Broglie wavelength of the electrons. (1 mark)<br>(b) Explain why such high-energy electrons were needed and how the results provided evidence that protons are not fundamental particles. (3 marks)',
          marks: 4,
          steps: [
            '(a) λ = h/p = 6.626 × 10⁻³⁴ / 1.07 × 10⁻¹⁷ = <b>6.19 × 10⁻¹⁷ m</b>',
            '(b) To resolve structure, λ must be much smaller than the target. 6.19 × 10⁻¹⁷ m ≈ 1/27 of the proton diameter, so these electrons can probe inside the proton; low-energy electrons have λ larger than a proton and only see it as a whole.',
            'Some electrons scattered through large angles with large energy loss — far more than expected for charge spread uniformly through the proton.',
            'This implies the proton contains small, point-like charged constituents (three quarks), so the proton is a composite particle, not fundamental.'
          ],
          criteria: [['Correct wavelength 6.2 × 10⁻¹⁷ m', 1], ['Relates wavelength smaller than proton to ability to resolve internal structure', 1], ['Describes large-angle/inelastic scattering result', 1], ['Concludes point-like constituents (quarks) so protons are composite', 1]]
        }
      },
      /* ---------- 8. Standard Model ---------- */
      {
        id: 'p8b-t2-2', title: 'The Standard Model of matter',
        syllabus: 'investigate the Standard Model of matter, including: quarks, and the quark composition of hadrons; leptons; fundamental forces',
        intuition: '<p>All ordinary matter is built from 12 fundamental fermions: 6 quarks (which feel the strong force and are always locked inside hadrons) and 6 leptons (electron-like particles and neutrinos). Forces act by exchanging bosons: gluons (strong), photons (electromagnetic), W and Z (weak), and the Higgs boson gives particles mass. Gravity is NOT included — one reason we know the model is incomplete.</p>',
        visual: { init: function(root, H){
          var s = H.svg(root, 720, 330), g = H.svgEl(s,'g');
          var info = H.readout(root);
          var c = H.controls(root);
          var Q = {u:2/3, d:-1/3, s:-1/3, 'ū':-2/3, 'd̄':1/3, 's̄':1/3, '—':0};
          var opts = ['u','d','s','ū','d̄','s̄','—'];
          var q1 = H.toggle(c, {label:'Quark 1', options:opts, value:'u', onChange:build});
          var q2 = H.toggle(c, {label:'Quark 2', options:opts, value:'u', onChange:build});
          var q3 = H.toggle(c, {label:'Quark 3', options:opts, value:'d', onChange:build});
          var hro = H.readout(root);
          var P = [
            ['u','up','+2/3','2.2 MeV/c²','quark, gen I',0,0,'c4'],['c','charm','+2/3','1.27 GeV/c²','quark, gen II',1,0,'c4'],['t','top','+2/3','173 GeV/c²','quark, gen III',2,0,'c4'],
            ['d','down','−1/3','4.7 MeV/c²','quark, gen I',0,1,'c4'],['s','strange','−1/3','95 MeV/c²','quark, gen II',1,1,'c4'],['b','bottom','−1/3','4.18 GeV/c²','quark, gen III',2,1,'c4'],
            ['e','electron','−1','0.511 MeV/c²','lepton, gen I',0,2,'c3'],['μ','muon','−1','106 MeV/c²','lepton, gen II',1,2,'c3'],['τ','tau','−1','1.78 GeV/c²','lepton, gen III',2,2,'c3'],
            ['ν<tspan font-size="11">e</tspan>','electron neutrino','0','&lt; 1 eV/c²','lepton, gen I',0,3,'c3'],['ν<tspan font-size="11">μ</tspan>','muon neutrino','0','&lt; 0.2 MeV/c²','lepton, gen II',1,3,'c3'],['ν<tspan font-size="11">τ</tspan>','tau neutrino','0','&lt; 18 MeV/c²','lepton, gen III',2,3,'c3'],
            ['g','gluon','0','0','carries STRONG force (colour charge) — binds quarks; residual strong force binds nucleons',3,0,'c2'],['γ','photon','0','0','carries ELECTROMAGNETIC force — infinite range',3,1,'c2'],['Z','Z boson','0','91.2 GeV/c²','carries WEAK force (neutral) — short range',3,2,'c2'],['W','W⁺/W⁻ bosons','±1','80.4 GeV/c²','carry WEAK force (charged) — cause β decay: d → u + W⁻ → u + e⁻ + ν̄',3,3,'c2'],
            ['H','Higgs boson','0','125 GeV/c²','scalar boson: interaction with the Higgs field gives fundamental particles mass (discovered LHC 2012)',4,1.5,'c5']
          ];
          var sel = null;
          function grid(){
            H.clear(g);
            T(g, 40+0*110+48, 22, 'I', H.colors.muted, 12, 'middle'); T(g, 40+1*110+48, 22, 'II', H.colors.muted, 12, 'middle'); T(g, 40+2*110+48, 22, 'III', H.colors.muted, 12, 'middle');
            T(g, 30, 100, 'QUARKS', H.colors.c4, 11, 'middle', 700).setAttribute('transform','rotate(-90 30 100)');
            T(g, 30, 250, 'LEPTONS', H.colors.c3, 11, 'middle', 700).setAttribute('transform','rotate(-90 30 250)');
            T(g, 40+3*110+48, 22, 'gauge bosons', H.colors.c2, 12, 'middle');
            P.forEach(function(p, i){
              var x = 40 + p[5]*110, y = 30 + p[6]*72, col = H.colors[p[7]];
              var r = H.svgEl(g,'rect',{x:x,y:y,width:96,height:64,rx:9,fill: sel===i? col+'33' : '#151d2b', stroke:col, 'stroke-width': sel===i?2.5:1.2, style:'cursor:pointer'});
              var t = H.svgEl(g,'text',{x:x+48,y:y+38,fill:col,'font-size':24,'text-anchor':'middle','font-weight':700,style:'pointer-events:none'}); t.innerHTML = p[0];
              T(g, x+6, y+14, p[2], H.colors.fg2, 10).setAttribute('style','pointer-events:none');
              T(g, x+48, y+56, p[1], H.colors.muted, 10, 'middle').setAttribute('style','pointer-events:none');
              r.addEventListener('click', function(){ sel = i; grid(); info.innerHTML = '<b style="color:'+col+'">'+p[1]+'</b> · charge '+p[2]+' e · mass ≈ '+p[3]+' · '+p[4]; });
            });
            T(g, 640, 300, 'click any particle', H.colors.muted, 11, 'middle');
          }
          var names = {'uud':'proton p (baryon)','udd':'neutron n (baryon)','uuu':'Δ⁺⁺ (baryon)','ddd':'Δ⁻ (baryon)','uds':'Λ⁰ or Σ⁰ (baryon)','uus':'Σ⁺ (baryon)','dds':'Σ⁻ (baryon)','uss':'Ξ⁰ (baryon)','dss':'Ξ⁻ (baryon)','sss':'Ω⁻ (baryon)','ud̄':'π⁺ (meson)','dū':'π⁻ (meson)','uū':'π⁰ (meson)','dd̄':'π⁰ (meson)','us̄':'K⁺ (meson)','sū':'K⁻ (meson)','ds̄':'K⁰ (meson)','sd̄':'K̄⁰ (meson)','ss̄':'φ (meson)','ūūd̄':'antiproton p̄','ūd̄d̄':'antineutron n̄'};
          function build(){
            var arr = [q1.value, q2.value, q3.value].filter(function(x){ return x!=='—'; });
            var anti = arr.filter(function(x){ return x.length>1; }).length, nq = arr.length - anti;
            var ch = arr.reduce(function(a,b){ return a + Q[b]; }, 0);
            var key = arr.slice().sort(function(a,b){ var o = 'uds'; return o.indexOf(a[0]) - o.indexOf(b[0]) || a.length - b.length; }).join('');
            var mkey = (nq===1 && anti===1) ? arr.filter(function(x){return x.length===1;})[0] + arr.filter(function(x){return x.length>1;})[0] : key;
            var kind = (arr.length===3 && (anti===0||anti===3)) ? 'baryon (qqq): baryon number '+(anti?'−1':'+1') : (arr.length===2 && nq===1 && anti===1) ? 'meson (qq̄): baryon number 0' : 'not colour-neutral → cannot exist freely (need qqq, q̄q̄q̄ or qq̄)';
            var nm = names[mkey] || names[key] || (kind.indexOf('not')===0 ? '—' : 'valid hadron');
            hro.innerHTML = 'Hadron builder: <b>'+arr.join(' ')+'</b> → charge = '+arr.map(function(x){ var v = Q[x]; return (v>0?'+':'−')+Math.round(Math.abs(v)*3)+'/3'; }).join(' ')+' = <b class="v4">'+(Math.abs(ch)<1e-9?'0':(ch>0?'+':'−')+Math.round(Math.abs(ch)))+' e</b> · '+kind+' · <b>'+nm+'</b>';
          }
          grid(); build();
          info.innerHTML = 'Click a particle in the grid for its charge, mass and role.';
        } },
        formula: '<div class="eq"><span class="e">p = <span class="v4">uud</span>: (+⅔)+(+⅔)+(−⅓) = +1</span><span class="e">n = <span class="v4">udd</span>: (+⅔)+(−⅓)+(−⅓) = 0</span><span class="e">β⁻ at quark level: <span class="v4">d</span> → <span class="v4">u</span> + <span class="v2">W⁻</span> → <span class="v4">u</span> + <span class="v3">e⁻</span> + <span class="v3">ν̄<sub>e</sub></span></span></div>'+
          '<table class="tbl"><tr><th>Force</th><th>Boson</th><th>Acts on</th><th>Rel. strength</th><th>Range</th></tr><tr><td>Strong</td><td class="v2">gluon</td><td>quarks (colour)</td><td>1</td><td>~10⁻¹⁵ m</td></tr><tr><td>Electromagnetic</td><td class="v2">photon</td><td>charged particles</td><td>10⁻²</td><td>∞</td></tr><tr><td>Weak</td><td class="v2">W⁺, W⁻, Z⁰</td><td>quarks &amp; leptons</td><td>10⁻⁶</td><td>~10⁻¹⁸ m</td></tr><tr><td>Gravity</td><td>(graviton? — not in SM)</td><td>mass–energy</td><td>10⁻³⁸</td><td>∞</td></tr></table>'+
          '<ul class="vars"><li><b class="v4">Quarks</b> u c t (+⅔), d s b (−⅓); never isolated (confinement)</li><li><b class="v3">Leptons</b> e, μ, τ (−1) and 3 neutrinos (0)</li><li><b>Hadrons</b> = baryons (qqq) + mesons (qq̄)</li><li><b class="v5">Higgs</b> gives mass</li></ul>',
        trap: '<b>Trap:</b> Hadrons are NOT fundamental (made of quarks); leptons ARE fundamental. Mesons are quark + <i>antiquark</i> (not two quarks). Incomplete because: no gravity, no dark matter/dark energy, neutrino masses, matter–antimatter asymmetry.',
        check: {
          q: '(a) Determine the charge of the Ω⁻ (sss) and the π⁺ (ud̄), and classify each as a baryon or meson. (2 marks)<br>(b) In β⁻ decay a neutron becomes a proton. Using the Standard Model, describe this change in terms of quarks and identify the exchange particle and force involved. (2 marks)',
          marks: 4,
          steps: [
            'Ω⁻: 3(−⅓) = −1 e; three quarks ⇒ <b>baryon</b>.',
            'π⁺: u (+⅔) + d̄ (+⅓) = +1 e; quark + antiquark ⇒ <b>meson</b>.',
            '(b) n (udd) → p (uud): one down quark changes into an up quark: d → u + W⁻.',
            'This is mediated by the W⁻ boson of the <b>weak</b> force; the W⁻ then decays: W⁻ → e⁻ + ν̄<sub>e</sub>, conserving charge and lepton number.'
          ],
          criteria: [['Correct charges for Ω⁻ and π⁺', 1], ['Correct classification baryon / meson with reason', 1], ['Describes d → u quark change', 1], ['Identifies W⁻ boson / weak interaction producing electron and antineutrino', 1]]
        }
      },
      /* ---------- 9. accelerators ---------- */
      {
        id: 'p8b-t2-3', title: 'Particle accelerators',
        syllabus: 'investigate the operation and role of particle accelerators in obtaining evidence that tests and/or validates aspects of theories, including the Standard Model of matter',
        intuition: '<p>Accelerators use electric fields to add energy and magnetic fields to steer particles in curves. Higher energy means shorter de Broglie wavelength (finer probing) and, via E = mc², enough energy to create heavy new particles in collisions. In a cyclotron the radius spirals out as speed increases; in a synchrotron the radius is fixed and the magnetic field is ramped up as the particles gain energy.</p>',
        visual: { init: function(root, H){
          var cv = H.canvas(root, 720, 360), ctx = cv.ctx;
          var c = H.controls(root);
          var mode = H.toggle(c, {label:'Machine', options:[{value:'cyc',label:'Cyclotron'},{value:'syn',label:'Synchrotron'}], value:'cyc'});
          var bs = H.slider(c, {label:'<span class="v1">B</span> (cyclotron)', min:0.5, max:2, step:0.05, value:1.5, unit:'T', color:H.colors.c1});
          var es = H.slider(c, {label:'Beam energy (synchrotron)', min:0.45, max:7, step:0.05, value:3.5, unit:'TeV', color:H.colors.c2});
          var ro = H.readout(root);
          var q = 1.602e-19, m = 1.673e-27, Rdee = 0.5, th = 0, ring = 0, pts = [];
          H.loop(root, function(t, dt){
            cv.clear();
            if (mode.value === 'cyc'){
              var B = bs.value, f = q*B/(2*Math.PI*m), vmax = q*B*Rdee/m, K = 0.5*m*vmax*vmax;
              var cx = 330, cy = 180, Rp = 150;
              // dees
              ctx.fillStyle = '#1b2638'; ctx.strokeStyle = '#3d5270'; ctx.lineWidth = 2;
              ctx.beginPath(); ctx.arc(cx-8, cy, Rp, Math.PI/2, 3*Math.PI/2); ctx.closePath(); ctx.fill(); ctx.stroke();
              ctx.beginPath(); ctx.arc(cx+8, cy, Rp, -Math.PI/2, Math.PI/2); ctx.closePath(); ctx.fill(); ctx.stroke();
              var sign = Math.sin(th) > 0 ? 1 : -1;
              txt(ctx, sign>0?'+':'−', cx-60, cy-Rp+30, sign>0?H.colors.c4:H.colors.c1, 20, 'center', '700'); txt(ctx, sign>0?'−':'+', cx+60, cy-Rp+30, sign>0?H.colors.c1:H.colors.c4, 20, 'center', '700');
              txt(ctx, '"dee"', cx-90, cy+Rp-20, H.colors.muted, 11, 'center'); txt(ctx, '"dee"', cx+90, cy+Rp-20, H.colors.muted, 11, 'center');
              txt(ctx, 'alternating E field across gap', cx, cy+Rp+22, H.colors.c5, 11, 'center');
              ctx.fillStyle = H.colors.c5+'44'; ctx.fillRect(cx-8, cy-Rp, 16, 2*Rp);
              txt(ctx, '⊗ B into page (from electromagnets above/below)', 20, 24, H.colors.c1, 12);
              // spiral: radius grows with each half turn
              th += dt*4*(B/1.5); var half = Math.floor(th/Math.PI), nh = 14;
              if (half >= nh){ th = 0; pts = []; half = 0; }
              var rr = Rp*Math.sqrt((half+1)/nh); var off = (half%2===0) ? 8 : -8;
              var x = cx + off + rr*Math.cos(th - Math.PI/2) * (half%2===0?1:1), y = cy + rr*Math.sin(th - Math.PI/2);
              x = cx + (Math.cos(th-Math.PI/2) >= 0 ? 8 : -8) + rr*Math.cos(th-Math.PI/2);
              pts.push([x,y]); if (pts.length>600) pts.shift();
              ctx.strokeStyle = H.colors.c2; ctx.lineWidth = 1.4; ctx.beginPath(); pts.forEach(function(p,i){ if (i) ctx.lineTo(p[0],p[1]); else ctx.moveTo(p[0],p[1]); }); ctx.stroke();
              ctx.fillStyle = H.colors.c2; ctx.beginPath(); ctx.arc(x,y,5,0,7); ctx.fill();
              txt(ctx, 'r = mv/qB grows as v grows', 520, 90, H.colors.c2, 13);
              txt(ctx, 'period T = 2πm/qB', 520, 115, H.colors.fg2, 13);
              txt(ctx, 'is independent of speed', 520, 135, H.colors.fg2, 13);
              txt(ctx, '→ fixed-frequency AC works', 520, 155, H.colors.fg2, 13);
              ro.innerHTML = 'Proton, dee radius 0.50 m: f = qB/2πm = <b>'+H.fmt(f/1e6,3)+' MHz</b> · v<sub>max</sub> = qBr/m = <b class="v2">'+H.fmt(vmax,3)+' m s⁻¹</b> ('+H.fmt(vmax/3e8,2)+'c) · K<sub>max</sub> = ½mv² = <b>'+H.fmt(K,3)+' J</b> = <b>'+H.fmt(K/1.602e-13,3)+' MeV</b>';
            } else {
              var E = es.value, p = E*1e12*q/3e8, rb = 2804, Bs = p/(q*rb);
              var cx2 = 330, cy2 = 185, R2 = 140;
              ctx.strokeStyle = '#2d3c55'; ctx.lineWidth = 16; ctx.beginPath(); ctx.arc(cx2, cy2, R2, 0, 7); ctx.stroke();
              for (var i=0;i<16;i++){ var a = i/16*2*Math.PI; ctx.save(); ctx.translate(cx2+R2*Math.cos(a), cy2+R2*Math.sin(a)); ctx.rotate(a); ctx.fillStyle = H.colors.c1; ctx.globalAlpha = 0.35+0.65*Bs/8.5; ctx.fillRect(-9,-12,18,24); ctx.restore(); }
              ctx.fillStyle = H.colors.c5; ctx.fillRect(cx2-8, cy2-R2-14, 16, 28); txt(ctx, 'RF cavity (E field adds energy)', cx2, cy2-R2-22, H.colors.c5, 11, 'center');
              txt(ctx, 'bending dipole magnets', cx2+R2+20, cy2+4, H.colors.c1, 11);
              ring += dt*2.2;
              [0, Math.PI].forEach(function(o, k){ var a2 = (k?-1:1)*ring + o; ctx.fillStyle = k? H.colors.c3 : H.colors.c2; ctx.beginPath(); ctx.arc(cx2+R2*Math.cos(a2), cy2+R2*Math.sin(a2), 6, 0, 7); ctx.fill(); });
              ctx.fillStyle = H.colors.c4; ctx.beginPath(); ctx.arc(cx2-R2, cy2, 10, 0, 7); ctx.fill(); txt(ctx, 'detector: beams collide', cx2-R2-14, cy2+28, H.colors.c4, 11, 'right');
              txt(ctx, 'fixed radius:', 540, 80, H.colors.fg2, 13); txt(ctx, 'B = p/(qr) must RISE', 540, 100, H.colors.c1, 13); txt(ctx, 'as energy increases', 540, 120, H.colors.fg2, 13);
              ctx.fillStyle = '#1b2638'; ctx.fillRect(560, 150, 30, 160); ctx.fillStyle = H.colors.c1; var bh = 160*Math.min(1,Bs/8.5); ctx.fillRect(560, 310-bh, 30, bh); txt(ctx, 'B', 575, 326, H.colors.c1, 12, 'center');
              ro.innerHTML = 'LHC-style ring, bending radius ≈ 2.80 km: p ≈ E/c = '+H.fmt(p,3)+' kg m s⁻¹ → required <span class="v1">B</span> = p/(qr) = <b class="v1">'+Bs.toFixed(2)+' T</b> (superconducting magnets). Collision energy '+(2*E).toFixed(1)+' TeV ≫ 125 GeV needed to make a Higgs boson.';
            }
          });
        } },
        formula: '<div class="eq"><span class="e">F = q<span class="v2">v</span><span class="v1">B</span> sin θ = <span class="frac"><span>m<span class="v2">v</span><sup>2</sup></span><span>r</span></span> &nbsp;⇒&nbsp; r = <span class="frac"><span>m<span class="v2">v</span></span><span>q<span class="v1">B</span></span></span></span><span class="e">W = q<span class="v5">V</span> (energy gained per gap crossing)</span><span class="e">E = mc<sup>2</sup></span></div>'+
          '<table class="tbl"><tr><th>Discovery / test</th><th>Machine</th><th>Supports</th></tr><tr><td>Quark structure (deep inelastic scattering, 1968)</td><td>SLAC linear accelerator</td><td>quark model</td></tr><tr><td>Charm (J/ψ, 1974), bottom (1977), top (1995)</td><td>SLAC/BNL, Fermilab</td><td>3 generations of quarks</td></tr><tr><td>W and Z bosons (1983)</td><td>CERN SPS proton–antiproton collider</td><td>electroweak theory</td></tr><tr><td>Higgs boson (2012)</td><td>CERN LHC (synchrotron)</td><td>mass mechanism — last SM piece</td></tr></table>',
        trap: '<b>Trap:</b> The magnetic field does NO work on the particles (force ⊥ velocity) — only the electric field across the gap/RF cavity increases their kinetic energy. The B field only bends the path. Also: colliding beams (head-on) make far more energy available for new particles than fixed targets.',
        check: {
          q: 'A cyclotron accelerates protons in a magnetic field of 1.5 T. The maximum radius of the path is 0.50 m.<br>(a) Show that the speed of the protons on leaving is about 7.2 × 10⁷ m s⁻¹. (2 marks)<br>(b) Calculate their kinetic energy in MeV. (1 mark)<br>(c) Explain how particle accelerators have provided evidence that validates the Standard Model. (2 marks)',
          marks: 5,
          steps: [
            '(a) The magnetic force provides the centripetal force: qvB = mv²/r ⇒ v = qBr/m',
            'v = (1.602 × 10⁻¹⁹)(1.5)(0.50) / 1.673 × 10⁻²⁷ = <b>7.18 × 10⁷ m s⁻¹</b>',
            '(b) K = ½mv² = 0.5 × 1.673 × 10⁻²⁷ × (7.18 × 10⁷)² = 4.31 × 10⁻¹² J ÷ 1.602 × 10⁻¹³ J MeV⁻¹ = <b>26.9 MeV</b> (v ≈ 0.24c, so non-relativistic is a reasonable approximation)',
            '(c) Accelerators give particles very high energies so that (i) their short de Broglie wavelength probes inside nucleons (SLAC: quarks) and (ii) collision energy converts to mass (E = mc²), creating massive particles predicted by the Standard Model.',
            'E.g. W and Z bosons detected at CERN in 1983 at the predicted masses, and the Higgs boson at the LHC in 2012 (~125 GeV/c²) — confirming predictions of the model.'
          ],
          criteria: [['Equates magnetic force to centripetal force', 1], ['Correct speed ≈ 7.2 × 10⁷ m s⁻¹', 1], ['Correct kinetic energy ≈ 27 MeV', 1], ['Explains high energy enables probing structure or creating massive particles via E = mc²', 1], ['Gives a specific example of a predicted particle discovered (e.g. W/Z, Higgs, top quark)', 1]]
        }
      }
      ]
    }
    ]
  });
})();
