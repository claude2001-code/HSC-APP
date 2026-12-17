(function(){
  var QE = 1.602e-19, ME = 9.109e-31, MP = 1.673e-27, MU0 = 4*Math.PI*1e-7;
  var BG = '#0f141d';
  function bg(H, s, w, h){ H.svgEl(s,'rect',{x:0,y:0,width:w,height:h,fill:BG,rx:8}); }
  function txt(H, g, x, y, s, col, size, anchor, weight){ return H.svgEl(g,'text',{x:x,y:y,fill:col||H.colors.fg2,'font-size':size||13,'text-anchor':anchor||'start','font-weight':weight||400}, s); }
  function dotSym(H, g, x, y, r, col){ H.svgEl(g,'circle',{cx:x,cy:y,r:r,fill:'none',stroke:col,'stroke-width':1.6}); H.svgEl(g,'circle',{cx:x,cy:y,r:r*0.28,fill:col}); }
  function crossSym(H, g, x, y, r, col){ H.svgEl(g,'circle',{cx:x,cy:y,r:r,fill:'none',stroke:col,'stroke-width':1.6}); var k=r*0.62; H.svgEl(g,'line',{x1:x-k,y1:y-k,x2:x+k,y2:y+k,stroke:col,'stroke-width':1.6}); H.svgEl(g,'line',{x1:x-k,y1:y+k,x2:x+k,y2:y-k,stroke:col,'stroke-width':1.6}); }
  function smallX(ctx, x, y, s, col){ ctx.save(); ctx.strokeStyle=col; ctx.lineWidth=1.2; ctx.beginPath(); ctx.moveTo(x-s,y-s); ctx.lineTo(x+s,y+s); ctx.moveTo(x-s,y+s); ctx.lineTo(x+s,y-s); ctx.stroke(); ctx.restore(); }
  function gridSym(ctx, into, col, step, W, Hh, s){ ctx.save(); ctx.strokeStyle=col; ctx.fillStyle=col; ctx.lineWidth=1.2; ctx.beginPath(); for(var x=30;x<W;x+=step) for(var y=30;y<Hh;y+=step){ if(into){ ctx.moveTo(x-s,y-s); ctx.lineTo(x+s,y+s); ctx.moveTo(x-s,y+s); ctx.lineTo(x+s,y-s); } else { ctx.moveTo(x+s,y); ctx.arc(x,y,s,0,6.3); } } ctx.stroke(); if(!into){ ctx.beginPath(); for(var x2=30;x2<W;x2+=step) for(var y2=30;y2<Hh;y2+=step){ ctx.moveTo(x2+s*0.35,y2); ctx.arc(x2,y2,s*0.35,0,6.3);} ctx.fill(); } ctx.restore(); }
  function smallDot(ctx, x, y, s, col){ ctx.save(); ctx.strokeStyle=col; ctx.fillStyle=col; ctx.lineWidth=1.2; ctx.beginPath(); ctx.arc(x,y,s,0,7); ctx.stroke(); ctx.beginPath(); ctx.arc(x,y,s*0.35,0,7); ctx.fill(); ctx.restore(); }
  function ctxText(ctx, s, x, y, col, size, align){ ctx.save(); ctx.fillStyle=col; ctx.font=(size||13)+'px system-ui,sans-serif'; ctx.textAlign=align||'left'; ctx.fillText(s,x,y); ctx.restore(); }
  function ball(ctx, x, y, r, col, sign){ ctx.save(); ctx.fillStyle=col; ctx.beginPath(); ctx.arc(x,y,r,0,7); ctx.fill(); ctx.fillStyle='#0f141d'; ctx.font='bold '+(r*1.5|0)+'px system-ui'; ctx.textAlign='center'; ctx.fillText(sign, x, y+r*0.5); ctx.restore(); }
  function plates(H, g, x1, x2, yTop, yBot){
    H.svgEl(g,'rect',{x:x1,y:yTop-10,width:x2-x1,height:10,fill:'#c2410c',rx:2});
    H.svgEl(g,'rect',{x:x1,y:yBot,width:x2-x1,height:10,fill:'#1d4ed8',rx:2});
    txt(H,g,x1-12,yTop-1,'+',H.colors.fg,20,'end',700); txt(H,g,x1-12,yBot+12,'−',H.colors.fg,22,'end',700);
  }
  function cap(el){ el.style.maxWidth='680px'; el.style.display='block'; el.style.margin='0 auto'; return el; }
  var fmt = function(H,v,s){ return H.fmt(v,s||3); };

  HSC.registerModule({
    subject:'physics', id:'p6', title:'Module 6: Electromagnetism', order:6, part:1,
    topics:[
    {
      id:'p6a-t1', title:'Charged Particles in Fields',
      iq:'Inquiry question: What happens to stationary and moving charged particles when they interact with an electric or magnetic field?',
      points:[
      {
        id:'p6a-t1-1', title:'Uniform field between parallel plates',
        syllabus:'investigate and quantitatively derive and analyse the interaction between charged particles and uniform electric fields, including: electric field between parallel charged plates E = V/d; acceleration of charged particles by the electric field Fnet = ma, F = qE',
        intuition:'<p>Two oppositely charged plates create a <b>uniform</b> field: the same strength and direction everywhere between them (except near the edges). A charge placed anywhere inside feels the same constant force, so it undergoes constant acceleration. Positive charges are pushed along the field (towards the − plate); negative charges are pushed against it.</p>',
        visual:{ init:function(root,H){
          var W=720,Ht=340; var s=cap(H.svg(root,W,Ht)); bg(H,s,W,Ht); var g=H.svgEl(s,'g');
          var c=H.controls(root);
          var sV=H.slider(c,{label:'<span class="v1">V</span> (plate p.d.)',min:50,max:2000,step:10,value:600,unit:'V',color:H.colors.c1,onInput:draw});
          var sd=H.slider(c,{label:'<span class="v2">d</span> (separation)',min:1,max:8,step:0.1,value:4,unit:'cm',color:H.colors.c2,onInput:draw});
          var tq=H.toggle(c,{label:'Particle',options:[{value:'e',label:'electron'},{value:'p',label:'proton'}],value:'e',onChange:function(){pos=0;draw();}});
          var ro=H.readout(root);
          var pos=0, gp=H.svgEl(s,'g');
          function geo(){ var d=sd.value; var gap=d*32; return {yTop:170-gap/2, yBot:170+gap/2}; }
          function draw(){
            H.clear(g); var G=geo(); var V=sV.value, d=sd.value/100, E=V/d;
            plates(H,g,140,580,G.yTop,G.yBot);
            var n=Math.round(H.map(E,600,2e5,3,14)); n=H.clamp(n,3,14);
            for(var i=0;i<n;i++){ var x=160+i*(400/(n-1)); H.arrow(g,x,G.yTop+4,x,G.yBot-6,H.colors.c3,1.4); }
            txt(H,g,595,170,'E field',H.colors.c3,16,'start',700); txt(H,g,595,190,'uniform',H.colors.muted,11);
            H.svgEl(g,'line',{x1:110,y1:G.yTop,x2:110,y2:G.yBot,stroke:H.colors.c2,'stroke-width':1.5});
            txt(H,g,100,174,'d',H.colors.c2,16,'end',700);
            txt(H,g,360,G.yTop-18,'V = '+V+' V',H.colors.c1,14,'middle',600);
            var q=tq.value==='e'?QE:QE, m=tq.value==='e'?ME:MP, F=q*E, a=F/m;
            ro.innerHTML='<b>E</b> = V/d = '+V+' / '+fmt(H,d)+' = <span class="v3">'+fmt(H,E)+' V m⁻¹</span>\n<b>F</b> = qE = <span class="v4">'+fmt(H,F)+' N</span>  ('+(tq.value==='e'?'towards + plate':'towards − plate')+')\n<b>a</b> = F/m = <span class="v6">'+fmt(H,a)+' m s⁻²</span>   (mass '+(tq.value==='e'?'9.109×10⁻³¹':'1.673×10⁻²⁷')+' kg)';
          }
          draw();
          H.loop(root,function(t,dt){
            var G=geo(); H.clear(gp); var gap=G.yBot-G.yTop-20; var up=tq.value==='e';
            pos+=dt*(0.25+pos*2.5); if(pos>1) pos=0;
            var y= up? (G.yBot-10-pos*gap) : (G.yTop+10+pos*gap);
            H.svgEl(gp,'circle',{cx:360,cy:y,r:9,fill:up?H.colors.c1:H.colors.c2});
            txt(H,gp,360,y+4,up?'−':'+','#0f141d',14,'middle',700);
            var L=28+H.map(sV.value/sd.value,6,2000,0,40); H.arrow(gp,380,y,380,up?y-L:y+L,H.colors.c4,2.5,{label:'F'});
          });
        }},
        formula:'<div class="eq"><span class="e"><span class="v3">E</span> = <span class="frac"><span class="v1">V</span><span class="v2">d</span></span></span><span class="e"><span class="v4">F</span> = q<span class="v3">E</span></span><span class="e"><span class="v4">F</span><sub>net</sub> = m<span class="v6">a</span></span></div><ul class="vars"><li><b class="v3">E</b> electric field strength (V m⁻¹ = N C⁻¹)</li><li><b class="v1">V</b> potential difference between plates (V)</li><li><b class="v2">d</b> plate separation (m)</li><li><b class="v4">F</b> force on charge q (N)</li><li><b class="v6">a</b> acceleration (m s⁻²)</li></ul>',
        trap:'<b>Trap:</b> Students write F = qE then forget direction. For an <b>electron</b> the force (and acceleration) is <i>opposite</i> to E — towards the positive plate. Also convert d to metres: 4.0 cm → 0.040 m, or E is out by ×100.',
        check:{
          q:'Two horizontal parallel plates are 4.0 cm apart with a potential difference of 600 V between them (top plate positive). An electron is released from rest midway between the plates.<br>(a) Calculate the electric field strength. (b) Calculate the magnitude and direction of the electron&apos;s acceleration. (Ignore gravity.)',
          marks:3,
          steps:['E = V/d = 600 / 0.040 = <b>1.5 × 10⁴ V m⁻¹</b> (directed downward, from + to −).','F = qE = (1.602 × 10⁻¹⁹)(1.5 × 10⁴) = 2.40 × 10⁻¹⁵ N.','a = F/m = 2.40 × 10⁻¹⁵ / 9.109 × 10⁻³¹ = <b>2.6 × 10¹⁵ m s⁻²</b>, <b>upward</b> (towards the positive plate, opposite to E).'],
          criteria:[['Correctly calculates E with d in metres',1],['Calculates force using F = qE',1],['Calculates acceleration with correct direction (towards positive plate)',1]]
        }
      },
      {
        id:'p6a-t1-2', title:'Work done on a charge: W = qV and K',
        syllabus:'work done on the charge: W = qV, W = qEd, K = ½mv²',
        intuition:'<p>As a charge is pushed across the gap, the field does work on it and that work becomes kinetic energy. The work depends only on the charge and the potential difference it falls through — not on the plate spacing — so an electron through 1 V always gains 1 eV. Lighter particles end up much faster for the same energy.</p>',
        visual:{ init:function(root,H){
          var W=720,Ht=320; var s=cap(H.svg(root,W,Ht)); H.svgEl(s,'rect',{x:0,y:0,width:W,height:Ht,fill:BG,rx:8}); var g=H.svgEl(s,'g'), gp=H.svgEl(s,'g');
          var c=H.controls(root);
          var sV=H.slider(c,{label:'Accelerating p.d. <span class="v1">V</span>',min:100,max:5000,step:50,value:2000,unit:'V',color:H.colors.c1,onInput:draw});
          var sd=H.slider(c,{label:'Gap <span class="v2">d</span>',min:2,max:20,step:1,value:5,unit:'mm',color:H.colors.c2,onInput:draw});
          var tq=H.toggle(c,{label:'Particle',options:[{value:'e',label:'electron'},{value:'p',label:'proton'},{value:'a',label:'alpha (2e)'}],value:'e',onChange:draw});
          var ro=H.readout(root); var pos=0;
          var P={e:{q:QE,m:ME,n:1},p:{q:QE,m:MP,n:1},a:{q:2*QE,m:6.645e-27,n:2}};
          function draw(){
            H.clear(g); var V=sV.value, d=sd.value/1000, p=P[tq.value];
            var x1=120, x2=120+sd.value*18;
            H.svgEl(g,'rect',{x:x1-8,y:60,width:8,height:180,fill:tq.value==='e'?'#1d4ed8':'#c2410c'});
            H.svgEl(g,'rect',{x:x2,y:60,width:8,height:180,fill:tq.value==='e'?'#c2410c':'#1d4ed8'});
            H.svgEl(g,'rect',{x:x2,y:140,width:8,height:20,fill:BG});
            H.svgEl(g,'line',{x1:x1,y1:262,x2:x2,y2:262,stroke:H.colors.c2,'stroke-width':1.5}); txt(H,g,(x1+x2)/2,280,'d',H.colors.c2,14,'middle',700);
            txt(H,g,(x1+x2)/2,50,'ΔV = '+V+' V',H.colors.c1,13,'middle',600);
            var Wk=p.q*V, v=Math.sqrt(2*Wk/p.m), E=V/d;
            // energy bars
            var bx=560; txt(H,g,bx+35,40,'Energy gained',H.colors.fg2,12,'middle');
            var bh=H.map(V,0,5000,0,200)*p.n/2; H.svgEl(g,'rect',{x:bx,y:250-bh,width:30,height:bh,fill:H.colors.c5}); txt(H,g,bx+15,268,'W=qV',H.colors.c5,11,'middle');
            H.svgEl(g,'rect',{x:bx+42,y:250-bh,width:30,height:bh,fill:H.colors.c3}); txt(H,g,bx+57,268,'K',H.colors.c3,11,'middle');
            txt(H,g,bx+35,290,'equal!',H.colors.muted,11,'middle');
            ro.innerHTML='<b>W</b> = qV = '+fmt(H,p.q)+' × '+V+' = <span class="v5">'+fmt(H,Wk)+' J</span> = '+(V*p.n)+' eV\n<b>E</b> = V/d = '+fmt(H,E)+' V m⁻¹ → W = qEd = '+fmt(H,p.q*E*d)+' J (same — d cancels)\n<b>K</b> = ½mv² → v = √(2qV/m) = <span class="v3">'+fmt(H,v)+' m s⁻¹</span>'+(v>3e7?'  (≈'+(v/3e8*100).toFixed(0)+'% of c — classical approx. strains)':'');
            draw.x1=x1; draw.x2=x2;
          }
          draw();
          H.loop(root,function(t,dt){ H.clear(gp); pos+=dt*0.7; if(pos>1.6) pos=0; var x1=draw.x1,x2=draw.x2; var f=Math.min(pos,1); var x=x1+(x2-x1)*f*f; if(pos>1) x=x2+(pos-1)*(520-x2)/0.6;
            var col=tq.value==='e'?H.colors.c1:H.colors.c2; H.svgEl(gp,'circle',{cx:Math.min(x,540),cy:150,r:8,fill:col}); txt(H,gp,Math.min(x,540),154,tq.value==='e'?'−':'+','#0f141d',13,'middle',700);
            var bw=Math.min(f,1)*60; H.svgEl(gp,'rect',{x:x1,y:300,width:bw,height:8,fill:H.colors.c3,rx:3}); txt(H,gp,x1+70,308,'K grows across gap',H.colors.muted,11);
          });
        }},
        formula:'<div class="eq"><span class="e"><span class="v5">W</span> = q<span class="v1">V</span></span><span class="e"><span class="v5">W</span> = qE<span class="v2">d</span></span><span class="e"><span class="v3">K</span> = ½m<span class="v3">v</span><sup>2</sup></span></div><ul class="vars"><li><b class="v5">W</b> work done by field on charge (J)</li><li><b class="v1">V</b> potential difference moved through (V)</li><li><b class="v2">d</b> distance moved parallel to E (m)</li><li><b class="v3">K, v</b> kinetic energy gained, final speed (from rest)</li><li>1 eV = 1.602 × 10⁻¹⁹ J</li></ul>',
        trap:'<b>Trap:</b> W = qV gives energy in <b>joules</b> only if q is in coulombs; the energy in eV is just (charge number) × V. And the final speed does <b>not</b> depend on plate spacing — a smaller gap gives a bigger E but over a shorter distance.',
        check:{
          q:'A proton starts from rest and is accelerated through a potential difference of 2.0 kV between plates 5.0 mm apart.<br>(a) Calculate the work done on the proton. (b) Calculate its final speed. (c) Show that W = qEd gives the same work.',
          marks:4,
          steps:['W = qV = (1.602 × 10⁻¹⁹)(2.0 × 10³) = <b>3.2 × 10⁻¹⁶ J</b>.','All work becomes kinetic energy: ½mv² = 3.204 × 10⁻¹⁶ J.','v = √(2W/m) = √(2 × 3.204 × 10⁻¹⁶ / 1.673 × 10⁻²⁷) = √(3.83 × 10¹¹) = <b>6.2 × 10⁵ m s⁻¹</b>.','E = V/d = 2000/0.0050 = 4.0 × 10⁵ V m⁻¹; W = qEd = (1.602 × 10⁻¹⁹)(4.0 × 10⁵)(0.0050) = 3.2 × 10⁻¹⁶ J ✓.'],
          criteria:[['Calculates work using W = qV',1],['Equates work to kinetic energy',1],['Calculates correct final speed with units',1],['Shows W = qEd gives same result',1]]
        }
      },
      {
        id:'p6a-t1-3', title:'Trajectories in E fields vs projectiles',
        syllabus:'model qualitatively and quantitatively the trajectories of charged particles in electric fields and compare them with the trajectories of projectiles in a gravitational field',
        intuition:'<p>A charge entering a uniform E field perpendicular to its velocity behaves exactly like a ball thrown horizontally: constant velocity along the plates, constant acceleration across them. The path is a <b>parabola</b>. The only difference is that the acceleration is qE/m instead of g — enormous for an electron, and it can point up or down depending on the sign of the charge.</p>',
        visual:{ init:function(root,H){
          var cv=H.canvas(root,720,380), ctx=cv.ctx; cap(cv.canvas);
          var c=H.controls(root);
          var sV=H.slider(c,{label:'<span class="v1">V</span>',min:0,max:600,step:5,value:150,unit:'V',color:H.colors.c1,onInput:draw});
          var sd=H.slider(c,{label:'<span class="v2">d</span>',min:2,max:6,step:0.1,value:2,unit:'cm',color:H.colors.c2,onInput:draw});
          var sv=H.slider(c,{label:'entry speed <span class="v3">u</span>',min:1,max:60,step:0.5,value:30,unit:'×10⁶ m/s',color:H.colors.c3,onInput:draw});
          var tq=H.toggle(c,{label:'<span class="v5">q</span>, <span class="v6">m</span>',options:[{value:'e',label:'electron'},{value:'p',label:'proton'}],value:'e',onChange:draw});
          var ro=H.readout(root); var L=0.08, S=5500; // px per m
          function draw(){
            cv.clear(); var V=sV.value, d=sd.value/100, u=sv.value*1e6, e=tq.value==='e', m=e?ME:MP;
            var x0=140, x1=x0+L*S, yc=190, half=d/2*S;
            ctx.fillStyle='#c2410c'; ctx.fillRect(x0,yc-half-8,x1-x0,8); ctx.fillStyle='#1d4ed8'; ctx.fillRect(x0,yc+half,x1-x0,8);
            ctxText(ctx,'+',x0-16,yc-half+2,H.colors.fg,18); ctxText(ctx,'−',x0-16,yc+half+10,H.colors.fg,18);
            for(var i=0;i<9;i++){ var xx=x0+20+i*(x1-x0-40)/8; H.ctxArrow(ctx,xx,yc-half+4,xx,yc+half-4,'rgba(80,200,120,0.35)',1,6); }
            var a=QE*V/(m*d), sign=e?-1:1; // + y down in canvas; electron goes up (towards +)
            ctx.strokeStyle=H.colors.c3; ctx.lineWidth=2.5; ctx.beginPath(); ctx.moveTo(40,yc); ctx.lineTo(x0,yc); var hit=null, tEx=L/u;
            for(var k=1;k<=200;k++){ var t=tEx*k/200, x=u*t, y=0.5*a*t*t; if(y>=d/2){hit={x:x,t:t}; ctx.lineTo(x0+x*S,yc+sign*half); break;} ctx.lineTo(x0+x*S,yc+sign*y*S); }
            if(!hit){ var vy=a*tEx, yEx=0.5*a*tEx*tEx, ang=Math.atan2(vy,u); ctx.lineTo(x1+(700-x1),yc+sign*(yEx*S+Math.tan(ang)*(700-x1))); }
            ctx.stroke();
            ball(ctx,40,yc,8,e?H.colors.c1:H.colors.c2,e?'−':'+'); H.ctxArrow(ctx,52,yc,100,yc,H.colors.c3,2); ctxText(ctx,'u',72,yc-8,H.colors.c3,14);
            ctxText(ctx,'Projectile analogue: horizontal u constant, vertical a = qE/m (like g)',20,26,H.colors.fg2,13);
            var mid=x0+(x1-x0)/2; H.ctxArrow(ctx,mid,yc+sign*12,mid,yc+sign*44,H.colors.c4,2.5); ctxText(ctx,'F = qE',mid+8,yc+sign*34,H.colors.c4,13);
            ctxText(ctx,'L = 8.0 cm',(x0+x1)/2,yc+half+30,H.colors.muted,12,'center');
            var txtR='<b>a</b> = qV/(md) = <span class="v4">'+fmt(H,a)+' m s⁻²</span>  (vs g = 9.8 — gravity negligible)\n<b>t</b> in plates = L/u = '+fmt(H,tEx)+' s\n';
            if(hit) txtR+='<b style="color:var(--bad)">Hits the plate</b> after travelling '+fmt(H,hit.x*100)+' cm';
            else { var yE=0.5*a*tEx*tEx; txtR+='<b>deflection</b> y = ½at² = <span class="v2">'+fmt(H,yE*1000)+' mm</span>; exit angle = '+fmt(H,Math.atan2(a*tEx,u)*180/Math.PI)+'° '+(e?'(towards +)':'(towards −)'); }
            ro.innerHTML=txtR;
          }
          draw();
        }},
        formula:'<div class="eq"><span class="e">x = <span class="v3">u</span>t</span><span class="e">y = ½<span class="v4">a</span>t<sup>2</sup></span><span class="e"><span class="v4">a</span> = <span class="frac"><span><span class="v5">q</span>E</span><span><span class="v6">m</span></span></span> = <span class="frac"><span><span class="v5">q</span><span class="v1">V</span></span><span><span class="v6">m</span><span class="v2">d</span></span></span></span></div><ul class="vars"><li><b class="v3">u</b> entry velocity, parallel to plates (unchanged)</li><li><b class="v4">a</b> constant acceleration across plates (replaces g)</li><li><b class="v5">q</b>, <b class="v6">m</b> charge and mass of particle</li><li><b class="v1">V</b>, <b class="v2">d</b> plate p.d. and separation</li></ul>',
        trap:'<b>Trap:</b> After leaving the plates the particle travels in a <b>straight line</b> (no field), not a continuing parabola — unlike a projectile, which is always in g. Also, the parallel velocity component is unchanged; only the perpendicular one grows.',
        check:{
          q:'An electron enters the space between two parallel plates at 3.0 × 10⁷ m s⁻¹, travelling parallel to the plates and midway between them. The plates are 8.0 cm long, 2.0 cm apart and have a potential difference of 150 V.<br>(a) Calculate the vertical deflection of the electron as it leaves the plates. (b) Compare its path with that of a horizontally launched projectile.',
          marks:4,
          steps:['a = qV/(md) = (1.602 × 10⁻¹⁹ × 150)/(9.109 × 10⁻³¹ × 0.020) = 1.32 × 10¹⁵ m s⁻² (towards the positive plate).','Time between plates: t = L/u = 0.080 / 3.0 × 10⁷ = 2.67 × 10⁻⁹ s.','y = ½at² = ½(1.32 × 10¹⁵)(2.67 × 10⁻⁹)² = <b>4.7 × 10⁻³ m (4.7 mm)</b> — less than 1.0 cm, so it exits without hitting a plate.','Both have constant velocity in one direction and constant acceleration perpendicular to it, giving a parabolic path. The electron&apos;s acceleration is due to qE (≈10¹⁴ × g) and is towards the + plate; the projectile&apos;s is g downward and independent of mass.'],
          criteria:[['Calculates acceleration using a = qV/(md)',1],['Calculates time in the field',1],['Calculates correct deflection',1],['Compares paths: both parabolic, constant perpendicular acceleration (qE/m vs g)',1]]
        }
      },
      {
        id:'p6a-t1-4', title:'Force on a moving charge in a B field',
        syllabus:'analyse the interaction between charged particles and uniform magnetic fields, including: acceleration, perpendicular to the field, of charged particles; the force on the charge F = qv⊥B = qvB sin θ',
        intuition:'<p>A magnetic field ignores stationary charges — it only pushes on <b>moving</b> ones, and always sideways, perpendicular to both v and B. Because the force is always at right angles to the motion it changes direction but never speed, so a charge moving perpendicular to B goes round in a circle. Only the component of v perpendicular to B matters.</p>',
        visual:{ init:function(root,H){
          var cv=H.canvas(root,720,380), ctx=cv.ctx; cap(cv.canvas);
          var c=H.controls(root);
          var sv=H.slider(c,{label:'<span class="v1">v</span>',min:1,max:10,step:0.1,value:4,unit:'×10⁶ m/s',color:H.colors.c1,onInput:upd});
          var sB=H.slider(c,{label:'<span class="v3">B</span>',min:1,max:5,step:0.05,value:2,unit:'mT',color:H.colors.c3,onInput:upd});
          var sth=H.slider(c,{label:'<span class="v2">θ</span> (v to B)',min:0,max:90,step:1,value:90,unit:'°',color:H.colors.c2,onInput:upd});
          var tq=H.toggle(c,{label:'Charge',options:[{value:'e',label:'electron (−)'},{value:'pos',label:'positron (+)'}],value:'e',onChange:upd});
          var tB=H.toggle(c,{label:'B direction',options:[{value:'in',label:'into page ⊗'},{value:'out',label:'out of page ⊙'}],value:'in',onChange:upd});
          var ro=H.readout(root); var ang=0, S=6000;
          function vals(){ var v=sv.value*1e6, B=sB.value*1e-3, th=sth.value*Math.PI/180, vp=v*Math.sin(th); var F=QE*vp*B; var r=vp>0?ME*vp/(QE*B):Infinity; return {v:v,B:B,vp:vp,F:F,r:r,a:F/ME}; }
          function upd(){ var o=vals(); ro.innerHTML='<b>F</b> = qvB sinθ = 1.602×10⁻¹⁹ × '+fmt(H,o.v)+' × '+fmt(H,o.B)+' × sin '+sth.value+'° = <span class="v4">'+fmt(H,o.F)+' N</span>\n<b>a</b> = F/m = '+fmt(H,o.a)+' m s⁻² (⊥ to v and B — speed unchanged)\n<b>r</b> = mv⊥/(qB) = <span class="v5">'+(isFinite(o.r)?fmt(H,o.r*100)+' cm':'∞ (v ∥ B: no force, straight line)')+'</span>'+(sth.value>0&&sth.value<90?'\n(v∥ = '+fmt(H,o.v*Math.cos(sth.value*Math.PI/180))+' m/s carries it along B → helix)':''); }
          upd();
          H.loop(root,function(t,dt){
            cv.clear(); var o=vals(); var into=tB.value==='in', neg=tq.value==='e';
            gridSym(ctx,into,'rgba(80,200,120,0.45)',50,720,380,5);
            var cx=360, cy=190; var col=neg?H.colors.c1:H.colors.c2;
            // sense: positive charge, B into page -> anticlockwise (canvas y down). F = q v x B.
            var dir=(into?1:-1)*(neg?-1:1); // +1 anticlockwise on screen
            if(!isFinite(o.r)){ var px=(t*120)%760-20; ball(ctx,px,cy,9,col,neg?'−':'+'); H.ctxArrow(ctx,px+12,cy,px+60,cy,H.colors.c1,2.5); ctxText(ctx,'v ∥ B component only: F = 0',20,30,H.colors.fg2,14); return; }
            var R=o.r*S; ang+=dt*(o.vp/o.r)*1e-8*dir*1.5;
            ctx.strokeStyle='rgba(240,200,80,0.5)'; ctx.setLineDash([5,5]); ctx.lineWidth=1.5; ctx.beginPath(); ctx.arc(cx,cy,R,0,7); ctx.stroke(); ctx.setLineDash([]);
            var px2=cx+R*Math.cos(ang), py2=cy-R*Math.sin(ang);
            var tx=-Math.sin(ang)*dir, ty=-Math.cos(ang)*dir; // tangent (screen)
            H.ctxArrow(ctx,px2,py2,px2+tx*45,py2+ty*45,H.colors.c1,2.5); ctxText(ctx,'v',px2+tx*54,py2+ty*54,H.colors.c1,14);
            var fl=20+H.map(o.F,0,6.5e-15,0,50); H.ctxArrow(ctx,px2,py2,px2+(cx-px2)/R*fl,py2+(cy-py2)/R*fl,H.colors.c4,2.5); ctxText(ctx,'F',px2+(cx-px2)/R*(fl+10),py2+(cy-py2)/R*(fl+10),H.colors.c4,14);
            ball(ctx,px2,py2,9,col,neg?'−':'+');
            ctx.strokeStyle=H.colors.c5; ctx.lineWidth=1.3; ctx.beginPath(); ctx.moveTo(cx,cy); ctx.lineTo(cx+R*0.707,cy+R*0.707); ctx.stroke(); ctxText(ctx,'r',cx+R*0.38+6,cy+R*0.38,H.colors.c5,14);
            ctxText(ctx,'B '+(into?'into page':'out of page')+' · path '+(dir>0?'anticlockwise':'clockwise'),16,24,H.colors.c3,13);
            ctxText(ctx,'scale: 1 cm = '+(0.01*S).toFixed(0)+' px',16,368,H.colors.muted,11);
          });
        }},
        formula:'<div class="eq"><span class="e"><span class="v4">F</span> = q<span class="v1">v</span><sub>⊥</sub><span class="v3">B</span> = q<span class="v1">v</span><span class="v3">B</span> sin<span class="v2">θ</span></span><span class="e"><span class="frac"><span>m<span class="v1">v</span><sup>2</sup></span><span><span class="v5">r</span></span></span> = q<span class="v1">v</span><span class="v3">B</span> ⇒ <span class="v5">r</span> = <span class="frac"><span>m<span class="v1">v</span></span><span>q<span class="v3">B</span></span></span></span></div><ul class="vars"><li><b class="v4">F</b> magnetic force (N), always ⊥ to v and B</li><li><b class="v1">v</b> speed of charge; v⊥ = v sinθ</li><li><b class="v3">B</b> magnetic field strength (T)</li><li><b class="v2">θ</b> angle between v and B</li><li><b class="v5">r</b> radius of circular path</li></ul>',
        trap:'<b>Trap:</b> A magnetic force does <b>no work</b> (F ⊥ v), so it cannot change a particle&apos;s speed or kinetic energy — only its direction. Saying “the electron speeds up in the magnetic field” loses marks. Also use the right-hand rule for <i>positive</i> charge, then reverse for electrons.',
        check:{
          q:'An electron travelling at 4.0 × 10⁶ m s⁻¹ enters a uniform magnetic field of 2.0 mT directed into the page, moving perpendicular to the field.<br>(a) Calculate the magnitude of the magnetic force. (b) Calculate the radius of its path. (c) Explain why its speed remains constant.',
          marks:4,
          steps:['F = qvB sin 90° = (1.602 × 10⁻¹⁹)(4.0 × 10⁶)(2.0 × 10⁻³) = <b>1.3 × 10⁻¹⁵ N</b>.','The magnetic force provides the centripetal force: qvB = mv²/r.','r = mv/(qB) = (9.109 × 10⁻³¹ × 4.0 × 10⁶)/(1.602 × 10⁻¹⁹ × 2.0 × 10⁻³) = <b>1.1 × 10⁻² m</b> (1.1 cm).','The force is always perpendicular to the velocity, so no work is done on the electron; its kinetic energy and hence speed are unchanged — only its direction changes.'],
          criteria:[['Calculates force using F = qvB sinθ',1],['Equates magnetic force to centripetal force',1],['Calculates correct radius',1],['Explains F ⊥ v so no work done, speed constant',1]]
        }
      },
      {
        id:'p6a-t1-5', title:'Comparing E-field and B-field interactions',
        syllabus:'compare the interaction of charged particles moving in magnetic fields to: the interaction of charged particles with electric fields',
        intuition:'<p>An electric field pushes on every charge, moving or not, in a fixed direction — giving a parabola and changing the speed. A magnetic field pushes only on moving charges, always sideways — giving a circle at constant speed. Put both together at right angles (Thomson&apos;s crossed fields) and they can cancel exactly for one speed, v = E/B.</p>',
        visual:{ init:function(root,H){
          var cv=H.canvas(root,720,360), ctx=cv.ctx; cap(cv.canvas);
          var c=H.controls(root);
          var tm=H.toggle(c,{label:'Field region',options:[{value:'E',label:'E only'},{value:'B',label:'B only'},{value:'EB',label:'E and B crossed'}],value:'E',onChange:draw});
          var sE=H.slider(c,{label:'<span class="v3">E</span>',min:0,max:20,step:0.5,value:8,unit:'kV/m',color:H.colors.c3,onInput:draw});
          var sB=H.slider(c,{label:'<span class="v5">B</span>',min:0,max:4,step:0.05,value:2,unit:'mT',color:H.colors.c5,onInput:draw});
          var sv=H.slider(c,{label:'<span class="v1">v</span>',min:1,max:10,step:0.1,value:4,unit:'×10⁶ m/s',color:H.colors.c1,onInput:draw});
          var ro=H.readout(root);
          function draw(){
            cv.clear(); var mode=tm.value, E=(mode==='B'?0:sE.value*1e3), B=(mode==='E'?0:sB.value*1e-3), v=sv.value*1e6;
            var x0=120,x1=640,y0=50,y1=310; ctx.strokeStyle=H.colors.line2; ctx.strokeRect(x0,y0,x1-x0,y1-y0);
            if(E>0){ ctx.fillStyle='#c2410c'; ctx.fillRect(x0,y0-8,x1-x0,8); ctx.fillStyle='#1d4ed8'; ctx.fillRect(x0,y1,x1-x0,8); for(var i=0;i<8;i++){ var xx=x0+30+i*65; H.ctxArrow(ctx,xx,y0+6,xx,y1-6,'rgba(80,200,120,0.3)',1,6);} }
            if(B>0){ for(var a=x0+25;a<x1;a+=55) for(var b=y0+25;b<y1;b+=55) smallX(ctx,a,b,4,'rgba(240,200,80,0.5)'); }
            // electron: E force up (towards + top), B into page: F = -e v x B ; v=+x, B=-z: v x B = x × -z = +y (math up) ; times -e -> down
            // integrate (S px per m, y up positive)
            var S=4500; var x=0,y=0,vx=v,vy=0, dt=2e-11, cx=x0, cy=180, pts=[[cx,cy]], hit=false, n=0;
            while(n<40000){ var ay=(QE*E/ME), ax=0; // E part (up)
              // magnetic part: F = -e (v × B), B=-z: v×(-zB) = (-vy*B... ) compute: v×Bvec with Bvec=(0,0,-B): (vy*(-B) - 0, 0 - vx*(-B), 0) = (-vy B, vx B)
              ax+=-QE*(-vy*B)/ME; ay+=-QE*(vx*B)/ME;
              vx+=ax*dt; vy+=ay*dt; x+=vx*dt; y+=vy*dt; n++;
              var px=x0+x*S, py=cy-y*S; pts.push([px,py]);
              if(py<y0||py>y1){hit=true;break;} if(px>x1||px<x0-2) break; }
            ctx.strokeStyle=H.colors.c1; ctx.lineWidth=2.5; ctx.beginPath(); ctx.moveTo(20,cy); pts.forEach(function(p){ctx.lineTo(p[0],p[1]);}); ctx.stroke();
            ball(ctx,30,cy,8,H.colors.c1,'−'); H.ctxArrow(ctx,42,cy,95,cy,H.colors.c1,2); ctxText(ctx,'v',62,cy-8,H.colors.c1,14);
            var FE=QE*E, FB=QE*v*B;
            if(E>0){ H.ctxArrow(ctx,x0+20,cy,x0+20,cy-H.clamp(FE/1e-15*12,6,80),H.colors.c3,2.5); ctxText(ctx,'F_E',x0+26,cy-30,H.colors.c3,12); }
            if(B>0){ H.ctxArrow(ctx,x0+20,cy,x0+20,cy+H.clamp(FB/1e-15*12,6,80),H.colors.c5,2.5); ctxText(ctx,'F_B',x0+26,cy+34,H.colors.c5,12); }
            ctxText(ctx, mode==='E'?'Parabola: constant force, speed increases':(mode==='B'?'Circular arc: force ⊥ v, speed constant':'Crossed fields: straight line only if v = E/B'),20,26,H.colors.fg2,14);
            var vend=Math.hypot(vx,vy);
            var s='<b>F_E</b> = qE = <span class="v3">'+fmt(H,FE)+' N</span> (independent of v)   <b>F_B</b> = qvB = <span class="v5">'+fmt(H,FB)+' N</span>\n';
            if(mode==='EB'){ var vs=E/B; s+='Balance speed v = E/B = '+fmt(H,vs)+' m/s → '+(Math.abs(vs-v)/v<0.03?'<b style="color:var(--good)">undeflected ✓ (velocity selector)</b>':(v>vs?'v too fast: magnetic force wins (down)':'v too slow: electric force wins (up)')); }
            else s+='Speed at exit/hit: '+fmt(H,vend)+' m/s ('+(Math.abs(vend-v)/v<0.01?'unchanged':'changed')+')'+(hit?' — hits boundary':'');
            ro.innerHTML=s;
          }
          draw();
        }},
        formula:'<div class="eq"><span class="e"><span class="v3">F</span><sub>E</sub> = q<span class="v3">E</span></span><span class="e"><span class="v5">F</span><sub>B</sub> = q<span class="v1">v</span><span class="v5">B</span> sinθ</span><span class="e">balanced: q<span class="v3">E</span> = q<span class="v1">v</span><span class="v5">B</span> ⇒ <span class="v1">v</span> = <span class="frac"><span><span class="v3">E</span></span><span><span class="v5">B</span></span></span></span></div><table class="crit"><tr><th></th><th>Electric field</th><th>Magnetic field</th></tr><tr><td>Stationary charge?</td><td>Force</td><td>No force</td></tr><tr><td>Force direction</td><td>∥ to E (± by sign)</td><td>⊥ to both v and B</td></tr><tr><td>Path (v ⊥ field)</td><td>Parabola</td><td>Circle / arc</td></tr><tr><td>Work done / speed</td><td>W = qV, speed changes</td><td>Zero work, speed constant</td></tr></table>',
        trap:'<b>Trap:</b> “Both fields make the particle curve” is not a comparison. Name the difference in <b>shape</b> (parabola vs circle), <b>dependence on velocity</b>, and <b>energy</b> (E field does work; B field does none). Thomson used v = E/B to find speed, then a B field alone to get q/m.',
        check:{
          q:'An electron moving at 5.0 × 10⁶ m s⁻¹ enters, perpendicularly, either (i) a uniform electric field of 2.0 × 10³ V m⁻¹ or (ii) a uniform magnetic field of 1.0 mT. Calculate the force in each case and compare the resulting motion of the electron in the two fields.',
          marks:4,
          steps:['(i) F_E = qE = (1.602 × 10⁻¹⁹)(2.0 × 10³) = <b>3.2 × 10⁻¹⁶ N</b>, constant in direction (opposite to E).','(ii) F_B = qvB = (1.602 × 10⁻¹⁹)(5.0 × 10⁶)(1.0 × 10⁻³) = <b>8.0 × 10⁻¹⁶ N</b>, always perpendicular to v.','In the E field the constant force gives a parabolic path and the field does work, increasing the electron&apos;s speed/kinetic energy.','In the B field the force is perpendicular to v and acts as a centripetal force: uniform circular motion at constant speed (no work done). The B force depends on v; the E force does not.'],
          criteria:[['Calculates electric force correctly',1],['Calculates magnetic force correctly',1],['Describes parabolic path with changing speed in E field',1],['Describes circular path at constant speed in B field',1]]
        }
      },
      {
        id:'p6a-t1-6', title:'Charges in B fields as uniform circular motion',
        syllabus:'compare the interaction of charged particles moving in magnetic fields to: other examples of uniform circular motion',
        intuition:'<p>Every uniform circular motion needs a centre-seeking force: tension for a ball on a string, gravity for a satellite, friction for a car on a bend. For a charge in a B field that role is played by qvB. Set the force equal to mv²/r and the same circular-motion toolkit applies — with the surprise that the period does not depend on speed.</p>',
        visual:{ init:function(root,H){
          var cv=H.canvas(root,720,360), ctx=cv.ctx; cap(cv.canvas);
          var c=H.controls(root);
          var tm=H.toggle(c,{label:'System',options:[{value:'q',label:'proton in B'},{value:'s',label:'satellite'},{value:'b',label:'ball on string'}],value:'q',onChange:upd});
          var sv=H.slider(c,{label:'speed <span class="v1">v</span> (relative)',min:0.5,max:2,step:0.05,value:1,unit:'×',color:H.colors.c1,onInput:upd});
          var ro=H.readout(root); var ang=0;
          function info(){ var k=sv.value, m=tm.value;
            if(m==='q'){ var v=2e6*k, B=0.5, r=MP*v/(QE*B), T=2*Math.PI*r/v; return {r:r, R:60+60*k, T:T, w:2*Math.PI/T, src:'magnetic force qvB', txt:'r = mv/(qB) = '+fmt(H,r*100)+' cm  (r ∝ v)\nT = 2πr/v = 2πm/(qB) = '+fmt(H,T)+' s  (independent of v!)\nCentripetal force = qvB = '+fmt(H,QE*v*B)+' N (v = '+fmt(H,v)+' m/s, B = 0.50 T)'}; }
            if(m==='s'){ var v2=7.7e3*k, GM=6.67e-11*6.0e24, r2=GM/(v2*v2), T2=2*Math.PI*r2/v2; return {r:r2, R:H.clamp(110/(k*k),30,160), T:T2, src:'gravity GMm/r²', txt:'r = GM/v² = '+fmt(H,r2/1000)+' km  (faster orbit ⇒ smaller r)\nT = 2πr/v = '+fmt(H,T2/60)+' min\nCentripetal force = gravity (mass m cancels)'}; }
            var v3=3*k, r3=0.8, Tn=0.2*v3*v3/r3; return {r:r3, R:120, T:2*Math.PI*r3/v3, src:'string tension', txt:'r fixed by string = 0.80 m, m = 0.20 kg\nTension = mv²/r = '+fmt(H,Tn)+' N  (F ∝ v²)\nT = 2πr/v = '+fmt(H,2*Math.PI*r3/v3)+' s'}; }
          function upd(){ var o=info(); ro.innerHTML='Centripetal force supplied by: <b>'+o.src+'</b>\n'+o.txt; }
          upd();
          H.loop(root,function(t,dt){
            cv.clear(); var o=info(), m=tm.value, cx=360, cy=185, R=o.R;
            var omega = m==='q'?2.2:(m==='s'?1.5*Math.pow(sv.value,3):1.2*sv.value);
            ang+=dt*omega;
            if(m==='q'){ gridSym(ctx,true,'rgba(80,200,120,0.4)',48,720,360,4); ctxText(ctx,'B into page (0.50 T)',16,24,H.colors.c3,13); }
            if(m==='s'){ ctx.fillStyle='#1e6bb8'; ctx.beginPath(); ctx.arc(cx,cy,26,0,7); ctx.fill(); ctxText(ctx,'Earth',cx,cy+4,'#fff',11,'center'); }
            if(m==='b'){ ctx.fillStyle=H.colors.fg2; ctx.beginPath(); ctx.arc(cx,cy,4,0,7); ctx.fill(); }
            ctx.strokeStyle='rgba(200,200,220,0.25)'; ctx.setLineDash([4,5]); ctx.beginPath(); ctx.arc(cx,cy,R,0,7); ctx.stroke(); ctx.setLineDash([]);
            var px=cx+R*Math.cos(ang), py=cy-R*Math.sin(ang); var tx=-Math.sin(ang), ty=-Math.cos(ang);
            if(m==='b'){ ctx.strokeStyle=H.colors.fg2; ctx.lineWidth=1.5; ctx.beginPath(); ctx.moveTo(cx,cy); ctx.lineTo(px,py); ctx.stroke(); }
            H.ctxArrow(ctx,px,py,px+tx*(35+25*sv.value),py+ty*(35+25*sv.value),H.colors.c1,2.5); ctxText(ctx,'v',px+tx*(45+25*sv.value),py+ty*(45+25*sv.value),H.colors.c1,14);
            H.ctxArrow(ctx,px,py,px+(cx-px)/R*45,py+(cy-py)/R*45,H.colors.c4,2.5); ctxText(ctx,'F_c',px+(cx-px)/R*58,py+(cy-py)/R*58,H.colors.c4,13);
            if(m==='q') ball(ctx,px,py,9,H.colors.c2,'+'); else if(m==='s'){ ctx.fillStyle=H.colors.fg; ctx.fillRect(px-6,py-4,12,8);} else ball(ctx,px,py,10,H.colors.c6,'');
            ctxText(ctx,'F_c = mv²/r always points to centre',16,346,H.colors.c4,12);
          });
        }},
        formula:'<div class="eq"><span class="e"><span class="v4">F</span><sub>c</sub> = <span class="frac"><span>m<span class="v1">v</span><sup>2</sup></span><span>r</span></span></span><span class="e">q<span class="v1">v</span>B = <span class="frac"><span>m<span class="v1">v</span><sup>2</sup></span><span>r</span></span> ⇒ r = <span class="frac"><span>m<span class="v1">v</span></span><span>qB</span></span></span><span class="e">T = <span class="frac"><span>2πr</span><span><span class="v1">v</span></span></span> = <span class="frac"><span>2πm</span><span>qB</span></span></span></div><ul class="vars"><li><b class="v4">F<sub>c</sub></b> centripetal (net) force — supplied by qvB, gravity, tension or friction</li><li><b class="v1">v</b> speed (constant in UCM)</li><li>r radius, T period; a<sub>c</sub> = v²/r</li></ul>',
        trap:'<b>Trap:</b> Never draw a separate “centripetal force” on a diagram as an extra force — it IS the magnetic force here. And for a charge in B, doubling v doubles r but leaves the period unchanged (T = 2πm/qB), unlike a satellite where faster means a lower, shorter orbit.',
        check:{
          q:'A proton moves at 2.0 × 10⁶ m s⁻¹ perpendicular to a uniform 0.50 T magnetic field.<br>(a) Calculate the radius of its circular path. (b) Calculate the period of its motion. (c) Explain what happens to the radius and period if the speed is doubled, and contrast this with a satellite in circular orbit.',
          marks:4,
          steps:['qvB = mv²/r ⇒ r = mv/(qB) = (1.673 × 10⁻²⁷ × 2.0 × 10⁶)/(1.602 × 10⁻¹⁹ × 0.50) = <b>4.2 × 10⁻² m</b>.','T = 2πr/v = 2π(4.18 × 10⁻²)/(2.0 × 10⁶) = <b>1.3 × 10⁻⁷ s</b>.','Doubling v doubles r (r ∝ v), so T = 2πr/v = 2πm/(qB) is unchanged.','For a satellite, the centripetal force is gravity and v = √(GM/r): a faster circular orbit must have a smaller radius and shorter period. Both are UCM with F_c = mv²/r, but the force supplying it behaves differently.'],
          criteria:[['Calculates radius using qvB = mv²/r',1],['Calculates period',1],['Explains r doubles and T unchanged',1],['Contrasts with another UCM example (e.g. satellite)',1]]
        }
      }
      ]
    },
    {
      id:'p6a-t2', title:'The Motor Effect',
      iq:'Inquiry question: Under what circumstances is a force produced on a current-carrying conductor in a magnetic field?',
      points:[
      {
        id:'p6a-t2-1', title:'F = lIB sinθ: maximum and zero force',
        syllabus:'investigate qualitatively and quantitatively the interaction between a current-carrying conductor and a uniform magnetic field F = lI⊥B = lIB sin θ to establish: conditions under which the maximum force is produced; conditions under which no force is produced on the conductor',
        intuition:'<p>A current is just a stream of moving charges, so a wire in a magnetic field feels the sum of all the qvB forces on its electrons. Only the part of the current that cuts <b>across</b> the field counts: the force is biggest when the wire is perpendicular to B and drops to zero when the wire lies along the field.</p>',
        visual:{ init:function(root,H){
          var W=720,Ht=340; var s=cap(H.svg(root,W,Ht)); H.svgEl(s,'rect',{x:0,y:0,width:W,height:Ht,fill:BG,rx:8}); var g=H.svgEl(s,'g');
          var c=H.controls(root);
          var sth=H.slider(c,{label:'<span class="v2">θ</span> (wire to B)',min:0,max:180,step:1,value:90,unit:'°',color:H.colors.c2,onInput:draw});
          var sI=H.slider(c,{label:'<span class="v1">I</span>',min:0,max:10,step:0.1,value:3,unit:'A',color:H.colors.c1,onInput:draw});
          var sB=H.slider(c,{label:'<span class="v3">B</span>',min:0,max:1,step:0.01,value:0.4,unit:'T',color:H.colors.c3,onInput:draw});
          var sl=H.slider(c,{label:'<span class="v5">l</span>',min:0.05,max:0.5,step:0.01,value:0.25,unit:'m',color:H.colors.c5,onInput:draw});
          var ro=H.readout(root);
          function draw(){
            H.clear(g); var th=sth.value*Math.PI/180, I=sI.value, B=sB.value, l=sl.value, F=l*I*B*Math.sin(th), Fmax=l*I*B;
            for(var y=50;y<=290;y+=40) H.arrow(g,40,y,480,y,H.colors.c3,1.3,{});
            txt(H,g,488,54,'B',H.colors.c3,16,'start',700);
            var cx=260, cy=170, L=60+l*360; var dx=Math.cos(th)*L/2, dy=-Math.sin(th)*L/2;
            H.svgEl(g,'line',{x1:cx-dx,y1:cy-dy,x2:cx+dx,y2:cy+dy,stroke:'#d4a373','stroke-width':7,'stroke-linecap':'round'});
            H.arrow(g,cx-dx*0.4,cy-dy*0.4,cx+dx*0.4,cy+dy*0.4,H.colors.c1,3); txt(H,g,cx+dx*0.45+8,cy+dy*0.45-6,'I',H.colors.c1,16,'start',700);
            // angle arc
            var r=34; H.svgEl(g,'path',{d:'M'+(cx+r)+','+cy+' A'+r+','+r+' 0 0 0 '+(cx+r*Math.cos(th))+','+(cy-r*Math.sin(th)),fill:'none',stroke:H.colors.c2,'stroke-width':1.8});
            txt(H,g,cx+r*Math.cos(th/2)+8,cy-r*Math.sin(th/2)-2,'θ',H.colors.c2,15,'start',700);
            txt(H,g,cx+dx+8,cy+dy+16,'l',H.colors.c5,15,'start',700);
            // force indicator panel
            var px=600, py=150, rad=10+40*(Fmax>0?Math.abs(F)/(0.5*10*1):0);
            rad=H.clamp(10+Math.abs(F)*14,6,70);
            if(F>1e-4){ crossSym(H,g,px,py,rad,H.colors.c4); } else txt(H,g,px,py+5,'no force',H.colors.muted,14,'middle');
            txt(H,g,px,py+rad+22,F>1e-4?'F into page':'',H.colors.c4,13,'middle',600);
            // F vs theta mini-graph
            var gx=530,gy=300,gw=170,gh=60; H.svgEl(g,'line',{x1:gx,y1:gy,x2:gx+gw,y2:gy,stroke:H.colors.line2});
            var d='';for(var k=0;k<=60;k++){ var a=k/60*Math.PI; d+=(k?'L':'M')+(gx+gw*k/60)+','+(gy-gh*Math.sin(a)); } H.svgEl(g,'path',{d:d,fill:'none',stroke:H.colors.c4,'stroke-width':1.6});
            H.svgEl(g,'circle',{cx:gx+gw*th/Math.PI,cy:gy-gh*Math.sin(th),r:4.5,fill:H.colors.c2});
            txt(H,g,gx,gy+14,'0°',H.colors.muted,10); txt(H,g,gx+gw/2,gy+14,'90°',H.colors.muted,10,'middle'); txt(H,g,gx+gw,gy+14,'180°',H.colors.muted,10,'end'); txt(H,g,gx,gy-gh-6,'F/F_max vs θ',H.colors.muted,10);
            ro.innerHTML='<b>F</b> = lIB sinθ = '+l.toFixed(2)+' × '+I.toFixed(1)+' × '+B.toFixed(2)+' × sin '+sth.value+'° = <span class="v4">'+fmt(H,F)+' N</span>\nF_max (θ = 90°) = '+fmt(H,Fmax)+' N   '+(Math.abs(Math.sin(th))<0.01?'<b>θ = 0° or 180°: wire ∥ B → zero force</b>':(sth.value===90?'<b>wire ⊥ B → maximum force</b>':''));
          }
          draw();
        }},
        formula:'<div class="eq"><span class="e"><span class="v4">F</span> = <span class="v5">l</span><span class="v1">I</span><sub>⊥</sub><span class="v3">B</span> = <span class="v5">l</span><span class="v1">I</span><span class="v3">B</span> sin<span class="v2">θ</span></span></div><ul class="vars"><li><b class="v4">F</b> force on conductor (N)</li><li><b class="v5">l</b> length of conductor in the field (m)</li><li><b class="v1">I</b> current (A); I⊥ = I sinθ component across B</li><li><b class="v3">B</b> magnetic field strength (T)</li><li><b class="v2">θ</b> angle between conductor (current) and B</li><li>Max: θ = 90°; zero: θ = 0° or 180°</li></ul>',
        trap:'<b>Trap:</b> θ is the angle between the <b>wire and the field</b>, not between the wire and the pole faces or the force. Also l is only the length <b>inside</b> the field. “No force when the wire is perpendicular” is the classic reversal.',
        check:{
          q:'A 25 cm length of wire carrying 3.0 A lies in a uniform 0.40 T magnetic field, at 30° to the field.<br>(a) Calculate the force on the wire. (b) State the orientation that would produce the maximum force and calculate it. (c) State the condition for zero force.',
          marks:3,
          steps:['F = lIB sinθ = (0.25)(3.0)(0.40) sin 30° = <b>0.15 N</b>.','Maximum when the wire is perpendicular to B (θ = 90°): F = (0.25)(3.0)(0.40)(1) = <b>0.30 N</b>.','Zero force when the wire is parallel (or antiparallel) to the field, θ = 0° or 180°, since sinθ = 0 (or if I = 0).'],
          criteria:[['Calculates force at 30° correctly',1],['Identifies perpendicular orientation and calculates maximum force',1],['States zero force when wire is parallel to B',1]]
        }
      },
      {
        id:'p6a-t2-2', title:'Direction of the force: right-hand rule',
        syllabus:'establish the relationship between the directions of the force, magnetic field strength and current (F = lIB sinθ)',
        intuition:'<p>Force, current and field are mutually perpendicular. With the right-hand palm rule: fingers point along B, thumb along conventional current I, and the palm pushes in the direction of F. Physically, the wire&apos;s own circular field adds to the external field on one side and cancels on the other — the wire is pushed towards the weaker side.</p>',
        visual:{ init:function(root,H){
          var W=720,Ht=340; var s=cap(H.svg(root,W,Ht)); H.svgEl(s,'rect',{x:0,y:0,width:W,height:Ht,fill:BG,rx:8}); var g=H.svgEl(s,'g');
          var c=H.controls(root);
          var tI=H.toggle(c,{label:'Current <span class="v1">I</span>',options:[{value:'out',label:'out of page ⊙'},{value:'in',label:'into page ⊗'}],value:'out',onChange:draw});
          var tB=H.toggle(c,{label:'Field <span class="v3">B</span>',options:[{value:'r',label:'left → right'},{value:'l',label:'right → left'}],value:'r',onChange:draw});
          var ro=H.readout(root);
          function draw(){
            H.clear(g); var out=tI.value==='out', right=tB.value==='r';
            var cx=250, cy=170;
            // magnet poles
            H.svgEl(g,'rect',{x:20,y:60,width:50,height:220,fill:right?'#b91c1c':'#1d4ed8',rx:4}); txt(H,g,45,176,right?'N':'S','#fff',22,'middle',700);
            H.svgEl(g,'rect',{x:430,y:60,width:50,height:220,fill:right?'#1d4ed8':'#b91c1c',rx:4}); txt(H,g,455,176,right?'S':'N','#fff',22,'middle',700);
            // F direction: F = I l × B. I out (+z), B +x: z × x = +y (up). up on screen = -y svg.
            var Iz=out?1:-1, Bx=right?1:-1; var Fy=Iz*Bx; // +1 means up
            for(var y=80;y<=260;y+=30){ var weak = (Fy>0? y<cy : y>cy); var op = Math.abs(y-cy)<20? 0.9 : (weak?0.3:1);
              var x1=right?80:420, x2=right?420:80; H.arrow(g,x1,y,x2,y,H.colors.c3,weak?1:2.2).setAttribute('opacity',op); }
            // wire field circles (anticlockwise for out)
            for(var r=26;r<=56;r+=15){ H.svgEl(g,'circle',{cx:cx,cy:cy,r:r,fill:'none',stroke:H.colors.c1,'stroke-width':1,'stroke-dasharray':'3 4',opacity:0.7}); }
            var ar=56, sgn=out?1:-1; H.arrow(g,cx+ar,cy+4*sgn,cx+ar,cy-4*sgn,H.colors.c1,1.5);
            H.svgEl(g,'circle',{cx:cx,cy:cy,r:16,fill:'#d4a373'});
            if(out) dotSym(H,g,cx,cy,12,'#0f141d'); else crossSym(H,g,cx,cy,12,'#0f141d');
            H.arrow(g,cx,cy-(Fy>0?20:-20),cx,cy-(Fy>0?110:-110),H.colors.c4,4,{label:'F',size:16});
            txt(H,g,cx+20,Fy>0?92:262,'weaker combined field',H.colors.muted,11);
            // hand guide
            var hx=560; txt(H,g,hx,50,'Right-hand palm rule',H.colors.fg,14,'start',700);
            txt(H,g,hx,82,'Fingers → B',H.colors.c3,13); txt(H,g,hx,104,'Thumb → I (conventional)',H.colors.c1,13); txt(H,g,hx,126,'Palm pushes → F',H.colors.c4,13);
            H.arrow(g,hx+20,230,hx+90,230,H.colors.c3,2.5,{label:'B'}); txt(H,g,hx+14,236,'',H.colors.fg);
            if(out) dotSym(H,g,hx+20,230,9,H.colors.c1); else crossSym(H,g,hx+20,230,9,H.colors.c1);
            H.arrow(g,hx+20,218,hx+20,Fy>0?165:300,H.colors.c4,2.5,{label:'F'});
            txt(H,g,hx,320,'(Electron flow: use the left hand / reverse F)',H.colors.muted,11);
            ro.innerHTML='Current '+(out?'out of':'into')+' page, B '+(right?'left → right':'right → left')+'  ⇒  <span class="v4">F '+(Fy>0?'UP':'DOWN')+' the page</span>\nReverse I or reverse B → F reverses. Reverse both → F unchanged.';
          }
          draw();
        }},
        formula:'<div class="eq"><span class="e"><span class="v4">F</span> = l<span class="v1">I</span><span class="v3">B</span> sinθ</span><span class="e"><span class="v4">F</span> ⊥ <span class="v1">I</span> and <span class="v4">F</span> ⊥ <span class="v3">B</span></span></div><ul class="vars"><li><b class="v3">B</b> field: N → S outside a magnet (fingers)</li><li><b class="v1">I</b> conventional current, + to − (thumb)</li><li><b class="v4">F</b> force out of palm; ⊙ out of page, ⊗ into page</li></ul>',
        trap:'<b>Trap:</b> The right-hand rule uses <b>conventional current</b>. If a question gives electron flow (e.g. a beam of electrons), reverse the result. Also the force is perpendicular to the plane containing I and B — never along B (wires are not “pulled towards the poles”).',
        check:{
          q:'A horizontal power line 2.0 m long carries a current of 15 A flowing due west. At this location the Earth&apos;s magnetic field is 5.0 × 10⁻⁵ T directed horizontally due north.<br>Determine the magnitude and direction of the magnetic force on this section of the line.',
          marks:3,
          steps:['The current (west) is perpendicular to B (north), so θ = 90°.','F = lIB sinθ = (2.0)(15)(5.0 × 10⁻⁵)(1) = <b>1.5 × 10⁻³ N</b>.','Right-hand palm rule: fingers north, thumb west ⇒ palm faces <b>vertically downward</b>. Force is 1.5 × 10⁻³ N downward.'],
          criteria:[['Identifies θ = 90° and applies F = lIB sinθ',1],['Correct magnitude with units',1],['Correct direction (downward) using right-hand rule',1]]
        }
      },
      {
        id:'p6a-t2-3', title:'Investigating forces between parallel wires',
        syllabus:'conduct a quantitative investigation to demonstrate the interaction between two parallel current-carrying wires',
        intuition:'<p>Each wire sits in the magnetic field of the other, so each feels a motor-effect force. In the lab (a current balance or two foil strips) you vary the currents and separation, measure the tiny force, and plot it. A straight-line graph of F/l against I₁I₂ through the origin confirms the relationship, and its gradient gives μ₀/2πr.</p>',
        visual:{ init:function(root,H){
          var cv=H.canvas(root,720,360), ctx=cv.ctx; cap(cv.canvas);
          var c=H.controls(root);
          var sI=H.slider(c,{label:'Current <span class="v1">I</span> (both wires, in series)',min:1,max:20,step:0.5,value:8,unit:'A',color:H.colors.c1,onInput:draw});
          var sr=H.slider(c,{label:'Separation <span class="v2">r</span>',min:1,max:5,step:0.1,value:2,unit:'cm',color:H.colors.c2,onInput:function(){ pts=[]; draw(); }});
          var pts=[], seed=1; function rnd(){ seed=(seed*16807)%2147483647; return seed/2147483647; }
          H.button(c,'Record reading',function(){ var I=sI.value, r=sr.value/100; var fl=2e-7*I*I/r*(1+(rnd()-0.5)*0.08); pts.push([I*I,fl]); draw(); });
          H.button(c,'Clear data',function(){ pts=[]; draw(); });
          var ro=H.readout(root);
          function draw(){
            cv.clear(); var I=sI.value, r=sr.value/100, fl=2e-7*I*I/r;
            // apparatus left
            var x1=70, x2=70+sr.value*28; ctx.fillStyle='#d4a373'; ctx.fillRect(x1-3,60,6,240); ctx.fillRect(x2-3,60,6,240);
            H.ctxArrow(ctx,x1,250,x1,120,H.colors.c1,2); H.ctxArrow(ctx,x2,120,x2,250,H.colors.c1,2);
            ctxText(ctx,'I',x1-14,190,H.colors.c1,14); ctxText(ctx,'I',x2+6,190,H.colors.c1,14);
            var fl2=H.clamp(fl*2e4,6,40); H.ctxArrow(ctx,x1,180,x1-fl2,180,H.colors.c4,2.5); H.ctxArrow(ctx,x2,180,x2+fl2,180,H.colors.c4,2.5);
            ctxText(ctx,'opposite currents → repel',30,330,H.colors.muted,11);
            ctx.strokeStyle=H.colors.c2; ctx.beginPath(); ctx.moveTo(x1,310); ctx.lineTo(x2,310); ctx.stroke(); ctxText(ctx,'r',(x1+x2)/2-3,325,H.colors.c2,13);
            // graph
            var ax=H.axes({ctx:ctx,w:720,h:360},{x0:0,x1:400,y0:0,y1:8e-3,xlabel:'I₁I₂ (A²)',ylabel:'F/l (N m⁻¹)',pad:{l:300,r:20,t:20,b:40},yfmt:function(v){return (v*1000).toFixed(1)+'m';}});
            if(pts.length){ var sxy=0,sxx=0; pts.forEach(function(p){ sxy+=p[0]*p[1]; sxx+=p[0]*p[0]; ctx.fillStyle=H.colors.c5; ctx.beginPath(); ctx.arc(ax.X(p[0]),ax.Y(Math.min(p[1],8e-3)),4,0,7); ctx.fill(); });
              var k=sxy/sxx; ax.plot(function(x){return k*x;},H.colors.c4,1.8);
              var mu=k*2*Math.PI*r; ro.innerHTML='Readings: '+pts.length+'   line of best fit through origin: gradient = <span class="v4">'+fmt(H,k)+' N m⁻¹ A⁻²</span>\nμ₀ = 2πr × gradient = 2π × '+fmt(H,r)+' × '+fmt(H,k)+' = <b>'+fmt(H,mu)+' T m A⁻¹</b>  (accepted 1.26×10⁻⁶, '+fmt(H,Math.abs(mu-MU0)/MU0*100,2)+'% diff)';
            } else ro.innerHTML='Set I and press <b>Record reading</b> several times (vary I). Keep r constant (controlled variable).\nPredicted F/l now = '+fmt(H,fl)+' N m⁻¹';
            ctxText(ctx,'r = '+sr.value.toFixed(1)+' cm (controlled)',320,34,H.colors.c2,12);
          }
          draw();
        }},
        formula:'<div class="eq"><span class="e"><span class="frac"><span><span class="v4">F</span></span><span>l</span></span> = <span class="frac"><span>μ<sub>0</sub></span><span>2π</span></span> <span class="frac"><span><span class="v1">I</span><sub>1</sub><span class="v1">I</span><sub>2</sub></span><span><span class="v2">r</span></span></span></span><span class="e">gradient of <span class="v4">F/l</span> vs <span class="v1">I₁I₂</span> = <span class="frac"><span>μ<sub>0</sub></span><span>2π<span class="v2">r</span></span></span></span></div><ul class="vars"><li>Independent variable: <b class="v1">I₁I₂</b> (or <b class="v2">r</b>, then plot F/l vs 1/r)</li><li>Dependent variable: <b class="v4">F</b> (e.g. from mass reading on a balance × g)</li><li>Controlled: r (or I), length l, wire orientation; remove nearby magnetic materials</li></ul>',
        trap:'<b>Trap:</b> Forces are tiny (≈10⁻⁴ N), so high currents are needed — these heat the wires (changing resistance and current) and are a safety hazard: use short bursts and a rheostat. To linearise a 1/r relationship, plot F/l against <b>1/r</b>, not r.',
        check:{
          q:'In an investigation, two long parallel wires 2.0 cm apart carry equal currents. A student measures the force per unit length for different currents and plots F/l against I₁I₂. The line of best fit passes through the origin with gradient 1.0 × 10⁻⁵ N m⁻¹ A⁻².<br>(a) Use the gradient to determine a value for μ₀. (b) Identify ONE variable to be controlled and ONE way to improve the validity of the investigation.',
          marks:4,
          steps:['From F/l = (μ₀/2π)(I₁I₂/r), the gradient of F/l vs I₁I₂ is μ₀/(2πr).','μ₀ = 2πr × gradient = 2π(0.020)(1.0 × 10⁻⁵) = <b>1.3 × 10⁻⁶ T m A⁻¹</b> (consistent with 4π × 10⁻⁷).','Controlled variable: separation r (or length of wire, l).','Validity: keep current flow brief to avoid heating, keep wires exactly parallel, and keep other magnetic fields/materials away (or take readings with currents reversed and average).'],
          criteria:[['Relates gradient to μ₀/(2πr)',1],['Calculates μ₀ correctly',1],['Identifies an appropriate controlled variable',1],['Gives a valid improvement to validity',1]]
        }
      },
      {
        id:'p6a-t2-4', title:'Parallel wires, the ampere and Newton’s third law',
        syllabus:'analyse the interaction between two parallel current-carrying wires F/l = (μ0/2π)(I1I2/r) and determine the relationship between the SI definition of an ampere and Newton&apos;s Third Law of Motion',
        intuition:'<p>Currents in the same direction attract; opposite currents repel. Even if one current is much bigger, the two wires feel <b>equal and opposite</b> forces — a Newton&apos;s third law pair — because each force depends on the product I₁I₂. The ampere was historically defined from this force: 1 A in each of two wires 1 m apart gives 2 × 10⁻⁷ N per metre.</p>',
        visual:{ init:function(root,H){
          var W=720,Ht=340; var s=cap(H.svg(root,W,Ht)); H.svgEl(s,'rect',{x:0,y:0,width:W,height:Ht,fill:BG,rx:8}); var g=H.svgEl(s,'g');
          var c=H.controls(root);
          var s1=H.slider(c,{label:'<span class="v1">I₁</span>',min:0,max:20,step:0.5,value:8,unit:'A',color:H.colors.c1,onInput:draw});
          var s2=H.slider(c,{label:'<span class="v2">I₂</span>',min:0,max:20,step:0.5,value:12,unit:'A',color:H.colors.c2,onInput:draw});
          var sr=H.slider(c,{label:'<span class="v3">r</span>',min:1,max:20,step:0.5,value:5,unit:'cm',color:H.colors.c3,onInput:draw});
          var td=H.toggle(c,{label:'Directions',options:[{value:'same',label:'same'},{value:'opp',label:'opposite'}],value:'opp',onChange:draw});
          var ro=H.readout(root);
          function draw(){
            H.clear(g); var I1=s1.value, I2=s2.value, r=sr.value/100, same=td.value==='same';
            var fl=2e-7*I1*I2/r; var cx=360, half=30+sr.value*8;
            var xa=cx-half, xb=cx+half;
            H.svgEl(g,'line',{x1:xa,y1:40,x2:xa,y2:300,stroke:'#d4a373','stroke-width':6});
            H.svgEl(g,'line',{x1:xb,y1:40,x2:xb,y2:300,stroke:'#d4a373','stroke-width':6});
            H.arrow(g,xa-14,260,xa-14,80,H.colors.c1,2.5,{label:'I₁',dx:-26,dy:4});
            if(same) H.arrow(g,xb+14,260,xb+14,80,H.colors.c2,2.5,{label:'I₂',dx:6,dy:4}); else H.arrow(g,xb+14,80,xb+14,260,H.colors.c2,2.5,{label:'I₂',dx:6,dy:14});
            // B of wire1 at wire2: wire1 current up (in plane), field at right side is into page
            for(var y=70;y<=280;y+=35){ crossSym(H,g,xb-16,y,5,H.colors.c1); }
            txt(H,g,xb-16,322,'B₁ at wire 2',H.colors.c1,11,'middle');
            var Lf=H.clamp(18+fl*4e4,18,120), dir=same?1:-1;
            H.arrow(g,xa,170,xa+dir*Lf,170,H.colors.c4,4,{label:'F on 1',dx:same?6:-60,dy:-10});
            H.arrow(g,xb,170,xb-dir*Lf,170,H.colors.c4,4,{label:'F on 2',dx:same?-60:6,dy:-10});
            txt(H,g,cx,26,same?'Same direction → ATTRACT':'Opposite directions → REPEL',H.colors.fg,15,'middle',700);
            H.svgEl(g,'line',{x1:xa,y1:310,x2:xb,y2:310,stroke:H.colors.c3,'stroke-width':1.5}); txt(H,g,cx,304,'r',H.colors.c3,14,'middle',700);
            var B1=2e-7*I1/r, B2=2e-7*I2/r;
            ro.innerHTML='<b>F/l</b> = (μ₀/2π)(I₁I₂/r) = 2×10⁻⁷ × '+I1+' × '+I2+' / '+fmt(H,r)+' = <span class="v4">'+fmt(H,fl)+' N m⁻¹</span> on EACH wire\nB₁ at wire 2 = '+fmt(H,B1)+' T;  B₂ at wire 1 = '+fmt(H,B2)+' T  (different fields…)\n…but F₂ = lI₂B₁ = lI₁B₂ → <b>equal magnitude, opposite direction (Newton&apos;s 3rd law pair)</b>';
          }
          draw();
        }},
        formula:'<div class="eq"><span class="e"><span class="frac"><span><span class="v4">F</span></span><span>l</span></span> = <span class="frac"><span>μ<sub>0</sub></span><span>2π</span></span> <span class="frac"><span><span class="v1">I</span><sub>1</sub><span class="v2">I</span><sub>2</sub></span><span><span class="v3">r</span></span></span></span><span class="e">B = <span class="frac"><span>μ<sub>0</sub>I</span><span>2π<span class="v3">r</span></span></span></span><span class="e">μ<sub>0</sub> = 4π × 10<sup>−7</sup> N A<sup>−2</sup></span></div><ul class="vars"><li><b class="v4">F/l</b> force per metre on <i>each</i> wire (N m⁻¹)</li><li><b class="v1">I₁</b>, <b class="v2">I₂</b> currents (A); same direction attract, opposite repel</li><li><b class="v3">r</b> separation (m)</li><li>Historic SI ampere: 1 A in each of two infinitely long parallel wires 1 m apart in vacuum gives 2 × 10⁻⁷ N per metre (since 2019 defined via fixed e = 1.602 × 10⁻¹⁹ C)</li></ul>',
        trap:'<b>Trap:</b> Students claim the wire with the larger current exerts the larger force. The forces are <b>always equal and opposite</b> (Newton&apos;s 3rd law) — the definition of the ampere relies on this, since the measured force identifies the same current in both wires. Remember “like currents attract” — the opposite of like charges.',
        check:{
          q:'Two long parallel wires are 5.0 cm apart in air. Wire X carries 8.0 A and wire Y carries 12 A in the opposite direction.<br>(a) Calculate the force on a 1.5 m length of wire X and state whether the wires attract or repel. (b) Compare the force on wire Y with the force on wire X, with reference to Newton&apos;s Third Law. (c) Explain how this interaction was used to define the ampere.',
          marks:4,
          steps:['F/l = (μ₀/2π)(I₁I₂/r) = (2 × 10⁻⁷)(8.0)(12)/0.050 = 3.84 × 10⁻⁴ N m⁻¹.','F = 3.84 × 10⁻⁴ × 1.5 = <b>5.8 × 10⁻⁴ N</b>; currents are opposite, so the wires <b>repel</b>.','Wire Y experiences a force of the same magnitude (5.8 × 10⁻⁴ N on 1.5 m) in the opposite direction: the forces are an action–reaction pair (Newton&apos;s 3rd law) — the force depends on the product I₁I₂, not on which current is larger.','The ampere was defined as the current which, flowing in each of two infinitely long parallel conductors 1 m apart in a vacuum, produces a force of 2 × 10⁻⁷ N per metre on each — equal forces on each wire are guaranteed by Newton&apos;s 3rd law.'],
          criteria:[['Calculates force on 1.5 m length correctly',1],['States wires repel',1],['States forces equal and opposite, linked to Newton&apos;s 3rd law',1],['Relates the ampere definition to the force between wires 1 m apart (2 × 10⁻⁷ N m⁻¹)',1]]
        }
      }
      ]
    }
    ]
  });
})();
;
(function(){
  var D = Math.PI/180;
  var _H = null; function H0(){ return _H; }
  function txt(ctx, s, x, y, col, size, align, bold){ ctx.save(); ctx.fillStyle = col; ctx.font = (bold?'600 ':'')+(size||12)+'px system-ui,sans-serif'; ctx.textAlign = align||'left'; ctx.fillText(s, x, y); ctx.restore(); }
  function line(ctx, x1,y1,x2,y2, col, w, dash){ ctx.save(); ctx.strokeStyle=col; ctx.lineWidth=w||1.5; if (dash) ctx.setLineDash(dash); ctx.beginPath(); ctx.moveTo(x1,y1); ctx.lineTo(x2,y2); ctx.stroke(); ctx.restore(); }
  function rect(ctx, x,y,w,h, fill, stroke, lw){ ctx.save(); if (fill){ ctx.fillStyle=fill; ctx.fillRect(x,y,w,h);} if (stroke){ ctx.strokeStyle=stroke; ctx.lineWidth=lw||1.5; ctx.strokeRect(x,y,w,h);} ctx.restore(); }
  function circ(ctx, x,y,r, fill, stroke, lw){ ctx.save(); ctx.beginPath(); ctx.arc(x,y,r,0,2*Math.PI); if (fill){ctx.fillStyle=fill; ctx.fill();} if (stroke){ctx.strokeStyle=stroke; ctx.lineWidth=lw||1.5; ctx.stroke();} ctx.restore(); }
  // mini plot in a sub-rectangle: returns X,Y fns and draws frame
  function panel(ctx, H, x, y, w, h, o){
    var X = function(v){ return x + (v-o.x0)/(o.x1-o.x0)*w; };
    var Y = function(v){ return y + h - (v-o.y0)/(o.y1-o.y0)*h; };
    rect(ctx, x, y, w, h, '#0b1018', H.colors.line);
    if (o.y0 < 0 && o.y1 > 0) line(ctx, x, Y(0), x+w, Y(0), H.colors.line2, 1);
    if (o.title) txt(ctx, o.title, x+6, y+14, o.tcol||H.colors.fg2, 12, 'left', true);
    if (o.xlabel) txt(ctx, o.xlabel, x+w-4, y+h+14, H.colors.muted, 11, 'right');
    return { X:X, Y:Y, plot:function(f, col, lw){ ctx.save(); ctx.strokeStyle=col; ctx.lineWidth=lw||2; ctx.beginPath(); for (var i=0;i<=240;i++){ var xv=o.x0+(o.x1-o.x0)*i/240, yv=H.clamp(f(xv), o.y0, o.y1); if(i) ctx.lineTo(X(xv),Y(yv)); else ctx.moveTo(X(xv),Y(yv)); } ctx.stroke(); ctx.restore(); },
      dot:function(xv,yv,col){ circ(ctx, X(xv), Y(H.clamp(yv,o.y0,o.y1)), 4.5, col); } };
  }
  // bar magnet horizontal, N on side 'nRight'
  function magnet(ctx, H, x, y, w, h, nRight){
    var r = '#d9534f', b = '#3b7dd8';
    rect(ctx, x, y, w/2, h, nRight? b : r); rect(ctx, x+w/2, y, w/2, h, nRight? r : b);
    txt(ctx, nRight?'S':'N', x+w/4, y+h/2+5, '#fff', 14, 'center', true); txt(ctx, nRight?'N':'S', x+3*w/4, y+h/2+5, '#fff', 14, 'center', true);
  }

  HSC.registerModule({
    subject:'physics', id:'p6', title:'Module 6: Electromagnetism', order:6, part:2,
    topics:[
    { id:'p6b-t1', title:'Electromagnetic Induction',
      iq:'Inquiry question: How are electric and magnetic fields related?',
      points:[
      /* ---------- 1. FLUX ---------- */
      { id:'p6b-t1-1', title:'Magnetic flux Φ = BA cos θ',
        syllabus:'describe how magnetic flux can change, with reference to the relationship Φ = B∥A = BAcosθ',
        intuition:'<p>Flux is &ldquo;how much field threads through a loop&rdquo;. Only the part of <b>B</b> that pokes straight through the loop (parallel to the area&rsquo;s normal) counts. Flux changes if you change the field strength, the loop&rsquo;s area, or the angle between them.</p>',
        visual:{ init:function(root,H){ _H=H;
          var cv = H.canvas(root, 720, 340), ctx = cv.ctx, c = H.controls(root);
          var sB = H.slider(c,{label:'<span class="v1">B</span> field',min:0.1,max:1,step:0.05,value:0.6,unit:'T',color:H.colors.c1,onInput:draw});
          var sA = H.slider(c,{label:'<span class="v2">A</span> area',min:0.01,max:0.05,step:0.005,value:0.03,unit:'m²',color:H.colors.c2,onInput:draw});
          var sT = H.slider(c,{label:'<span class="v3">θ</span> (normal to B)',min:0,max:360,step:1,value:30,unit:'°',color:H.colors.c3,onInput:draw});
          var spin = false; var tg = H.toggle(c,{label:'Rotate',options:[{value:false,label:'Off'},{value:true,label:'Spin'}],value:false,onChange:function(v){spin=v;}});
          var ro = H.readout(root);
          H.loop(root, function(t,dt){ if (spin){ sT.value = (sT.value + 60*dt) % 360; draw(); } });
          function draw(){
            var B=sB.value, A=sA.value, th=sT.value*D; cv.clear();
            var cx=180, cy=170;
            // field lines
            for (var i=0;i<7;i++){ var yy=40+i*42; H.ctxArrow(ctx, 20, yy, 340, yy, H.colors.c1, 1+B*1.6, 9); }
            txt(ctx,'B',330,30,H.colors.c1,15,'right',true);
            // loop edge-on view: a line segment with length ∝ sqrt(A), rotated; normal perpendicular
            var L = 60+ Math.sqrt(A)*500;
            var nx=Math.cos(th), ny=-Math.sin(th); // normal direction
            var px=-ny, py=nx; // plane direction
            ctx.save(); ctx.strokeStyle=H.colors.c2; ctx.lineWidth=7; ctx.lineCap='round'; ctx.beginPath(); ctx.moveTo(cx-px*L/2, cy-py*L/2); ctx.lineTo(cx+px*L/2, cy+py*L/2); ctx.stroke(); ctx.restore();
            H.ctxArrow(ctx, cx, cy, cx+nx*70, cy+ny*70, H.colors.c3, 2.5);
            txt(ctx,'normal', cx+nx*80, cy+ny*80, H.colors.c3, 12, 'center');
            // B∥ projection
            var Bp = B*Math.cos(th);
            txt(ctx,'loop seen edge-on (area A)', cx, 330, H.colors.c2, 12, 'center');
            // arc for theta
            ctx.save(); ctx.strokeStyle=H.colors.c3; ctx.lineWidth=1.5; ctx.beginPath(); ctx.arc(cx,cy,30, Math.min(0,-th), Math.max(0,-th), false); ctx.stroke(); ctx.restore();
            txt(ctx,'θ', cx+38, cy-8, H.colors.c3, 14, 'left', true);
            // graph
            var p = panel(ctx, H, 390, 20, 310, 280, {x0:0,x1:360,y0:-0.05,y1:0.05,title:'Φ vs θ  (Wb)',xlabel:'θ (°) 0 → 360'});
            p.plot(function(x){ return B*A*Math.cos(x*D); }, H.colors.c4, 2.2);
            p.dot(sT.value, B*A*Math.cos(th), H.colors.c4);
            txt(ctx,'max at θ = 0°, 180°; zero at 90°, 270°', 545, 296, H.colors.muted, 11, 'center');
            ro.innerHTML = '<b>B∥</b> = B cos θ = '+H.fmt(Bp)+' T    <b>Φ</b> = BA cos θ = '+H.fmt(B*A*Math.cos(th))+' Wb\nθ is measured from the loop&apos;s <b>normal</b>, not from its plane.';
          }
          draw();
        } },
        formula:'<div class="eq"><span class="e"><span class="v4">Φ</span> = <span class="v1">B</span><sub>∥</sub><span class="v2">A</span> = <span class="v1">B</span><span class="v2">A</span> cos <span class="v3">θ</span></span></div><ul class="vars"><li><b class="v4">Φ</b> magnetic flux (Wb = T m²)</li><li><b class="v1">B</b> magnetic field strength (T)</li><li><b class="v2">A</b> area of loop (m²)</li><li><b class="v3">θ</b> angle between B and the normal to the area</li></ul>',
        trap:'<b>Trap:</b> θ is between <b>B</b> and the <b>normal</b> to the loop. If a question says &ldquo;the plane of the coil makes 30° with the field&rdquo;, use θ = 60°. A loop whose plane is parallel to B has <b>zero</b> flux.',
        check:{ q:'A flat coil of 50 turns and area 0.020 m² sits in a uniform 0.40 T field with its plane perpendicular to the field. In 0.10 s it is rotated so its normal makes 60° with the field.<br>(a) Calculate the change in flux through the coil. (b) Calculate the average emf induced.', marks:4,
          steps:['Initially the normal is parallel to B, θ = 0°: Φ<sub>i</sub> = BA cos 0° = 0.40 × 0.020 = 8.0 × 10⁻³ Wb.','Finally θ = 60°: Φ<sub>f</sub> = 0.40 × 0.020 × cos 60° = 4.0 × 10⁻³ Wb.','ΔΦ = Φ<sub>f</sub> − Φ<sub>i</sub> = −4.0 × 10⁻³ Wb (a decrease of 4.0 × 10⁻³ Wb).','ε = −NΔΦ/Δt = −50 × (−4.0 × 10⁻³)/0.10 = <b>2.0 V</b> (average).'],
          criteria:[['Correct initial flux using θ = 0° between B and normal',1],['Correct final flux and change in flux',1],['Substitutes N, ΔΦ and Δt into Faraday&rsquo;s law',1],['Correct emf 2.0 V with unit',1]] }
      },
      /* ---------- 2. FARADAY / LENZ magnet + coil ---------- */
      { id:'p6b-t1-2', title:'Faraday &amp; Lenz: magnet and solenoid',
        syllabus:'analyse qualitatively and quantitatively, with reference to energy transfers, examples of Faraday’s Law and Lenz’s Law ε = −NΔΦ/Δt: emf and evidence for Lenz’s Law from relative movement of a magnet and solenoids',
        intuition:'<p>A changing flux through a coil pushes charges around it: the faster the change and the more turns, the bigger the emf. The induced current always makes its own magnetic field that <b>fights the change</b> &mdash; a magnet pushed in meets a like pole; pulled out, it is attracted back. You must do work against that, and that work becomes electrical energy.</p>',
        visual:{ init:function(root,H){ _H=H;
          var cv = H.canvas(root, 720, 360), ctx = cv.ctx, c = H.controls(root);
          var sN = H.slider(c,{label:'<span class="v6">N</span> turns',min:50,max:500,step:50,value:200,color:H.colors.c6,onInput:function(){}});
          var sF = H.slider(c,{label:'Speed of magnet',min:0,max:2,step:0.1,value:0.8,unit:'×',onInput:function(){}});
          var pole = 'N'; H.toggle(c,{label:'Leading pole',options:['N','S'],value:'N',onChange:function(v){pole=v;}});
          var ro = H.readout(root);
          var ph = 0, hist = [];
          function flux(x){ // x = magnet front distance from coil centre (px); bell curve
            return Math.exp(-x*x/(2*70*70)); }
          H.loop(root, function(t,dt){
            ph += dt*sF.value*1.6;
            var xf = 290 + 110*Math.sin(ph); // magnet front (px)
            var vel = 110*Math.cos(ph)*sF.value*1.6; // px/s, + = towards coil
            var sgn = pole==='N'?1:-1, g0 = Math.exp(-Math.pow(xf-400,2)/(2*80*80));
            var Phi = sgn*1e-2*g0;
            var dPhi = sgn*1e-2*g0*(-(xf-400)/(80*80))*vel;
            var emf = -sN.value*dPhi;
            hist.push(emf); if (hist.length>300) hist.shift();
            cv.clear();
            var cx = 430, cy = 120;
            // coil
            for (var i=0;i<10;i++){ var x = cx-70+i*15; ctx.save(); ctx.strokeStyle='#c98b3a'; ctx.lineWidth=3; ctx.beginPath(); ctx.ellipse(x, cy, 6, 50, 0, 0, 2*Math.PI); ctx.stroke(); ctx.restore(); }
            txt(ctx,'coil, N = '+sN.value, cx, cy+75, H.colors.c6, 12, 'center');
            // magnet (N leading means N faces the coil i.e. on the right end)
            var mx = xf - 130; // left edge
            magnet(ctx, H, mx, cy-16, 130, 32, pole==='N');
            H.ctxArrow(ctx, mx+65, cy-36, mx+65 + (vel>0?1:-1)*Math.min(60,Math.abs(vel)/3+5), cy-36, H.colors.fg, 2);
            txt(ctx, vel>0? 'moving in':'moving out', mx+65, cy-46, H.colors.fg2, 12, 'center');
            // induced pole at coil left face
            var opp = Math.abs(emf) > 0.02;
            if (opp){
              // induced face pole: approaching N -> N; leaving N -> S
              var approaching = vel>0; var lead = pole;
              var face = approaching ? lead : (lead==='N'?'S':'N');
              txt(ctx, 'induced '+face, cx-70, cy-60, H.colors.c4, 13, 'center', true);
              txt(ctx, approaching? '(repels: opposes approach)':'(attracts: opposes removal)', cx-70, cy+95, H.colors.c4, 11, 'center');
            }
            // galvanometer
            var gx=650, gy=110; circ(ctx, gx, gy, 42, '#0b1018', H.colors.line2, 2);
            var ang = H.clamp(emf/3, -1, 1)*1.1;
            line(ctx, gx, gy+20, gx+Math.sin(ang)*50, gy+20-Math.cos(ang)*50, H.colors.c5, 2.5);
            txt(ctx,'G', gx, gy+36, H.colors.muted, 12, 'center');
            line(ctx, cx+70, cy-40, gx-30, gy-30, '#c98b3a', 1.5); line(ctx, cx+70, cy+40, gx-30, gy+30, '#c98b3a', 1.5);
            // graphs
            var p1 = panel(ctx, H, 30, 220, 320, 120, {x0:0,x1:300,y0:-1.4e-2,y1:1.4e-2,title:'Φ through coil',tcol:H.colors.c4});
            var p2 = panel(ctx, H, 380, 220, 320, 120, {x0:0,x1:300,y0:-6,y1:6,title:'ε induced (V)',tcol:H.colors.c5});
            ctx.save(); ctx.strokeStyle=H.colors.c5; ctx.lineWidth=2; ctx.beginPath(); hist.forEach(function(v,k){ var X=p2.X(k), Y=p2.Y(H.clamp(v,-6,6)); if(k) ctx.lineTo(X,Y); else ctx.moveTo(X,Y); }); ctx.stroke(); ctx.restore();
            if (!draw.ph) draw.ph = []; draw.ph.push(Phi); if (draw.ph.length>300) draw.ph.shift();
            ctx.save(); ctx.strokeStyle=H.colors.c4; ctx.lineWidth=2; ctx.beginPath(); draw.ph.forEach(function(v,k){ var X=p1.X(k), Y=p1.Y(v); if(k) ctx.lineTo(X,Y); else ctx.moveTo(X,Y); }); ctx.stroke(); ctx.restore();
            ro.innerHTML = '<b>Φ</b> = '+H.fmt(Phi*1000)+' mWb   <b>ΔΦ/Δt</b> = '+H.fmt(dPhi)+' Wb/s   <b>ε</b> = −NΔΦ/Δt = '+H.fmt(emf)+' V\nε is largest where Φ changes fastest (steepest part of the Φ graph), not where Φ is largest.';
          });
          function draw(){}
        } },
        formula:'<div class="eq"><span class="e"><span class="v5">ε</span> = −<span class="v6">N</span><span class="frac"><span>Δ<span class="v4">Φ</span></span><span>Δt</span></span></span></div><ul class="vars"><li><b class="v5">ε</b> induced emf (V)</li><li><b class="v6">N</b> number of turns</li><li><b class="v4">ΔΦ</b> change in flux (Wb)</li><li><b>Δt</b> time taken (s)</li><li><b>−</b> sign = Lenz&rsquo;s law: induced current opposes the change in flux</li></ul>',
        trap:'<b>Trap:</b> Lenz&rsquo;s law opposes the <b>change</b> in flux, not the flux itself. When a magnet is pulled <i>out</i>, the induced field is in the <b>same</b> direction as the magnet&rsquo;s field (it tries to keep the flux). Always justify with energy: if it aided the motion, energy would be created.',
        check:{ q:'A 200-turn coil of area 3.0 × 10⁻⁴ m² is connected to a 6.0 Ω resistor. The north pole of a magnet is pushed towards the coil, increasing the field through it from 0 to 0.25 T in 0.050 s.<br>(a) Calculate the induced current. (b) Explain, with reference to energy, why the coil repels the magnet.', marks:4,
          steps:['ΔΦ = ΔB × A = 0.25 × 3.0 × 10⁻⁴ = 7.5 × 10⁻⁵ Wb.','|ε| = NΔΦ/Δt = 200 × 7.5 × 10⁻⁵ / 0.050 = 0.30 V.','I = ε/R = 0.30/6.0 = <b>0.050 A</b>.','By Lenz&rsquo;s law the induced current makes a north pole at the near face, repelling the magnet. Work must be done against this force; that mechanical energy is transformed into electrical energy (then heat in the resistor). If the coil attracted the magnet, energy would be produced from nothing, violating conservation of energy.'],
          criteria:[['Calculates change in flux',1],['Calculates emf and current with unit',1],['Identifies induced N pole / opposing force (Lenz&rsquo;s law)',1],['Links work done against the force to electrical energy produced (conservation of energy)',1]] }
      },
      /* ---------- 3. Straight conductors & plates ---------- */
      { id:'p6b-t1-3', title:'Moving conductors &amp; metal plates (eddy currents)',
        syllabus:'Faraday’s and Lenz’s Laws: emf and evidence for Lenz’s Law produced by relative movement between a magnet and straight conductors and metal plates',
        intuition:'<p>A rod sliding on rails sweeps out area, so the circuit&rsquo;s flux grows and an emf appears. In a solid metal plate entering a field, the same thing happens in little whirlpools of current &mdash; <b>eddy currents</b>. In both cases the induced current feels a force that drags against the motion.</p>',
        visual:{ init:function(root,H){ _H=H;
          var cv = H.canvas(root, 720, 340), ctx = cv.ctx, c = H.controls(root);
          var sB = H.slider(c,{label:'<span class="v1">B</span> (into page)',min:0.1,max:1,step:0.05,value:0.5,unit:'T',color:H.colors.c1,onInput:function(){}});
          var sV = H.slider(c,{label:'<span class="v3">v</span> rod speed',min:0,max:6,step:0.5,value:3,unit:'m/s',color:H.colors.c3,onInput:function(){}});
          var mode='rod'; H.toggle(c,{label:'Show',options:[{value:'rod',label:'Rod on rails'},{value:'plate',label:'Plate entering field'}],value:'rod',onChange:function(v){mode=v; x=0;}});
          var ro = H.readout(root); var x = 0, l = 0.5, R = 2;
          H.loop(root, function(t,dt){
            cv.clear(); var B=sB.value, v=sV.value;
            x += v*dt*40; if (x>380) x=0;
            // field region
            var fx = mode==='rod'?60:300, fw = mode==='rod'?600:380;
            rect(ctx, fx, 40, fw, 240, 'rgba(80,140,255,0.06)', null);
            for (var i=fx+20;i<fx+fw;i+=40) for (var j=60;j<280;j+=40){ txt(ctx,'×',i,j+5,H.colors.c1,14,'center'); }
            txt(ctx,'B into page', fx+fw-6, 34, H.colors.c1, 12, 'right', true);
            if (mode==='rod'){
              line(ctx, 60, 80, 680, 80, H.colors.fg2, 4); line(ctx, 60, 240, 680, 240, H.colors.fg2, 4);
              line(ctx, 60, 80, 60, 240, H.colors.fg2, 4); rect(ctx, 50, 140, 20, 40, '#0f141d', H.colors.c5, 2); txt(ctx,'R',40,165,H.colors.c5,13,'right',true);
              var rx = 120 + x;
              rect(ctx, 60, 80, rx-60, 160, 'rgba(255,170,80,0.12)', null);
              line(ctx, rx, 70, rx, 250, H.colors.c2, 7);
              H.ctxArrow(ctx, rx+8, 160, rx+8+20+v*12, 160, H.colors.c3, 3); txt(ctx,'v',rx+34+v*12,154,H.colors.c3,14,'left',true);
              if (v>0){ H.ctxArrow(ctx, rx-8, 160, rx-28-B*30, 160, H.colors.c4, 3); txt(ctx,'F (opposes v)',rx-30-B*30,150,H.colors.c4,12,'right');
                H.ctxArrow(ctx, rx-14, 210, rx-14, 110, H.colors.c5, 2); txt(ctx,'I',rx-22,120,H.colors.c5,13,'right',true); }
              txt(ctx,'swept area grows → Φ increases', 300, 300, H.colors.c2, 12, 'center');
              var emf = B*l*v, I = emf/R, F = l*I*B;
              ro.innerHTML = 'ΔΦ/Δt = B × (l v) = '+H.fmt(B)+' × '+l+' × '+H.fmt(v)+'  →  <b>ε</b> = '+H.fmt(emf)+' V\nI = ε/R = '+H.fmt(I)+' A (R = 2.0 Ω)   F = lIB = '+H.fmt(F)+' N opposing motion\nPower you must supply Fv = '+H.fmt(F*v)+' W = electrical power εI = '+H.fmt(emf*I)+' W';
            } else {
              var px = 60 + x; rect(ctx, px, 90, 200, 140, 'rgba(200,160,110,0.35)', '#c98b3a', 2);
              txt(ctx,'copper plate', px+100, 250, '#c98b3a', 12, 'center');
              var edge = px+200; // leading edge
              if (edge > fx && px < fx && v>0){
                var ex = fx; ctx.save(); ctx.strokeStyle=H.colors.c5; ctx.lineWidth=2; ctx.beginPath(); ctx.ellipse(ex, 160, 24, 48, 0, 0, 2*Math.PI); ctx.stroke(); ctx.restore();
                H.ctxArrow(ctx, ex+24, 170, ex+24, 150, H.colors.c5, 2); txt(ctx,'eddy current', ex, 100, H.colors.c5, 12, 'center');
                H.ctxArrow(ctx, ex, 160, ex-40-B*40, 160, H.colors.c4, 3); txt(ctx,'drag force', ex-44-B*40, 150, H.colors.c4, 12, 'right');
              }
              H.ctxArrow(ctx, px+100, 60, px+130+v*8, 60, H.colors.c3, 3);
              txt(ctx,'Eddy currents form only where flux through the plate is CHANGING (at the field boundary).', 360, 312, H.colors.muted, 12, 'center');
              ro.innerHTML = 'Plate entering/leaving the field: Φ through each part of the plate changes → circulating eddy currents.\nTheir field opposes the change (Lenz) → braking force ∝ B and v. Inside a uniform field, no change → no eddy currents.';
            }
          });
        } },
        formula:'<div class="eq"><span class="e"><span class="v5">ε</span> = −N<span class="frac"><span>ΔΦ</span><span>Δt</span></span></span><span class="e">ΔΦ = <span class="v1">B</span> × (<span class="v2">l</span><span class="v3">v</span>Δt)  ⇒  |<span class="v5">ε</span>| = <span class="v1">B</span><span class="v2">l</span><span class="v3">v</span></span><span class="e"><span class="v4">F</span> = <span class="v2">l</span>I<span class="v1">B</span></span></div><ul class="vars"><li><b class="v1">B</b> field (T)</li><li><b class="v2">l</b> rod length (m)</li><li><b class="v3">v</b> speed (m/s)</li><li><b class="v4">F</b> retarding force on rod (N)</li></ul>',
        trap:'<b>Trap:</b> &ldquo;Blv&rdquo; is not on the formula sheet &mdash; derive it from ε = −NΔΦ/Δt (area swept per second = lv). And eddy currents need a <b>change</b> in flux: a plate moving entirely inside a uniform field has no eddy currents.',
        check:{ q:'A 0.50 m metal rod slides at a constant 4.0 m/s along frictionless rails in a 0.30 T field perpendicular to the rails. The circuit resistance is 2.0 Ω.<br>(a) Calculate the induced emf. (b) Calculate the force needed to keep the rod moving at constant speed.', marks:4,
          steps:['In 1.0 s the rod sweeps area lvΔt = 0.50 × 4.0 × 1.0 = 2.0 m², so ΔΦ = BΔA = 0.30 × 2.0 = 0.60 Wb.','ε = ΔΦ/Δt = 0.60/1.0 = <b>0.60 V</b> (N = 1).','I = ε/R = 0.60/2.0 = 0.30 A.','F = lIB = 0.50 × 0.30 × 0.30 = <b>0.045 N</b>, applied in the direction of motion to balance the Lenz (retarding) force.'],
          criteria:[['Uses swept area to find change in flux',1],['Correct emf 0.60 V',1],['Correct current',1],['Correct force 0.045 N, recognising it balances the opposing magnetic force',1]] }
      },
      /* ---------- 4. Solenoid near solenoid ---------- */
      { id:'p6b-t1-4', title:'Mutual induction between two solenoids',
        syllabus:'the generation of an emf produced by the relative movement or changes in current in one solenoid in the vicinity of another solenoid',
        intuition:'<p>The primary solenoid is just an electromagnet. When its current changes (switch on/off, AC, or moving it), its flux through the secondary changes, so the secondary gets an emf. A <b>steady</b> current gives no emf, however large it is.</p>',
        visual:{ init:function(root,H){ _H=H;
          var cv = H.canvas(root, 720, 340), ctx = cv.ctx, c = H.controls(root);
          var src='switch'; var on=false, Ip=0, hist=[], hI=[], tsw=0;
          H.toggle(c,{label:'Primary supply',options:[{value:'switch',label:'DC + switch'},{value:'ac',label:'AC'},{value:'move',label:'DC, moving coil'}],value:'switch',onChange:function(v){src=v;}});
          var btn = H.button(c,'Close / open switch',function(){ on=!on; });
          var sCore = H.toggle(c,{label:'Core',options:[{value:1,label:'Air'},{value:4,label:'Iron'}],value:1});
          var ro = H.readout(root); var t0=0, gap=0, prevPhi=0;
          H.loop(root, function(t,dt){
            if (!dt) return; t0+=dt;
            var target, Ipn;
            if (src==='switch'){ target = on?2:0; Ipn = Ip + (target-Ip)*Math.min(1,dt*6); gap = 0; }
            else if (src==='ac'){ Ipn = 2*Math.sin(2*Math.PI*0.8*t0); gap=0; }
            else { Ipn = 2; gap = 40+35*Math.sin(2*Math.PI*0.4*t0); }
            var k = sCore.value; var coup = Math.exp(-gap/60);
            var Phi = 1e-4*Ipn*k*coup*(src==='move'?1:1);
            var emf = -300*(Phi-prevPhi)/dt; prevPhi=Phi; Ip=Ipn;
            hI.push(Ip); hist.push(emf); if (hist.length>320){hist.shift(); hI.shift();}
            cv.clear();
            // primary
            var px=120, sx=330+gap, cy=100;
            function sol(x, col, lab){ for (var i=0;i<9;i++){ ctx.save(); ctx.strokeStyle=col; ctx.lineWidth=3; ctx.beginPath(); ctx.ellipse(x+i*16, cy, 6, 42, 0, 0, 2*Math.PI); ctx.stroke(); ctx.restore(); } txt(ctx, lab, x+64, cy+64, col, 12, 'center', true); }
            if (k>1) rect(ctx, px-10, cy-12, sx+150-px, 24, 'rgba(150,150,150,0.35)', null);
            sol(px, H.colors.c1, 'primary'); sol(sx, H.colors.c2, 'secondary (300 turns)');
            // field lines strength
            var fl = Math.abs(Ip)/2; for (var j=-1;j<=1;j++){ ctx.save(); ctx.globalAlpha=0.25+0.6*fl; H.ctxArrow(ctx, px-20, cy+j*18, px+170+(Ip>=0?60:0), cy+j*18, Ip>=0?H.colors.c1:H.colors.c4, 1.5); ctx.restore(); }
            // galvo
            var gx=640, gy=90; circ(ctx, gx, gy, 38, '#0b1018', H.colors.line2, 2);
            var a = H.clamp(emf/4,-1,1)*1.1; line(ctx,gx,gy+18,gx+Math.sin(a)*44,gy+18-Math.cos(a)*44,H.colors.c5,2.5); txt(ctx,'G',gx,gy+32,H.colors.muted,12,'center');
            if (src==='switch') txt(ctx, on?'switch CLOSED':'switch OPEN', px+64, 30, on?H.colors.good:H.colors.muted, 13, 'center', true);
            var p1 = panel(ctx,H,30,190,320,130,{x0:0,x1:320,y0:-2.4,y1:2.4,title:'Primary current I_p (A)',tcol:H.colors.c1});
            var p2 = panel(ctx,H,380,190,320,130,{x0:0,x1:320,y0:-8,y1:8,title:'Secondary emf ε (V)',tcol:H.colors.c5});
            function tr(p, arr, col, lim){ ctx.save(); ctx.strokeStyle=col; ctx.lineWidth=2; ctx.beginPath(); arr.forEach(function(v,i){ var X=p.X(i),Y=p.Y(H.clamp(v,-lim,lim)); if(i) ctx.lineTo(X,Y); else ctx.moveTo(X,Y);}); ctx.stroke(); ctx.restore(); }
            tr(p1,hI,H.colors.c1,2.4); tr(p2,hist,H.colors.c5,8);
            ro.innerHTML = '<b>I<sub>p</sub></b> = '+H.fmt(Ip)+' A   <b>Φ in secondary</b> = '+H.fmt(Phi)+' Wb   <b>ε<sub>s</sub></b> = '+H.fmt(emf)+' V\nSpikes only while I<sub>p</sub> is changing: switching on and off give opposite-sign emfs.';
          });
        } },
        formula:'<div class="eq"><span class="e"><span class="v5">ε</span><sub>s</sub> = −<span class="v2">N</span><sub>s</sub><span class="frac"><span>Δ<span class="v4">Φ</span></span><span>Δt</span></span></span><span class="e">Φ through secondary ∝ <span class="v1">I</span><sub>p</sub></span></div><ul class="vars"><li><b class="v5">ε<sub>s</sub></b> emf in secondary (V)</li><li><b class="v2">N<sub>s</sub></b> secondary turns</li><li><b class="v1">I<sub>p</sub></b> primary current (A)</li><li><b class="v4">Φ</b> flux linking the secondary (Wb)</li></ul>',
        trap:'<b>Trap:</b> Students say &ldquo;a current in the primary induces a current in the secondary&rdquo;. Only a <b>changing</b> primary current (or relative motion) does. Constant DC in the primary → zero emf in the secondary, which is why transformers need AC.',
        check:{ q:'A switch in a primary solenoid circuit is closed. The current rises from 0 to 2.0 A in 0.040 s, during which the flux through a nearby 500-turn secondary rises from 0 to 6.0 × 10⁻⁵ Wb, then stays constant.<br>(a) Calculate the average emf in the secondary while the current rises. (b) Describe the secondary emf after the current becomes steady and when the switch is later opened.', marks:4,
          steps:['ε = −NΔΦ/Δt = −500 × (6.0 × 10⁻⁵ − 0)/0.040.','|ε| = <b>0.75 V</b> while the current rises.','Once I<sub>p</sub> is steady, ΔΦ/Δt = 0, so the secondary emf is zero.','When the switch opens, the flux decreases, so a brief emf of opposite polarity is induced (its current opposes the decrease, Lenz&rsquo;s law).'],
          criteria:[['Correct substitution into ε = −NΔΦ/Δt',1],['Correct emf 0.75 V',1],['States zero emf when current is steady',1],['States emf of opposite sign on opening, linked to decreasing flux',1]] }
      },
      /* ---------- 5. Ideal transformer ---------- */
      { id:'p6b-t1-5', title:'Ideal transformers',
        syllabus:'analyse quantitatively the operation of ideal transformers through the application of Vp/Vs = Np/Ns and VpIp = VsIs',
        intuition:'<p>AC in the primary makes a constantly changing flux that the iron core carries to the secondary. Every turn sees the same ΔΦ/Δt, so the voltage per turn is the same on both sides: more turns, more volts. An ideal transformer loses no energy, so if voltage goes up, current goes down.</p>',
        visual:{ init:function(root,H){ _H=H;
          var cv = H.canvas(root, 720, 330), ctx = cv.ctx, c = H.controls(root);
          var sV = H.slider(c,{label:'<span class="v1">V<sub>p</sub></span>',min:12,max:415,step:1,value:240,unit:'V',color:H.colors.c1,onInput:draw});
          var sNp = H.slider(c,{label:'<span class="v3">N<sub>p</sub></span>',min:50,max:1000,step:10,value:500,color:H.colors.c3,onInput:draw});
          var sNs = H.slider(c,{label:'<span class="v6">N<sub>s</sub></span>',min:10,max:2000,step:10,value:50,color:H.colors.c6,onInput:draw});
          var sR = H.slider(c,{label:'Load R',min:2,max:200,step:1,value:8,unit:'Ω',onInput:draw});
          var ro = H.readout(root); var ph=0;
          H.loop(root,function(t,dt){ ph+=dt*3; draw(); });
          function draw(){
            cv.clear(); var Vp=sV.value, Np=sNp.value, Ns=sNs.value, R=sR.value;
            var Vs = Vp*Ns/Np, Is = Vs/R, Ip = Vs*Is/Vp;
            // core
            ctx.save(); ctx.strokeStyle='#7a8496'; ctx.lineWidth=26; ctx.strokeRect(240,50,240,200); ctx.restore();
            // flux arrows circulating
            var f = Math.sin(ph); ctx.save(); ctx.globalAlpha=0.3+0.7*Math.abs(f);
            H.ctxArrow(ctx, 300, 50, 420, 50, H.colors.c4, 2); H.ctxArrow(ctx, 420, 250, 300, 250, H.colors.c4, 2); ctx.restore();
            txt(ctx,'changing Φ in core', 360, 38, H.colors.c4, 12, 'center');
            function windings(x, n, col){ var k=Math.max(3,Math.min(22,Math.round(n/40))); for (var i=0;i<k;i++){ var y=80+i*(140/k); line(ctx, x-22, y, x+22, y+140/k*0.6, col, 2.5);} }
            windings(240, Np, H.colors.c3); windings(480, Ns, H.colors.c6);
            txt(ctx,'N_p = '+Np, 240, 280, H.colors.c3, 13, 'center', true); txt(ctx,'N_s = '+Ns, 480, 280, H.colors.c6, 13, 'center', true);
            // circuits
            line(ctx, 218, 80, 90, 80, H.colors.fg2, 2); line(ctx, 218, 220, 90, 220, H.colors.fg2, 2); line(ctx,90,80,90,220,H.colors.fg2,2);
            circ(ctx, 90, 150, 22, '#0f141d', H.colors.c1, 2); txt(ctx,'~',90,156,H.colors.c1,18,'center',true);
            txt(ctx,'V_p = '+H.fmt(Vp)+' V', 90, 260, H.colors.c1, 13, 'center', true); txt(ctx,'I_p = '+H.fmt(Ip)+' A',90,40,H.colors.c2,13,'center',true);
            line(ctx, 502, 80, 630, 80, H.colors.fg2, 2); line(ctx, 502, 220, 630, 220, H.colors.fg2, 2); line(ctx,630,80,630,120,H.colors.fg2,2); line(ctx,630,180,630,220,H.colors.fg2,2);
            rect(ctx, 618, 120, 24, 60, '#0f141d', H.colors.c5, 2); txt(ctx,'R',655,155,H.colors.c5,13,'left',true);
            txt(ctx,'V_s = '+H.fmt(Vs)+' V', 630, 260, H.colors.c5, 13, 'center', true); txt(ctx,'I_s = '+H.fmt(Is)+' A',630,40,H.colors.c2,13,'center',true);
            txt(ctx, Ns>Np?'STEP-UP':(Ns<Np?'STEP-DOWN':'1 : 1'), 360, 160, H.colors.fg, 16, 'center', true);
            ro.innerHTML = '<b>V<sub>p</sub>/V<sub>s</sub></b> = '+H.fmt(Vp/Vs)+'  = <b>N<sub>p</sub>/N<sub>s</sub></b> = '+H.fmt(Np/Ns)+'\n<b>P<sub>in</sub></b> = V<sub>p</sub>I<sub>p</sub> = '+H.fmt(Vp*Ip)+' W  =  <b>P<sub>out</sub></b> = V<sub>s</sub>I<sub>s</sub> = '+H.fmt(Vs*Is)+' W  (ideal)\nThe LOAD sets I<sub>s</sub>; I<sub>p</sub> follows. Lower R → more current drawn from the mains.';
          }
          draw();
        } },
        formula:'<div class="eq"><span class="e"><span class="frac"><span><span class="v1">V</span><sub>p</sub></span><span><span class="v5">V</span><sub>s</sub></span></span> = <span class="frac"><span><span class="v3">N</span><sub>p</sub></span><span><span class="v6">N</span><sub>s</sub></span></span></span><span class="e"><span class="v1">V</span><sub>p</sub><span class="v2">I</span><sub>p</sub> = <span class="v5">V</span><sub>s</sub><span class="v2">I</span><sub>s</sub></span></div><ul class="vars"><li><b class="v1">V<sub>p</sub></b> primary voltage (V)</li><li><b class="v5">V<sub>s</sub></b> secondary voltage (V)</li><li><b class="v3">N<sub>p</sub></b>, <b class="v6">N<sub>s</sub></b> turns</li><li><b class="v2">I</b> currents (A) &mdash; inverse to voltage</li></ul>',
        trap:'<b>Trap:</b> A step-up transformer does <b>not</b> create energy: it steps current <b>down</b> by the same factor. And transformers do not work on steady DC &mdash; no changing flux, no secondary emf.',
        check:{ q:'An ideal transformer steps 240 V mains down to 12 V for a lamp. The primary has 1200 turns. The lamp draws 3.0 A.<br>Calculate (a) the number of secondary turns and (b) the primary current.', marks:3,
          steps:['N<sub>s</sub> = N<sub>p</sub> × V<sub>s</sub>/V<sub>p</sub> = 1200 × 12/240 = <b>60 turns</b>.','Ideal: V<sub>p</sub>I<sub>p</sub> = V<sub>s</sub>I<sub>s</sub> → I<sub>p</sub> = (12 × 3.0)/240.','I<sub>p</sub> = <b>0.15 A</b> (power 36 W on both sides).'],
          criteria:[['Correct secondary turns 60',1],['Applies V<sub>p</sub>I<sub>p</sub> = V<sub>s</sub>I<sub>s</sub>',1],['Correct primary current 0.15 A',1]] }
      },
      /* ---------- 6. Limitations ---------- */
      { id:'p6b-t1-6', title:'Limitations of the ideal transformer',
        syllabus:'evaluate qualitatively the limitations of the ideal transformer model and the strategies used to improve transformer efficiency: incomplete flux linkage; resistive heat production and eddy currents',
        intuition:'<p>Real transformers leak a little flux (not every field line passes through both coils), their copper windings have resistance and get hot, and the changing flux induces eddy currents in the iron core that waste energy as heat. Engineers fight each loss with a specific design fix.</p>',
        visual:{ init:function(root,H){ _H=H;
          var cv = H.canvas(root, 720, 320), ctx = cv.ctx, c = H.controls(root);
          var lam = H.toggle(c,{label:'Core',options:[{value:0,label:'Solid iron'},{value:1,label:'Laminated'}],value:0,onChange:draw});
          var wind = H.toggle(c,{label:'Windings',options:[{value:0,label:'Separate limbs'},{value:1,label:'Wound together'}],value:0,onChange:draw});
          var wire = H.toggle(c,{label:'Wire',options:[{value:0,label:'Thin copper'},{value:1,label:'Thick copper'}],value:0,onChange:draw});
          var ro = H.readout(root); var ph=0;
          H.loop(root,function(t,dt){ ph+=dt*2; draw(); });
          function draw(){
            cv.clear();
            var leak = wind.value? 0.02 : 0.08, cu = wire.value? 0.02 : 0.07, eddy = lam.value? 0.01 : 0.12;
            var eff = (1-leak)*(1-cu)*(1-eddy);
            // core
            ctx.save(); ctx.strokeStyle='#7a8496'; ctx.lineWidth=30; ctx.strokeRect(60,50,260,200); ctx.restore();
            if (lam.value){ for (var i=0;i<6;i++){ line(ctx, 45+i*6, 35, 45+i*6, 265, '#0f141d', 1); } }
            // eddy loops
            var a = 0.3+0.7*Math.abs(Math.sin(ph));
            ctx.save(); ctx.globalAlpha=a; ctx.strokeStyle=H.colors.c4; ctx.lineWidth=2;
            if (!lam.value){ ctx.beginPath(); ctx.ellipse(60,150,11,70,0,0,2*Math.PI); ctx.stroke(); }
            else { for (var k=0;k<5;k++){ ctx.beginPath(); ctx.ellipse(48+k*6,150,1.6,70,0,0,2*Math.PI); ctx.stroke(); } }
            ctx.restore(); txt(ctx,'eddy currents', 60, 285, H.colors.c4, 12, 'center');
            // windings
            var px = 60, sx = wind.value? 60 : 320;
            for (var j=0;j<8;j++){ line(ctx, px-18, 90+j*10, px+18, 95+j*10, H.colors.c3, wire.value?4:2); }
            for (var j2=0;j2<8;j2++){ line(ctx, sx-24, (wind.value?175:90)+j2*8, sx+24, (wind.value?179:95)+j2*8, H.colors.c6, wire.value?4:2); }
            // leakage flux lines
            ctx.save(); ctx.strokeStyle=H.colors.c1; ctx.setLineDash([4,4]); ctx.lineWidth=1.5;
            var nl = wind.value?1:3; for (var m=0;m<nl;m++){ ctx.beginPath(); ctx.ellipse(px, 150, 40+m*14, 85+m*10, 0, 0, 2*Math.PI); ctx.stroke(); }
            ctx.restore(); txt(ctx,'leakage flux',px+70,40,H.colors.c1,12,'left');
            // bars
            var bx=400, bw=280;
            function bar(y, lab, frac, col){ txt(ctx, lab, bx, y-6, H.colors.fg2, 12); rect(ctx,bx,y,bw,16,'#0b1018',H.colors.line); rect(ctx,bx,y,bw*frac/0.15,16,col); txt(ctx,(frac*100).toFixed(0)+' %',bx+bw+6,y+13,col,12); }
            bar(70,'Incomplete flux linkage',leak,H.colors.c1); bar(120,'Resistive (I²R) heating of windings',cu,H.colors.c2); bar(170,'Eddy-current heating of core',eddy,H.colors.c4);
            txt(ctx,'Efficiency = '+(eff*100).toFixed(0)+' %', bx, 240, eff>0.9?H.colors.good:H.colors.warn, 22, 'left', true);
            ro.innerHTML = 'P<sub>out</sub> = '+(eff*100).toFixed(0)+' % of P<sub>in</sub>  so  V<sub>s</sub>I<sub>s</sub> &lt; V<sub>p</sub>I<sub>p</sub>\nFixes: laminated core (insulated thin sheets cut eddy-current paths), windings wound on top of each other / shared soft-iron core (better flux linkage), thick low-resistivity copper (less I²R), oil/fan cooling.';
          }
          draw();
        } },
        formula:'<div class="eq"><span class="e">efficiency = <span class="frac"><span><span class="v6">V</span><sub>s</sub><span class="v6">I</span><sub>s</sub></span><span><span class="v3">V</span><sub>p</sub><span class="v3">I</span><sub>p</sub></span></span> × 100% &lt; 100%</span><span class="e"><span class="v2">P</span><sub>loss</sub> = I²R</span></div><ul class="vars"><li><b class="v1">Flux leakage</b> → share one soft-iron core; wind coils on top of each other</li><li><b class="v2">Resistive heating</b> → thick, low-resistance copper wire</li><li><b class="v4">Eddy currents</b> → laminated core of thin insulated sheets</li><li><b>Hysteresis</b> → soft iron (easily magnetised)</li></ul>',
        trap:'<b>Trap:</b> Laminations do not &ldquo;stop&rdquo; eddy currents or increase flux &mdash; they <b>reduce</b> eddy currents by breaking the conducting loop into thin insulated layers (higher resistance paths), while still guiding the flux. Name the loss AND the matching strategy.',
        check:{ q:'A real transformer has V<sub>p</sub> = 240 V, I<sub>p</sub> = 0.50 A, V<sub>s</sub> = 12.0 V and I<sub>s</sub> = 9.0 A.<br>(a) Calculate its efficiency. (b) Identify TWO causes of the energy loss and a design strategy for each.', marks:4,
          steps:['P<sub>in</sub> = V<sub>p</sub>I<sub>p</sub> = 240 × 0.50 = 120 W; P<sub>out</sub> = 12.0 × 9.0 = 108 W.','Efficiency = 108/120 × 100 = <b>90 %</b>; 12 W is lost as heat.','Eddy currents induced in the core heat it → use a laminated core of thin insulated sheets, which increases resistance to eddy currents.','Resistive heating in windings → use thick, low-resistivity copper wire (or incomplete flux linkage → wind both coils on a common soft-iron core).'],
          criteria:[['Calculates input and output power',1],['Correct efficiency 90 %',1],['First loss with matching strategy',1],['Second loss with matching strategy',1]] }
      },
      /* ---------- 7. Transmission ---------- */
      { id:'p6b-t1-7', title:'Step-up/step-down: power transmission',
        syllabus:'analyse applications of step-up and step-down transformers, including the distribution of energy using high-voltage transmission lines',
        intuition:'<p>Line losses are I²R, so the trick is to send power with a tiny current. Stepping the voltage up by 100× cuts the current by 100× and the heat loss by 10 000×. Step-down transformers near homes bring it back to a safe 230&ndash;240 V.</p>',
        visual:{ init:function(root,H){ _H=H;
          var cv = H.canvas(root, 720, 330), ctx = cv.ctx, c = H.controls(root);
          var sP = H.slider(c,{label:'<span class="v5">P</span> sent',min:1,max:50,step:1,value:20,unit:'MW',color:H.colors.c5,onInput:draw});
          var sV = H.slider(c,{label:'<span class="v1">V</span> line',min:11,max:500,step:1,value:22,unit:'kV',color:H.colors.c1,onInput:draw});
          var sR = H.slider(c,{label:'<span class="v3">R</span> line',min:1,max:10,step:0.5,value:5,unit:'Ω',color:H.colors.c3,onInput:draw});
          var ro = H.readout(root); var ph = 0;
          H.loop(root,function(t,dt){ ph+=dt; draw(); });
          function draw(){
            cv.clear(); var P=sP.value*1e6, V=sV.value*1e3, R=sR.value; var I=P/V, loss=Math.min(P, I*I*R), frac=loss/P;
            // power station
            rect(ctx, 20, 100, 70, 80, '#1b2433', H.colors.line2); txt(ctx,'Power',55,135,H.colors.fg2,12,'center'); txt(ctx,'station',55,150,H.colors.fg2,12,'center'); txt(ctx,'~23 kV',55,198,H.colors.muted,11,'center');
            function xf(x, lab){ circ(ctx,x-8,140,14,null,H.colors.c6,2); circ(ctx,x+8,140,14,null,H.colors.c6,2); txt(ctx,lab,x,185,H.colors.c6,11,'center'); }
            xf(130,'step-up'); xf(590,'step-down');
            // towers & line
            for (var tx=200; tx<=520; tx+=80){ line(ctx,tx,170,tx,95,H.colors.muted,2); line(ctx,tx-14,100,tx+14,100,H.colors.muted,2); }
            var heat = Math.min(1, frac*3);
            ctx.save(); ctx.strokeStyle = 'rgb('+Math.round(120+135*heat)+','+Math.round(160-100*heat)+','+Math.round(255-200*heat)+')'; ctx.lineWidth = 2+Math.min(8, I/150); ctx.beginPath(); ctx.moveTo(144,140); ctx.lineTo(200,100); for (var x=200;x<=520;x+=4){ var u=((x-200)%80)/80; ctx.lineTo(x, 100+24*u*(1-u)*4); } ctx.lineTo(576,140); ctx.stroke(); ctx.restore();
            // moving charges, speed ∝ I
            for (var k=0;k<12;k++){ var xx = 150 + ((k*36 + ph*Math.min(200,I/5)) % 420); var uu=(((xx-200)%80)+80)%80/80; circ(ctx, xx, (xx<200||xx>520)?120:100+96*uu*(1-uu), 3, H.colors.c2); }
            txt(ctx,'I = '+H.fmt(I)+' A', 360, 75, H.colors.c2, 14, 'center', true);
            // house
            ctx.save(); ctx.fillStyle='#1b2433'; ctx.strokeStyle=H.colors.line2; ctx.beginPath(); ctx.moveTo(640,180); ctx.lineTo(640,130); ctx.lineTo(670,105); ctx.lineTo(700,130); ctx.lineTo(700,180); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore();
            txt(ctx,'240 V',670,198,H.colors.muted,11,'center');
            // loss bar
            rect(ctx, 60, 240, 600, 26, '#0b1018', H.colors.line); rect(ctx, 60, 240, 600*(1-frac), 26, H.colors.good); rect(ctx, 60+600*(1-frac), 240, 600*frac, 26, H.colors.bad);
            txt(ctx,'delivered '+((1-frac)*100).toFixed(frac<0.001?3:1)+' %', 66, 258, '#0b1018', 12, 'left', true);
            txt(ctx,'lost as heat: '+H.fmt(loss)+' W ('+(frac*100).toFixed(frac<0.01?3:1)+' %)', 660, 290, H.colors.bad, 13, 'right', true);
            ro.innerHTML = '<b>I</b> = P/V = '+H.fmt(P)+' / '+H.fmt(V)+' = '+H.fmt(I)+' A\n<b>P<sub>loss</sub></b> = I²R = '+H.fmt(I)+'² × '+R+' = '+H.fmt(loss)+' W\nDoubling V halves I and quarters the loss.';
          }
          draw();
        } },
        formula:'<div class="eq"><span class="e"><span class="v2">I</span> = <span class="frac"><span><span class="v5">P</span></span><span><span class="v1">V</span></span></span></span><span class="e">P<sub>loss</sub> = <span class="v2">I</span>²<span class="v3">R</span></span><span class="e"><span class="frac"><span>V<sub>p</sub></span><span>V<sub>s</sub></span></span> = <span class="frac"><span>N<sub>p</sub></span><span>N<sub>s</sub></span></span></span></div><ul class="vars"><li><b class="v5">P</b> power transmitted (W)</li><li><b class="v1">V</b> transmission voltage (V)</li><li><b class="v2">I</b> line current (A)</li><li><b class="v3">R</b> resistance of the line (Ω)</li></ul>',
        trap:'<b>Trap:</b> Do not use P = V²/R with the <b>transmission voltage</b> to find line loss &mdash; that V is across the whole load, not the voltage drop along the line. Use I = P/V then P<sub>loss</sub> = I²R.',
        check:{ q:'A power station sends 20 MW through lines of total resistance 5.0 Ω. Compare the power lost when transmitting at 22 kV and at 330 kV, and explain why step-up and step-down transformers are used in the network.', marks:4,
          steps:['At 22 kV: I = 20 × 10⁶ / 22 × 10³ = 909 A; P<sub>loss</sub> = 909² × 5.0 = <b>4.1 × 10⁶ W</b> (≈ 21 % of the power).','At 330 kV: I = 20 × 10⁶ / 330 × 10³ = 60.6 A; P<sub>loss</sub> = 60.6² × 5.0 = <b>1.8 × 10⁴ W</b> (≈ 0.09 %).','Stepping up by 15× reduces current 15× and losses by 15² = 225×.','Step-up transformers at the station raise V (lower I, less I²R loss); step-down transformers at substations lower V to safe levels for homes (240 V).'],
          criteria:[['Correct current and loss at 22 kV',1],['Correct current and loss at 330 kV',1],['Explains loss ∝ I² so high V reduces loss',1],['Identifies roles of step-up and step-down transformers',1]] }
      }
      ]
    },
    { id:'p6b-t2', title:'Applications of the Motor Effect',
      iq:'Inquiry question: How has knowledge about the Motor Effect been applied to technological advances?',
      points:[
      /* ---------- 8. DC motor ---------- */
      { id:'p6b-t2-1', title:'DC motor: components and torque',
        syllabus:'investigate the operation of a simple DC motor to analyse the functions of its components and production of a torque τ = nIA⊥B = nIABsinθ',
        intuition:'<p>The two sides of the coil carry current in opposite directions, so the motor effect pushes one side up and the other down: a turning couple. The torque is biggest when the coil plane is parallel to the field. The split-ring commutator reverses the current every half turn so the torque keeps the same direction.</p>',
        visual:{ init:function(root,H){ _H=H;
          var cv = H.canvas(root, 720, 340), ctx = cv.ctx, c = H.controls(root);
          var sI = H.slider(c,{label:'<span class="v2">I</span>',min:0,max:5,step:0.1,value:2,unit:'A',color:H.colors.c2,onInput:function(){}});
          var sB = H.slider(c,{label:'<span class="v1">B</span>',min:0.1,max:1,step:0.05,value:0.3,unit:'T',color:H.colors.c1,onInput:function(){}});
          var comm = 1; H.toggle(c,{label:'Contacts',options:[{value:1,label:'Split-ring commutator'},{value:0,label:'Slip rings (no commutator)'}],value:1,onChange:function(v){comm=v;}});
          var run = true; H.toggle(c,{label:'Motion',options:[{value:true,label:'Run'},{value:false,label:'Pause'}],value:true,onChange:function(v){run=v;}});
          var ro = H.readout(root); var phi = 0.3, w = 0; var n=100, A=2e-3;
          H.loop(root,function(t,dt){
            var I=sI.value, B=sB.value;
            // phi = angle of coil normal from B
            var s = Math.sin(phi); var dir = comm ? (s>=0?1:-1) : 1;
            var tau = n*I*A*B*s*dir; // sign: positive turns increasing phi? define τ = -nIAB sin φ * dir restore
            var torque = n*I*A*B*Math.abs(s)*(comm?1:Math.sign(s)||1);
            if (run){ var acc = (comm? n*I*A*B*Math.abs(s) : n*I*A*B*s)*40 - w*0.9; w += acc*dt; phi += w*dt; }
            phi = (phi%(2*Math.PI)+2*Math.PI)%(2*Math.PI);
            cv.clear();
            var cx=180, cy=165, R=95;
            // magnets
            rect(ctx, 20, 80, 40, 170, '#d9534f'); txt(ctx,'N',40,170,'#fff',18,'center',true);
            rect(ctx, 300, 80, 40, 170, '#3b7dd8'); txt(ctx,'S',320,170,'#fff',18,'center',true);
            for (var j=0;j<5;j++) H.ctxArrow(ctx, 64, 100+j*32, 296, 100+j*32, 'rgba(120,170,255,0.35)', 1, 7);
            // coil end view: two sides at angle; coil plane perpendicular to normal; normal angle phi from B (x-axis)
            var plx = -Math.sin(phi), ply = -Math.cos(phi); // plane direction (screen)
            var ax = cx + plx*R*0.8, ay = cy + ply*R*0.8, bx = cx - plx*R*0.8, by = cy - ply*R*0.8;
            line(ctx, ax, ay, bx, by, '#c98b3a', 4);
            H.ctxArrow(ctx, cx, cy, cx+Math.cos(phi)*50, cy-Math.sin(phi)*50, H.colors.c3, 2);
            txt(ctx,'normal', cx+Math.cos(phi)*62, cy-Math.sin(phi)*62, H.colors.c3, 11, 'center');
            // current direction in side a: out/in depends on commutator state
            var curA = comm ? (Math.sin(phi)>=0? 1 : -1) : 1; // 1 = out of page at side a
            function side(x,y,out){ circ(ctx,x,y,11,'#0f141d',H.colors.c2,2); if(out) circ(ctx,x,y,3,H.colors.c2); else { line(ctx,x-5,y-5,x+5,y+5,H.colors.c2,2); line(ctx,x-5,y+5,x+5,y-5,H.colors.c2,2);} }
            side(ax,ay,curA>0); side(bx,by,curA<0);
            // forces vertical: F = I l x B, B to +x. out of page (z) × x = +y (up on screen)
            var fmag = 14+sI.value*sB.value*25;
            H.ctxArrow(ctx, ax, ay, ax, ay - curA*fmag, H.colors.c4, 3); H.ctxArrow(ctx, bx, by, bx, by + curA*fmag, H.colors.c4, 3);
            txt(ctx,'F', ax+12, ay - curA*fmag, H.colors.c4, 13, 'left', true);
            // commutator sketch
            ctx.save(); ctx.strokeStyle=H.colors.c6; ctx.lineWidth=5; ctx.beginPath(); ctx.arc(cx, 300, 16, -phi+0.25, -phi+Math.PI-0.25); ctx.stroke(); if (comm){ ctx.beginPath(); ctx.arc(cx,300,16,-phi+Math.PI+0.25,-phi+2*Math.PI-0.25); ctx.stroke(); } else { ctx.beginPath(); ctx.arc(cx,300,16,0,2*Math.PI); ctx.stroke(); } ctx.restore();
            rect(ctx, cx-34, 293, 10, 14, H.colors.muted); rect(ctx, cx+24, 293, 10, 14, H.colors.muted);
            txt(ctx, comm?'split ring + brushes':'slip rings + brushes', cx, 335, H.colors.c6, 11, 'center');
            // torque graph
            var ym = Math.max(0.15, n*I*A*B*1.25); var p = panel(ctx,H,390,20,310,260,{x0:0,x1:360,y0:-ym,y1:ym,title:'τ vs θ (N m)',xlabel:'θ between normal and B (°)'});
            p.plot(function(x){ var s2=Math.sin(x*D); return comm? n*I*A*B*Math.abs(s2) : n*I*A*B*s2; }, H.colors.c5, 2.2);
            var tnow = comm? n*I*A*B*Math.abs(s) : n*I*A*B*s;
            p.dot(phi/D, tnow, H.colors.c5);
            ro.innerHTML = 'n = 100, A = 2.0×10⁻³ m²   <b>θ</b> = '+(phi/D).toFixed(0)+'°   <b>τ</b> = nIAB sin θ = '+H.fmt(tnow)+' N m\n'+(comm? 'Commutator reverses I each half-turn (at θ = 0°, 180°) → torque always same sense → continuous rotation. Momentum carries coil past τ = 0.' : 'Without a commutator the torque reverses every half-turn → coil just oscillates about θ = 0°.');
          });
        } },
        formula:'<div class="eq"><span class="e"><span class="v5">τ</span> = n<span class="v2">I</span>A<sub>⊥</sub><span class="v1">B</span> = n<span class="v2">I</span>A<span class="v1">B</span> sin <span class="v3">θ</span></span><span class="e">F = l<span class="v2">I</span><sub>⊥</sub><span class="v1">B</span></span></div><ul class="vars"><li><b class="v5">τ</b> torque (N m)</li><li><b>n</b> number of turns</li><li><b class="v2">I</b> current (A)</li><li><b>A</b> coil area (m²)</li><li><b class="v1">B</b> field (T)</li><li><b class="v3">θ</b> angle between B and the coil&rsquo;s normal</li></ul><p style="font-size:13px;color:var(--fg2);margin:6px 0 0">Components: <b>stator magnets</b> (field), <b>armature coil</b> (n turns, often on iron core), <b>split-ring commutator</b> (reverses current every half-turn), <b>brushes</b> (sliding contact), <b>axle</b>.</p>',
        trap:'<b>Trap:</b> Torque is <b>maximum</b> when the coil <b>plane is parallel</b> to B (θ = 90° to the normal) and zero when the plane is perpendicular &mdash; the opposite of flux. Forces on the sides never change magnitude in a radial field; it is the lever arm that changes in a uniform field.',
        check:{ q:'A DC motor has a rectangular 100-turn coil 5.0 cm × 4.0 cm carrying 2.0 A in a uniform 0.30 T field.<br>(a) Calculate the maximum torque. (b) Calculate the torque when the plane of the coil makes 30° with the field. (c) State the function of the split-ring commutator.', marks:4,
          steps:['A = 0.050 × 0.040 = 2.0 × 10⁻³ m².','τ<sub>max</sub> = nIAB = 100 × 2.0 × 2.0 × 10⁻³ × 0.30 = <b>0.12 N m</b>.','Plane at 30° to B → normal at 60° to B: τ = 0.12 × sin 60° = <b>0.10 N m</b>.','The split ring reverses the current in the coil every half-turn, so the torque keeps acting in the same direction and rotation is continuous.'],
          criteria:[['Correct area and maximum torque',1],['Uses θ = 60° (angle to normal)',1],['Correct torque 0.10 N m',1],['Correct function of commutator',1]] }
      },
      /* ---------- 9. Back emf ---------- */
      { id:'p6b-t2-2', title:'DC motor: effects of back emf',
        syllabus:'investigate the operation of a simple DC motor to analyse the effects of back emf',
        intuition:'<p>A spinning motor coil is also a generator: it cuts flux and produces an emf that opposes the supply (Lenz). At start-up there is no back emf, so the current is huge; as the motor speeds up the back emf grows and the current falls. Load the motor and it slows, back emf drops and it draws more current.</p>',
        visual:{ init:function(root,H){ _H=H;
          var cv = H.canvas(root, 720, 330), ctx = cv.ctx, c = H.controls(root);
          var sV = H.slider(c,{label:'Supply <span class="v1">V</span>',min:2,max:24,step:1,value:12,unit:'V',color:H.colors.c1,onInput:function(){}});
          var sL = H.slider(c,{label:'Load torque',min:0,max:1,step:0.05,value:0.2,onInput:function(){}});
          H.button(c,'Restart from rest',function(){ w=0; hw=[]; hi=[]; });
          var ro = H.readout(root); var w=0, hw=[], hi=[], R=2, k=0.1, acc=0, ang=0;
          H.loop(root,function(t,dt){
            if (!dt) return;
            var V=sV.value, eb=k*w, I=(V-eb)/R, tau=k*I - sL.value*0.3 - 0.002*w;
            w = Math.max(0, w + tau*dt*60); ang += w*dt*0.15;
            acc += dt; if (acc>0.03){ acc=0; hw.push(eb); hi.push(I); if (hw.length>300){hw.shift();hi.shift();} }
            cv.clear();
            // motor icon
            circ(ctx, 100, 120, 60, '#1b2433', H.colors.line2, 2);
            line(ctx, 100-Math.cos(ang)*50, 120-Math.sin(ang)*50, 100+Math.cos(ang)*50, 120+Math.sin(ang)*50, '#c98b3a', 5);
            txt(ctx,'ω', 100, 205, H.colors.c3, 14, 'center', true);
            // circuit eq bars
            var bx=200; txt(ctx,'Supply V',bx,40,H.colors.c1,12); rect(ctx,bx,48,V*10,16,H.colors.c1);
            txt(ctx,'Back emf ε (opposes)',bx,86,H.colors.c4,12); rect(ctx,bx,94,eb*10,16,H.colors.c4);
            txt(ctx,'Net V − ε = IR',bx,132,H.colors.c2,12); rect(ctx,bx,140,Math.max(0,(V-eb))*10,16,H.colors.c2);
            var p = panel(ctx,H,30,215,660,100,{x0:0,x1:300,y0:0,y1:12,title:'',xlabel:'time →'});
            function tr(arr,col,sc){ ctx.save(); ctx.strokeStyle=col; ctx.lineWidth=2; ctx.beginPath(); arr.forEach(function(v,i){ var X=p.X(i),Y=p.Y(H.clamp(v*sc,0,12)); if(i) ctx.lineTo(X,Y); else ctx.moveTo(X,Y);}); ctx.stroke(); ctx.restore(); }
            tr(hi,H.colors.c2,1); tr(hw,H.colors.c4,0.5);
            txt(ctx,'— current I (A)',40,232,H.colors.c2,12,'left',true); txt(ctx,'— back emf ε (×0.5 V)',160,232,H.colors.c4,12,'left',true);
            ro.innerHTML = '<b>I</b> = (V − ε)/R = ('+H.fmt(V)+' − '+H.fmt(eb)+')/'+R+' = '+H.fmt(I)+' A    (start-up current V/R = '+H.fmt(V/R)+' A)\nHeavier load → slower → smaller ε → larger I. Jammed motor: ε = 0, I = V/R → overheating.';
          });
        } },
        formula:'<div class="eq"><span class="e"><span class="v2">I</span> = <span class="frac"><span><span class="v1">V</span><sub>supply</sub> − <span class="v4">ε</span><sub>back</sub></span><span>R</span></span></span><span class="e"><span class="v4">ε</span> = −N<span class="frac"><span>ΔΦ</span><span>Δt</span></span>  (∝ rotation speed)</span></div><ul class="vars"><li><b class="v1">V</b> supply voltage (V)</li><li><b class="v4">ε<sub>back</sub></b> back emf from coil cutting flux (V)</li><li><b class="v2">I</b> armature current (A)</li><li><b>R</b> coil resistance (Ω)</li></ul>',
        trap:'<b>Trap:</b> Back emf is not a separate battery or a &ldquo;resistance&rdquo;; it is Faraday&rsquo;s law acting on the rotating coil, and it <b>reduces</b> net voltage, so current is largest at start-up (hence starting resistors) and when stalled.',
        check:{ q:'A 12 V DC motor has a coil resistance of 2.0 Ω. At full speed it draws 1.5 A.<br>(a) Calculate the current at the instant it is switched on. (b) Calculate the back emf at full speed. (c) Explain why the motor may burn out if it jams.', marks:4,
          steps:['At start, ω = 0 so back emf = 0: I = V/R = 12/2.0 = <b>6.0 A</b>.','At full speed V − ε = IR → ε = 12 − 1.5 × 2.0 = <b>9.0 V</b>.','If jammed, the coil stops cutting flux, so back emf falls to zero.','Current rises to 6.0 A; the I²R heating (72 W vs 4.5 W) can melt the insulation and burn out the coil.'],
          criteria:[['Correct start-up current',1],['Correct back emf 9.0 V',1],['States jammed motor has no back emf',1],['Links large current to I²R heating / burnout',1]] }
      },
      /* ---------- 10. Generators ---------- */
      { id:'p6b-t2-3', title:'DC and AC generators',
        syllabus:'analyse the operation of simple DC and AC generators',
        intuition:'<p>A generator is a motor run backwards: you turn the coil, its flux changes, and Faraday&rsquo;s law gives an emf. Slip rings keep each coil end on the same terminal, giving AC. A split-ring commutator swaps the connections every half turn, flipping the negative half up, giving pulsating DC.</p>',
        visual:{ init:function(root,H){ _H=H;
          var cv = H.canvas(root, 720, 330), ctx = cv.ctx, c = H.controls(root);
          var sW = H.slider(c,{label:'<span class="v3">f</span> rotation',min:0.2,max:2,step:0.1,value:0.6,unit:'rev/s (slowed)',color:H.colors.c3,onInput:function(){}});
          var sN = H.slider(c,{label:'N turns',min:50,max:400,step:50,value:200,onInput:function(){}});
          var type='ac'; H.toggle(c,{label:'Contacts',options:[{value:'ac',label:'Slip rings (AC)'},{value:'dc',label:'Split ring (DC)'}],value:'ac',onChange:function(v){type=v;}});
          var ro = H.readout(root); var ang=0; var BA=0.5*0.01;
          H.loop(root,function(t,dt){
            ang += 2*Math.PI*sW.value*dt; var a = ang%(2*Math.PI);
            var w = 2*Math.PI*sW.value*25; // pretend 50 Hz scale
            var N=sN.value, emfMax = N*BA*w;
            cv.clear(); var cx=150, cy=150;
            rect(ctx, 20, 70, 30, 160, '#d9534f'); txt(ctx,'N',35,155,'#fff',15,'center',true); rect(ctx, 250, 70, 30, 160, '#3b7dd8'); txt(ctx,'S',265,155,'#fff',15,'center',true);
            var plx=-Math.sin(a), ply=-Math.cos(a);
            line(ctx, cx+plx*80, cy+ply*80, cx-plx*80, cy-ply*80, '#c98b3a', 5);
            H.ctxArrow(ctx,cx,cy,cx+Math.cos(a)*45,cy-Math.sin(a)*45,H.colors.c3,2);
            txt(ctx,'Φ = BA cos θ', cx, 270, H.colors.c4, 12, 'center');
            txt(ctx, type==='ac'?'slip rings → AC':'split ring → DC', cx, 300, H.colors.c6, 13, 'center', true);
            var p1 = panel(ctx,H,330,15,370,130,{x0:0,x1:720,y0:-1.1,y1:1.1,title:'Φ / Φmax',tcol:H.colors.c4});
            p1.plot(function(x){ return Math.cos(x*D); }, H.colors.c4, 2); p1.dot(a/D, Math.cos(a), H.colors.c4);
            p1.dot(a/D+360, Math.cos(a), H.colors.c4);
            var p2 = panel(ctx,H,330,170,370,130,{x0:0,x1:720,y0:-1.1,y1:1.1,title:'emf / εmax',tcol:H.colors.c5,xlabel:'θ (°) over 2 turns'});
            var f = type==='ac'? function(x){ return Math.sin(x*D); } : function(x){ return Math.abs(Math.sin(x*D)); };
            p2.plot(f, H.colors.c5, 2.2); p2.dot(a/D, f(a/D), H.colors.c5);
            ro.innerHTML = 'B = 0.50 T, A = 0.010 m², N = '+N+'   emf peaks when Φ = 0 (coil plane ∥ B, cutting flux fastest)\nFaster rotation → larger ΔΦ/Δt → larger peak emf AND higher frequency. ε<sub>max</sub> ∝ N B A f';
          });
        } },
        formula:'<div class="eq"><span class="e"><span class="v4">Φ</span> = BA cos <span class="v3">θ</span></span><span class="e"><span class="v5">ε</span> = −N<span class="frac"><span>Δ<span class="v4">Φ</span></span><span>Δt</span></span></span></div><ul class="vars"><li><b class="v4">Φ</b> flux through coil, max when plane ⊥ B</li><li><b class="v5">ε</b> emf, max when Φ = 0 (plane ∥ B)</li><li><b class="v6">Slip rings</b>: AC output</li><li><b class="v6">Split-ring commutator</b>: DC (pulsating, one polarity)</li></ul>',
        trap:'<b>Trap:</b> emf is <b>maximum when flux is zero</b> (coil plane parallel to B) because that is where flux changes fastest. A DC generator output is not &ldquo;steady&rdquo; DC &mdash; it pulsates between 0 and ε<sub>max</sub>.',
        check:{ q:'A generator coil has 200 turns of area 0.010 m² in a 0.50 T field. It turns a quarter revolution, from its plane perpendicular to the field to parallel to the field, in 0.010 s.<br>(a) Calculate the average emf. (b) Sketch-describe how the output over one full turn differs for slip rings and a split-ring commutator.', marks:4,
          steps:['Φ<sub>i</sub> = BA cos 0° = 0.50 × 0.010 = 5.0 × 10⁻³ Wb; Φ<sub>f</sub> = BA cos 90° = 0.','|ε| = NΔΦ/Δt = 200 × 5.0 × 10⁻³ / 0.010 = <b>100 V</b> (average).','Slip rings: sinusoidal AC, polarity reverses every half turn.','Split ring: connections swap every half turn, so output is a rectified sine &mdash; pulsating DC of one polarity, between 0 and ε<sub>max</sub>.'],
          criteria:[['Correct change in flux',1],['Correct average emf 100 V',1],['Correct AC output description',1],['Correct pulsating DC description',1]] }
      },
      /* ---------- 11. AC induction motor ---------- */
      { id:'p6b-t2-4', title:'AC induction motors',
        syllabus:'analyse the operation of AC induction motors',
        intuition:'<p>The stator coils, fed with AC, make a magnetic field that <b>rotates</b>. That changing flux induces currents in the rotor&rsquo;s closed conducting bars (squirrel cage) &mdash; no brushes or electrical connection. The induced currents feel the motor effect and the rotor is dragged after the field, always turning a little slower (slip).</p>',
        visual:{ init:function(root,H){ _H=H;
          var cv = H.canvas(root, 720, 330), ctx = cv.ctx, c = H.controls(root);
          var sL = H.slider(c,{label:'Load on rotor',min:0,max:1,step:0.05,value:0.3,onInput:function(){}});
          var sF = H.slider(c,{label:'Field rotation speed',min:0.2,max:1.2,step:0.1,value:0.6,unit:'rev/s',onInput:function(){}});
          var ro = H.readout(root); var fa=0, ra=0, rw=0;
          H.loop(root,function(t,dt){
            var ws = 2*Math.PI*sF.value; fa += ws*dt;
            var slip = ws - rw; var tq = 2.5*slip - sL.value*4 - 0.1*rw; rw = Math.max(0, rw + tq*dt*2); ra += rw*dt;
            cv.clear(); var cx=180, cy=165;
            // stator coils (3 pairs)
            for (var k=0;k<6;k++){ var aa = k*Math.PI/3; var x=cx+Math.cos(aa)*130, y=cy+Math.sin(aa)*130; var cur = Math.sin(fa - (k%3)*2*Math.PI/3)*(k>=3?-1:1);
              circ(ctx,x,y,18,'#1b2433',['#e5534b','#e8c547','#4c9be8'][k%3],3); txt(ctx,(cur>=0?'+':'−'),x,y+5,H.colors.fg,14,'center',true); }
            // rotating field
            H.ctxArrow(ctx, cx-Math.cos(fa)*95, cy-Math.sin(fa)*95, cx+Math.cos(fa)*95, cy+Math.sin(fa)*95, H.colors.c1, 3);
            txt(ctx,'B (rotating)', cx+Math.cos(fa)*105, cy+Math.sin(fa)*105, H.colors.c1, 12, 'center', true);
            // rotor squirrel cage
            circ(ctx,cx,cy,60,'rgba(120,130,150,0.25)',H.colors.line2,2);
            for (var b=0;b<10;b++){ var ba=ra+b*Math.PI/5; var ind = Math.sin(ba - fa); circ(ctx,cx+Math.cos(ba)*50,cy+Math.sin(ba)*50,6,ind>0?H.colors.c2:'#2a3446'); }
            line(ctx,cx,cy,cx+Math.cos(ra)*58,cy+Math.sin(ra)*58,H.colors.c3,3);
            txt(ctx,'squirrel-cage rotor',cx,cy+90+20,H.colors.muted,11,'center');
            var s = ws>0? slip/ws : 0;
            var bx=380; txt(ctx,'Field speed',bx,60,H.colors.c1,12); rect(ctx,bx,68,ws*40,16,H.colors.c1);
            txt(ctx,'Rotor speed',bx,110,H.colors.c3,12); rect(ctx,bx,118,rw*40,16,H.colors.c3);
            txt(ctx,'Slip = '+(s*100).toFixed(0)+' %',bx,175,H.colors.c2,20,'left',true);
            txt(ctx,'Relative motion between field and bars',bx,210,H.colors.fg2,12); txt(ctx,'→ changing flux → induced rotor currents',bx,228,H.colors.fg2,12); txt(ctx,'→ motor-effect force drags rotor along.',bx,246,H.colors.fg2,12);
            txt(ctx,'If rotor reached field speed: no ΔΦ, no current, no torque.',bx,280,H.colors.warn,12);
            ro.innerHTML = 'Slip = (field speed − rotor speed)/field speed = '+(s*100).toFixed(1)+' %\nMore load → rotor slows → more slip → larger induced current → larger torque (new equilibrium).';
          });
        } },
        formula:'<div class="eq"><span class="e"><span class="v5">ε</span><sub>rotor</sub> = −N<span class="frac"><span>ΔΦ</span><span>Δt</span></span></span><span class="e">F = l<span class="v2">I</span><sub>⊥</sub><span class="v1">B</span></span></div><ul class="vars"><li><b class="v1">B</b> rotating stator field</li><li><b class="v2">I</b> induced current in rotor bars</li><li><b class="v3">rotor</b> lags field (slip)</li><li><b>Stator</b> coils + AC; <b>rotor</b> = shorted aluminium/copper bars in laminated iron</li></ul>',
        trap:'<b>Trap:</b> The rotor is <b>not</b> connected to the supply and is not a permanent magnet: its current is <b>induced</b>. Saying the rotor spins at the same speed as the field loses marks &mdash; with zero relative motion there is no induced current and no torque.',
        check:{ q:'Explain how an AC induction motor produces continuous rotation of its rotor. In your answer refer to the stator, the rotor and the laws of physics involved.', marks:4,
          steps:['AC supplied to the stator coils (phased) produces a magnetic field that rotates around the stator.','The rotating field moves relative to the rotor&rsquo;s conducting bars, so the flux through the rotor circuits changes and an emf and current are induced (Faraday&rsquo;s law).','The induced currents in the rotor bars lie in the stator&rsquo;s field, so they experience forces (motor effect, F = lIB sin θ) producing a torque.','By Lenz&rsquo;s law the forces act to reduce the relative motion, so the rotor is dragged after the field, turning slightly slower than it (slip) so induction continues.'],
          criteria:[['Describes rotating magnetic field from AC in stator',1],['Explains induced currents in rotor via changing flux (Faraday)',1],['Explains force/torque on rotor via motor effect',1],['Uses Lenz&rsquo;s law to explain direction / need for slip',1]] }
      },
      /* ---------- 12. Lenz & energy: braking ---------- */
      { id:'p6b-t2-5', title:'Lenz&rsquo;s law, energy &amp; magnetic braking',
        syllabus:'relate Lenz’s Law to the law of conservation of energy and apply the law of conservation of energy to DC motors and magnetic braking',
        intuition:'<p>Lenz&rsquo;s law is energy conservation in disguise: the induced current must <b>oppose</b> the motion, so you have to do work to produce electrical energy. In magnetic braking a moving conductor&rsquo;s kinetic energy becomes eddy-current heat. In a DC motor, the back emf is how electrical energy is converted to mechanical work.</p>',
        visual:{ init:function(root,H){ _H=H;
          var cv = H.canvas(root, 720, 340), ctx = cv.ctx, c = H.controls(root);
          var mat='cu'; H.toggle(c,{label:'Tube',options:[{value:'none',label:'No tube'},{value:'pvc',label:'PVC'},{value:'slot',label:'Slotted copper'},{value:'cu',label:'Copper'}],value:'cu',onChange:function(v){mat=v; reset();}});
          var sB = H.slider(c,{label:'Magnet strength',min:0.2,max:1.5,step:0.1,value:1,onInput:function(){}});
          H.button(c,'Drop again',function(){ reset(); });
          var ro = H.readout(root); var y, v, hist, heat, m=0.05, g=9.8, Ltube=1.2;
          function reset(){ y=0; v=0; hist=[]; heat=0; }
          reset();
          H.loop(root,function(t,dt){
            if (!dt) return;
            var kk = {none:0, pvc:0, slot:0.15, cu:1}[mat]*sB.value*sB.value*0.9; // drag coefficient (N per m/s)
            var steps=4; for (var s=0;s<steps;s++){ var h=dt/steps*0.6; if (y<Ltube){ var F = m*g - kk*v; v += F/m*h; y += v*h; heat += kk*v*v*h; } }
            if (y>=Ltube){ y=Ltube; }
            if (hist.length<400 && y<Ltube) hist.push(v);
            cv.clear();
            var tx=120, ty=30, th=280;
            // tube
            if (mat!=='none'){ var col = mat==='pvc'?'#8a94a6':'#c98b3a'; rect(ctx, tx-30, ty, 8, th, col); rect(ctx, tx+22, ty, 8, th, col); if (mat==='slot'){ for (var q=0;q<14;q++) rect(ctx, tx+22, ty+10+q*20, 8, 6, '#0f141d'); } }
            var my = ty + y/Ltube*th - 20;
            ctx.save(); rect(ctx, tx-16, my, 32, 20, '#d9534f'); rect(ctx, tx-16, my+20, 32, 20, '#3b7dd8'); ctx.restore();
            txt(ctx,'N',tx,my+15,'#fff',12,'center',true); txt(ctx,'S',tx,my+35,'#fff',12,'center',true);
            if (kk>0.05 && y<Ltube){ H.ctxArrow(ctx, tx+50, my+20, tx+50, my+20-Math.min(50,kk*v*30), H.colors.c4, 2.5); txt(ctx,'magnetic drag',tx+58,my+10,H.colors.c4,11); ctx.save(); ctx.strokeStyle=H.colors.c5; ctx.lineWidth=1.5; ctx.beginPath(); ctx.ellipse(tx,my-8,30,5,0,0,2*Math.PI); ctx.stroke(); ctx.beginPath(); ctx.ellipse(tx,my+48,30,5,0,0,2*Math.PI); ctx.stroke(); ctx.restore(); }
            H.ctxArrow(ctx, tx-50, my+20, tx-50, my+60, H.colors.c3, 2.5); txt(ctx,'mg',tx-56,my+60,H.colors.c3,12,'right',true);
            var p = panel(ctx,H,300,20,400,170,{x0:0,x1:400,y0:0,y1:5,title:'speed v (m/s) vs time',xlabel:'time →'});
            ctx.save(); ctx.strokeStyle=H.colors.c3; ctx.lineWidth=2; ctx.beginPath(); hist.forEach(function(val,i){ var X=p.X(i),Y=p.Y(H.clamp(val,0,5)); if(i) ctx.lineTo(X,Y); else ctx.moveTo(X,Y);}); ctx.stroke(); ctx.restore();
            var fallen = y; var PE = m*g*fallen, KE = 0.5*m*v*v;
            var bx=300, by=225, bw=400; var tot = Math.max(PE, 1e-6);
            txt(ctx,'GPE lost = KE gained + heat (eddy currents)',bx,by-6,H.colors.fg2,12);
            rect(ctx,bx,by,bw,22,'#0b1018',H.colors.line); rect(ctx,bx,by,bw*KE/(m*g*Ltube),22,H.colors.c3); rect(ctx,bx+bw*KE/(m*g*Ltube),by,bw*heat/(m*g*Ltube),22,H.colors.bad);
            txt(ctx,'KE',bx+4,by+40,H.colors.c3,12,'left',true); txt(ctx,'heat',bx+bw,by+40,H.colors.bad,12,'right',true);
            ro.innerHTML = 'fallen '+H.fmt(fallen)+' m   v = '+H.fmt(v)+' m/s   GPE lost = '+H.fmt(PE)+' J   KE = '+H.fmt(KE)+' J   heat = '+H.fmt(heat)+' J\nAt terminal velocity ALL the GPE lost becomes heat in the copper. PVC: no conduction, no eddy currents, free fall.';
          });
        } },
        formula:'<div class="eq"><span class="e"><span class="v5">ε</span> = <span class="v4">−</span>N<span class="frac"><span>ΔΦ</span><span>Δt</span></span></span><span class="e">ΔU<sub>grav</sub> = <span class="v3">ΔK</span> + <span class="v2">Q</span><sub>heat</sub></span><span class="e">DC motor: <span class="v1">V</span>I = <span class="v4">ε</span><sub>back</sub>I + I²R</span></div><ul class="vars"><li><b class="v4">−</b> Lenz: opposition required by energy conservation</li><li><b class="v3">ΔK</b> change in kinetic energy (J)</li><li><b class="v2">Q</b> heat from eddy currents (J)</li><li><b class="v1">VI</b> electrical power in; ε<sub>back</sub>I = mechanical power out</li></ul>',
        trap:'<b>Trap:</b> Don&rsquo;t just say &ldquo;eddy currents slow it down&rdquo;. Band 6 answers state the chain: changing flux → eddy currents (Faraday) → their field opposes the change/relative motion (Lenz) → KE converted to heat; if they aided the motion, energy would be created from nothing.',
        check:{ q:'A 50 g magnet is dropped down a vertical copper tube 1.2 m long and quickly reaches a constant (terminal) speed. The same magnet falls freely through a PVC tube.<br>(a) Explain why the magnet falls slowly in the copper tube. (b) Using conservation of energy, determine the thermal energy produced in the copper while the magnet falls 1.2 m at terminal speed.', marks:5,
          steps:['As the magnet falls, the flux through each ring of the copper tube changes, inducing eddy currents (Faraday&rsquo;s law). PVC is an insulator, so no currents are induced.','By Lenz&rsquo;s law the eddy currents create fields that oppose the relative motion (repelling below, attracting above), producing an upward force.','At terminal speed the magnetic force balances the weight, so KE is constant.','All GPE lost becomes heat: Q = mgh = 0.050 × 9.8 × 1.2 = <b>0.59 J</b>.','This illustrates Lenz&rsquo;s law as conservation of energy: the opposing force is what lets mechanical energy become electrical (then thermal) energy.'],
          criteria:[['Identifies changing flux and induced eddy currents in copper (not PVC)',1],['Applies Lenz&rsquo;s law: opposing force',1],['Relates terminal speed to balanced forces / constant KE',1],['Correct heat 0.59 J',1],['Links Lenz&rsquo;s law to conservation of energy',1]] }
      }
      ]
    }
    ]
  });
})();
