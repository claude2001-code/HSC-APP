(function(){
  var C = 3.00e8;
  function wlRGB(nm, a){
    var r=0,g=0,b=0;
    if (nm>=380&&nm<440){ r=-(nm-440)/60; b=1; }
    else if (nm<490){ g=(nm-440)/50; b=1; }
    else if (nm<510){ g=1; b=-(nm-510)/20; }
    else if (nm<580){ r=(nm-510)/70; g=1; }
    else if (nm<645){ r=1; g=-(nm-645)/65; }
    else if (nm<=780){ r=1; }
    var f = 1; if (nm<420) f = 0.3+0.7*(nm-380)/40; else if (nm>700) f = 0.3+0.7*(780-nm)/80;
    if (nm<380||nm>780) f=0;
    function c(x){ return Math.round(255*Math.pow(Math.max(0,x)*f,0.8)); }
    return 'rgba('+c(r)+','+c(g)+','+c(b)+','+(a==null?1:a)+')';
  }
  function planck(nm, T){ var l = nm*1e-9; return 1/(Math.pow(l,5)*(Math.exp(1.4388e-2/(l*T))-1)); }
  var LINES = {
    H:[[656.3,1],[486.1,0.6],[434.0,0.4],[410.2,0.3]],
    He:[[706.5,0.4],[667.8,0.6],[587.6,1],[501.6,0.5],[492.2,0.3],[471.3,0.3],[447.1,0.6]],
    Na:[[589.0,1],[589.6,0.9],[568.8,0.15],[498.3,0.1]],
    Hg:[[404.7,0.5],[435.8,1],[546.1,1],[577.0,0.6],[579.1,0.6]],
    Ne:[[585.2,0.6],[614.3,0.6],[640.2,1],[650.7,0.6],[692.9,0.4],[703.2,0.5]]
  };
  var SUNLINES = [[393.4,1],[396.8,1],[430.8,0.6],[486.1,0.7],[518.4,0.6],[527.0,0.5],[589.0,0.8],[589.6,0.8],[656.3,0.9]];
  /* spectrum bar: mode 'emission' | 'absorption' | 'continuous'; lines [[nm,strength,width]] */
  function specBar(ctx, x, y, w, h, l0, l1, mode, lines, cont){
    var px = function(nm){ return x + (nm-l0)/(l1-l0)*w; };
    ctx.save();
    ctx.fillStyle = '#05070b'; ctx.fillRect(x,y,w,h);
    if (mode!=='emission'){
      for (var i=0;i<w;i++){ var nm = l0+(l1-l0)*i/w; var a = cont? cont(nm):1; ctx.fillStyle = wlRGB(nm, a); ctx.fillRect(x+i,y,1.2,h); }
    }
    (lines||[]).forEach(function(L){
      var lw = L[2]||2;
      if (mode==='emission'){ ctx.fillStyle = wlRGB(L[0], Math.min(1,0.25+L[1])); ctx.fillRect(px(L[0])-lw/2,y,lw,h); }
      else if (mode==='absorption'){ ctx.fillStyle = 'rgba(0,0,0,'+Math.min(0.95,0.35+0.6*L[1])+')'; ctx.fillRect(px(L[0])-lw/2,y,lw,h); }
    });
    ctx.strokeStyle = '#2a3547'; ctx.strokeRect(x,y,w,h);
    ctx.fillStyle = H0().colors.muted; ctx.font='10px system-ui,sans-serif'; ctx.textAlign='center';
    for (var t=Math.ceil(l0/50)*50; t<=l1; t+=50){ ctx.fillRect(px(t),y+h,1,4); ctx.fillText(t, px(t), y+h+14); }
    ctx.restore();
    return px;
  }
  function H0(){ return HSC.H; }
  function txt(ctx, s, x, y, col, size, align){ ctx.save(); ctx.fillStyle=col; ctx.font=(size||12)+'px system-ui,sans-serif'; ctx.textAlign=align||'left'; ctx.fillText(s,x,y); ctx.restore(); }
  function line(ctx,x1,y1,x2,y2,col,w,dash){ ctx.save(); ctx.strokeStyle=col; ctx.lineWidth=w||1.5; if(dash) ctx.setLineDash(dash); ctx.beginPath(); ctx.moveTo(x1,y1); ctx.lineTo(x2,y2); ctx.stroke(); ctx.restore(); }

  HSC.registerModule({
    subject:'physics', id:'p7', title:'Module 7: The Nature of Light', order:7, part:1,
    topics:[
    { id:'p7a-t1', title:'Electromagnetic Spectrum', iq:'Inquiry question: What is light?',
      points:[
      { id:'p7a-t1-1', title:'Maxwell: unifying electricity & magnetism',
        syllabus:'investigate Maxwell’s contribution to the classical theory of electromagnetism, including: unification of electricity and magnetism; prediction of electromagnetic waves; prediction of velocity',
        intuition:'<p>Maxwell realised a changing magnetic field makes an electric field (Faraday) <i>and</i> a changing electric field makes a magnetic field (his addition). Put together, the two can regenerate each other forever as a self-sustaining wave, and his equations fixed its speed using only two electrical/magnetic constants. That speed came out as the measured speed of light, so light <i>is</i> an electromagnetic wave.</p>',
        visual:{ init:function(root,H){
          var s = H.svg(root,720,330), g = H.svgEl(s,'g'); var c = H.controls(root);
          var se = H.slider(c,{label:'<span class="v2">ε</span> (× ε<sub>0</sub>)',min:0.5,max:4,step:0.05,value:1,color:H.colors.c2,onInput:draw});
          var sm = H.slider(c,{label:'<span class="v3">μ</span> (× μ<sub>0</sub>)',min:0.5,max:4,step:0.05,value:1,color:H.colors.c3,onInput:draw});
          var ro = H.readout(root);
          H.caption(root,'Maxwell’s four laws (summarised) and the loop that makes a self-propagating wave. In a vacuum ε = ε<sub>0</sub>, μ = μ<sub>0</sub>, giving v = c. Increase ε to model a medium like glass: the wave slows.');
          function box(x,y,w,h,col,t1,t2){ H.svgEl(g,'rect',{x:x,y:y,width:w,height:h,rx:10,fill:'#141c29',stroke:col,'stroke-width':1.8}); H.svgEl(g,'text',{x:x+w/2,y:y+22,fill:col,'font-size':14,'font-weight':700,'text-anchor':'middle'},t1); H.svgEl(g,'text',{x:x+w/2,y:y+42,fill:H.colors.fg2,'font-size':12,'text-anchor':'middle'},t2); }
          function draw(){
            H.clear(g);
            box(20,20,200,56,H.colors.c2,'Gauss (electric)','charges create E fields');
            box(20,92,200,56,H.colors.c3,'Gauss (magnetic)','no magnetic monopoles');
            box(260,20,200,56,H.colors.c1,'Faraday','changing B → E field');
            box(260,92,200,56,H.colors.c4,'Ampère–Maxwell','current or changing E → B');
            H.arrow(g,460,48,540,48,H.colors.c1,2); H.arrow(g,540,120,460,120,H.colors.c4,2);
            H.svgEl(g,'path',{d:'M540,48 C620,48 620,120 540,120',fill:'none',stroke:H.colors.fg2,'stroke-width':1.5,'stroke-dasharray':'4 4'});
            H.svgEl(g,'text',{x:560,y:90,fill:H.colors.c5,'font-size':13,'font-weight':700},'EM wave!');
            H.svgEl(g,'text',{x:560,y:106,fill:H.colors.muted,'font-size':11},'self-sustaining');
            var eps = se.value*8.854e-12, mu = sm.value*4*Math.PI*1e-7, v = 1/Math.sqrt(eps*mu);
            var x0=60, W=600, y=200;
            H.svgEl(g,'text',{x:x0,y:y-12,fill:H.colors.fg2,'font-size':13},'Predicted wave speed v = 1/√(με)');
            H.svgEl(g,'rect',{x:x0,y:y,width:W,height:22,rx:4,fill:'#0b1018',stroke:H.colors.line2});
            H.svgEl(g,'rect',{x:x0,y:y,width:W*Math.min(1,v/3.2e8),height:22,rx:4,fill:H.colors.c5,opacity:0.8});
            var xc = x0+W*3.0e8/3.2e8; H.svgEl(g,'line',{x1:xc,y1:y-6,x2:xc,y2:y+30,stroke:H.colors.fg,'stroke-width':2});
            H.svgEl(g,'text',{x:xc,y:y+46,fill:H.colors.fg,'font-size':12,'text-anchor':'middle'},'measured c (Fizeau 1849)');
            H.svgEl(g,'text',{x:x0,y:y+80,fill:H.colors.c5,'font-size':15,'font-weight':700},'v = '+H.fmt(v,4)+' m/s   ('+H.fmt(v/2.998e8,3)+' c)');
            H.svgEl(g,'text',{x:x0,y:y+104,fill:H.colors.muted,'font-size':12},'Refractive index of the modelled medium n = c/v = '+H.fmt(2.998e8/v,3));
            ro.innerHTML = '<b>ε</b> = '+H.fmt(eps,4)+' F m⁻¹   <b>μ</b> = '+H.fmt(mu,4)+' N A⁻²\n<b>v</b> = 1/√(με) = '+H.fmt(v,4)+' m/s';
          }
          draw();
        } },
        formula:'<div class="eq"><span class="e"><span class="v5">c</span> = <span class="frac"><span>1</span><span><span class="sqrt"><span><span class="v3">μ<sub>0</sub></span><span class="v2">ε<sub>0</sub></span></span></span></span></span></span><span class="e"><span class="v5">c</span> = fλ</span></div><ul class="vars"><li><b class="v5">c</b> speed of EM waves in vacuum (3.00×10⁸ m s⁻¹)</li><li><b class="v3">μ<sub>0</sub></b> permeability of free space 4π×10⁻⁷ N A⁻²</li><li><b class="v2">ε<sub>0</sub></b> permittivity of free space 8.854×10⁻¹² F m⁻¹</li><li><b class="v1">Faraday</b> ΔB/Δt → E</li><li><b class="v4">Ampère–Maxwell</b> ΔE/Δt → B</li></ul>',
        trap:'<b>Trap:</b> Maxwell did not measure c or “discover” light — he <i>predicted</i> EM waves and their speed from μ<sub>0</sub> and ε<sub>0</sub>; the match with the already-measured speed of light was the evidence that light is EM. Hertz later produced and detected EM waves (1887) to confirm it.',
        check:{ q:'Using μ<sub>0</sub> = 4π × 10⁻⁷ N A⁻² and ε<sub>0</sub> = 8.854 × 10⁻¹² F m⁻¹, calculate the speed of electromagnetic waves predicted by Maxwell, and explain the significance of this result for the nature of light. (4 marks)',
          marks:4,
          steps:['μ<sub>0</sub>ε<sub>0</sub> = (1.2566×10⁻⁶)(8.854×10⁻¹²) = 1.1127×10⁻¹⁷ s² m⁻²','c = 1/√(1.1127×10⁻¹⁷) = 1/(3.3357×10⁻⁹) = <b>3.00×10⁸ m s⁻¹</b>','This depends only on electric and magnetic constants, yet equals the independently measured speed of light (e.g. Fizeau ≈ 3.1×10⁸ m s⁻¹).','So Maxwell concluded light is an electromagnetic wave: oscillating, mutually perpendicular E and B fields regenerating each other — unifying optics with electricity and magnetism.'],
          criteria:[['Correct substitution into c = 1/√(μ<sub>0</sub>ε<sub>0</sub>)',1],['Correct value 3.00×10⁸ m s⁻¹',1],['Links predicted speed to measured speed of light',1],['Concludes light is an EM wave (unification of electricity, magnetism and optics)',1]] }
      },
      { id:'p7a-t1-2', title:'Production & propagation of EM waves',
        syllabus:'describe the production and propagation of electromagnetic waves and relate these processes qualitatively to the predictions made by Maxwell’s electromagnetic theory',
        intuition:'<p>Shake a charge (accelerate it) and its electric field changes; that changing E field creates a changing B field, which creates a changing E field further out, and so on. The two fields oscillate in phase, at right angles to each other and to the direction of travel, and need no medium. Every EM wave — radio to gamma — is this same thing at a different frequency.</p>',
        visual:{ init:function(root,H){
          var cv = H.canvas(root,720,360), ctx = cv.ctx; var c = H.controls(root);
          var sf = H.slider(c,{label:'log<sub>10</sub>(<span class="v5">f</span> / Hz)',min:3,max:21,step:0.1,value:14.75,onInput:upd});
          var tg = H.toggle(c,{label:'Show',options:[{value:'both',label:'E + B'},{value:'E',label:'E only'},{value:'B',label:'B only'}],value:'both'});
          var ro = H.readout(root);
          var bands=[['Radio',3,9],['Micro',9,11.5],['IR',11.5,14.6],['Vis',14.6,14.9],['UV',14.9,16.8],['X-ray',16.8,19.5],['Gamma',19.5,21]];
          function band(lf){ for (var i=0;i<bands.length;i++) if (lf>=bands[i][1]&&lf<bands[i][2]) return bands[i][0]; return 'Gamma'; }
          function upd(){ var f=Math.pow(10,sf.value), l=C/f; ro.innerHTML='<b>f</b> = '+H.fmt(f,3)+' Hz   <b>λ</b> = c/f = '+H.fmt(l,3)+' m   band: <b>'+band(sf.value)+'</b>'+(sf.value>=14.6&&sf.value<14.9?'  ('+Math.round(l*1e9)+' nm)':'')+'\nAll travel at c = 3.00×10⁸ m/s in vacuum — only f and λ differ.'; }
          upd();
          H.loop(root,function(t){
            cv.clear(); var x0=90, y0=170, L=600, lam=150, A=70, w=2*Math.PI*0.8;
            // antenna & charge
            line(ctx,60,90,60,250,H.colors.fg2,4);
            var q = Math.sin(w*t); ctx.fillStyle=H.colors.c4; ctx.beginPath(); ctx.arc(60,170-60*q,8,0,7); ctx.fill();
            txt(ctx,'accelerating charge',8,280,H.colors.c4,11);
            line(ctx,x0,y0,x0+L,y0,H.colors.line2,1);
            H.ctxArrow(ctx,x0+L-40,y0,x0+L+15,y0,H.colors.fg2,1.5);
            txt(ctx,'direction of travel (c)',x0+L-130,y0+A+40,H.colors.fg2,11);
            var sh = tg.value;
            for (var x=0;x<L;x+=12){
              var ph = 2*Math.PI*(x/lam) - w*t, e = A*Math.sin(ph);
              if (sh!=='B') line(ctx,x0+x,y0,x0+x,y0-e,H.colors.c1,2);
              if (sh!=='E'){ var bx = 0.5*e, by = 0.35*e; line(ctx,x0+x,y0,x0+x+bx*0.6,y0+by,H.colors.c2,2); }
            }
            ctx.save(); ctx.lineWidth=2;
            if (sh!=='B'){ ctx.strokeStyle=H.colors.c1; ctx.beginPath(); for (x=0;x<L;x+=3){ var p=2*Math.PI*(x/lam)-w*t; ctx.lineTo(x0+x,y0-A*Math.sin(p)); } ctx.stroke(); }
            if (sh!=='E'){ ctx.strokeStyle=H.colors.c2; ctx.beginPath(); for (x=0;x<L;x+=3){ var p2=2*Math.PI*(x/lam)-w*t, e2=A*Math.sin(p2); ctx.lineTo(x0+x+0.3*e2,y0+0.35*e2); } ctx.stroke(); }
            ctx.restore();
            txt(ctx,'E (vertical plane)',100,40,H.colors.c1,13); txt(ctx,'B (perpendicular plane)',100,60,H.colors.c2,13);
            txt(ctx,'E ⊥ B ⊥ v, in phase, no medium needed',420,40,H.colors.fg2,12);
            // spectrum strip
            var sx=90, sw=600, sy=320;
            bands.forEach(function(b,i){ var a=sx+(b[1]-3)/18*sw, e=sx+(b[2]-3)/18*sw; ctx.fillStyle=i%2?'#1a2333':'#141c29'; ctx.fillRect(a,sy,e-a,18); if(b[0]==='Vis'){ var gr=ctx.createLinearGradient(a,0,e,0); gr.addColorStop(0,'#f33'); gr.addColorStop(0.5,'#3f3'); gr.addColorStop(1,'#83f'); ctx.fillStyle=gr; ctx.fillRect(a,sy,e-a,18);} else txt(ctx,b[0],(a+e)/2,sy+13,H.colors.muted,10,'center'); });
            var mx = sx+(sf.value-3)/18*sw; H.ctxArrow(ctx,mx,sy-16,mx,sy-1,H.colors.c5,2,7);
            txt(ctx,'f →',sx+sw+6,sy+13,H.colors.muted,11);
          });
        } },
        formula:'<div class="eq"><span class="e"><span class="v5">c</span> = <span class="v3">f</span><span class="v6">λ</span></span><span class="e"><span class="v1">E</span> ⊥ <span class="v2">B</span> ⊥ direction of travel</span></div><ul class="vars"><li><b class="v1">E</b> oscillating electric field</li><li><b class="v2">B</b> oscillating magnetic field (in phase with E)</li><li><b class="v5">c</b> 3.00×10⁸ m s⁻¹ in vacuum</li><li><b class="v3">f</b> frequency = frequency of the source charge’s oscillation (Hz)</li><li><b class="v6">λ</b> wavelength (m)</li></ul>',
        trap:'<b>Trap:</b> EM waves are produced by <i>accelerating</i> charges — a charge moving at constant velocity does not radiate. Also, the E and B fields are <i>in phase</i> (not 90° out of phase) and the wave needs no medium.',
        check:{ q:'A radio transmitter broadcasts at 98.5 MHz. (a) Calculate the wavelength of the waves. (b) Describe how the transmitter produces the wave and how the wave propagates, with reference to Maxwell’s theory. (4 marks)',
          marks:4,
          steps:['(a) λ = c/f = (3.00×10⁸)/(98.5×10⁶) = <b>3.05 m</b>','(b) Alternating current in the antenna accelerates electrons up and down at 98.5 MHz, producing a changing electric field.','By Maxwell (Ampère–Maxwell law), the changing E field induces a changing B field; by Faraday’s law the changing B field induces a changing E field — each regenerates the other.','The fields oscillate in phase, perpendicular to each other and to the direction of travel, propagating through vacuum at c = 1/√(μ<sub>0</sub>ε<sub>0</sub>) with no medium.'],
          criteria:[['Correct wavelength with unit',1],['Accelerating/oscillating charges produce changing E field',1],['Mutual induction of changing E and B fields (Maxwell/Faraday)',1],['Perpendicular, in-phase fields travelling at c without a medium',1]] }
      },
      { id:'p7a-t1-3', title:'Measuring the speed of light',
        syllabus:'conduct investigations of historical and contemporary methods used to determine the speed of light and its current relationship to the measurement of time and distance',
        intuition:'<p>Fizeau sent light through a gap in a spinning toothed wheel to a mirror 8.6 km away; if the wheel turns half a tooth-spacing during the round trip, the returning light hits a tooth and the image goes dark. Knowing the spin rate gives the trip time, so c = distance ÷ time. Today c is <i>defined</i> as exactly 299 792 458 m/s and the metre is defined from it and the second.</p>',
        visual:{ init:function(root,H){
          var cv = H.canvas(root,720,320), ctx=cv.ctx; var c=H.controls(root);
          var sf = H.slider(c,{label:'<span class="v3">f</span>',min:0,max:40,step:0.1,value:6,unit:'rev/s',color:H.colors.c3,onInput:upd});
          var sN = H.slider(c,{label:'<span class="v2">N</span> teeth',min:100,max:1000,step:10,value:720,color:H.colors.c2,onInput:upd});
          var sL = H.slider(c,{label:'<span class="v1">L</span>',min:2,max:12,step:0.1,value:8.6,unit:'km',color:H.colors.c1,onInput:upd});
          var ro = H.readout(root); var bright=1, ang=0;
          function upd(){ var L=sL.value*1e3, N=sN.value, f=sf.value, t=2*L/C, frac=(N*f*t)%1; bright = Math.pow(Math.cos(Math.PI*frac),2); var f1 = C/(4*L*N);
            ro.innerHTML='Round trip time t = 2L/c = '+H.fmt(t,3)+' s\nWheel turns '+H.fmt(N*f*t,3)+' tooth-spacings in that time → returning light '+(bright>0.7?'passes a gap (bright)':bright<0.3?'hits a tooth (dark)':'partly blocked')+'\nFirst eclipse when wheel turns ½ spacing: f = c/(4LN) = <b>'+H.fmt(f1,3)+' rev/s</b>  →  c = 4LNf'; }
          upd();
          H.loop(root,function(t,dt){
            cv.clear(); ang += 2*Math.PI*Math.min(sf.value,3)*dt*0.3;
            var wx=200, wy=150, R=70, N=Math.round(sN.value/20);
            ctx.save(); ctx.translate(wx,wy); ctx.rotate(ang); ctx.fillStyle='#3a475e';
            for (var i=0;i<N;i++){ ctx.save(); ctx.rotate(i*2*Math.PI/N); ctx.fillRect(R-6,-Math.PI*R/N/2,18,Math.PI*R/N); ctx.restore(); }
            ctx.beginPath(); ctx.arc(0,0,R-4,0,7); ctx.fill(); ctx.restore();
            txt(ctx,'toothed wheel (N teeth, f rev/s)',wx-90,wy+R+40,H.colors.c2,12);
            var by = wy-R-4; txt(ctx,'source',10,by-10,H.colors.c5,11);
            line(ctx,20,by,wx,by,H.colors.c5,3);
            line(ctx,wx,by,650,by,H.colors.c5,3,[10,8]);
            line(ctx,650,by+8,wx,by+8,'rgba(255,220,90,'+(0.15+0.85*bright)+')',3,[10,8]);
            ctx.fillStyle=H.colors.fg2; ctx.fillRect(655,by-30,8,60); txt(ctx,'mirror',640,by+50,H.colors.fg2,11);
            H.ctxArrow(ctx,wx+20,by+70,650,by+70,H.colors.c1,1.5); H.ctxArrow(ctx,650,by+70,wx+20,by+70,H.colors.c1,1.5);
            txt(ctx,'L = '+sL.value.toFixed(1)+' km',400,by+64,H.colors.c1,13,'center');
            // observer brightness
            ctx.fillStyle='rgba(255,220,90,'+bright+')'; ctx.beginPath(); ctx.arc(45,by+40,16,0,7); ctx.fill(); ctx.strokeStyle=H.colors.line2; ctx.stroke();
            txt(ctx,'observer',22,by+74,H.colors.fg2,11);
            // intensity vs f graph
            var gx=360, gy=200, gw=320, gh=90; ctx.strokeStyle=H.colors.line2; ctx.strokeRect(gx,gy,gw,gh);
            ctx.save(); ctx.strokeStyle=H.colors.c5; ctx.lineWidth=2; ctx.beginPath();
            var L=sL.value*1e3, Nn=sN.value;
            for (var k=0;k<=gw;k++){ var ff=40*k/gw, fr=(Nn*ff*2*L/C)%1, b=Math.pow(Math.cos(Math.PI*fr),2); ctx.lineTo(gx+k, gy+gh-b*gh); } ctx.stroke(); ctx.restore();
            var mxp = gx+sf.value/40*gw; line(ctx,mxp,gy,mxp,gy+gh,H.colors.c3,2);
            txt(ctx,'returned brightness vs f (0–40 rev/s)',gx,gy-6,H.colors.muted,11);
          });
        } },
        formula:'<div class="eq"><span class="e">c = <span class="frac"><span>2<span class="v1">L</span></span><span>t</span></span></span><span class="e">t = <span class="frac"><span>1</span><span>2<span class="v2">N</span><span class="v3">f</span></span></span></span><span class="e">⇒ c = 4<span class="v1">L</span><span class="v2">N</span><span class="v3">f</span></span></div><ul class="vars"><li><b class="v1">L</b> wheel-to-mirror distance (m)</li><li><b class="v2">N</b> number of teeth</li><li><b class="v3">f</b> rotation rate at first eclipse (rev s⁻¹)</li><li><b>t</b> time to turn half a tooth spacing = round-trip time</li><li>Now: c ≡ 299 792 458 m s⁻¹ exactly; 1 m = distance light travels in 1/299 792 458 s</li></ul>',
        trap:'<b>Trap:</b> since 1983 c is a <i>defined</i> constant, not a measured one — modern experiments measure distance (via light-travel time with atomic clocks), not c. Saying “we measure c more accurately today” loses the mark on its relationship to time and distance.',
        check:{ q:'In a Fizeau-type experiment the wheel has 500 teeth and the mirror is 8.00 km away. The returning light is first eclipsed when the wheel turns at 18.6 revolutions per second. (a) Calculate the speed of light from these data. (b) Explain how the speed of light is now related to the definition of the metre. (4 marks)',
          marks:4,
          steps:['Time for wheel to turn half a tooth spacing: t = 1/(2Nf) = 1/(2 × 500 × 18.6) = 5.376×10⁻⁵ s','This equals the round-trip time for light: distance = 2L = 1.60×10⁴ m','c = 2L/t = 1.60×10⁴ / 5.376×10⁻⁵ = <b>2.98×10⁸ m s⁻¹</b>','(b) c is defined as exactly 299 792 458 m s⁻¹; the metre is defined as the distance light travels in vacuum in 1/299 792 458 s, so length is measured via time (atomic clocks).'],
          criteria:[['Determines the time interval from wheel rotation',1],['Uses round-trip distance 2L',1],['Correct answer 2.98×10⁸ m s⁻¹',1],['Explains metre defined from fixed value of c and the second',1]] }
      },
      { id:'p7a-t1-4', title:'Investigating spectra from different sources',
        syllabus:'conduct an investigation to examine a variety of spectra produced by discharge tubes, reflected sunlight or incandescent filaments',
        intuition:'<p>A hot dense filament glows with a <b>continuous</b> spectrum (all colours). A low-pressure gas in a discharge tube emits only certain colours — a bright-line <b>emission</b> spectrum — because its electrons can only jump between fixed energy levels. Sunlight shows a continuous rainbow crossed by dark <b>absorption</b> lines where cooler gas in the Sun’s atmosphere absorbs those same wavelengths.</p>',
        visual:{ init:function(root,H){
          var cv = H.canvas(root,720,300), ctx=cv.ctx; var c=H.controls(root);
          var src = H.toggle(c,{label:'Source',options:[{value:'fil',label:'Incandescent filament'},{value:'H',label:'H tube'},{value:'He',label:'He tube'},{value:'Ne',label:'Ne tube'},{value:'Hg',label:'Hg tube'},{value:'sun',label:'Reflected sunlight'}],value:'fil',onChange:draw});
          var sT = H.slider(c,{label:'filament <span class="v2">T</span>',min:1500,max:3500,step:50,value:2800,unit:'K',color:H.colors.c2,onInput:draw});
          var ro=H.readout(root);
          function draw(){
            cv.clear(); var s=src.value, T=sT.value;
            // source icon
            if (s==='fil'){ var b=Math.min(1,(T-1400)/1800); ctx.fillStyle='rgba(255,'+Math.round(120+130*b)+','+Math.round(40+180*b)+',1)'; ctx.beginPath(); ctx.arc(80,80,30,0,7); ctx.fill(); txt(ctx,'hot dense solid',35,130,H.colors.fg2,11); }
            else if (s==='sun'){ ctx.fillStyle='#ffd257'; ctx.beginPath(); ctx.arc(80,80,30,0,7); ctx.fill(); ctx.strokeStyle='rgba(150,180,255,0.5)'; ctx.lineWidth=8; ctx.beginPath(); ctx.arc(80,80,38,0,7); ctx.stroke(); txt(ctx,'photosphere + cooler gas',20,135,H.colors.fg2,11); }
            else { var col = wlRGB(LINES[s].reduce(function(a,b){return b[1]>a[1]?b:a;})[0]); ctx.fillStyle=col; ctx.globalAlpha=0.6; ctx.fillRect(40,65,90,30); ctx.globalAlpha=1; ctx.strokeStyle=H.colors.fg2; ctx.strokeRect(40,65,90,30); txt(ctx,'low-pressure '+s+' gas',30,125,H.colors.fg2,11); }
            line(ctx,130,80,240,80,H.colors.fg2,2,[5,4]);
            ctx.strokeStyle=H.colors.fg2; ctx.beginPath(); ctx.moveTo(250,55); ctx.lineTo(290,105); ctx.lineTo(250,105); ctx.closePath(); ctx.stroke(); txt(ctx,'prism / grating',230,125,H.colors.muted,11);
            for (var k=0;k<6;k++){ line(ctx,290,85,440,40+k*16,wlRGB(420+k*55,0.7),1.5); }
            var mode = s==='fil'?'continuous':s==='sun'?'absorption':'emission';
            var lines = s==='fil'?[]:s==='sun'?SUNLINES.map(function(l){return [l[0],l[1],2];}):LINES[s].map(function(l){return [l[0],l[1],3];});
            var pk = 2.898e-3/T*1e9; var norm = planck(Math.max(380,Math.min(750,pk)),T);
            var cont = s==='fil'? function(nm){ return Math.min(1,0.08+planck(nm,T)/norm); } : null;
            specBar(ctx,40,170,640,60,380,750,mode,lines,cont);
            txt(ctx,'wavelength (nm)',360,262,H.colors.muted,11,'center');
            txt(ctx,{continuous:'CONTINUOUS spectrum',emission:'EMISSION (bright-line) spectrum',absorption:'ABSORPTION (dark-line) spectrum'}[mode],470,70,H.colors.c5,15);
            sT.wrap.style.opacity = s==='fil'?1:0.35;
            ro.innerHTML = s==='fil'? 'Wien peak λ<sub>max</sub> = b/T = '+H.fmt(pk,3)+' nm ('+(pk>750?'infrared':'visible')+') — cooler filament looks redder/dimmer, but spectrum is still continuous.' :
              s==='sun'? 'Dark Fraunhofer lines: Ca (393, 397 nm), H (656, 486 nm), Na D (589 nm), Mg, Fe… absorbed by cooler outer gas.' :
              'Lines (nm): '+LINES[s].map(function(l){return l[0];}).join(', ')+' — a unique “fingerprint” of '+s+'.';
          }
          draw();
        } },
        formula:'<div class="eq"><span class="e">hot dense solid → <span class="v5">continuous</span></span><span class="e">hot low-pressure gas → <span class="v1">emission lines</span></span><span class="e">continuous light through cooler gas → <span class="v4">absorption lines</span></span></div><ul class="vars"><li><b class="v5">continuous</b> all λ; peak set by temperature</li><li><b class="v1">emission</b> e⁻ drop between fixed energy levels, emit specific λ</li><li><b class="v4">absorption</b> same λ absorbed, then re-emitted in all directions</li></ul>',
        trap:'<b>Trap:</b> absorption lines are not “missing light that was destroyed” — the absorbed photons are re-emitted in <i>all directions</i>, so less reaches the observer along the line of sight. Also, an element’s absorption lines are at the <i>same</i> wavelengths as its emission lines.',
        check:{ q:'A student views three sources through a hand spectroscope: an incandescent globe, a sodium discharge tube, and sunlight reflected off a white card. Describe the spectrum observed for each source and explain the origin of each type. (4 marks)',
          marks:4,
          steps:['Incandescent globe: continuous spectrum (all visible colours, brighter towards red) — a hot dense filament emits thermal (black-body-like) radiation at all wavelengths.','Sodium tube: emission spectrum — a few bright lines (strong yellow pair near 589 nm) on a dark background.','Electrons in low-pressure gas atoms are excited, then drop between discrete energy levels, emitting photons of specific energies/wavelengths unique to sodium.','Sunlight: continuous spectrum crossed by dark absorption (Fraunhofer) lines — cooler gas in the Sun’s atmosphere absorbs specific wavelengths from the continuous photospheric light.'],
          criteria:[['Continuous spectrum identified and explained for filament',1],['Emission spectrum described for sodium tube',1],['Explains lines via discrete electron energy level transitions',1],['Absorption spectrum identified and explained for sunlight',1]] }
      },
      { id:'p7a-t1-5', title:'Spectroscopy: identifying elements',
        syllabus:'investigate how spectroscopy can be used to provide information about the identification of elements',
        intuition:'<p>Every element has its own set of energy levels, so it emits or absorbs its own unique set of wavelengths — a spectral barcode. Match the lines in an unknown spectrum against reference barcodes and you know which elements are present, even in a star light-years away.</p>',
        visual:{ init:function(root,H){
          var cv=H.canvas(root,720,380), ctx=cv.ctx; var c=H.controls(root);
          var mixes=[['H','Na'],['He','Hg'],['Ne','H'],['Na','Hg','He']]; var mi=0;
          var sel={H:false,He:false,Na:false,Hg:false,Ne:false};
          var tg = H.toggle(c,{label:'Overlay reference',options:['H','He','Na','Hg','Ne'],value:'H',onChange:function(v){ sel[v]=!sel[v]; draw(); }});
          H.button(c,'New unknown sample',function(){ mi=(mi+1)%mixes.length; for(var k in sel) sel[k]=false; draw(); });
          var ro=H.readout(root);
          function draw(){
            cv.clear(); var mix=mixes[mi]; var un=[];
            mix.forEach(function(e){ LINES[e].forEach(function(l){ un.push([l[0],l[1],3]); }); });
            txt(ctx,'UNKNOWN gas sample',40,24,H.colors.c5,13);
            var px=specBar(ctx,40,32,640,50,380,720,'emission',un);
            var y=120, els=['H','He','Na','Hg','Ne'];
            els.forEach(function(e,i){
              var yy=y+i*48; txt(ctx,e,20,yy+22,sel[e]?H.colors.fg:H.colors.muted,13,'center');
              specBar(ctx,40,yy,640,28,380,720,'emission',LINES[e].map(function(l){return [l[0],l[1],2];}));
              if (sel[e]) LINES[e].forEach(function(l){ if (l[0]<=720) line(ctx,px(l[0]),82,px(l[0]),yy,'rgba(255,255,255,0.35)',1,[3,3]); });
            });
            ctx.fillStyle='#0f141d'; ctx.fillRect(0,112,720,6);
            var tg2=[]; for (var k in sel) if (sel[k]) tg2.push(k);
            var allmatch = tg2.length && tg2.every(function(e){return mix.indexOf(e)>=0;}) && mix.every(function(e){return tg2.indexOf(e)>=0;});
            ro.innerHTML='Overlaid: <b>'+(tg2.join(', ')||'none')+'</b> (tap an element again to remove).  '+(allmatch?'<span style="color:var(--good)">✔ Every unknown line is accounted for — sample contains '+mix.join(' + ')+'.</span>':'An element is present only if ALL its strong lines appear in the unknown.');
          }
          tg.wrap.querySelectorAll('button').forEach(function(b){ b.addEventListener('click',function(){ setTimeout(function(){ tg.wrap.querySelectorAll('button').forEach(function(x){ x.className = sel[x._v]?'on':''; }); },0); }); });
          tg.value=null; draw();
        } },
        formula:'<div class="eq"><span class="e"><span class="v1">ΔE</span> = h<span class="v3">f</span> = <span class="frac"><span>hc</span><span><span class="v6">λ</span></span></span></span><span class="e">unique levels → unique <span class="v6">λ</span> set</span></div><ul class="vars"><li><b class="v1">ΔE</b> gap between two energy levels of the atom</li><li><b class="v3">f</b>, <b class="v6">λ</b> frequency / wavelength of the line</li><li>Element present ⇔ <i>all</i> its prominent lines present</li></ul>',
        trap:'<b>Trap:</b> one coincident line is not proof (He 587.6 nm sits right beside the Na D lines at 589 nm) — you must match the whole <i>pattern</i> of lines. And line <i>position</i> identifies the element; line brightness/width tells you about conditions, not identity.',
        check:{ q:'The emission spectrum of a gas sample has bright lines at 410, 434, 486, 589.0, 589.6 and 656 nm. Reference lines: hydrogen 410, 434, 486, 656 nm; sodium 589.0, 589.6 nm; helium 447, 502, 588, 668 nm. Identify the element(s) present and explain why each element produces a unique set of lines. (3 marks)',
          marks:3,
          steps:['Lines 410, 434, 486, 656 nm match the full hydrogen set → H present.','Lines 589.0, 589.6 nm match the sodium doublet → Na present. He is absent: its 447, 502 and 668 nm lines are missing, even though 588 nm is close to 589 nm.','Each element has a unique arrangement of electron energy levels; photons are emitted only with energies equal to differences between levels (E = hc/λ), so each element’s set of wavelengths is unique.'],
          criteria:[['Identifies hydrogen and sodium, with reasoning from matched lines',1],['Rejects helium because its other lines are absent',1],['Explains uniqueness via discrete energy level differences',1]] }
      },
      { id:'p7a-t1-6', title:'Stellar spectra: T, velocity, density, composition',
        syllabus:'investigate how the spectra of stars can provide information on: surface temperature; rotational and translational velocity; density; chemical composition',
        intuition:'<p>A star’s spectrum is a black-body curve with absorption lines. The <b>peak</b> of the curve gives surface temperature (Wien’s law); which lines appear gives <b>composition</b>; a shift of all lines gives <b>translational</b> (radial) velocity via Doppler; <b>broadening</b> of lines comes from rotation (one limb approaching, one receding) and from high <b>density</b> (pressure broadening) — dense dwarfs have broad lines, tenuous giants narrow ones.</p>',
        visual:{ init:function(root,H){
          var cv=H.canvas(root,720,360), ctx=cv.ctx; var c=H.controls(root);
          var sT=H.slider(c,{label:'surface <span class="v2">T</span>',min:3000,max:30000,step:100,value:5800,unit:'K',color:H.colors.c2,onInput:draw});
          var sv=H.slider(c,{label:'radial <span class="v1">v</span>',min:-3000,max:3000,step:50,value:0,unit:'km/s',color:H.colors.c1,onInput:draw});
          var sr=H.slider(c,{label:'<span class="v3">v<sub>rot</sub></span>',min:0,max:400,step:5,value:2,unit:'km/s',color:H.colors.c3,onInput:draw});
          var td=H.toggle(c,{label:'Density',options:[{value:'g',label:'Giant (low ρ)'},{value:'d',label:'Main-seq dwarf (high ρ)'}],value:'d',onChange:draw});
          var ro=H.readout(root);
          function draw(){
            cv.clear(); var T=sT.value, v=sv.value*1e3, vr=sr.value*1e3;
            var ax = H.axes(cv,{x0:0,x1:2000,y0:0,y1:1.1,xlabel:'',ylabel:'relative intensity',pad:{l:52,r:16,t:14,b:190},xticks:8,yticks:2});
            ctx.fillStyle='rgba(255,255,255,0.05)'; ctx.fillRect(ax.X(380),14,ax.X(750)-ax.X(380),196);
            var pk=2.898e-3/T*1e9, norm=planck(pk,T);
            ax.plot(function(x){ return x<20?NaN:planck(x,T)/norm; }, H.colors.c2, 2.5, 20, 2000);
            ctx.save(); ctx.setLineDash([4,4]); ctx.strokeStyle=H.colors.c5; ctx.beginPath(); ctx.moveTo(ax.X(pk),ax.Y(0)); ctx.lineTo(ax.X(pk),ax.Y(1)); ctx.stroke(); ctx.restore();
            txt(ctx,'λmax = '+Math.round(pk)+' nm',Math.min(ax.X(pk)+6,600),30,H.colors.c5,12);
            // absorption lines
            var sH=Math.exp(-Math.pow(Math.log10(T)-4,2)/0.08), sM=H.clamp((8000-T)/4000,0.08,1), sHe=H.clamp((T-15000)/10000,0,1);
            var base=td.value==='d'?3:1;
            var labs=[[656.3,sH,'H'],[486.1,sH,'H'],[434.0,sH,'H'],[410.2,sH,'H'],[393.4,sM,'Ca'],[396.8,sM,'Ca'],[589.0,sM,'Na'],[518.4,sM,'Mg'],[527.0,sM,'Fe'],[447.1,sHe,'He'],[587.6,sHe*0.8,'He']];
            var ls = labs.map(function(l){ var lam = l[0]*(1+v/C), w = base + 2*(l[0]*vr/C)*6; return [lam,l[1],w]; });
            var cnorm = planck(H.clamp(pk,380,750),T);
            var px = specBar(ctx,52,250,640,50,380,700,'absorption',ls,function(nm){ return H.clamp(0.25+planck(nm,T)/cnorm,0,1); });
            labs.forEach(function(l){ if(l[1]>0.15 && l[0]<=700){ line(ctx,px(l[0]),236,px(l[0]),248,H.colors.fg2,1); } });
            txt(ctx,'lab (rest) positions ↓',52,232,H.colors.muted,11);
            txt(ctx,'wavelength (nm) — black-body curve above; observed absorption spectrum below (line widths exaggerated ×6)',52,340,H.colors.muted,11);
            var strong = labs.filter(function(l){return l[1]>0.4;}).map(function(l){return l[2];}).filter(function(x,i,a){return a.indexOf(x)===i;});
            var dl = 656.3*v/C;
            ro.innerHTML='<b>T</b> = b/λ<sub>max</sub>: λ<sub>max</sub> = '+H.fmt(pk,3)+' nm → '+(T>10000?'blue-white':T>7000?'white':T>5000?'yellow':'orange-red')+' star\n<b>Composition</b>: strong lines of '+(strong.join(', ')||'—')+'\n<b>Translational</b>: Hα shifted by '+H.fmt(dl,3)+' nm → '+(v>0?'red-shift (receding)':v<0?'blue-shift (approaching)':'no shift')+'\n<b>Rotation</b>: broadening ±'+H.fmt(656.3*vr/C,2)+' nm   <b>Density</b>: '+(td.value==='d'?'broad lines (pressure broadening, dense)':'narrow lines (low density giant)');
          }
          draw();
        } },
        formula:'<div class="eq"><span class="e"><span class="v5">λ<sub>max</sub></span> = <span class="frac"><span>b</span><span><span class="v2">T</span></span></span></span><span class="e"><span class="frac"><span>Δλ</span><span>λ</span></span> ≈ <span class="frac"><span><span class="v1">v</span></span><span>c</span></span></span></div><ul class="vars"><li><b class="v5">λ<sub>max</sub></b> peak wavelength (m)</li><li><b>b</b> Wien’s constant 2.898×10⁻³ m K</li><li><b class="v2">T</b> surface temperature (K)</li><li><b class="v1">v</b> radial velocity: red-shift = receding, blue-shift = approaching</li><li><b class="v3">v<sub>rot</sub></b> rotation → line broadening</li><li>density ↑ → pressure broadening ↑</li></ul>',
        trap:'<b>Trap:</b> rotation <i>broadens</i> lines (both shifts at once) whereas translational motion <i>shifts</i> the whole pattern. Don’t mix up which property causes which; and a Doppler shift only measures the <i>radial</i> component of velocity.',
        check:{ q:'The spectrum of a star has its peak intensity at 414 nm. The hydrogen-alpha absorption line, which has a laboratory wavelength of 656.28 nm, is observed at 656.95 nm. (a) Calculate the surface temperature of the star. (b) Determine the star’s radial velocity, including its direction. (4 marks)',
          marks:4,
          steps:['(a) T = b/λ<sub>max</sub> = 2.898×10⁻³ / 414×10⁻⁹','T = <b>7.00×10³ K</b>','(b) Δλ = 656.95 − 656.28 = 0.67 nm; v = cΔλ/λ = (3.00×10⁸)(0.67)/656.28','v = 3.06×10⁵ m s⁻¹ (≈306 km s⁻¹); the line is red-shifted (longer λ), so the star is <b>moving away</b> from Earth.'],
          criteria:[['Correct substitution into Wien’s law',1],['Correct temperature 7.00×10³ K',1],['Correct radial velocity ≈ 3.1×10⁵ m s⁻¹',1],['States receding because red-shifted',1]] }
      }
      ]
    },
    { id:'p7a-t2', title:'Light: Wave Model', iq:'Inquiry question: What evidence supports the classical wave model of light and what predictions can be made using this model?',
      points:[
      { id:'p7a-t2-1', title:'Diffraction of light (qualitative)',
        syllabus:'conduct investigations to analyse qualitatively the diffraction of light',
        intuition:'<p>When a wave passes through a gap, every point in the gap acts as a new source of wavelets (Huygens’ principle), so the wave spreads out. Spreading is significant only when the gap is comparable to the wavelength — light’s tiny λ (~500 nm) is why you need a very narrow slit to see it. The spreading and the bright/dark bands are strong evidence that light is a wave.</p>',
        visual:{ init:function(root,H){
          var W=720,Ht=340, cv=H.canvas(root,W,Ht), ctx=cv.ctx; var c=H.controls(root);
          var sa=H.slider(c,{label:'<span class="v1">a</span> / λ',min:0.5,max:8,step:0.1,value:2,color:H.colors.c1,onInput:build});
          var sl=H.slider(c,{label:'<span class="v6">λ</span>',min:10,max:30,step:1,value:18,unit:'px',color:H.colors.c6,onInput:build});
          var tm=H.toggle(c,{label:'View',options:[{value:'w',label:'Wavefronts'},{value:'i',label:'Intensity'}],value:'w'});
          var ro=H.readout(root);
          var img=null, off, octx; var bx=140, cell=4, nx=Math.floor((W-bx-60)/cell), ny=Math.floor(Ht/cell), amp, phs, scr;
          function build(){
            var lam=sl.value, a=sa.value*lam, k=2*Math.PI/lam, n=Math.max(2,Math.round(a/(lam/4))), cy=Ht/2;
            amp=new Float32Array(nx*ny); phs=new Float32Array(nx*ny);
            for (var j=0;j<ny;j++) for (var i=0;i<nx;i++){
              var x=bx+i*cell+cell/2-bx, y=j*cell+cell/2, re=0, im=0;
              for (var s=0;s<n;s++){ var sy=cy-a/2+a*(s+0.5)/n, r=Math.sqrt(x*x+(y-sy)*(y-sy))+0.5; re+=Math.cos(k*r)/Math.sqrt(r); im+=Math.sin(k*r)/Math.sqrt(r); }
              re/=n; im/=n; amp[j*nx+i]=Math.sqrt(re*re+im*im); phs[j*nx+i]=Math.atan2(im,re);
            }
            var mx=0; for (var q=0;q<amp.length;q++) if (amp[q]>mx) mx=amp[q]; for (q=0;q<amp.length;q++) amp[q]=Math.min(1,amp[q]/mx*Math.sqrt(1+(q%nx)*cell/40));
            scr=[]; for (j=0;j<ny;j++){ var v=amp[j*nx+nx-1]; scr.push(v*v); }
            var r=lam/a; ro.innerHTML='λ/a = '+H.fmt(r,3)+'   '+(r>=1?'<b>Gap ≤ λ: strong spreading</b> — wave fans out almost as a semicircle.':r>0.3?'<b>Gap ~ λ: clear diffraction</b> with central maximum and weaker side bands.':'<b>Gap ≫ λ: little spreading</b> — mostly a sharp “beam” (why light usually seems to travel in straight lines).')+(r<1?'\nFirst minimum of single slit at sinθ = λ/a → θ = '+H.fmt(Math.asin(r)*180/Math.PI,3)+'°':'');
          }
          build();
          H.loop(root,function(t){
            cv.clear(); var lam=sl.value, a=sa.value*lam, ph=t*6, cy=Ht/2, iv=tm.value==='i';
            for (var x=0;x<bx;x+=4){ var v=0.5+0.5*Math.cos(2*Math.PI*x/lam-ph); ctx.globalAlpha=iv?0.35:v*0.8; ctx.fillStyle='#5b9cff'; ctx.fillRect(x,0,4,Ht); } ctx.globalAlpha=1;
            if (!img || img.width!==nx){ off=document.createElement('canvas'); off.width=nx; off.height=ny; octx=off.getContext('2d'); img=octx.createImageData(nx,ny); }
            var D=img.data; for (var j=0;j<ny;j++) for (var i=0;i<nx;i++){ var q=j*nx+i, A=amp[q]; var val = iv? A*A : A*(0.5+0.5*Math.cos(phs[q]-ph)); D[q*4]=15+76*val; D[q*4+1]=20+136*val; D[q*4+2]=29+226*val; D[q*4+3]=255; }
            octx.putImageData(img,0,0); ctx.save(); ctx.imageSmoothingEnabled=true; ctx.drawImage(off,bx,0,nx*cell,ny*cell); ctx.restore();
            ctx.fillStyle='#8a94a8'; ctx.fillRect(bx-4,0,8,cy-a/2); ctx.fillRect(bx-4,cy+a/2,8,Ht-cy-a/2);
            // screen intensity
            var sx=W-50; ctx.fillStyle='#0b1018'; ctx.fillRect(sx,0,50,Ht);
            ctx.strokeStyle=H.colors.c5; ctx.lineWidth=2; ctx.beginPath(); for (j=0;j<ny;j++) ctx.lineTo(sx+5+scr[j]*40, j*cell+2); ctx.stroke();
            txt(ctx,'screen I',sx+2,14,H.colors.c5,10);
            ctx.strokeStyle=H.colors.c1; H.ctxArrow(ctx,bx+16,cy-a/2,bx+16,cy+a/2,H.colors.c1,1.5,6); txt(ctx,'a',bx+20,cy+4,H.colors.c1,13);
          });
        } },
        formula:'<div class="eq"><span class="e">spreading significant when <span class="v1">a</span> ≲ <span class="v6">λ</span></span><span class="e">angular spread ∝ <span class="frac"><span><span class="v6">λ</span></span><span><span class="v1">a</span></span></span></span></div><ul class="vars"><li><b class="v1">a</b> slit (aperture) width</li><li><b class="v6">λ</b> wavelength — red light diffracts more than blue</li><li>Central maximum is widest and brightest; side fringes fainter</li></ul>',
        trap:'<b>Trap:</b> narrowing the slit makes the central band <i>wider</i>, not narrower, and longer wavelengths (red) diffract <i>more</i>. Also don’t claim diffraction alone proves interference — diffraction is spreading; fringes appear because diffracted wavelets interfere.',
        check:{ q:'A student shines a red laser through a single adjustable slit onto a distant screen. Describe how the pattern changes as the slit is made narrower, predict the effect of replacing the red laser with a blue laser, and explain how these observations support the wave model of light. (3 marks)',
          marks:3,
          steps:['As the slit narrows (approaching λ), the central bright band and the pattern spread out further (wider bands, dimmer).','Blue light has a shorter wavelength, so the pattern is narrower (less spreading) for the same slit.','Spreading into the geometric shadow and the alternating bright/dark bands depend on λ/a — behaviour explained by Huygens’ wavelets interfering; particles travelling in straight lines would give a sharp image of the slit.'],
          criteria:[['Narrower slit → wider pattern',1],['Blue (shorter λ) → less diffraction',1],['Links spreading/fringes to wave behaviour, not particle model',1]] }
      },
      { id:'p7a-t2-2', title:'Double-slit interference: d sinθ = mλ',
        syllabus:'conduct investigations to analyse quantitatively the interference of light using double slit apparatus — d sin θ = mλ',
        intuition:'<p>Two slits act as two coherent sources. Where the path difference to the screen is a whole number of wavelengths the waves arrive in phase (bright fringe); where it is a half-number they cancel (dark fringe). Young’s fringes (1801) were the decisive evidence for the wave model — particles can’t cancel each other out.</p>',
        visual:{ init:function(root,H){
          var cv=H.canvas(root,720,380), ctx=cv.ctx; var c=H.controls(root);
          var sd=H.slider(c,{label:'<span class="v1">d</span>',min:0.05,max:1.0,step:0.01,value:0.25,unit:'mm',color:H.colors.c1,onInput:draw});
          var sl=H.slider(c,{label:'<span class="v6">λ</span>',min:400,max:700,step:1,value:600,unit:'nm',color:H.colors.c6,onInput:draw});
          var sL=H.slider(c,{label:'<span class="v3">L</span>',min:0.5,max:5,step:0.1,value:2,unit:'m',color:H.colors.c3,onInput:draw});
          var ro=H.readout(root);
          function draw(){
            cv.clear(); var d=sd.value*1e-3, lam=sl.value*1e-9, L=sL.value, a=d/5, Y=30e-3;
            // schematic
            ctx.fillStyle='#8a94a8'; ctx.fillRect(110,20,6,40); ctx.fillRect(110,66,6,8); ctx.fillRect(110,80,6,40);
            txt(ctx,'d',96,52,H.colors.c1,14); txt(ctx,'S₁',122,66,H.colors.fg2,11); txt(ctx,'S₂',122,84,H.colors.fg2,11);
            ctx.fillStyle=wlRGB(sl.value,0.6); ctx.fillRect(20,60,90,20);
            line(ctx,640,10,640,130,H.colors.fg2,3);
            H.ctxArrow(ctx,120,140,640,140,H.colors.c3,1.5); H.ctxArrow(ctx,640,140,120,140,H.colors.c3,1.5); txt(ctx,'L',380,155,H.colors.c3,14);
            var th1=Math.asin(Math.min(1,lam/d)), y1=L*Math.tan(th1);
            var yp = 70 - Math.min(55, y1/Y*55*1.6);
            line(ctx,116,64,640,yp,H.colors.fg2,1,[3,3]); line(ctx,116,76,640,yp,H.colors.fg2,1,[3,3]); line(ctx,116,70,640,70,H.colors.muted,1,[2,4]);
            txt(ctx,'m = 1',648,yp+4,H.colors.c5,11); txt(ctx,'θ',150,62,H.colors.c4,13);
            // intensity plot
            var gx=60, gw=620, gy=190, gh=110;
            function I(y){ var s=Math.sin(Math.atan(y/L)), b=Math.PI*a*s/lam, env=b===0?1:Math.pow(Math.sin(b)/b,2); return Math.pow(Math.cos(Math.PI*d*s/lam),2)*env; }
            for (var i=0;i<gw;i++){ var y=-Y+2*Y*i/gw, v=I(y); ctx.fillStyle=wlRGB(sl.value,v); ctx.fillRect(gx+i,gy+gh+18,1.2,40); }
            ctx.strokeStyle=H.colors.line2; ctx.strokeRect(gx,gy,gw,gh);
            ctx.save(); ctx.strokeStyle=H.colors.c5; ctx.lineWidth=2; ctx.beginPath(); for (i=0;i<=gw;i++){ var yy=-Y+2*Y*i/gw; ctx.lineTo(gx+i,gy+gh-I(yy)*gh*0.95); } ctx.stroke(); ctx.restore();
            for (var t=-30;t<=30;t+=10){ var xx=gx+(t*1e-3+Y)/(2*Y)*gw; txt(ctx,t+' mm',xx,gy+gh+12,H.colors.muted,10,'center'); }
            txt(ctx,'intensity on screen (y)',gx,gy-6,H.colors.muted,11);
            var m1x = gx+(y1+Y)/(2*Y)*gw; if (y1<Y){ line(ctx,m1x,gy,m1x,gy+gh,H.colors.c4,1,[3,3]); }
            ro.innerHTML='Path difference at m-th bright fringe: d sinθ = mλ\nθ₁ = sin⁻¹(λ/d) = '+H.fmt(th1*180/Math.PI,3)+'°   y₁ = L tanθ₁ = <b>'+H.fmt(y1*1e3,3)+' mm</b>\nFringe spacing Δy ≈ λL/d = '+H.fmt(lam*L/d*1e3,3)+' mm  (↑λ, ↑L, ↓d → wider fringes)';
          }
          draw();
        } },
        formula:'<div class="eq"><span class="e"><span class="v1">d</span> sin<span class="v4">θ</span> = <span class="v5">m</span><span class="v6">λ</span></span><span class="e">Δy ≈ <span class="frac"><span><span class="v6">λ</span><span class="v3">L</span></span><span><span class="v1">d</span></span></span> (small θ)</span></div><ul class="vars"><li><b class="v1">d</b> slit separation (m)</li><li><b class="v4">θ</b> angle from central maximum to fringe</li><li><b class="v5">m</b> order (0, ±1, ±2…) bright fringes</li><li><b class="v6">λ</b> wavelength (m)</li><li><b class="v3">L</b> slit–screen distance (m)</li><li>dark fringes: d sinθ = (m + ½)λ</li></ul>',
        trap:'<b>Trap:</b> d is the slit <i>separation</i> (centre to centre), not slit width; convert mm and nm to metres. Δy = λL/d is only a small-angle approximation — use d sinθ = mλ (with tanθ = y/L) when angles are large.',
        check:{ q:'Light from a laser passes through two slits 0.25 mm apart. On a screen 2.0 m away the bright fringes are 4.6 mm apart. (a) Calculate the wavelength of the light. (b) Predict the new fringe spacing if the slit separation is doubled, and explain. (4 marks)',
          marks:4,
          steps:['First bright fringe (m = 1) is 4.6 mm from the centre: tanθ = 4.6×10⁻³/2.0 → θ = 0.132°, sinθ ≈ 2.3×10⁻³','λ = d sinθ / m = (0.25×10⁻³)(2.3×10⁻³)/1','λ = <b>5.8×10⁻⁷ m</b> (575 nm)','(b) Δy ≈ λL/d ∝ 1/d, so doubling d halves the spacing to ≈ <b>2.3 mm</b> — a smaller angle is needed for a one-wavelength path difference.'],
          criteria:[['Determines sinθ (or uses Δy = λL/d) correctly',1],['Substitutes into d sinθ = mλ',1],['Correct λ ≈ 5.8×10⁻⁷ m',1],['Predicts spacing halves (2.3 mm) with reason',1]] }
      },
      { id:'p7a-t2-3', title:'Diffraction gratings',
        syllabus:'conduct investigations to analyse quantitatively the interference of light using diffraction gratings — d sin θ = mλ',
        intuition:'<p>A grating is thousands of equally spaced slits. The same rule d sinθ = mλ sets where the bright maxima are, but with many slits the maxima become very sharp and bright, so wavelengths can be measured precisely. White light is spread into a spectrum in each order, red deviated most.</p>',
        visual:{ init:function(root,H){
          var cv=H.canvas(root,720,360), ctx=cv.ctx; var c=H.controls(root);
          var sn=H.slider(c,{label:'lines/mm',min:100,max:1200,step:10,value:600,color:H.colors.c1,onInput:draw});
          var src=H.toggle(c,{label:'Source',options:[{value:'laser',label:'Laser'},{value:'white',label:'White light'},{value:'H',label:'Hydrogen lamp'}],value:'laser',onChange:draw});
          var sl=H.slider(c,{label:'<span class="v6">λ</span>',min:400,max:700,step:1,value:532,unit:'nm',color:H.colors.c6,onInput:draw});
          var ro=H.readout(root);
          function draw(){
            cv.clear(); var d=1e-3/sn.value, cx=360, cy=300, R=250, s=src.value;
            ctx.strokeStyle=H.colors.line2; ctx.lineWidth=1; ctx.beginPath(); ctx.arc(cx,cy,R,Math.PI,2*Math.PI); ctx.stroke();
            for (var a=-90;a<=90;a+=30){ var r=a*Math.PI/180; line(ctx,cx+(R-6)*Math.sin(r),cy-(R-6)*Math.cos(r),cx+(R+6)*Math.sin(r),cy-(R+6)*Math.cos(r),H.colors.muted,1); txt(ctx,a+'°',cx+(R+22)*Math.sin(r),cy-(R+16)*Math.cos(r)+4,H.colors.muted,10,'center'); }
            ctx.fillStyle='#8a94a8'; ctx.fillRect(cx-40,cy,80,6); txt(ctx,'grating',cx,cy+22,H.colors.fg2,11,'center');
            line(ctx,cx,cy+60,cx,cy+6,H.colors.fg2,2);
            var wl = s==='laser'?[[sl.value,1]]: s==='H'? LINES.H : (function(){ var o=[]; for (var w=400;w<=700;w+=4) o.push([w,0.6]); return o; })();
            var info=[];
            wl.forEach(function(L){ for (var m=-6;m<=6;m++){ var sv=m*L[0]*1e-9/d; if (Math.abs(sv)>1) continue; var th=Math.asin(sv), col=wlRGB(L[0],m===0?0.9:L[1]*(1-0.08*Math.abs(m)));
              line(ctx,cx,cy,cx+R*Math.sin(th),cy-R*Math.cos(th),col,s==='white'?1:2);
              ctx.fillStyle=col; ctx.beginPath(); ctx.arc(cx+R*Math.sin(th),cy-R*Math.cos(th),s==='white'?3:6,0,7); ctx.fill();
              if (s==='laser' && m>=0) info.push('m='+m+': θ = '+H.fmt(th*180/Math.PI,3)+'°');
            }});
            var mmax = Math.floor(d/((s==='laser'?sl.value:700)*1e-9));
            ro.innerHTML='d = 1/(lines per m) = '+H.fmt(d,4)+' m   max order m<sub>max</sub> = floor(d/λ) = '+mmax+'\n'+(s==='laser'?info.join('   '):s==='white'?'Each order is a spectrum: violet nearest the centre, red deviated most. Higher orders overlap (m=2 red overlaps m=3 violet when d sinθ match).':'Balmer lines 410, 434, 486, 656 nm appear as sharp lines in each order — measure θ to find λ.');
            sl.wrap.style.opacity = s==='laser'?1:0.35;
          }
          draw();
        } },
        formula:'<div class="eq"><span class="e"><span class="v1">d</span> sin<span class="v4">θ</span> = <span class="v5">m</span><span class="v6">λ</span></span><span class="e"><span class="v1">d</span> = <span class="frac"><span>1</span><span>lines per metre</span></span></span><span class="e"><span class="v5">m</span><sub>max</sub> ≤ <span class="frac"><span><span class="v1">d</span></span><span><span class="v6">λ</span></span></span></span></div><ul class="vars"><li><b class="v1">d</b> spacing between adjacent lines (m)</li><li><b class="v4">θ</b> angle of the m-th order maximum</li><li><b class="v5">m</b> order number</li><li><b class="v6">λ</b> wavelength (m)</li></ul>',
        trap:'<b>Trap:</b> “600 lines per mm” means d = 1/600 000 m — not 600 or 1/600. And sinθ cannot exceed 1, so the highest order is the integer part of d/λ (an order with sinθ = 1 exactly is not observable on a screen).',
        check:{ q:'A diffraction grating with 600 lines per mm is illuminated normally with 532 nm laser light. (a) Calculate the angle of the first-order maximum. (b) Determine the highest order that can be observed and its angle. (4 marks)',
          marks:4,
          steps:['d = 1/(600×10³) = 1.667×10⁻⁶ m','m = 1: sinθ = λ/d = 532×10⁻⁹/1.667×10⁻⁶ = 0.319 → θ₁ = <b>18.6°</b>','d/λ = 1.667×10⁻⁶/532×10⁻⁹ = 3.13, so the highest order is <b>m = 3</b> (m = 4 would need sinθ > 1)','m = 3: sinθ = 3(0.3192) = 0.958 → θ₃ = <b>73.3°</b>'],
          criteria:[['Correct d in metres',1],['Correct first-order angle 18.6°',1],['Identifies m = 3 as highest order using sinθ ≤ 1',1],['Correct angle 73.3°',1]] }
      },
      { id:'p7a-t2-4', title:'Newton vs Huygens: evidence for models',
        syllabus:'analyse the experimental evidence that supported the models of light that were proposed by Newton and Huygens',
        intuition:'<p>Newton modelled light as tiny particles (corpuscles); Huygens as waves made of wavelets. Both explained reflection and refraction — but Newton’s refraction needed light to <b>speed up</b> in water, while Huygens’ needed it to <b>slow down</b>. Newton’s reputation kept the particle model dominant until Young’s interference (1801) and Foucault’s measurement that light is slower in water (1850) decided for waves.</p>',
        visual:{ init:function(root,H){
          var cv=H.canvas(root,720,340), ctx=cv.ctx; var c=H.controls(root);
          var md=H.toggle(c,{label:'Model',options:[{value:'N',label:'Newton (corpuscles)'},{value:'H',label:'Huygens (waves)'}],value:'N'});
          var si=H.slider(c,{label:'incidence <span class="v4">θ<sub>1</sub></span>',min:10,max:70,step:1,value:40,unit:'°',color:H.colors.c4});
          var sn=H.slider(c,{label:'water <span class="v2">n</span>',min:1.1,max:1.8,step:0.01,value:1.33,color:H.colors.c2});
          var ro=H.readout(root);
          H.loop(root,function(t){
            cv.clear(); var th1=si.value*Math.PI/180, n=sn.value, th2=Math.asin(Math.sin(th1)/n), yb=170, ox=360;
            ctx.fillStyle='rgba(60,120,220,0.18)'; ctx.fillRect(0,yb,720,170); txt(ctx,'air',20,30,H.colors.fg2,13); txt(ctx,'water',20,yb+30,H.colors.c1,13);
            line(ctx,0,yb,720,yb,H.colors.line2,1.5); line(ctx,ox,20,ox,330,H.colors.muted,1,[4,4]);
            var v1=1, v2 = md.value==='N'? n : 1/n;
            var dx1=Math.sin(th1), dy1=Math.cos(th1), dx2=Math.sin(th2), dy2=Math.cos(th2);
            line(ctx,ox-200*dx1,yb-200*dy1,ox,yb,H.colors.c5,1.5,[2,4]); line(ctx,ox,yb,ox+200*dx2,yb+200*dy2,H.colors.c5,1.5,[2,4]);
            if (md.value==='N'){
              for (var k=0;k<6;k++){ var ph=((t*0.35+k/6)%1); var tin = ph; var pos;
                var Lin=200, Lout=200*v2; var T1=Lin/v1, T2=200/v2*1; var tt=ph*(T1+200);
                if (tt<T1) pos=[ox-200*dx1+tt*dx1, yb-200*dy1+tt*dy1]; else { var s2=(tt-T1)*v2; if (s2>200) continue; pos=[ox+s2*dx2, yb+s2*dy2]; }
                ctx.fillStyle=H.colors.c5; ctx.beginPath(); ctx.arc(pos[0],pos[1],6,0,7); ctx.fill(); }
              // velocity components
              H.ctxArrow(ctx,ox-120,yb-110,ox-120+60*dx1,yb-110+60*dy1,H.colors.c3,2); txt(ctx,'v₁',ox-150,yb-100,H.colors.c3,13);
              H.ctxArrow(ctx,ox+90,yb+70,ox+90+60*v2*dx2,yb+70+60*v2*dy2,H.colors.c3,2); txt(ctx,'v₂ = n v₁ (faster!)',ox+100,yb+60,H.colors.c3,13);
              txt(ctx,'attractive force at surface increases the normal component of velocity',380,30,H.colors.fg2,11,'center');
            } else {
              var lam1=36, lam2=lam1*v2, off=(t*30)%lam1;
              ctx.save(); ctx.strokeStyle=H.colors.c1; ctx.lineWidth=2;
              ctx.save(); ctx.beginPath(); ctx.rect(0,0,720,yb); ctx.clip();
              for (var j=-12;j<=12;j++){ var s1=j*lam1+off, px=ox+s1*dx1, py=yb+s1*dy1; ctx.beginPath(); ctx.moveTo(px-600*dy1,py+600*dx1); ctx.lineTo(px+600*dy1,py-600*dx1); ctx.stroke(); }
              ctx.restore(); ctx.save(); ctx.beginPath(); ctx.rect(0,yb,720,340-yb); ctx.clip();
              for (j=-12;j<=20;j++){ var s3=(j*lam1+off)*lam2/lam1, qx=ox+s3*dx2, qy=yb+s3*dy2; ctx.beginPath(); ctx.moveTo(qx-600*dy2,qy+600*dx2); ctx.lineTo(qx+600*dy2,qy-600*dx2); ctx.stroke(); }
              ctx.restore(); ctx.restore();
              txt(ctx,'wavefronts closer together in water: λ₂ = λ₁/n, v₂ = v₁/n (slower)',380,30,H.colors.fg2,11,'center');
            }
            txt(ctx,'θ₁',ox-30,yb-60,H.colors.c4,13); txt(ctx,'θ₂',ox+12,yb+70,H.colors.c4,13);
            ro.innerHTML='Both models predict bending toward the normal: θ₂ = '+H.fmt(th2*180/Math.PI,3)+'°\nPredicted speed in water: Newton <b>'+H.fmt(n*3e8,3)+' m/s</b> (faster)  vs  Huygens <b>'+H.fmt(3e8/n,3)+' m/s</b> (slower)\nFoucault (1850): light is SLOWER in water → supports Huygens / wave model.';
          });
        } },
        formula:'<div class="eq"><span class="e">Newton: <span class="v3">v<sub>water</sub></span> = <span class="v2">n</span>c</span><span class="e">Huygens: <span class="v1">v<sub>water</sub></span> = <span class="frac"><span>c</span><span><span class="v2">n</span></span></span></span><span class="e">n<sub>1</sub> sin<span class="v4">θ<sub>1</sub></span> = n<sub>2</sub> sin<span class="v4">θ<sub>2</sub></span></span></div><ul class="vars"><li><b>Reflection</b>: both ✔ (elastic bounce / wavelets)</li><li><b>Refraction</b>: both ✔ but opposite speed predictions</li><li><b>Diffraction & interference</b> (Grimaldi, Young): waves ✔, corpuscles ✘</li><li><b>Speed in water</b> (Foucault 1850): slower → waves ✔</li><li><b>Rectilinear propagation / sharp shadows</b>: Newton ✔; Huygens could not explain well (λ tiny)</li><li><b>Polarisation</b>: Huygens’ longitudinal waves ✘ → needed transverse waves</li></ul>',
        trap:'<b>Trap:</b> both models explained refraction — the evidence that distinguished them was the <i>speed of light in water</i> (and later interference). Don’t say Newton’s model “could not explain refraction”. Also, Huygens’ waves were longitudinal, so they could not explain polarisation either.',
        check:{ q:'Newton and Huygens proposed different models of light. Analyse how experimental evidence about refraction and interference was used to evaluate these two models. (5 marks)',
          marks:5,
          steps:['Newton: corpuscles are attracted by the denser medium, increasing the normal component of velocity — so light bends toward the normal and travels <i>faster</i> in water.','Huygens: wavelets travel more slowly in the denser medium, so wavefronts pivot toward the normal — light travels <i>slower</i> in water.','Both models explained Snell’s law, so refraction alone could not decide; Newton’s reputation and sharp shadows kept the corpuscular model dominant for ~100 years.','Young’s double-slit experiment (1801) produced interference fringes — dark bands require waves cancelling, which particles cannot do.','Foucault (1850) measured light to be slower in water than in air, contradicting Newton and supporting the wave model.'],
          criteria:[['Describes Newton’s explanation of refraction (speeds up)',1],['Describes Huygens’ explanation (slows down)',1],['Recognises refraction alone did not distinguish the models',1],['Uses Young’s interference as evidence for waves',1],['Uses Foucault’s speed-in-water result to reject corpuscular model',1]] }
      },
      { id:'p7a-t2-5', title:'Polarisation & Malus’ law',
        syllabus:'conduct investigations quantitatively using the relationship of Malus’ Law I = I_max cos²θ for plane polarisation of light, to evaluate the significance of polarisation in developing a model for light',
        intuition:'<p>A polariser only lets through the component of the electric field along its transmission axis. If the light’s E field is at angle θ to that axis, the amplitude passing is E cosθ, and since intensity ∝ amplitude², I = I<sub>max</sub> cos²θ. Light can only be polarised if its oscillations are sideways — so polarisation proves light is a <b>transverse</b> wave.</p>',
        visual:{ init:function(root,H){
          var s=H.svg(root,720,220), g=H.svgEl(s,'g'); var cv=H.canvas(root,720,200), ctx=cv.ctx; var c=H.controls(root);
          var st=H.slider(c,{label:'analyser angle <span class="v4">θ</span>',min:0,max:180,step:1,value:30,unit:'°',color:H.colors.c4,onInput:draw});
          var tm=H.toggle(c,{label:'Setup',options:[{value:2,label:'Polariser + analyser'},{value:3,label:'Insert 3rd at 90°'}],value:2,onChange:draw});
          var ro=H.readout(root);
          function pol(x,ang,lab,col){ H.svgEl(g,'ellipse',{cx:x,cy:110,rx:26,ry:70,fill:'rgba(140,160,200,0.12)',stroke:H.colors.fg2,'stroke-width':1.5}); var r=ang*Math.PI/180; H.svgEl(g,'line',{x1:x+60*Math.sin(r)*0.37,y1:110-60*Math.cos(r),x2:x-60*Math.sin(r)*0.37,y2:110+60*Math.cos(r),stroke:col,'stroke-width':3}); H.svgEl(g,'text',{x:x,y:205,fill:H.colors.fg2,'font-size':12,'text-anchor':'middle'},lab); }
          function evec(x,ang,amp,col){ var r=ang*Math.PI/180; var L=55*amp; if (L<1) { H.svgEl(g,'text',{x:x,y:115,fill:H.colors.muted,'font-size':12,'text-anchor':'middle'},'0'); return; } H.arrow(g,x,110,x+L*Math.sin(r)*0.6,110-L*Math.cos(r),col,2.5); H.arrow(g,x,110,x-L*Math.sin(r)*0.6,110+L*Math.cos(r),col,2.5); }
          function draw(){
            H.clear(g); var th=st.value, three=tm.value===3, I0=100, I1=I0/2;
            H.svgEl(g,'line',{x1:20,y1:110,x2:700,y2:110,stroke:H.colors.line2,'stroke-dasharray':'4 4'});
            for (var k=0;k<4;k++) evec(60,k*45,0.9,H.colors.fg2);
            H.svgEl(g,'text',{x:60,y:205,fill:H.colors.fg2,'font-size':12,'text-anchor':'middle'},'unpolarised I₀');
            pol(170,0,'polariser (0°)',H.colors.c1); evec(250,0,Math.sqrt(I1/I0*2)*0.7,H.colors.c5);
            var I2,Ifin,ang2=th;
            if (three){ pol(350,th,'middle (θ)',H.colors.c4); I2=I1*Math.pow(Math.cos(th*Math.PI/180),2); evec(440,th,Math.sqrt(I2/I0*2)*0.7,H.colors.c5); pol(540,90,'analyser (90°)',H.colors.c2); Ifin=I2*Math.pow(Math.cos((90-th)*Math.PI/180),2); evec(630,90,Math.sqrt(Ifin/I0*2)*0.7,H.colors.c5); }
            else { pol(380,th,'analyser (θ)',H.colors.c4); Ifin=I1*Math.pow(Math.cos(th*Math.PI/180),2); evec(500,th,Math.sqrt(Ifin/I0*2)*0.7,H.colors.c5); }
            H.svgEl(g,'rect',{x:660,y:80,width:40,height:60,rx:6,fill:'rgba(255,214,90,'+(Ifin/50)+')',stroke:H.colors.fg2});
            H.svgEl(g,'text',{x:680,y:30,fill:H.colors.c5,'font-size':13,'text-anchor':'middle'},'I = '+H.fmt(Ifin,3)+'%');
            // graph
            cv.clear(); var ax=H.axes(cv,{x0:0,x1:180,y0:0,y1:50,xlabel:'θ (°)',ylabel:'I (% of I₀)',xticks:6,yticks:5,pad:{l:52,r:16,t:12,b:36}});
            if (three) ax.plot(function(x){ var r=x*Math.PI/180; return 50*Math.pow(Math.cos(r),2)*Math.pow(Math.sin(r),2); },H.colors.c4,2.5);
            else ax.plot(function(x){ return 50*Math.pow(Math.cos(x*Math.PI/180),2); },H.colors.c4,2.5);
            ctx.fillStyle=H.colors.c5; ctx.beginPath(); ctx.arc(ax.X(th),ax.Y(Ifin),6,0,7); ctx.fill();
            ro.innerHTML='After first polariser: I<sub>max</sub> = I₀/2 = 50%\n'+(three?'Middle: 50 cos²θ = '+H.fmt(I2,3)+'%   →   analyser at 90°: × cos²(90°−θ) = <b>'+H.fmt(Ifin,3)+'%</b>  (max at θ = 45°: 12.5%)':'Analyser: I = I<sub>max</sub> cos²θ = 50 × cos²('+th+'°) = <b>'+H.fmt(Ifin,3)+'%</b>'+(th===90?'  — crossed polarisers: no light':''));
          }
          draw();
        } },
        formula:'<div class="eq"><span class="e"><span class="v5">I</span> = <span class="v1">I<sub>max</sub></span> cos²<span class="v4">θ</span></span><span class="e">unpolarised → polariser: I = ½ I<sub>0</sub></span></div><ul class="vars"><li><b class="v5">I</b> transmitted intensity</li><li><b class="v1">I<sub>max</sub></b> intensity of the plane-polarised light incident on the analyser</li><li><b class="v4">θ</b> angle between polarisation direction and analyser axis</li><li>Amplitude passes as E cosθ; intensity ∝ E²</li></ul>',
        trap:'<b>Trap:</b> I<sub>max</sub> is the intensity of the <i>already polarised</i> light, not the original unpolarised source — the first polariser halves unpolarised light (no cos² applied). With three polarisers, apply cos² to the angle <i>between successive</i> polarisers.',
        check:{ q:'Unpolarised light of intensity 80 W m⁻² passes through three polarising filters. The first has its transmission axis vertical, the second at 30° to the vertical and the third horizontal. (a) Calculate the intensity transmitted by the third filter. (b) Explain why the observation of polarisation was significant for the model of light. (4 marks)',
          marks:4,
          steps:['After filter 1: I = ½ × 80 = 40 W m⁻² (unpolarised light halves)','After filter 2: I = 40 cos²30° = 40 × 0.75 = 30 W m⁻²','After filter 3 (60° from filter 2): I = 30 cos²60° = 30 × 0.25 = <b>7.5 W m⁻²</b> (without the middle filter it would be zero)','(b) Only transverse waves can be polarised, so polarisation showed light is a transverse wave — ruling out Huygens’ longitudinal waves and Newton’s corpuscles, and consistent with Maxwell’s perpendicular E and B fields.'],
          criteria:[['Halves intensity at first filter',1],['Correctly applies Malus’ law with 30°',1],['Correct final answer 7.5 W m⁻² using 60°',1],['Explains polarisation shows light is a transverse wave',1]] }
      }
      ]
    }
    ]
  });
})();
;
(function(){
  var h = 6.626e-34, c = 3.00e8, kB = 1.381e-23, qe = 1.602e-19, b = 2.898e-3;
  function fitEl(e){ e.style.maxWidth='640px'; e.style.display='block'; e.style.margin='0 auto'; return e; }
  function CV(root,H,w,hh){ var cv = H.canvas(root,w,hh); fitEl(cv.canvas); return cv; }
  function SV(root,H,w,hh){ return fitEl(H.svg(root,w,hh)); }
  function gam(beta){ return 1/Math.sqrt(1-beta*beta); }
  function txt(ctx, s, x, y, col, size, align, bold){ ctx.save(); ctx.fillStyle = col; ctx.font = (bold?'600 ':'')+(size||12)+'px system-ui,sans-serif'; ctx.textAlign = align||'left'; ctx.fillText(s, x, y); ctx.restore(); }
  function line(ctx, x1,y1,x2,y2, col, w, dash){ ctx.save(); ctx.strokeStyle=col; ctx.lineWidth=w||1.5; if (dash) ctx.setLineDash(dash); ctx.beginPath(); ctx.moveTo(x1,y1); ctx.lineTo(x2,y2); ctx.stroke(); ctx.restore(); }
  function dot(ctx, x, y, r, col){ ctx.save(); ctx.fillStyle=col; ctx.beginPath(); ctx.arc(x,y,r,0,7); ctx.fill(); ctx.restore(); }
  // approximate wavelength (nm) -> rgb
  function wlColor(nm){
    var r=0,g=0,bb=0;
    if (nm>=380&&nm<440){ r=-(nm-440)/60; bb=1; } else if (nm<490){ g=(nm-440)/50; bb=1; } else if (nm<510){ g=1; bb=-(nm-510)/20; } else if (nm<580){ r=(nm-510)/70; g=1; } else if (nm<645){ r=1; g=-(nm-645)/65; } else if (nm<=750){ r=1; }
    if (nm<380||nm>750) return 'rgb(120,120,140)';
    return 'rgb('+Math.round(r*255)+','+Math.round(g*255)+','+Math.round(bb*255)+')';
  }
  var metals = [ {n:'Caesium', phi:2.1}, {n:'Sodium', phi:2.3}, {n:'Zinc', phi:4.3}, {n:'Copper', phi:4.7} ];

  /* ---------- photoelectric animated simulator ---------- */
  function photoSim(root, H, mode){
    var cv = CV(root, H, 720, 320), ctx = cv.ctx;
    var ctl = H.controls(root);
    var sf = H.slider(ctl, {label:'Frequency <span class="v2">f</span> (×10¹⁴ Hz)', min:3, max:16, step:0.1, value:7, color:H.colors.c2});
    var si = H.slider(ctl, {label:'Intensity (photons/s)', min:1, max:10, step:1, value:4});
    var mi = 1;
    var tm = H.toggle(ctl, {label:'Metal (<span class="v4">ϕ</span>)', options: metals.map(function(m,i){ return {value:i, label:m.n.slice(0,2)}; }), value:1, onChange:function(v){ mi=v; }});
    var model = 'photon';
    if (mode==='evidence') H.toggle(ctl, {label:'Model prediction', options:[{value:'photon',label:'Photon (observed)'},{value:'wave',label:'Wave model'}], value:'photon', onChange:function(v){ model=v; energy=0; }});
    var ro = H.readout(root);
    var photons = [], electrons = [], acc = 0, energy = 0, count = 0, tcount = 0, rate = 0;
    H.loop(root, function(t, dt){
      var f = sf.value*1e14, I = si.value, m = metals[mi];
      var Ephot = h*f/qe, K = Ephot - m.phi;
      var nm = c/f*1e9;
      cv.clear();
      // lamp
      ctx.fillStyle = '#1b2433'; ctx.fillRect(20, 120, 70, 80); txt(ctx,'lamp',55,215,H.colors.muted,11,'center');
      dot(ctx, 90, 160, 14, wlColor(nm));
      // plate
      ctx.fillStyle = '#7d8799'; ctx.fillRect(470, 60, 16, 200); txt(ctx, m.n+' (ϕ = '+m.phi+' eV)', 478, 52, H.colors.c4, 12, 'center', true);
      // collector
      ctx.fillStyle = '#3a4459'; ctx.fillRect(660, 60, 10, 200); txt(ctx,'collector',665,280,H.colors.muted,11,'center');
      acc += dt*I*2.2;
      while (acc > 1){ acc -= 1; photons.push({x:100, y:160+(Math.random()-0.5)*20, ty:80+Math.random()*160}); }
      var emitted = false;
      if (model==='wave'){
        // continuous wave: energy accumulates on plate
        for (var k=0;k<8;k++){ var yy = 160; ctx.save(); ctx.strokeStyle = wlColor(nm); ctx.globalAlpha = 0.25+0.05*I; ctx.lineWidth=2; ctx.beginPath(); for (var x=100;x<470;x+=3){ var y = 70+k*25 + 6*Math.sin((x - t*200)/ (8+ (16-sf.value)*1.5)); if (x===100) ctx.moveTo(x,y); else ctx.lineTo(x,y);} ctx.stroke(); ctx.restore(); }
        energy += dt*I*0.06; if (energy>1){ energy=0; for (var j=0;j<3;j++) electrons.push({x:488, y:90+Math.random()*140, vx:60+I*8, vy:(Math.random()-0.5)*20}); }
        ctx.fillStyle = H.colors.c5; ctx.fillRect(440, 270, 60*Math.min(1,energy), 8); ctx.strokeStyle=H.colors.line2; ctx.strokeRect(440,270,60,8);
        txt(ctx,'energy "soaking in"',470,295,H.colors.c5,11,'center');
        txt(ctx,'Wave model: any f works after a time delay; brighter → faster electrons', 360, 24, H.colors.warn, 13, 'center', true);
      } else {
        for (var i=photons.length-1;i>=0;i--){ var p = photons[i]; p.x += dt*300; p.y += (p.ty-p.y)*dt*1.8;
          ctx.save(); ctx.strokeStyle = wlColor(nm); ctx.lineWidth=2; ctx.beginPath(); for (var s=-14;s<=0;s+=2){ var yy2 = p.y+3*Math.sin((p.x+s)/(2+ (16-sf.value)*0.35)); if (s===-14) ctx.moveTo(p.x+s,yy2); else ctx.lineTo(p.x+s,yy2);} ctx.stroke(); ctx.restore();
          if (p.x >= 468){ photons.splice(i,1); if (K>0){ electrons.push({x:488, y:p.y, vx:40+Math.sqrt(K)*110, vy:(Math.random()-0.5)*30}); count++; } }
        }
      }
      for (var e=electrons.length-1;e>=0;e--){ var el = electrons[e]; el.x += el.vx*dt; el.y += el.vy*dt; dot(ctx, el.x, el.y, 4, H.colors.c3); if (el.x>660) electrons.splice(e,1); }
      tcount += dt; if (tcount>1){ rate = count/tcount; count=0; tcount=0; }
      // ammeter
      ctx.strokeStyle = H.colors.line2; ctx.strokeRect(560, 280, 60, 30); txt(ctx, 'I ∝ '+(model==='wave'? '?' : (K>0? I : 0)), 590, 300, H.colors.fg, 12, 'center');
      // energy bar diagram
      var bx = 210, by = 300, sc = 22;
      txt(ctx, 'Photon energy hf vs work function:', 110, 250, H.colors.fg2, 11);
      ctx.fillStyle = H.colors.c2; ctx.fillRect(bx-100, by-26, Ephot*sc, 10); txt(ctx, 'hf = '+Ephot.toFixed(2)+' eV', bx-100+Ephot*sc+6, by-17, H.colors.c2, 11);
      ctx.fillStyle = H.colors.c4; ctx.fillRect(bx-100, by-10, m.phi*sc, 10); txt(ctx, 'ϕ = '+m.phi+' eV', bx-100+m.phi*sc+6, by-1, H.colors.c4, 11);
      if (model==='photon') txt(ctx, K>0? 'Each photon ejects ≤ 1 electron' : 'f below threshold: NO electrons, however bright', 360, 24, K>0? H.colors.good : H.colors.bad, 13, 'center', true);
      var f0 = m.phi*qe/h;
      ro.innerHTML = 'λ = '+nm.toFixed(0)+' nm   <b>E = hf = '+Ephot.toFixed(2)+' eV</b>   threshold f₀ = ϕ/h = '+H.fmt(f0)+' Hz\n' +
        (model==='wave' ? 'Wave model predicts emission at ALL frequencies after a delay, and K_max rising with intensity — NOT observed.' :
        (K>0 ? '<b>K_max = hf − ϕ = '+K.toFixed(2)+' eV</b> (independent of intensity). Intensity only changes the NUMBER of electrons (current).' : 'K_max < 0 → no emission. Raising intensity just sends more photons that are each too weak.'));
    });
  }

  HSC.registerModule({
    subject: 'physics', id: 'p7', title: 'Module 7: The Nature of Light', order: 7, part: 2,
    topics: [
    {
      id: 'p7b-t1', title: 'Light: Quantum Model',
      iq: 'Inquiry question: What evidence supports the particle model of light and what are the implications of this evidence for the development of the quantum model of light?',
      points: [
      {
        id: 'p7b-t1-1', title: 'Black body radiation, Wien’s law & Planck',
        syllabus: 'analyse the experimental evidence gathered about black body radiation, including Wien’s Law related to Planck’s contribution to a changed model of light: λ_max = b/T',
        intuition: '<p>A black body absorbs everything and re-emits a smooth spectrum that depends only on its temperature. Hotter objects emit more at every wavelength and their peak shifts to shorter wavelengths (red → white → blue). Classical wave theory predicted infinite energy at short wavelengths (the “ultraviolet catastrophe”); Planck fixed it by assuming energy is emitted in packets E = hf.</p>',
        visual: { init: function(root, H){
          var cv = CV(root, H, 720, 340), ctx = cv.ctx;
          var ctl = H.controls(root), ro = H.readout(root);
          var sT = H.slider(ctl, {label:'Temperature <span class="v2">T</span>', min:2500, max:12000, step:50, value:5800, unit:'K', fmt:function(v){return v.toFixed(0);}, color:H.colors.c2, onInput:draw});
          var rj = false; H.toggle(ctl, {label:'Classical (Rayleigh–Jeans)', options:[{value:false,label:'Hide'},{value:true,label:'Show'}], value:false, onChange:function(v){ rj=v; draw(); }});
          function B(lnm, T){ var l = lnm*1e-9; return 2*h*c*c/Math.pow(l,5)/(Math.exp(h*c/(l*kB*T))-1); }
          function RJ(lnm, T){ var l = lnm*1e-9; return 2*c*kB*T/Math.pow(l,4); }
          function draw(){
            var T = sT.value; cv.clear();
            var peak = B(b/T*1e9, T), ref = B(b/5800*1e9, 5800), ymax = Math.max(peak, ref)*1.15;
            var ax = H.axes(cv, {x0:0, x1:3000, y0:0, y1:ymax, xlabel:'wavelength λ (nm)', ylabel:'spectral intensity', yfmt:function(){return '';}, xticks:6, yticks:4});
            // visible band
            for (var nm=380; nm<750; nm+=4){ ctx.fillStyle = wlColor(nm); ctx.globalAlpha=0.22; ctx.fillRect(ax.X(nm), ax.Y(ymax), ax.X(nm+4)-ax.X(nm)+0.5, ax.Y(0)-ax.Y(ymax)); }
            ctx.globalAlpha=1; txt(ctx,'visible',ax.X(565),ax.Y(0)-8,H.colors.fg2,11,'center');
            ax.plot(function(x){ return B(x,5800); }, '#5a6478', 1.5, 20, 3000);
            txt(ctx,'Sun 5800 K', ax.X(1300), ax.Y(B(1300,5800))-6, H.colors.muted, 11);
            if (rj) { ax.plot(function(x){ var v = RJ(x,T); return v>ymax*1.05? NaN : v; }, H.colors.bad, 2, 20, 3000); txt(ctx,'classical prediction → ∞ (UV catastrophe)', ax.X(700), ax.Y(ymax*0.9), H.colors.bad, 12, 'left', true); }
            ax.plot(function(x){ return B(x,T); }, H.colors.c2, 3, 20, 3000);
            var lp = b/T*1e9;
            line(ctx, ax.X(lp), ax.Y(0), ax.X(lp), ax.Y(B(lp,T)), H.colors.c1, 1.5, [5,4]);
            txt(ctx, 'λmax = '+lp.toFixed(0)+' nm', ax.X(lp)+6, ax.Y(B(lp,T))-6, H.colors.c1, 13, 'left', true);
            // star colour swatch
            var col = T<3500?'#ff8a4a':T<5000?'#ffc27a':T<6500?'#fff2d8':T<8500?'#e8eeff':'#a9c4ff';
            dot(ctx, 680, 40, 18, col); txt(ctx,'glow colour',680,72,H.colors.muted,10,'center');
            ro.innerHTML = '<b>λ_max = b/T = 2.898×10⁻³ / '+T.toFixed(0)+' = '+H.fmt(lp*1e-9)+' m</b>\nDoubling T halves λ_max. Total power rises steeply (∝ T⁴), so the whole curve grows, not just shifts.';
          }
          draw();
        }},
        formula: '<div class="eq"><span class="e"><span class="v1">λ<sub>max</sub></span> = <span class="frac"><span class="v3">b</span><span class="v2">T</span></span></span><span class="e"><span class="v5">E</span> = <span class="v6">h</span><span class="v4">f</span></span></div><ul class="vars"><li><b class="v1">λ<sub>max</sub></b> peak wavelength (m)</li><li><b class="v3">b</b> Wien’s constant 2.898×10⁻³ m K</li><li><b class="v2">T</b> absolute temperature (K)</li><li><b class="v5">E</b> energy of one quantum (J); <b class="v6">h</b> = 6.626×10⁻³⁴ J s</li></ul>',
        trap: '<b>Trap:</b> Planck quantised the <i>energy of the oscillators</i> (emission) to fit the curve — he saw it as a mathematical fix. It was Einstein (photoelectric effect) who proposed light itself travels as quanta. Also: T must be in kelvin.',
        check: {
          q: 'The spectrum of a star peaks at 480 nm.<br>(a) Calculate the surface temperature of the star. (1 mark)<br>(b) Explain how the shape of black body curves led to a change in the model of light. (3 marks)',
          marks: 4,
          steps: [
            '(a) T = b/λ<sub>max</sub> = 2.898×10⁻³ / 4.80×10⁻⁷ = <b>6.04×10³ K</b>',
            '(b) Measured curves rise to a peak then fall to zero at short wavelengths; the peak shifts to shorter λ as T rises (Wien’s law).',
            'Classical (wave) theory treated energy as continuous and predicted intensity increasing without limit as λ → 0 — the ultraviolet catastrophe — contradicting experiment.',
            'Planck proposed energy is emitted in discrete quanta E = hf. High-frequency quanta need so much energy they are rarely emitted, so the curve falls at short λ, matching data. This began the quantum model, later extended by Einstein to light itself (photons).'
          ],
          criteria: [['Correct temperature with unit', 1], ['Describes observed curve shape / failure of classical prediction (UV catastrophe)', 1], ['Explains Planck’s quantisation E = hf and how it matches the curve', 1], ['Links to the change from a continuous wave model to a quantum model of light', 1]]
        }
      },
      {
        id: 'p7b-t1-2', title: 'Photoelectric evidence against the wave model',
        syllabus: 'investigate the evidence from photoelectric effect investigations that demonstrated inconsistency with the wave model for light',
        intuition: '<p>Shine light on a clean metal and electrons can be knocked out. If light were only a wave, any colour should work given enough brightness or time. Instead there is a sharp threshold frequency, emission is instant, and brightness only changes how many electrons come out — never how fast they go.</p>',
        visual: { init: function(root, H){ photoSim(root, H, 'evidence'); } },
        formula: '<div class="eq"><span class="e"><span class="v5">E</span> = <span class="v6">h</span><span class="v2">f</span></span><span class="e"><span class="v2">f</span><sub>0</sub> = <span class="frac"><span class="v4">ϕ</span><span class="v6">h</span></span></span></div><ul class="vars"><li><b>Observation</b> → <b>Wave prediction</b> → <b>Photon explanation</b></li><li>Threshold <span class="v2">f</span><sub>0</sub> exists → any f works if bright → one photon must have hf ≥ <span class="v4">ϕ</span></li><li>No time delay → delay while energy builds up → energy delivered in one packet</li><li>K<sub>max</sub> independent of intensity → brighter = faster e⁻ → intensity = photon number only</li><li>K<sub>max</sub> rises with <span class="v2">f</span> → no dependence → <span class="v5">E</span> = <span class="v6">h</span><span class="v2">f</span></li></ul>',
        trap: '<b>Trap:</b> Increasing intensity increases the photocurrent (number of electrons), <i>not</i> K<sub>max</sub>. And below threshold, brighter light still gives <b>zero</b> current — don’t say “a small current”.',
        check: {
          q: 'Describe TWO observations from photoelectric effect experiments and explain why each is inconsistent with the wave model of light. (4 marks)',
          marks: 4,
          steps: [
            'Observation 1: no electrons are emitted below a threshold frequency, no matter how intense the light.',
            'Wave model: energy of a wave depends on amplitude (intensity), so sufficiently intense light of any frequency should eventually eject electrons. Inconsistent.',
            'Observation 2: the maximum kinetic energy of photoelectrons depends on frequency but is independent of intensity.',
            'Wave model: more intense light delivers more energy per second to each electron, so K<sub>max</sub> should increase with intensity. Inconsistent. (Alternatively: emission is instantaneous, whereas the wave model predicts a time delay at low intensity.)'
          ],
          criteria: [['Describes first observation', 1], ['Explains why first observation contradicts wave model', 1], ['Describes second observation', 1], ['Explains why second observation contradicts wave model', 1]]
        }
      },
      {
        id: 'p7b-t1-3', title: 'Analysing K_max = hf − ϕ',
        syllabus: 'analyse the photoelectric effect K_max = hf − ϕ as it occurs in metallic elements by applying the law of conservation of energy and the photon model of light',
        intuition: '<p>One photon gives all its energy hf to one electron. Part of it (the work function ϕ) pays the “exit fee” to escape the metal; whatever is left is the electron’s kinetic energy. Graph K<sub>max</sub> against f and every metal gives a straight line of the same slope h, shifted by its own ϕ.</p>',
        visual: { init: function(root, H){
          var cv = CV(root, H, 720, 340), ctx = cv.ctx;
          var ctl = H.controls(root), ro = H.readout(root);
          var sf = H.slider(ctl, {label:'Frequency <span class="v2">f</span> (×10¹⁴ Hz)', min:0, max:20, step:0.1, value:12, color:H.colors.c2, onInput:draw});
          var mi = 2; H.toggle(ctl, {label:'Metal (<span class="v4">ϕ</span>)', options: metals.map(function(m,i){ return {value:i, label:m.n}; }), value:2, onChange:function(v){ mi=v; draw(); }});
          function draw(){
            cv.clear(); var f = sf.value*1e14;
            var ax = H.axes(cv, {x0:0, x1:20, y0:-5, y1:5, xlabel:'frequency f (×10¹⁴ Hz)', ylabel:'K_max (eV)', xticks:10, yticks:10});
            line(ctx, ax.X(0), ax.Y(0), ax.X(20), ax.Y(0), H.colors.fg2, 1.2);
            metals.forEach(function(m, i){
              var on = i===mi;
              ax.plot(function(x){ return h*x*1e14/qe - m.phi; }, on? H.colors.c3 : '#3a4459', on?3:1.5, 0, 20);
              var x0 = m.phi*qe/h/1e14;
              if (!on) txt(ctx, m.n, ax.X(x0)+4, ax.Y(0)+14+ (i%2)*12, H.colors.muted, 10);
            });
            var m = metals[mi], f0 = m.phi*qe/h, K = h*f/qe - m.phi;
            // intercepts
            dot(ctx, ax.X(f0/1e14), ax.Y(0), 5, H.colors.c2); txt(ctx, 'f₀ = '+H.fmt(f0)+' Hz', ax.X(f0/1e14)+8, ax.Y(0)-8, H.colors.c2, 12, 'left', true);
            dot(ctx, ax.X(0), ax.Y(-m.phi), 5, H.colors.c4); txt(ctx, 'y-int = −ϕ = −'+m.phi+' eV', ax.X(0)+8, ax.Y(-m.phi)+4, H.colors.c4, 12, 'left', true);
            line(ctx, ax.X(sf.value), ax.Y(-5), ax.X(sf.value), ax.Y(5), H.colors.c2, 1, [4,4]);
            if (K>0) dot(ctx, ax.X(sf.value), ax.Y(K), 6, H.colors.c3);
            txt(ctx, 'gradient = h (same for every metal)', ax.X(10.5), ax.Y(4.4), H.colors.c6, 12, 'left', true);
            ro.innerHTML = '<b>K_max = hf − ϕ = '+(h*f/qe).toFixed(2)+' − '+m.phi+' = '+(K>0? K.toFixed(2)+' eV = '+H.fmt(K*qe)+' J' : 'negative → no emission')+'</b>' +
              (K>0? '\nStopping voltage V₀ = K_max/e = '+K.toFixed(2)+' V    v_max = √(2K/m) = '+H.fmt(Math.sqrt(2*K*qe/9.109e-31))+' m/s' : '\nf < f₀ for '+m.n+': photon energy is less than the work function.');
          }
          draw();
        }},
        formula: '<div class="eq"><span class="e"><span class="v3">K<sub>max</sub></span> = <span class="v6">h</span><span class="v2">f</span> − <span class="v4">ϕ</span></span><span class="e"><span class="v5">E</span> = <span class="v6">h</span><span class="v2">f</span> = <span class="frac"><span><span class="v6">h</span>c</span><span>λ</span></span></span></div><ul class="vars"><li><b class="v3">K<sub>max</sub></b> max kinetic energy of photoelectron (J or eV)</li><li><b class="v6">h</b> Planck’s constant = gradient of K<sub>max</sub>–f graph</li><li><b class="v2">f</b> frequency of incident light (Hz)</li><li><b class="v4">ϕ</b> work function = −(y-intercept); <span class="v2">f</span><sub>0</sub> = <span class="v4">ϕ</span>/<span class="v6">h</span> is the x-intercept</li></ul>',
        trap: '<b>Trap:</b> Mixing eV and J. Convert with 1 eV = 1.602×10⁻¹⁹ J before using h = 6.626×10⁻³⁴ J s. It is <i>maximum</i> KE — electrons deeper in the metal lose extra energy and come out slower.',
        check: {
          q: 'Ultraviolet light of wavelength 250 nm shines on zinc (work function 4.3 eV).<br>(a) Calculate the maximum kinetic energy of the emitted electrons in joules. (3 marks)<br>(b) Calculate the threshold frequency of zinc. (1 mark)',
          marks: 4,
          steps: [
            'E = hc/λ = (6.626×10⁻³⁴)(3.00×10⁸)/(2.50×10⁻⁷) = 7.95×10⁻¹⁹ J',
            'ϕ = 4.3 × 1.602×10⁻¹⁹ = 6.89×10⁻¹⁹ J',
            'K<sub>max</sub> = hf − ϕ = 7.95×10⁻¹⁹ − 6.89×10⁻¹⁹ = <b>1.1×10⁻¹⁹ J</b> (≈ 0.66 eV)',
            '(b) f₀ = ϕ/h = 6.89×10⁻¹⁹ / 6.626×10⁻³⁴ = <b>1.0×10¹⁵ Hz</b>'
          ],
          criteria: [['Calculates photon energy', 1], ['Converts work function to joules', 1], ['Correct K<sub>max</sub> with unit', 1], ['Correct threshold frequency', 1]]
        }
      }
      ]
    },
    {
      id: 'p7b-t2', title: 'Light and Special Relativity',
      iq: 'Inquiry question: How does the behaviour of light affect concepts of time, space and matter?',
      points: [
      {
        id: 'p7b-t2-1', title: 'Evidence for Einstein’s two postulates',
        syllabus: 'analyse and evaluate the evidence confirming or denying Einstein’s two postulates: the speed of light in a vacuum is an absolute constant; all inertial frames of reference are equivalent',
        intuition: '<p>If light travelled through an “aether”, Earth’s motion should make light faster one way than another. Michelson and Morley rotated a very sensitive interferometer looking for that difference and found nothing. Einstein took this at face value: c is the same for every inertial observer, and no experiment can tell which inertial frame is “really” at rest.</p>',
        visual: { init: function(root, H){
          var s = SV(root, H, 720, 340); var g = H.svgEl(s,'g');
          var ctl = H.controls(root), ro = H.readout(root);
          var sa = H.slider(ctl, {label:'Rotate apparatus θ', min:0, max:180, step:1, value:0, unit:'°', onInput:draw});
          var mode = 'pred'; H.toggle(ctl, {label:'Fringes', options:[{value:'pred',label:'Aether prediction'},{value:'obs',label:'Observed'}], value:'pred', onChange:function(v){ mode=v; draw(); }});
          var C = H.colors;
          function draw(){
            H.clear(g); var th = sa.value*Math.PI/180;
            H.svgEl(g,'text',{x:20,y:24,fill:C.fg2,'font-size':13,'font-weight':600},'Michelson–Morley interferometer (1887)');
            H.arrow(g, 40, 70, 150, 70, C.c5, 2.5, {label:'aether wind?', dy:-8, dx:-110});
            var cx = 230, cy = 190, L = 110;
            var rg = H.svgEl(g,'g',{transform:'rotate('+(-sa.value)+' '+cx+' '+cy+')'});
            H.svgEl(rg,'circle',{cx:cx,cy:cy,r:L+22,fill:'none',stroke:'#26324a','stroke-dasharray':'4 5'});
            H.svgEl(rg,'line',{x1:cx-L,y1:cy,x2:cx+L,y2:cy,stroke:C.c1,'stroke-width':3});
            H.svgEl(rg,'line',{x1:cx,y1:cy,x2:cx,y2:cy-L,stroke:C.c2,'stroke-width':3});
            H.svgEl(rg,'line',{x1:cx,y1:cy,x2:cx,y2:cy+L*0.6,stroke:C.fg2,'stroke-width':2,'stroke-dasharray':'4 3'});
            H.svgEl(rg,'rect',{x:cx-16,y:cy-3,width:32,height:6,fill:'#9fb3d1',transform:'rotate(-45 '+cx+' '+cy+')'});
            H.svgEl(rg,'rect',{x:cx+L,y:cy-16,width:6,height:32,fill:'#cfd6e4'});
            H.svgEl(rg,'rect',{x:cx-16,y:cy-L-6,width:32,height:6,fill:'#cfd6e4'});
            H.svgEl(rg,'circle',{cx:cx-L,cy:cy,r:9,fill:C.c5});
            H.svgEl(rg,'rect',{x:cx-10,y:cy+L*0.6,width:20,height:12,fill:'#3a4459'});
            H.svgEl(g,'text',{x:cx-L-30,y:cy+40,fill:C.c1,'font-size':12},'arm 1');
            H.svgEl(g,'text',{x:cx+10,y:cy-L-12,fill:C.c2,'font-size':12},'arm 2');
            // fringes
            var shift = mode==='pred' ? 0.4*Math.sin(th)*Math.sin(th)*2 - 0.4 : 0;
            var fx = 430, fy = 70, fw = 260, fh = 110;
            H.svgEl(g,'text',{x:fx,y:fy-10,fill:C.fg2,'font-size':12},'Fringe pattern at detector');
            for (var i=0;i<fw;i+=2){ var I = 0.5+0.5*Math.cos(2*Math.PI*(i/40 + shift)); H.svgEl(g,'rect',{x:fx+i,y:fy,width:2,height:fh,fill:'rgb('+Math.round(255*I)+','+Math.round(220*I)+','+Math.round(60*I)+')'}); }
            H.svgEl(g,'line',{x1:fx+fw/2,y1:fy-4,x2:fx+fw/2,y2:fy+fh+4,stroke:C.c4,'stroke-width':2});
            var fs = mode==='pred' ? (0.4*Math.cos(2*th)).toFixed(2) : '< 0.01';
            H.svgEl(g,'text',{x:fx,y:fy+fh+24,fill:mode==='pred'?C.warn:C.good,'font-size':13,'font-weight':600}, mode==='pred' ? 'Predicted shift ≈ 0.4 fringe on 90° rotation' : 'Observed: NO shift (null result)');
            H.svgEl(g,'text',{x:fx,y:fy+fh+46,fill:C.fg2,'font-size':12}, 'fringe offset now: '+fs);
            H.svgEl(g,'text',{x:fx,y:fy+fh+80,fill:C.muted,'font-size':11.5}, 'Postulate 1: c constant for all observers');
            H.svgEl(g,'text',{x:fx,y:fy+fh+98,fill:C.muted,'font-size':11.5}, 'Postulate 2: laws of physics same in all inertial frames');
          }
          draw();
          ro.innerHTML = '<b>Evidence FOR:</b> M–M null result (no aether, c same in all directions); 1964 CERN π⁰ decays at 0.99975c emitted γ-rays measured at c (not c + v);\nGPS, particle accelerators and muons all match predictions built on the postulates; a stationary or moving lab gives identical results (no absolute rest frame).\n<b>Evaluate:</b> no reliable experiment has contradicted either postulate; M–M was designed for aether, so it supports postulate 1 indirectly.';
        }},
        formula: '<div class="eq"><span class="e">Galilean: <span class="v1">u</span>′ = <span class="v1">c</span> + <span class="v2">v</span> ✗</span><span class="e">Einstein: <span class="v1">c</span> = 3.00×10⁸ m s⁻¹ for every inertial observer ✓</span></div><ul class="vars"><li><b class="v1">c</b> speed of light in a vacuum — invariant</li><li><b class="v2">v</b> speed of source/observer — does not add to c</li><li><b>Inertial frame</b>: non-accelerating; no experiment inside it can detect its uniform motion</li></ul>',
        trap: '<b>Trap:</b> Einstein did not need M–M to “prove” relativity — he built it from Maxwell’s equations (c = 1/√(μ₀ε₀) contains no frame). In an “evaluate” answer, state that evidence <i>supports</i>, never “proves”, and name the experiment and its result.',
        check: {
          q: 'Evaluate the evidence that supports Einstein’s postulate that the speed of light in a vacuum is constant for all observers. (4 marks)',
          marks: 4,
          steps: [
            'Michelson–Morley (1887): a rotating interferometer should have shown a fringe shift if light’s speed depended on Earth’s motion through an aether. A null result was obtained, consistent with c being the same in all directions/frames.',
            'Direct test (CERN 1964): γ-rays from neutral pions moving at ≈0.99975c were measured to travel at c, not c + v, directly supporting the postulate.',
            'Indirect support: predictions derived from the postulate (time dilation in muons, atomic clocks/GPS, accelerator particles never exceeding c) are confirmed to high precision.',
            'Judgement: the evidence is consistent, repeated and from independent methods, so it strongly supports the postulate (no experiment has contradicted it), though experiments support rather than prove it.'
          ],
          criteria: [['Describes M–M experiment and null result', 1], ['Describes a further direct or indirect piece of evidence', 1], ['Links the evidence to the constancy of c', 1], ['Makes a supported judgement about the strength of the evidence', 1]]
        }
      },
      {
        id: 'p7b-t2-2', title: 'Time dilation: the light clock',
        syllabus: 'investigate the evidence, from Einstein’s thought experiments and subsequent experimental validation, for time dilation t = t₀/√(1 − v²/c²) and analyse quantitatively situations in which it is observed',
        intuition: '<p>A light clock ticks each time a pulse bounces between two mirrors. Watched while moving, the pulse travels a longer diagonal path — but at the same speed c — so each tick takes longer. Moving clocks run slow, as measured by an observer who sees them moving.</p>',
        visual: { init: function(root, H){
          var cv = CV(root, H, 720, 330), ctx = cv.ctx;
          var ctl = H.controls(root), ro = H.readout(root);
          var sv = H.slider(ctl, {label:'Speed <span class="v2">v</span>/c', min:0, max:0.99, step:0.01, value:0.6, color:H.colors.c2});
          var C = H.colors, D = 150, ph0 = 0, ph1 = 0, ticks0 = 0, ticks1 = 0, xoff = 0, path = [];
          H.loop(root, function(t, dt){
            var beta = sv.value, g = gam(beta);
            cv.clear();
            var spd = 1.2; // ticks/s for rest clock (each tick = up+down)
            ph0 += dt*spd; if (ph0>=1){ ph0-=1; ticks0++; }
            ph1 += dt*spd/g; if (ph1>=1){ ph1-=1; ticks1++; path=[]; }
            // rest clock
            var x0 = 110, yb = 260, yt = yb-D;
            txt(ctx,'Clock at rest (proper time t₀)',x0,30,C.c1,13,'center',true);
            line(ctx, x0-30, yt, x0+30, yt, C.fg2, 4); line(ctx, x0-30, yb, x0+30, yb, C.fg2, 4);
            var yy = ph0<0.5 ? yb - D*ph0*2 : yt + D*(ph0-0.5)*2;
            dot(ctx, x0, yy, 6, C.c5);
            line(ctx, x0, yb, x0, yy, C.c1, 2);
            txt(ctx,'ticks: '+ticks0, x0, yb+30, C.c1, 13, 'center');
            // moving clock
            var span = 400, xs = 250;
            var u = beta * D * 2 * 0.5; // horizontal displacement during half tick, in px (scaled)
            var xstart = xs + 20, half = beta/Math.sqrt(1-beta*beta+1e-9);
            var dxHalf = D*beta*g; // horizontal distance per half-tick: v * (g*D/c) with D/c unit
            var scale = Math.min(1, (span-40)/(2*dxHalf+1));
            var dx = dxHalf*scale;
            var mx = xstart + 2*dx*ph1;
            txt(ctx,'Moving clock seen from ground (time t)',xs+span/2,30,C.c2,13,'center',true);
            line(ctx, mx-30, yt, mx+30, yt, C.fg2, 4); line(ctx, mx-30, yb, mx+30, yb, C.fg2, 4);
            H.ctxArrow(ctx, mx+40, yb+16, mx+80, yb+16, C.c2, 2);
            txt(ctx,'v',mx+86,yb+20,C.c2,13,'left',true);
            var py = ph1<0.5 ? yb - D*ph1*2 : yt + D*(ph1-0.5)*2;
            // diagonal path
            ctx.save(); ctx.strokeStyle=C.c4; ctx.lineWidth=2; ctx.setLineDash([6,4]); ctx.beginPath(); ctx.moveTo(xstart, yb); ctx.lineTo(xstart+dx, yt); ctx.lineTo(xstart+2*dx, yb); ctx.stroke(); ctx.restore();
            dot(ctx, mx, py, 6, C.c5);
            txt(ctx,'ct/2',xstart+dx/2-28,(yb+yt)/2,C.c4,12,'right');
            txt(ctx,'ticks: '+ticks1, xs+span/2, yb+30, C.c2, 13, 'center');
            ro.innerHTML = 'γ = 1/√(1 − v²/c²) = <b>'+g.toFixed(3)+'</b>    1 tick (t₀ = 1.00 s on the moving clock) → ground observer measures <b>t = '+g.toFixed(3)+' s</b>\nPythagoras: (ct/2)² = (ct₀/2)² + (vt/2)²  ⇒  t = t₀/√(1 − v²/c²)';
          });
        }},
        formula: '<div class="eq"><span class="e"><span class="v2">t</span> = <span class="frac"><span><span class="v1">t<sub>0</sub></span></span><span><span class="sqrt"><span>1 − <span class="frac"><span><span class="v6">v</span><sup>2</sup></span><span>c<sup>2</sup></span></span></span></span></span></span></span></div><ul class="vars"><li><b class="v1">t<sub>0</sub></b> proper time — measured by the clock at rest relative to the event (both events at the same place)</li><li><b class="v2">t</b> dilated time measured by the observer who sees the clock moving</li><li><b class="v6">v</b> relative speed; c = 3.00×10⁸ m s⁻¹</li></ul>',
        trap: '<b>Trap:</b> Proper time t₀ is always the <i>shortest</i> and belongs to the frame where the clock is at rest — not “the Earth frame” by default. Neither observer feels their own time slow down; each sees the <i>other’s</i> clock run slow.',
        check: {
          q: 'An astronaut travels at 0.80c to a distant star. Her on-board clock records the journey as 3.0 years.<br>(a) Calculate the journey time measured by an observer on Earth. (2 marks)<br>(b) Calculate the distance to the star in the Earth frame, in light-years. (1 mark)',
          marks: 3,
          steps: [
            'Proper time t₀ = 3.0 y (clock travels with the astronaut). √(1 − 0.80²) = √0.36 = 0.60',
            't = t₀/√(1 − v²/c²) = 3.0/0.60 = <b>5.0 years</b>',
            '(b) d = vt = 0.80c × 5.0 y = <b>4.0 light-years</b>'
          ],
          criteria: [['Identifies proper time and substitutes correctly', 1], ['Correct Earth time with unit', 1], ['Correct Earth-frame distance', 1]]
        }
      },
      {
        id: 'p7b-t2-3', title: 'Length contraction & cosmic muons',
        syllabus: 'length contraction l = l₀√(1 − v²/c²); analyse quantitatively observations of cosmic-origin muons at the Earth’s surface',
        intuition: '<p>Muons made high in the atmosphere live only ~2 μs at rest — far too short to reach the ground even at almost c. Yet we detect lots of them. In Earth’s frame their clocks run slow; in the muon’s frame the atmosphere is contracted to a short distance. Both views predict the same survivors.</p>',
        visual: { init: function(root, H){
          var cv = CV(root, H, 720, 340), ctx = cv.ctx;
          var ctl = H.controls(root), ro = H.readout(root);
          var sv = H.slider(ctl, {label:'Muon speed <span class="v6">v</span>/c', min:0.9, max:0.9995, step:0.0005, value:0.998, fmt:function(v){return v.toFixed(4);}, color:H.colors.c6});
          var frame = 'earth'; H.toggle(ctl, {label:'Frame', options:[{value:'earth',label:'Earth frame'},{value:'muon',label:'Muon frame'}], value:'earth', onChange:function(v){ frame=v; }});
          var C = H.colors, prog = 0, mu = [];
          for (var i=0;i<60;i++) mu.push({x:40+Math.random()*130, alive:true, r:Math.random()});
          H.loop(root, function(t, dt){
            var beta = sv.value, g = gam(beta), L0 = 10e3, th = 1.56e-6;
            var tE = L0/(beta*c), nH = tE/(th*g), surv = Math.pow(0.5, nH), survC = Math.pow(0.5, tE/th);
            var L = L0/g;
            cv.clear();
            prog += dt*0.25; if (prog>1.15){ prog=0; mu.forEach(function(m){ m.r=Math.random(); }); }
            var p = Math.min(1, prog);
            var top = 50, bot = 290, H0 = bot-top;
            var Hd = frame==='earth' ? H0 : H0/Math.min(g, 12)*1;
            var y0 = frame==='earth' ? top : bot - Hd;
            // atmosphere
            var grd = ctx.createLinearGradient(0, y0, 0, bot); grd.addColorStop(0,'#0f1a2e'); grd.addColorStop(1,'#1d3556');
            ctx.fillStyle = grd; ctx.fillRect(30, y0, 340, bot-y0);
            ctx.fillStyle = '#2d4a2a'; ctx.fillRect(30, bot, 340, 14); txt(ctx,'ground',200,bot+30,C.muted,11,'center');
            txt(ctx, frame==='earth' ? 'l₀ = 10.0 km' : 'l = '+(L/1000).toFixed(2)+' km', 380, (y0+bot)/2, C.c3, 13, 'left', true);
            line(ctx, 375, y0, 375, bot, C.c3, 1.5);
            // muons fall
            var frac = Math.pow(0.5, p*nH);
            mu.forEach(function(m){ var y = y0 + (bot-y0)*p; if (m.r < frac) dot(ctx, m.x+ (m.x>100? 120:60), y, 4, C.c6); });
            txt(ctx, frame==='earth' ? 'Muon clock runs slow: half-life '+(th*g*1e6).toFixed(1)+' μs' : 'Atmosphere rushes up, contracted by γ', 200, 30, C.c6, 12, 'center', true);
            // bars
            var bx = 500, bw = 60, bh = 220;
            function bar(x, v, col, lab){ ctx.fillStyle='#1b2433'; ctx.fillRect(x, bot-bh, bw, bh); var hh = Math.max(1, bh*v); ctx.fillStyle=col; ctx.fillRect(x, bot-hh, bw, hh); txt(ctx, lab, x+bw/2, bot+16, C.fg2, 11, 'center'); txt(ctx, (v*100<0.01? v.toExponential(1) : (v*100).toFixed(1)+'%'), x+bw/2, bot-hh-6, col, 12, 'center', true); }
            bar(bx, surv, C.c3, 'relativity'); bar(bx+90, survC, C.bad, 'classical');
            txt(ctx,'fraction reaching ground', bx+75, top-8, C.fg2, 12, 'center');
            ro.innerHTML = 'γ = '+g.toFixed(2)+'   Earth-frame trip time = l₀/v = '+(tE*1e6).toFixed(1)+' μs\nEarth frame: dilated half-life = '+(th*g*1e6).toFixed(1)+' μs → '+nH.toFixed(2)+' half-lives\nMuon frame: l = l₀√(1−v²/c²) = '+(L/1000).toFixed(2)+' km, trip = '+(L/(beta*c)*1e6).toFixed(2)+' μs → same '+nH.toFixed(2)+' half-lives\n<b>Survivors: '+(surv*100).toFixed(1)+'%</b> (classical: '+survC.toExponential(1)+')';
          });
        }},
        formula: '<div class="eq"><span class="e"><span class="v3">l</span> = <span class="v3">l<sub>0</sub></span><span class="sqrt"><span>1 − <span class="frac"><span><span class="v6">v</span><sup>2</sup></span><span>c<sup>2</sup></span></span></span></span></span><span class="e"><span class="v2">t</span> = <span class="frac"><span><span class="v1">t<sub>0</sub></span></span><span><span class="sqrt"><span>1 − <span class="frac"><span><span class="v6">v</span><sup>2</sup></span><span>c<sup>2</sup></span></span></span></span></span></span></span></div><ul class="vars"><li><b class="v3">l<sub>0</sub></b> proper length — measured in the frame where the object (atmosphere) is at rest</li><li><b class="v3">l</b> contracted length, only along the direction of motion</li><li><b class="v1">t<sub>0</sub></b> muon half-life at rest ≈ 1.56 μs (mean life 2.2 μs)</li><li><b class="v6">v</b> muon speed</li></ul>',
        trap: '<b>Trap:</b> Don’t mix frames. In the Earth frame use dilated time with the uncontracted 10 km; in the muon frame use proper lifetime with the contracted distance. Using dilated time AND contracted length double-counts.',
        check: {
          q: 'Muons are produced 10.0 km above Earth’s surface travelling at 0.998c. Their half-life at rest is 1.56 μs.<br>(a) Calculate the trip time in the Earth frame and the dilated half-life. (2 marks)<br>(b) Calculate the fraction of muons reaching the ground, and compare with the classical prediction. (2 marks)<br>(c) Calculate the atmosphere’s thickness in the muon frame. (1 mark)',
          marks: 5,
          steps: [
            'γ = 1/√(1 − 0.998²) = 15.8. Trip time t = d/v = 1.00×10⁴ / (0.998 × 3.00×10⁸) = 3.34×10⁻⁵ s = 33.4 μs',
            'Dilated half-life = 1.56 μs × 15.8 = <b>24.7 μs</b>',
            '(b) Number of half-lives = 33.4/24.7 = 1.35 → fraction = 0.5<sup>1.35</sup> = <b>0.39 (39%)</b>',
            'Classical: 33.4/1.56 = 21.4 half-lives → 0.5<sup>21.4</sup> ≈ 3.6×10⁻⁷, i.e. almost none. Many muons are detected, supporting time dilation.',
            '(c) l = l₀√(1 − v²/c²) = 10.0 km / 15.8 = <b>0.632 km</b>'
          ],
          criteria: [['Correct trip time', 1], ['Correct dilated half-life', 1], ['Correct relativistic surviving fraction', 1], ['Classical comparison and link to evidence', 1], ['Correct contracted length', 1]]
        }
      },
      {
        id: 'p7b-t2-4', title: 'Atomic clocks, accelerators & cosmology',
        syllabus: 'analyse quantitatively time dilation and length contraction in atomic clocks (Hafele–Keating), evidence from particle accelerators and evidence from cosmological studies',
        intuition: '<p>The same γ factor shows up everywhere: in tiny nanosecond shifts of jet-borne atomic clocks, in unstable particles living many times longer in accelerators, and in distant supernovae whose brightness curves are stretched out in time. Different speeds, same equation, same answer.</p>',
        visual: { init: function(root, H){
          var cv = CV(root, H, 720, 320), ctx = cv.ctx;
          var ctl = H.controls(root), ro = H.readout(root);
          var ev = 'hk';
          H.toggle(ctl, {label:'Evidence', options:[{value:'hk',label:'Hafele–Keating'},{value:'acc',label:'Accelerator'},{value:'cos',label:'Supernovae'}], value:'hk', onChange:function(v){ ev=v; draw(); }});
          var sv = H.slider(ctl, {label:'Pion speed <span class="v6">v</span>/c (accelerator)', min:0.5, max:0.999, step:0.001, value:0.99, fmt:function(v){return v.toFixed(3);}, color:H.colors.c6, onInput:function(){ if(ev!=='acc'){ ev='acc'; } draw(); }});
          var sz = H.slider(ctl, {label:'Redshift z (supernova)', min:0, max:1.5, step:0.05, value:0.5, onInput:function(){ draw(); }});
          var C = H.colors;
          function draw(){
            cv.clear();
            if (ev==='hk'){
              txt(ctx,'Hafele–Keating (1971): caesium clocks flown around the world vs clocks at US Naval Observatory', 360, 24, C.fg2, 13, 'center', true);
              var ax = H.axes(cv, {x0:0, x1:4, y0:-150, y1:350, xticks:4, yticks:5, xlabel:'', ylabel:'time gain (ns)', xfmt:function(){return '';}});
              var data = [['Eastward', -40, -59, 23, 10], ['Westward', 275, 273, 21, 7]];
              data.forEach(function(d, i){
                var x = 1 + i*2;
                ctx.fillStyle = C.c1; ctx.fillRect(ax.X(x-0.35), Math.min(ax.Y(0),ax.Y(d[1])), ax.X(x)-ax.X(x-0.35)-4, Math.abs(ax.Y(d[1])-ax.Y(0)));
                ctx.fillStyle = C.c3; ctx.fillRect(ax.X(x)+4, Math.min(ax.Y(0),ax.Y(d[2])), ax.X(x)-ax.X(x-0.35)-4, Math.abs(ax.Y(d[2])-ax.Y(0)));
                txt(ctx, d[0], ax.X(x), ax.Y(-150)+16, C.fg, 12, 'center', true);
                txt(ctx, d[1]+'±'+d[3], ax.X(x-0.18), ax.Y(d[1])+(d[1]<0?14:-6), C.c1, 11, 'center');
                txt(ctx, d[2]+'±'+d[4], ax.X(x+0.18), ax.Y(d[2])+(d[2]<0?14:-6), C.c3, 11, 'center');
              });
              line(ctx, ax.X(0), ax.Y(0), ax.X(4), ax.Y(0), C.fg2, 1);
              txt(ctx,'■ predicted (SR + GR)', 560, 60, C.c1, 12); txt(ctx,'■ measured', 560, 78, C.c3, 12);
              ro.innerHTML = 'Eastward flights move faster than the ground (with Earth’s rotation) → clocks lose time (SR). Westward → slower → gain time.\nGravitational (GR) gain at altitude adds to both. <b>Measured values agree with predictions within uncertainty.</b> Same effect is corrected daily in GPS (≈ −7 μs/day from SR).';
            } else if (ev==='acc'){
              var beta = sv.value, g = gam(beta), t0 = 2.6e-8;
              txt(ctx,'Particle accelerator: charged pions (rest lifetime 26 ns)', 360, 24, C.fg2, 13, 'center', true);
              var dC = beta*c*t0, dR = beta*c*t0*g, mx = Math.max(dR, 10);
              var x0 = 60, W = 600;
              ctx.fillStyle='#1b2433'; ctx.fillRect(x0, 90, W, 24); ctx.fillRect(x0, 180, W, 24);
              ctx.fillStyle=C.bad; ctx.fillRect(x0, 90, W*dC/mx, 24); ctx.fillStyle=C.c3; ctx.fillRect(x0, 180, W*dR/mx, 24);
              txt(ctx,'classical range vt₀ = '+dC.toFixed(1)+' m', x0, 82, C.bad, 12, 'left', true);
              txt(ctx,'observed range vγt₀ = '+dR.toFixed(1)+' m', x0, 172, C.c3, 12, 'left', true);
              txt(ctx,'γ = '+g.toFixed(2), x0, 250, C.c6, 16, 'left', true);
              txt(ctx,'Also: accelerated particles approach but never reach c, and need ever more energy (relativistic momentum).', x0, 290, C.muted, 12);
              ro.innerHTML = 'Lab lifetime t = t₀/√(1 − v²/c²) = '+(t0*g*1e9).toFixed(1)+' ns. Detectors measure pions travelling the longer distance — direct evidence of time dilation (1% agreement in muon storage rings at CERN: γ ≈ 29).';
            } else {
              var z = sz.value, s = 1+z;
              txt(ctx,'Cosmological evidence: Type Ia supernova light curves', 360, 24, C.fg2, 13, 'center', true);
              var ax2 = H.axes(cv, {x0:0, x1:150, y0:0, y1:1.1, xticks:6, yticks:4, xlabel:'observed time (days)', ylabel:'brightness', yfmt:function(){return '';}});
              function lc(td){ var x = td/20; return x<0? 0 : Math.pow(x,2)*Math.exp(2*(1-x)); }
              ax2.plot(function(t){ return lc(t); }, C.c1, 2.5, 0, 150);
              ax2.plot(function(t){ return lc(t/s); }, C.c2, 3, 0, 150);
              txt(ctx,'nearby (z ≈ 0)', ax2.X(22), ax2.Y(1.03), C.c1, 12, 'left', true);
              txt(ctx,'distant, z = '+z.toFixed(2), ax2.X(20*s+6), ax2.Y(0.85), C.c2, 12, 'left', true);
              ro.innerHTML = 'Distant supernovae fade <b>'+s.toFixed(2)+'× slower</b> (factor 1 + z): we observe their “clocks” running slow. Also muon-like decays of cosmic rays, and quasar variability, show time-stretching consistent with relativity.';
            }
          }
          draw();
        }},
        formula: '<div class="eq"><span class="e"><span class="v2">t</span> = <span class="frac"><span><span class="v1">t<sub>0</sub></span></span><span><span class="sqrt"><span>1 − <span class="frac"><span><span class="v6">v</span><sup>2</sup></span><span>c<sup>2</sup></span></span></span></span></span></span></span><span class="e">range = <span class="v6">v</span><span class="v2">t</span></span></div><ul class="vars"><li><b class="v1">t<sub>0</sub></b> proper lifetime / clock interval (at rest)</li><li><b class="v2">t</b> lifetime measured in the lab / on the ground</li><li><b class="v6">v</b> particle or clock speed</li><li>At low v, t − t₀ ≈ t₀v²/2c² (nanoseconds for jets)</li></ul>',
        trap: '<b>Trap:</b> Hafele–Keating results include a <i>gravitational</i> (general relativity) effect as well as velocity time dilation — don’t claim the whole 273 ns is from v. Quote that measured and predicted values agree <i>within uncertainty</i>.',
        check: {
          q: 'Charged pions have a mean lifetime of 2.6×10⁻⁸ s at rest. In an accelerator they travel at 0.990c.<br>(a) Calculate their mean lifetime measured in the laboratory. (2 marks)<br>(b) Calculate the mean distance travelled in the lab and explain how this provides evidence for special relativity. (2 marks)',
          marks: 4,
          steps: [
            '√(1 − 0.990²) = √0.0199 = 0.141, so γ = 7.09',
            't = t₀/√(1 − v²/c²) = 2.6×10⁻⁸ / 0.141 = <b>1.8×10⁻⁷ s</b>',
            '(b) d = vt = 0.990 × 3.00×10⁸ × 1.84×10⁻⁷ = <b>55 m</b>',
            'Without time dilation they would travel only 0.990 × 3.00×10⁸ × 2.6×10⁻⁸ ≈ 7.7 m. Detecting pions ~55 m downstream confirms time dilation.'
          ],
          criteria: [['Substitutes correctly into time dilation', 1], ['Correct lab lifetime', 1], ['Correct distance', 1], ['Compares with classical distance to justify evidence', 1]]
        }
      },
      {
        id: 'p7b-t2-5', title: 'Relativistic momentum & the speed limit c',
        syllabus: 'describe the consequences and applications of relativistic momentum p_v = m₀v/√(1 − v²/c²), and the limitation on the maximum velocity of a particle imposed by special relativity',
        intuition: '<p>Push on a particle and its momentum keeps rising — but as v gets close to c, almost all the extra momentum goes into the γ factor instead of extra speed. Momentum heads to infinity as v → c, so no finite force or energy can get a massive particle to c.</p>',
        visual: { init: function(root, H){
          var cv = CV(root, H, 720, 340), ctx = cv.ctx;
          var ctl = H.controls(root), ro = H.readout(root);
          var sv = H.slider(ctl, {label:'Speed <span class="v6">v</span>/c', min:0, max:0.995, step:0.005, value:0.9, fmt:function(v){return v.toFixed(3);}, color:H.colors.c6, onInput:draw});
          var me = 9.109e-31, C = H.colors;
          function draw(){
            cv.clear(); var beta = sv.value, g = gam(beta);
            var ax = H.axes(cv, {x0:0, x1:1, y0:0, y1:8, xlabel:'v / c', ylabel:'p / (m₀c)', xticks:10, yticks:8});
            ax.plot(function(x){ return x; }, C.c1, 2.5, 0, 1);
            ax.plot(function(x){ return x/Math.sqrt(1-x*x); }, C.c2, 3, 0, 0.9995, 600);
            line(ctx, ax.X(1), ax.Y(0), ax.X(1), ax.Y(8), C.bad, 2, [6,4]);
            txt(ctx,'v = c (asymptote)', ax.X(1)-6, ax.Y(7.6), C.bad, 12, 'right', true);
            txt(ctx,'classical p = m₀v', ax.X(0.62), ax.Y(0.62)+18, C.c1, 12, 'left', true);
            txt(ctx,'relativistic p_v', ax.X(0.5), ax.Y(2.4), C.c2, 12, 'left', true);
            var pr = beta*g;
            if (pr<8){ dot(ctx, ax.X(beta), ax.Y(pr), 6, C.c2); }
            dot(ctx, ax.X(beta), ax.Y(beta), 5, C.c1);
            line(ctx, ax.X(beta), ax.Y(beta), ax.X(beta), ax.Y(Math.min(pr,8)), C.c5, 1.5, [3,3]);
            ro.innerHTML = 'Electron: γ = '+g.toFixed(3)+'   classical p = '+H.fmt(me*beta*c)+' kg m/s   <b>relativistic p_v = '+H.fmt(me*beta*c*g)+' kg m/s</b> ('+g.toFixed(2)+'× larger)\nConsequences: particle accelerators need ever more energy/stronger magnets for tiny speed gains (LHC protons: v = 0.999999991c, γ ≈ 7000); cyclotrons fall out of sync, so synchrotrons ramp the field.';
          }
          draw();
        }},
        formula: '<div class="eq"><span class="e"><span class="v2">p<sub>v</sub></span> = <span class="frac"><span><span class="v3">m<sub>0</sub></span><span class="v6">v</span></span><span><span class="sqrt"><span>1 − <span class="frac"><span><span class="v6">v</span><sup>2</sup></span><span>c<sup>2</sup></span></span></span></span></span></span></span></div><ul class="vars"><li><b class="v2">p<sub>v</sub></b> relativistic momentum (kg m s⁻¹)</li><li><b class="v3">m<sub>0</sub></b> rest mass (kg)</li><li><b class="v6">v</b> speed of the particle; as <span class="v6">v</span> → c, <span class="v2">p<sub>v</sub></span> → ∞</li><li><b class="v1">p = m<sub>0</sub>v</b> classical approximation (valid for v ≪ c)</li></ul>',
        trap: '<b>Trap:</b> Say momentum (and the energy needed) approaches infinity as v → c, so an <i>infinite</i> amount of energy would be needed — not “mass becomes infinite”. NESA uses rest mass m₀; avoid the outdated “relativistic mass” idea.',
        check: {
          q: 'An electron (m₀ = 9.109×10⁻³¹ kg) travels at 0.90c.<br>(a) Calculate its relativistic momentum. (2 marks)<br>(b) Compare this with the classical value and explain why the electron can never reach c. (2 marks)',
          marks: 4,
          steps: [
            '√(1 − 0.90²) = √0.19 = 0.436',
            'p<sub>v</sub> = m₀v/√(1 − v²/c²) = (9.109×10⁻³¹)(0.90 × 3.00×10⁸)/0.436 = <b>5.6×10⁻²² kg m s⁻¹</b>',
            '(b) Classical p = m₀v = 2.5×10⁻²² kg m s⁻¹, so p<sub>v</sub> is ≈ 2.3 times larger.',
            'As v → c, √(1 − v²/c²) → 0 so p<sub>v</sub> → ∞. An infinite impulse/energy would be required to accelerate the electron to c, so it can only approach c.'
          ],
          criteria: [['Correct substitution into relativistic momentum', 1], ['Correct answer with unit', 1], ['Calculates classical value and compares', 1], ['Explains that p → ∞ as v → c so c cannot be reached', 1]]
        }
      },
      {
        id: 'p7b-t2-6', title: 'E = mc²: mass converted to energy',
        syllabus: 'use Einstein’s mass–energy equivalence E = mc² to calculate the energy released by processes in which mass is converted to energy, e.g. energy production by the Sun, particle–antiparticle annihilation, combustion of conventional fuel',
        intuition: '<p>Mass is a hugely concentrated form of energy: c² is 9×10¹⁶, so a tiny loss of mass releases enormous energy. Every energy-releasing process loses some mass — burning fuel loses about a billionth, fusion in the Sun about 0.7%, and matter–antimatter annihilation converts 100%.</p>',
        visual: { init: function(root, H){
          var s = SV(root, H, 720, 340); var g = H.svgEl(s,'g');
          var ctl = H.controls(root), ro = H.readout(root);
          var proc = 'sun';
          H.toggle(ctl, {label:'Process', options:[{value:'comb',label:'Combustion (CH₄)'},{value:'sun',label:'Sun: fusion'},{value:'ann',label:'e⁻/e⁺ annihilation'}], value:'sun', onChange:function(v){ proc=v; draw(); }});
          var sm = H.slider(ctl, {label:'Fuel mass <span class="v3">m</span>', min:0.001, max:1, step:0.001, value:1, unit:'kg', fmt:function(v){return v.toFixed(3);}, color:H.colors.c3, onInput:draw});
          var C = H.colors;
          var P = {
            comb:{frac:890e3/0.016/9e16, eq:'CH₄ + 2O₂ → CO₂ + 2H₂O   ΔH = −890 kJ/mol', note:'Mass loss ≈ 9.9×10⁻¹² kg per mole — far too small to weigh.'},
            sun:{frac:0.028697/4.0313, eq:'4 ¹H → ⁴He (+ 2e⁺ + 2ν)   Δm = 0.0287 u = 26.7 MeV', note:'The Sun converts ≈ 4.3×10⁹ kg of mass to energy every second (P ≈ 3.8×10²⁶ W).'},
            ann:{frac:1, eq:'e⁻ + e⁺ → 2γ   each γ = 0.511 MeV', note:'ALL rest mass becomes photon energy — used in PET scans.'}
          };
          function draw(){
            H.clear(g); var p = P[proc], m = sm.value, E = p.frac*m*9e16;
            H.svgEl(g,'text',{x:360,y:28,fill:C.fg,'font-size':14,'font-weight':600,'text-anchor':'middle'}, p.eq);
            // log bar of fraction converted
            var x0 = 120, W = 520, y = 80;
            H.svgEl(g,'text',{x:20,y:y+16,fill:C.fg2,'font-size':12},'mass → energy');
            H.svgEl(g,'rect',{x:x0,y:y,width:W,height:24,fill:'#1b2433',stroke:C.line2});
            var lf = Math.log10(p.frac), wv = (lf+12)/12*W;
            H.svgEl(g,'rect',{x:x0,y:y,width:Math.max(2,wv),height:24,fill:C.c5});
            [-12,-9,-6,-3,0].forEach(function(e){ var xx = x0+(e+12)/12*W; H.svgEl(g,'line',{x1:xx,y1:y+24,x2:xx,y2:y+30,stroke:C.muted}); H.svgEl(g,'text',{x:xx,y:y+44,fill:C.muted,'font-size':11,'text-anchor':'middle'},'10'+H.sup(e)); });
            H.svgEl(g,'text',{x:x0+W/2,y:y+62,fill:C.muted,'font-size':11,'text-anchor':'middle'},'fraction of mass converted (log scale)');
            H.svgEl(g,'text',{x:Math.min(x0+wv+8, 600),y:y-8,fill:C.c5,'font-size':13,'font-weight':600}, (p.frac*100<0.01 ? p.frac.toExponential(1) : (p.frac*100).toFixed(2)+'%'));
            // comparison bars of energy per kg (log)
            var keys = ['comb','sun','ann'], names = {comb:'Combustion',sun:'Fusion',ann:'Annihilation'};
            keys.forEach(function(k, i){
              var Ek = P[k].frac*9e16*m, yy = 190+i*38;
              var w = (Math.log10(Ek)-3)/15*W;
              H.svgEl(g,'text',{x:20,y:yy+16,fill:k===proc?C.fg:C.muted,'font-size':12,'font-weight':k===proc?700:400}, names[k]);
              H.svgEl(g,'rect',{x:x0,y:yy,width:Math.max(2,w),height:22,fill:k===proc?C.c2:'#3a4459'});
              H.svgEl(g,'text',{x:x0+Math.max(2,w)+8,y:yy+16,fill:k===proc?C.c2:C.muted,'font-size':12}, H.fmt(Ek)+' J');
            });
            H.svgEl(g,'text',{x:x0,y:182,fill:C.fg2,'font-size':12},'Energy released from '+m.toFixed(3)+' kg of fuel (log scale)');
            ro.innerHTML = '<b>E = Δm c² = '+H.fmt(p.frac*m)+' kg × (3.00×10⁸)² = '+H.fmt(E)+' J</b>\n'+p.note;
          }
          draw();
        }},
        formula: '<div class="eq"><span class="e"><span class="v2">E</span> = <span class="v3">m</span>c<sup>2</sup></span><span class="e">1 u = 931.5 MeV/c²</span></div><ul class="vars"><li><b class="v2">E</b> energy released (J)</li><li><b class="v3">m</b> mass <i>converted</i> = mass defect Δm = m<sub>reactants</sub> − m<sub>products</sub> (kg)</li><li>c = 3.00×10⁸ m s⁻¹ (so c² = 9.00×10¹⁶ m² s⁻²)</li><li><b class="v5">fraction converted</b>: combustion ~10⁻¹⁰, fusion ~0.7%, annihilation 100%</li></ul>',
        trap: '<b>Trap:</b> Use the mass <i>lost</i> (Δm), not the total mass of fuel — except for annihilation, where both particles’ full rest masses convert (2 × m<sub>e</sub>). Convert u or MeV correctly, and note chemical reactions also lose mass (just immeasurably little).',
        check: {
          q: 'An electron and a positron, both essentially at rest, annihilate to produce two identical gamma photons.<br>(a) Calculate the energy of each photon in joules. (2 marks)<br>(b) Calculate the wavelength of each photon. (2 marks)',
          marks: 4,
          steps: [
            'Total mass converted = 2 × 9.109×10⁻³¹ = 1.822×10⁻³⁰ kg; E = mc² = 1.822×10⁻³⁰ × (3.00×10⁸)² = 1.64×10⁻¹³ J',
            'Each photon: E = 1.64×10⁻¹³ / 2 = <b>8.20×10⁻¹⁴ J</b> (0.512 MeV)',
            '(b) λ = hc/E = (6.626×10⁻³⁴ × 3.00×10⁸) / 8.20×10⁻¹⁴',
            'λ = <b>2.42×10⁻¹² m</b> (gamma ray)'
          ],
          criteria: [['Uses total mass of both particles in E = mc²', 1], ['Correct energy per photon', 1], ['Uses E = hc/λ correctly', 1], ['Correct wavelength with unit', 1]]
        }
      }
      ]
    }
    ]
  });
})();
