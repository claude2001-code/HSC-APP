(function(){
  /* ===== shared helpers for e3a ===== */
  var D2R = Math.PI/180, g0 = 9.8;
  function setH(el,h){ if (el._h!==h){ el._h=h; el.innerHTML=h; } }
  function fast(H){ var o=Object.create(H), c={}; Object.keys(H.colors).forEach(function(k){ c[k]=H.colors[k]; }); o.colors=c; return o; }
  function tx(H,g,x,y,s,col,size,anchor,w){ return H.svgEl(g,'text',{x:x,y:y,fill:col||H.colors.fg,'font-size':size||13,'text-anchor':anchor||'start','font-weight':w||400},s); }
  function bg(H,s,w,h){ H.svgEl(s,'rect',{x:0,y:0,width:w,height:h,fill:'#0f141d',rx:8}); }
  function rect(H,g,x,y,w,h,stroke,fill,rx,sw){ return H.svgEl(g,'rect',{x:x,y:y,width:w,height:h,stroke:stroke||H.colors.line2,fill:fill||'none',rx:rx==null?6:rx,'stroke-width':sw||1.5}); }
  function line(H,g,x1,y1,x2,y2,col,w,dash){ return H.svgEl(g,'line',{x1:x1,y1:y1,x2:x2,y2:y2,stroke:col||H.colors.line2,'stroke-width':w||1.5,'stroke-dasharray':dash||null}); }
  function tbl(head, rows){ return '<table class="crit"><tr>'+head.map(function(h){return '<th style="width:auto;text-align:left;font-family:inherit">'+h+'</th>';}).join('')+'</tr>'+rows.map(function(r){ return '<tr>'+r.map(function(c){return '<td style="width:auto;text-align:left;font-family:inherit">'+c+'</td>';}).join('')+'</tr>'; }).join('')+'</table>'; }

  /* Radial hub diagram for qualitative points. items: [{label:'Line1|Line2', text:'html', col:'c1'}] */
  function hub(root,H,center,items,title){
    var W=720,Hh=350, s=H.svg(root,W,Hh); bg(H,s,W,Hh); var g=H.svgEl(s,'g');
    var c=H.controls(root), ro=H.readout(root), cur=0, tog;
    function draw(){
      H.clear(g); var cx=360, cy=178, n=items.length;
      if (title) tx(H,g,14,24,title,H.colors.muted,12);
      items.forEach(function(it,i){
        var a=-Math.PI/2+i*2*Math.PI/n, x=cx+262*Math.cos(a), y=cy+128*Math.sin(a), on=i===cur, col=H.colors[it.col||'c1'];
        line(H,g,cx,cy,x,y,on?col:H.colors.line2,on?2.5:1.2,on?null:'4 4');
        var r=rect(H,g,x-82,y-23,164,46,col,on?'#1a2436':'#0f141d',10,on?2.6:1.3); r.style.cursor='pointer';
        var ls=it.label.split('|');
        ls.forEach(function(l,k){ var t=tx(H,g,x,y+5+(k-(ls.length-1)/2)*15,l,on?H.colors.fg:H.colors.fg2,12.5,'middle',on?700:400); t.style.pointerEvents='none'; });
        r.addEventListener('click',function(){ cur=i; tog.value=i; draw(); });
      });
      H.svgEl(g,'circle',{cx:cx,cy:cy,r:62,fill:'#141c2a',stroke:H.colors.accent,'stroke-width':2.2});
      center.split('|').forEach(function(l,k,arr){ tx(H,g,cx,cy+5+(k-(arr.length-1)/2)*16,l,H.colors.fg,13.5,'middle',700); });
      ro.innerHTML='<b>'+items[cur].label.replace(/\|/g,' ')+'</b> — '+items[cur].text;
    }
    tog=H.toggle(c,{label:'Select',options:items.map(function(it,i){return {value:i,label:it.label.replace(/\|/g,' ')};}),value:0,onChange:function(v){cur=v;draw();}});
    draw();
  }

  /* Timeline with year slider. events [{y:1903,t:'short',d:'html'}]; extra(g, idx) optional draw under axis */
  function timeline(root,H,events,o){
    o=o||{}; var W=720,Hh=o.h||300, s=H.svg(root,W,Hh); bg(H,s,W,Hh); var g=H.svgEl(s,'g'); var c=H.controls(root), ro=H.readout(root);
    var y0=o.y0||events[0].y-5, y1=o.y1||events[events.length-1].y+5;
    var X=function(y){ return 40+(y-y0)/(y1-y0)*640; };
    var sl=H.slider(c,{label:'Year',min:y0,max:y1,step:1,value:events[0].y,fmt:function(v){return String(Math.round(v));},onInput:draw});
    function draw(){
      H.clear(g); var yr=sl.value, idx=0; events.forEach(function(e,i){ if (e.y<=yr) idx=i; });
      var ay=o.axisY||70;
      line(H,g,40,ay,680,ay,H.colors.line2,2);
      H.svgEl(g,'rect',{x:40,y:ay-3,width:Math.max(0,X(yr)-40),height:6,fill:H.colors.accent,opacity:0.5,rx:3});
      for (var d=Math.ceil(y0/25)*25; d<=y1; d+=25){ line(H,g,X(d),ay+6,X(d),ay+12,H.colors.muted,1); tx(H,g,X(d),ay+26,String(d),H.colors.muted,11,'middle'); }
      events.forEach(function(e,i){
        var on=i===idx, past=e.y<=yr;
        H.svgEl(g,'circle',{cx:X(e.y),cy:ay,r:on?8:5,fill:past?(on?H.colors.c5:H.colors.c1):'#0f141d',stroke:H.colors.c1,'stroke-width':1.6});
      });
      var e=events[idx], ex=H.clamp(X(e.y),130,590);
      line(H,g,X(e.y),ay-8,ex,ay-22,H.colors.c5,1.2);
      tx(H,g,ex,ay-28,e.y+' — '+e.t,H.colors.c5,14,'middle',700);
      if (o.extra) o.extra(g,idx,X,ay);
      ro.innerHTML='<b>'+e.y+': '+e.t+'</b>\n'+e.d;
    }
    draw();
  }

  /* NACA 2412-ish aerofoil points (chord 0..1), returns array of [x,y] upper then lower */
  function aerofoilPts(n){
    var m=0.02,p=0.4,t=0.12, up=[], lo=[];
    for (var i=0;i<=n;i++){ var b=Math.PI*i/n, x=(1-Math.cos(b))/2;
      var yt=5*t*(0.2969*Math.sqrt(x)-0.126*x-0.3516*x*x+0.2843*x*x*x-0.1015*x*x*x*x);
      var yc = x<p ? m/(p*p)*(2*p*x-x*x) : m/((1-p)*(1-p))*((1-2*p)+2*p*x-x*x);
      up.push([x,yc+yt]); lo.push([x,yc-yt]); }
    return up.concat(lo.reverse());
  }
  var AF = aerofoilPts(40);
  function CLof(a){ return a<=15 ? 0.1*(a+2) : Math.max(0.6, 1.7-0.12*(a-15)); }
  function CDof(a){ var cl=CLof(a); return 0.007+0.04*cl*cl + (a>15? 0.02*Math.pow(a-15,1.5):0); }

  /* Aircraft side silhouette at (x,y) rotated by ang (deg, nose-up positive), facing right */
  function plane(H,g,x,y,ang,sc,col){
    sc=sc||1; var gg=H.svgEl(g,'g',{transform:'translate('+x+','+y+') rotate('+(-ang)+') scale('+sc+')'});
    H.svgEl(gg,'path',{d:'M-110,0 C-100,-12 -60,-14 60,-12 C95,-11 110,-4 115,2 C110,8 95,10 60,10 L-90,8 C-100,6 -108,4 -110,0 Z',fill:'#1b2638',stroke:col||H.colors.fg2,'stroke-width':1.6});
    H.svgEl(gg,'path',{d:'M-95,-8 L-118,-48 L-100,-48 L-70,-10 Z',fill:'#1b2638',stroke:col||H.colors.fg2,'stroke-width':1.6});
    H.svgEl(gg,'path',{d:'M-20,2 L25,2 L10,22 L-10,22 Z',fill:'#22304a',stroke:col||H.colors.fg2,'stroke-width':1.3});
    for (var i=0;i<6;i++) H.svgEl(gg,'circle',{cx:70-i*14,cy:-4,r:2.2,fill:H.colors.muted});
    return gg;
  }

  /* Cantilever wing with UDL (lift) — used in card and check */
  function drawCantilever(H,g,o){
    var x0=110, y0=150, Lpx=440;
    // wall
    H.svgEl(g,'rect',{x:x0-18,y:y0-60,width:18,height:120,fill:'#1a2230',stroke:H.colors.fg2,'stroke-width':1.5});
    for (var i=0;i<8;i++) line(H,g,x0-18,y0-56+i*15,x0-30,y0-46+i*15,H.colors.fg2,1);
    tx(H,g,x0-24,y0+80,'fuselage (fixed)',H.colors.muted,11,'middle');
    var defl=o.defl||0;
    var pts=[]; for (var k=0;k<=20;k++){ var xi=k/20; pts.push([x0+xi*Lpx, y0 - defl*(xi*xi*(6-4*xi+xi*xi))/3]); }
    var top=pts.map(function(p){return p[0]+','+(p[1]-7);}).join(' '), bot=pts.slice().reverse().map(function(p){return p[0]+','+(p[1]+7);}).join(' ');
    H.svgEl(g,'polygon',{points:top+' '+bot,fill:'#1b2638',stroke:H.colors.fg2,'stroke-width':1.6});
    // UDL upward
    var n=11; for (var j=0;j<n;j++){ var xx=x0+12+j*(Lpx-24)/(n-1), yy=pts[Math.round((xx-x0)/Lpx*20)][1]; H.arrow(g,xx,yy+62,xx,yy+12,H.colors.c1,1.8); }
    var ye=pts[20][1]; line(H,g,x0+12,pts[0][1]+62,x0+Lpx-12,ye+62,H.colors.c1,1.6);
    tx(H,g,x0+Lpx/2,y0+90,o.wlabel||'w',H.colors.c1,14,'middle',700);
    H.dimension(g,x0,y0+108,x0+Lpx,y0+108,o.Llabel||'L',8);
    return {x0:x0,y0:y0,Lpx:Lpx};
  }

  /* propulsion schematic */
  function engineDraw(H,g,type,t,o){
    o=o||{}; var cx=360, cy=150, col=H.colors.fg2;
    function flow(x1,x2,yc,hw,spd,colr,n){ for (var i=0;i<n;i++){ var f=((t*spd/ (x2-x1))+i/n)%1; var x=x1+f*(x2-x1); var yy=yc+((i*37)%(2*hw))-hw; H.svgEl(g,'circle',{cx:x,cy:yy,r:2.2,fill:colr,opacity:0.85}); } }
    function lab(x,y,s,c){ tx(H,g,x,y,s,c||H.colors.fg2,11.5,'middle'); }
    var C1=H.colors.c1,C2=H.colors.c2,C3=H.colors.c3,C4=H.colors.c4,C5=H.colors.c5,C6=H.colors.c6;
    if (type==='piston'||type==='turboprop'){
      // propeller
      var pr=Math.sin(t*25); H.svgEl(g,'ellipse',{cx:150,cy:cy,rx:6,ry:Math.abs(pr)*70+6,fill:'none',stroke:C3,'stroke-width':3});
      H.svgEl(g,'path',{d:'M150,'+(cy-12)+' Q130,'+cy+' 150,'+(cy+12)+' Z',fill:C3});
      line(H,g,150,cy,240,cy,col,3); lab(150,cy+95,'propeller',C3);
      if (type==='piston'){
        rect(H,g,240,cy-45,170,90,col,'#1a2230',8,1.6);
        for (var k=0;k<3;k++){ var px=270+k*50, ph=Math.sin(t*12+k*2.1); rect(H,g,px-14,cy-40,28,60,H.colors.line2,null,3,1.2); H.svgEl(g,'rect',{x:px-12,y:cy-30+ph*12,width:24,height:12,fill:C2}); }
        lab(325,cy+62,'4-stroke cylinders: intake → compression → power → exhaust',C2);
        lab(325,cy-55,'Piston engine drives prop via crankshaft');
        flow(60,660,cy,80,140,C1,40);
      } else {
        H.svgEl(g,'path',{d:'M240,'+(cy-45)+' L560,'+(cy-35)+' L600,'+(cy-20)+' L600,'+(cy+20)+' L560,'+(cy+35)+' L240,'+(cy+45)+' Z',fill:'#1a2230',stroke:col,'stroke-width':1.6});
        rect(H,g,260,cy-30,110,60,C1,null,4,1.2); lab(315,cy+48,'compressor',C1);
        rect(H,g,380,cy-25,70,50,C2,'rgba(255,140,0,0.12)',4,1.2); lab(415,cy+48,'combustor',C2);
        rect(H,g,460,cy-30,90,60,C4,null,4,1.2); lab(505,cy+48,'turbine',C4);
        lab(240,cy-60,'reduction gearbox — turbine shaft power turns prop',C5);
        flow(250,620,cy,22,200,C2,18); flow(60,660,cy,80,150,C1,34);
      }
    } else if (type==='turbojet'||type==='turbofan'){
      var fan=type==='turbofan';
      if (fan){ H.svgEl(g,'path',{d:'M150,'+(cy-90)+' L560,'+(cy-80)+' M150,'+(cy+90)+' L560,'+(cy+80),stroke:col,'stroke-width':2,fill:'none'});
        rect(H,g,165,cy-85,30,170,C3,'rgba(0,200,100,0.08)',4,1.6); lab(180,cy+108,'fan',C3);
        flow(150,660,cy-62,14,260,C3,22); flow(150,660,cy+62,14,260,C3,22); lab(400,cy-92,'bypass air (most of the thrust)',C3); }
      H.svgEl(g,'path',{d:'M200,'+(cy-45)+' L560,'+(cy-35)+' L620,'+(cy-22)+' L620,'+(cy+22)+' L560,'+(cy+35)+' L200,'+(cy+45)+' Z',fill:'#1a2230',stroke:col,'stroke-width':1.6});
      rect(H,g,215,cy-32,140,64,C1,null,4,1.2); lab(285,cy+52,'compressor',C1);
      rect(H,g,365,cy-26,80,52,C2,'rgba(255,140,0,0.12)',4,1.2); lab(405,cy+52,'combustor',C2);
      rect(H,g,455,cy-30,80,60,C4,null,4,1.2); lab(495,cy+52,'turbine',C4);
      lab(590,cy+52,'nozzle',C5);
      flow(60,200,cy,30,200,C1,12); flow(200,700,cy,18,fan?380:520,C2,26);
      if (!fan) lab(400,cy-62,'all air through the core → fast, hot jet');
    } else if (type==='ramjet'||type==='scramjet'){
      var sc=type==='scramjet';
      H.svgEl(g,'path',{d:'M100,'+(cy-60)+' L300,'+(cy-40)+' L500,'+(cy-40)+' L640,'+(cy-60)+' M100,'+(cy+60)+' L300,'+(cy+40)+' L500,'+(cy+40)+' L640,'+(cy+60),stroke:col,'stroke-width':2.4,fill:'none'});
      if (!sc) H.svgEl(g,'path',{d:'M90,'+cy+' L230,'+(cy-18)+' L230,'+(cy+18)+' Z',fill:'#22304a',stroke:col,'stroke-width':1.4});
      else H.svgEl(g,'path',{d:'M90,'+cy+' L170,'+(cy-8)+' L170,'+(cy+8)+' Z',fill:'#22304a',stroke:col,'stroke-width':1.4});
      lab(200,cy+82,sc?'inlet: slows air but it stays SUPERSONIC':'inlet/diffuser: ram compression to subsonic',C1);
      rect(H,g,320,cy-30,160,60,C2,'rgba(255,140,0,0.12)',4,1.2); lab(400,cy+82,sc?'supersonic combustion':'subsonic combustion',C2);
      lab(580,cy+82,'expanding nozzle',C5);
      if (o.on){ flow(40,700,cy,26,sc?700:420,C2,30); } else { lab(400,cy-70,'NOT ENOUGH RAM PRESSURE — no thrust at this Mach',H.colors.bad); flow(40,700,cy,26,60,C1,10); }
      lab(400,cy-100,'No moving parts — compression comes only from forward speed',H.colors.fg);
    } else if (type==='rocket'){
      H.svgEl(g,'path',{d:'M140,'+(cy-40)+' L480,'+(cy-40)+' L520,'+(cy-20)+' L560,'+(cy-50)+' L560,'+(cy+50)+' L520,'+(cy+20)+' L480,'+(cy+40)+' L140,'+(cy+40)+' Q90,'+cy+' 140,'+(cy-40)+' Z',fill:'#1a2230',stroke:col,'stroke-width':1.6});
      rect(H,g,150,cy-32,140,30,C1,'rgba(80,160,255,0.12)',4,1.2); lab(220,cy-10,'fuel',C1);
      rect(H,g,150,cy+2,140,30,C3,'rgba(0,200,100,0.12)',4,1.2); lab(220,cy+22,'oxidiser',C3);
      rect(H,g,330,cy-28,140,56,C2,'rgba(255,140,0,0.12)',4,1.2); lab(400,cy+5,'combustion chamber',C2);
      lab(360,cy+72,'carries its own oxidiser → works in vacuum, at any speed',H.colors.fg);
      flow(560,710,cy,40,600,C2,30);
    }
  }

  HSC.registerModule({
    subject:'engineering', id:'e3', title:'Aeronautical Engineering', order:3, part:1,
    topics:[
    /* ================= SCOPE ================= */
    { id:'e3a-t1', title:'Scope of the profession',
      iq:'Focus: What do aeronautical engineers do, how are they trained and regulated, and what responsibilities do they carry?',
      points:[
      { id:'e3a-t1-1', title:'Nature, scope and responsibilities',
        syllabus:'nature and scope of the aeronautical engineering profession; engineers as managers; relations with the community — define the responsibilities of the aeronautical engineer; describe the nature and range of the work of aeronautical engineers',
        intuition:'<p>An aeronautical engineer looks after an aircraft over its <b>whole life</b>: designing it, testing it, building it, keeping it airworthy and eventually retiring it. Because a failure in flight is often fatal, their first responsibility is <b>public safety</b>, ahead of cost or schedule.</p>',
        visual:{ init:function(root,H){ H=fast(H); hub(root,H,'Aeronautical|engineer',[
          {label:'Design &|analysis',col:'c1',text:'Aerodynamics, structures, propulsion and systems design using CAD, CFD and FEA; meeting certification standards (CASA / FAA / EASA).'},
          {label:'Research &|testing',col:'c3',text:'Wind tunnels, flight testing, fatigue and static testing of airframes, materials R&D (e.g. DSTG, universities).'},
          {label:'Manufacture',col:'c2',text:'Production engineering, tooling, quality assurance, composite lay-up, assembly (e.g. Boeing Aerostructures Australia, Melbourne).'},
          {label:'Maintenance &|airworthiness',col:'c4',text:'Continuing airworthiness: inspection schedules, NDT, repairs, service bulletins, airworthiness directives. Signed off by licensed engineers.'},
          {label:'Management',col:'c5',text:'Engineers as managers: lead teams, control budgets and schedules, manage risk and contracts, make safety-critical decisions and sign-offs.'},
          {label:'Community',col:'c6',text:'Relations with the community: noise abatement, emissions, airport planning consultation, accident investigation (ATSB), public trust in safety.'}
        ],'Click a role (or use the buttons)'); } },
        formula:tbl(['Responsibility','To whom / example'],[
          ['<span class="v1">Safety</span> &amp; airworthiness','Public, passengers, crew — certify to CASA rules'],
          ['<span class="v3">Technical competence</span>','Employer &amp; profession — work within area of competence'],
          ['<span class="v5">Management</span> of people, cost, time','Employer — but never trade safety for schedule'],
          ['<span class="v6">Community &amp; environment</span>','Society — noise, emissions, sustainability'] ]),
        trap:'<b>Trap:</b> “describe the nature and range of work” wants the <i>breadth</i> (design → R&amp;D → manufacture → maintenance → management), not a list of aircraft types. Always name safety/airworthiness as the overriding responsibility.',
        check:{ q:'Describe the responsibilities of an aeronautical engineer working as a manager in an airline maintenance organisation. <i>(4 marks)</i>', marks:4,
          steps:['Overriding responsibility: ensure aircraft are <b>airworthy</b> and maintained to CASA regulations and manufacturer requirements — public safety comes first.',
                 'Technical: plan inspection schedules, approve repairs, respond to airworthiness directives / service bulletins, ensure NDT and records are complete.',
                 'Management: lead and train technicians and LAMEs, allocate budgets and resources, schedule maintenance to minimise aircraft downtime.',
                 'Ethical / community: resist commercial pressure to release unserviceable aircraft; report defects honestly; comply with WHS for staff.'],
          criteria:[['Describes the safety / airworthiness responsibility with reference to regulation',1],['Describes technical responsibilities in maintenance',1],['Describes management responsibilities (people, budget, scheduling)',1],['Links to ethical / legal obligations or community',1]] } },

      { id:'e3a-t1-2', title:'Current projects, innovations and unique technologies',
        syllabus:'current projects and innovations; unique technologies in the profession — examine projects and innovations from within the aeronautical profession',
        intuition:'<p>Most aeronautical innovation chases three things: <b>less weight</b>, <b>less fuel</b> and <b>more safety</b>. Composites, fly-by-wire, winglets, new engines and uncrewed aircraft each attack one or more of these.</p>',
        visual:{ init:function(root,H){ H=fast(H);
          var items=[
            {n:'Composite airframes',v:20,col:'c1',d:'Carbon-fibre reinforced polymer (CFRP) is ~50% of the Boeing 787 structure by weight: lighter, fatigue- and corrosion-resistant. Approx. 20% fuel saving vs the aircraft it replaced (with new engines).'},
            {n:'Winglets / sharklets',v:4,col:'c3',d:'Reduce wing-tip vortices → less induced drag. Typically 3–5% fuel saving on long flights.'},
            {n:'High-bypass turbofans',v:15,col:'c2',d:'Geared turbofans / LEAP engines with bypass ratios 10–12: ~15% lower fuel burn, quieter.'},
            {n:'Fly-by-wire',v:2,col:'c5',d:'Pilot inputs go to computers that move the surfaces; flight-envelope protection prevents stall/overstress. Lighter than mechanical linkages.'},
            {n:'Additive manufacturing',v:25,col:'c6',d:'3D-printed parts (e.g. LEAP fuel nozzle: 20 parts → 1, ~25% lighter); titanium parts printed in Australia.'},
            {n:'Uncrewed aircraft',v:0,col:'c4',d:'MQ-28 Ghost Bat — designed and built in Australia (Boeing Australia, first flight 2021); drones for surveying, firefighting, delivery.'},
            {n:'Sustainable aviation fuel',v:80,col:'c3',d:'SAF from waste oils/biomass can cut lifecycle CO₂ by up to ~80%; electric/hydrogen aircraft for short routes are being trialled.'}];
          var W=720,Hh=320,s=H.svg(root,W,Hh); bg(H,s,W,Hh); var g=H.svgEl(s,'g'); var c=H.controls(root), ro=H.readout(root), cur=0;
          H.toggle(c,{label:'Innovation',options:items.map(function(it,i){return {value:i,label:it.n};}),value:0,onChange:function(v){cur=v;draw();}});
          function draw(){ H.clear(g); tx(H,g,20,26,'Typical claimed saving (fuel, weight or CO₂) — %',H.colors.muted,12);
            items.forEach(function(it,i){ var y=48+i*38, on=i===cur, col=H.colors[it.col]; tx(H,g,190,y+17,it.n,on?H.colors.fg:H.colors.fg2,13,'end',on?700:400);
              H.svgEl(g,'rect',{x:200,y:y,width:Math.max(3,it.v*5.6),height:24,fill:col,opacity:on?1:0.4,rx:4});
              tx(H,g,206+Math.max(3,it.v*5.6),y+17,it.v?('≈'+it.v+'%'):'safety / capability',on?H.colors.fg:H.colors.muted,12); });
            ro.innerHTML='<b>'+items[cur].n+'</b>\n'+items[cur].d; }
          draw(); } },
        formula:tbl(['Innovation','Engineering principle'],[
          ['<span class="v1">Composites</span>','High specific strength (strength / density); no corrosion'],
          ['<span class="v3">Winglets</span>','Reduce induced drag <span class="v2">D</span> → higher L/D'],
          ['<span class="v2">High-bypass fans</span>','Large mass flow at low jet speed → higher propulsive efficiency'],
          ['<span class="v5">Fly-by-wire</span>','Redundant computers (triplex/quadruplex) control surfaces'] ]),
        trap:'<b>Trap:</b> when you “examine” a project, don’t just name it — state the <b>engineering problem it solves</b>, the principle used and a limitation (e.g. composites: hard to inspect for internal damage, expensive repair).',
        check:{ q:'Examine ONE recent innovation in aeronautical engineering, referring to the engineering principle involved and its impact. <i>(4 marks)</i>', marks:4,
          steps:['Identify: e.g. CFRP composite airframe of the Boeing 787 (~50% by weight).',
                 'Principle: very high specific strength and stiffness, so a lighter structure carries the same loads; no corrosion and good fatigue resistance.',
                 'Impact: lower mass → less lift needed → less drag and fuel (≈20% with new engines), longer range, higher cabin humidity/pressure possible.',
                 'Limitation: impact damage can be hidden (needs ultrasonic NDT), repair is specialised, recycling is difficult.'],
          criteria:[['Identifies a relevant current innovation',1],['Explains the engineering principle',1],['Describes a positive impact',1],['Makes a judgement including a limitation',1]] } },

      { id:'e3a-t1-3', title:'Training and career prospects',
        syllabus:'training for the profession; career prospects — analyse the training and career prospects within aeronautical engineering',
        intuition:'<p>There are two main ladders: the <b>professional engineer</b> (university degree → chartered) who designs and certifies, and the <b>licensed aircraft maintenance engineer (LAME)</b> (apprenticeship → CASA licence) who maintains and releases aircraft. Both need lifelong learning because the technology changes fast.</p>',
        visual:{ init:function(root,H){ H=fast(H);
          var W=720,Hh=320,s=H.svg(root,W,Hh); bg(H,s,W,Hh); var g=H.svgEl(s,'g'); var c=H.controls(root), ro=H.readout(root), path='pro', step=0;
          var P={pro:[['HSC','Maths Ext, Physics, Eng Studies'],['BE (Hons)','4 yr Aeronautical/Aerospace — accredited by Engineers Australia'],['Graduate','Graduate engineer program (design, test, airline, Defence)'],['CPEng','Chartered Professional Engineer: ~5+ yrs experience + competency assessment, CPD'],['Senior / Manager','Chief engineer, project manager, CASA delegate, consultant']],
                 lame:[['HSC / Yr 10+','Trade entry'],['Apprentice','Cert IV Aeroskills (avionics or mechanical), ~4 yrs'],['Licence','CASA Part 66 Licence (B1 / B2) after exams + experience'],['Type ratings','Aircraft-specific endorsements (e.g. A320, 737)'],['Supervisor','Maintenance controller / certifying engineer']]};
          H.toggle(c,{label:'Pathway',options:[{value:'pro',label:'Professional engineer'},{value:'lame',label:'LAME (licensed technician)'}],value:'pro',onChange:function(v){path=v;draw();}});
          var sl=H.slider(c,{label:'Stage',min:0,max:4,step:1,value:0,fmt:function(v){return String(v+1);},onInput:function(v){step=v;draw();}});
          function draw(){ H.clear(g); var arr=P[path];
            arr.forEach(function(a,i){ var x=20+i*140, y=60, on=i<=step, col=path==='pro'?H.colors.c1:H.colors.c3;
              rect(H,g,x,y,122,56,col,on?'#1a2436':'#0f141d',10,on?2.2:1);
              tx(H,g,x+61,y+33,a[0],on?H.colors.fg:H.colors.muted,13.5,'middle',700);
              if (i<4) H.arrow(g,x+124,y+28,x+138,y+28,on?col:H.colors.line2,1.8); });
            tx(H,g,20,160,'Career prospects (Australia)',H.colors.fg2,13,'start',700);
            [['Defence','RAAF, DSTG, BAE, Boeing Defence'],['Airlines & MRO','Qantas, Virgin, Airbus/Boeing maintenance'],['Manufacturing','Boeing Aerostructures, composites, drones'],['Space','Australian Space Agency, launch & satellites'],['Regulation','CASA, ATSB investigations']].forEach(function(r,i){
              var y=180+i*25; H.svgEl(g,'circle',{cx:30,cy:y-4,r:4,fill:H.colors.c5}); tx(H,g,42,y,r[0],H.colors.fg,12.5,'start',700); tx(H,g,170,y,r[1],H.colors.fg2,12.5); });
            ro.innerHTML='<b>'+arr[step][0]+'</b> — '+arr[step][1]; }
          draw(); } },
        formula:tbl(['','Professional engineer','LAME'],[
          ['Entry','<span class="v1">BE (Hons)</span>, 4 yrs, EA-accredited','<span class="v3">Apprenticeship</span> Cert IV Aeroskills'],
          ['Credential','CPEng / NER registration','CASA Part 66 licence + type ratings'],
          ['Main work','Design, analysis, certification, management','Inspect, repair, certify release to service'],
          ['Ongoing','CPD (continuing professional development)','Recurrent training, new type ratings'] ]),
        trap:'<b>Trap:</b> “analyse” means show the <b>relationship</b>: e.g. global demand for pilots/engineers and defence projects create prospects, <i>but</i> the industry is cyclical (e.g. COVID-19 collapse in 2020) — give both sides.',
        check:{ q:'Analyse the training requirements and career prospects for a graduate aeronautical engineer in Australia. <i>(4 marks)</i>', marks:4,
          steps:['Training: 4-year Engineers Australia-accredited BE (Hons) in aeronautical/aerospace engineering, then a graduate program; CPEng after ~5 years of supervised practice; CPD throughout career.',
                 'Prospects: Defence acquisitions (e.g. Ghost Bat, F-35 sustainment), airline maintenance, manufacturing of composite parts, growing space sector.',
                 'Relationship: rapid technological change (composites, UAVs, electric aircraft) means continual retraining is required to stay employable.',
                 'Judgement: prospects are strong but cyclical — sensitive to fuel prices, pandemics and defence budgets; skills transfer to other engineering fields.'],
          criteria:[['Describes the formal training pathway',1],['Identifies specific career opportunities',1],['Relates training/CPD to technological change',1],['Provides a judgement on prospects (positive and negative)',1]] } },

      { id:'e3a-t1-4', title:'Health, safety, legal and ethical issues',
        syllabus:'health and safety issues; legal and ethical implications',
        intuition:'<p>Engineers manage <b>risk = likelihood × consequence</b>. In aviation the consequence of failure is catastrophic, so the law (CASA, WHS Act) and professional ethics (Engineers Australia Code) demand that likelihood be pushed extremely low — and that engineers speak up when it isn’t.</p>',
        visual:{ init:function(root,H){ H=fast(H);
          var W=720,Hh=330,s=H.svg(root,W,Hh); bg(H,s,W,Hh); var g=H.svgEl(s,'g'); var c=H.controls(root), ro=H.readout(root);
          var sL=H.slider(c,{label:'<span class="v1">Likelihood</span>',min:1,max:5,step:1,value:2,color:H.colors.c1,onInput:draw});
          var sC=H.slider(c,{label:'<span class="v4">Consequence</span>',min:1,max:5,step:1,value:5,color:H.colors.c4,onInput:draw});
          var hz=[['Fuel-tank entry (confined space, vapours)','WHS: permits, gas testing, ventilation, standby person'],['Noise from engine runs','Hearing protection, exclusion zones'],['Composite dust / solvents','Extraction, respirators, SDS'],['Working at height on wings','Fall-arrest, platforms'],['Skipping an inspection to meet a deadline','Legal breach of CASA regs + ethical failure — report it']];
          var hzT=H.toggle(c,{label:'Example hazard',options:hz.map(function(h,i){return {value:i,label:String(i+1)};}),value:0,onChange:draw});
          var Ln=['Rare','Unlikely','Possible','Likely','Almost certain'], Cn=['Insignificant','Minor','Moderate','Major','Catastrophic'];
          function lvl(r){ return r>=15?['Extreme',H.colors.bad]:r>=8?['High',H.colors.c2]:r>=4?['Medium',H.colors.warn]:['Low',H.colors.good]; }
          function draw(){ H.clear(g); var x0=150,y0=30,cs=54;
            for (var i=0;i<5;i++) for (var j=0;j<5;j++){ var L=5-i, C=j+1, r=L*C, lv=lvl(r);
              H.svgEl(g,'rect',{x:x0+j*cs,y:y0+i*cs,width:cs-3,height:cs-3,fill:lv[1],opacity:(L===sL.value&&C===sC.value)?1:0.25,rx:4});
              tx(H,g,x0+j*cs+cs/2-1,y0+i*cs+cs/2+4,String(r),H.colors.fg,12,'middle'); }
            for (i=0;i<5;i++){ tx(H,g,x0-8,y0+i*cs+cs/2+4,Ln[4-i],H.colors.c1,11,'end'); tx(H,g,x0+i*cs+cs/2,y0+5*cs+16,Cn[i],H.colors.c4,10,'middle'); }
            tx(H,g,x0+135,y0+5*cs+36,'Consequence →',H.colors.c4,12,'middle');
            var r=sL.value*sC.value, lv=lvl(r);
            rect(H,g,460,40,240,120,lv[1],'#141c2a',10,2.2);
            tx(H,g,580,80,'Risk = '+sL.value+' × '+sC.value+' = '+r,H.colors.fg,16,'middle',700);
            tx(H,g,580,115,lv[0].toUpperCase()+' RISK',lv[1],20,'middle',700);
            var h=hz[hzT.value];
            tx(H,g,460,195,'Hazard: ',H.colors.muted,12);
            var words=(h[0]+' → '+h[1]).split(' '), ln='', yy=215; words.forEach(function(w){ if ((ln+w).length>34){ tx(H,g,460,yy,ln,H.colors.fg2,12); yy+=17; ln=''; } ln+=w+' '; }); tx(H,g,460,yy,ln,H.colors.fg2,12);
            ro.innerHTML='<b>Hierarchy of control:</b> eliminate → substitute → isolate → engineering controls → administrative → PPE.\n<b>Legal:</b> Civil Aviation Act 1988 &amp; CASR (CASA), WHS Act 2011, ATSB no-blame investigation, product liability.\n<b>Ethical:</b> Engineers Australia Code of Ethics — demonstrate integrity, practise competently, exercise leadership, promote sustainability.'; }
          draw(); } },
        formula:'<div class="eq"><span class="e">Risk = <span class="v1">likelihood</span> × <span class="v4">consequence</span></span></div>'+tbl(['Area','Key instruments'],[['Legal','CASA regulations (CASR), WHS Act 2011, ATSB investigations, product liability'],['Ethical','Engineers Australia Code of Ethics; whistle-blowing; safety over profit (e.g. Boeing 737 MAX MCAS lessons)'],['Health &amp; safety','Hazards: fuel vapour, noise, chemicals, heights, fatigue of crew &amp; maintainers']]),
        trap:'<b>Trap:</b> don’t blur <b>legal</b> (what the law/regulator requires, with penalties) and <b>ethical</b> (what the professional code requires even when not illegal). Exams reward separating them explicitly.',
        check:{ q:'With reference to an example, explain the legal and ethical implications for an aeronautical engineer who discovers that a design flaw has been hidden to meet a delivery deadline. <i>(4 marks)</i>', marks:4,
          steps:['Legal: aircraft must be certified as meeting airworthiness standards (CASA/FAA). Concealing a flaw breaches regulations and may lead to criminal charges, fines and civil liability for deaths/injury.',
                 'Ethical: the Engineers Australia Code requires integrity and putting public safety first — the engineer must report the flaw, escalating to the regulator if management will not act.',
                 'Example: Boeing 737 MAX MCAS — single-sensor dependence and limited disclosure contributed to two crashes (2018, 2019), worldwide grounding and billions in penalties.',
                 'Implication: loss of life, loss of public trust, professional deregistration; reinforces need for transparent safety culture.'],
          criteria:[['Explains a legal implication',1],['Explains an ethical implication with reference to a code',1],['Uses a relevant example',1],['Clearly distinguishes legal from ethical / links cause and effect',1]] } }
      ]},

    /* ================= HISTORY ================= */
    { id:'e3a-t2', title:'Historical and societal influences',
      iq:'Focus: How has flight developed, and how has it changed people’s lives, safety and the environment?',
      points:[
      { id:'e3a-t2-1', title:'Historical developments in aeronautics',
        syllabus:'historical developments in aeronautical engineering',
        intuition:'<p>Each era of flight was unlocked by a new <b>material</b> or <b>power source</b>: wood and fabric with light petrol engines, aluminium monocoques, then the jet engine and finally composites and computers. Many safety lessons were learned the hard way (e.g. the Comet fatigue failures).</p>',
        visual:{ init:function(root,H){ H=fast(H); timeline(root,H,[
          {y:1783,t:'Montgolfier hot-air balloon',d:'First crewed flight — lighter-than-air (buoyancy), no control of direction.'},
          {y:1853,t:'Cayley glider',d:'George Cayley separated lift, thrust and drag — the fixed-wing concept; crewed glider flight.'},
          {y:1894,t:'Hargrave box kite',d:'Lawrence Hargrave (Sydney) lifts himself with stacked box kites; his curved-wing research was shared freely and influenced early aviators.'},
          {y:1903,t:'Wright Flyer',d:'First sustained, controlled, powered flight: wing-warping for roll control, own light petrol engine and efficient propellers.'},
          {y:1919,t:'Alcock & Brown',d:'First non-stop transatlantic flight (Vickers Vimy).'},
          {y:1935,t:'DC-3 all-metal airliner',d:'Stressed-skin aluminium monocoque; made passenger airlines profitable.'},
          {y:1939,t:'First jet aircraft',d:'Heinkel He 178 flies on a turbojet; Whittle’s engine flies in 1941.'},
          {y:1947,t:'Sound barrier broken',d:'Bell X-1 rocket plane exceeds Mach 1.'},
          {y:1952,t:'de Havilland Comet',d:'First jet airliner. 1954 crashes from metal fatigue at window corners → rounded windows, fatigue testing, fail-safe design.'},
          {y:1970,t:'Boeing 747',d:'High-bypass turbofans and wide body — mass, affordable long-haul travel.'},
          {y:1976,t:'Concorde service',d:'Supersonic passenger travel (Mach 2) — limited by sonic boom, noise and fuel cost; retired 2003.'},
          {y:1988,t:'Airbus A320 fly-by-wire',d:'First digital fly-by-wire airliner in service with envelope protection.'},
          {y:2011,t:'Boeing 787',d:'~50% composite airframe, electric systems, ~20% lower fuel burn.'}
        ],{y0:1775,y1:2030,h:230}); } },
        formula:tbl(['Era','Key enabling technology'],[['1900–1930','Light <span class="v2">petrol engines</span>, wood/fabric biplanes'],['1930–1950','<span class="v1">Aluminium</span> monocoque, retractable gear'],['1950–1980','<span class="v2">Jet / turbofan</span> engines, pressurised cabins, fatigue design'],['1980–now','<span class="v3">Composites</span>, fly-by-wire, GPS, CFD']]),
        trap:'<b>Trap:</b> history questions are marked on <b>cause → effect</b>: name the development, the engineering change that enabled it, AND its effect on society. A list of dates scores poorly.',
        check:{ q:'Explain how the failures of the de Havilland Comet influenced aircraft design. <i>(3 marks)</i>', marks:3,
          steps:['Cause: repeated pressurisation cycles produced fatigue cracks initiating at stress concentrations at the corners of square windows/openings, leading to explosive decompression (1954).',
                 'Design response: rounded windows and openings to reduce stress concentration; full-scale fatigue testing (water-tank pressurisation tests).',
                 'Philosophy: fail-safe / damage-tolerant structures with crack stoppers and scheduled inspection (NDT) became standard.'],
          criteria:[['Identifies metal fatigue at stress concentrations as the cause',1],['Describes a specific design change',1],['Explains the broader change in design philosophy / testing',1]] } },

      { id:'e3a-t2-2', title:'Flight in Australia and its effect on people’s lives',
        syllabus:'the effects of aeronautical innovation on people’s lives and living standards — research the history of flight in Australia and understand the way it has impacted on people’s lives',
        intuition:'<p>In a huge, sparsely-populated country, aircraft shrank distance: the Sydney–London trip fell from <b>weeks by ship to about a day</b>. Flight brought medical care to the outback, opened tourism and freight, and connected Australia to the world.</p>',
        visual:{ init:function(root,H){ H=fast(H);
          var ev=[
            {y:1919,t:'Ross & Keith Smith',h:28*24,d:'England–Australia in a Vickers Vimy: ~28 days. Won the £10 000 government prize.'},
            {y:1920,t:'Qantas founded',h:28*24,d:'Queensland and Northern Territory Aerial Services founded in Winton — mail and passengers to remote towns.'},
            {y:1928,t:'Flying Doctor & Southern Cross',h:15.5*24,d:'John Flynn’s Aerial Medical Service (RFDS) from Cloncurry; Kingsford Smith first trans-Pacific flight; Hinkler solo England–Australia in 15.5 days.'},
            {y:1935,t:'Kangaroo Route airmail/passengers',h:12.5*24,d:'Qantas/Imperial Airways Brisbane–London: ~12.5 days with many stops.'},
            {y:1947,t:'Constellation',h:4*24,d:'Pressurised Lockheed Constellation Sydney–London ~4 days.'},
            {y:1958,t:'Black box (David Warren)',h:3*24,d:'Australian David Warren (ARL Melbourne) demonstrates the flight data/cockpit voice recorder — now mandatory worldwide.'},
            {y:1959,t:'Boeing 707 jets',h:34,d:'Jet travel Sydney–London ~34 h: overseas travel becomes possible for ordinary people.'},
            {y:1971,t:'Boeing 747',h:26,d:'Wide-body jets cut fares; mass tourism and migration; air freight of fresh produce.'},
            {y:1989,t:'747-400 non-stop record',h:20.15,d:'Qantas delivery flight London–Sydney non-stop in 20 h 09 min.'},
            {y:2018,t:'787 Perth–London non-stop',h:17.3,d:'First direct scheduled flight Australia–Europe (~17 h).'}];
          timeline(root,H,ev,{y0:1915,y1:2025,h:330,extra:function(g,idx,X){
            tx(H,g,40,135,'Journey time England ↔ Australia (log scale)',H.colors.muted,12);
            ev.forEach(function(e,i){ if (i>idx) return; var hgt=Math.log10(e.h)/Math.log10(800)*150; var on=i===idx;
              H.svgEl(g,'rect',{x:X(e.y)-6,y:310-hgt,width:12,height:hgt,fill:on?H.colors.c5:H.colors.c2,opacity:on?1:0.55,rx:2}); });
            var e=ev[idx]; tx(H,g,700,160,(e.h>=48?(e.h/24).toFixed(1)+' days':e.h.toFixed(1)+' h'),H.colors.c5,22,'end',700);
            tx(H,g,700,180,'(ship ≈ 6 weeks)',H.colors.muted,11,'end'); }}); } },
        formula:tbl(['Impact area','Effect on people’s lives'],[['<span class="v1">Health</span>','RFDS (1928) — medical care for remote communities'],['<span class="v2">Travel time</span>','28 days (1919) → ~17–22 h today: tourism, migration, family links'],['<span class="v3">Economy</span>','Air freight, mining FIFO workforce, tourism jobs'],['<span class="v5">Safety</span>','Black box (Warren, 1958); Qantas strong safety record']]),
        trap:'<b>Trap:</b> “impacted on people’s lives” — give <b>specific Australian</b> examples (RFDS, Qantas, Warren’s black box, FIFO mining), not generic global ones, and include a negative (noise, emissions, Sydney airport curfew/community opposition).',
        check:{ q:'Explain TWO ways in which aviation has impacted on the lives of people living in remote parts of Australia. <i>(4 marks)</i>', marks:4,
          steps:['Health: the Royal Flying Doctor Service (John Flynn, 1928) provides emergency evacuation and clinics, so people in remote areas get timely medical care — reducing mortality and isolation.',
                 'Transport and economy: regional airlines and fly-in fly-out (FIFO) operations allow mining and pastoral industries to operate; mail, fresh goods and parts arrive in hours not weeks.',
                 'Each impact linked to aircraft capability: speed and range over long distances with minimal ground infrastructure (an airstrip only).',
                 'Social: education (School of the Air was radio-based but aviation enabled visits), tourism to remote areas creating local employment.'],
          criteria:[['Identifies first impact with an Australian example',1],['Explains first impact (cause → effect)',1],['Identifies second impact',1],['Explains second impact',1]] } },

      { id:'e3a-t2-3', title:'Environmental implications of flight',
        syllabus:'environmental implications of flight',
        intuition:'<p>Every kilogram of jet fuel burned makes about <b>3.16 kg of CO₂</b>, plus NOₓ, water vapour (contrails) and noise. Aviation’s fix is to burn less fuel per passenger: lighter structures, better engines, higher load factors and sustainable fuels.</p>',
        visual:{ init:function(root,H){ H=fast(H);
          var W=720,Hh=300,s=H.svg(root,W,Hh); bg(H,s,W,Hh); var g=H.svgEl(s,'g'); var c=H.controls(root), ro=H.readout(root);
          var sF=H.slider(c,{label:'<span class="v2">Fuel</span>',min:2000,max:60000,step:500,value:18000,unit:'kg',color:H.colors.c2,onInput:draw});
          var sP=H.slider(c,{label:'<span class="v1">Pax</span>',min:20,max:450,step:5,value:180,color:H.colors.c1,onInput:draw});
          var sD=H.slider(c,{label:'<span class="v3">Dist.</span>',min:300,max:15000,step:100,value:1500,unit:'km',color:H.colors.c3,onInput:draw});
          var sS=H.slider(c,{label:'<span class="v6">SAF</span>',min:0,max:100,step:5,value:0,unit:'%',color:H.colors.c6,onInput:draw});
          function draw(){ H.clear(g);
            var co2=sF.value*3.16, net=co2*(1-0.8*sS.value/100), ppk=net*1000/(sP.value*sD.value);
            tx(H,g,20,28,'CO₂ = 3.16 × fuel mass   (SAF lifecycle reduction up to ~80%)',H.colors.fg2,13);
            // bars
            var sc=260/(60000*3.16);
            H.svgEl(g,'rect',{x:40,y:60,width:Math.max(2,sF.value*260/60000),height:26,fill:H.colors.c2,rx:4}); tx(H,g,40,52,'fuel '+H.fmt(sF.value/1000,3)+' t',H.colors.c2,12);
            H.svgEl(g,'rect',{x:40,y:115,width:Math.max(2,co2*sc),height:26,fill:H.colors.c4,rx:4}); tx(H,g,40,107,'CO₂ (fossil) '+H.fmt(co2/1000,3)+' t',H.colors.c4,12);
            H.svgEl(g,'rect',{x:40,y:170,width:Math.max(2,net*sc),height:26,fill:H.colors.c6,rx:4}); tx(H,g,40,162,'net lifecycle CO₂ '+H.fmt(net/1000,3)+' t',H.colors.c6,12);
            // gauge per pkm
            var gx=520,gy=200,r=110, f=H.clamp(ppk/400,0,1), a=Math.PI*(1-f);
            H.svgEl(g,'path',{d:'M'+(gx-r)+','+gy+' A'+r+','+r+' 0 0 1 '+(gx+r)+','+gy,fill:'none',stroke:H.colors.line2,'stroke-width':14});
            H.svgEl(g,'path',{d:'M'+(gx-r)+','+gy+' A'+r+','+r+' 0 0 1 '+(gx+r*Math.cos(a))+','+(gy-r*Math.sin(a)),fill:'none',stroke:f<0.3?H.colors.good:f<0.6?H.colors.warn:H.colors.bad,'stroke-width':14});
            tx(H,g,gx,gy-20,H.fmt(ppk,3),H.colors.fg,26,'middle',700); tx(H,g,gx,gy+2,'g CO₂ per passenger-km',H.colors.fg2,12,'middle');
            tx(H,g,gx-r,gy+22,'0',H.colors.muted,11,'middle'); tx(H,g,gx+r,gy+22,'400',H.colors.muted,11,'middle');
            tx(H,g,20,250,'Other impacts: NOₓ at altitude, contrails/cirrus (warming), noise near airports, land use, end-of-life aircraft.',H.colors.muted,12);
            ro.innerHTML='CO₂ = 3.16 × '+sF.value+' kg = <b>'+H.fmt(co2,4)+' kg</b>\nper passenger-km = '+H.fmt(net,4)+' / ('+sP.value+' × '+sD.value+') = <b>'+H.fmt(ppk,3)+' g/pkm</b>'; }
          draw(); } },
        formula:'<div class="eq"><span class="e"><span class="v4">m<sub>CO₂</sub></span> = 3.16 × <span class="v2">m<sub>fuel</sub></span></span><span class="e">intensity = <span class="frac"><span><span class="v4">m<sub>CO₂</sub></span></span><span><span class="v1">passengers</span> × <span class="v3">distance</span></span></span></span></div><ul class="vars"><li><b class="v2">m<sub>fuel</sub></b> jet fuel burned (kg)</li><li><b class="v4">m<sub>CO₂</sub></b> CO₂ produced (kg)</li><li><b class="v1">passengers</b> load (more seats filled → lower intensity)</li><li><b class="v3">distance</b> km flown</li></ul>',
        trap:'<b>Trap:</b> burning fuel produces <i>more</i> mass of CO₂ than the fuel (carbon picks up oxygen from the air) — students who say “less than the fuel” lose the mark. Also mention non-CO₂ effects (NOₓ, contrails, noise).',
        check:{ q:'A 180-seat airliner, fully loaded, burns 18 000 kg of jet fuel on a 1500 km flight. Each kilogram of fuel produces 3.16 kg of CO₂.<br>(a) Calculate the CO₂ emitted per passenger-kilometre. (2 marks)<br>(b) Outline TWO engineering strategies to reduce this figure. (2 marks)', marks:4,
          steps:['m<sub>CO₂</sub> = 3.16 × 18 000 = 56 880 kg',
                 'per passenger-km = 56 880 / (180 × 1500) = 56 880 / 270 000 = 0.211 kg = <b>211 g CO₂/pkm</b>',
                 'Strategy 1: lighter airframe (CFRP composites) or winglets → less lift/drag required → less fuel.',
                 'Strategy 2: higher-bypass/geared turbofans for higher propulsive efficiency, or sustainable aviation fuel to cut lifecycle CO₂.'],
          criteria:[['Calculates total CO₂ correctly',1],['Calculates 0.211 kg (211 g) per passenger-km with units',1],['Outlines first valid strategy',1],['Outlines second valid strategy',1]] } },

      { id:'e3a-t2-4', title:'Safety issues related to flight',
        syllabus:'examine safety issues related to flight and flying',
        intuition:'<p>Aviation is safe because no single failure is allowed to cause an accident: there are <b>layers of defence</b> (design redundancy, maintenance, crew training, air-traffic control). An accident happens only when the “holes” in every layer line up — the Swiss-cheese model.</p>',
        visual:{ init:function(root,H){ H=fast(H);
          var W=720,Hh=300,s=H.svg(root,W,Hh); bg(H,s,W,Hh); var g=H.svgEl(s,'g'); var c=H.controls(root), ro=H.readout(root);
          var layers=[['Design redundancy','c1'],['Maintenance & NDT','c3'],['Crew training & CRM','c5'],['ATC & procedures','c6']];
          var sl=layers.map(function(L,i){ return H.slider(c,{label:'<span class="v'+(['1','3','5','6'][i])+'">P'+(i+1)+'</span>',min:-5,max:-1,step:1,value:-3,fmt:function(v){return '10'+H.sup(v);},color:H.colors[L[1]],onInput:draw}); });
          var t0=0;
          function draw(){ H.clear(g); var P=1;
            layers.forEach(function(L,i){ var x=150+i*130, p=Math.pow(10,sl[i].value); P*=p;
              H.svgEl(g,'path',{d:'M'+x+',40 L'+(x+40)+',60 L'+(x+40)+',250 L'+x+',230 Z',fill:H.colors[L[1]],opacity:0.35,stroke:H.colors[L[1]]});
              var holes=6+sl[i].value; // more holes for higher P
              for (var k=0;k<Math.max(1,holes*2);k++){ var hy=60+((k*53+i*31)%160); H.svgEl(g,'ellipse',{cx:x+20,cy:hy+10*(k%2),rx:8,ry:6+holes*1.5,fill:'#0f141d'}); }
              tx(H,g,x+20,275,L[0],H.colors[L[1]],11,'middle'); });
            H.arrow(g,40,140,690,140,H.colors.bad,2,{dash:'6 5'}); tx(H,g,40,128,'hazard',H.colors.bad,12); tx(H,g,690,128,'accident',H.colors.bad,12,'end');
            tx(H,g,360,24,'P(accident) = product of independent layer failures = '+H.fmt(P,2),H.colors.fg,14,'middle',700);
            ro.innerHTML='P(all layers fail) = '+sl.map(function(x){return '10'+H.sup(x.value);}).join(' × ')+' = <b>'+H.fmt(P,2)+'</b>\nCertification target for a catastrophic failure condition: ≤ 10⁻⁹ per flight hour.\nIssues: bird strike, icing, fatigue cracking, human error/fatigue, maintenance error, CFIT, turbulence, security.'; }
          draw(); } },
        formula:'<div class="eq"><span class="e">P<sub>accident</sub> = <span class="v1">P<sub>1</sub></span> × <span class="v3">P<sub>2</sub></span> × <span class="v5">P<sub>3</sub></span> × <span class="v6">P<sub>4</sub></span></span></div><ul class="vars"><li><b class="v1">P<sub>1</sub></b> design/redundant systems fail</li><li><b class="v3">P<sub>2</sub></b> maintenance misses fault</li><li><b class="v5">P<sub>3</sub></b> crew fails to manage it</li><li><b class="v6">P<sub>4</sub></b> ATC/procedures fail</li></ul>',
        trap:'<b>Trap:</b> redundancy only multiplies probabilities if the systems are <b>independent</b>. A common cause (same sensor, same software, same maintenance error on both engines) defeats it — e.g. the 737 MAX relied on one AoA sensor.',
        check:{ q:'An aircraft’s flight-control computer system has three independent channels, each with a probability of failure of 1 × 10⁻³ per flight hour.<br>(a) Calculate the probability that all three fail in the same hour. (2 marks)<br>(b) Explain why the independence of the channels is critical to flight safety. (2 marks)', marks:4,
          steps:['P = (1 × 10⁻³)³ = <b>1 × 10⁻⁹ per flight hour</b> — meets the “extremely improbable” certification target.',
                 'Showing working: 10⁻³ × 10⁻³ × 10⁻³ = 10⁻⁹.',
                 'Probabilities only multiply if failures are independent; a common-mode failure (shared power supply, same software bug, single sensor input) could fail all three at once.',
                 'So designers use dissimilar hardware/software, separate power and wiring routes, so the real probability approaches 10⁻⁹.'],
          criteria:[['Correct method (multiplying probabilities)',1],['Correct answer 1 × 10⁻⁹ per flight hour',1],['Explains that multiplication requires independence',1],['Gives an example of common-mode failure / dissimilar redundancy',1]] } }
      ]},

    /* ================= MECHANICS & HYDRAULICS ================= */
    { id:'e3a-t3', title:'Flight mechanics, Bernoulli and bending',
      iq:'Focus: How do lift, weight, thrust and drag, Bernoulli’s principle and bending stress explain how aircraft fly and how airframes are loaded?',
      points:[
      { id:'e3a-t3-1', title:'Four forces in steady level flight and climb',
        syllabus:'fundamental flight mechanics; relationship between lift, thrust, weight and drag — apply mathematical and graphical methods to solve flight-related problems',
        intuition:'<p>In <b>steady</b> flight (constant velocity) the four forces are in equilibrium, so their vector diagram closes. In a straight climb, weight is no longer opposite lift: part of it (<i>W</i> sin γ) acts backwards along the flight path, so the engines must supply drag <i>plus</i> that component.</p>',
        visual:{ init:function(root,H){ H=fast(H);
          var W=720,Hh=380,s=H.svg(root,W,Hh); bg(H,s,W,Hh); var g=H.svgEl(s,'g'); var c=H.controls(root), ro=H.readout(root);
          var sm=H.slider(c,{label:'Mass m',min:20,max:400,step:5,value:70,unit:'t',onInput:draw});
          var sg=H.slider(c,{label:'Climb angle γ',min:0,max:15,step:0.5,value:5,unit:'°',onInput:draw});
          var sr=H.slider(c,{label:'L/D ratio',min:6,max:20,step:0.5,value:15,onInput:draw});
          function draw(){ H.clear(g);
            var m=sm.value*1000, gm=sg.value*D2R, Wt=m*g0, L=Wt*Math.cos(gm), Dr=L/sr.value, T=Dr+Wt*Math.sin(gm);
            var cx=250, cy=200, k=130/Wt;
            line(H,g,cx-200*Math.cos(gm),cy+200*Math.sin(gm),cx+200*Math.cos(gm),cy-200*Math.sin(gm),H.colors.muted,1,'6 5');
            line(H,g,cx-200,cy,cx+200,cy,H.colors.line2,1,'2 6');
            tx(H,g,cx+160,cy-200*Math.sin(gm)*0.8-10,'flight path',H.colors.muted,11);
            plane(H,g,cx,cy,sg.value,0.85);
            var ux=Math.cos(gm), uy=-Math.sin(gm), nx=-Math.sin(gm), ny=-Math.cos(gm);
            var Ts=Math.max(T*k*2.5,14), Ds=Math.max(Dr*k*2.5,14);
            H.arrow(g,cx,cy,cx+nx*L*k,cy+ny*L*k,H.colors.c1,3.2,{label:'L'});
            H.arrow(g,cx,cy,cx,cy+Wt*k,H.colors.c4,3.2,{label:'W'});
            H.arrow(g,cx+ux*60,cy+uy*60,cx+ux*(60+Ts),cy+uy*(60+Ts),H.colors.c3,3.2,{label:'T'});
            H.arrow(g,cx-ux*60,cy-uy*60,cx-ux*(60+Ds),cy-uy*(60+Ds),H.colors.c2,3.2,{label:'D',dx:-16});
            if (sg.value>0){ H.svgEl(g,'path',{d:'M'+(cx+90)+','+cy+' A90,90 0 0 0 '+(cx+90*ux)+','+(cy+90*uy),fill:'none',stroke:H.colors.c5,'stroke-width':1.4}); tx(H,g,cx+96,cy-6,'γ',H.colors.c5,14); }
            // weight components (dashed)
            var Wc=Wt*Math.cos(gm)*k, Ws=Wt*Math.sin(gm)*k*2.5;
            H.arrow(g,cx+24,cy,cx+24-nx*Wc,cy-ny*Wc,H.colors.c4,1.6,{dash:'5 4',label:'W cos γ',dx:8,dy:14});
            if (sg.value>0) H.arrow(g,cx-ux*60,cy-uy*60+26,cx-ux*(60+Ws),cy-uy*(60+Ws)+26,H.colors.c4,1.6,{dash:'5 4',label:'W sin γ',dx:-50,dy:18});
            rect(H,g,500,40,205,120,H.colors.line2,'#121a27',8,1);
            tx(H,g,512,64,'Along path:  T = D + W sin γ',H.colors.c3,12.5); tx(H,g,512,88,'Perpendicular:  L = W cos γ',H.colors.c1,12.5);
            tx(H,g,512,112,'ΣF = 0 → constant velocity',H.colors.good,12.5); tx(H,g,512,136,'(T, D, W sin γ drawn ×2.5)',H.colors.muted,11);
            ro.innerHTML='W = mg = '+H.fmt(Wt/1000,4)+' kN\nL = W cos γ = <b>'+H.fmt(L/1000,4)+' kN</b>\nD = L ÷ (L/D) = '+H.fmt(Dr/1000,3)+' kN\nT = D + W sin γ = <b>'+H.fmt(T/1000,4)+' kN</b>   (T/W = '+H.fmt(T/Wt,3)+')'; }
          draw(); } },
        formula:'<div class="eq"><span class="e">Level: <span class="v1">L</span> = <span class="v4">W</span>, <span class="v3">T</span> = <span class="v2">D</span></span><span class="e">Climb: <span class="v1">L</span> = <span class="v4">W</span> cos γ</span><span class="e"><span class="v3">T</span> = <span class="v2">D</span> + <span class="v4">W</span> sin γ</span><span class="e">ΣF<sub>x</sub> = 0, ΣF<sub>y</sub> = 0</span></div><ul class="vars"><li><b class="v1">L</b> lift ⟂ flight path (N)</li><li><b class="v4">W</b> weight = mg, vertically down (N)</li><li><b class="v3">T</b> thrust along flight path (N)</li><li><b class="v2">D</b> drag opposite flight path (N)</li><li><b class="v5">γ</b> climb angle</li></ul>',
        trap:'<b>Trap:</b> in a steady climb lift is <b>less than</b> weight (L = W cos γ), not greater — the extra “up” comes from the thrust component. And “steady” means ΣF = 0, so don’t add an acceleration term.',
        check:{ q:'A 70 t airliner climbs at a constant speed on a straight flight path inclined at 5° to the horizontal. The drag is 60 kN. Take g = 9.8 m s⁻².<br>Draw a free-body diagram and calculate the lift and thrust. <i>(4 marks)</i>', marks:4,
          steps:['W = mg = 70 000 × 9.8 = 686 000 N = 686 kN',
                 'Perpendicular to path: L = W cos 5° = 686 × 0.9962 = <b>683 kN</b>',
                 'Along path: T = D + W sin 5° = 60 + 686 × 0.08716 = 60 + 59.8 = <b>120 kN</b> (119.8 kN)',
                 'FBD: L ⟂ path, T along path, D opposite path, W vertically down; constant velocity ⇒ ΣF = 0.'],
          criteria:[['Correct FBD with all four forces in correct directions',1],['Calculates weight',1],['Calculates lift using W cos γ',1],['Calculates thrust using D + W sin γ with units',1]],
          visual:{ init:function(root,H){ H=fast(H); var s=H.svg(root,560,300); bg(H,s,560,300); var g=H.svgEl(s,'g'); var gm=5*D2R, cx=260, cy=160, ux=Math.cos(gm), uy=-Math.sin(gm);
            line(H,g,cx-220*ux,cy-220*uy,cx+220*ux,cy+220*uy,H.colors.muted,1,'6 5'); plane(H,g,cx,cy,5,0.7);
            H.arrow(g,cx,cy,cx-Math.sin(gm)*120,cy-Math.cos(gm)*120,H.colors.c1,3,{label:'L = 683 kN'});
            H.arrow(g,cx,cy,cx,cy+120,H.colors.c4,3,{label:'W = 686 kN'});
            H.arrow(g,cx+ux*70,cy+uy*70,cx+ux*150,cy+uy*150,H.colors.c3,3,{label:'T = 120 kN',dy:-12});
            H.arrow(g,cx-ux*70,cy-uy*70,cx-ux*130,cy-uy*130,H.colors.c2,3,{label:'D = 60 kN',dx:-60,dy:-10}); tx(H,g,cx+100,cy+8,'5°',H.colors.c5,13); } } } },

      { id:'e3a-t3-2', title:'Aerofoil: lift, drag, L/D and angle of attack',
        syllabus:'lift to drag ratio; effect of angle of attack — apply mathematical and graphical methods to solve flight-related problems',
        intuition:'<p>Tilting the wing (angle of attack α) turns more air downward, so lift grows almost linearly with α — until about <b>15°</b>, when the airflow can no longer follow the curved upper surface, it <b>separates</b> and lift collapses (stall) while drag soars. Lift also grows with the <b>square of airspeed</b>.</p>',
        visual:{ init:function(root,H){ H=fast(H);
          var cv=H.canvas(root,720,380), ctx=cv.ctx, c=H.controls(root), ro=H.readout(root);
          var sa=H.slider(c,{label:'Angle of attack <span class="v5">α</span>',min:-4,max:20,step:0.5,value:5,unit:'°',color:H.colors.c5});
          var sv=H.slider(c,{label:'Airspeed <span class="v3">v</span>',min:20,max:80,step:1,value:50,unit:'m/s',color:H.colors.c3});
          var S=16.2, rho=1.225;
          H.loop(root,function(t){
            cv.clear(); var a=sa.value, v=sv.value, CL=CLof(a), CD=CDof(a), q=0.5*rho*v*v, L=q*S*CL, Dd=q*S*CD, stall=a>15;
            var cx=250, cy=200, ch=280, ar=a*D2R;
            // streamlines
            for (var k=-5;k<=5;k++){ if (k===0) continue; var y0=cy+k*26, up=k<0;
              ctx.beginPath(); ctx.strokeStyle='rgba(120,150,190,0.35)'; ctx.lineWidth=1;
              var pts=[];
              for (var x=20;x<=470;x+=6){ var dx=(x-cx)/ (ch*0.55), bump=Math.exp(-dx*dx), infl=Math.exp(-Math.abs(k)/2.5);
                var y=y0 + (up?-1:1)*bump*18*infl + (x-cx)*Math.tan(ar)*bump*infl*0.9;
                if (x>cx+ch*0.45) y += Math.min(CL,1.7)*infl*(x-cx-ch*0.45)*0.12;
                if (stall && up && x>cx-20 && Math.abs(k)<=2) y += Math.sin(x*0.15+t*8+k)*6*(a-15)/5*Math.min(1,(x-cx+20)/80);
                pts.push([x,y]); if (x===20) ctx.moveTo(x,y); else ctx.lineTo(x,y); }
              ctx.stroke();
              var spd=v*(up?(1+0.25*Math.min(CL,1.7)*Math.exp(-Math.abs(k)/2)):(1-0.15*Math.min(CL,1.7)*Math.exp(-Math.abs(k)/2)));
              for (var d=0;d<4;d++){ var f=((t*spd*3/450)+d/4)%1, idx=Math.floor(f*(pts.length-1)), p=pts[idx]; ctx.fillStyle=up?H.colors.c1:H.colors.c6; ctx.beginPath(); ctx.arc(p[0],p[1],2.6,0,7); ctx.fill(); }
            }
            // aerofoil
            ctx.save(); ctx.translate(cx,cy); ctx.rotate(ar); ctx.beginPath();
            AF.forEach(function(p,i){ var X=(p[0]-0.25)*ch, Y=-p[1]*ch; if(i===0) ctx.moveTo(X,Y); else ctx.lineTo(X,Y); }); ctx.closePath();
            ctx.fillStyle='#22304a'; ctx.fill(); ctx.strokeStyle=H.colors.fg2; ctx.lineWidth=1.5; ctx.stroke();
            ctx.setLineDash([4,4]); ctx.strokeStyle=H.colors.c5; ctx.beginPath(); ctx.moveTo(-0.25*ch-20,0); ctx.lineTo(0.75*ch+30,0); ctx.stroke(); ctx.setLineDash([]); ctx.restore();
            ctx.strokeStyle=H.colors.muted; ctx.setLineDash([2,5]); ctx.beginPath(); ctx.moveTo(cx-120,cy); ctx.lineTo(cx+260,cy); ctx.stroke(); ctx.setLineDash([]);
            ctx.fillStyle=H.colors.c5; ctx.font='bold 13px system-ui'; ctx.fillText('α = '+a+'°',cx+215,cy+Math.tan(ar)*215-8);
            ctx.fillStyle=H.colors.muted; ctx.font='11px system-ui'; ctx.fillText('relative airflow →',20,30);
            // vectors from aerodynamic centre
            var Lp=Math.min(200,L/1000*4), Dp=Math.min(220,Dd/1000*4*10);
            H.ctxArrow(ctx,cx,cy,cx,cy-Lp,H.colors.c1,3.5,12); H.ctxArrow(ctx,cx,cy,cx+Dp,cy,H.colors.c2,3.5,12);
            ctx.font='bold 14px system-ui'; ctx.fillStyle=H.colors.c1; ctx.fillText('L',cx+8,cy-Lp+4); ctx.fillStyle=H.colors.c2; ctx.fillText('D (×10)',cx+Dp+6,cy+34);
            if (stall){ ctx.fillStyle=H.colors.bad; ctx.font='bold 18px system-ui'; ctx.fillText('STALL — flow separated',cx-90,60); }
            // CL-alpha plot
            var px=500, py=40, pw=200, ph=150; ctx.strokeStyle=H.colors.line2; ctx.strokeRect(px,py,pw,ph);
            var AX=function(al){return px+(al+4)/24*pw;}, AY=function(cl){return py+ph-(cl+0.4)/2.3*ph;};
            ctx.strokeStyle=H.colors.c1; ctx.lineWidth=2; ctx.beginPath(); for (var al=-4;al<=20;al+=0.5){ if(al===-4) ctx.moveTo(AX(al),AY(CLof(al))); else ctx.lineTo(AX(al),AY(CLof(al))); } ctx.stroke();
            ctx.strokeStyle=H.colors.c2; ctx.beginPath(); for (al=-4;al<=20;al+=0.5){ var ld=CLof(al)/CDof(al)/60; if(al===-4) ctx.moveTo(AX(al),AY(ld)); else ctx.lineTo(AX(al),AY(ld)); } ctx.stroke();
            ctx.strokeStyle=H.colors.muted; ctx.lineWidth=1; ctx.beginPath(); ctx.moveTo(AX(0),py); ctx.lineTo(AX(0),py+ph); ctx.moveTo(px,AY(0)); ctx.lineTo(px+pw,AY(0)); ctx.stroke();
            ctx.strokeStyle=H.colors.bad; ctx.setLineDash([3,3]); ctx.beginPath(); ctx.moveTo(AX(15),py); ctx.lineTo(AX(15),py+ph); ctx.stroke(); ctx.setLineDash([]);
            ctx.fillStyle=H.colors.c5; ctx.beginPath(); ctx.arc(AX(a),AY(CL),5,0,7); ctx.fill();
            ctx.font='11px system-ui'; ctx.fillStyle=H.colors.c1; ctx.fillText('C_L',px+4,py+12); ctx.fillStyle=H.colors.c2; ctx.fillText('L/D (scaled)',px+40,py+12); ctx.fillStyle=H.colors.muted; ctx.fillText('α: −4° … 20°   stall ≈15°',px,py+ph+14);
            // L/D bar
            var LD=CL/CD; ctx.fillStyle=H.colors.fg2; ctx.font='12px system-ui'; ctx.fillText('L/D = '+H.fmt(LD,3),px,py+ph+44);
            ctx.fillStyle=H.colors.c2; ctx.fillRect(px+80,py+ph+34,Math.max(1,LD/80*120),12);
            ctx.fillStyle=H.colors.fg2; ctx.fillText('supports m = L/g = '+H.fmt(L/g0,3)+' kg',px,py+ph+70);
            setH(ro,'q = ½ρv² = ½ × 1.225 × '+v+'² = '+H.fmt(q,4)+' Pa     S = 16.2 m²\nC<sub>L</sub> = '+CL.toFixed(2)+'   C<sub>D</sub> = '+CD.toFixed(3)+'\n<b>L = ½ρv²SC<sub>L</sub> = '+H.fmt(L/1000,3)+' kN</b>    D = ½ρv²SC<sub>D</sub> = '+H.fmt(Dd/1000,3)+' kN    L/D = '+H.fmt(CL/CD,3)+(stall?'\n⚠ α > 15°: boundary layer separates — C_L drops, C_D rises sharply':''));
          }); } },
        formula:'<div class="eq"><span class="e"><span class="v1">L</span> = ½ ρ <span class="v3">v</span><sup>2</sup> S <span class="v1">C<sub>L</sub></span></span><span class="e"><span class="v2">D</span> = ½ ρ <span class="v3">v</span><sup>2</sup> S <span class="v2">C<sub>D</sub></span></span><span class="e"><span class="frac"><span><span class="v1">L</span></span><span><span class="v2">D</span></span></span> = <span class="frac"><span><span class="v1">C<sub>L</sub></span></span><span><span class="v2">C<sub>D</sub></span></span></span></span></div><ul class="vars"><li><b class="v1">L, C<sub>L</sub></b> lift (N), lift coefficient (depends on <span class="v5">α</span>)</li><li><b class="v2">D, C<sub>D</sub></b> drag (N), drag coefficient</li><li><b>ρ</b> air density (1.225 kg m⁻³ at sea level)</li><li><b class="v3">v</b> true airspeed (m s⁻¹)</li><li><b>S</b> wing plan area (m²)</li><li><b class="v5">α</b> angle of attack (chord to relative airflow)</li></ul>',
        trap:'<b>Trap:</b> angle of attack is measured from the <b>relative airflow</b>, not the horizontal (that is pitch attitude). A wing can stall at any speed or attitude if α exceeds the critical angle. Also: doubling v gives <b>4×</b> lift, not 2×.',
        check:{ q:'A light aircraft has wing area 16.2 m² and flies at 55 m s⁻¹ in air of density 1.225 kg m⁻³. At this angle of attack C<sub>L</sub> = 0.80 and C<sub>D</sub> = 0.050.<br>(a) Calculate the lift and drag. (2 marks)<br>(b) Calculate the L/D ratio and the maximum mass that can be supported in level flight. (2 marks)<br>(c) State the effect on lift if airspeed is halved at the same α. (1 mark)', marks:5,
          steps:['½ρv²S = 0.5 × 1.225 × 55² × 16.2 = 0.6125 × 3025 × 16.2 = 30 016 N',
                 'L = 30 016 × 0.80 = <b>24.0 kN</b>;  D = 30 016 × 0.050 = <b>1.50 kN</b>',
                 'L/D = 24.0 / 1.50 = <b>16</b>',
                 'Level flight: L = W ⇒ m = L/g = 24 013 / 9.8 = <b>2.45 × 10³ kg</b>',
                 'L ∝ v², so halving v gives <b>¼ of the lift</b> (6.0 kN) — must increase α (toward stall) or descend.'],
          criteria:[['Correct lift with units',1],['Correct drag with units',1],['Correct L/D ratio',1],['Correct maximum mass',1],['States lift reduces to one quarter',1]] } },

      { id:'e3a-t3-3', title:'Bernoulli: venturi effect, lift and instruments',
        syllabus:'Bernoulli’s principle and its application to venturi effect, lift — outline Bernoulli’s principle as applied to instrumentation and lift',
        intuition:'<p>Along a streamline, a fluid that <b>speeds up loses static pressure</b> (energy is conserved). In a venturi the throat is narrower, so by continuity the flow must go faster there and its pressure drops. Over a wing the faster upper flow has lower pressure than the lower surface — a pressure difference that produces lift.</p>',
        visual:{ init:function(root,H){ H=fast(H);
          var W=720,Hh=340,s=H.svg(root,W,Hh); bg(H,s,W,Hh); var gS=H.svgEl(s,'g'), gD=H.svgEl(s,'g'); var c=H.controls(root), ro=H.readout(root);
          var sv=H.slider(c,{label:'Inlet speed <span class="v3">v₁</span>',min:0.5,max:3,step:0.1,value:2,unit:'m/s',color:H.colors.c3,onInput:stat});
          var sr=H.slider(c,{label:'Throat ratio <span class="v1">A₂/A₁</span>',min:0.3,max:1,step:0.05,value:0.5,color:H.colors.c1,onInput:stat});
          var rho=1000, p1h=1.6, cy=250, R1=50, vals={};
          function rad(x){ var r2=R1*Math.sqrt(sr.value); if (x<200) return R1; if (x<300) return R1+(r2-R1)*(1-Math.cos((x-200)/100*Math.PI))/2; if (x<380) return r2; if (x<520) return r2+(R1-r2)*(1-Math.cos((x-380)/140*Math.PI))/2; return R1; }
          function stat(){ H.clear(gS); var v1=sv.value, v2=v1/sr.value, dp=0.5*rho*(v2*v2-v1*v1), dh=dp/(rho*g0), h2=p1h-dh;
            vals={v1:v1,v2:v2};
            var top='',bot=''; for (var x=40;x<=680;x+=8){ top+=(x===40?'M':'L')+x+','+(cy-rad(x)); } for (x=680;x>=40;x-=8){ bot+='L'+x+','+(cy+rad(x)); }
            H.svgEl(gS,'path',{d:top+bot+'Z',fill:'rgba(80,140,255,0.12)',stroke:H.colors.fg2,'stroke-width':2});
            var sc=90; // px per m
            [[110,p1h,'p₁',H.colors.c4],[340,h2,'p₂',H.colors.c4],[600,p1h,'p₃ ≈ p₁',H.colors.c4]].forEach(function(t){
              var top=cy-rad(t[0]), hh=Math.max(0,t[1])*sc; rect(H,gS,t[0]-7,top-170,14,170,H.colors.line2,null,2,1.2);
              H.svgEl(gS,'rect',{x:t[0]-6,y:top-Math.min(170,hh),width:12,height:Math.min(170,hh),fill:'rgba(80,140,255,0.55)'});
              tx(H,gS,t[0]+12,top-Math.min(170,hh)+4,t[2]+' : '+H.fmt(Math.max(0,t[1]),3)+' m',t[3],12); });
            if (h2>0) H.dimension(gS,350,cy-rad(340)-h2*sc,350,cy-rad(110)-p1h*sc,'Δh = '+H.fmt(dh,3)+' m',30);
            else tx(H,gS,340,40,'p₂ below vapour/atmospheric — cavitation!',H.colors.bad,13,'middle',700);
            tx(H,gS,110,cy+R1+20,'A₁, v₁',H.colors.c3,12,'middle'); tx(H,gS,340,cy+R1+20,'A₂ (throat), v₂',H.colors.c1,12,'middle');
            ro.innerHTML='Continuity: A₁v₁ = A₂v₂ ⇒ v₂ = '+v1.toFixed(1)+' ÷ '+sr.value.toFixed(2)+' = <b>'+H.fmt(v2,3)+' m/s</b>\nBernoulli: p₁ − p₂ = ½ρ(v₂² − v₁²) = <b>'+H.fmt(dp,4)+' Pa</b>  (water, ρ = 1000 kg/m³)\nPiezometer drop Δh = Δp/ρg = '+H.fmt(dh,3)+' m\nAircraft uses: venturi-driven gyro instruments, carburettor fuel draw, airspeed (pitot-static), lift on aerofoils.'; }
          stat();
          H.loop(root,function(t){ H.clear(gD); var cum=[0], xs=[40]; for (var xx=44;xx<=680;xx+=4){ var rr=rad(xx); cum.push(cum[cum.length-1]+rr*rr); xs.push(xx); } var tot=cum[cum.length-1];
            for (var k=0;k<5;k++){ for (var i=0;i<10;i++){ var u=((t*0.18*vals.v1/2+i/10)%1)*tot, j=0; while (j<cum.length-1 && cum[j+1]<u) j++; var x=xs[j];
              var r=rad(x), y=cy+(k-2)/2.5*r*0.85; H.svgEl(gD,'circle',{cx:x,cy:y,r:2.4,fill:r<R1*0.95?H.colors.c1:H.colors.c3}); } } });
        } },
        formula:'<div class="eq"><span class="e"><span class="v4">p</span> + ½ρ<span class="v3">v</span><sup>2</sup> + ρgh = constant</span><span class="e"><span class="v1">A₁</span><span class="v3">v₁</span> = <span class="v1">A₂</span><span class="v3">v₂</span></span><span class="e"><span class="v4">p₁ − p₂</span> = ½ρ(<span class="v3">v₂</span><sup>2</sup> − <span class="v3">v₁</span><sup>2</sup>)</span></div><ul class="vars"><li><b class="v4">p</b> static pressure (Pa)</li><li><b>½ρv²</b> dynamic pressure (Pa)</li><li><b class="v3">v</b> flow speed (m s⁻¹)</li><li><b class="v1">A</b> cross-sectional area (m²)</li><li><b>ρ</b> fluid density (kg m⁻³)</li></ul>',
        trap:'<b>Trap:</b> “air on top has further to go so must meet the lower air at the trailing edge” (equal transit time) is <b>false</b> and is penalised. Say: the upper flow is accelerated, static pressure falls (Bernoulli), and the wing also deflects air downward (Newton’s 3rd law).',
        check:{ q:'Air (ρ = 1.2 kg m⁻³) flows through a venturi with inlet area 0.020 m² and throat area 0.008 m². The inlet speed is 30 m s⁻¹.<br>(a) Calculate the speed at the throat. (1 mark)<br>(b) Calculate the pressure difference between inlet and throat. (2 marks)<br>(c) Calculate the difference in height of a water manometer (ρ = 1000 kg m⁻³) connected across them. (1 mark)', marks:4,
          steps:['v₂ = A₁v₁/A₂ = 0.020 × 30 / 0.008 = <b>75 m s⁻¹</b>',
                 'Δp = ½ρ(v₂² − v₁²) = 0.5 × 1.2 × (75² − 30²)',
                 '= 0.6 × (5625 − 900) = 0.6 × 4725 = <b>2.84 × 10³ Pa</b> (2835 Pa); throat pressure is lower',
                 'h = Δp/(ρ<sub>w</sub>g) = 2835 / (1000 × 9.8) = <b>0.289 m</b>'],
          criteria:[['Correct throat speed using continuity',1],['Correct use of Bernoulli equation',1],['Correct Δp with units',1],['Correct manometer height',1]] } },

      { id:'e3a-t3-4', title:'Bending stress in airframes',
        syllabus:'bending stress; airframes — investigate the nature and effect of bending stresses, applying appropriate mathematical methods',
        intuition:'<p>A wing is a <b>cantilever</b> fixed at the fuselage with lift spread along its span. Lift bends it upward, so the <b>upper skin and spar cap are squeezed (compression)</b> and the lower ones stretched (tension). The bending moment, and so the stress, is greatest at the <b>wing root</b>.</p>',
        visual:{ init:function(root,H){ H=fast(H);
          var W=720,Hh=420,s=H.svg(root,W,Hh); bg(H,s,W,Hh); var g=H.svgEl(s,'g'); var c=H.controls(root), ro=H.readout(root);
          var sw=H.slider(c,{label:'Lift load <span class="v1">w</span>',min:1,max:10,step:0.5,value:4,unit:'kN/m',color:H.colors.c1,onInput:draw});
          var sL=H.slider(c,{label:'Semi-span <span class="v2">L</span>',min:3,max:10,step:0.5,value:6,unit:'m',color:H.colors.c2,onInput:draw});
          var sd=H.slider(c,{label:'Spar depth <span class="v3">d</span>',min:150,max:400,step:10,value:300,unit:'mm',color:H.colors.c3,onInput:draw});
          var b=0.05;
          function draw(){ H.clear(g); var w=sw.value, L=sL.value, d=sd.value/1000, M=w*L*L/2, I=b*d*d*d/12, y=d/2, sig=M*1000*y/I/1e6;
            var geo=drawCantilever(H,g,{defl:H.clamp(sig/4,2,45),wlabel:'w = '+w+' kN/m (lift)',Llabel:'L = '+L+' m'});
            // BM diagram
            var bx=geo.x0, by=345, Mmax=10*100/2;
            tx(H,g,bx,300,'Bending moment diagram (kNm)',H.colors.muted,11);
            var pth='M'+bx+','+by; for (var k=0;k<=30;k++){ var xi=k/30, Mx=w*Math.pow(L*(1-xi),2)/2; pth+=' L'+(bx+xi*geo.Lpx)+','+(by-Mx/M*(15+45*M/Mmax)-1); } pth+=' L'+(bx+geo.Lpx)+','+by+' Z';
            H.svgEl(g,'path',{d:pth,fill:'rgba(255,200,0,0.18)',stroke:H.colors.c5,'stroke-width':1.6}); line(H,g,bx,by,bx+geo.Lpx,by,H.colors.fg2,1.2);
            tx(H,g,bx+6,by-(15+45*M/Mmax)-8,'M_root = '+H.fmt(M,3)+' kNm',H.colors.c5,12.5,'start',700);
            // root section stress distribution
            var sx=560, sy=170, sh=110;
            rect(H,g,sx-12,sy-sh/2,24,sh,H.colors.c3,'#1a2436',2,1.5); tx(H,g,sx,sy-sh/2-10,'root section',H.colors.muted,11,'middle');
            H.svgEl(g,'path',{d:'M'+(sx+20)+','+(sy-sh/2)+' L'+(sx+20+60)+','+(sy-sh/2)+' L'+(sx+20)+','+sy+' Z',fill:H.colors.compression,opacity:0.7});
            H.svgEl(g,'path',{d:'M'+(sx+20)+','+(sy+sh/2)+' L'+(sx+20+60)+','+(sy+sh/2)+' L'+(sx+20)+','+sy+' Z',fill:H.colors.tension,opacity:0.7});
            line(H,g,sx-30,sy,sx+90,sy,H.colors.muted,1,'4 3'); tx(H,g,sx-32,sy+4,'N.A.',H.colors.muted,10,'end');
            tx(H,g,sx+84,sy-sh/2+4,'−'+H.fmt(sig,3)+' MPa C',H.colors.compression,11.5); tx(H,g,sx+84,sy+sh/2+4,'+'+H.fmt(sig,3)+' MPa T',H.colors.tension,11.5);
            tx(H,g,sx,sy+sh/2+22,'b = 50 mm, d = '+sd.value+' mm',H.colors.muted,11,'middle');
            ro.innerHTML='M<sub>root</sub> = wL²/2 = '+w+' × '+L+'² / 2 = <b>'+H.fmt(M,3)+' kNm</b>\nI = bd³/12 = 0.05 × '+d.toFixed(2)+'³ / 12 = '+H.fmt(I,3)+' m⁴,  y = d/2 = '+H.fmt(y*1000,3)+' mm\n<b>σ = My/I = '+H.fmt(sig,3)+' MPa</b>  — top (compression), bottom (tension); max at root, zero at tip.'+(sig>275?'\n⚠ exceeds yield of 2024-T3 aluminium (~345 MPa)…  increase depth d!':''); }
          draw(); } },
        formula:'<div class="eq"><span class="e">σ = <span class="frac"><span><span class="v5">M</span> <span class="v3">y</span></span><span><span class="v6">I</span></span></span></span><span class="e"><span class="v5">M<sub>root</sub></span> = <span class="frac"><span><span class="v1">w</span><span class="v2">L</span><sup>2</sup></span><span>2</span></span></span><span class="e"><span class="v6">I</span> = <span class="frac"><span>b<span class="v3">d</span><sup>3</sup></span><span>12</span></span></span></div><ul class="vars"><li><b>σ</b> bending stress (Pa, MPa)</li><li><b class="v5">M</b> bending moment (Nm, kNm)</li><li><b class="v3">y</b> distance from neutral axis (m)</li><li><b class="v6">I</b> second moment of area (m⁴)</li><li><b class="v1">w</b> distributed lift (kN m⁻¹)</li><li><b class="v2">L</b> semi-span (m)</li></ul>',
        trap:'<b>Trap:</b> forgetting unit consistency — mixing kNm with mm and m⁴. Convert everything to N and m (or N and mm → MPa). Bending moment units are <b>kNm</b> (not kN). And state which face is in <span style="color:var(--compression)">compression</span> vs <span style="color:var(--tension)">tension</span> — lift loads put the <b>upper</b> skin in compression.',
        check:{ q:'An aircraft wing is modelled as a cantilever of length 6.0 m carrying a uniformly distributed lift of 4.0 kN m⁻¹. The wing spar has a second moment of area of 2.4 × 10⁻⁴ m⁴ and a depth of 300 mm.<br>Calculate the maximum bending stress in the spar and state where it occurs and its nature. <i>(4 marks)</i>', marks:4,
          steps:['Maximum moment at the root: M = wL²/2 = 4.0 × 6.0² / 2 = <b>72 kNm</b>',
                 'y = 300/2 = 150 mm = 0.150 m',
                 'σ = My/I = 72 000 × 0.150 / 2.4 × 10⁻⁴ = <b>45 MPa</b>',
                 'Occurs at the wing root, outermost fibres: upper surface in compression, lower surface in tension.'],
          criteria:[['Calculates root bending moment with units (kNm)',1],['Uses correct y = d/2',1],['Calculates σ = 45 MPa',1],['Identifies location (root) and compression top / tension bottom',1]],
          visual:{ init:function(root,H){ H=fast(H); var s=H.svg(root,720,280); bg(H,s,720,280); var g=H.svgEl(s,'g'); drawCantilever(H,g,{defl:12,wlabel:'4.0 kN/m',Llabel:'6.0 m'}); tx(H,g,560,80,'M_root = 72 kNm',H.colors.c5,14,'start',700); tx(H,g,560,100,'top: compression',H.colors.compression,12); tx(H,g,560,118,'bottom: tension',H.colors.tension,12); } } } },

      ]},
    { id:'e3a-t4', title:'Propulsion, fluid mechanics and instruments',
      iq:'Focus: How do aircraft propulsion systems work, and how are Pascal’s principle, hydrostatic and dynamic pressure applied to aircraft systems and instruments?',
      points:[
      { id:'e3a-t4-1', title:'Propulsion: piston, turboprop, turbojet, turbofan',
        syllabus:'propulsion systems including internal combustion engines, jet including turbofan, turboprop — describe the operational principles and use of the stated propulsion systems used in the aircraft industry',
        intuition:'<p>Every engine makes thrust by throwing air backwards faster than it arrived (Newton’s 2nd &amp; 3rd laws). Accelerating a <b>large mass of air a little</b> (propeller, high-bypass fan) is far more fuel-efficient than accelerating a small mass a lot (pure jet) — but the jet works better at high speed.</p>',
        visual:{ init:function(root,H){ H=fast(H);
          var W=720,Hh=320,s=H.svg(root,W,Hh); bg(H,s,W,Hh); var g=H.svgEl(s,'g'); var c=H.controls(root), ro=H.readout(root), type='turbofan';
          var info={piston:{dv:15,use:'Light aircraft, trainers (Cessna 172). Reliable, cheap; limited power & altitude. Best below ~300 km/h.'},
                    turboprop:{dv:25,use:'Regional airliners (Dash 8, ATR 72), RFDS King Airs. Gas turbine drives propeller via gearbox — very efficient below ~650 km/h, short fields.'},
                    turbofan:{dv:150,use:'Airliners (A320, 787). Fan driven by turbine; bypass ratio 5–12 → most thrust from cool bypass air: efficient & quieter at ~900 km/h.'},
                    turbojet:{dv:450,use:'Early jets, Concorde (with afterburner), missiles. All air through core → high jet velocity; good supersonic, poor fuel economy & noisy subsonic.'}};
          H.toggle(c,{label:'Engine',options:[{value:'piston',label:'Piston + prop'},{value:'turboprop',label:'Turboprop'},{value:'turbofan',label:'Turbofan'},{value:'turbojet',label:'Turbojet'}],value:type,onChange:function(v){type=v;}});
          var sv=H.slider(c,{label:'Flight speed <span class="v3">v₀</span>',min:50,max:300,step:5,value:200,unit:'m/s',color:H.colors.c3});
          var F=50000;
          H.loop(root,function(t){ H.clear(g); engineDraw(H,g,type,t);
            var v0=sv.value, vj=v0+info[type].dv, md=F/(vj-v0), eta=2*v0/(v0+vj);
            tx(H,g,20,292,'Required thrust F = 50 kN → ṁ = '+H.fmt(md,3)+' kg/s,  propulsive efficiency η = '+H.fmt(eta*100,3)+'%',H.colors.fg,13);
            setH(ro,'<b>'+type.toUpperCase()+'</b>: '+info[type].use+'\nThrust F = ṁ(v<sub>j</sub> − v₀): v₀ = '+v0+' m/s, v<sub>j</sub> = '+vj+' m/s ⇒ ṁ = '+H.fmt(md,3)+' kg/s\nη<sub>p</sub> = 2v₀/(v₀ + v<sub>j</sub>) = '+H.fmt(eta*100,3)+'%  (big mass flow, small Δv ⇒ higher efficiency)'); }); } },
        formula:'<div class="eq"><span class="e"><span class="v2">F</span> = <span class="v1">ṁ</span>(<span class="v4">v<sub>j</sub></span> − <span class="v3">v₀</span>)</span><span class="e">η<sub>p</sub> = <span class="frac"><span>2<span class="v3">v₀</span></span><span><span class="v3">v₀</span> + <span class="v4">v<sub>j</sub></span></span></span></span><span class="e">bypass ratio = <span class="frac"><span>ṁ<sub>bypass</sub></span><span>ṁ<sub>core</sub></span></span></span></div><ul class="vars"><li><b class="v2">F</b> thrust (N)</li><li><b class="v1">ṁ</b> air mass flow rate (kg s⁻¹)</li><li><b class="v4">v<sub>j</sub></b> jet (exhaust) velocity (m s⁻¹)</li><li><b class="v3">v₀</b> flight speed (m s⁻¹)</li></ul>',
        trap:'<b>Trap:</b> a turboprop is a <b>gas-turbine</b> engine (not a piston engine) whose turbine drives a propeller through a reduction gearbox. And in a high-bypass turbofan most thrust comes from the <b>fan (bypass) air</b>, not the core exhaust.',
        check:{ q:'A turbofan engine has a core mass flow of 80 kg s⁻¹ exhausting at 600 m s⁻¹ and a bypass mass flow of 400 kg s⁻¹ exhausting at 300 m s⁻¹. The aircraft flies at 200 m s⁻¹.<br>(a) Calculate the bypass ratio. (1 mark)<br>(b) Calculate the total thrust. (2 marks)<br>(c) Explain why high-bypass turbofans are used on modern airliners. (1 mark)', marks:4,
          steps:['Bypass ratio = 400 / 80 = <b>5 : 1</b>',
                 'F<sub>core</sub> = 80 × (600 − 200) = 32 000 N;  F<sub>bypass</sub> = 400 × (300 − 200) = 40 000 N',
                 'F = 32 000 + 40 000 = <b>72 kN</b> (bypass air provides most thrust)',
                 'Accelerating a large mass of air by a small Δv gives higher propulsive efficiency (less kinetic energy wasted in the jet) → lower fuel burn, and lower jet velocity → much less noise.'],
          criteria:[['Correct bypass ratio',1],['Correct method F = ṁ(v_j − v₀) for both streams',1],['Correct total thrust with units',1],['Explains efficiency and/or noise advantage',1]] } },

      { id:'e3a-t4-2', title:'Propulsion: ramjet, scramjet and rocket',
        syllabus:'propulsion systems including jet (ram and scram), rockets — describe the operational principles and use of the stated propulsion systems',
        intuition:'<p>At high speed, the aircraft’s own motion can <b>ram</b> air into the engine hard enough to compress it — no compressor or turbine needed. A ramjet slows that air to subsonic before burning; a <b>scramjet</b> burns it while still supersonic. A <b>rocket</b> carries its own oxidiser, so it works from standstill and in space.</p>',
        visual:{ init:function(root,H){ H=fast(H);
          var W=720,Hh=300,s=H.svg(root,W,Hh); bg(H,s,W,Hh); var g=H.svgEl(s,'g'); var c=H.controls(root), ro=H.readout(root), type='ramjet';
          var rng={ramjet:[1,5],scramjet:[5,15],rocket:[0,30]};
          H.toggle(c,{label:'Engine',options:[{value:'ramjet',label:'Ramjet'},{value:'scramjet',label:'Scramjet'},{value:'rocket',label:'Rocket'}],value:type,onChange:function(v){type=v;}});
          var sm=H.slider(c,{label:'Flight Mach number',min:0,max:12,step:0.1,value:3,fmt:function(v){return 'M '+v.toFixed(1);}});
          H.loop(root,function(t){ H.clear(g); var M=sm.value, r=rng[type], on=M>=r[0]&&M<=r[1];
            engineDraw(H,g,type,t,{on:on});
            tx(H,g,20,26,'Operating range: Mach '+r[0]+' – '+(type==='rocket'?'any (incl. vacuum)':r[1]),on?H.colors.good:H.colors.bad,13,'start',700);
            var uses={ramjet:'Supersonic missiles (e.g. Meteor, BrahMos). Needs a booster rocket to reach ~Mach 1+ first: zero static thrust.',
                      scramjet:'Hypersonic research: Australia’s HyShot (UQ, 2002) achieved the first supersonic combustion in flight at ~Mach 7.6; HIFiRE program. Future: cheaper access to space.',
                      rocket:'Launch vehicles, missiles, JATO/RATO. F = ṁv<sub>e</sub>; carries fuel + oxidiser so heavy — very high propellant consumption.'};
            setH(ro,'<b>'+type.toUpperCase()+'</b> at Mach '+M.toFixed(1)+': '+(on?'<b>producing thrust</b>':'<b>outside operating range</b>')+'\n'+uses[type]); }); } },
        formula:'<div class="eq"><span class="e">Rocket: <span class="v2">F</span> = <span class="v1">ṁ</span><span class="v4">v<sub>e</sub></span></span><span class="e">Air-breather: <span class="v2">F</span> = <span class="v1">ṁ</span>(<span class="v4">v<sub>j</sub></span> − <span class="v3">v₀</span>)</span></div>'+tbl(['Engine','Compression','Range'],[['Ramjet','ram, subsonic combustion','≈ M 1 – 5'],['Scramjet','ram, <b>supersonic</b> combustion','≈ M 5 – 15'],['Rocket','none needed (own oxidiser)','any, incl. space']]),
        trap:'<b>Trap:</b> a ramjet/scramjet has <b>no moving parts</b> and produces <b>no static thrust</b> — it cannot take off by itself. A rocket is not “pushing on the air”: it pushes on its exhaust gases (Newton’s 3rd law), which is why it works in vacuum.',
        check:{ q:'A rocket expels exhaust gases at 250 kg s⁻¹ with an exhaust velocity of 3000 m s⁻¹. Its mass at lift-off is 50 000 kg. Take g = 9.8 m s⁻².<br>(a) Calculate the thrust and the initial vertical acceleration. (3 marks)<br>(b) Explain why a scramjet could not be used for this vertical launch. (1 mark)', marks:4,
          steps:['F = ṁv<sub>e</sub> = 250 × 3000 = <b>750 kN</b>',
                 'W = mg = 50 000 × 9.8 = 490 kN; F<sub>net</sub> = 750 − 490 = 260 kN',
                 'a = F<sub>net</sub>/m = 260 000 / 50 000 = <b>5.2 m s⁻²</b> upward',
                 'A scramjet needs hypersonic forward speed (~Mach 5+) to ram-compress the air and it needs atmospheric oxygen — it produces no thrust at rest.'],
          criteria:[['Correct thrust',1],['Correct net force accounting for weight',1],['Correct acceleration with units',1],['Explains scramjet needs high-speed ram air / no static thrust',1]] } },

      { id:'e3a-t4-3', title:'Pascal’s principle: hydraulic systems',
        syllabus:'fluid mechanics; Pascal’s principle; applications to aircraft components — apply mathematical methods to solve hydraulics-related problems',
        intuition:'<p>Pressure applied to an enclosed liquid is transmitted <b>equally in all directions</b>. Push a small piston with a small force and the same pressure acts on a big piston, giving a big force — but the big piston moves a shorter distance, so work in = work out. Aircraft use this for brakes, undercarriage and flight controls (~21 MPa systems).</p>',
        visual:{ init:function(root,H){ H=fast(H);
          var W=720,Hh=360,s=H.svg(root,W,Hh); bg(H,s,W,Hh); var g=H.svgEl(s,'g'); var c=H.controls(root), ro=H.readout(root);
          var sF=H.slider(c,{label:'<span class="v2">F₁</span>',min:50,max:1000,step:10,value:400,unit:'N',color:H.colors.c2,onInput:draw});
          var s1=H.slider(c,{label:'Ø <span class="v1">d₁</span>',min:10,max:50,step:1,value:20,unit:'mm',color:H.colors.c1,onInput:draw});
          var s2=H.slider(c,{label:'Ø <span class="v3">d₂</span>',min:40,max:200,step:5,value:60,unit:'mm',color:H.colors.c3,onInput:draw});
          var sx=H.slider(c,{label:'<span class="v6">x₁</span>',min:0,max:100,step:1,value:45,unit:'mm',color:H.colors.c6,onInput:draw});
          function draw(){ H.clear(g);
            var d1=s1.value/1000, d2=s2.value/1000, A1=Math.PI*d1*d1/4, A2=Math.PI*d2*d2/4, p=sF.value/A1, F2=p*A2, x2=sx.value*A1/A2;
            var w1=10+s1.value*1.2, w2=10+s2.value*1.2, X1=170, X2=470, base=300, top=110;
            var y1=top+30+sx.value*0.9, y2=top+30-x2*0.9;
            // fluid
            H.svgEl(g,'path',{d:'M'+(X1-w1/2)+','+y1+' L'+(X1+w1/2)+','+y1+' L'+(X1+w1/2)+','+(base-30)+' L'+(X2-w2/2)+','+(base-30)+' L'+(X2-w2/2)+','+y2+' L'+(X2+w2/2)+','+y2+' L'+(X2+w2/2)+','+base+' L'+(X1-w1/2)+','+base+' Z',fill:'rgba(255,90,140,0.22)'});
            H.svgEl(g,'path',{d:'M'+(X1-w1/2)+','+(top)+' L'+(X1-w1/2)+','+base+' L'+(X2+w2/2)+','+base+' L'+(X2+w2/2)+','+(top-90)+' M'+(X1+w1/2)+','+top+' L'+(X1+w1/2)+','+(base-30)+' L'+(X2-w2/2)+','+(base-30)+' L'+(X2-w2/2)+','+(top-90),fill:'none',stroke:H.colors.fg2,'stroke-width':2.2});
            H.svgEl(g,'rect',{x:X1-w1/2+1,y:y1-12,width:w1-2,height:12,fill:H.colors.c1}); H.svgEl(g,'rect',{x:X2-w2/2+1,y:y2-12,width:w2-2,height:12,fill:H.colors.c3});
            H.arrow(g,X1,y1-80,X1,y1-14,H.colors.c2,3,{label:'F₁ = '+sF.value+' N',dx:8});
            H.arrow(g,X2,y2-14,X2,y2-14-H.clamp(F2/sF.value*8,20,110),H.colors.c3,3,{label:'F₂ = '+H.fmt(F2/1000,3)+' kN',dx:8});
            tx(H,g,(X1+X2)/2,base-8,'p = '+H.fmt(p/1e6,3)+' MPa everywhere',H.colors.c4,13,'middle',700);
            H.dimension(g,X1-w1/2,base+12,X1+w1/2,base+12,'d₁',8); H.dimension(g,X2-w2/2,base+12,X2+w2/2,base+12,'d₂',8);
            tx(H,g,600,top,'x₁ = '+sx.value+' mm',H.colors.c6,13); tx(H,g,600,top+20,'x₂ = '+H.fmt(x2,3)+' mm',H.colors.c6,13);
            tx(H,g,600,top+50,'MA = A₂/A₁ = '+H.fmt(A2/A1,3),H.colors.fg,13,'start',700);
            ro.innerHTML='A₁ = πd₁²/4 = '+H.fmt(A1,3)+' m²,  A₂ = '+H.fmt(A2,3)+' m²\np = F₁/A₁ = <b>'+H.fmt(p/1e6,3)+' MPa</b>\nF₂ = pA₂ = <b>'+H.fmt(F2,4)+' N</b>   (MA = '+H.fmt(A2/A1,3)+')\nVolume conserved: A₁x₁ = A₂x₂ ⇒ x₂ = '+H.fmt(x2,3)+' mm;  W₁ = '+H.fmt(sF.value*sx.value/1000,3)+' J = W₂ = '+H.fmt(F2*x2/1000,3)+' J'; }
          draw(); } },
        formula:'<div class="eq"><span class="e"><span class="v4">p</span> = <span class="frac"><span><span class="v2">F₁</span></span><span><span class="v1">A₁</span></span></span> = <span class="frac"><span><span class="v3">F₂</span></span><span><span class="v3">A₂</span></span></span></span><span class="e"><span class="v1">A₁</span><span class="v6">x₁</span> = <span class="v3">A₂</span><span class="v6">x₂</span></span><span class="e">A = <span class="frac"><span>πd<sup>2</sup></span><span>4</span></span></span></div><ul class="vars"><li><b class="v4">p</b> pressure (Pa = N m⁻²)</li><li><b class="v2">F₁</b> input force (N)</li><li><b class="v3">F₂, A₂</b> output force, area</li><li><b class="v1">A₁</b> input piston area (m²)</li><li><b class="v6">x</b> piston displacement</li></ul>',
        trap:'<b>Trap:</b> the force ratio is the <b>area</b> ratio, i.e. the <b>square</b> of the diameter ratio — tripling the diameter gives 9× the force. And hydraulics multiplies force, <b>not energy</b>: the output piston moves proportionally less.',
        check:{ q:'An aircraft brake system has a master cylinder of diameter 20 mm and a brake caliper piston of diameter 60 mm. A force of 400 N is applied to the master cylinder piston.<br>(a) Calculate the system pressure. (1 mark)<br>(b) Calculate the force on the caliper piston. (2 marks)<br>(c) If the master piston moves 45 mm, how far does the caliper piston move? (1 mark)', marks:4,
          steps:['A₁ = π(0.020)²/4 = 3.142 × 10⁻⁴ m²;  p = 400 / 3.142 × 10⁻⁴ = <b>1.27 MPa</b>',
                 'A₂ = π(0.060)²/4 = 2.827 × 10⁻³ m² (= 9 × A₁)',
                 'F₂ = pA₂ = 1.273 × 10⁶ × 2.827 × 10⁻³ = <b>3.60 kN</b>',
                 'x₂ = x₁A₁/A₂ = 45 / 9 = <b>5.0 mm</b>'],
          criteria:[['Correct pressure with units',1],['Correct area of caliper piston / ratio',1],['Correct output force',1],['Correct displacement using volume conservation',1]] } },

      { id:'e3a-t4-4', title:'Hydrostatic and dynamic pressure',
        syllabus:'hydrostatic and dynamic pressure — apply mathematical methods to solve hydraulics-related problems',
        intuition:'<p><b>Hydrostatic pressure</b> comes from the weight of fluid above a point (p = ρgh) and acts even when nothing moves. <b>Dynamic pressure</b> (½ρv²) is the extra pressure a moving fluid exerts when brought to rest — it is the “q” that sets aerodynamic loads and is measured by a pitot tube.</p>',
        visual:{ init:function(root,H){ H=fast(H);
          var W=720,Hh=330,s=H.svg(root,W,Hh); bg(H,s,W,Hh); var g=H.svgEl(s,'g'); var c=H.controls(root), ro=H.readout(root);
          var fl={hyd:{n:'Hydraulic oil',r:850},water:{n:'Water',r:1000},fuel:{n:'Jet fuel',r:800}}, f='hyd';
          H.toggle(c,{label:'Fluid',options:[{value:'hyd',label:'Hydraulic oil'},{value:'water',label:'Water'},{value:'fuel',label:'Jet fuel'}],value:f,onChange:function(v){f=v;draw();}});
          var sh=H.slider(c,{label:'Depth <span class="v1">h</span>',min:0,max:2,step:0.05,value:0.4,unit:'m',color:H.colors.c1,onInput:draw});
          var sv=H.slider(c,{label:'Airspeed <span class="v3">v</span>',min:0,max:250,step:5,value:80,unit:'m/s',color:H.colors.c3,onInput:draw});
          function draw(){ H.clear(g); var rho=fl[f].r, h=sh.value, p=rho*g0*h, q=0.5*1.225*sv.value*sv.value;
            // tank
            rect(H,g,60,60,180,220,H.colors.fg2,null,4,2); H.svgEl(g,'rect',{x:62,y:80,width:176,height:198,fill:'rgba(255,90,140,0.18)'});
            tx(H,g,150,74,fl[f].n+'  ρ = '+rho+' kg/m³',H.colors.fg2,12,'middle');
            var yy=80+h/2*198; H.svgEl(g,'circle',{cx:150,cy:yy,r:6,fill:H.colors.c4});
            H.dimension(g,250,80,250,yy,'h = '+h.toFixed(2)+' m',14);
            [-1,1].forEach(function(sx){ H.arrow(g,150+sx*40,yy,150+sx*8,yy,H.colors.c4,2); }); H.arrow(g,150,yy-40,150,yy-8,H.colors.c4,2); H.arrow(g,150,yy+40,150,yy+8,H.colors.c4,2);
            tx(H,g,150,300,'p = ρgh = '+H.fmt(p,4)+' Pa (acts equally in all directions)',H.colors.c4,12,'middle');
            // dynamic pressure bar
            tx(H,g,420,60,'Dynamic pressure of air (ρ = 1.225 kg/m³)',H.colors.fg2,12);
            var bh=H.clamp(q/40000*200,0,200); H.svgEl(g,'rect',{x:470,y:270-bh,width:60,height:bh,fill:H.colors.c3,rx:3}); line(H,g,450,270,620,270,H.colors.fg2,1.5);
            tx(H,g,540,270-bh-6,'q = '+H.fmt(q/1000,3)+' kPa',H.colors.c3,13,'start',700);
            tx(H,g,420,300,'q = ½ρv²: doubling v → 4× q (and 4× airloads)',H.colors.muted,12);
            ro.innerHTML='Hydrostatic: p = ρgh = '+rho+' × 9.8 × '+h.toFixed(2)+' = <b>'+H.fmt(p,4)+' Pa</b>\nDynamic: q = ½ρv² = 0.5 × 1.225 × '+sv.value+'² = <b>'+H.fmt(q,4)+' Pa</b>\nTotal (stagnation) pressure p₀ = p<sub>static</sub> + q'; }
          draw(); } },
        formula:'<div class="eq"><span class="e"><span class="v4">p</span> = ρg<span class="v1">h</span></span><span class="e"><span class="v3">q</span> = ½ρ<span class="v3">v</span><sup>2</sup></span><span class="e">p₀ = p<sub>s</sub> + <span class="v3">q</span></span></div><ul class="vars"><li><b class="v4">p</b> hydrostatic (gauge) pressure (Pa)</li><li><b class="v1">h</b> depth below free surface (m)</li><li><b class="v3">q</b> dynamic pressure (Pa)</li><li><b>p₀, p<sub>s</sub></b> total (stagnation) and static pressure</li></ul>',
        trap:'<b>Trap:</b> hydrostatic pressure depends on <b>depth only</b>, not on the shape or volume of the container. Also distinguish <b>gauge</b> pressure (ρgh) from <b>absolute</b> pressure (+ atmospheric 101.3 kPa).',
        check:{ q:'(a) Calculate the gauge pressure at the bottom of a hydraulic reservoir containing oil (ρ = 850 kg m⁻³) to a depth of 0.40 m. (1 mark)<br>(b) An aircraft flies at 120 m s⁻¹ at sea level (ρ = 1.225 kg m⁻³). Calculate the dynamic pressure and the force it would exert on a 0.50 m² flat panel facing the airflow if fully brought to rest. (2 marks)', marks:3,
          steps:['p = ρgh = 850 × 9.8 × 0.40 = <b>3.33 kPa</b> (3332 Pa)',
                 'q = ½ρv² = 0.5 × 1.225 × 120² = 0.6125 × 14 400 = <b>8.82 kPa</b>',
                 'F = qA = 8820 × 0.50 = <b>4.41 kN</b>'],
          criteria:[['Correct hydrostatic pressure with units',1],['Correct dynamic pressure',1],['Correct force',1]] } },

      { id:'e3a-t4-5', title:'Altimeter and pitot-static tube',
        syllabus:'applications to aircraft components and instruments — describe the basic operation of an altimeter and pitot tube',
        intuition:'<p>An <b>altimeter</b> is an aneroid barometer: as the aircraft climbs, static pressure falls, a sealed capsule expands and gears turn the needle — calibrated in feet. A <b>pitot tube</b> faces the airflow and senses total pressure; subtracting static pressure gives dynamic pressure ½ρv², from which airspeed is found.</p>',
        visual:{ init:function(root,H){ H=fast(H);
          var W=720,Hh=360,s=H.svg(root,W,Hh); bg(H,s,W,Hh); var g=H.svgEl(s,'g'); var c=H.controls(root), ro=H.readout(root);
          var sa=H.slider(c,{label:'Altitude <span class="v6">h</span>',min:0,max:12000,step:100,value:3000,unit:'m',color:H.colors.c6,onInput:draw});
          var sv=H.slider(c,{label:'True airspeed <span class="v3">v</span>',min:0,max:250,step:5,value:100,unit:'m/s',color:H.colors.c3,onInput:draw});
          function draw(){ H.clear(g); var h=sa.value, T=288.15-0.0065*h, ps=101325*Math.pow(T/288.15,5.2559), rho=ps/(287.05*T), v=sv.value, q=0.5*rho*v*v, p0=ps+q, ias=Math.sqrt(2*q/1.225);
            // altimeter dial
            var cx=130, cy=180, R=95; H.svgEl(g,'circle',{cx:cx,cy:cy,r:R,fill:'#141c2a',stroke:H.colors.fg2,'stroke-width':2});
            for (var i=0;i<10;i++){ var a=i/10*2*Math.PI-Math.PI/2; line(H,g,cx+Math.cos(a)*(R-12),cy+Math.sin(a)*(R-12),cx+Math.cos(a)*R,cy+Math.sin(a)*R,H.colors.fg2,2); tx(H,g,cx+Math.cos(a)*(R-24),cy+Math.sin(a)*(R-24)+4,String(i),H.colors.fg2,12,'middle'); }
            var ft=h*3.281, aH=(ft%10000)/10000*2*Math.PI-Math.PI/2, aK=(ft/1000%10)/10*2*Math.PI-Math.PI/2;
            line(H,g,cx,cy,cx+Math.cos(aK)*50,cy+Math.sin(aK)*50,H.colors.c6,5); line(H,g,cx,cy,cx+Math.cos(aH)*80,cy+Math.sin(aH)*80,H.colors.fg,2.5);
            // capsule
            var e=H.map(ps,20000,101325,22,6); H.svgEl(g,'ellipse',{cx:cx,cy:cy+40,rx:30,ry:e,fill:'none',stroke:H.colors.c5,'stroke-width':1.6});
            tx(H,g,cx,cy+R+22,'aneroid capsule expands as p falls',H.colors.c5,11,'middle'); tx(H,g,cx,62,'ALTIMETER  '+H.fmt(ft,3)+' ft',H.colors.c6,13,'middle',700);
            // pitot-static
            var px=300, py=150;
            H.svgEl(g,'path',{d:'M'+px+','+(py-10)+' L'+(px+260)+','+(py-10)+' L'+(px+260)+','+(py+10)+' L'+px+','+(py+10)+' Z',fill:'#1a2230',stroke:H.colors.fg2,'stroke-width':1.8});
            line(H,g,px,py,px+300,py,H.colors.c4,2); tx(H,g,px-4,py-16,'pitot (total p₀)',H.colors.c4,11);
            for (var k=0;k<3;k++) H.svgEl(g,'circle',{cx:px+80+k*14,cy:py-10,r:3,fill:H.colors.c1});
            tx(H,g,px+70,py-22,'static ports (p_s)',H.colors.c1,11);
            for (k=0;k<5;k++) H.arrow(g,px-80,py-30+k*15,px-10,py-30+k*15,H.colors.c3,1.5);
            tx(H,g,px-80,py-40,'v',H.colors.c3,13,'start',700);
            // ASI capsule
            rect(H,g,px+300,py-40,110,80,H.colors.fg2,'#141c2a',6,1.5); tx(H,g,px+355,py-48,'ASI: p₀ − p_s = q',H.colors.fg2,11,'middle');
            var ang=H.clamp(ias/250,0,1)*Math.PI*1.5+Math.PI*0.75; line(H,g,px+355,py,px+355+Math.cos(ang)*34,py+Math.sin(ang)*34,H.colors.c3,3);
            tx(H,g,px+355,py+30,H.fmt(ias*1.944,3)+' kt IAS',H.colors.c3,12,'middle',700);
            // bars
            var bx=330, by=320, sc=200/101325;
            H.svgEl(g,'rect',{x:bx,y:by-20,width:ps*sc,height:14,fill:H.colors.c1}); H.svgEl(g,'rect',{x:bx+ps*sc,y:by-20,width:Math.max(1,q*sc),height:14,fill:H.colors.c3});
            tx(H,g,bx,by+10,'static '+H.fmt(ps/1000,3)+' kPa  +  dynamic '+H.fmt(q/1000,3)+' kPa  =  total '+H.fmt(p0/1000,4)+' kPa',H.colors.fg2,11.5);
            ro.innerHTML='ISA at '+h+' m: p<sub>s</sub> = <b>'+H.fmt(ps/1000,4)+' kPa</b>, ρ = '+H.fmt(rho,3)+' kg/m³\nq = p₀ − p<sub>s</sub> = ½ρv² = '+H.fmt(q,4)+' Pa\nTAS = √(2q/ρ) = '+v+' m/s;  IAS (calibrated with ρ₀ = 1.225) = √(2q/1.225) = <b>'+H.fmt(ias,3)+' m/s</b> — IAS &lt; TAS at altitude'; }
          draw(); } },
        formula:'<div class="eq"><span class="e"><span class="v4">p₀</span> − <span class="v1">p<sub>s</sub></span> = ½ρ<span class="v3">v</span><sup>2</sup></span><span class="e"><span class="v3">v</span> = <span class="sqrt"><span><span class="frac"><span>2(<span class="v4">p₀</span> − <span class="v1">p<sub>s</sub></span>)</span><span>ρ</span></span></span></span></span><span class="e">Δ<span class="v1">p<sub>s</sub></span> ≈ −ρgΔ<span class="v6">h</span></span></div><ul class="vars"><li><b class="v4">p₀</b> total (pitot) pressure</li><li><b class="v1">p<sub>s</sub></b> static pressure (altimeter senses this)</li><li><b class="v3">v</b> airspeed (m s⁻¹)</li><li><b class="v6">h</b> altitude</li></ul>',
        trap:'<b>Trap:</b> the altimeter measures <b>pressure</b>, not height — it must be set to local QNH, and flying from high to low pressure makes it over-read (“high to low, look out below”). A blocked pitot/static port (ice, insects, tape) gives false readings — a classic accident cause.',
        check:{ q:'A pitot-static system measures a difference between total and static pressure of 3.0 kPa at an altitude where air density is 0.90 kg m⁻³.<br>(a) Calculate the true airspeed. (2 marks)<br>(b) Calculate the airspeed indicated by an instrument calibrated for sea-level density 1.225 kg m⁻³. (1 mark)<br>(c) Explain how an altimeter uses static pressure to indicate altitude. (2 marks)', marks:5,
          steps:['v = √(2Δp/ρ) = √(2 × 3000 / 0.90) = √6667',
                 'TAS = <b>81.6 m s⁻¹</b> (≈ 294 km h⁻¹)',
                 'IAS = √(2 × 3000 / 1.225) = √4898 = <b>70.0 m s⁻¹</b> — reads low because air is less dense at altitude.',
                 'Altimeter: a sealed aneroid capsule inside a case connected to the static port. As altitude increases, static pressure falls, the capsule expands; the movement is magnified by linkages/gears to a needle calibrated in feet (using a standard atmosphere), set to local pressure (QNH).'],
          criteria:[['Correct substitution into v = √(2Δp/ρ)',1],['Correct TAS with units',1],['Correct IAS',1],['Describes capsule responding to static pressure change',1],['Describes mechanical amplification / calibration to altitude',1]] } }
      ]}
    ]
  });
})();
;
(function(){
  var BG = '#0f141d';
  function T(g, x, y, s, col, size, anchor, weight){ return HSC.H.svgEl(g,'text',{x:x,y:y,fill:col||HSC.H.colors.fg2,'font-size':size||12,'text-anchor':anchor||'start','font-weight':weight||400}, s); }
  function R(g, x, y, w, h, fill, stroke, sw, extra){ var a={x:x,y:y,width:w,height:h,fill:fill||'none',stroke:stroke||'none','stroke-width':sw||1}; if(extra) for(var k in extra) a[k]=extra[k]; return HSC.H.svgEl(g,'rect',a); }
  function L(g, x1,y1,x2,y2, col, sw, dash){ return HSC.H.svgEl(g,'line',{x1:x1,y1:y1,x2:x2,y2:y2,stroke:col,'stroke-width':sw||1.5,'stroke-dasharray':dash||null}); }
  function P(g, d, fill, stroke, sw, extra){ var a={d:d,fill:fill||'none',stroke:stroke||'none','stroke-width':sw||1}; if(extra) for(var k in extra) a[k]=extra[k]; return HSC.H.svgEl(g,'path',a); }
  function C(g, x,y,r, fill, stroke, sw){ return HSC.H.svgEl(g,'circle',{cx:x,cy:y,r:r,fill:fill||'none',stroke:stroke||'none','stroke-width':sw||1}); }
  function rnd(seed){ var s = seed||1; return function(){ s = (s*16807)%2147483647; return (s-1)/2147483646; }; }
  function ctxText(ctx, s, x, y, col, font, align){ ctx.save(); ctx.fillStyle=col; ctx.font=font||'12px system-ui,sans-serif'; ctx.textAlign=align||'left'; ctx.fillText(s,x,y); ctx.restore(); }

  /* ===================== NDT 1: dye penetrant + magnetic particle ===================== */
  function visDyeMPI(root, H){
    var c = H.controls(root);
    var s = H.svg(root, 720, 340); var g = H.svgEl(s,'g');
    var mode = 'dye', step = 0;
    var tg = H.toggle(c,{label:'Method', options:[{value:'dye',label:'Dye penetrant'},{value:'mpi',label:'Magnetic particle'}], value:'dye', onChange:function(v){ mode=v; draw(); }});
    var sl = H.slider(c,{label:'Dye: process stage', min:0, max:4, step:1, value:0, fmt:function(v){ return ['1 Clean','2 Penetrant + dwell','3 Remove excess','4 Developer','5 Inspect'][v]; }, onInput:function(v){ step=v; draw(); }});
    var an = H.slider(c,{label:'MPI: crack angle to <span class="v1">magnetic field</span>', min:0, max:90, step:1, value:90, unit:'°', color:H.colors.c1, onInput:draw});
    var ro = H.readout(root);
    function draw(){
      H.clear(g);
      if (mode==='dye'){
        T(g,360,24,'Liquid (dye) penetrant inspection — surface-breaking flaws only',H.colors.fg,14,'middle',600);
        var y0=150; R(g,60,y0,600,120,'#3a4558','#6b7a93',1.5);
        T(g,70,y0+105,'Part (any non-porous material: Al, Ti, composites, steel)',H.colors.muted,11);
        // crack
        P(g,'M350,'+y0+' L344,'+(y0+28)+' L352,'+(y0+52)+' L347,'+(y0+70)+' L356,'+(y0+52)+' L349,'+(y0+28)+' L358,'+y0+' Z',BG,'#9aa7bd',1);
        if (step>=1){ // penetrant in crack
          P(g,'M351,'+(y0+2)+' L346,'+(y0+28)+' L352,'+(y0+52)+' L348,'+(y0+68)+' L354,'+(y0+52)+' L348,'+(y0+28)+' L356,'+(y0+2)+' Z','#e2445c','none');
          if (step===1){ R(g,60,y0-10,600,10,'#e2445c',null,1,{opacity:0.85}); T(g,360,y0-24,'Red penetrant drawn into crack by capillary action (dwell 10–30 min)',H.colors.c4,12,'middle'); }
        }
        if (step===2) T(g,360,y0-24,'Excess surface penetrant wiped/rinsed off — crack stays filled',H.colors.fg2,12,'middle');
        if (step>=3){ R(g,60,y0-8,600,8,'#e8edf5',null,1,{opacity:0.9}); T(g,360,y0-40,'White developer (chalk) acts as a blotter',H.colors.fg2,12,'middle'); }
        if (step>=3){ var w = step===4?60:30; P(g,'M'+(353-w/2)+','+(y0-8)+' Q353,'+(y0-8-(step===4?26:14))+' '+(353+w/2)+','+(y0-8)+' Z','#e2445c','none',1,{opacity:0.9}); }
        if (step===4){ T(g,353,y0-60,'Bright red indication ≫ actual crack width',H.colors.c4,13,'middle',600); }
        if (step===0){ T(g,360,y0-24,'Degrease & dry: oil or paint blocks penetrant entry',H.colors.fg2,12,'middle'); }
        T(g,360,y0+150-6,'',H.colors.muted,11,'middle');
        ro.innerHTML = '<b>Stage:</b> '+['Pre-clean','Apply penetrant, dwell','Remove excess','Apply developer','Inspect (visible or UV fluorescent)'][step]+'\n<b>Finds:</b> surface-breaking cracks, porosity, laps.  <b>Cannot find:</b> sub-surface flaws.\nCheap, portable, works on non-ferrous Al & Ti — widely used on wheels, brackets, engine parts.';
      } else {
        var a = an.value*Math.PI/180;
        T(g,360,24,'Magnetic particle inspection — ferromagnetic parts only (steel landing gear, bolts)',H.colors.fg,14,'middle',600);
        var y0=120, x0=80, w=560, h=140;
        R(g,x0,y0,w,h,'#3a4558','#6b7a93',1.5);
        for (var i=0;i<7;i++){ var yy=y0+12+i*20; H.arrow(g,x0+10,yy,x0+w-10,yy,H.colors.c1,1.3); }
        T(g,x0+w-4,y0-6,'field B →',H.colors.c1,12,'end');
        var cx=360, cy=y0+h/2, Lc=80;
        var dx=Math.cos(a)*Lc/2, dy=Math.sin(a)*Lc/2;
        L(g,cx-dx,cy+dy,cx+dx,cy-dy,'#0b0f16',5);
        var vis = Math.abs(Math.sin(a));
        // leakage field + particles
        var r = rnd(7);
        for (var k=0;k<Math.round(60*vis);k++){ var t=r()*2-1; var px=cx+t*dx+(r()-0.5)*14*vis, py=cy-t*dy+(r()-0.5)*14*vis; C(g,px,py,1.8,H.colors.c5); }
        for (var j=-1;j<=1;j+=2){ P(g,'M'+(cx-24)+','+(cy+j*4)+' Q'+cx+','+(cy+j*(10+30*vis))+' '+(cx+24)+','+(cy+j*4),null,H.colors.c5,1.2,{opacity:0.5+0.5*vis,'stroke-dasharray':'3 3'}); }
        T(g,360,y0+h+30,'Flux leakage at the crack attracts iron particles (often fluorescent under UV)',H.colors.c5,12,'middle');
        ro.innerHTML = '<b>Crack angle to field:</b> '+an.value+'°   <b>Indication strength ∝ sin θ ≈</b> '+vis.toFixed(2)+'\n'+(vis>0.7?'<b>Clear indication</b> — crack cuts across flux lines.':vis>0.3?'Weak indication — rotate field direction.':'<b>Missed!</b> Crack parallel to field causes no leakage. Magnetise in 2 directions at 90°.')+'\nFinds surface & near-surface flaws; not usable on Al, Ti or composites.';
      }
    }
    draw();
  }

  /* ===================== NDT 2: ultrasonic A-scan ===================== */
  function visUltra(root, H){
    var c = H.controls(root);
    var cv = H.canvas(root, 720, 380);
    var Tth = 25; // mm
    var sd = H.slider(c,{label:'<span class="v2">Flaw depth d</span>', min:2, max:23, step:0.5, value:13, unit:'mm', color:H.colors.c2, onInput:draw});
    var ss = H.slider(c,{label:'Flaw size (reflector width)', min:0, max:10, step:0.5, value:5, unit:'mm', onInput:draw});
    var mat = H.toggle(c,{label:'Material (<span class="v1">v</span>)', options:[{value:6320,label:'Al 6320 m/s'},{value:5900,label:'Steel 5900'},{value:6100,label:'Ti 6100'}], value:6320, onChange:draw});
    var ro = H.readout(root);
    function draw(){
      var ctx=cv.ctx; cv.clear();
      var v=mat.value, d=sd.value, fw=ss.value;
      // block
      var bx=40, by=80, bw=230, bh=230; var mmToPx = bh/Tth;
      ctx.fillStyle='#3a4558'; ctx.fillRect(bx,by,bw,bh); ctx.strokeStyle='#6b7a93'; ctx.strokeRect(bx,by,bw,bh);
      ctx.fillStyle=H.colors.c1; ctx.fillRect(bx+bw/2-22,by-26,44,26); ctxText(ctx,'probe',bx+bw/2,by-32,H.colors.c1,'12px system-ui','center');
      // beam
      ctx.fillStyle='rgba(90,160,255,0.15)'; ctx.beginPath(); ctx.moveTo(bx+bw/2-18,by); ctx.lineTo(bx+bw/2+18,by); ctx.lineTo(bx+bw/2+26,by+bh); ctx.lineTo(bx+bw/2-26,by+bh); ctx.fill();
      var fy = by+d*mmToPx; var fwp = fw*mmToPx;
      if (fw>0){ ctx.strokeStyle='#0b0f16'; ctx.lineWidth=4; ctx.beginPath(); ctx.moveTo(bx+bw/2-fwp/2,fy); ctx.lineTo(bx+bw/2+fwp/2,fy); ctx.stroke(); }
      ctx.strokeStyle=H.colors.c2; ctx.lineWidth=1; ctx.setLineDash([4,3]); ctx.beginPath(); ctx.moveTo(bx-8,by); ctx.lineTo(bx-8,fy); ctx.stroke(); ctx.setLineDash([]);
      ctxText(ctx,'d = '+d+' mm',bx+4,fy-6,H.colors.c2,'12px system-ui');
      ctxText(ctx,'back wall ('+Tth+' mm)',bx+bw/2,by+bh+16,H.colors.muted,'11px system-ui','center');
      // A-scan
      var tB = 2*Tth/1000/v*1e6, tF = 2*d/1000/v*1e6; var tmax = 10;
      var sub = {ctx:ctx,w:720,h:380};
      var ax = H.axes({ctx:ctx,w:720,h:380},{x0:0,x1:tmax,y0:0,y1:100,xlabel:'time t (µs)',ylabel:'echo amplitude (%)',pad:{l:340,r:16,t:30,b:40}});
      var frac = Math.min(1, fw/8);
      function pulse(t,t0,A){ var z=(t-t0)/0.06; return A*Math.exp(-z*z)*Math.abs(Math.cos(z*2)); }
      var Aback = 85*(1-0.8*frac), Af = 90*frac;
      ax.plot(function(t){ return 2+pulse(t,0.12,95)+pulse(t,tF,Af)+pulse(t,tB,Aback)+(fw>0?pulse(t,tF+tB- (tF>0?0:0) ,0):0); }, '#7ee0a1', 1.6, 0, tmax, 1200);
      ctxText(ctx,'initial pulse',ax.X(0.15),ax.Y(98),H.colors.muted,'11px system-ui');
      if (fw>0){ ctxText(ctx,'flaw echo',ax.X(tF),ax.Y(Af)-8,H.colors.c2,'12px system-ui','center'); }
      ctxText(ctx,'back-wall echo',ax.X(tB),ax.Y(Aback)-8,H.colors.fg2,'12px system-ui','center');
      ro.innerHTML = '<b>Flaw echo time</b> t = 2d/v = 2×'+d+'×10⁻³ / '+v+' = <b>'+tF.toFixed(2)+' µs</b>\n<b>Back-wall echo</b> = '+tB.toFixed(2)+' µs  → depth read from ratio t/t<sub>back</sub> × thickness = '+(tF/tB*Tth).toFixed(1)+' mm\n'+(fw===0?'No reflector: only initial pulse + full back-wall echo.':'Bigger flaw → taller flaw echo, smaller back-wall echo (shadowing).');
    }
    draw();
  }

  /* ===================== NDT 3: radiography ===================== */
  function visXray(root, H){
    var c = H.controls(root);
    var s = H.svg(root, 720, 360); var g = H.svgEl(s,'g');
    var sa = H.slider(c,{label:'Crack angle to <span class="v1">beam</span>', min:0, max:90, step:1, value:0, unit:'°', color:H.colors.c1, onInput:draw});
    var sx = H.slider(c,{label:'<span class="v3">Section thickness x</span>', min:5, max:40, step:1, value:15, unit:'mm', color:H.colors.c3, onInput:draw});
    var src = H.toggle(c,{label:'Source', options:[{value:'x',label:'X-ray tube'},{value:'g',label:'Gamma (Ir-192)'}], value:'x', onChange:draw});
    var ro = H.readout(root);
    function draw(){
      H.clear(g);
      var ang = sa.value*Math.PI/180, x = sx.value; var mu = src.value==='x'?0.07:0.035; // per mm (illustrative)
      T(g,20,22,src.value==='x'?'X-ray tube (needs power, adjustable energy)':'Gamma isotope (portable, no power, always on – radiation safety!)',H.colors.c5,13,'start',600);
      C(g,360,46,10,H.colors.c5);
      for (var i=-5;i<=5;i++) L(g,360,56,360+i*55,300,H.colors.c5,0.7,'3 4');
      var py=140, ph=x*2.5; R(g,120,py,480,ph,'#3a4558','#6b7a93',1.5);
      T(g,606,py+ph/2+4,'x = '+x+' mm',H.colors.c3,12);
      // crack
      var cx=360, cy=py+ph/2, Lc=Math.min(ph*0.9,60);
      var dx=Math.sin(ang)*Lc/2, dy=Math.cos(ang)*Lc/2;
      L(g,cx-dx,cy-dy,cx+dx,cy+dy,'#0b0f16',3);
      // film
      var fy=300; T(g,120,fy+44,'film / digital detector',H.colors.muted,11);
      var I0=100, Ib = I0*Math.exp(-mu*x);
      // crack along beam path removes material length Lc*cos? effective missing thickness = depth along beam ~ Lc*cos(ang) for thin crack
      var miss = 0.5*x*Math.cos(ang); var Ic = I0*Math.exp(-mu*(x-miss));
      var dark = function(I){ var v=Math.round(H.clamp(255 - I*2.3,10,245)); return 'rgb('+v+','+v+','+v+')'; };
      R(g,120,fy,480,30,dark(Ib));
      var wpx = Math.max(2, Math.abs(Math.sin(ang))*Lc + 3);
      var contrast = (Ic-Ib)/Ib; var cEff = contrast*Math.pow(Math.cos(ang),2);
      R(g,cx-wpx/2,fy,wpx,30,dark(Ib*(1+contrast*Math.pow(Math.cos(ang),2))));
      T(g,360,fy-8,contrast*Math.pow(Math.cos(ang),2)>0.2?'dark line = crack image':'crack barely visible',H.colors.fg,12,'middle');
      ro.innerHTML = '<b>Transmitted</b> I = I₀e<sup>−µx</sup> → '+Ib.toFixed(1)+'% through sound metal, '+(Ib*(1+contrast*Math.pow(Math.cos(ang),2))).toFixed(1)+'% through crack\n<b>Brightness ratio</b> crack/sound ≈ '+(1+cEff).toFixed(2)+' — '+(sa.value<20?'crack parallel to beam: easy to see.':sa.value<55?'oblique: faint.':'crack ⟂ to beam: almost invisible! Re-shoot at another angle.')+'\nFinds internal porosity, inclusions, corrosion under skins, cracks in any material. Permanent record.';
    }
    draw();
  }

  /* ===================== Al-Si phase diagram ===================== */
  function visAlSi(root, H){
    var c = H.controls(root);
    var cv = H.canvas(root, 720, 380);
    var ssi = H.slider(c,{label:'<span class="v1">Si content</span>', min:0, max:20, step:0.1, value:7, unit:'wt%', color:H.colors.c1, onInput:draw});
    var ro = H.readout(root);
    function liq(x){ return x<=12.6 ? 660 - (660-577)*x/12.6 : 577 + (x-12.6)*(800-577)/(20-12.6); }
    function sol(x){ return x<=1.65 ? 660-(660-577)*x/1.65 : 577; }
    function draw(){
      var ctx=cv.ctx; cv.clear(); var x=ssi.value;
      var ax = H.axes(cv,{x0:0,x1:20,y0:450,y1:800,xlabel:'Si (wt%)',ylabel:'Temperature (°C)',pad:{l:52,r:300,t:14,b:38},xticks:4,yticks:7});
      ax.plot(liq,H.colors.c2,2,0,20);
      ax.plot(sol,H.colors.c3,2,0,1.65);
      ctx.strokeStyle=H.colors.c3; ctx.lineWidth=2; ctx.beginPath(); ctx.moveTo(ax.X(1.65),ax.Y(577)); ctx.lineTo(ax.X(20),ax.Y(577)); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(ax.X(1.65),ax.Y(577)); ctx.quadraticCurveTo(ax.X(0.9),ax.Y(500),ax.X(0.3),ax.Y(450)); ctx.stroke();
      ctxText(ctx,'Liquid',ax.X(5),ax.Y(740),H.colors.fg2);
      ctxText(ctx,'L + α',ax.X(4),ax.Y(600),H.colors.fg2,'11px system-ui');
      ctxText(ctx,'L + Si',ax.X(15.5),ax.Y(620),H.colors.fg2,'11px system-ui');
      ctxText(ctx,'α + (α+Si) eutectic',ax.X(3),ax.Y(520),H.colors.fg2,'11px system-ui');
      ctxText(ctx,'eutectic 12.6% , 577 °C',ax.X(12.8),ax.Y(565),H.colors.c5,'11px system-ui');
      ctx.strokeStyle=H.colors.c1; ctx.setLineDash([4,3]); ctx.beginPath(); ctx.moveTo(ax.X(x),ax.Y(800)); ctx.lineTo(ax.X(x),ax.Y(450)); ctx.stroke(); ctx.setLineDash([]);
      // microstructure
      var mx=560, my=190, r=120; var rr=rnd(3);
      ctx.save(); ctx.beginPath(); ctx.arc(mx,my,r,0,7); ctx.clip();
      ctx.fillStyle='#55627a'; ctx.fillRect(mx-r,my-r,2*r,2*r); // eutectic background
      ctx.strokeStyle='#22293a'; ctx.lineWidth=1.2;
      for (var i=0;i<260;i++){ var px=mx-r+rr()*2*r, py=my-r+rr()*2*r, a=rr()*3.14; ctx.beginPath(); ctx.moveTo(px,py); ctx.lineTo(px+5*Math.cos(a),py+5*Math.sin(a)); ctx.stroke(); }
      var fa = x<=1.65?1: x<12.6 ? (12.6-x)/(12.6-1.65) : 0;
      var fsi = x>12.6 ? (x-12.6)/(100-12.6) : 0;
      var n = Math.round(fa*24);
      for (var k=0;k<n;k++){ var px2=mx-r+rr()*2*r, py2=my-r+rr()*2*r; ctx.fillStyle='#c9d3e3'; ctx.beginPath(); for (var b=0;b<6;b++){ var aa=b*Math.PI/3+rr(); var l=10+20*fa*rr(); ctx.ellipse(px2+Math.cos(aa)*l/2,py2+Math.sin(aa)*l/2,l/2,4,aa,0,7); } ctx.fill(); }
      if (fa===1){ ctx.fillStyle='#c9d3e3'; ctx.fillRect(mx-r,my-r,2*r,2*r); ctx.strokeStyle='#8090a8'; for (var q=0;q<12;q++){ ctx.beginPath(); ctx.moveTo(mx-r+rr()*2*r,my-r); ctx.lineTo(mx-r+rr()*2*r,my+r); ctx.stroke(); } }
      for (var m=0;m<Math.round(fsi*400);m++){ var p3x=mx-r+rr()*2*r, p3y=my-r+rr()*2*r; ctx.fillStyle='#2b3245'; ctx.fillRect(p3x,p3y,10,10); }
      ctx.restore(); ctx.strokeStyle=H.colors.line2; ctx.beginPath(); ctx.arc(mx,my,r,0,7); ctx.stroke();
      ctxText(ctx,'room-temp microstructure',mx,my+r+18,H.colors.muted,'11px system-ui','center');
      var kind = x<1.65?'single-phase α (Al solid solution) — wrought, ductile':x<12.4?'hypoeutectic: primary α dendrites + eutectic':x<=12.8?'eutectic: fine α+Si mixture — lowest melting point, best fluidity':'hypereutectic: hard primary Si blocks + eutectic (wear resistant, brittle)';
      ro.innerHTML = '<b>'+x.toFixed(1)+' wt% Si</b>: '+kind+'\n'+(x>1.65&&x<12.6?'<b>Lever rule</b> just below 577 °C: primary α = (12.6 − '+x.toFixed(1)+')/(12.6 − 1.65) = '+(fa*100).toFixed(0)+'%':'')+'\nLiquidus ≈ '+liq(x).toFixed(0)+' °C  (freezing range '+(liq(x)-sol(x)).toFixed(0)+' °C)';
    }
    draw();
  }

  /* ===================== precipitation hardening ===================== */
  function visAge(root, H){
    var c = H.controls(root);
    var cv = H.canvas(root, 720, 400);
    var st = H.slider(c,{label:'Process time →', min:0, max:100, step:0.5, value:70, unit:'%', onInput:draw});
    var sT = H.slider(c,{label:'<span class="v2">Ageing temperature</span>', min:20, max:250, step:5, value:190, unit:'°C', color:H.colors.c2, onInput:draw});
    var ro = H.readout(root);
    function draw(){
      var ctx=cv.ctx; cv.clear();
      var p = st.value/100, Ta = sT.value;
      // top: T-t profile (left), hardness vs ageing time (right)
      var ax = H.axes({ctx:ctx,w:720,h:220},{x0:0,x1:100,y0:0,y1:600,xlabel:'',ylabel:'T (°C)',pad:{l:52,r:300,t:14,b:20},xticks:4,yticks:3,xfmt:function(){return '';}});
      function prof(t){ if (t<15) return 20+(500-20)*t/15; if (t<35) return 500; if (t<38) return 500-(480)*(t-35)/3; if (t<45) return 20; if (t<52) return 20+(Ta-20)*(t-45)/7; return Ta; }
      ax.plot(prof,H.colors.c2,2.2,0,100,600);
      ctxText(ctx,'① solution treat ~500 °C',ax.X(12),ax.Y(560),H.colors.fg2,'11px system-ui');
      ctxText(ctx,'② quench',ax.X(36),ax.Y(260),H.colors.c1,'11px system-ui');
      ctxText(ctx,'③ age',ax.X(70),ax.Y(Ta)-6,H.colors.c2,'11px system-ui');
      var mxp = ax.X(p*100); ctx.fillStyle=H.colors.c5; ctx.beginPath(); ctx.arc(mxp,ax.Y(prof(p*100)),6,0,7); ctx.fill();
      // hardness model
      var tp = 8*Math.exp((190-Ta)/28); // peak time hours
      var peak = 150 - 0.15*(Ta-20);
      function hard(th){ var z = th/tp; return 70 + (peak-70)*(z<1? (1-Math.exp(-3*z))/(1-Math.exp(-3)) : Math.exp(-0.35*Math.log(z)*Math.log(z)*1.2)*1 - 0); }
      function hardC(th){ var z=th/tp; if (z<=1) return 70+(peak-70)*(1-Math.exp(-3*z))/(1-Math.exp(-3)); var dec = Math.exp(-0.9*Math.log(z)); return 70+(peak-70)*(0.35+0.65*dec); }
      var ax2 = H.axes({ctx:ctx,w:720,h:220},{x0:-1,x1:4,y0:50,y1:170,xlabel:'',ylabel:'',pad:{l:470,r:16,t:14,b:20},xticks:5,yticks:4,xfmt:function(v){return '10'+H.sup(v);}});
      ax2.plot(function(lx){ return hardC(Math.pow(10,lx)); },H.colors.c3,2.2,-1,4,400);
      ctxText(ctx,'hardness (HV) vs ageing time (h, log)',590,12,H.colors.fg2,'11px system-ui','center');
      var ageT = p>0.52 ? Math.pow(10, -1 + 5*(p-0.52)/0.48) : 0;
      var Hnow = p<0.15?70: p<0.35?60: p<0.45?62: p<0.52?62: hardC(ageT);
      if (p>0.52){ ctx.fillStyle=H.colors.c5; ctx.beginPath(); ctx.arc(ax2.X(Math.log10(ageT)),ax2.Y(Hnow),6,0,7); ctx.fill(); }
      ctxText(ctx,'peak (T6)',ax2.X(Math.log10(tp)),ax2.Y(peak)-8,H.colors.c3,'11px system-ui','center');
      // microstructure
      var stage = p<0.15?'heat':p<0.35?'ss':p<0.45?'sss':(p<0.52||ageT<tp*0.3)?'gp':ageT<tp*1.5?'peak':'over';
      var mx=150, my=310, w=240, h=80; ctx.fillStyle='#c9d3e3'; ctx.fillRect(mx-w/2,my-h/2,w,h);
      var rr=rnd(11);
      ctx.strokeStyle='#8090a8'; ctx.lineWidth=1; for (var q=0;q<5;q++){ ctx.beginPath(); ctx.moveTo(mx-w/2+rr()*w,my-h/2); ctx.lineTo(mx-w/2+rr()*w,my+h/2); ctx.stroke(); }
      if (stage==='heat'){ for (var i=0;i<14;i++){ ctx.fillStyle='#3b4357'; ctx.beginPath(); ctx.arc(mx-w/2+rr()*w,my-h/2+rr()*h,5,0,7); ctx.fill(); } }
      if (stage==='gp'){ for (var j=0;j<180;j++){ ctx.fillStyle='#4a6fb5'; ctx.fillRect(mx-w/2+rr()*w,my-h/2+rr()*h,1.6,1.6); } }
      if (stage==='peak'){ for (var k=0;k<120;k++){ ctx.fillStyle='#2f4f99'; ctx.beginPath(); ctx.arc(mx-w/2+rr()*w,my-h/2+rr()*h,2,0,7); ctx.fill(); } }
      if (stage==='over'){ for (var m=0;m<18;m++){ ctx.fillStyle='#283a6b'; ctx.beginPath(); ctx.arc(mx-w/2+rr()*w,my-h/2+rr()*h,4.5,0,7); ctx.fill(); } }
      var lab = {heat:'Equilibrium α + coarse CuAl₂ (θ) — soft',ss:'Solution treated: Cu fully dissolved in α',sss:'Quenched: supersaturated solid solution (SSSS)',gp:'Early ageing: GP zones / fine coherent clusters',peak:'Peak aged: fine coherent θ′′/θ′ precipitates block dislocations',over:'Over-aged: coarse, incoherent θ — fewer obstacles, softer'}[stage];
      ctxText(ctx,lab,mx+w/2+20,my-6,H.colors.fg,'13px system-ui');
      ctxText(ctx,'(schematic microstructure)',mx+w/2+20,my+14,H.colors.muted,'11px system-ui');
      ro.innerHTML = '<b>Ageing at '+Ta+' °C</b>: peak ≈ '+peak.toFixed(0)+' HV after ≈ '+H.fmt(tp,2)+' h'+(Ta<=40?' (natural ageing, T4: days)':'')+'\n'+(p>0.52?'<b>Ageing time</b> ≈ '+H.fmt(ageT,2)+' h → hardness ≈ '+Hnow.toFixed(0)+' HV':'Stage: '+lab)+'\nHigher ageing T → faster, but lower peak & easy over-ageing.';
    }
    draw();
  }

  /* ===================== S-N fatigue ===================== */
  function visSN(root, H){
    var c = H.controls(root);
    var cv = H.canvas(root, 720, 360);
    var sa = H.slider(c,{label:'<span class="v1">Stress amplitude σ<sub>a</sub></span>', min:100, max:700, step:5, value:180, unit:'MPa', color:H.colors.c1, onInput:draw});
    var ro = H.readout(root);
    function Nal(s){ return 0.5*Math.pow(900/s,1/0.11); }
    function Nti(s){ if (s<=500) return Infinity; return 0.5*Math.pow(1600/s,1/0.08); }
    function draw(){
      var ctx=cv.ctx; cv.clear(); var s=sa.value;
      var ax = H.axes(cv,{x0:3,x1:9,y0:0,y1:800,xlabel:'cycles to failure N (log scale)',ylabel:'σa (MPa)',xticks:6,yticks:4,xfmt:function(v){return '10'+H.sup(Math.round(v));}});
      ax.plot(function(lx){ return 900*Math.pow(2*Math.pow(10,lx),-0.11); },H.colors.c2,2.4,3,9);
      ax.plot(function(lx){ var v=1600*Math.pow(2*Math.pow(10,lx),-0.08); return Math.max(v,500); },H.colors.c3,2.4,3,9);
      ctxText(ctx,'Ti-6Al-4V: fatigue (endurance) limit ≈ 500 MPa',ax.X(5.6),ax.Y(530),H.colors.c3);
      ctxText(ctx,'2024-T3 Al: no endurance limit',ax.X(6.4),ax.Y(175),H.colors.c2);
      ctx.strokeStyle=H.colors.c1; ctx.setLineDash([5,4]); ctx.beginPath(); ctx.moveTo(ax.X(3),ax.Y(s)); ctx.lineTo(ax.X(9),ax.Y(s)); ctx.stroke(); ctx.setLineDash([]);
      var na=Nal(s), nt=Nti(s);
      [[na,H.colors.c2],[nt,H.colors.c3]].forEach(function(o){ if (isFinite(o[0]) && o[0]>=1e3 && o[0]<=1e9){ ctx.fillStyle=o[1]; ctx.beginPath(); ctx.arc(ax.X(Math.log10(o[0])),ax.Y(s),6,0,7); ctx.fill(); } });
      ro.innerHTML = '<b>σa = '+s+' MPa</b>\n2024-T3 Al: N ≈ <b>'+(na>1e10?'> 10¹⁰':H.fmt(na,3))+'</b> cycles  (σa = 900(2N)<sup>−0.11</sup>)\nTi-6Al-4V: '+(isFinite(nt)?'N ≈ <b>'+H.fmt(nt,3)+'</b> cycles':'<b>infinite life</b> (below endurance limit)')+'\nCycles: pressurisation (1/flight), gusts & engine vibration (millions).';
    }
    draw();
  }

  /* ===================== thermosets ===================== */
  function visThermoset(root, H){
    var c = H.controls(root);
    var s = H.svg(root, 720, 340); var g = H.svgEl(s,'g');
    var sx = H.slider(c,{label:'<span class="v3">Cross-link density</span>', min:0, max:100, step:1, value:70, unit:'%', color:H.colors.c3, onInput:draw});
    var sT = H.slider(c,{label:'<span class="v2">Temperature</span>', min:20, max:300, step:5, value:20, unit:'°C', color:H.colors.c2, onInput:draw});
    var ro = H.readout(root);
    var rr = rnd(5), chains=[];
    for (var i=0;i<9;i++){ var pts=[]; var y=60+i*28; for (var j=0;j<=14;j++) pts.push([40+j*22, y+(rr()-0.5)*18]); chains.push(pts); }
    var links=[]; for (var k=0;k<60;k++){ var ci=Math.floor(rr()*8), pj=1+Math.floor(rr()*13); links.push([ci,pj,rr()]); }
    function draw(){
      H.clear(g); var xd=sx.value/100, Tc=sT.value;
      var Tg = 50 + 180*xd; var soft = Tc>Tg; var decomp = Tc>260 && xd>0.3;
      var wig = soft ? (xd<0.15 ? 14 : 6) : 0;
      chains.forEach(function(pts,ci){ var d=''; pts.forEach(function(p,j){ var dy = wig*Math.sin(j*1.7+ci); d += (j?' L':'M')+p[0]+','+(p[1]+dy); }); P(g,d,null,decomp?'#6b4b3a':H.colors.c1,2.2); });
      links.forEach(function(l){ if (l[2] < xd){ var a=chains[l[0]][l[1]], b=chains[l[0]+1][l[1]]; L(g,a[0],a[1],b[0],b[1],H.colors.c3,2.2); C(g,a[0],a[1],2.5,H.colors.c3); C(g,b[0],b[1],2.5,H.colors.c3); } });
      T(g,40,30,'Polymer chains (blue) joined by covalent cross-links (green)',H.colors.fg,13,'start',600);
      var E = 0.02 + 3.5*Math.pow(xd,1.3); if (soft) E = xd<0.15?0.001:E*0.05;
      var bx=420, by=70; R(g,bx,by,280,220,'#121a27',H.colors.line2,1,{rx:10});
      T(g,bx+14,by+26,'Property gauge',H.colors.fg2,12,'start',600);
      var rows=[['Stiffness E',Math.min(1,E/3.5),H.fmt(E,2)+' GPa'],['Tg',Tg/260,Tg.toFixed(0)+' °C'],['Max service T',Math.min(1,(Tg-20)/240),(Tg-20).toFixed(0)+' °C'],['Remeltable?',xd<0.1?1:0,xd<0.1?'yes (thermoplastic)':'NO — chars']];
      rows.forEach(function(r,i){ var y=by+56+i*40; T(g,bx+14,y,r[0],H.colors.fg2,12); R(g,bx+120,y-11,140,12,'#0b1018',H.colors.line,1); R(g,bx+120,y-11,140*H.clamp(r[1],0,1),12,[H.colors.c1,H.colors.c2,H.colors.c5,H.colors.c4][i]); T(g,bx+120,y+15,r[2],H.colors.muted,11); });
      var state = decomp?'Above ~260 °C a thermoset decomposes/chars — it does NOT melt.':soft?(xd<0.15?'Few cross-links: chains slide → flows like a thermoplastic.':'Above Tg: rubbery but cross-links stop flow.'):'Below Tg: rigid glassy network.';
      ro.innerHTML='<b>'+state+'</b>\nEpoxy (CFRP matrix, adhesives), phenolic (cabin panels: fire, low smoke), polyimide/BMI (hot engine nacelles).';
    }
    draw();
  }

  /* ===================== moulding processes ===================== */
  function visProcess(root, H){
    var c = H.controls(root);
    var s = H.svg(root, 720, 340); var g = H.svgEl(s,'g');
    var mode='vac';
    H.toggle(c,{label:'Process', options:[{value:'hand',label:'Hand lay-up'},{value:'vac',label:'Vacuum lay-up'},{value:'comp',label:'Compression moulding'}], value:'vac', onChange:function(v){ mode=v; draw(); }});
    var sp = H.slider(c,{label:'<span class="v1">Bag pressure (absolute)</span> / press load', min:0, max:100, step:1, value:20, unit:'kPa', color:H.colors.c1, onInput:draw});
    var ro = H.readout(root);
    function draw(){
      H.clear(g); var pb=sp.value; var dp = 101-pb;
      var y0=230;
      if (mode==='comp'){
        R(g,160,y0,400,60,'#56627a','#8090a8',1.5); P(g,'M240,'+y0+' L260,'+(y0-40)+' L460,'+(y0-40)+' L480,'+y0,'#3b4357','#8090a8');
        var gap = 70 - 0.5*Math.min(dp,100)*0.4; R(g,250,y0-40-gap-50,220,50,'#56627a','#8090a8',1.5);
        for (var i=0;i<3;i++) H.arrow(g,290+i*70,y0-40-gap-90,290+i*70,y0-40-gap-55,H.colors.c1,2.5);
        R(g,262,y0-40-12,196,12,'#e2a04a',null);
        T(g,360,y0+80,'Heated matched steel dies (150–180 °C): SMC/BMC or prepreg charge squeezed to shape and cured',H.colors.fg2,12,'middle');
        T(g,600,y0-150,'press',H.colors.c1,12);
        ro.innerHTML='<b>Compression moulding</b>: high pressure (MPa), fast cycle, both faces finished, tight tolerances.\nHigh tooling cost → high volume parts: brackets, fairings, cabin fittings, access panels.';
        return;
      }
      R(g,100,y0,520,30,'#56627a','#8090a8',1.5); T(g,110,y0+20,'mould (release agent + gel coat)',H.colors.fg,11);
      var layers=5, th = mode==='hand'?12:12-8*dp/101;
      var void_ = mode==='hand'?4: Math.max(0.3, 4 - 3.7*dp/101);
      var Vf = mode==='hand'?0.30: 0.30+0.28*dp/101;
      for (var k=0;k<layers;k++) R(g,160,y0-(k+1)*th,400,th,k%2?'#7a6a3a':'#6a7a3a','#222',0.5);
      var r=rnd(3); for (var m=0;m<Math.round(void_*6);m++) C(g,170+r()*380,y0-r()*layers*th,2+r()*2,BG);
      if (mode==='hand'){
        R(g,300,y0-layers*th-50,90,20,'#8b6b4a',null,1,{rx:6}); L(g,345,y0-layers*th-50,370,y0-layers*th-110,'#8b6b4a',5);
        T(g,410,y0-layers*th-40,'roller/brush: resin worked into fabric by hand',H.colors.fg2,12);
        ro.innerHTML='<b>Hand lay-up</b>: Vf ≈ 30%, voids ≈ 4%. Cheap, large one-off parts (gliders, light aircraft, fairings, repairs).\nQuality depends on operator; open mould → styrene/epoxy fumes (PPE, ventilation).';
      } else {
        var top=y0-layers*th;
        P(g,'M120,'+y0+' L140,'+(top-18)+' L580,'+(top-18)+' L600,'+y0,null,H.colors.c1,2,{'stroke-dasharray':'6 3'});
        R(g,150,top-12,420,6,'#999',null); T(g,110,y0+50,'dashed blue = vacuum bag film (over breather + peel ply), sealed with tacky tape',H.colors.c1,11,'start');
        L(g,600,y0-5,660,y0-60,H.colors.fg2,4); T(g,660,y0-66,'to vacuum pump',H.colors.fg2,11,'middle');
        for (var a=0;a<5;a++) H.arrow(g,190+a*85,top-60,190+a*85,top-22,H.colors.c1,1.8);
        T(g,360,top-68,'atmosphere pushes: Δp = 101 − '+pb+' = '+dp+' kPa',H.colors.c1,12,'middle');
        ro.innerHTML='<b>Vacuum lay-up</b>: Δp = '+dp+' kPa → Vf ≈ '+(Vf*100).toFixed(0)+'%, voids ≈ '+void_.toFixed(1)+'%\nConsolidates plies, removes air & excess resin → higher strength/weight. Often + autoclave (≈700 kPa, 120–180 °C) for primary structure.';
      }
    }
    draw();
  }

  /* ===================== composites: rule of mixtures + ply angle ===================== */
  function visComposite(root, H){
    var c = H.controls(root);
    var cv = H.canvas(root, 720, 380);
    var F = {glass:{E:72,rho:2.54,G:4.0,n:'E-glass'},kev:{E:124,rho:1.44,G:2.5,n:'Kevlar 49'},carb:{E:230,rho:1.80,G:5.0,n:'HS carbon'}};
    var ft = H.toggle(c,{label:'Fibre', options:[{value:'glass',label:'Glass (GFRP)'},{value:'kev',label:'Kevlar (AFRP)'},{value:'carb',label:'Carbon (CFRP)'}], value:'carb', onChange:draw});
    var sv = H.slider(c,{label:'<span class="v1">Fibre volume fraction V<sub>f</sub></span>', min:0.2, max:0.7, step:0.01, value:0.6, color:H.colors.c1, onInput:draw});
    var sa = H.slider(c,{label:'<span class="v2">Load angle to fibres θ</span>', min:0, max:90, step:1, value:0, unit:'°', color:H.colors.c2, onInput:draw});
    var ro = H.readout(root);
    var Em=3.5;
    function draw(){
      var ctx=cv.ctx; cv.clear(); var f=F[ft.value], Vf=sv.value, th=sa.value*Math.PI/180;
      var E1 = Vf*f.E + (1-Vf)*Em; var E2 = 1/(Vf/f.E*(ft.value==='carb'?16:ft.value==='kev'?12:1) + (1-Vf)/Em); var G12=f.G, nu=0.3;
      function Ex(t){ var cc=Math.cos(t), ss=Math.sin(t); return 1/(Math.pow(cc,4)/E1 + (1/G12 - 2*nu/E1)*cc*cc*ss*ss + Math.pow(ss,4)/E2); }
      var rho = Vf*f.rho + (1-Vf)*1.2;
      // ply drawing
      var px=170, py=190;
      ctx.save(); ctx.translate(px,py);
      ctx.fillStyle='#3a3020'; ctx.fillRect(-130,-110,260,220);
      ctx.save(); ctx.beginPath(); ctx.rect(-130,-110,260,220); ctx.clip();
      ctx.strokeStyle= ft.value==='carb'?'#9aa3b5':ft.value==='kev'?'#e6c34a':'#d9e6f0'; ctx.lineWidth=1.5;
      var sp = 14 - 14*(Vf-0.2); for (var y=-300;y<300;y+=Math.max(3,sp)){ ctx.beginPath(); ctx.moveTo(-300,y); ctx.lineTo(300,y); ctx.stroke(); }
      ctx.restore();
      ctx.restore();
      ctxText(ctx,'unidirectional ply, fibres horizontal',px,py+128,H.colors.muted,'11px system-ui','center');
      H.ctxArrow(ctx,px-Math.cos(th)*40,py+Math.sin(th)*40,px+Math.cos(th)*120,py-Math.sin(th)*120,H.colors.c2,3,12);
      H.ctxArrow(ctx,px+Math.cos(th)*40,py-Math.sin(th)*40,px-Math.cos(th)*120,py+Math.sin(th)*120,H.colors.c2,3,12);
      ctxText(ctx,'load, θ = '+sa.value+'°',px+Math.cos(th)*110+8,py-Math.sin(th)*110-8,H.colors.c2,'13px system-ui');
      // Ex vs theta plot
      var ax = H.axes(cv,{x0:0,x1:90,y0:0,y1:180,xlabel:'θ (°)',pad:{l:400,r:16,t:20,b:40},xticks:6,yticks:6});
      ax.plot(function(d){ return Ex(d*Math.PI/180); },H.colors.c2,2.4,0,90);
      ax.plot(function(){ return 73; },H.colors.muted,1.2,0,90);
      ctxText(ctx,'Al 2024 (73 GPa, isotropic)',ax.X(45),ax.Y(73)-6,H.colors.muted,'11px system-ui','center');
      ctxText(ctx,'E(θ) GPa',ax.X(0)+6,ax.Y(180)+12,H.colors.fg2,'12px system-ui'); var e = Ex(th); ctx.fillStyle=H.colors.c2; ctx.beginPath(); ctx.arc(ax.X(sa.value),ax.Y(Math.min(e,180)),6,0,7); ctx.fill();
      ro.innerHTML='<b>Rule of mixtures</b> E<sub>c</sub> = '+Vf.toFixed(2)+'×'+f.E+' + '+(1-Vf).toFixed(2)+'×'+Em+' = <b>'+E1.toFixed(1)+' GPa</b> (along fibres)\nE(θ = '+sa.value+'°) ≈ <b>'+e.toFixed(1)+' GPa</b>   ρ<sub>c</sub> = '+rho.toFixed(2)+' g/cm³   specific E = '+(E1/rho).toFixed(1)+' (Al ≈ 26)\nOff-axis stiffness collapses → lay plies at 0/±45/90° (quasi-isotropic) to suit load paths.';
    }
    draw();
  }

  /* ===================== GLARE / FML crack growth ===================== */
  function visGlare(root, H){
    var c = H.controls(root);
    var cv = H.canvas(root, 720, 380);
    var sn = H.slider(c,{label:'Flight cycles', min:0, max:100, step:1, value:40, unit:'×10³', onInput:draw});
    var ro = H.readout(root);
    function aAl(n){ return 5*Math.exp(0.045*n); }
    function aGl(n){ return 5+0.12*n; }
    function draw(){
      var ctx=cv.ctx; cv.clear(); var n=sn.value;
      // layup schematic
      var x0=30,y0=40; var lay=['Al','G','Al','G','Al'];
      lay.forEach(function(l,i){ ctx.fillStyle = l==='Al'?'#9aa7bd':'#d9b44a'; ctx.fillRect(x0,y0+i*16,280,l==='Al'?12:4); });
      ctxText(ctx,'GLARE: thin Al sheets + glass-fibre/epoxy',x0,y0-12,H.colors.fg,'12px system-ui');
      var aG=aGl(n), aA=Math.min(aAl(n),200);
      // crack in Al layers only, fibres bridge
      ctx.strokeStyle='#0b0f16'; ctx.lineWidth=3;
      [0,2,4].forEach(function(i){ ctx.beginPath(); ctx.moveTo(x0+140-aG/2*0.8,y0+i*16+6); ctx.lineTo(x0+140+aG/2*0.8,y0+i*16+6); ctx.stroke(); });
      ctx.strokeStyle=H.colors.c3; ctx.lineWidth=1; for (var b=-aG/2*0.8;b<aG/2*0.8;b+=4){ ctx.beginPath(); ctx.moveTo(x0+140+b,y0+18); ctx.lineTo(x0+140+b,y0+54); ctx.stroke(); }
      ctxText(ctx,'intact glass fibres bridge the crack (green)',x0,y0+100,H.colors.c3,'11px system-ui');
      var ax = H.axes(cv,{x0:0,x1:100,y0:0,y1:200,xlabel:'flight cycles (×10³)',pad:{l:400,r:16,t:20,b:40},xticks:5,yticks:4});
      ax.plot(function(x){ var v=aAl(x); return v>200?NaN:v; },H.colors.c4,2.4,0,100);
      ax.plot(aGl,H.colors.c3,2.4,0,100);
      ax.plot(function(){return 120;},H.colors.bad,1,0,100);
      ctxText(ctx,'crack length a (mm)',ax.X(0)+6,ax.Y(200)+12,H.colors.fg2,'12px system-ui'); ctxText(ctx,'critical crack length',ax.X(2),ax.Y(120)-5,H.colors.bad,'11px system-ui');
      ctxText(ctx,'monolithic Al 2024',ax.X(45),ax.Y(60),H.colors.c4,'12px system-ui');
      ctxText(ctx,'GLARE',ax.X(80),ax.Y(aGl(80))-8,H.colors.c3,'12px system-ui');
      ctx.fillStyle=H.colors.c4; if (aAl(n)<=200){ ctx.beginPath(); ctx.arc(ax.X(n),ax.Y(aAl(n)),5,0,7); ctx.fill(); }
      ctx.fillStyle=H.colors.c3; ctx.beginPath(); ctx.arc(ax.X(n),ax.Y(aG),5,0,7); ctx.fill();
      // section of a monolithic skin
      ctx.fillStyle='#9aa7bd'; ctx.fillRect(x0,y0+150,280,20); ctxText(ctx,'monolithic Al skin',x0,y0+190,H.colors.c4,'11px system-ui');
      ctx.strokeStyle='#0b0f16'; ctx.lineWidth=3; ctx.beginPath(); ctx.moveTo(x0+140-Math.min(aA,280)/2*0.8,y0+160); ctx.lineTo(x0+140+Math.min(aA,280)/2*0.8,y0+160); ctx.stroke();
      var fail = aAl(n)>=120;
      ro.innerHTML='<b>'+n+'×10³ cycles</b>: Al crack ≈ '+(fail?'<b>FAILED (> critical)</b>':aAl(n).toFixed(0)+' mm')+'   GLARE crack ≈ '+aG.toFixed(0)+' mm (slow, ~linear)\nGLARE (A380 upper fuselage): ~10% lighter, excellent fatigue, impact & fire burn-through resistance, no corrosion through glass layers.';
    }
    draw();
  }

  /* ===================== corrosion: pit / crevice ===================== */
  function visPit(root, H){
    var c = H.controls(root);
    var s = H.svg(root, 720, 340); var g = H.svgEl(s,'g');
    var mode='pit';
    H.toggle(c,{label:'Mechanism', options:[{value:'pit',label:'Pitting'},{value:'crev',label:'Crevice (lap joint)'}], value:'pit', onChange:function(v){ mode=v; draw(); }});
    var st = H.slider(c,{label:'Exposure time (salt/moisture)', min:0, max:100, step:1, value:50, unit:'%', onInput:draw});
    var ro = H.readout(root);
    function draw(){
      H.clear(g); var p=st.value/100;
      var y0=150;
      if (mode==='pit'){
        R(g,40,y0,640,150,'#56627a',null); L(g,40,y0,680,y0,H.colors.c3,3); T(g,50,y0-8,'passive Al₂O₃ film',H.colors.c3,11);
        R(g,40,y0-70,640,62,'rgba(80,140,220,0.18)',null); T(g,670,y0-50,'electrolyte (salt water, Cl⁻)',H.colors.c1,11,'end');
        var d = 10+110*p, w=14+20*p;
        P(g,'M'+(360-w/2)+','+y0+' C'+(360-w)+','+(y0+d*0.6)+' '+(360-w*0.6)+','+(y0+d)+' 360,'+(y0+d)+' C'+(360+w*0.6)+','+(y0+d)+' '+(360+w)+','+(y0+d*0.6)+' '+(360+w/2)+','+y0+' Z',BG,H.colors.c4,1.5);
        T(g,360+w+10,y0+d*0.7,'ANODE: Al → Al³⁺ + 3e⁻',H.colors.c4,12);
        T(g,360,y0+d-8,'Cl⁻, H⁺',H.colors.c5,11,'middle');
        T(g,60,y0-24,'CATHODE: O₂ + 2H₂O + 4e⁻ → 4OH⁻',H.colors.c1,12);
        H.arrow(g,360,y0+d-20,180,y0+20,H.colors.c5,1.5,{dash:'4 3'}); T(g,200,y0+40,'e⁻',H.colors.c5,12);
        C(g,400,y0-30,6,H.colors.c4); T(g,410,y0-26,'Cl⁻ breaks film',H.colors.c4,11,'start');
        ro.innerHTML='<b>Pit depth ≈ '+(d/120*2).toFixed(2)+' mm</b> (schematic) — small anode, large cathode → fast, deep, hidden attack.\nPit chemistry turns acidic (Al³⁺ hydrolysis) and attracts Cl⁻: self-sustaining. Pits are stress raisers → fatigue cracks start here.';
      } else {
        R(g,60,y0,600,26,'#56627a','#8090a8'); R(g,300,y0-26,380,26,'#6a7590','#8090a8');
        T(g,70,y0+44,'lower skin',H.colors.fg2,11); T(g,560,y0-34,'upper skin',H.colors.fg2,11);
        C(g,420,y0-13,8,'#9aa7bd','#333'); C(g,560,y0-13,8,'#9aa7bd','#333');
        // moisture into gap
        var pen = 20+240*p; R(g,300,y0-2,Math.min(pen,380),4,'rgba(80,140,220,0.7)',null);
        R(g,40,y0-60,250,34,'rgba(80,140,220,0.18)',null); T(g,50,y0-40,'O₂-rich outside: CATHODE',H.colors.c1,12);
        var cor = Math.max(0,pen-60); if (cor>0){ R(g,360,y0-4,cor,6,'#e8edf5',null,1,{opacity:0.8}); P(g,'M360,'+(y0-26)+' q'+(cor/2)+','+(10*p)+' '+cor+',0',null,'#e8edf5',3,{opacity:0.8}); }
        T(g,480,y0+60,'O₂-depleted crevice: ANODE — white Al(OH)₃ corrosion product',H.colors.c4,12,'middle');
        T(g,480,y0+80,'product swells → "pillowing" of skins, can pop rivets',H.colors.muted,11,'middle');
        ro.innerHTML='<b>Differential aeration cell</b>: O₂ cannot diffuse into the narrow gap, so the crevice becomes anodic and the open surface cathodic.\nTypical sites: lap joints, under fasteners, sealant gaps, galley/toilet floor beams.';
      }
    }
    draw();
  }

  /* ===================== SCC + prevention ===================== */
  function visSCC(root, H){
    var c = H.controls(root);
    var s = H.svg(root, 720, 340); var g = H.svgEl(s,'g');
    var on = {stress:true, mat:true, env:true};
    var tS = H.toggle(c,{label:'<span class="v2">Tensile stress</span>', options:[{value:true,label:'residual/applied'},{value:false,label:'shot peened'}], value:true, onChange:function(v){ on.stress=v; }});
    var tM = H.toggle(c,{label:'<span class="v3">Material</span>', options:[{value:true,label:'7075-T6'},{value:false,label:'7075-T73 (over-aged)'}], value:true, onChange:function(v){ on.mat=v; }});
    var tE = H.toggle(c,{label:'<span class="v1">Environment</span>', options:[{value:true,label:'bare, salt'},{value:false,label:'anodised + primer + sealed'}], value:true, onChange:function(v){ on.env=v; }});
    var ro = H.readout(root);
    var a = 0;
    H.loop(root, function(t,dt){
      var all = on.stress && on.mat && on.env;
      if (all) a = Math.min(1, a+dt*0.12); else a = Math.max(0, a-dt*0.0);
      if (!all && a>0.999) a=0;
      var key=[on.stress,on.mat,on.env,Math.round(a*60)].join();
      if (key===root._k) return; root._k=key;
      H.clear(g);
      var cols=[H.colors.c2,H.colors.c3,H.colors.c1], labs=['tensile stress','susceptible alloy/temper','corrosive environment'], st=[on.stress,on.mat,on.env];
      var cs=[[140,120],[220,120],[180,190]];
      cs.forEach(function(p,i){ C(g,p[0],p[1],70,st[i]?cols[i]:'none',cols[i],2).setAttribute('fill-opacity',0.18); T(g,p[0]+(i===0?-60:i===1?60:0),p[1]+(i===2?92:-78),labs[i],cols[i],12,'middle'); });
      T(g,180,145,all?'SCC':'—',all?H.colors.bad:H.colors.muted,16,'middle',700);
      // specimen
      var x0=360,y0=80; R(g,x0,y0,260,160,'#56627a','#8090a8');
      if (on.stress){ H.arrow(g,x0-8,y0+80,x0-50,y0+80,H.colors.c2,3); H.arrow(g,x0+268,y0+80,x0+310,y0+80,H.colors.c2,3); }
      var r=rnd(4); var x=x0+130, y=y0, d='M'+x+','+y; var depth = a*150;
      for (var k=0;k<20 && (y-y0)<depth;k++){ x+= (r()-0.5)*18; y+=8; d+=' L'+x+','+y; }
      if (depth>2) P(g,d,null,'#0b0f16',2.5);
      T(g,x0+130,y0+185,'intergranular crack grows ⟂ to stress',H.colors.fg2,11,'middle');
      ro.innerHTML = all ? '<b>All three present → stress-corrosion cracking</b>: brittle, branching, intergranular cracks at stresses well below yield.\nCrack depth ≈ '+(a*100).toFixed(0)+'% of section' : '<b>SCC prevented</b> — remove ANY one factor.\nPrevention: Alclad (sacrificial pure-Al cladding), anodising, chromate/epoxy primer & sealants, corrosion inhibiting compounds, shot peening (compressive surface), over-aged tempers, drainage holes, avoid dissimilar metals.';
    });
  }

  /* ===================== orthogonal drawing ===================== */
  function visOrtho(root, H){
    var c = H.controls(root);
    var s = H.svg(root, 720, 400); var g = H.svgEl(s,'g');
    var proj='3';
    H.toggle(c,{label:'Projection', options:[{value:'3',label:'Third angle (AS1100 preferred)'},{value:'1',label:'First angle'}], value:'3', onChange:function(v){ proj=v; draw(); }});
    var sc = H.toggle(c,{label:'<span class="v1">Scale</span>', options:[{value:0.5,label:'1:2'},{value:1,label:'1:1'},{value:1.5,label:'3:2'}], value:1, onChange:draw});
    var ro = H.readout(root);
    // bracket: L angle 100 long, 60 high, 40 deep, thickness 10, hole Ø16 in vertical leg
    function draw(){
      H.clear(g); var k=sc.value*1.5; var Lx=100*k, Hh=60*k, D=40*k, t=10*k, hd=16*k;
      var fx=190, fy=proj==='3'?320:190; // front view origin (bottom-left)
      function front(ox,oy){
        P(g,'M'+ox+','+oy+' h'+Lx+' v'+(-t)+' h'+(-(Lx-t))+' v'+(-(Hh-t))+' h'+(-t)+' Z',null,H.colors.fg,2);
        L(g,ox+t/2,oy-Hh*0.55-hd/2,ox+t/2,oy-Hh*0.55+hd/2,H.colors.fg,1,'6 3');
        L(g,ox-6,oy-Hh*0.55,ox+t+6,oy-Hh*0.55,H.colors.c3,0.8,'10 3 2 3');
      }
      function top(ox,oy){ // oy = top edge of top view
        R(g,ox,oy,Lx,D,null,H.colors.fg,2); L(g,ox+t,oy,ox+t,oy+D,H.colors.fg,2);
        L(g,ox,oy+D/2-hd/2,ox+t,oy+D/2-hd/2,H.colors.fg,1,'6 3'); L(g,ox,oy+D/2+hd/2,ox+t,oy+D/2+hd/2,H.colors.fg,1,'6 3');
        L(g,ox-8,oy+D/2,ox+t+8,oy+D/2,H.colors.c3,0.8,'10 3 2 3');
      }
      function side(ox,oy){ // right side view as seen from right, bottom-left ox
        R(g,ox,oy-Hh,D,Hh,null,H.colors.fg,2); L(g,ox,oy-t,ox+D,oy-t,H.colors.fg,2);
        C(g,ox+D/2,oy-Hh*0.55,hd/2,null,H.colors.fg,2);
        L(g,ox+D/2-hd,oy-Hh*0.55,ox+D/2+hd,oy-Hh*0.55,H.colors.c3,0.8,'10 3 2 3'); L(g,ox+D/2,oy-Hh*0.55-hd,ox+D/2,oy-Hh*0.55+hd,H.colors.c3,0.8,'10 3 2 3');
      }
      front(fx,fy);
      var gap=40;
      if (proj==='3'){ top(fx,fy-Hh-gap-D); side(fx+Lx+gap,fy); }
      else { top(fx,fy+gap); side(fx-gap-D,fy); }
      // left-hand side view of item in first angle is drawn to the left (view from right placed left). keep simple.
      H.dimension(g,fx,fy,fx+Lx,fy,String(100),proj==='3'?24:-Hh-22);
      H.dimension(g,fx,fy,fx,fy-Hh,String(60),-26);
      T(g,fx+t+6,fy-Hh*0.55-hd/2-4,'Ø16',H.colors.fg2,12);
      T(g,fx+Lx/2+t/2,fy-t-8,'FRONT VIEW',H.colors.muted,10,'middle');
      // projection symbol
      var sx=600, sy=340; var sym=H.svgEl(g,'g');
      function cone(x){ P(sym,'M'+x+','+(sy-12)+' L'+(x+34)+','+(sy-20)+' L'+(x+34)+','+(sy+20)+' L'+x+','+(sy+12)+' Z',null,H.colors.c5,1.5); L(sym,x-6,sy,x+40,sy,H.colors.c5,0.8,'8 2 2 2'); }
      function circ(x){ C(sym,x,sy,20,null,H.colors.c5,1.5); C(sym,x,sy,12,null,H.colors.c5,1.5); }
      if (proj==='3'){ cone(560); circ(640); } else { circ(560); cone(620); }
      T(g,600,sy+38,proj==='3'?'third-angle symbol':'first-angle symbol',H.colors.c5,11,'middle');
      T(g,20,385,'SCALE '+(sc.value===0.5?'1:2':sc.value===1?'1:1':'3:2')+'   ALL DIMENSIONS IN mm   (dimensions show TRUE size at any scale)',H.colors.fg2,11);
      ro.innerHTML='<b>'+(proj==='3'?'Third angle':'First angle')+'</b>: plan drawn '+(proj==='3'?'ABOVE':'BELOW')+' front view; right side view drawn on the '+(proj==='3'?'RIGHT':'LEFT')+'.\nLines: <b>thick continuous</b> = visible outline, <b>thin dashed</b> = hidden, <span style="color:var(--c3)"><b>thin chain</b></span> = centre line. Drawn 100 mm at '+(sc.value===0.5?'1:2 → 50 mm':sc.value===1?'1:1 → 100 mm':'3:2 → 150 mm')+' on paper.';
    }
    draw();
  }

  /* ===================== transition piece development ===================== */
  function visTransition(root, H){
    var c = H.controls(root);
    var s = H.svg(root, 720, 420); var g = H.svgEl(s,'g');
    var sh = H.slider(c,{label:'<span class="v2">Height h</span>', min:80, max:300, step:5, value:250, unit:'mm', color:H.colors.c2, onInput:draw});
    var so = H.slider(c,{label:'<span class="v3">Top offset (x)</span>', min:0, max:100, step:5, value:0, unit:'mm', color:H.colors.c3, onInput:draw});
    var ro = H.readout(root);
    function dist(a,b){ return Math.sqrt(Math.pow(a[0]-b[0],2)+Math.pow(a[1]-b[1],2)+Math.pow((a[2]||0)-(b[2]||0),2)); }
    function place(A,B,dA,dB,away){ var dx=B[0]-A[0], dy=B[1]-A[1], d=Math.hypot(dx,dy); var a=(dA*dA-dB*dB+d*d)/(2*d); var hh=Math.sqrt(Math.max(0,dA*dA-a*a)); var mx=A[0]+a*dx/d, my=A[1]+a*dy/d; var p1=[mx+hh*dy/d,my-hh*dx/d], p2=[mx-hh*dy/d,my+hh*dx/d]; function side(p){ return (dx*(p[1]-A[1])-dy*(p[0]-A[0])); } var sa=side(away); return (side(p1)*sa<0)?p1:p2; }
    function draw(){
      H.clear(g); var h=sh.value, ox=so.value;
      // bottom rectangle 400x300 centred at origin, top square 200x200 offset ox
      var B=[[-200,-150,0],[200,-150,0],[200,150,0],[-200,150,0]];
      var Tp=[[-100+ox,-100,h],[100+ox,-100,h],[100+ox,100,h],[-100+ox,100,h]];
      // plan view
      var k=0.42, px=150, py=150;
      function pp(p){ return [px+p[0]*k, py+p[1]*k]; }
      T(g,px,22,'PLAN (rectangle 400×300 → square 200×200)',H.colors.muted,11,'middle');
      var dB='', dT=''; B.forEach(function(p,i){ var q=pp(p); dB+=(i?'L':'M')+q[0]+','+q[1]; }); P(g,dB+'Z',null,H.colors.fg,1.8);
      Tp.forEach(function(p,i){ var q=pp(p); dT+=(i?'L':'M')+q[0]+','+q[1]; }); P(g,dT+'Z',null,H.colors.fg,1.8);
      for (var i=0;i<4;i++){ var a=pp(B[i]), b=pp(Tp[i]); L(g,a[0],a[1],b[0],b[1],H.colors.c1,1.5); var a2=pp(B[(i+1)%4]); L(g,a2[0],a2[1],b[0],b[1],H.colors.c4,1,'4 3'); }
      // true length diagram for line B0-T0
      var plan0 = Math.hypot(Tp[0][0]-B[0][0],Tp[0][1]-B[0][1]); var tl0=dist(B[0],Tp[0]);
      var tx=60, ty=400; L(g,tx,ty,tx+plan0*k,ty,H.colors.c1,2); L(g,tx,ty,tx,ty-h*k,H.colors.c2,2); L(g,tx+plan0*k,ty,tx,ty-h*k,H.colors.c5,2.5);
      T(g,tx+plan0*k/2,ty+14,'plan length '+plan0.toFixed(1),H.colors.c1,11,'middle'); T(g,tx-4,ty-h*k/2,'h',H.colors.c2,12,'end'); T(g,tx+plan0*k/2+8,ty-h*k/2,'TL '+tl0.toFixed(1),H.colors.c5,12);
      T(g,tx,ty-h*k-10,'True-length triangle (corner line)',H.colors.muted,11);
      // development: faces i: B[i],B[i+1],T[i+1],T[i]; triangulate with diagonal B[i+1]-T[i]
      var kd=0.36, ox2=420, oy2=380;
      var b0=[0,0], t0=[0, -dist(B[0],Tp[0])]; // start seam along corner line 0? place seam vertical
      var A=b0, Bt=t0; var prevOther=[100,0]; // dummy on right -> faces go left? choose away = point on the left
      prevOther=[-100,-50];
      var pts=[[A,Bt]]; var poly=[];
      for (var f=0;f<4;f++){
        var nb=B[(f+1)%4], nt=Tp[(f+1)%4], cb=B[f], ct=Tp[f];
        var Cb = place(A,Bt,dist(cb,nb),dist(ct,nb),prevOther);
        var Ct = place(Bt,Cb,dist(ct,nt),dist(nb,nt),A);
        poly.push([A,Cb,Ct,Bt]);
        prevOther=A; A=Cb; Bt=Ct;
      }
      // fit into box
      var xs=[],ys=[]; poly.forEach(function(q){ q.forEach(function(p){ xs.push(p[0]); ys.push(p[1]); }); });
      var minx=Math.min.apply(null,xs), maxx=Math.max.apply(null,xs), miny=Math.min.apply(null,ys), maxy=Math.max.apply(null,ys);
      var scl=Math.min(400/(maxx-minx), 330/(maxy-miny)); var bx=310-minx*scl, by=50-miny*scl;
      function q(p){ return [bx+p[0]*scl, by+p[1]*scl]; }
      poly.forEach(function(qd,i){ var d=''; qd.forEach(function(p,j){ var r=q(p); d+=(j?'L':'M')+r[0]+','+r[1]; }); P(g,d+'Z',i%2?'rgba(120,160,255,0.10)':'rgba(255,170,90,0.10)',H.colors.fg,1.5); var a1=q(qd[1]), a2=q(qd[3]); L(g,a1[0],a1[1],a2[0],a2[1],H.colors.c4,1,'4 3'); });
      var s0=q(poly[0][0]), s1=q(poly[0][3]); L(g,s0[0],s0[1],s1[0],s1[1],H.colors.c5,2.5);
      T(g,510,22,'DEVELOPMENT (pattern, scaled to fit) — seam in yellow',H.colors.muted,11,'middle');
      var slant = Math.sqrt(50*50+h*h);
      ro.innerHTML='<b>Corner line TL</b> = √(plan² + h²) = √('+plan0.toFixed(1)+'² + '+h+'²) = <b>'+tl0.toFixed(1)+' mm</b>\nEach face triangulated (pink diagonals) → each triangle built from 3 true lengths. '+(ox===0?'Long-side face true height = √(50² + h²) = '+slant.toFixed(1)+' mm':'Offset top → every corner line has a different true length.');
    }
    draw();
  }

  /* ===================== graphical mechanics: climb ===================== */
  function visClimb(root, H){
    var c = H.controls(root);
    var s = H.svg(root, 720, 380); var g = H.svgEl(s,'g');
    var sg = H.slider(c,{label:'<span class="v6">Climb angle γ</span>', min:0, max:20, step:0.5, value:8, unit:'°', color:H.colors.c6, onInput:draw});
    var sw = H.slider(c,{label:'<span class="v4">Weight W</span>', min:20, max:80, step:1, value:60, unit:'kN', color:H.colors.c4, onInput:draw});
    var sd = H.slider(c,{label:'<span class="v2">Drag D</span>', min:2, max:12, step:0.5, value:5, unit:'kN', color:H.colors.c2, onInput:draw});
    var ro = H.readout(root);
    function draw(){
      H.clear(g); var gm=sg.value*Math.PI/180, W=sw.value, D=sd.value; var Lf=W*Math.cos(gm), Tt=D+W*Math.sin(gm);
      // space diagram
      var cx=170, cy=200, k=2.2;
      var ux=Math.cos(gm), uy=-Math.sin(gm); // flight path dir (svg)
      var g2=H.svgEl(g,'g',{transform:'rotate('+(-sg.value)+' '+cx+' '+cy+')'});
      P(g2,'M'+(cx-60)+','+cy+' q60,-14 110,0 q-50,10 -110,0 Z','#56627a','#8090a8',1.5);
      L(g2,cx-20,cy,cx+10,cy-26,'#8090a8',3); L(g2,cx-58,cy,cx-62,cy-20,'#8090a8',3);
      T(g,cx,30,'Space diagram (not to scale)',H.colors.muted,11,'middle');
      H.arrow(g,cx,cy,cx+ux*70,cy+uy*70,H.colors.c3,3,{label:'T'});
      H.arrow(g,cx,cy,cx-ux*55,cy-uy*55,H.colors.c2,3,{label:'D',dx:-18});
      H.arrow(g,cx,cy,cx+Math.sin(gm)*90,cy-Math.cos(gm)*90,H.colors.c1,3,{label:'L'});
      H.arrow(g,cx,cy,cx,cy+90,H.colors.c4,3,{label:'W'});
      L(g,cx-120,cy,cx+130,cy,H.colors.muted,1,'4 4'); T(g,cx+110,cy-6,'γ',H.colors.c6,13);
      // force polygon to scale: W down, then L, then T, then D closes
      var sx0=470, sy0=80; k=260/80;
      var p0=[sx0,sy0], p1=[sx0,sy0+W*k];
      var p2=[p1[0]+Math.sin(gm)*0+(-Math.sin(gm))*0, 0]; // compute properly below
      // L direction: perpendicular to flight path, up-and-back: (−sinγ, −cosγ) in svg with x right
      p2=[p1[0]-Math.sin(gm)*Lf*k, p1[1]-Math.cos(gm)*Lf*k];
      var p3=[p2[0]+Math.cos(gm)*Tt*k, p2[1]-Math.sin(gm)*Tt*k];
      var p4=[p3[0]-Math.cos(gm)*D*k, p3[1]+Math.sin(gm)*D*k];
      H.arrow(g,p0[0],p0[1],p1[0],p1[1],H.colors.c4,2.5); T(g,p0[0]-8,(p0[1]+p1[1])/2,'W = '+W,H.colors.c4,12,'end');
      H.arrow(g,p1[0],p1[1],p2[0],p2[1],H.colors.c1,2.5); T(g,(p1[0]+p2[0])/2+8,(p1[1]+p2[1])/2+30,'L = '+Lf.toFixed(1),H.colors.c1,12);
      H.arrow(g,p2[0],p2[1],p3[0],p3[1],H.colors.c3,2.5); T(g,(p2[0]+p3[0])/2,(p2[1]+p3[1])/2-8,'T = '+Tt.toFixed(1),H.colors.c3,12,'middle');
      H.arrow(g,p3[0],p3[1],p4[0],p4[1],H.colors.c2,2.5); T(g,p3[0]+6,p3[1]+16,'D',H.colors.c2,12);
      T(g,560,24,'Force polygon to scale (1 unit : '+(1/k).toFixed(2)+' kN) — closes ⇒ equilibrium',H.colors.muted,11,'middle');
      ro.innerHTML='Steady climb (ΣF = 0): <b>L = W cos γ = '+Lf.toFixed(1)+' kN</b>,  <b>T = D + W sin γ = '+Tt.toFixed(1)+' kN</b>\nGraphically: draw W to scale, then lines ∥ L and ∥ T/D; measure the closing sides.';
    }
    draw();
  }

  /* ===================== CAD 3D ===================== */
  function visCAD(root, H){
    var c = H.controls(root);
    var cv = H.canvas(root, 720, 360);
    var vm = H.toggle(c,{label:'View', options:[{value:'iso',label:'Isometric'},{value:'persp',label:'Perspective'},{value:'ortho',label:'Front (2D)'}], value:'iso', onChange:function(){}});
    var sk = H.toggle(c,{label:'Display', options:[{value:'wire',label:'Wireframe'},{value:'solid',label:'Shaded solid'}], value:'solid', onChange:function(){}});
    var spin = H.toggle(c,{label:'Spin', options:[{value:true,label:'on'},{value:false,label:'off'}], value:true, onChange:function(){}});
    var st = H.slider(c,{label:'<span class="v3">Taper ratio</span> (tip/root)', min:0.3, max:1, step:0.05, value:0.5, color:H.colors.c3, onInput:function(){}});
    var ro = H.readout(root);
    // NACA 0012-ish profile
    var prof=[]; for (var i=0;i<=16;i++){ var x=1-0.5*(1-Math.cos(Math.PI*i/16)); var t=0.6*(0.2969*Math.sqrt(x)-0.126*x-0.3516*x*x+0.2843*x*x*x-0.1015*x*x*x*x); prof.push([x,t]); }
    var outline = prof.concat(prof.slice(1,-1).reverse().map(function(p){ return [p[0],-p[1]]; }));
    var ang=0.6;
    H.loop(root, function(tm,dt){
      if (spin.value) ang += dt*0.5;
      var key=[ang.toFixed(3),vm.value,sk.value,st.value].join();
      if (key===root._k) return; root._k=key;
      var ctx=cv.ctx; cv.clear(); var tr=st.value; var span=4, sweep=0.5;
      function sec(z){ var ch = 1 - (1-tr)*z/span; var off = sweep*z/span; return outline.map(function(p){ return [off + p[0]*ch - 0.25, p[1]*ch, z - span/2]; }); }
      var S0=sec(0), S1=sec(span);
      var mode=vm.value;
      function proj(p){ var x=p[0], y=p[1], z=p[2];
        if (mode==='ortho') return [360+z*70, 180-x*70];
        var ca=Math.cos(ang), sa=Math.sin(ang); var X=x*ca - z*sa, Z=x*sa + z*ca; var el=0.9; var Y=y*Math.cos(el) - Z*Math.sin(el); var Z2=y*Math.sin(el)+Z*Math.cos(el);
        if (mode==='persp'){ var f=6/(6+Z2); return [360+X*95*f, 190-Y*95*f]; }
        return [360+X*95, 190-Y*95]; }
      var P0=S0.map(proj), P1=S1.map(proj);
      if (sk.value==='solid'){
        for (var k=0;k<P0.length;k++){ var n=(k+1)%P0.length; var a=P0[k],b=P0[n],cc=P1[n],d=P1[k]; var shade=60+60*Math.abs(Math.sin(k/P0.length*6.28+ang)); ctx.fillStyle='rgb('+Math.round(shade*0.7)+','+Math.round(shade*0.9)+','+Math.round(shade*1.4)+')'; ctx.beginPath(); ctx.moveTo(a[0],a[1]); ctx.lineTo(b[0],b[1]); ctx.lineTo(cc[0],cc[1]); ctx.lineTo(d[0],d[1]); ctx.closePath(); ctx.fill(); }
      }
      ctx.strokeStyle=H.colors.c1; ctx.lineWidth=1.3;
      [P0,P1].forEach(function(PP){ ctx.beginPath(); PP.forEach(function(p,j){ if(j) ctx.lineTo(p[0],p[1]); else ctx.moveTo(p[0],p[1]); }); ctx.closePath(); ctx.stroke(); });
      if (sk.value==='wire'){ for (var m=0;m<P0.length;m+=3){ ctx.beginPath(); ctx.moveTo(P0[m][0],P0[m][1]); ctx.lineTo(P1[m][0],P1[m][1]); ctx.stroke(); } }
      ctxText(ctx,'Wing panel = NACA 0012 sketch → loft between root & tip sections (parametric)',20,24,H.colors.fg2,'12px system-ui');
      ro.innerHTML='<b>Parametric model</b>: change taper '+tr.toFixed(2)+' → whole model, drawings & mass properties update automatically.\nCAD output: pictorial renders, auto 2D AS1100 views, FEA/CFD meshes, CNC (CAM) toolpaths, 3D printing files.';
    });
  }

  /* ===================== teamwork: Gantt ===================== */
  function visTeam(root, H){
    var c = H.controls(root);
    var s = H.svg(root, 720, 320); var g = H.svgEl(s,'g');
    var sn = H.slider(c,{label:'<span class="v1">Team size</span>', min:1, max:5, step:1, value:3, onInput:draw});
    var ro = H.readout(root);
    var tasks=[['Research brief',3,[]],['Concept sketches',4,[0]],['Material selection',3,[0]],['CAD model',5,[1]],['Stress calc / FEA',4,[1,2]],['Drawings AS1100',3,[3]],['Report & presentation',3,[4,5]]];
    function draw(){
      H.clear(g); var n=sn.value; var start=[], fin=[], who=[]; var free=[]; for (var i=0;i<n;i++) free.push(0);
      tasks.forEach(function(t,i){ var ready=0; t[2].forEach(function(d){ ready=Math.max(ready,fin[d]); }); var best=0; for (var j=1;j<n;j++) if (Math.max(free[j],ready)<Math.max(free[best],ready)) best=j; var st=Math.max(free[best],ready); start[i]=st; fin[i]=st+t[1]; free[best]=fin[i]; who[i]=best; });
      var tot=Math.max.apply(null,fin); var k=420/25;
      var cols=[H.colors.c1,H.colors.c2,H.colors.c3,H.colors.c4,H.colors.c6];
      tasks.forEach(function(t,i){ var y=30+i*36; T(g,20,y+16,t[0],H.colors.fg2,12); R(g,200+start[i]*k,y,t[1]*k,22,cols[who[i]],null,1,{rx:4,opacity:0.85}); T(g,204+start[i]*k,y+15,'M'+(who[i]+1),'#0b1018',11,'start',700); });
      for (var d=0;d<=25;d+=5){ L(g,200+d*k,24,200+d*k,290,H.colors.grid,1); T(g,200+d*k,306,d+' d',H.colors.muted,10,'middle'); }
      L(g,200+tot*k,20,200+tot*k,292,H.colors.c5,2,'5 3'); T(g,200+tot*k+4,18,'finish day '+tot,H.colors.c5,11);
      ro.innerHTML='<b>'+n+' member'+(n>1?'s':'')+'</b> → project time <b>'+tot+' days</b> (serial = 25 days). Critical path: brief → sketches → CAD → drawings → report = 18 days.\nBeyond the critical path more people do not help — benefit comes from shared expertise, checking each other\'s work, and clear roles.';
    }
    draw();
  }

  /* ===================== Engineering Report ===================== */
  function visReport(root, H){
    var c = H.controls(root);
    var s = H.svg(root, 720, 360); var g = H.svgEl(s,'g');
    var aspects = [
      ['Nature & range of work','Design, stress analysis, aerodynamics, propulsion, avionics, maintenance & airworthiness (CASA), testing, certification.'],
      ['Engineers as managers','Lead multidisciplinary teams, budgets, schedules, risk, quality systems (AS9100), sign off airworthiness.'],
      ['Technologies unique','Composites (CFRP, GLARE), fly-by-wire, CFD & wind tunnels, NDT, turbofan/UAV tech, additive-manufactured Ti parts.'],
      ['Current projects & innovations','e.g. sustainable aviation fuel, electric/hydrogen aircraft, eVTOL, autonomous drones, Boeing MQ-28 (Australia).'],
      ['Health & safety','Composite dust & resin fumes, noise, working at heights, radiation in NDT, fuel/hydraulics; WHS Act, SDS, PPE.'],
      ['Ethics','Safety over cost/schedule, honest reporting of defects, environmental noise & emissions, military work, Engineers Australia Code.'],
      ['Career prospects','Airlines (Qantas), defence (RAAF, BAE), manufacturers, MROs, space sector; Australia & overseas.'],
      ['Training','4-yr BE (Hons) Aeronautical, Engineers Australia accreditation, chartered status (CPEng), CPD; licensed AME for maintenance.']
    ];
    var sel=0;
    var tg = H.slider(c,{label:'Report aspect', min:0, max:7, step:1, value:0, fmt:function(v){ return aspects[v][0]; }, onInput:function(v){ sel=v; draw(); }});
    var ro = H.readout(root);
    var structure=['Title page','Executive summary / Abstract','Table of contents','Introduction (aim, scope)','Body: profession aspects','Analysis: calcs, drawings, CAD','Conclusion & recommendations','References / bibliography','Appendices'];
    function draw(){
      H.clear(g);
      R(g,20,16,230,330,'#e8edf5',null,1,{rx:6}); T(g,135,38,'ENGINEERING REPORT',BG,12,'middle',700);
      structure.forEach(function(sx,i){ var y=64+i*31; var hi=i===4; R(g,32,y-15,206,24,hi?'#4f8cff':'#c9d3e3',null,1,{rx:4}); T(g,40,y+2,(i+1)+'. '+sx,hi?'#fff':BG,11,'start',hi?700:400); });
      aspects.forEach(function(a,i){ var y=26+i*40; var on=i===sel; R(g,280,y,420,32,on?'rgba(79,140,255,0.25)':'#121a27',on?H.colors.c1:H.colors.line,1,{rx:6}); T(g,292,y+20,a[0],on?H.colors.fg:H.colors.fg2,12,'start',on?700:400); });
      L(g,238,64+4*31-3,280,26+sel*40+16,H.colors.c1,1.5,'4 3');
      ro.innerHTML='<b>'+aspects[sel][0]+':</b> '+aspects[sel][1]+'\nUse headings, numbered figures/tables with captions, SI units, Harvard referencing; present with word processor + CAD + spreadsheets/slides.';
    }
    draw();
  }

  /* check visual: transition triangle */
  function chkTL(root,H){ var s=H.svg(root,520,220); var g=H.svgEl(s,'g'); var k=0.6; L(g,40,190,40+111.8*k*1.6,190,H.colors.c1,2.5); L(g,40,190,40,190-250*k,H.colors.c2,2.5); L(g,40+111.8*k*1.6,190,40,190-250*k,H.colors.c5,3); T(g,40+55*k*1.6,208,'plan length 111.8 mm',H.colors.c1,12,'middle'); T(g,34,110,'h = 250',H.colors.c2,12,'end'); T(g,130,100,'TL = 273.9 mm',H.colors.c5,13,'start',600); }
  function chkPoly(root,H){ var s=H.svg(root,520,260); var g=H.svgEl(s,'g'); var gm=8*Math.PI/180, k=3.2; var p0=[260,20], p1=[260,20+60*k]; var Lf=59.42, Tt=13.35; var p2=[p1[0]-Math.sin(gm)*Lf*k,p1[1]-Math.cos(gm)*Lf*k]; var p3=[p2[0]+Math.cos(gm)*Tt*k,p2[1]-Math.sin(gm)*Tt*k]; H.arrow(g,p0[0],p0[1],p1[0],p1[1],H.colors.c4,2.5); H.arrow(g,p1[0],p1[1],p2[0],p2[1],H.colors.c1,2.5); H.arrow(g,p2[0],p2[1],p3[0],p3[1],H.colors.c3,2.5); H.arrow(g,p3[0],p3[1],p0[0],p0[1],H.colors.c2,2.5); T(g,266,120,'W = 60 kN',H.colors.c4,12); T(g,170,140,'L = 59.4 kN',H.colors.c1,12,'end'); T(g,240,14,'T = 13.4 kN',H.colors.c3,12,'end'); T(g,300,40,'D = 5 kN',H.colors.c2,12); }

  HSC.registerModule({
    subject:'engineering', id:'e3', title:'Aeronautical Engineering', order:3, part:2,
    topics:[
      { id:'e3b-t1', title:'Non-destructive testing of aircraft materials',
        iq:'Syllabus focus: describe non-destructive tests used on aircraft materials and components (dye penetrant, X-ray/gamma ray, magnetic particle, ultrasonic).',
        points:[
          { id:'e3b-t1-1', title:'Dye penetrant & magnetic particle testing',
            syllabus:'specialised testing of aircraft materials: dye penetrant, magnetic particle — describe non-destructive tests used on aircraft materials and components',
            intuition:'<p>Both methods make an invisible surface crack <i>visible</i>. Dye penetrant uses capillary action to soak coloured liquid into a crack and a chalky developer to suck it back out as a bright line. Magnetic particle testing magnetises a steel part: a crack forces the magnetic field to leak out of the surface, and iron powder piles up there.</p>',
            visual:{init:visDyeMPI},
            formula:'<div class="eq"><span class="e">clean → <span class="v4">penetrant</span> + dwell → remove excess → developer → inspect</span></div><ul class="vars"><li><b class="v4">Dye penetrant</b> any non-porous material (Al, Ti, steel, composites); surface-breaking flaws only</li><li><b class="v1">Magnetic particle</b> ferromagnetic only (steel landing gear, engine mounts); surface & just sub-surface; crack must cross the <span class="v1">field</span></li><li><b class="v5">Indication</b> much wider than the real crack — easy to see</li></ul>',
            trap:'<b>Trap:</b> Saying magnetic particle testing can inspect aluminium or titanium airframes — they are non-ferromagnetic. Also, neither method finds <i>internal</i> flaws; that needs ultrasonic or radiography.',
            check:{ q:'An aircraft maintenance engineer must inspect (i) a 2024-T3 aluminium wheel hub and (ii) a high-strength steel landing-gear axle for fatigue cracks. Recommend a suitable surface NDT method for EACH and justify your choices with reference to how each method works.', marks:4,
              steps:['(i) Al hub is non-ferromagnetic, so use <b>dye (liquid) penetrant</b>: after cleaning, red/fluorescent penetrant is drawn into surface cracks by capillary action; excess is removed and developer draws it back out as a visible indication.','(ii) Steel axle is ferromagnetic, so <b>magnetic particle</b> testing can be used: the part is magnetised, a crack causes flux leakage at the surface, and applied iron particles (often fluorescent) collect along it.','MPI also detects slightly sub-surface cracks and is quick; field applied in two perpendicular directions so cracks of any orientation are found.','Both only detect surface/near-surface flaws; internal flaws would need ultrasonic or radiography.'],
              criteria:[['Selects dye penetrant for Al with justification (non-ferrous)',1],['Describes dye penetrant process (capillary action, developer)',1],['Selects magnetic particle for steel with justification (ferromagnetic)',1],['Describes flux leakage at crack attracting particles',1]] } },
          { id:'e3b-t1-2', title:'Ultrasonic testing (pulse-echo A-scan)',
            syllabus:'specialised testing of aircraft materials: ultrasonic — describe non-destructive tests used on aircraft materials and components',
            intuition:'<p>A probe sends a short burst of high-frequency sound (1–10 MHz) into the part. Sound bounces off any boundary — the back wall, or a hidden crack or delamination — and the echo&apos;s return time tells you how deep the reflector is. Like sonar, but inside metal or composite.</p>',
            visual:{init:visUltra},
            formula:'<div class="eq"><span class="e"><span class="v2">d</span> = <span class="frac"><span><span class="v1">v</span> t</span><span>2</span></span></span><span class="e">v = fλ</span></div><ul class="vars"><li><b class="v2">d</b> depth of reflector (m)</li><li><b class="v1">v</b> speed of sound in the material (Al ≈ 6320 m/s)</li><li><b>t</b> round-trip echo time (s) — hence ÷2</li></ul>',
            trap:'<b>Trap:</b> Forgetting the factor of 2 — the echo time is for the sound to go <i>down and back</i>. Also note ultrasound needs a couplant (gel) because air reflects nearly all the sound.',
            check:{ q:'A 25.0 mm thick aluminium wing spar fitting is tested with a pulse-echo ultrasonic probe (speed of sound in aluminium = 6320 m/s). An echo is received 4.10 µs after the initial pulse, before the back-wall echo.<br>(a) Calculate the depth of the flaw. (b) Calculate the expected back-wall echo time. (c) State TWO advantages of ultrasonic testing over dye penetrant for this part.', marks:4,
              steps:['(a) d = vt/2 = 6320 × 4.10×10⁻⁶ / 2 = 0.012956 m ≈ <b>13.0 mm</b> below the surface.','(b) t = 2T/v = 2 × 0.0250 / 6320 = 7.91×10⁻⁶ s = <b>7.91 µs</b>.','(c) Detects internal (sub-surface) flaws, not just surface-breaking ones; gives depth and size of the flaw; one-sided access; instant result, no hazardous radiation.'],
              criteria:[['Correct flaw depth with ÷2 and units (13.0 mm)',1],['Correct back-wall echo time (7.91 µs)',1],['Two valid advantages',2]] } },
          { id:'e3b-t1-3', title:'Radiography: X-ray and gamma ray',
            syllabus:'specialised testing of aircraft materials: X-ray, gamma ray — describe non-destructive tests used on aircraft materials and components',
            intuition:'<p>Radiation passing through a part is absorbed more by thick, dense material and less where there is a void or crack. So a film (or digital detector) behind the part gets darker where material is missing, producing a shadow picture of the inside. X-rays come from a powered tube; gamma rays come from a radioactive isotope.</p>',
            visual:{init:visXray},
            formula:'<div class="eq"><span class="e">I = I<sub>0</sub> e<sup>−µ<span class="v3">x</span></sup></span></div><ul class="vars"><li><b>I</b> transmitted intensity → film darkness</li><li><b>µ</b> absorption coefficient (higher for denser metals)</li><li><b class="v3">x</b> thickness of material in the beam</li><li><b class="v1">beam</b> crack must lie roughly parallel to the beam to show</li></ul>',
            trap:'<b>Trap:</b> Claiming radiography reliably finds all cracks. Thin cracks perpendicular to the beam remove almost no thickness and are easily missed; radiography is best for volumetric flaws (porosity, inclusions, corrosion under skin) and needs strict radiation safety.',
            check:{ q:'Compare X-ray and gamma-ray radiography for inspecting the internal structure of a composite helicopter rotor blade fitting in a hangar and an aluminium casting on a remote airstrip. Include ONE safety requirement.', marks:4,
              steps:['Both pass ionising radiation through the part; voids/porosity/cracks parallel to the beam absorb less, appearing darker on the film, giving a permanent record of internal flaws.','X-ray: tube needs electrical power, energy (kV) adjustable for good contrast on low-density composites; switched off when not in use → suits the hangar.','Gamma (e.g. Ir-192): isotope source, portable, no power needed → suits the remote airstrip and thick sections, but fixed energy, poorer contrast and always emitting.','Safety: controlled exclusion zone, shielding, dosimeter badges, licensed operator (time, distance, shielding).'],
              criteria:[['Describes principle of radiography (differential absorption → image)',1],['Valid comparison favouring X-ray for composite fitting in hangar',1],['Valid comparison favouring gamma for remote site',1],['Appropriate safety requirement',1]] } }
        ] },
      { id:'e3b-t2', title:'Aluminium alloys, heat treatment & fatigue',
        iq:'Syllabus focus: analyse structure/property relationships, uses and appropriateness of aluminium alloys; investigate the effects of heat treatment on structure and properties of aluminium alloys.',
        points:[
          { id:'e3b-t2-1', title:'Aluminium alloys: Al–Si, Al–Si–Mg, Al–Cu',
            syllabus:'aluminium and aluminium alloys used in aircraft including aluminium silicon, aluminium silicon magnesium, aluminium copper; structure/property relationship and alloy applications; changes in macrostructure and microstructure; changes in properties',
            intuition:'<p>Pure aluminium is light and corrosion resistant but soft. Adding silicon lowers the melting point and makes it flow well into moulds (casting alloys); adding a little magnesium lets the casting be heat treated to higher strength; adding copper gives the strongest heat-treatable wrought alloys (2xxx) used for fuselage skins, at the cost of corrosion resistance.</p>',
            visual:{init:visAlSi},
            formula:'<div class="eq"><span class="e">L → α + Si &nbsp;(eutectic, 12.6% Si, 577 °C)</span><span class="e">primary α fraction = <span class="frac"><span>C<sub>E</sub> − <span class="v1">C<sub>0</sub></span></span><span>C<sub>E</sub> − C<sub>α</sub></span></span></span></div><ul class="vars"><li><b>Al–Si</b> (e.g. LM6, 12% Si): excellent fluidity, low shrinkage → thin intricate castings, not heat-treatable</li><li><b>Al–Si–Mg</b> (A356, 7% Si 0.3% Mg): Mg₂Si precipitates → heat-treatable castings: wheels, pump & gearbox housings</li><li><b>Al–Cu</b> (2024, 4.4% Cu): high strength & fatigue resistance → fuselage skins, lower wing; poor corrosion → Alclad</li><li><b>Ti alloys</b> (Ti-6Al-4V) for hot, highly loaded parts: engine pylons, fan blades, landing gear beams</li></ul>',
            trap:'<b>Trap:</b> Linking properties to composition without the microstructure. Band 6 answers say <i>why</i>: e.g. eutectic Al–Si has the lowest melting point and freezes at one temperature (no mushy zone) → good fluidity; Cu forms CuAl₂ precipitates that block dislocations → strength.',
            check:{ q:'An aircraft pump housing is sand cast from an Al–7% Si alloy. Using the Al–Si equilibrium diagram (eutectic 12.6% Si at 577 °C; maximum solubility of Si in α = 1.65%):<br>(a) Calculate the percentage of primary α just below 577 °C. (b) Describe the room-temperature microstructure. (c) Explain why adding 0.3% Mg improves the alloy for this application.', marks:5,
              steps:['(a) Lever rule: primary α = (12.6 − 7)/(12.6 − 1.65) = 5.6/10.95 = 0.511 → <b>≈ 51%</b> primary α; the remaining ≈ 49% is eutectic.','(b) Hypoeutectic: dendrites of primary α (Al-rich solid solution) surrounded by an α + Si eutectic (brittle Si needles/plates).','(c) Mg combines with Si forming Mg₂Si, which can be dissolved by solution treatment and precipitated by ageing (T6) → fine precipitates obstruct dislocation movement → higher strength/hardness, while keeping good castability and corrosion resistance.'],
              criteria:[['Correct lever rule set-up',1],['Correct answer ≈ 51% primary α',1],['Describes hypoeutectic microstructure (primary α + eutectic)',1],['Explains Mg₂Si allows precipitation hardening',1],['Links precipitates to dislocation obstruction / increased strength',1]] } },
          { id:'e3b-t2-2', title:'Heat treatment: solution, quench, age hardening',
            syllabus:'heat treatment of applicable alloys — investigate the effects of heat treatment on the structure and properties of aluminium alloys (precipitation/age hardening, over-ageing, annealing)',
            intuition:'<p>Heat the alloy until all the copper dissolves into the aluminium, then quench so the copper is trapped (a supersaturated solid solution). Gently re-heating lets the copper cluster into millions of tiny precipitates that act like speed-bumps for dislocations, so the metal hardens. Leave it too long or too hot and the precipitates grow coarse and few: it softens again (over-aged).</p>',
            visual:{init:visAge},
            formula:'<div class="eq"><span class="e">α + θ(CuAl₂) <span class="v2">→ 500 °C</span> α<sub>ss</sub> <span class="v1">→ quench</span> SSSS <span class="v2">→ age</span> GP zones → θ′′ → θ′ → θ</span></div><ul class="vars"><li><b class="v2">Solution treatment</b> ~495–505 °C for 2024 (below eutectic 548 °C)</li><li><b class="v1">Quench</b> rapid water quench: traps Cu in solution, soft & formable (W temper)</li><li><b>T4</b> natural ageing at room temp (days); <b>T6</b> artificial ageing ~120–190 °C to peak</li><li><b>Over-ageing</b> coarse incoherent θ → lower strength but better SCC resistance (T73)</li><li><b>Annealing</b> ~415 °C, slow cool → soft, ductile (O temper)</li></ul>',
            trap:'<b>Trap:</b> Saying the quench hardens aluminium (as in steel). In Al alloys the quench gives a <i>soft</i> supersaturated solution; the hardening happens later during ageing. Rivets (2117/2024) are kept refrigerated after quenching to delay natural ageing ("ice-box rivets").',
            check:{ q:'Describe the heat treatment sequence that produces 2024-T6 from annealed 2024 sheet, and explain the changes in microstructure and properties at each stage. Explain why prolonged ageing reduces strength.', marks:5,
              steps:['Solution treat at ~500 °C: CuAl₂ (θ) dissolves into α → single-phase solid solution.','Rapid quench in water: Cu atoms trapped → supersaturated solid solution; relatively soft, ductile, can be formed/riveted.','Artificial ageing (~190 °C, hours): Cu clusters form GP zones then fine coherent θ′′/θ′ precipitates; lattice strain fields impede dislocation movement → peak strength and hardness, ductility falls.','Over-ageing: precipitates coarsen into fewer, larger incoherent θ particles with wider spacing; dislocations bypass them more easily → strength and hardness decrease.'],
              criteria:[['Solution treatment & dissolution of θ',1],['Quench producing supersaturated solid solution',1],['Ageing → fine coherent precipitates',1],['Links precipitates to dislocation obstruction / increased hardness',1],['Explains over-ageing via precipitate coarsening',1]] } },
          { id:'e3b-t2-3', title:'Fatigue of aircraft alloys (S–N curve)',
            syllabus:'analyse structure, property relationship, uses and appropriateness of materials in aeronautical engineering applications (fatigue, crack growth, Al vs Ti)',
            intuition:'<p>Every flight pressurises and relaxes the fuselage, and gusts flex the wings: millions of stress cycles well below the yield stress. Tiny cracks start at stress raisers (holes, pits, scratches) and grow a little each cycle until the remaining section snaps. Aluminium has no safe "infinite life" stress, so aircraft are given inspection intervals.</p>',
            visual:{init:visSN},
            formula:'<div class="eq"><span class="e"><span class="v1">σ<sub>a</sub></span> = σ′<sub>f</sub>(2N)<sup>b</sup></span><span class="e">FoS = <span class="frac"><span>fatigue strength</span><span>working stress</span></span></span></div><ul class="vars"><li><b class="v1">σ<sub>a</sub></b> stress amplitude (MPa)</li><li><b>N</b> cycles to failure</li><li><b class="v2">Al alloys</b> no endurance limit → safe-life / damage-tolerant design</li><li><b class="v3">Ti, steel</b> endurance limit — below it, infinite life</li></ul>',
            trap:'<b>Trap:</b> Saying fatigue failure happens because the stress exceeded the UTS. Fatigue failures occur at cyclic stresses well <i>below</i> yield; the fracture surface shows beach marks (slow growth) and a small rough final-overload zone.',
            check:{ q:'For a 2024-T3 aluminium alloy fuselage fitting, σa = 900(2N)<sup>−0.11</sup> MPa. The fitting carries a stress amplitude of 180 MPa once per flight.<br>(a) Calculate the number of flights to failure. (b) Explain why the aircraft operator sets inspection intervals rather than relying on an endurance limit, and name ONE NDT method used.', marks:4,
              steps:['(a) 180 = 900(2N)<sup>−0.11</sup> → (2N)<sup>0.11</sup> = 5 → 2N = 5<sup>1/0.11</sup> = e<sup>9.091×1.609</sup> = 2.26×10⁶.','N = <b>1.13×10⁶ flights</b> (3 s.f.).','(b) Aluminium alloys have no endurance limit: any cyclic stress eventually causes failure, and cracks initiate early at holes/pits. Damage-tolerant design inspects at intervals well below the critical crack growth life so cracks are found before reaching critical length — e.g. eddy current or ultrasonic testing around fastener holes.'],
              criteria:[['Correct rearrangement of the S–N relation',1],['Correct N ≈ 1.1×10⁶ cycles',1],['Explains no endurance limit / finite life',1],['Links inspection to crack growth and names a suitable NDT method',1]] } }
        ] },
      { id:'e3b-t3', title:'Polymers & composites in aircraft',
        iq:'Syllabus focus: justify appropriate choices of polymers for aircraft; describe the uses and application of composites used in aircraft construction.',
        points:[
          { id:'e3b-t3-1', title:'Thermosetting polymers: structure & properties',
            syllabus:'thermosetting polymers — structure/property relationships and their application; modifying materials for aircraft applications; justify appropriate choices of polymers for their application and use in aircraft',
            intuition:'<p>A thermoset is a 3-D network: during curing, chains are tied together by strong covalent cross-links. Heating cannot unlock those bonds, so a thermoset never re-melts — it stays rigid up to its glass-transition temperature and then chars. That rigidity and heat resistance is why epoxy is the glue that holds carbon fibres together.</p>',
            visual:{init:visThermoset},
            formula:'<div class="eq"><span class="e">resin + hardener <span class="v2">→ heat</span> <span class="v3">cross-linked</span> network (irreversible cure)</span></div><ul class="vars"><li><b class="v3">↑ cross-link density</b> → ↑ stiffness, ↑ T<sub>g</sub>, ↑ chemical resistance, ↓ toughness</li><li><b>Epoxy</b> composite matrix, structural adhesive (bonded skins)</li><li><b>Phenolic</b> cabin panels, ducting: fire resistant, low smoke & toxicity</li><li><b>Polyimide/BMI</b> high-temperature nacelle parts</li><li><b>Modifying</b>: fillers, fibre reinforcement, rubber tougheners, fire retardants, UV stabilisers</li></ul>',
            trap:'<b>Trap:</b> Calling thermosets "recyclable by melting" or saying they soften like thermoplastics. Their cross-links are covalent primary bonds; thermoplastics are held only by weak secondary (van der Waals) bonds between chains.',
            check:{ q:'Justify the choice of (a) an epoxy matrix for a carbon-fibre aileron and (b) a phenolic resin for cabin overhead lockers, relating each property to polymer structure.', marks:4,
              steps:['(a) Epoxy: highly cross-linked thermoset → high stiffness and strength, excellent adhesion to fibres transfers load, low cure shrinkage, good fatigue & moisture/fuel resistance, service temperature above flight conditions.','Cross-links (covalent) prevent chain slip → dimensional stability, no creep at operating temperature.','(b) Phenolic: aromatic, densely cross-linked network chars rather than melting/dripping, giving self-extinguishing behaviour with low smoke and toxic gas emission — essential for cabin fire certification.','It is also rigid, light and easily moulded into honeycomb sandwich panels.'],
              criteria:[['Valid properties of epoxy for aileron',1],['Relates epoxy properties to cross-linked structure',1],['Valid fire/smoke property of phenolic',1],['Relates phenolic behaviour to structure (chars, no melting)',1]] } },
          { id:'e3b-t3-2', title:'Manufacturing: compression, hand & vacuum lay-up',
            syllabus:'manufacturing processes: compression moulding, hand lay-up, vacuum lay-up',
            intuition:'<p>All three squeeze resin and fibres into a mould shape while the thermoset cures. Hand lay-up relies on a roller and a person&apos;s skill; vacuum lay-up seals the part in a bag and lets the atmosphere press it down evenly, squeezing out air and extra resin; compression moulding uses a hot press and matched metal dies for fast, precise parts.</p>',
            visual:{init:visProcess},
            formula:'<div class="eq"><span class="e">Δp = p<sub>atm</sub> − <span class="v1">p<sub>bag</sub></span></span><span class="e">F = Δp × A</span></div><ul class="vars"><li><b>p<sub>atm</sub></b> ≈ 101 kPa</li><li><b class="v1">p<sub>bag</sub></b> absolute pressure left inside the bag</li><li><b>Higher compaction</b> → higher fibre fraction V<sub>f</sub>, fewer voids → stronger, lighter</li></ul>',
            trap:'<b>Trap:</b> Saying the vacuum "sucks" the laminate down. It is atmospheric pressure outside the bag that does the pushing — the maximum possible compaction pressure is ≈ 101 kPa unless an autoclave is used.',
            check:{ q:'A 0.80 m × 0.60 m glass-fibre access panel is vacuum-bagged. The pump reduces the absolute pressure in the bag to 15 kPa (atmospheric = 101 kPa).<br>(a) Calculate the total compaction force on the laminate. (b) Explain TWO ways vacuum lay-up gives a better aircraft part than hand lay-up.', marks:4,
              steps:['(a) Δp = 101 − 15 = 86 kPa; A = 0.80 × 0.60 = 0.48 m².','F = 86×10³ × 0.48 = 4.13×10⁴ N = <b>41.3 kN</b>.','(b) Uniform pressure consolidates plies and removes trapped air → fewer voids, so higher strength and fatigue life.','Excess resin bled into breather → higher fibre volume fraction → higher stiffness/strength-to-weight; also more consistent quality and reduced styrene/epoxy vapour exposure.'],
              criteria:[['Correct pressure difference',1],['Correct force with units (41.3 kN)',1],['Two valid explained advantages',2]] } },
          { id:'e3b-t3-3', title:'Composites: GFRP, Kevlar, CFRP & ply orientation',
            syllabus:'composites: types including reinforced glass fibre, Kevlar, carbon fibre as used in aircraft construction; structure/property relationships and their application in aircraft',
            intuition:'<p>A composite puts strong, stiff fibres where the load goes and uses a resin matrix to hold them in place and share the load. Along the fibres it is incredibly stiff for its weight; across them it is weak. So engineers stack plies at different angles (0°, ±45°, 90°) to match the loads on each part.</p>',
            visual:{init:visComposite},
            formula:'<div class="eq"><span class="e">E<sub>c</sub> = <span class="v1">V<sub>f</sub></span>E<sub>f</sub> + V<sub>m</sub>E<sub>m</sub></span><span class="e">V<sub>m</sub> = 1 − <span class="v1">V<sub>f</sub></span></span></div><ul class="vars"><li><b>E<sub>c</sub></b> composite modulus along fibres (GPa)</li><li><b class="v1">V<sub>f</sub></b> fibre volume fraction</li><li><b class="v2">θ</b> load angle to fibres: stiffness falls rapidly off-axis</li><li><b>GFRP</b> cheap, tough: radomes (radar-transparent), fairings; <b>Kevlar</b> very tough, impact/ballistic: leading edges, helicopter floors; <b>CFRP</b> stiffest, lightest: wings & fuselage (787, A350)</li></ul>',
            trap:'<b>Trap:</b> Treating a composite as isotropic like aluminium. Quote properties <i>with direction</i>; and remember CFRP is cathodic to aluminium — touching Al fasteners causes galvanic corrosion (use Ti fasteners/glass isolation ply).',
            check:{ q:'A unidirectional CFRP spar cap has V<sub>f</sub> = 0.60, carbon E<sub>f</sub> = 230 GPa, ρ<sub>f</sub> = 1.80 g/cm³ and epoxy E<sub>m</sub> = 3.5 GPa, ρ<sub>m</sub> = 1.20 g/cm³.<br>(a) Calculate the longitudinal modulus and density. (b) Compare its specific stiffness with 2024 aluminium (E = 73 GPa, ρ = 2.78 g/cm³). (c) Why are ±45° plies added to the spar web?', marks:5,
              steps:['(a) E<sub>c</sub> = 0.60×230 + 0.40×3.5 = 138 + 1.4 = <b>139 GPa</b>.','ρ<sub>c</sub> = 0.60×1.80 + 0.40×1.20 = 1.08 + 0.48 = <b>1.56 g/cm³</b>.','(b) Specific stiffness: CFRP 139/1.56 = 89 GPa·cm³/g; Al 73/2.78 = 26 → CFRP ≈ 3.4× stiffer per unit mass.','(c) Webs carry shear, which produces tension/compression at 45°; unidirectional plies are weak off-axis, so ±45° plies provide shear stiffness and strength.'],
              criteria:[['Correct modulus via rule of mixtures',1],['Correct density',1],['Correct specific stiffness comparison',1],['Explains shear load at 45°',1],['Links to anisotropy of unidirectional plies',1]] } },
          { id:'e3b-t3-4', title:'Fibre Metal Laminates (GLARE) & crack growth',
            syllabus:'composites: Fibre Metal Laminate (FML) as used in aircraft construction — describe the uses and application of composites used in aircraft construction',
            intuition:'<p>GLARE sandwiches thin aluminium sheets with glass-fibre/epoxy layers. If a fatigue crack starts in the aluminium, the unbroken glass fibres bridge it and carry the load across, so the crack grows slowly and steadily instead of accelerating. You get metal-like repairability with composite-like fatigue resistance.</p>',
            visual:{init:visGlare},
            formula:'<div class="eq"><span class="e">GLARE = Al (0.3–0.5 mm) / <span class="v3">glass–epoxy prepreg</span> / Al …</span></div><ul class="vars"><li><b class="v3">Fibre bridging</b> → slow, near-linear crack growth</li><li><b class="v4">Monolithic Al</b> crack growth accelerates (da/dN rises with a)</li><li><b>Uses</b> A380 upper fuselage skins, leading edges, cargo doors</li><li><b>Benefits</b> ~10–25% lighter, impact & fire burn-through resistance, glass layers block corrosion</li></ul>',
            trap:'<b>Trap:</b> Describing GLARE as "aluminium reinforced with carbon fibre". It uses <i>glass</i> fibre — carbon would set up galvanic corrosion with the aluminium layers.',
            check:{ q:'Explain why Fibre Metal Laminate (GLARE) is used instead of monolithic 2024-T3 aluminium for the upper fuselage skin of a large passenger aircraft. Refer to structure and properties.', marks:4,
              steps:['Structure: alternating thin Al alloy sheets bonded with glass-fibre-reinforced epoxy layers.','Fatigue: cracks in Al layers are bridged by intact glass fibres → slower, stable crack growth; longer inspection intervals under pressurisation cycles.','Lower density (glass/epoxy layers) → weight saving; good impact and fire resistance; glass/epoxy layers act as barriers to through-thickness corrosion.','Still machined, riveted and repaired with conventional aluminium techniques.'],
              criteria:[['Describes laminate structure',1],['Explains fibre bridging and fatigue crack growth benefit',1],['Valid weight/impact/corrosion property',1],['Links properties to fuselage application',1]] } }
        ] },
      { id:'e3b-t4', title:'Corrosion in aircraft structures',
        iq:'Syllabus focus: understand the mechanism of corrosion common to aircraft components and identify corrosion prevention techniques.',
        points:[
          { id:'e3b-t4-1', title:'Pit and crevice corrosion',
            syllabus:'corrosion: common corrosion mechanisms in aircraft structures; pit and crevice corrosion',
            intuition:'<p>Aluminium is protected by a thin oxide film. Chloride from sea air punches tiny holes in it; the small exposed spot becomes an anode feeding electrons to the huge surrounding cathode, so it dissolves fast and deep — a pit. In a crevice (lap joint, under a fastener) oxygen can&apos;t get in, so the hidden metal becomes the anode while the open surface is the cathode.</p>',
            visual:{init:visPit},
            formula:'<div class="eq"><span class="e"><span class="v4">Anode:</span> Al → Al<sup>3+</sup> + 3e<sup>−</sup></span><span class="e"><span class="v1">Cathode:</span> O<sub>2</sub> + 2H<sub>2</sub>O + 4e<sup>−</sup> → 4OH<sup>−</sup></span></div><ul class="vars"><li><b class="v4">Anode</b> pit base / inside crevice (O₂-poor)</li><li><b class="v1">Cathode</b> open surface (O₂-rich)</li><li><b class="v5">Cl⁻</b> breaks down passive film; acidifies pit</li><li><b>Product</b> white powdery Al(OH)₃ / Al₂O₃</li></ul>',
            trap:'<b>Trap:</b> Saying the part exposed to the most oxygen corrodes. In differential aeration (crevice) corrosion the <i>oxygen-starved</i> region is the anode and corrodes.',
            check:{ q:'Corrosion is discovered at a riveted lap joint on the lower fuselage of an aircraft operating near the coast. Explain the mechanism of this crevice corrosion, including half-equations, and outline TWO prevention techniques.', marks:5,
              steps:['Moisture with chloride is drawn into the narrow gap between the skins; O₂ inside is consumed and cannot be replenished → differential aeration cell.','Inside crevice is anodic: Al → Al³⁺ + 3e⁻; outer O₂-rich surface is cathodic: O₂ + 2H₂O + 4e⁻ → 4OH⁻.','Hydrolysis of Al³⁺ makes the crevice acidic and attracts Cl⁻, accelerating attack; bulky corrosion product causes pillowing.','Prevention: wet-installed fasteners / faying-surface sealant (polysulphide) to exclude moisture; anodising + chromate/epoxy primer; corrosion-inhibiting compounds; drainage holes; regular washing.'],
              criteria:[['Identifies moisture/electrolyte entry & oxygen depletion',1],['Correct anode half-equation and location',1],['Correct cathode half-equation and location',1],['Two valid prevention techniques',2]] } },
          { id:'e3b-t4-2', title:'Stress corrosion cracking & prevention',
            syllabus:'corrosion: stress corrosion/cracking; corrosion prevention in aircraft — identify corrosion prevention techniques',
            intuition:'<p>Stress corrosion cracking needs three things at once: a sustained tensile stress, a susceptible alloy and a corrosive environment. Together they drive a sharp crack along the grain boundaries at stresses far below yield — and the part fails suddenly and brittlely. Remove any one of the three and SCC stops, which is exactly how prevention works.</p>',
            visual:{init:visSCC},
            formula:'<div class="eq"><span class="e">SCC = <span class="v2">tensile stress</span> + <span class="v3">susceptible material</span> + <span class="v1">corrosive environment</span></span></div><ul class="vars"><li><b class="v2">Stress</b> residual (forming, interference fits) or applied → shot peening gives compressive surface</li><li><b class="v3">Material</b> 7075-T6, 2024-T3 short-transverse grain → over-aged T73/T76 tempers</li><li><b class="v1">Environment</b> salt, moisture → Alclad, anodising, primers, sealants, inhibitors</li><li><b>Galvanic</b> avoid dissimilar metals (CFRP–Al, steel–Mg) or isolate</li></ul>',
            trap:'<b>Trap:</b> Saying Alclad is "a paint" or works as a barrier only. Alclad is a thin layer of pure aluminium rolled onto the alloy; it is anodic to the core and protects it <i>sacrificially</i>, even at scratches.',
            check:{ q:'A 7075-T6 aluminium landing-gear fitting with an interference-fit bushing failed by stress corrosion cracking. (a) Identify the three conditions that caused the failure in this component. (b) Recommend THREE changes to prevent recurrence and justify each.', marks:5,
              steps:['(a) Tensile (hoop) residual stress from the interference fit; susceptible high-strength 7075-T6 temper; moisture/salt from runway environment.','(b1) Change to 7075-T73 (over-aged): coarser precipitates and grain-boundary structure greatly reduce SCC susceptibility (small strength loss).','(b2) Shot peen and/or reduce interference: introduces compressive surface stress, removing the tensile condition.','(b3) Anodise, prime (chromate/epoxy), wet-install bushing with sealant & apply corrosion inhibitor: excludes the corrosive electrolyte.'],
              criteria:[['Identifies all three SCC conditions in context',2],['Three valid prevention measures',2],['Justifies measures by removing a condition',1]] } }
        ] },
      { id:'e3b-t5', title:'Communication',
        iq:'Syllabus focus: produce AS 1100 drawings, developments of transition pieces and graphical solutions; use CAD; work collaboratively; complete an Engineering Report on the aeronautical engineering profession.',
        points:[
          { id:'e3b-t5-1', title:'Orthogonal & scaled drawings to AS 1100',
            syllabus:'freehand and technical drawing: pictorial and scaled orthogonal drawings; Australian Standard (AS 1100) — produce dimensioned orthogonal component and scaled drawings applying AS 1100',
            intuition:'<p>An orthogonal drawing shows a 3-D part as flat views looked at square-on: front, plan (top) and side. AS 1100 fixes where the views go (third-angle: plan above the front view), what each line type means and how dimensions are written, so anyone can make the part from the drawing.</p>',
            visual:{init:visOrtho},
            formula:'<div class="eq"><span class="e"><span class="v1">scale</span> = drawn size : true size</span><span class="e">true size = <span class="frac"><span>drawn size</span><span><span class="v1">scale factor</span></span></span></span></div><ul class="vars"><li><b class="v1">1:2</b> half size (reduction); 2:1 enlargement</li><li><b>Dimensions</b> always true size in mm, read from bottom or right</li><li><b>Lines</b> thick continuous (visible), thin dashed (hidden), <span class="v3">thin chain (centre)</span>, thin continuous (dimension)</li><li><b class="v5">Symbol</b> projection symbol in title block</li></ul>',
            trap:'<b>Trap:</b> Dimensioning the scaled (drawn) length instead of the true size, or putting the plan below the front view in a third-angle drawing (that is first angle). Always include the projection symbol and "ALL DIMENSIONS IN mm".',
            check:{ q:'A wing rib bracket is drawn at a scale of 1:5 in third-angle projection.<br>(a) A length on the drawing measures 38 mm. What is its true length? (b) What dimension value must be written on the drawing? (c) Where is the plan view placed, and how is a hidden hole shown and its centre marked?', marks:3,
              steps:['(a) True length = 38 × 5 = <b>190 mm</b>.','(b) The dimension written is the true size: <b>190</b> (mm), regardless of scale.','(c) Third angle: plan directly above the front view (right view to the right). Hidden hole edges: thin dashed lines; centre: thin chain line (long dash–short dash).'],
              criteria:[['Correct true length',1],['States dimension is true size 190',1],['Correct view placement and line types',1]] } },
          { id:'e3b-t5-2', title:'Developments of non-circular transition pieces',
            syllabus:'developments: transition pieces — construct the development of non-circular transition pieces',
            intuition:'<p>A transition piece joins two different openings — here a rectangular duct to a square one, like an engine air intake or air-conditioning duct. To cut it from flat sheet you need its true shape: split each sloping face into triangles, find the <i>true length</i> of every line (plan length and height make a right triangle), then lay the triangles out side by side.</p>',
            visual:{init:visTransition},
            formula:'<div class="eq"><span class="e">TL = <span class="sqrt"><span>(<span class="v1">plan length</span>)<sup>2</sup> + <span class="v2">h</span><sup>2</sup></span></span></span></div><ul class="vars"><li><b class="v1">plan length</b> measured on the plan view</li><li><b class="v2">h</b> vertical height between openings</li><li><b class="v5">TL</b> true length used in the pattern</li><li><b class="v4">triangulation</b> diagonals split each face into triangles</li></ul>',
            trap:'<b>Trap:</b> Using lengths measured straight off the plan or elevation for the pattern. Sloping lines are foreshortened in both views — every line must be converted to its true length first, and the seam should be placed on the shortest line.',
            check:{ q:'A transition piece joins a 400 mm × 300 mm rectangular opening to a 200 mm × 200 mm square opening, centred, 250 mm above it. Calculate (a) the true length of a corner line and (b) the true height of the trapezoidal face on a 400 mm side. Explain how these are used to construct the development.', marks:4,
              steps:['(a) Corner offsets in plan: (400 − 200)/2 = 100 mm and (300 − 200)/2 = 50 mm → plan length = √(100² + 50²) = 111.8 mm.','TL = √(111.8² + 250²) = √(12 500 + 62 500) = √75 000 = <b>273.9 mm</b>.','(b) Face on 400 mm side slopes in by 50 mm: true height = √(50² + 250²) = <b>255.0 mm</b>.','Development: draw each face as triangles from true lengths (base edges are true length in plan); join faces along common corner lines, seam on a corner line.'],
              criteria:[['Correct plan length of corner line',1],['Correct TL of corner line',1],['Correct true height of face',1],['Describes triangulation/layout of development',1]],
              visual:{init:chkTL} } },
          { id:'e3b-t5-3', title:'Graphical mechanics: aerodynamic forces',
            syllabus:'graphical mechanics: graphical solution to basic aerodynamic problems — construct quality graphical solutions',
            intuition:'<p>In steady flight the four forces — lift, weight, thrust and drag — are in equilibrium, so drawn to scale head-to-tail they form a closed polygon. Draw the known forces to scale, draw the unknown ones in their known directions, and simply measure where they meet.</p>',
            visual:{init:visClimb},
            formula:'<div class="eq"><span class="e">ΣF<sub>x</sub> = 0, ΣF<sub>y</sub> = 0</span><span class="e"><span class="v1">L</span> = <span class="v4">W</span> cos <span class="v6">γ</span></span><span class="e"><span class="v3">T</span> = <span class="v2">D</span> + <span class="v4">W</span> sin <span class="v6">γ</span></span></div><ul class="vars"><li><b class="v1">L</b> lift ⟂ flight path</li><li><b class="v4">W</b> weight, vertical</li><li><b class="v3">T</b> thrust along flight path</li><li><b class="v2">D</b> drag opposite flight path</li><li><b class="v6">γ</b> climb angle</li></ul>',
            trap:'<b>Trap:</b> Assuming lift equals weight in a climb. Lift is only W cos γ (slightly less); the thrust must also supply the component W sin γ. State the force scale (e.g. 1 mm = 0.5 kN) — no scale, no marks.',
            check:{ q:'An aircraft of weight 60 kN climbs steadily at 8° to the horizontal. Drag is 5.0 kN. Using a force polygon (graphical solution) or calculation, determine the lift and the thrust required.', marks:4,
              steps:['Steady climb → equilibrium: force polygon closes.','Perpendicular to flight path: L = W cos γ = 60 cos 8° = <b>59.4 kN</b>.','Along flight path: T = D + W sin γ = 5.0 + 60 sin 8° = 5.0 + 8.35 = <b>13.4 kN</b>.','Graphically: draw W = 60 kN vertical to a stated scale, L at 8° to the vertical, T and D parallel to the flight path; measured values agree.'],
              criteria:[['Recognises equilibrium / closed polygon',1],['Correct lift with unit',1],['Correct thrust with unit',1],['Scale stated / correct directions of forces',1]],
              visual:{init:chkPoly} } },
          { id:'e3b-t5-4', title:'CAD & 3D pictorial modelling',
            syllabus:'computer graphics, computer aided drawing (CAD): 3D applications — use appropriate software to produce pictorial drawings',
            intuition:'<p>CAD builds a single 3-D digital model of the part; every pictorial view, orthogonal drawing, mass calculation and simulation is generated from that one model. Because the model is parametric, changing one dimension — like the wing taper — updates everything automatically.</p>',
            visual:{init:visCAD},
            formula:'<div class="eq"><span class="e">2D sketch → extrude / revolve / <span class="v3">loft</span> → 3D solid → drawings, FEA, CAM</span></div><ul class="vars"><li><b>Isometric</b> axes at 30°, true lengths along axes</li><li><b>Perspective</b> realistic, converging lines (presentations)</li><li><b>Wireframe / solid / rendered</b> display modes</li><li><b>Uses</b> digital mock-up, clash detection, sharing files between teams, rapid prototyping</li></ul>',
            trap:'<b>Trap:</b> Listing only "CAD is faster/neater". Band 6 answers give specific engineering benefits: parametric changes propagate, accurate mass/centroid properties, direct link to FEA/CFD and CNC/3D printing, global collaboration on one model.',
            check:{ q:'An aerospace firm is redesigning a wing fairing. Explain THREE benefits of using 3D CAD rather than manual drafting for this project.', marks:3,
              steps:['Parametric 3D model: changing a dimension (e.g. chord) automatically updates all views and AS 1100 drawings → faster iteration, fewer errors.','Model exports directly to FEA/CFD for stress and aerodynamic analysis, and to CAM/CNC or additive manufacturing → design-to-manufacture integration.','Realistic pictorial renders and digital mock-ups for clash detection and for clients; files shared instantly with suppliers/team members worldwide.'],
              criteria:[['Each valid, explained benefit (1 mark each)',3]] } },
          { id:'e3b-t5-5', title:'Collaborative work practices',
            syllabus:'collaborative work practices — work with others and identify the benefits of working as a team',
            intuition:'<p>Aeronautical projects are too big and too specialised for one person: aerodynamicists, structures, materials and manufacturing engineers must work in parallel. Good teams split tasks by expertise, plan dependencies, and check each other&apos;s work — but tasks on the critical path still set the minimum project time.</p>',
            visual:{init:visTeam},
            formula:'<div class="eq"><span class="e">project time ≥ <span class="v5">critical path</span> = longest chain of dependent tasks</span></div><ul class="vars"><li><b class="v1">Team members</b> parallel work on independent tasks</li><li><b>Benefits</b> shared expertise, peer checking (safety!), creativity, workload sharing</li><li><b>Practices</b> defined roles, Gantt chart, version control, regular meetings, shared CAD/PDM</li></ul>',
            trap:'<b>Trap:</b> Claiming doubling the team halves the time. Dependent tasks cannot be parallelised; benefits of teamwork should be explained in terms of expertise, quality checking and communication, not just speed.',
            check:{ q:'A team of three students designs a model glider. Tasks: research (3 days), sketches (4, after research), material selection (3, after research), CAD (5, after sketches), stress calculations (4, after sketches and materials), drawings (3, after CAD), report (3, after calculations and drawings). (a) Determine the critical path and minimum duration. (b) Identify TWO benefits of working as a team.', marks:4,
              steps:['(a) Paths: R→S→CAD→Dr→Rep = 3+4+5+3+3 = 18 d; R→S→Calc→Rep = 3+4+4+3 = 14 d; R→M→Calc→Rep = 3+3+4+3 = 13 d.','Critical path: research → sketches → CAD → drawings → report = <b>18 days</b>.','(b) Tasks such as materials and calculations run in parallel by different members; individuals contribute specialist strengths; work is peer-checked for errors; broader range of ideas.'],
              criteria:[['Correctly identifies critical path',1],['Correct minimum duration 18 days',1],['Two valid benefits',2]] } },
          { id:'e3b-t5-6', title:'Engineering Report: the aeronautical profession',
            syllabus:'Engineering Report writing — complete an Engineering Report on the aeronautical engineering profession: nature and range of work, engineers as managers, technologies unique to the profession, current projects and innovations, health and safety, ethics, career prospects, training; use of appropriate software and presentation technique',
            intuition:'<p>An Engineering Report is a structured, evidence-based document: it states its aim, presents findings under clear headings with figures and calculations, and ends with conclusions and recommendations. For this module the body investigates the aeronautical engineering profession itself.</p>',
            visual:{init:visReport},
            formula:'<div class="eq"><span class="e">Title → Summary → Contents → Introduction → <span class="v1">Body</span> → Conclusion → References → Appendices</span></div><ul class="vars"><li><b class="v1">Body</b> the eight profession aspects as headed sections</li><li><b>Presentation</b> numbered figures/tables, captions, SI units, consistent fonts</li><li><b>Software</b> word processor, spreadsheet, CAD, presentation tools</li><li><b>Referencing</b> in-text citations + bibliography</li></ul>',
            trap:'<b>Trap:</b> Writing an essay. An Engineering Report needs an executive summary, numbered headings, data/figures used as evidence and conclusions <i>with recommendations</i>; ethics must be applied to aeronautics (e.g. reporting a defect even if it delays a flight), not generic.',
            check:{ q:'(a) Outline the purpose of the executive summary and the conclusion/recommendations sections of an Engineering Report. (b) Describe ONE ethical issue and ONE health and safety issue faced by aeronautical engineers.', marks:4,
              steps:['(a) Executive summary: brief overview of aim, key findings and recommendations so a manager can act without reading the whole report. Conclusion/recommendations: summarises findings against the aim and proposes specific actions.','(b) Ethics: pressure to sign off an aircraft as airworthy to meet schedule despite a suspected defect — the engineer&apos;s duty is to public safety (Engineers Australia Code of Ethics), so must report and ground the aircraft.','Health & safety: inhaling carbon-fibre dust and epoxy vapours when machining/laying up composites → extraction, respirators, gloves per SDS; or noise / radiation in NDT.'],
              criteria:[['Purpose of executive summary',1],['Purpose of conclusion/recommendations',1],['Relevant ethical issue described',1],['Relevant health & safety issue described with control',1]] } }
        ] }
    ]
  });
})();
