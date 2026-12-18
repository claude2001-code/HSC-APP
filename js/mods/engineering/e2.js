(function(){
  var D2R = Math.PI/180, G = 9.8;
  function txt(g, x, y, s, col, size, anchor, weight){ return HSC.H.svgEl(g,'text',{x:x,y:y,fill:col||HSC.H.colors.fg2,'font-size':size||13,'text-anchor':anchor||'start','font-weight':weight||400}, s); }
  function rect(g, x, y, w, h, fill, stroke, rx){ return HSC.H.svgEl(g,'rect',{x:x,y:y,width:w,height:h,fill:fill||'none',stroke:stroke||'none','stroke-width':1.5,rx:rx||0}); }
  function bg(svg, w, h){ rect(svg,0,0,w,h,'#0f141d'); }

  /* ---------- incline FBD helper ---------- */
  function drawIncline(g, H, o){
    // o: theta(deg), mu, mass, sOff (slide offset px), showComp
    var th = o.theta*D2R, c = Math.cos(th), s = Math.sin(th), L = 520, x0 = 70, y0 = 320;
    var xt = x0 + L*c, yt = y0 - L*s;
    H.svgEl(g,'path',{d:'M'+x0+','+y0+' L'+xt+','+y0+' L'+xt+','+yt+' Z', fill:'#162033', stroke:H.colors.line2,'stroke-width':1.5});
    // angle arc
    H.svgEl(g,'path',{d:'M'+(x0+60)+','+y0+' A60,60 0 0 0 '+(x0+60*c)+','+(y0-60*s), fill:'none', stroke:H.colors.c5,'stroke-width':1.6});
    txt(g, x0+68, y0-8, 'θ = '+o.theta.toFixed(0)+'°', H.colors.c5, 13, 'start', 600);
    var d = H.clamp(0.62*L - (o.sOff||0), 50, L-40);
    var px = x0 + d*c, py = y0 - d*s; // contact point
    var bw = 90, bh = 44;
    var cx = px - s*bh/2, cy = py - c*bh/2; // body centre
    var body = H.svgEl(g,'g',{transform:'translate('+px+','+py+') rotate('+(-o.theta)+')'});
    if (o.car){
      H.svgEl(body,'path',{d:'M-48,-12 L-40,-30 L-14,-30 L2,-44 L30,-44 L44,-28 L50,-12 Z', fill:'#26354d', stroke:H.colors.fg2,'stroke-width':1.5});
      H.svgEl(body,'circle',{cx:-28,cy:-8,r:8,fill:'#0f141d',stroke:H.colors.fg2,'stroke-width':2});
      H.svgEl(body,'circle',{cx:30,cy:-8,r:8,fill:'#0f141d',stroke:H.colors.fg2,'stroke-width':2});
      txt(body,0,-52,(o.mass||0)+' kg',H.colors.fg,12,'middle',600);
    } else {
      rect(body,-bw/2,-bh,bw,bh,'#26354d',H.colors.fg2,4);
      txt(body,-bw/2+4,-bh-6,(o.mass||0)+' kg',H.colors.fg,12,'start',600);
    }
    var W = o.mass*G, N = W*c, Fd = W*s, Fmax = o.mu*N, F = Math.min(Fd, Fmax);
    var k = 95/Math.max(W,1);
    H.arrow(g, cx, cy, cx, cy + W*k, H.colors.c4, 2.6, {label:'W = mg', dx:-66, dy:16});
    H.arrow(g, px - s*2, py - c*2, px - s*(2+N*k), py - c*(2+N*k), H.colors.c1, 2.6, {label:'N', dx:-18, dy:-6});
    if (F > 1) H.arrow(g, px + c*bw*0.5, py - s*bw*0.5, px + c*(bw*0.5+F*k), py - s*(bw*0.5+F*k), H.colors.c2, 2.6, {label:'F (friction)', dx:4, dy:-8});
    if (o.showComp){
      H.arrow(g, cx, cy, cx - c*Fd*k, cy + s*Fd*k, H.colors.c4, 1.6, {dash:'5 4', label:'mg sinθ', dx:-66, dy:18});
      H.arrow(g, cx, cy, cx + s*N*k, cy + c*N*k, H.colors.c4, 1.6, {dash:'5 4', label:'mg cosθ', dx:8, dy:4});
    }
    return {W:W, N:N, Fd:Fd, Fmax:Fmax, F:F, slips: Fd > Fmax + 1e-9};
  }

  /* ---------- simple bar helper ---------- */
  function hbar(g, H, x, y, w, max, val, col, label, vtxt){
    rect(g, x, y, w, 18, '#152033', H.colors.line);
    rect(g, x, y, Math.max(0, Math.min(1, val/max))*w, 18, col);
    txt(g, x-8, y+14, label, H.colors.fg2, 12, 'end');
    txt(g, x+Math.max(0, Math.min(1, val/max))*w+6, y+14, vtxt, H.colors.fg, 12);
  }

  HSC.registerModule({
    subject:'engineering', id:'e2', title:'Personal and Public Transport', order:2, part:1,
    topics:[
    /* ================= TOPIC 1 ================= */
    { id:'e2a-t1', title:'Historical and Societal Influence',
      iq:'Historical and societal influence: how have transport systems developed, and what are their effects on society and the environment?',
      points:[
      { id:'e2a-t1-1', title:'History of transport technology and its impact on society',
        syllabus:'historical developments in transport systems; effects of engineering innovation in transport on society; investigate the history of technological change related to transport and its impact on society',
        intuition:'<p>Each big leap in transport came from a new <b>power source</b> or <b>material</b> (steam, internal combustion, electricity, lightweight alloys). Faster, cheaper movement reshapes society: where people live and work, how goods are traded, and who can travel.</p>',
        visual:{ init:function(root, H){
          var ev = [
            [1804,'Trevithick steam locomotive','Steam power on rails: bulk freight and coal moved cheaply; growth of industrial towns.'],
            [1855,'Sydney–Parramatta railway','First NSW railway: suburbs spread along lines; regional produce reaches ports.'],
            [1885,'Benz motor car / safety bicycle','IC engine and chain-drive bicycle: personal mobility for individuals, not just the wealthy.'],
            [1908,'Ford Model T (assembly line 1913)','Mass production cut cost ~60%: car ownership explodes, roads and suburbs follow.'],
            [1932,'Sydney Harbour Bridge (trams, rail, road)','Integrated public transport links North Shore to CBD; commuter culture grows.'],
            [1959,'Disc brakes, seat belts, crumple zones','Safety engineering: road deaths per vehicle fall sharply despite more cars.'],
            [1997,'Mass-produced hybrid (Toyota Prius)','Regenerative braking and electronic control reduce fuel use and emissions.'],
            [2019,'Sydney Metro (driverless), EV uptake','Automation, electrification and smart ticketing; transport linked to renewable grids.']
          ];
          var svg = H.svg(root, 720, 300); bg(svg,720,300); var g = H.svgEl(svg,'g');
          var c = H.controls(root), ro = H.readout(root);
          var sl = H.slider(c,{label:'Year',min:1800,max:2025,step:1,value:1908,fmt:function(v){return v.toFixed(0);},onInput:draw});
          function X(y){ return H.map(y,1800,2025,40,690); }
          function draw(){
            H.clear(g); var yr = sl.value, cur = 0;
            ev.forEach(function(e,i){ if (e[0] <= yr) cur = i; });
            H.svgEl(g,'line',{x1:40,y1:150,x2:690,y2:150,stroke:H.colors.line2,'stroke-width':3});
            H.svgEl(g,'line',{x1:40,y1:150,x2:X(yr),y2:150,stroke:H.colors.c1,'stroke-width':4});
            for (var y=1800;y<=2025;y+=25){ H.svgEl(g,'line',{x1:X(y),y1:144,x2:X(y),y2:156,stroke:H.colors.muted}); txt(g,X(y),175,String(y),H.colors.muted,11,'middle'); }
            ev.forEach(function(e,i){
              var on = e[0] <= yr, x = X(e[0]), up = i%2===0, yy = up? 70 : 215;
              H.svgEl(g,'circle',{cx:x,cy:150,r:i===cur&&on?8:5,fill:on?(i===cur?H.colors.c5:H.colors.c1):'#1a2436',stroke:H.colors.fg2});
              H.svgEl(g,'line',{x1:x,y1:150,x2:x,y2:up?yy+8:yy-14,stroke:on?H.colors.line2:'#1a2436','stroke-dasharray':'3 3'});
              txt(g,x,up?yy-4:yy,e[0]+'',on?H.colors.c5:H.colors.muted,11,'middle',600);
              var t = txt(g,x,up?yy+10:yy+14,e[1].length>26?e[1].slice(0,24)+'…':e[1],on?H.colors.fg:H.colors.muted,10.5,'middle');
            });
            var e = ev[cur];
            ro.innerHTML = yr < ev[0][0] ? 'Before 1804: horse-drawn coaches and sail — travel limited by animal and wind power.' : '<b class="v5">'+e[0]+' — '+e[1]+'</b><br>Impact on society: '+e[2];
          }
          draw();
        }},
        formula:'<div class="eq"><span class="e"><span class="v1">new power source / material</span> → <span class="v2">faster, cheaper, safer travel</span> → <span class="v3">social change</span></span></div><table class="crit"><tr><th>Innovation</th><th>Effect on society</th></tr><tr><td class="v1">Steam rail (1800s)</td><td>Industrial towns, national markets, standard time</td></tr><tr><td class="v1">Mass-produced car (1910s)</td><td>Suburban sprawl, personal freedom, road deaths, oil dependence</td></tr><tr><td class="v1">Safety engineering (1960s+)</td><td>Fewer fatalities, ADRs/regulation, insurance changes</td></tr><tr><td class="v1">Electrification & automation</td><td>Lower local emissions, driverless metro, new jobs/skills</td></tr></table>',
        trap:'<b>Trap:</b> listing dates is not “investigating impact”. Band 6 answers link a <i>specific</i> engineering innovation → a <i>specific</i> change in society (positive <b>and</b> negative), e.g. Model T assembly line → affordable cars → suburban sprawl and congestion.',
        check:{ q:'Explain how the introduction of the mass-produced motor car in the early twentieth century affected society. In your answer, refer to ONE positive and ONE negative effect. (4 marks)', marks:4,
          steps:['Identify the innovation: moving assembly line (Ford, 1913) cut manufacturing time and cost, making cars affordable to ordinary workers.',
                 'Positive effect: personal mobility — people could live further from work (suburban growth), rural isolation reduced, new industries (service stations, roads, tourism) created jobs.',
                 'Negative effect: urban sprawl and congestion, rising road fatalities, air pollution and dependence on oil; decline of some tram and rail networks.',
                 'Link cause → effect explicitly: lower cost (engineering/manufacturing change) → higher ownership → change in land use, lifestyle and environment.'],
          criteria:[['Explains how mass production made cars affordable (cause)',1],['Explains a positive societal effect linked to the car',1],['Explains a negative societal effect linked to the car',1],['Clear cause-and-effect relationship throughout',1]] }
      },
      { id:'e2a-t1-2', title:'Design features of transport systems',
        syllabus:'identify design features in the engineering of transport systems',
        intuition:'<p>Every visible feature of a vehicle solves an engineering problem: crumple zones absorb crash energy, a rigid safety cell protects occupants, streamlining reduces drag, and disc brakes shed heat quickly. Identify the feature, then state <b>what it does</b> and <b>why</b>.</p>',
        visual:{ init:function(root, H){
          var F = {
            crumple:['Crumple zones','Front and rear structures fold progressively, increasing stopping time/distance so occupant forces fall (energy absorbed as plastic deformation).',H.colors.c4],
            cell:['Safety cell','High-strength steel cage around cabin resists intrusion; stays rigid while crumple zones deform.',H.colors.c1],
            aero:['Aerodynamic profile','Low, smooth, raked shape cuts drag D = ½ρv²SC<sub>D</sub>, reducing fuel use at highway speed.',H.colors.c3],
            brake:['Disc brakes + ABS','Exposed discs dissipate heat (resist fade); ABS keeps wheels at static-friction limit for steering control.',H.colors.c2],
            wheel:['Alloy wheels / low unsprung mass','Cast Al alloy wheels are light, improving ride, handling and brake cooling.',H.colors.c5],
            light:['Lightweight panels','Pressed high-strength steel/Al/polymer panels reduce mass → less energy to accelerate.',H.colors.c6]
          };
          var svg = H.svg(root, 720, 300); bg(svg,720,300); var g = H.svgEl(svg,'g');
          var c = H.controls(root), ro = H.readout(root), cur = 'crumple';
          H.toggle(c,{label:'Design feature',options:[{value:'crumple',label:'Crumple'},{value:'cell',label:'Safety cell'},{value:'aero',label:'Aero'},{value:'brake',label:'Brakes'},{value:'wheel',label:'Wheels'},{value:'light',label:'Panels'}],value:cur,onChange:function(v){cur=v;draw();}});
          function draw(){
            H.clear(g); var col = F[cur][2];
            H.svgEl(g,'line',{x1:30,y1:250,x2:690,y2:250,stroke:H.colors.line2,'stroke-width':2});
            if (cur==='aero') for (var i=0;i<5;i++){ var yy=90+i*25; H.svgEl(g,'path',{d:'M40,'+(yy+20)+' C200,'+(yy+20)+' 220,'+(yy-30+i*6)+' 360,'+(yy-34+i*6)+' S560,'+(yy-10)+' 690,'+(yy+10), fill:'none',stroke:col,'stroke-width':1.3,'stroke-dasharray':'6 5',opacity:0.8}); }
            H.svgEl(g,'path',{d:'M110,215 L120,170 L230,160 L300,105 L470,100 L560,160 L620,172 L630,215 Z',fill:'#1e2a3f',stroke:H.colors.fg2,'stroke-width':2});
            H.svgEl(g,'path',{d:'M310,113 L465,108 L530,158 L245,163 Z',fill:'#0f141d',stroke:H.colors.muted});
            if (cur==='crumple'){ rect(g,110,160,90,55,col+'55',col); rect(g,560,160,70,55,col+'55',col); txt(g,155,150,'front crumple',col,12,'middle',600); txt(g,595,150,'rear',col,12,'middle',600); }
            if (cur==='cell'){ H.svgEl(g,'path',{d:'M235,165 L300,108 L470,103 L545,165 L545,212 L235,212 Z',fill:'none',stroke:col,'stroke-width':4}); txt(g,390,195,'rigid safety cell',col,13,'middle',600); }
            if (cur==='light'){ rect(g,240,165,300,45,col+'44',col); txt(g,390,192,'lightweight door/body panels',col,12,'middle',600); }
            [[200,215],[540,215]].forEach(function(w){
              var hl = (cur==='wheel'||cur==='brake');
              H.svgEl(g,'circle',{cx:w[0],cy:w[1],r:32,fill:'#0f141d',stroke:cur==='wheel'?col:H.colors.fg2,'stroke-width':cur==='wheel'?4:3});
              H.svgEl(g,'circle',{cx:w[0],cy:w[1],r:20,fill:'none',stroke:cur==='brake'?col:H.colors.muted,'stroke-width':cur==='brake'?5:1.5});
              if (cur==='brake') rect(g,w[0]+12,w[1]-14,10,18,col,col,2);
            });
            if (cur==='aero') txt(g,360,60,'smooth airflow → low C_D',col,13,'middle',600);
            if (cur==='brake') txt(g,200,285,'disc + caliper',col,12,'middle',600);
            if (cur==='wheel') txt(g,370,285,'cast aluminium alloy wheels',col,12,'middle',600);
            ro.innerHTML = '<b style="color:'+col+'">'+F[cur][0]+'</b>: '+F[cur][1];
          }
          draw();
        }},
        formula:'<div class="eq"><span class="e"><span class="v1">Feature</span> → <span class="v2">function</span> → <span class="v3">justification (property / principle)</span></span></div><table class="crit"><tr><th>Feature</th><th>Engineering principle</th></tr><tr><td class="v4">Crumple zone</td><td>KE absorbed by plastic deformation over longer distance → lower force (W = Fs)</td></tr><tr><td class="v3">Streamlining</td><td>Drag D = ½ρv²SC<sub>D</sub>; lower C<sub>D</sub> → less power needed</td></tr><tr><td class="v2">Disc brakes / ABS</td><td>Friction converts KE → heat; ABS keeps tyres below slip (static μ)</td></tr><tr><td class="v1">Bus low floor / trains</td><td>Accessibility, fast boarding, low centre of gravity</td></tr></table>',
        trap:'<b>Trap:</b> “identify” earns 1 mark for naming; most marks need the <b>function + reason</b>. Don’t say a crumple zone “makes the car stronger” — it is deliberately <i>weaker</i> so it deforms and absorbs energy.',
        check:{ q:'Identify TWO design features of a modern city bus and explain how each improves the performance or safety of the bus. (4 marks)', marks:4,
          steps:['Feature 1: low-floor, wide-door body — reduces step height for passengers with prams/wheelchairs and shortens dwell time at stops, improving accessibility and service speed.',
                 'Feature 2: disc brakes with ABS (or retarder / regenerative braking) — ABS modulates brake pressure so tyres stay at the static-friction limit, preventing skids and maintaining steering on wet roads.',
                 'Alternatives: aluminium or composite body panels lower mass → less fuel/energy; rollover-strength cage protects occupants; aerodynamic front reduces drag.'],
          criteria:[['Identifies first appropriate design feature',1],['Explains how it improves performance/safety',1],['Identifies second appropriate design feature',1],['Explains how it improves performance/safety',1]] }
      },
      { id:'e2a-t1-3', title:'Construction and processing materials over time',
        syllabus:'construction and processing materials used over time (in transport systems)',
        intuition:'<p>Transport materials evolved from timber and wrought iron to mild steel, aluminium alloys, polymers and composites. Each change was driven by a better <b>strength-to-weight ratio</b>, cheaper <b>processing</b> (forging → pressing → extrusion → moulding) or better durability.</p>',
        visual:{ init:function(root, H){
          var M = [
            ['Timber (ash, oak)','pre-1900','carriages, cart wheels, early car frames','sawing, steam bending, joinery',0.7,100,'good strength-to-weight but rots, inconsistent grain, labour-intensive'],
            ['Wrought / cast iron','1800s','rails, locomotives, wheels','puddling, forging, sand casting',7.7,300,'strong in compression (cast), but brittle (cast) or soft & costly (wrought)'],
            ['Mild steel','1900s–','car bodies, chassis, rails','Bessemer/BOS, rolling, deep-drawing, spot welding',7.85,400,'cheap, ductile, weldable, pressable — enabled mass production; corrodes'],
            ['Aluminium alloys','1930s–','aircraft, train carriages, wheels, engine blocks','casting, extrusion, age hardening',2.7,450,'⅓ density of steel, corrosion resistant, recyclable; costlier, high embodied energy'],
            ['Polymers','1950s–','bumpers, dashboards, fuel tanks','injection & blow moulding',1.1,60,'light, mouldable into complex shapes, corrosion-proof; low stiffness, harder to recycle'],
            ['Composites (CFRP/GFRP)','1980s–','racing bikes, aircraft, EV bodies','lay-up, autoclave curing, RTM',1.6,1500,'very high specific strength and stiffness; expensive, slow to make, hard to recycle']
          ];
          var svg = H.svg(root, 720, 300); bg(svg,720,300); var g = H.svgEl(svg,'g');
          var c = H.controls(root), ro = H.readout(root);
          var sl = H.slider(c,{label:'Material era',min:0,max:5,step:1,value:2,choices:M.map(function(x){return x[0];}),onInput:draw});
          function draw(){
            H.clear(g); var k = sl.value;
            M.forEach(function(m,i){ var x = 30+i*112; rect(g,x,20,104,40,i===k?H.colors.c1+'33':'#152033',i===k?H.colors.c1:H.colors.line,6); txt(g,x+52,37,m[0].split(' (')[0],i===k?H.colors.fg:H.colors.muted,11,'middle',600); txt(g,x+52,53,m[1],H.colors.muted,10,'middle'); });
            txt(g,30,95,'Density (t/m³)',H.colors.fg2,12); txt(g,380,95,'Specific strength (UTS ÷ density, kN·m/kg)',H.colors.fg2,12);
            M.forEach(function(m,i){
              var y = 108+i*28, on = i===k;
              hbar(g,H,150,y,190,8,m[4],on?H.colors.c2:H.colors.c2+'55',m[0].split(' (')[0].split(' /')[0],m[4]+'');
              var ss = m[5]/m[4];
              rect(g,390,y,250,18,'#152033',H.colors.line); rect(g,390,y,Math.min(1,ss/1000)*250,18,on?H.colors.c3:H.colors.c3+'55');
              txt(g,390+Math.min(1,ss/1000)*250+6,y+14,ss.toFixed(0),H.colors.fg,12);
            });
            var m = M[k];
            ro.innerHTML = '<b class="v1">'+m[0]+'</b> ('+m[1]+') — used for '+m[2]+'.<br><span class="v6">Processing:</span> '+m[3]+'.<br><span class="v3">Why:</span> '+m[6]+'.';
          }
          draw();
        }},
        formula:'<div class="eq"><span class="e">specific strength = <span class="frac"><span>UTS</span><span><span class="v2">ρ</span></span></span></span><span class="e"><span class="v1">material</span> + <span class="v6">process</span> → cost &amp; performance</span></div><ul class="vars"><li><b class="v2">ρ</b> density (kg/m³)</li><li><b class="v3">UTS/ρ</b> strength per unit mass — key for vehicles</li><li><b class="v6">process</b> forging, casting, pressing, extrusion, moulding, lay-up</li></ul>',
        trap:'<b>Trap:</b> aluminium is <b>not</b> “stronger than steel” — it has lower UTS but a much lower density, so its <i>specific</i> strength is higher. Always justify with the property and the process (e.g. mild steel chosen because it is ductile enough for deep-drawing and spot-welds easily).',
        check:{ q:'Early motor cars used timber frames with fabric or timber panels. By the 1930s most car bodies were pressed mild steel. Explain the reasons for this change, referring to material properties AND manufacturing processes. (4 marks)', marks:4,
          steps:['Properties: mild steel is isotropic and consistent (no grain defects), tough and ductile, so it absorbs impact and does not rot like timber.',
                 'Mild steel has higher stiffness and can be made into thin, strong panels that carry load (later unitary/monocoque bodies).',
                 'Process: ductility allows sheet to be deep-drawn/pressed in dies in seconds and joined by spot welding — ideal for assembly-line mass production; timber required skilled, slow joinery.',
                 'Result: lower unit cost, greater consistency and durability (with paint/corrosion protection).'],
          criteria:[['Explains a relevant property advantage of mild steel over timber',1],['Explains a second property advantage',1],['Explains a manufacturing process advantage (pressing/welding)',1],['Links change to mass production / cost',1]] }
      },
      { id:'e2a-t1-4', title:'Environmental impact of transport energy',
        syllabus:'environmental effects of transport systems; describe the environmental impact of energy requirements for transport systems',
        intuition:'<p>Moving mass takes energy, and most transport energy still comes from burning fossil fuels, releasing CO<sub>2</sub>, NO<sub>x</sub> and particulates. Sharing that energy among more passengers (buses, trains) slashes the impact per person.</p>',
        visual:{ init:function(root, H){
          var svg = H.svg(root, 720, 300); bg(svg,720,300); var g = H.svgEl(svg,'g');
          var c = H.controls(root), ro = H.readout(root);
          var sc = H.slider(c,{label:'Car occupants',min:1,max:5,step:1,value:1,onInput:draw});
          var sb = H.slider(c,{label:'Bus passengers',min:5,max:60,step:1,value:20,onInput:draw});
          var ev = H.toggle(c,{label:'Car type',options:[{value:0,label:'Petrol'},{value:1,label:'EV (NSW grid)'},{value:2,label:'EV (renewable)'}],value:0,onChange:draw});
          function draw(){
            H.clear(g);
            // indicative vehicle figures (g CO2-e per vehicle-km)
            var car = [175, 110, 10][ev.value], bus = 1100, train = 35, bike = 0;
            var rows = [['Car',car/sc.value,H.colors.c4],['Bus',bus/sb.value,H.colors.c2],['Electric train',train,H.colors.c1],['Bicycle / walking',bike,H.colors.c3]];
            txt(g,360,30,'Indicative emissions per passenger-km (g CO₂-e)',H.colors.fg,14,'middle',600);
            rows.forEach(function(r,i){ hbar(g,H,180,60+i*50,440,200,r[1],r[2],r[0],r[1].toFixed(0)+' g'); });
            txt(g,360,280,'Energy source matters: EV emissions depend on how the electricity is generated.',H.colors.muted,12,'middle');
            ro.innerHTML = 'Car: <b class="v4">'+(car/sc.value).toFixed(0)+' g/pkm</b> &nbsp; Bus: <b class="v2">'+(bus/sb.value).toFixed(0)+' g/pkm</b> &nbsp; Train: <b class="v1">'+train+' g/pkm</b>. Fuller vehicles → less energy &amp; CO₂ per person.';
          }
          draw();
        }},
        formula:'<div class="eq"><span class="e">energy per person = <span class="frac"><span>vehicle energy per km</span><span>number of occupants</span></span></span><span class="e">fuel energy = <span class="v2">volume</span> × <span class="v1">energy density</span></span></div><ul class="vars"><li><b class="v1">petrol</b> ≈ 34 MJ/L, ≈ 2.3 kg CO₂/L</li><li><b class="v2">diesel</b> ≈ 38 MJ/L, ≈ 2.7 kg CO₂/L</li><li><b class="v4">impacts</b> greenhouse gases, smog (NO<sub>x</sub>), particulates, noise, oil spills, land use</li></ul>',
        trap:'<b>Trap:</b> electric vehicles are not “zero emission” — they have zero <i>tailpipe</i> emissions. Their impact shifts to electricity generation (coal-heavy grids) and battery mining/manufacture. Say where the energy comes from.',
        check:{ q:'A petrol car uses 7.5 L/100 km. Petrol has an energy content of 34 MJ/L and produces 2.3 kg of CO₂ per litre burned. (a) Calculate the fuel energy and CO₂ produced for a 20 km commute. (b) Calculate the CO₂ per person if three people share the car, and describe ONE other environmental impact of this energy use. (4 marks)', marks:4,
          steps:['Fuel used = 20 km × 7.5 L/100 km = 1.5 L.',
                 'Energy = 1.5 L × 34 MJ/L = <b>51 MJ</b>; CO₂ = 1.5 × 2.3 = <b>3.45 kg</b> (≈ 3.5 kg).',
                 'Per person (3 occupants) = 3.45 ÷ 3 = <b>1.15 kg CO₂</b> (≈ 1.2 kg).',
                 'Other impact: e.g. NO<sub>x</sub> and hydrocarbons form photochemical smog; particulates harm respiratory health; extraction and refining of crude oil (spills, habitat loss).'],
          criteria:[['Calculates fuel used and energy (51 MJ)',1],['Calculates CO₂ produced (3.45 kg)',1],['Calculates CO₂ per person (1.15 kg)',1],['Describes another relevant environmental impact',1]] }
      },
      { id:'e2a-t1-5', title:'Environmental implications of transport materials',
        syllabus:'environmental implications from the use of materials in transport; analyse the impact of developments in transport systems on the environment',
        intuition:'<p>A material’s environmental cost has two parts: the <b>embodied energy</b> to extract and process it, and the <b>use-phase energy</b> its mass costs every kilometre. Light materials (aluminium, CFRP) cost more to make but save fuel over a long life — and recycling slashes embodied energy.</p>',
        visual:{ init:function(root, H){
          var mats = [ ['Mild steel',10,25,8,H.colors.c1], ['Aluminium alloy',6,200,15,H.colors.c3], ['CFRP composite',4.5,250,250,H.colors.c6] ];
          var svg = H.svg(root, 720, 320); bg(svg,720,320); var g = H.svgEl(svg,'g');
          var c = H.controls(root), ro = H.readout(root);
          var sk = H.slider(c,{label:'Vehicle lifetime',min:0,max:400000,step:10000,value:200000,unit:'km',fmt:function(v){return (v/1000).toFixed(0)+'k';},onInput:draw});
          var sr = H.slider(c,{label:'Recycled content',min:0,max:100,step:5,value:0,unit:'%',onInput:draw});
          function draw(){
            H.clear(g); var km = sk.value, r = sr.value/100, k = 0.0004, out = [];
            txt(g,360,24,'Life-cycle energy of one body panel (same stiffness) — MJ',H.colors.fg,14,'middle',600);
            var max = 2600;
            mats.forEach(function(m,i){
              var emb = m[1]*((1-r)*m[2] + r*m[3]), use = m[1]*km*k, y = 60+i*80, sc = 430/max;
              txt(g,200,y+16,m[0]+' ('+m[1]+' kg)',m[4],13,'end',600);
              rect(g,210,y,emb*sc,24,m[4]); rect(g,210+emb*sc,y,use*sc,24,m[4]+'55',m[4]);
              txt(g,210+(emb+use)*sc+6,y+17,(emb+use).toFixed(0)+' MJ',H.colors.fg,12);
              txt(g,210,y+42,'embodied '+emb.toFixed(0)+' + use '+use.toFixed(0),H.colors.muted,11);
              out.push([m[0],emb+use]);
            });
            out.sort(function(a,b){return a[1]-b[1];});
            ro.innerHTML = 'Lowest life-cycle energy at '+(km/1000).toFixed(0)+'k km and '+(r*100).toFixed(0)+'% recycled: <b>'+out[0][0]+'</b>. Solid = embodied (extraction + processing); faded = use-phase fuel to carry the mass. <i>Indicative values.</i>';
          }
          draw();
        }},
        formula:'<div class="eq"><span class="e">life-cycle energy = <span class="v2">embodied</span> + <span class="v1">use-phase</span> + <span class="v3">end-of-life</span></span></div><table class="crit"><tr><th>Stage</th><th>Environmental implication</th></tr><tr><td class="v2">Extraction & processing</td><td>Mining (bauxite, iron ore), smelting energy (Al electrolysis ≈ 200 MJ/kg), CO₂, tailings</td></tr><tr><td class="v1">Use</td><td>Lighter vehicle → less fuel, fewer emissions</td></tr><tr><td class="v3">End of life</td><td>Steel/Al highly recyclable (Al recycling saves ≈ 95% energy); composites & mixed polymers go to landfill</td></tr></table>',
        trap:'<b>Trap:</b> don’t just say “aluminium is better for the environment”. Analyse <b>both</b> sides: high embodied energy (electrolytic smelting) vs fuel saved through lower mass, and its excellent recyclability. “Analyse” = identify components and the relationship between them.',
        check:{ q:'Car manufacturers are replacing steel body panels with aluminium alloy panels. Analyse the environmental implications of this change over the life cycle of the car. (4 marks)', marks:4,
          steps:['Extraction/processing: aluminium requires bauxite mining and energy-intensive electrolytic smelting (≈ 200 MJ/kg vs ≈ 25 MJ/kg for steel) → higher embodied energy and CO₂ (unless renewable electricity).',
                 'Use phase: aluminium’s density is about ⅓ that of steel, so panels are ~40% lighter for the same stiffness → less energy to accelerate and climb → lower fuel use/emissions over the car’s life.',
                 'End of life: aluminium is easily recycled using ~5% of primary energy; recycled content greatly reduces embodied impact. It does not rust, so longer service life.',
                 'Judgement: over a long vehicle life, use-phase savings and recycling generally outweigh the extra embodied energy.'],
          criteria:[['Identifies higher embodied energy / impact of extracting and smelting aluminium',1],['Explains use-phase benefit due to lower mass',1],['Explains end-of-life recycling implication',1],['Draws a supported conclusion weighing the stages',1]] }
      }
      ]
    },
    /* ================= TOPIC 2 ================= */
    { id:'e2a-t2', title:'Engineering Mechanics for Transport',
      iq:'Engineering mechanics: how are simple machines, static friction, work, energy and power applied to analyse transport systems?',
      points:[
      { id:'e2a-t2-1', title:'Simple machines: MA, VR and efficiency',
        syllabus:'simple machines; apply mathematical and/or graphical methods to solve engineering problems related to transport including mechanical advantage, velocity ratio and efficiency',
        intuition:'<p>A simple machine (lever, pulley, gear, wheel & axle) trades distance for force: a small effort moved a long way lifts a big load a short way. Friction means you never get the full ideal advantage, so efficiency is always below 100%.</p>',
        visual:{ init:function(root, H){
          var svg = H.svg(root, 720, 340); bg(svg,720,340); var g = H.svgEl(svg,'g');
          var c = H.controls(root), ro = H.readout(root);
          var sn = H.slider(c,{label:'Supporting strands (<span class="v3">VR</span>)',min:1,max:6,step:1,value:4,onInput:draw});
          var sl = H.slider(c,{label:'<span class="v2">Load</span>',min:100,max:2000,step:50,value:1200,unit:'N',onInput:draw});
          var se = H.slider(c,{label:'<span class="v5">η</span>',min:40,max:100,step:1,value:75,unit:'%',onInput:draw});
          function draw(){
            H.clear(g); var n = sn.value, L = sl.value, eta = se.value/100, VR = n, MA = eta*VR, E = L/MA;
            rect(g,120,20,320,10,'#3a4a63'); for (var i=0;i<16;i++) H.svgEl(g,'line',{x1:125+i*20,y1:20,x2:135+i*20,y2:10,stroke:H.colors.muted});
            var topY = 70, botY = 210, w = 18*Math.max(n,2);
            rect(g,280-w/2-10,topY-22,w+20,44,'#26354d',H.colors.fg2,8); H.svgEl(g,'line',{x1:280,y1:30,x2:280,y2:topY-22,stroke:H.colors.fg2,'stroke-width':2});
            rect(g,280-w/2-10,botY-22,w+20,44,'#26354d',H.colors.fg2,8);
            for (var j=0;j<n;j++){ var x = 280-w/2+ (n>1? j*w/(n-1) : w/2); H.svgEl(g,'line',{x1:x,y1:topY+22,x2:x,y2:botY-22,stroke:H.colors.c3,'stroke-width':2.4}); }
            txt(g,280,topY+5,'fixed block',H.colors.muted,11,'middle'); txt(g,280,botY+5,'moving block',H.colors.muted,11,'middle');
            H.svgEl(g,'line',{x1:280,y1:botY+22,x2:280,y2:250,stroke:H.colors.fg2,'stroke-width':2});
            rect(g,235,250,90,50,'#3b2a1e',H.colors.c2,4); txt(g,280,280,'engine',H.colors.fg,12,'middle');
            H.arrow(g,280,300,280,335,H.colors.c2,3,{label:'L = '+L+' N',dx:8,dy:-6});
            var ex = 280+w/2+30; H.svgEl(g,'path',{d:'M'+(280+w/2)+','+(topY)+' Q'+ex+','+topY+' '+ex+','+(topY+40),fill:'none',stroke:H.colors.c3,'stroke-width':2.4});
            H.arrow(g,ex,topY+40,ex,topY+40+H.clamp(E/L*150,20,150),H.colors.c5,3,{label:'E = '+H.fmt(E)+' N',dx:8,dy:0});
            txt(g,445,240,'Effort moves '+VR+' m for every 1 m the load rises',H.colors.fg2,12);
            txt(g,445,262,'MA = L/E = '+H.fmt(MA),H.colors.c1,14,'start',600);
            txt(g,445,284,'VR = '+VR,H.colors.c3,14,'start',600);
            txt(g,445,306,'η = MA/VR = '+(eta*100).toFixed(0)+'%',H.colors.c5,14,'start',600);
            ro.innerHTML = 'Load <b class="v2">'+L+' N</b> lifted with effort <b class="v5">'+H.fmt(E)+' N</b>. Ideal effort (η = 100%) would be '+H.fmt(L/VR)+' N. Work in = E × d<sub>E</sub>; work out = L × d<sub>L</sub>.';
          }
          draw();
        }},
        formula:'<div class="eq"><span class="e"><span class="v1">MA</span> = <span class="frac"><span><span class="v2">L</span></span><span><span class="v5">E</span></span></span></span><span class="e"><span class="v3">VR</span> = <span class="frac"><span>d<sub>E</sub></span><span>d<sub>L</sub></span></span></span><span class="e"><span class="v5">η</span> = <span class="frac"><span><span class="v1">MA</span></span><span><span class="v3">VR</span></span></span> × 100% = <span class="frac"><span>work out</span><span>work in</span></span> × 100%</span></div><ul class="vars"><li><b class="v2">L</b> load (N)</li><li><b class="v5">E</b> effort (N)</li><li><b class="v3">VR</b> distance moved by effort ÷ distance moved by load (no units); pulley VR = supporting strands; gears VR = driven teeth ÷ driver teeth</li><li><b class="v1">MA</b> mechanical advantage (no units)</li></ul>',
        trap:'<b>Trap:</b> VR depends only on geometry and is <b>not</b> affected by friction; MA is what friction reduces. Never quote MA or VR with units, and don’t mix them up: η = MA/VR (not VR/MA).',
        check:{ q:'A mechanic uses a block-and-tackle with a velocity ratio of 4 to lift a 1.2 kN engine. The effort required is 400 N. (a) Calculate the mechanical advantage and efficiency. (b) If the engine is raised 0.50 m, calculate the work input and work output. (4 marks)', marks:4,
          steps:['MA = L/E = 1200 N ÷ 400 N = <b>3</b>.',
                 'η = MA/VR × 100% = 3/4 × 100% = <b>75%</b>.',
                 'Effort distance = VR × load distance = 4 × 0.50 = 2.0 m; work input = 400 N × 2.0 m = <b>800 J</b>.',
                 'Work output = 1200 N × 0.50 m = <b>600 J</b> (check: 600/800 = 75% ✓).'],
          criteria:[['Calculates MA = 3',1],['Calculates efficiency = 75%',1],['Calculates work input = 800 J',1],['Calculates work output = 600 J',1]] }
      },
      { id:'e2a-t2-2', title:'Friction: μ, normal force and friction force',
        syllabus:'static friction; concept of friction and its application in engineering; coefficient of friction; normal force; friction force',
        intuition:'<p>Static friction is a <b>reaction</b>: it matches the applied push exactly, up to a limit of μN. Beyond that limit the surfaces slip and the (smaller) kinetic friction takes over. Engineers want high friction in tyres, brakes and clutches, and low friction in bearings and gears.</p>',
        visual:{ init:function(root, H){
          var svg = H.svg(root, 720, 320); bg(svg,720,320); var g = H.svgEl(svg,'g');
          var c = H.controls(root), ro = H.readout(root);
          var sm = H.slider(c,{label:'Mass',min:10,max:200,step:5,value:80,unit:'kg',onInput:draw});
          var su = H.slider(c,{label:'<span class="v6">μ<sub>s</sub></span>',min:0.1,max:1,step:0.01,value:0.45,onInput:draw});
          var sp = H.slider(c,{label:'Applied force <span class="v5">P</span>',min:0,max:1500,step:10,value:200,unit:'N',onInput:draw});
          function draw(){
            H.clear(g); var m = sm.value, mu = su.value, P = sp.value, N = m*G, Fmax = mu*N, muk = 0.8*mu, slip = P > Fmax, F = slip ? muk*N : P;
            // block scene (left)
            H.svgEl(g,'line',{x1:20,y1:220,x2:320,y2:220,stroke:H.colors.fg2,'stroke-width':2});
            for (var i=0;i<15;i++) H.svgEl(g,'line',{x1:25+i*20,y1:220,x2:15+i*20,y2:230,stroke:H.colors.muted});
            var bx = slip?150:130; rect(g,bx,150,90,70,'#26354d',H.colors.fg2,4); txt(g,bx+45,190,m+' kg',H.colors.fg,12,'middle');
            var k = 80/Math.max(N,Fmax,P,1);
            H.arrow(g,bx+45,185,bx+45,185+N*k*0.9,H.colors.c4,2.4,{label:'W',dx:6,dy:0});
            H.arrow(g,bx+45,220,bx+45,220-N*k*0.9-35,H.colors.c1,2.4,{label:'N',dx:6,dy:10});
            if (P>0) H.arrow(g,bx+90,185,bx+90+P*k,185,H.colors.c5,2.6,{label:'P',dx:4,dy:4});
            if (F>0) H.arrow(g,bx,215,bx-F*k,215,H.colors.c2,2.6,{label:'F',dx:-16,dy:-6});
            txt(g,170,40,slip?'SLIPPING — kinetic friction':'STATIC — no motion',slip?H.colors.bad:H.colors.good,14,'middle',600);
            // graph (right)
            var gx = 380, gy = 280, gw = 310, gh = 220, Pm = 1500, Fm = Math.max(1000, Fmax*1.15);
            H.svgEl(g,'line',{x1:gx,y1:gy,x2:gx+gw,y2:gy,stroke:H.colors.line2}); H.svgEl(g,'line',{x1:gx,y1:gy,x2:gx,y2:gy-gh,stroke:H.colors.line2});
            txt(g,gx+gw/2,gy+30,'applied force P (N)',H.colors.fg2,12,'middle'); txt(g,gx-8,gy-gh-6,'friction F (N)',H.colors.fg2,12,'start');
            function X(v){ return gx+v/Pm*gw; } function Y(v){ return gy-v/Fm*gh; }
            var xs = Math.min(Fmax,Pm);
            H.svgEl(g,'path',{d:'M'+X(0)+','+Y(0)+' L'+X(xs)+','+Y(xs)+(Fmax<Pm?' L'+X(Fmax)+','+Y(muk*N)+' L'+X(Pm)+','+Y(muk*N):''),fill:'none',stroke:H.colors.c2,'stroke-width':2.4});
            H.svgEl(g,'line',{x1:gx,y1:Y(Fmax),x2:gx+gw,y2:Y(Fmax),stroke:H.colors.c6,'stroke-dasharray':'5 4'});
            txt(g,gx+gw,Y(Fmax)-6,'μ_s N = '+H.fmt(Fmax)+' N',H.colors.c6,11,'end');
            H.svgEl(g,'circle',{cx:X(P),cy:Y(F),r:6,fill:H.colors.c5});
            ro.innerHTML = 'N = mg = <b class="v1">'+H.fmt(N)+' N</b>; limiting friction F<sub>max</sub> = μ<sub>s</sub>N = <b class="v6">'+H.fmt(Fmax)+' N</b>; actual friction F = <b class="v2">'+H.fmt(F)+' N</b>'+(slip?' (kinetic, μ<sub>k</sub> = '+muk.toFixed(2)+')':' (= P, static)');
          }
          draw();
        }},
        formula:'<div class="eq"><span class="e"><span class="v6">μ</span> = <span class="frac"><span><span class="v2">F</span></span><span><span class="v1">N</span></span></span></span><span class="e"><span class="v2">F</span> ≤ <span class="v6">μ<sub>s</sub></span><span class="v1">N</span> (static)</span><span class="e"><span class="v1">N</span> = mg (horizontal)</span></div><ul class="vars"><li><b class="v2">F</b> friction force (N), opposes (tendency of) motion</li><li><b class="v1">N</b> normal reaction, perpendicular to surface (N)</li><li><b class="v6">μ</b> coefficient of friction (no units); μ<sub>k</sub> &lt; μ<sub>s</sub></li><li><b class="v5">P</b> applied force (N)</li></ul>',
        trap:'<b>Trap:</b> F = μN gives the <b>maximum (limiting)</b> static friction, not the friction acting. If the push is smaller than μN, friction equals the push. Also N ≠ mg on a slope or when a force has a vertical component.',
        check:{ q:'An 80 kg crate sits on the flat tray of a utility vehicle. The coefficient of static friction between the crate and tray is 0.45. (a) Calculate the normal force and the maximum static friction force. (b) Calculate the maximum deceleration of the ute before the crate slides. (3 marks)', marks:3,
          steps:['N = mg = 80 × 9.8 = <b>784 N</b>.',
                 'F<sub>max</sub> = μN = 0.45 × 784 = <b>353 N</b> (352.8 N).',
                 'Friction is the only horizontal force on the crate: a<sub>max</sub> = F<sub>max</sub>/m = 352.8 ÷ 80 = <b>4.4 m/s²</b> (= μg).'],
          criteria:[['Calculates normal force (784 N)',1],['Calculates maximum static friction (≈ 353 N)',1],['Calculates maximum deceleration (≈ 4.4 m/s²)',1]] }
      },
      { id:'e2a-t2-3', title:'Angle of static friction and angle of repose',
        syllabus:'angle of static friction; angle of repose',
        intuition:'<p>Tilt a surface slowly: the object stays put until the down-slope pull mg sinθ reaches the friction limit μmg cosθ. That critical angle is the <b>angle of repose</b>, and it equals the <b>angle of static friction</b> φ, where tanφ = μ — independent of mass.</p>',
        visual:{ init:function(root, H){
          var svg = H.svg(root, 720, 340); bg(svg,720,340); var g = H.svgEl(svg,'g');
          var c = H.controls(root), ro = H.readout(root), off = 0, vel = 0;
          var st = H.slider(c,{label:'<span class="v5">θ</span> incline',min:0,max:50,step:0.5,value:20,unit:'°',onInput:function(){off=0;vel=0;}});
          var su = H.slider(c,{label:'<span class="v6">μ<sub>s</sub></span>',min:0.1,max:1,step:0.01,value:0.5,onInput:function(){off=0;vel=0;}});
          H.button(c,'Reset',function(){off=0;vel=0;});
          H.loop(root,function(t,dt){
            H.clear(g); var th = st.value, mu = su.value, rep = Math.atan(mu)/D2R;
            var r = drawIncline(g,H,{theta:th,mu:mu,mass:50,sOff:off,showComp:true});
            if (r.slips){ var a = G*(Math.sin(th*D2R) - 0.8*mu*Math.cos(th*D2R)); vel += Math.max(a,0.5)*dt*30; off += vel*dt; if (off>320){off=0;vel=0;} }
            // repose line
            var rc = Math.cos(rep*D2R), rs = Math.sin(rep*D2R);
            H.svgEl(g,'line',{x1:70,y1:320,x2:70+560*rc,y2:320-560*rs,stroke:H.colors.c6,'stroke-dasharray':'6 5','stroke-width':1.5});
            txt(g,70+560*rc+4,320-560*rs,'φ = '+rep.toFixed(1)+'°',H.colors.c6,12,'start',600);
            txt(g,690,30,r.slips?'θ > φ → SLIDES':'θ ≤ φ → stays at rest',r.slips?H.colors.bad:H.colors.good,14,'end',600);
            ro.innerHTML = 'Down-slope pull mg sinθ = <b class="v4">'+H.fmt(r.Fd)+' N</b> vs limit μN = <b class="v6">'+H.fmt(r.Fmax)+' N</b>. Angle of repose φ = tan⁻¹μ = <b class="v6">'+rep.toFixed(1)+'°</b> (tan θ = '+Math.tan(th*D2R).toFixed(2)+').';
          });
        }},
        formula:'<div class="eq"><span class="e">tan <span class="v6">φ</span> = <span class="frac"><span><span class="v2">F</span><sub>max</sub></span><span><span class="v1">N</span></span></span> = <span class="v6">μ<sub>s</sub></span></span><span class="e">at repose: mg sin<span class="v5">θ</span> = μ mg cos<span class="v5">θ</span> ⇒ μ = tan<span class="v5">θ</span></span></div><ul class="vars"><li><b class="v6">φ</b> angle of static friction: angle between the resultant reaction R and the normal N at limiting friction</li><li><b class="v5">θ</b> angle of repose: steepest incline at which an object rests without sliding</li><li><b class="v1">N</b>, <b class="v2">F</b> normal and friction forces</li></ul>',
        trap:'<b>Trap:</b> the angle of static friction is measured between the <b>resultant reaction</b> and the <b>normal</b> (not the surface). Numerically φ = angle of repose, and neither depends on mass — a heavier car does not hold a steeper hill.',
        check:{ q:'A pile of crushed rock for a rail embankment forms an angle of repose of 34°. (a) Determine the coefficient of static friction between the rock particles. (b) A car’s tyres have μ<sub>s</sub> = 0.70 on a dry gravel road. Calculate the steepest slope on which the parked car (wheels locked) will not slide. (3 marks)', marks:3,
          steps:['At the angle of repose μ = tanθ: μ = tan 34° = <b>0.67</b>.',
                 'For the car, critical angle φ = tan⁻¹μ = tan⁻¹(0.70).',
                 'φ = <b>35°</b> (35.0°) — independent of the car’s mass.'],
          criteria:[['Uses μ = tanθ to obtain 0.67',1],['Applies φ = tan⁻¹μ for the car',1],['Correct answer 35° with units',1]] }
      },
      { id:'e2a-t2-4', title:'Analysing static friction problems',
        syllabus:'analyse problems involving static friction',
        intuition:'<p>Draw the FBD, resolve weight into components parallel and perpendicular to the slope, then compare the friction <b>needed</b> (to stop sliding) with the friction <b>available</b> (μN). If needed ≤ available, the vehicle stays put.</p>',
        visual:{ init:function(root, H){
          var svg = H.svg(root, 720, 340); bg(svg,720,340); var g = H.svgEl(svg,'g');
          var c = H.controls(root), ro = H.readout(root);
          var sm = H.slider(c,{label:'Mass',min:500,max:3000,step:50,value:1500,unit:'kg',onInput:draw});
          var st = H.slider(c,{label:'<span class="v5">θ</span>',min:0,max:45,step:0.5,value:15,unit:'°',onInput:draw});
          var su = H.slider(c,{label:'<span class="v6">μ<sub>s</sub></span> (tyre–road)',min:0.1,max:1,step:0.01,value:0.6,onInput:draw});
          var tc = H.toggle(c,{label:'Show components',options:[{value:1,label:'On'},{value:0,label:'Off'}],value:1,onChange:draw});
          function draw(){
            H.clear(g); var r = drawIncline(g,H,{theta:st.value,mu:su.value,mass:sm.value,car:true,showComp:!!tc.value});
            txt(g,690,30,r.slips?'Needed > available → SLIDES':'Needed ≤ available → HOLDS',r.slips?H.colors.bad:H.colors.good,14,'end',600);
            txt(g,690,52,'FoS against sliding = '+(r.Fmax/Math.max(r.Fd,1e-6)).toFixed(2),H.colors.fg2,12,'end');
            ro.innerHTML = 'N = mg cosθ = <b class="v1">'+H.fmt(r.N/1000)+' kN</b>; friction needed = mg sinθ = <b class="v2">'+H.fmt(r.Fd/1000)+' kN</b>; available μN = <b class="v6">'+H.fmt(r.Fmax/1000)+' kN</b>.';
          }
          draw();
        }},
        formula:'<div class="eq"><span class="e">ΣF<sub>∥</sub> = 0: <span class="v2">F</span> = mg sin<span class="v5">θ</span></span><span class="e">ΣF<sub>⊥</sub> = 0: <span class="v1">N</span> = mg cos<span class="v5">θ</span></span><span class="e">holds if <span class="v2">F</span> ≤ <span class="v6">μ</span><span class="v1">N</span></span></div><ul class="vars"><li><b class="v4">W</b> = mg weight (N)</li><li><b class="v1">N</b> normal reaction (N)</li><li><b class="v2">F</b> friction required, acting up the slope (N)</li><li><b class="v5">θ</b> slope angle</li></ul>',
        trap:'<b>Trap:</b> using N = mg on a slope. On an incline N = mg cosθ. Also, friction acts <b>up</b> the slope here (opposing the tendency to slide down) — show its sense on the FBD and give units (kN).',
        check:{ q:'A 1500 kg car is parked on a road inclined at 15° to the horizontal. The coefficient of static friction between tyres and road is 0.60. (a) Draw a free body diagram. (b) Calculate the normal force and the friction force required to keep the car stationary. (c) Determine whether the car will slide. (4 marks)', marks:4,
          steps:['FBD: weight 14.7 kN vertically down; normal reaction perpendicular to road; friction up the slope (see diagram).',
                 'N = mg cos15° = 1500 × 9.8 × 0.966 = <b>14.2 kN</b>.',
                 'F required = mg sin15° = 14 700 × 0.259 = <b>3.80 kN</b> (up the slope).',
                 'Available F<sub>max</sub> = μN = 0.60 × 14.2 = 8.52 kN &gt; 3.80 kN → the car <b>does not slide</b> (also tan15° = 0.27 &lt; 0.60).'],
          criteria:[['Correct FBD with W, N and F in correct directions',1],['Calculates N ≈ 14.2 kN',1],['Calculates required friction ≈ 3.80 kN',1],['Compares with μN and correctly concludes',1]],
          visual:{ init:function(root,H){ var svg = H.svg(root,720,340); bg(svg,720,340); var g = H.svgEl(svg,'g'); var r = drawIncline(g,H,{theta:15,mu:0.6,mass:1500,car:true,showComp:true}); txt(g,690,30,'N = 14.2 kN, F = 3.80 kN, W = 14.7 kN',H.colors.fg,13,'end',600); } } }
      },
      { id:'e2a-t2-5', title:'Work and power: force–distance graphs',
        syllabus:'basic calculations for work, energy and power',
        intuition:'<p>Work is done when a force moves its point of application: only the force component <b>along</b> the motion counts. On a force–distance graph, work is the <b>area under the curve</b>. Power is how quickly that work is done.</p>',
        visual:{ init:function(root, H){
          var cv = H.canvas(root, 720, 340); var c = H.controls(root), ro = H.readout(root);
          var sf = H.slider(c,{label:'<span class="v2">F</span>',min:50,max:500,step:10,value:250,unit:'N',onInput:draw});
          var sa = H.slider(c,{label:'Angle to motion',min:0,max:80,step:1,value:30,unit:'°',onInput:draw});
          var ss = H.slider(c,{label:'<span class="v1">s</span>',min:5,max:60,step:1,value:40,unit:'m',onInput:draw});
          var stt = H.slider(c,{label:'<span class="v3">t</span>',min:5,max:120,step:1,value:50,unit:'s',onInput:draw});
          var mode = H.toggle(c,{label:'Force profile',options:[{value:'c',label:'Constant'},{value:'r',label:'Ramp up'},{value:'v',label:'Push then ease'}],value:'c',onChange:draw});
          function draw(){
            cv.clear(); var F = sf.value, a = sa.value*D2R, s = ss.value, t = stt.value, Fx = F*Math.cos(a);
            function f(x){ if (mode.value==='c') return Fx; if (mode.value==='r') return Fx*x/s; return x < s/2 ? Fx : Fx*(1-(x-s/2)/(s/2))*0.5+Fx*0.5*(1-(x-s/2)/(s/2)); }
            var ax = H.axes(cv,{x0:0,x1:60,y0:0,y1:500,xlabel:'distance s (m)',ylabel:'force along motion F cosθ (N)',pad:{l:60,r:230,t:20,b:40}});
            var ctx = cv.ctx, n=200, W=0, i;
            ctx.beginPath(); ctx.moveTo(ax.X(0),ax.Y(0));
            for (i=0;i<=n;i++){ var x = s*i/n; ctx.lineTo(ax.X(x),ax.Y(f(x))); if (i>0) W += (f(x)+f(s*(i-1)/n))/2*(s/n); }
            ctx.lineTo(ax.X(s),ax.Y(0)); ctx.closePath(); ctx.fillStyle = H.colors.c5+'44'; ctx.fill();
            ax.plot(function(x){ return x<=s?f(x):NaN; }, H.colors.c2, 2.5, 0, s);
            ctx.fillStyle = H.colors.c5; ctx.font='600 14px system-ui'; ctx.textAlign='center'; ctx.fillText('W = area', ax.X(s/2), ax.Y(f(s/2)/2));
            // trolley sketch on right
            var bx = 540, by = 120; ctx.fillStyle='#26354d'; ctx.fillRect(bx,by,90,45); ctx.strokeStyle=H.colors.fg2; ctx.strokeRect(bx,by,90,45);
            ctx.beginPath(); ctx.arc(bx+20,by+52,7,0,7); ctx.arc(bx+70,by+52,7,0,7); ctx.stroke();
            ctx.strokeStyle=H.colors.line2; ctx.beginPath(); ctx.moveTo(500,by+60); ctx.lineTo(710,by+60); ctx.stroke();
            var L = 30+F/500*60; H.ctxArrow(ctx,bx+90,by+20,bx+90+L*Math.cos(a),by+20-L*Math.sin(a),H.colors.c2,2.5);
            H.ctxArrow(ctx,bx+90,by+20,bx+90+L*Math.cos(a),by+20,H.colors.c5,2);
            ctx.fillStyle=H.colors.c2; ctx.font='12px system-ui'; ctx.textAlign='left'; ctx.fillText('F',bx+96+L*Math.cos(a),by+14-L*Math.sin(a));
            ctx.fillStyle=H.colors.c5; ctx.fillText('F cosθ',bx+96+L*Math.cos(a),by+36);
            ctx.fillStyle=H.colors.fg2; ctx.fillText('W = '+H.fmt(W/1000)+' kJ',510,262); ctx.fillText('P = W/t = '+H.fmt(W/t)+' W',510,284);
            ro.innerHTML = 'Useful component F cosθ = <b class="v5">'+H.fmt(Fx)+' N</b>. Work W = area = <b class="v5">'+H.fmt(W)+' J</b>; power P = W/t = <b class="v3">'+H.fmt(W/t)+' W</b>.';
          }
          draw();
        }},
        formula:'<div class="eq"><span class="e">W = <span class="v2">F</span><span class="v1">s</span></span><span class="e">(force at angle: W = <span class="v2">F</span>cosθ · <span class="v1">s</span>)</span><span class="e">P = <span class="frac"><span>W</span><span><span class="v3">t</span></span></span> = <span class="v2">F</span>v</span></div><ul class="vars"><li><b>W</b> work (J = N·m)</li><li><b class="v2">F</b> force in the direction of motion (N)</li><li><b class="v1">s</b> displacement (m)</li><li><b>P</b> power (W = J/s)</li><li><b class="v3">t</b> time (s)</li></ul>',
        trap:'<b>Trap:</b> only the force component in the direction of motion does work — multiplying the full angled force by distance overstates W. For a variable force, use the <b>area under the F–s graph</b>, not F<sub>max</sub> × s.',
        check:{ q:'A worker pushes a loaded platform trolley 40 m along a level railway platform, applying a force of 250 N directed at 30° below the horizontal. The task takes 50 s. Calculate (a) the work done on the trolley and (b) the average power developed. (4 marks)', marks:4,
          steps:['Horizontal component: F cos30° = 250 × 0.866 = 216.5 N (vertical component does no work).',
                 'W = F s = 216.5 × 40 = 8660 J = <b>8.66 kJ</b>.',
                 'P = W/t = 8660 ÷ 50.',
                 'P = <b>173 W</b>.'],
          criteria:[['Resolves force into horizontal component',1],['Calculates work 8.66 kJ',1],['Uses P = W/t',1],['Calculates power ≈ 173 W with units',1]] }
      },
      { id:'e2a-t2-6', title:'Kinetic & potential energy: braking',
        syllabus:'potential energy; kinetic energy (energy conversions in braking and regenerative braking)',
        intuition:'<p>A moving vehicle stores kinetic energy ½mv² — double the speed, four times the energy. To stop, brakes must do work F×s equal to that energy, turning it into heat; regenerative braking instead drives the motor as a generator and recovers part of it into the battery.</p>',
        visual:{ init:function(root, H){
          var svg = H.svg(root, 720, 340); bg(svg,720,340); var g = H.svgEl(svg,'g');
          var c = H.controls(root), ro = H.readout(root), tt = 0;
          var sm = H.slider(c,{label:'<span class="v2">m</span>',min:200,max:2500,step:50,value:1200,unit:'kg',onInput:function(){tt=0;}});
          var sv = H.slider(c,{label:'<span class="v1">v</span>',min:20,max:120,step:1,value:72,unit:'km/h',onInput:function(){tt=0;}});
          var su = H.slider(c,{label:'Road <span class="v6">μ</span>',min:0.2,max:0.9,step:0.05,value:0.7,onInput:function(){tt=0;}});
          var rg = H.toggle(c,{label:'Regenerative braking',options:[{value:0,label:'Off'},{value:0.35,label:'On (35%)'}],value:0,onChange:function(){tt=0;}});
          H.button(c,'Brake again',function(){tt=0;});
          H.loop(root,function(t,dt){
            H.clear(g); var m = sm.value, v = sv.value/3.6, mu = su.value, r = rg.value;
            var KE = 0.5*m*v*v, F = mu*m*G, d = KE/F, T = v/(mu*G), sc = 560/Math.max(d,1)*Math.min(1,d/90);
            sc = Math.min(560/ Math.max(d,1), 10);
            tt += dt; var tc = Math.min(tt, T), vv = v - mu*G*tc, x = v*tc - 0.5*mu*G*tc*tc, frac = 1 - (vv*vv)/(v*v);
            if (tt > T+1.5) tt = 0;
            H.svgEl(g,'line',{x1:20,y1:150,x2:700,y2:150,stroke:H.colors.line2,'stroke-width':2});
            var cx = 60 + x*sc;
            H.svgEl(g,'line',{x1:60,y1:160,x2:60+d*sc,y2:160,stroke:H.colors.c6,'stroke-width':1});
            H.dimension(g,60,170,60+d*sc,170,'braking distance '+H.fmt(d)+' m');
            H.svgEl(g,'path',{d:'M'+(cx-50)+',140 L'+(cx-46)+',118 L'+(cx-20)+',116 L'+(cx-6)+',100 L'+(cx+22)+',100 L'+(cx+38)+',118 L'+(cx+50)+',122 L'+(cx+50)+',140 Z',fill:'#26354d',stroke:H.colors.fg2,'stroke-width':1.5});
            [cx-30,cx+30].forEach(function(wx){ H.svgEl(g,'circle',{cx:wx,cy:142,r:8,fill:frac>0&&frac<1?H.colors.c2:'#0f141d',stroke:H.colors.fg2,'stroke-width':2,opacity:frac>0&&frac<1?0.5+0.5*(1-r):1}); });
            if (frac < 1) H.arrow(g,cx+50,110,cx+50+vv/v*60+4,110,H.colors.c1,2.4,{label:H.fmt(vv*3.6)+' km/h',dx:4,dy:4});
            // energy bars
            var y0 = 220; txt(g,20,y0-10,'Energy (kJ)',H.colors.fg,13,'start',600);
            var max = Math.max(KE,1);
            hbar(g,H,190,y0,420,max,KE*(1-frac),H.colors.c1,'Kinetic energy',H.fmt(KE*(1-frac)/1000)+' kJ');
            hbar(g,H,190,y0+30,420,max,KE*frac*(1-r),H.colors.c2,'Heat in brakes',H.fmt(KE*frac*(1-r)/1000)+' kJ');
            hbar(g,H,190,y0+60,420,max,KE*frac*r,H.colors.c3,'Recovered to battery',H.fmt(KE*frac*r/1000)+' kJ');
            ro.innerHTML = 'KE = ½mv² = <b class="v1">'+H.fmt(KE/1000)+' kJ</b>; max friction braking force μmg = <b class="v6">'+H.fmt(F/1000)+' kN</b>; stopping distance d = KE/F = <b>'+H.fmt(d)+' m</b>'+(r?'; recovered '+H.fmt(KE*r/1000)+' kJ':'')+'.';
          });
        }},
        formula:'<div class="eq"><span class="e">KE = ½<span class="v2">m</span><span class="v1">v</span><sup>2</sup></span><span class="e">PE = <span class="v2">m</span>gh</span><span class="e">braking: <span class="v6">F</span>s = ½<span class="v2">m</span><span class="v1">v</span><sup>2</sup></span></div><ul class="vars"><li><b class="v2">m</b> mass (kg)</li><li><b class="v1">v</b> speed (m/s — convert km/h ÷ 3.6)</li><li><b>g</b> 9.8 m/s²; <b>h</b> height (m)</li><li><b class="v6">F</b> braking (friction) force (N); s stopping distance (m)</li><li><b class="v3">recovered</b> = η<sub>regen</sub> × KE</li></ul>',
        trap:'<b>Trap:</b> forgetting to convert km/h to m/s (÷ 3.6) and forgetting to square v. Doubling speed <b>quadruples</b> KE and braking distance. Energy is never “lost” — friction brakes convert it to heat (thermal energy), which is wasted.',
        check:{ q:'A 1200 kg hybrid car travelling at 72 km/h brakes to rest on a level road. (a) Calculate its kinetic energy. (b) If the average braking force is 6.0 kN, calculate the stopping distance. (c) Regenerative braking recovers 35% of the kinetic energy. Calculate the energy recovered and state what happens to the rest. (4 marks)', marks:4,
          steps:['v = 72 ÷ 3.6 = 20 m/s; KE = ½ × 1200 × 20² = <b>240 kJ</b>.',
                 'Work done by brakes = KE: F s = 240 000 J → s = 240 000 ÷ 6000 = <b>40 m</b>.',
                 'Recovered = 0.35 × 240 kJ = <b>84 kJ</b> stored as chemical energy in the battery.',
                 'Remaining 156 kJ is converted to heat (thermal energy) in the brakes, tyres and road, plus some sound.'],
          criteria:[['Converts speed and calculates KE = 240 kJ',1],['Calculates stopping distance 40 m',1],['Calculates 84 kJ recovered',1],['States remaining energy is dissipated as heat',1]] }
      },
      { id:'e2a-t2-7', title:'Energy versus power',
        syllabus:'differentiate between the concepts of energy and power and apply appropriate basic calculations',
        intuition:'<p>Energy is <b>how much</b> work is done; power is <b>how fast</b> it is done. Two buses climbing the same hill gain the same potential energy, but the one that gets there in half the time needs twice the power from its engine.</p>',
        visual:{ init:function(root, H){
          var svg = H.svg(root, 720, 320); bg(svg,720,320); var g = H.svgEl(svg,'g');
          var c = H.controls(root), ro = H.readout(root), tt = 0;
          var sm = H.slider(c,{label:'<span class="v2">m</span> (bus)',min:5000,max:20000,step:500,value:12000,unit:'kg',onInput:function(){tt=0;}});
          var sh = H.slider(c,{label:'<span class="v4">h</span>',min:10,max:100,step:1,value:40,unit:'m',onInput:function(){tt=0;}});
          var sa = H.slider(c,{label:'Bus A time <span class="v3">t</span>',min:20,max:200,step:5,value:80,unit:'s',onInput:function(){tt=0;}});
          var sb = H.slider(c,{label:'Bus B time <span class="v3">t</span>',min:20,max:200,step:5,value:160,unit:'s',onInput:function(){tt=0;}});
          H.loop(root,function(t,dt){
            H.clear(g); var m = sm.value, h = sh.value, ta = sa.value, tb = sb.value, PE = m*G*h;
            tt += dt*20; if (tt > Math.max(ta,tb)+30) tt = 0;
            var hy = 280 - h*2;
            H.svgEl(g,'path',{d:'M20,280 L120,280 L520,'+hy+' L700,'+hy+' L700,300 L20,300 Z',fill:'#162033',stroke:H.colors.line2});
            H.dimension(g,690,280,690,hy,'h = '+h+' m');
            [[ta,H.colors.c1,'A',-14],[tb,H.colors.c6,'B',0]].forEach(function(b){
              var f = Math.min(1, tt/b[0]), x = 120+400*f, y = 280-(280-hy)*f, ang = Math.atan2(280-hy,400)/D2R;
              var bg2 = H.svgEl(g,'g',{transform:'translate('+x+','+(y+b[3])+') rotate('+(-ang)+')'});
              rect(bg2,-28,-22,56,20,b[1]+'aa',b[1],3); txt(bg2,0,-7,b[2],'#0f141d',12,'middle',700);
            });
            var Pa = PE/ta, Pb = PE/tb, pmax = PE/20;
            txt(g,20,24,'Same ΔPE = mgh = '+H.fmt(PE/1e6)+' MJ for both buses',H.colors.c4,14,'start',600);
            hbar(g,H,90,40,300,pmax,Pa,H.colors.c1,'Power A',H.fmt(Pa/1000)+' kW');
            hbar(g,H,90,66,300,pmax,Pb,H.colors.c6,'Power B',H.fmt(Pb/1000)+' kW');
            ro.innerHTML = 'Energy gained ΔPE = <b class="v4">'+H.fmt(PE/1e6)+' MJ</b> (same for both). Power A = '+H.fmt(Pa/1000)+' kW, Power B = '+H.fmt(Pb/1000)+' kW → faster climb needs <b>'+H.fmt(Pa/Pb)+'×</b> the power of B.';
          });
        }},
        formula:'<div class="eq"><span class="e">E<sub>p</sub> = <span class="v2">m</span>g<span class="v4">h</span></span><span class="e">P = <span class="frac"><span>W</span><span><span class="v3">t</span></span></span> = <span class="frac"><span>ΔE</span><span><span class="v3">t</span></span></span></span><span class="e">η = <span class="frac"><span>P<sub>out</sub></span><span>P<sub>in</sub></span></span></span></div><ul class="vars"><li><b>Energy</b> capacity to do work — joules (J), also kWh (1 kWh = 3.6 MJ)</li><li><b>Power</b> rate of energy transfer — watts (W = J/s)</li><li><b class="v4">h</b> vertical height gained (m), not distance along road</li><li><b class="v3">t</b> time (s)</li></ul>',
        trap:'<b>Trap:</b> using the road length instead of the <b>vertical</b> height in mgh, and confusing kW (power) with kWh (energy). A battery rated in kWh stores energy; a motor rated in kW delivers power.',
        check:{ q:'A 12 000 kg bus climbs a hill, gaining 40 m in vertical height in 80 s. (a) Calculate the gain in potential energy. (b) Calculate the minimum average power required. (c) If the drivetrain is 80% efficient, calculate the engine output power needed and explain the difference between your answers to (a) and (b). (4 marks)', marks:4,
          steps:['ΔPE = mgh = 12 000 × 9.8 × 40 = 4 704 000 J = <b>4.70 MJ</b>.',
                 'P = E/t = 4.704 × 10⁶ ÷ 80 = <b>58.8 kW</b>.',
                 'Engine output = 58.8 ÷ 0.80 = <b>73.5 kW</b>.',
                 '(a) is energy — the total work done (J); (b) is power — the rate that energy is transferred (W). Climbing in less time needs the same energy but more power.'],
          criteria:[['Calculates ΔPE = 4.70 MJ',1],['Calculates power 58.8 kW',1],['Calculates engine power 73.5 kW using efficiency',1],['Clearly differentiates energy and power',1]] }
      }
      ]
    }
    ]
  });
})();
;
(function(){
  var H0 = function(){ return HSC.H; };
  var CC = null; function C(){ if (!CC){ CC = {}; Object.keys(HSC.H.colors).forEach(function(k){ CC[k] = HSC.H.colors[k]; }); } return CC; }
  function col(k){ return C()[k]; }
  function rng(seed){ var s = (seed||1) % 2147483647; if (s<=0) s += 2147483646; return function(){ s = s*16807 % 2147483647; return (s-1)/2147483646; }; }
  function cl(v,a,b){ return Math.max(a, Math.min(b, v)); }
  function phaseCol(b,x,y,sp){
    switch(b.k){
      case 'F': return '#cfd5de';
      case 'P': return Math.sin((x*Math.cos(b.a)+y*Math.sin(b.a))*2*Math.PI/sp) > 0 ? '#2a2f3a' : '#a9b2bf';
      case 'G': return '#8fb3d6';
      case 'L': return '#e0803f';
      case 'M': return '#6b7280';
      case 'T': return '#868d9a';
      case 'C': return '#f3f5f8';
      case 'B': return '#d39b62';
      case 'Z': return '#e6c07a';
      default: return '#cfd5de';
    }
  }
  /* microstructure "etched" circle. o: {n, seed, stretch, cls(i,R), k, spacing, cem, needles, dots, pores} */
  function micro(ctx, cx, cy, r, o){
    o = o||{}; var R = rng(o.seed||11), N = o.n||28, st = o.stretch||1, sd = [], i;
    for (i=0;i<N;i++) sd.push({x:cx+(R()*2-1)*r*1.1, y:cy+(R()*2-1)*r*1.1, a:R()*Math.PI, k:o.cls?o.cls(i,R):(o.k||'F')});
    ctx.save(); ctx.beginPath(); ctx.arc(cx,cy,r,0,2*Math.PI); ctx.clip();
    var step = 2, sp = o.spacing||5, bthr = o.cem?3.4:1.5;
    for (var y=cy-r; y<cy+r; y+=step) for (var x=cx-r; x<cx+r; x+=step){
      var d1=1e9, d2=1e9, b=null, b2=null;
      for (i=0;i<N;i++){ var dx=(x-sd[i].x)/st, dy=(y-sd[i].y)*st, d=dx*dx+dy*dy; if (d<d1){ d2=d1; b2=b; d1=d; b=sd[i]; } else if (d<d2){ d2=d; b2=sd[i]; } }
      var sep = b2 ? Math.sqrt(Math.pow((b.x-b2.x)/st,2)+Math.pow((b.y-b2.y)*st,2)) : 1e9, edge = b2 ? (d2-d1)/(2*sep) : 1e9;
      ctx.fillStyle = (edge < bthr*0.75*Math.pow(st,0.6)) ? (o.cem ? '#f4f7fb' : '#151820') : phaseCol(b,x,y,sp);
      ctx.fillRect(x,y,step,step);
    }
    var R2 = rng((o.seed||11)+5);
    if (o.needles){ ctx.lineCap='round'; for (i=0;i<o.needles;i++){ var a = [0.3,1.35,2.4][i%3] + (R2()-0.5)*0.3, L = 8+R2()*26, px = cx+(R2()*2-1)*r, py = cy+(R2()*2-1)*r; ctx.strokeStyle = i%2?'#2b2f38':'#a1a8b4'; ctx.lineWidth = 2.2; ctx.beginPath(); ctx.moveTo(px-Math.cos(a)*L/2, py-Math.sin(a)*L/2); ctx.lineTo(px+Math.cos(a)*L/2, py+Math.sin(a)*L/2); ctx.stroke(); } }
    if (o.dots){ ctx.fillStyle = '#2a2f3a'; for (i=0;i<o.dots;i++){ ctx.beginPath(); ctx.arc(cx+(R2()*2-1)*r, cy+(R2()*2-1)*r, 1.2+R2()*1.2, 0, 2*Math.PI); ctx.fill(); } }
    if (o.pores){ ctx.fillStyle = '#05070a'; for (i=0;i<o.pores;i++){ ctx.beginPath(); ctx.ellipse(cx+(R2()*2-1)*r, cy+(R2()*2-1)*r, 2+R2()*4, 1.5+R2()*3, R2()*3, 0, 2*Math.PI); ctx.fill(); } }
    ctx.restore();
    ctx.strokeStyle = col('line2'); ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(cx,cy,r,0,2*Math.PI); ctx.stroke();
  }
  /* horizontal property bars on canvas: items [[label, 0..1, color]] */
  function cbars(ctx, x, y, w, items, title){
    ctx.save(); ctx.font = '12px system-ui,sans-serif';
    if (title){ ctx.fillStyle = col('fg2'); ctx.textAlign='left'; ctx.fillText(title, x, y-8); }
    items.forEach(function(it,i){ var yy = y + i*22; ctx.fillStyle = col('muted'); ctx.textAlign='left'; ctx.fillText(it[0], x, yy+11);
      ctx.fillStyle = '#1b2433'; ctx.fillRect(x+80, yy+1, w-80, 13); ctx.fillStyle = it[2]; ctx.fillRect(x+80, yy+1, (w-80)*cl(it[1],0,1), 13); });
    ctx.restore();
  }
  function ctext(ctx, s, x, y, c, sz, al, bold){ ctx.save(); ctx.fillStyle = c||col('fg'); ctx.font = (bold?'600 ':'')+(sz||12)+'px system-ui,sans-serif'; ctx.textAlign = al||'left'; ctx.fillText(s, x, y); ctx.restore(); }
  function stext(g, x, y, s, o){ o=o||{}; return HSC.H.svgEl(g,'text',{x:x,y:y,fill:o.c||col('fg2'),'font-size':o.s||12,'text-anchor':o.a||'start','font-weight':o.w||null}, s); }

  /* Fe–Fe3C (steel portion) */
  function a3(c){ return 910 - 187*c/0.8; }
  function acm(c){ return 723 + 424*(c-0.8)/1.2; }
  function pearliteFrac(c){ return c<=0.8 ? cl((c-0.02)/0.78,0,1) : cl(1-(c-0.8)/5.87,0,1); }
  function feC(c,T){
    var liq = 1538 - 391*c/4.3, sol = 1538 - 391*c/2.0;
    if (T>=liq) return {k:'L', name:'Liquid (L)'};
    if (T>=sol) return {k:'LG', name:'Liquid + austenite (L + γ)', f:(liq-T)/Math.max(1,liq-sol)};
    if (T>723){
      if (c<0.8 && T<a3(c)){ var cA=(910-T)*0.8/187; return {k:'AG', name:'Ferrite + austenite (α + γ)', f:cl((c-0.02)/Math.max(0.005,cA-0.02),0,1)}; }
      if (c>0.8 && T<acm(c)) return {k:'GC', name:'Austenite + cementite (γ + Fe₃C)'};
      return {k:'G', name:'Austenite (γ, FCC) – single phase'};
    }
    if (c<0.02) return {k:'F', name:'Ferrite (α, BCC)'};
    if (Math.abs(c-0.8)<0.03) return {k:'P', name:'Pearlite (eutectoid, 100%)', f:1};
    if (c<0.8) return {k:'FP', name:'Ferrite + pearlite (hypoeutectoid)', f:pearliteFrac(c)};
    return {k:'PC', name:'Pearlite + cementite network (hypereutectoid)', f:pearliteFrac(c)};
  }
  function drawPhaseMicro(ctx,cx,cy,r,ph){
    var f = ph.f==null?1:ph.f;
    if (ph.k==='L') micro(ctx,cx,cy,r,{n:1,k:'L'});
    else if (ph.k==='LG') micro(ctx,cx,cy,r,{n:22,cls:function(i,R){ return R()<1-f*0.9?'L':'G'; }});
    else if (ph.k==='G') micro(ctx,cx,cy,r,{n:26,k:'G'});
    else if (ph.k==='AG') micro(ctx,cx,cy,r,{n:34,cls:function(i,R){ return R()<f?'G':'F'; }});
    else if (ph.k==='GC') micro(ctx,cx,cy,r,{n:26,k:'G',cem:true});
    else if (ph.k==='F') micro(ctx,cx,cy,r,{n:22,k:'F'});
    else if (ph.k==='P') micro(ctx,cx,cy,r,{n:22,k:'P'});
    else if (ph.k==='FP') micro(ctx,cx,cy,r,{n:34,cls:function(i,R){ return R()<f?'P':'F'; }});
    else micro(ctx,cx,cy,r,{n:22,k:'P',cem:true});
  }

  var T = [];
  /* ============ TOPIC 1: testing & heat treatment of ferrous metals ============ */
  T.push({ id:'e2b-t1', title:'Testing & heat treatment of ferrous metals',
    iq:'Engineering materials: how do testing and heat treatment of steels change and verify the properties needed for transport parts?',
    points:[
    { id:'e2b-t1-1', title:'Hardness testing (Brinell, Vickers, Rockwell)',
      syllabus:'testing of materials – hardness; investigate the application of testing of materials',
      intuition:'<p>Hardness is resistance to <b>surface indentation</b>. Push a hard ball or diamond into the metal with a known load: a soft metal lets it sink in and leaves a <i>big</i> dent; a hard metal leaves a small one. Measure the dent, convert to a number.</p>',
      visual:{ init:function(root,H){
        var s = H.svg(root,720,330), g = H.svgEl(s,'g'); var c = H.controls(root);
        var mats = {al:{n:'Al alloy 6061-T6',hb:95}, ms:{n:'Mild steel (annealed)',hb:130}, mc:{n:'0.45% C steel (normalised)',hb:200}, hs:{n:'Hardened & tempered steel',hb:400}};
        var tg = H.toggle(c,{label:'Material',options:[{value:'al',label:'Al alloy'},{value:'ms',label:'Mild steel'},{value:'mc',label:'Medium C'},{value:'hs',label:'Q&amp;T steel'}],value:'ms',onChange:draw});
        var sf = H.slider(c,{label:'Load <span class="v1">F</span>',min:500,max:3000,step:250,value:3000,unit:'kgf',color:C().c1,onInput:draw});
        var ro = H.readout(root);
        function draw(){
          H.clear(g); var m = mats[tg.value], F = sf.value, D = 10, hb = m.hb;
          var k = 2*F/(Math.PI*D*hb); var d = Math.sqrt(Math.max(0, D*D-(D-k)*(D-k))); var depth = k;
          var sc = 13, cx = 220, top = 215;
          H.svgEl(g,'rect',{x:40,y:top,width:360,height:100,fill:'#2a3344',stroke:C().line2});
          stext(g,50,top+90,m.n,{c:C().fg2});
          var Rb = D/2*sc, cy = top - Rb + depth*sc;
          H.svgEl(g,'path',{d:'M'+(cx-d/2*sc)+','+top+' A'+Rb+','+Rb+' 0 0 0 '+(cx+d/2*sc)+','+top+' Z',fill:'#0f141d'});
          H.svgEl(g,'circle',{cx:cx,cy:cy,r:Rb,fill:'#9aa3b0',stroke:'#dfe3ea','stroke-width':1.5,opacity:0.92});
          stext(g,cx,cy+4,'Ø'+D+' mm ball',{a:'middle',c:'#0f141d',w:600});
          H.arrow(g,cx,cy-Rb-60,cx,cy-Rb-4,C().c1,3,{label:'F = '+F+' kgf'});
          H.svgEl(g,'line',{x1:cx-d/2*sc,y1:top+3,x2:cx+d/2*sc,y2:top+3,stroke:C().c2,'stroke-width':3});
          stext(g,cx,top+42,'d = '+d.toFixed(2)+' mm',{a:'middle',c:C().c2,w:600});
          // plan view of indent
          stext(g,470,40,'Plan view of indent (enlarged)',{c:C().muted});
          H.svgEl(g,'rect',{x:470,y:50,width:220,height:220,fill:'#2a3344',stroke:C().line2});
          H.svgEl(g,'circle',{cx:580,cy:160,r:d/2*20,fill:'#141b27',stroke:C().c2,'stroke-width':2});
          H.svgEl(g,'line',{x1:580-d/2*20,y1:160,x2:580+d/2*20,y2:160,stroke:C().c2,'stroke-dasharray':'4 3'});
          ro.innerHTML = 'Brinell: HB = 2<span class="v1">F</span>/(πD(D − √(D² − <span class="v2">d</span>²))) = <b>'+hb+' HB</b> &nbsp;|&nbsp; <span class="v2">d</span> = '+d.toFixed(2)+' mm &nbsp;|&nbsp; ≈ UTS ≈ 3.45×HB = '+Math.round(3.45*hb)+' MPa (steels, rule of thumb)';
        }
        draw();
      }},
      formula:'<div class="eq"><span class="e">HB = <span class="frac"><span>2<span class="v1">F</span></span><span>π<span class="v3">D</span>(<span class="v3">D</span> − <span class="sqrt"><span><span class="v3">D</span>² − <span class="v2">d</span>²</span></span>)</span></span></span><span class="e">HV = <span class="frac"><span>1.854<span class="v1">F</span></span><span><span class="v2">d</span>²</span></span></span></div><ul class="vars"><li><b class="v1">F</b> test load (kgf)</li><li><b class="v3">D</b> ball diameter (mm)</li><li><b class="v2">d</b> indent diameter / mean diagonal (mm)</li><li><b>Rockwell</b> depth-based, read directly (HRC diamond cone for hard steels, HRB ball for soft)</li></ul>',
      trap:'<b>Trap:</b> Hardness ≠ toughness. A hardened gear tooth surface is very hard yet can be brittle; impact tests measure toughness. Also: Brinell is unsuitable for very hard steels (ball deforms) and thin sheet – use Vickers/Rockwell C.',
      check:{ q:'A Brinell test on a steel axle uses a 10 mm ball and a 3000 kgf load, leaving an indent of diameter 4.0 mm.<br>(a) Calculate the Brinell hardness number. (b) Estimate the UTS (UTS ≈ 3.45 × HB MPa). (c) State why a Vickers test would be preferred for a case-hardened surface layer.', marks:4,
        steps:['HB = 2F / [πD(D − √(D² − d²))] = 2×3000 / [π×10×(10 − √(100 − 16))]','√84 = 9.165 → D − √(…) = 0.835 mm → π×10×0.835 = 26.23 mm²','HB = 6000 / 26.23 = <b>229 HB</b>','UTS ≈ 3.45 × 229 ≈ <b>790 MPa</b>','Vickers uses a small diamond pyramid and light load, so the indent stays within the thin hard case (ball would deform/penetrate into soft core).'],
        criteria:[['Correct substitution into the Brinell formula',1],['Correct HB ≈ 229',1],['UTS estimate with unit (≈ 790 MPa)',1],['Valid reason for Vickers (diamond indenter, small/shallow indent, hard thin case)',1]] } },

    { id:'e2b-t1-2', title:'Impact testing (Charpy / Izod) & ductile–brittle transition',
      syllabus:'testing of materials – impact; investigate the application of testing of materials',
      intuition:'<p>A heavy pendulum swings down and smashes a notched bar. Whatever energy the bar absorbs breaking is energy the pendulum no longer has, so it swings up <i>less high</i>. Tough metals soak up lots of energy; brittle ones barely slow it down. BCC steels become brittle when cold.</p>',
      visual:{ init:function(root,H){
        var s = H.svg(root,720,340), g = H.svgEl(s,'g'), c = H.controls(root);
        var tg = H.toggle(c,{label:'Specimen',options:[{value:'st',label:'Mild steel (BCC)'},{value:'al',label:'Al alloy (FCC)'}],value:'st',onChange:upd});
        var sT = H.slider(c,{label:'Test temperature <span class="v4">T</span>',min:-60,max:60,step:5,value:20,unit:'°C',color:C().c4,onInput:upd});
        var ro = H.readout(root);
        var m=20, L=1.0, h0=1.5, E=0, h1=0, th0=Math.acos(1-h0/L), th1=0;
        function energy(){ return tg.value==='st' ? 12 + 170/(1+Math.exp(-(sT.value+5)/7)) : 45; }
        function upd(){ E = energy(); h1 = h0 - E/(m*9.8); th1 = Math.acos(cl(1-h1/L,-1,1));
          ro.innerHTML = 'Energy absorbed <span class="v2">E</span> = mg(<span class="v1">h₀</span> − <span class="v3">h₁</span>) = 20×9.8×('+h0.toFixed(2)+' − '+h1.toFixed(2)+') = <b>'+E.toFixed(0)+' J</b> → '+(E>100?'ductile, fibrous fracture with shear lips':'brittle, bright crystalline fracture'); }
        upd();
        var px=210, py=90, sc=110;
        H.loop(root,function(t){
          H.clear(g); var cyc = 4, ph = (t % cyc)/cyc, ang;
          if (ph<0.4) ang = -th0 + (th0)*(1-Math.cos(Math.PI*ph/0.4))/2*1; else if (ph<0.8) ang = th1*Math.sin(Math.PI/2*(ph-0.4)/0.4); else ang = th1;
          // ang measured from vertical, negative = start side
          H.svgEl(g,'path',{d:'M'+(px-sc*Math.sin(th0))+','+(py+sc*Math.cos(th0))+' A'+sc+','+sc+' 0 0 0 '+(px+sc*Math.sin(th0))+','+(py+sc*Math.cos(th0)),fill:'none',stroke:C().line2,'stroke-dasharray':'3 4'});
          var bx = px+sc*Math.sin(ang), by = py+sc*Math.cos(ang);
          H.svgEl(g,'line',{x1:px,y1:py,x2:bx,y2:by,stroke:C().fg2,'stroke-width':3});
          H.svgEl(g,'circle',{cx:bx,cy:by,r:16,fill:'#9aa3b0',stroke:'#dfe3ea'});
          H.svgEl(g,'circle',{cx:px,cy:py,r:5,fill:C().fg2});
          var hy0 = py+sc - h0*sc/L*1, hy1 = py+sc - h1*sc/L;
          H.svgEl(g,'line',{x1:40,y1:py+sc,x2:380,y2:py+sc,stroke:C().muted,'stroke-dasharray':'2 3'});
          H.svgEl(g,'line',{x1:40,y1:hy0,x2:150,y2:hy0,stroke:C().c1,'stroke-dasharray':'5 3'}); stext(g,42,hy0-5,'h₀ = '+h0+' m',{c:C().c1});
          H.svgEl(g,'line',{x1:270,y1:hy1,x2:380,y2:hy1,stroke:C().c3,'stroke-dasharray':'5 3'}); stext(g,300,hy1-5,'h₁ = '+h1.toFixed(2)+' m',{c:C().c3});
          // specimen
          var broken = ph>=0.4;
          H.svgEl(g,'rect',{x:px-6,y:py+sc+6,width:12,height:24,fill:'#b8c0cc'});
          if (!broken) H.svgEl(g,'rect',{x:px-40,y:py+sc-6,width:80,height:12,fill:'#cfd5de'});
          else { H.svgEl(g,'rect',{x:px-60,y:py+sc-2,width:34,height:12,fill:'#cfd5de',transform:'rotate(-20 '+(px-40)+' '+(py+sc)+')'}); H.svgEl(g,'rect',{x:px+26,y:py+sc-2,width:34,height:12,fill:'#cfd5de',transform:'rotate(20 '+(px+40)+' '+(py+sc)+')'}); }
          stext(g,px,py+sc+50,'notched specimen (V-notch faces away from striker)',{a:'middle',c:C().muted,s:11});
          // DBTT curve
          var gx=440, gy=40, gw=250, gh=220;
          H.svgEl(g,'rect',{x:gx,y:gy,width:gw,height:gh,fill:'none',stroke:C().line2});
          stext(g,gx+gw/2,gy+gh+28,'Temperature (°C)  −60 … +60',{a:'middle',c:C().muted});
          stext(g,gx-6,gy+10,'200 J',{a:'end',c:C().muted,s:11}); stext(g,gx-6,gy+gh,'0',{a:'end',c:C().muted,s:11});
          var dS='',dA='';
          for (var T2=-60;T2<=60;T2+=2){ var xx = gx+(T2+60)/120*gw; dS += (T2===-60?'M':'L')+xx+','+(gy+gh-(12+170/(1+Math.exp(-(T2+5)/7)))/200*gh); dA += (T2===-60?'M':'L')+xx+','+(gy+gh-45/200*gh); }
          H.svgEl(g,'path',{d:dS,fill:'none',stroke:C().c2,'stroke-width':2.4}); H.svgEl(g,'path',{d:dA,fill:'none',stroke:C().c6,'stroke-width':2,'stroke-dasharray':'6 3'});
          stext(g,gx+gw-4,gy+30,'mild steel',{a:'end',c:C().c2}); stext(g,gx+gw-4,gy+gh-45/200*gh-6,'Al alloy (no transition)',{a:'end',c:C().c6,s:11});
          var cx2 = gx+(sT.value+60)/120*gw, cy2 = gy+gh-E/200*gh; H.svgEl(g,'circle',{cx:cx2,cy:cy2,r:6,fill:C().c4});
          stext(g,gx+6,gy+gh-8,'brittle (lower shelf)',{c:C().muted,s:11});
        });
      }},
      formula:'<div class="eq"><span class="e"><span class="v2">E</span><sub>absorbed</sub> = <i>mg</i>(<span class="v1">h₀</span> − <span class="v3">h₁</span>)</span></div><ul class="vars"><li><b class="v2">E</b> impact energy absorbed (J) = toughness</li><li><b class="v1">h₀</b> release height of pendulum (m)</li><li><b class="v3">h₁</b> rise height after fracture (m)</li><li><b class="v4">T</b> test temperature: BCC steels show a ductile–brittle transition</li></ul>',
      trap:'<b>Trap:</b> Impact energy measures <i>toughness</i>, not strength. Charpy = specimen horizontal, simply supported, notch facing away from the striker; Izod = vertical cantilever, notch facing the striker. Don’t mix them.',
      check:{ q:'A Charpy pendulum of mass 20 kg is released from 1.40 m. Testing a ship-hull steel, it rises to 0.55 m at 20 °C but to 1.32 m at −40 °C.<br>(a) Calculate the energy absorbed at each temperature. (b) Explain the result and its significance for a vessel operating in Antarctic waters.', marks:4,
        steps:['E = mg(h₀ − h₁)','20 °C: E = 20 × 9.8 × (1.40 − 0.55) = <b>167 J</b>','−40 °C: E = 20 × 9.8 × (1.40 − 1.32) = <b>15.7 J</b>','The BCC steel has passed below its ductile–brittle transition temperature: fracture changes from fibrous/ductile to crystalline/brittle with little energy absorbed.','Hull steels for cold service must have a transition temperature below the service temperature (e.g. fine-grained, low-C, Ni-alloyed steel), otherwise brittle fracture (as in Liberty ships) may occur.'],
        criteria:[['Correct energy at 20 °C with unit',1],['Correct energy at −40 °C with unit',1],['Identifies ductile–brittle transition in BCC steel',1],['Relates to material selection for cold service',1]] } },

    { id:'e2b-t1-3', title:'Iron–carbon equilibrium diagram & microstructure',
      syllabus:'heat treatment of ferrous metals – changes in macrostructure and microstructure (Fe–Fe₃C equilibrium diagram)',
      intuition:'<p>Steel is iron with a little carbon. Hot, the iron atoms sit in an FCC arrangement (<b>austenite</b>) that dissolves carbon easily; cooled slowly below 723 °C they switch to BCC <b>ferrite</b>, which can’t hold the carbon, so it is pushed out as layered <b>pearlite</b> (ferrite + cementite Fe₃C). The diagram is a map of which phases are stable at each carbon % and temperature.</p>',
      visual:{ init:function(root,H){
        var cv = H.canvas(root,720,380), ctx = cv.ctx, c = H.controls(root);
        var sc = H.slider(c,{label:'Carbon <span class="v1">C</span>',min:0,max:2,step:0.01,value:0.4,unit:'wt %',color:C().c1,onInput:draw});
        var sT = H.slider(c,{label:'Temperature <span class="v2">T</span>',min:500,max:1600,step:5,value:850,unit:'°C',color:C().c2,onInput:draw});
        var ro = H.readout(root);
        function draw(){
          cv.clear(); var ax = H.axes(cv,{x0:0,x1:2,y0:500,y1:1600,pad:{l:52,r:290,t:14,b:38},xlabel:'Carbon content (wt %)',ylabel:'Temperature (°C)',xticks:4,yticks:11});
          var X=ax.X, Y=ax.Y;
          function ln(pts,cc,w,dash){ ctx.save(); ctx.strokeStyle=cc; ctx.lineWidth=w||2; if(dash) ctx.setLineDash(dash); ctx.beginPath(); pts.forEach(function(p,i){ if(i) ctx.lineTo(X(p[0]),Y(p[1])); else ctx.moveTo(X(p[0]),Y(p[1])); }); ctx.stroke(); ctx.restore(); }
          ln([[0,1538],[2,1538-391*2/4.3]],C().fg,2); ln([[0,1538],[2,1147]],C().fg,2);
          ln([[0,910],[0.8,723]],C().c3,2.2); ln([[0.8,723],[2,1147]],C().c6,2.2); ln([[0.02,723],[2,723]],C().c5,2.2); ln([[0,910],[0.02,723]],C().fg2,1.4);
          ctext(ctx,'A₃',X(0.35),Y(a3(0.35))-6,C().c3,12,'left',1); ctext(ctx,'A_cm',X(1.45),Y(acm(1.45))+2,C().c6,12,'left',1); ctext(ctx,'A₁ 723 °C',X(1.55),Y(723)-6,C().c5,12,'left',1);
          ctext(ctx,'L',X(0.6),Y(1560),C().fg2,13,'center',1); ctext(ctx,'L + γ',X(1.3),Y(1420),C().fg2,12,'center');
          ctext(ctx,'γ austenite',X(0.9),Y(1050),C().fg2,13,'center',1); ctext(ctx,'α + γ',X(0.3),Y(770),C().fg2,11,'center'); ctext(ctx,'γ + Fe₃C',X(1.55),Y(880),C().fg2,12,'center');
          ctext(ctx,'α + pearlite',X(0.38),Y(620),C().fg2,12,'center'); ctext(ctx,'pearlite + Fe₃C',X(1.45),Y(620),C().fg2,12,'center');
          ctx.save(); ctx.setLineDash([3,3]); ctx.strokeStyle=C().muted; ctx.beginPath(); ctx.moveTo(X(0.8),Y(723)); ctx.lineTo(X(0.8),Y(500)); ctx.stroke(); ctx.restore(); ctext(ctx,'0.8 % eutectoid',X(0.8)+4,Y(520),C().muted,11);
          var cc = sc.value, TT = sT.value, ph = feC(cc,TT);
          ctx.save(); ctx.strokeStyle=C().c1; ctx.setLineDash([4,3]); ctx.beginPath(); ctx.moveTo(X(cc),Y(500)); ctx.lineTo(X(cc),Y(1600)); ctx.stroke(); ctx.strokeStyle=C().c2; ctx.beginPath(); ctx.moveTo(X(0),Y(TT)); ctx.lineTo(X(2),Y(TT)); ctx.stroke(); ctx.restore();
          ctx.fillStyle='#fff'; ctx.beginPath(); ctx.arc(X(cc),Y(TT),6,0,7); ctx.fill();
          drawPhaseMicro(ctx,585,165,118,ph);
          ctext(ctx,ph.name,585,312,C().fg,13,'center',1);
          ctext(ctx,'(slow / equilibrium cooling, schematic ×500)',585,330,C().muted,11,'center');
          var extra = '';
          if (ph.k==='FP') extra = ' | lever rule: pearlite = ('+cc.toFixed(2)+' − 0.02)/(0.8 − 0.02) = <b>'+(ph.f*100).toFixed(0)+' %</b>, ferrite '+(100-ph.f*100).toFixed(0)+' %';
          if (ph.k==='PC') extra = ' | proeutectoid Fe₃C = ('+cc.toFixed(2)+' − 0.8)/(6.67 − 0.8) = <b>'+((1-ph.f)*100).toFixed(1)+' %</b> (brittle grain-boundary network)';
          if (ph.k==='AG') extra = ' | austenite ≈ '+(ph.f*100).toFixed(0)+' %';
          ro.innerHTML = '<span class="v1">C</span> = '+cc.toFixed(2)+' % at <span class="v2">T</span> = '+TT+' °C → <b>'+ph.name+'</b>'+extra+(cc<0.8?' | A₃ = '+a3(cc).toFixed(0)+' °C':(cc>0.8?' | A_cm = '+acm(cc).toFixed(0)+' °C':''));
        }
        draw();
      }},
      formula:'<div class="eq"><span class="e">γ (FCC) <span class="v2">→ 723 °C</span> → α (BCC) + Fe₃C &nbsp;(eutectoid, 0.8 % C)</span><span class="e">% pearlite = <span class="frac"><span><span class="v1">C</span> − 0.02</span><span>0.8 − 0.02</span></span> × 100</span></div><ul class="vars"><li><b class="v1">C</b> carbon content (wt %): &lt;0.8 hypoeutectoid, &gt;0.8 hypereutectoid, steels ≤ ~2 %</li><li><b class="v2">T</b> temperature (°C); A₁ = 723 °C lower critical, A₃ / A_cm upper critical</li><li><b>Ferrite</b> soft, ductile BCC; <b>Cementite</b> Fe₃C hard, brittle; <b>Pearlite</b> lamellar mix</li></ul>',
      trap:'<b>Trap:</b> Pearlite is a <i>mixture</i> (micro-constituent) of two phases, not a phase. Martensite never appears on the equilibrium diagram – it only forms on rapid quenching (non-equilibrium).',
      check:{ q:'A 0.40 % carbon steel connecting rod is slowly cooled from 900 °C.<br>(a) Name the phase present at 900 °C. (b) Name the phases present at 780 °C. (c) Use the lever rule to estimate the percentage of pearlite at room temperature. (d) Describe the final microstructure.', marks:4,
        steps:['A₃ for 0.40 % C ≈ 910 − 187×(0.40/0.8) ≈ 817 °C, so at 900 °C the steel is single-phase <b>austenite (γ)</b>.','At 780 °C (between A₁ = 723 °C and A₃ ≈ 817 °C): <b>ferrite + austenite</b>.','% pearlite = (0.40 − 0.02)/(0.80 − 0.02) × 100 = 0.38/0.78 × 100 ≈ <b>49 %</b> (ferrite ≈ 51 %).','Microstructure: light proeutectoid ferrite grains with dark lamellar pearlite grains, roughly equal proportions.'],
        criteria:[['Austenite at 900 °C',1],['Ferrite + austenite at 780 °C',1],['Correct lever-rule working ≈ 49 % pearlite',1],['Describes ferrite + pearlite microstructure',1]] } },

    { id:'e2b-t1-4', title:'Annealing, normalising, hardening & tempering',
      syllabus:'heat treatment of ferrous metals: annealing, normalising, hardening and tempering; changes in properties; outline how changes in properties occur; identify appropriate heat treatment processes',
      intuition:'<p>Every steel heat treatment is the same three steps: <b>heat</b> into austenite, <b>soak</b>, then <b>cool</b> – and the cooling rate decides everything. Slow furnace cooling gives coarse, soft pearlite; air cooling gives finer, stronger pearlite; a water quench traps carbon in strained, very hard martensite, which tempering then relaxes to regain toughness.</p>',
      visual:{ init:function(root,H){
        var cv = H.canvas(root,720,370), ctx = cv.ctx, c = H.controls(root);
        var tg = H.toggle(c,{label:'Process',options:[{value:'an',label:'Anneal'},{value:'no',label:'Normalise'},{value:'ha',label:'Harden (quench)'},{value:'qt',label:'Quench + temper'}],value:'no',onChange:draw});
        var sc = H.slider(c,{label:'Carbon <span class="v1">C</span>',min:0.1,max:1.2,step:0.05,value:0.45,unit:'%',color:C().c1,onInput:draw});
        var ro = H.readout(root);
        function draw(){
          cv.clear(); var p = tg.value, cc = sc.value;
          var crit = cc<0.8 ? a3(cc) : 723; var Th = p==='no' ? (cc<0.8? a3(cc)+50 : acm(Math.min(cc,1.2))+30) : crit+40;
          var ax = H.axes(cv,{x0:0,x1:10,y0:0,y1:1100,pad:{l:52,r:330,t:14,b:38},xlabel:'Time →',ylabel:'Temperature (°C)',xticks:5,yticks:11,xfmt:function(){return '';}});
          ctx.save(); ctx.setLineDash([4,3]); ctx.strokeStyle=C().c5; ctx.beginPath(); ctx.moveTo(ax.X(0),ax.Y(723)); ctx.lineTo(ax.X(10),ax.Y(723)); ctx.stroke();
          if (cc<0.8){ ctx.strokeStyle=C().c3; ctx.beginPath(); ctx.moveTo(ax.X(0),ax.Y(a3(cc))); ctx.lineTo(ax.X(10),ax.Y(a3(cc))); ctx.stroke(); } ctx.restore();
          ctext(ctx,'A₁ 723',ax.X(10)-4,ax.Y(723)+14,C().c5,11,'right'); if (cc<0.8) ctext(ctx,'A₃ '+a3(cc).toFixed(0),ax.X(10)-4,ax.Y(a3(cc))-5,C().c3,11,'right');
          var f = function(t){ if (t<2) return 25+(Th-25)*t/2; if (t<3.5) return Th;
            var u = t-3.5; if (p==='an') return 25+(Th-25)*Math.exp(-u/3.2); if (p==='no') return 25+(Th-25)*Math.exp(-u/0.9);
            if (p==='ha') return 25+(Th-25)*Math.exp(-u/0.08);
            if (t<4.3) return 25+(Th-25)*Math.exp(-u/0.08); if (t<5.5) return 25+(500-25)*(t-4.3)/1.2; if (t<7) return 500; return 25+475*Math.exp(-(t-7)/0.9); };
          ax.plot(f,C().c2,2.6,0,10,400);
          ctext(ctx,{an:'furnace cool (very slow)',no:'still-air cool',ha:'water / oil quench',qt:'quench → reheat 500 °C → cool'}[p],ax.X(4.2),ax.Y(Th)-10,C().c2,12,'left',1);
          ctext(ctx,'heat',ax.X(0.6),ax.Y(Th*0.5),C().muted,11); ctext(ctx,'soak',ax.X(2.4),ax.Y(Th)+16,C().muted,11);
          var o, props, name;
          var fp = pearliteFrac(cc);
          if (p==='an'){ o={n:16,spacing:7,cls:function(i,R){return R()<fp?'P':'F';},cem:cc>0.8}; name='Coarse ferrite + coarse pearlite'; props=[0.2+0.3*cc,0.8-0.25*cc,0.95-0.35*cc]; }
          else if (p==='no'){ o={n:60,spacing:3.6,cls:function(i,R){return R()<fp?'P':'F';},cem:cc>0.8}; name='Fine, uniform ferrite + fine pearlite'; props=[0.3+0.32*cc,0.85-0.25*cc,0.8-0.3*cc]; }
          else if (p==='ha'){ if (cc>=0.3){ o={n:18,k:'M',needles:150}; name='Martensite (needle-like, BCT)'; props=[0.75+0.2*Math.min(cc,0.8),0.08,0.04]; } else { o={n:30,cls:function(i,R){return R()<0.7?'F':'M';},needles:25}; name='Mostly ferrite + little martensite (C too low to harden)'; props=[0.35,0.6,0.6]; } }
          else { o={n:20,k:'T',dots:260}; name='Tempered martensite (fine carbides in ferrite)'; props=[0.55+0.1*cc,0.65,0.45]; }
          micro(ctx,555,118,100,o);
          ctext(ctx,name,555,236,C().fg,12,'center',1);
          cbars(ctx,415,262,290,[['Hardness',props[0],C().c4],['Toughness',props[1],C().c3],['Ductility',props[2],C().c1]],'Relative properties');
          var why = {an:'Slow cooling → large grains, coarse pearlite: soft, ductile, stress-free, machinable. Used before cold forming/machining.',
                     no:'Air cooling → grain refinement, finer pearlite: stronger & tougher than annealed, uniform structure. Used after forging/welding.',
                     ha:'Quench traps C in a distorted BCT lattice → very hard, wear-resistant but brittle and highly stressed (cracking risk).',
                     qt:'Reheat below A₁: some C precipitates as fine carbides, stresses relieve → trade a little hardness for much toughness.'}[p];
          ro.innerHTML = '<b>'+{an:'Full anneal',no:'Normalise',ha:'Harden',qt:'Harden + temper'}[p]+'</b> of '+cc.toFixed(2)+' % C steel: heat to ≈ <span class="v2">'+Math.round(Th)+' °C</span>. '+why;
        }
        draw();
      }},
      formula:'<div class="eq"><span class="e">cooling rate ↑ : &nbsp;coarse pearlite → fine pearlite → martensite</span><span class="e">hardness ↑ &nbsp; toughness/ductility ↓</span></div><ul class="vars"><li><b>Anneal</b>: ~30–50 °C above A₃ (hypo), furnace cool → softest</li><li><b>Normalise</b>: ~50 °C above A₃/A_cm, air cool → refined grains</li><li><b>Harden</b>: above A₃ (hypo) / A₁ (hyper), quench → martensite (needs ≳ 0.3 % C)</li><li><b>Temper</b>: reheat 200–650 °C (below A₁), cool → tempered martensite</li></ul>',
      trap:'<b>Trap:</b> Tempering is always done <i>after</i> hardening and below A₁ (723 °C) – it reduces hardness slightly to gain toughness. Low-carbon (&lt; 0.3 %) steels cannot be through-hardened by quenching; they need case hardening.',
      check:{ q:'A 0.45 % C steel axle shaft (A₃ ≈ 805 °C) must be hard at bearing surfaces but resist shock loads.<br>(a) Recommend a heat treatment sequence, stating approximate temperatures and cooling media. (b) Explain the microstructural change at each stage and the resulting properties.', marks:5,
        steps:['Harden: heat to ≈ 835–850 °C (30–50 °C above A₃) to form austenite, soak, quench in water/oil.','Quenching prevents diffusion: carbon is trapped forming martensite – very hard but brittle with high internal stress.','Temper: reheat to ≈ 450–600 °C (below A₁ = 723 °C), hold, then cool.','Tempering precipitates fine carbides forming tempered martensite, relieving stress: hardness falls slightly, toughness and ductility rise markedly – suits shock-loaded axle.','(Optional) Bearing surfaces could be further induction hardened for wear resistance.'],
        criteria:[['Correct hardening temperature relative to A₃ and quench medium',1],['Martensite formation explained',1],['Tempering temperature below A₁ stated',1],['Tempered martensite / carbide precipitation explained',1],['Links final properties to axle service (toughness + hardness)',1]] } },

    { id:'e2b-t1-5', title:'Tempering choices & heat-treatment experiment',
      syllabus:'justify appropriate choices for ferrous materials and processes used in transportation parts and systems; experiment with metals to reinforce the concepts of heat treatment',
      intuition:'<p>In the workshop experiment you quench a silver-steel bar (it becomes glass-hard and snaps), polish it, then reheat it slowly: oxide <b>temper colours</b> creep along the bar – straw, brown, purple, blue – telling you the temperature. Higher tempering temperature = softer but tougher, so each transport part is tempered to suit its job.</p>',
      visual:{ init:function(root,H){
        var cv = H.canvas(root,720,370), ctx = cv.ctx, c = H.controls(root);
        var sT = H.slider(c,{label:'Tempering temperature <span class="v2">T</span>',min:150,max:700,step:5,value:250,unit:'°C',color:C().c2,onInput:draw});
        var ro = H.readout(root);
        function hrc(T){ return 65 - 0.06*(T-150); }
        function imp(T){ return (5+75/(1+Math.exp(-(T-470)/55)))*(1-0.35*Math.exp(-Math.pow((T-320)/45,2))); }
        function tcol(T){ var t=[[0,'#c9ced6','bright (none)'],[215,'#f1e3a0','pale straw'],[235,'#d9b25a','dark straw'],[250,'#a8743a','brown'],[262,'#8a4d5e','brown-purple'],[272,'#6a3d8c','purple'],[290,'#2f5fb3','dark blue'],[315,'#7fa8d6','pale blue'],[340,'#8a8f98','grey (no useful colour)']]; var r=t[0]; t.forEach(function(x){ if (T>=x[0]) r=x; }); return r; }
        function app(T){ if (T<235) return 'cutting tools, scribers, files (max hardness)'; if (T<265) return 'drills, punches, taps'; if (T<330) return 'springs, screwdrivers, chisels'; if (T<450) return 'leaf / coil springs (spring steel)'; return 'axles, crankshafts, con-rods, high-tensile bolts (toughness)'; }
        function draw(){
          cv.clear(); var ax = H.axes(cv,{x0:150,x1:700,y0:20,y1:70,pad:{l:52,r:60,t:14,b:120},xlabel:'Tempering temperature (°C)',ylabel:'Hardness (HRC)',xticks:11,yticks:5});
          ax.plot(hrc,C().c4,2.6); var Y2 = function(e){ return ax.Y(20+e/100*50); };
          ctx.save(); ctx.strokeStyle=C().c3; ctx.lineWidth=2.4; ctx.beginPath(); for (var T=150;T<=700;T+=5){ var x=ax.X(T), y=Y2(imp(T)); if (T===150) ctx.moveTo(x,y); else ctx.lineTo(x,y);} ctx.stroke(); ctx.restore();
          for (var e=0;e<=100;e+=20) ctext(ctx,e+' J',ax.X(700)+6,Y2(e)+4,C().c3,11);
          ctext(ctx,'Hardness',ax.X(170),ax.Y(66),C().c4,12,'left',1); ctext(ctx,'Impact energy',ax.X(560),Y2(80)-8,C().c3,12,'left',1);
          ctext(ctx,'temper embrittlement dip',ax.X(320),Y2(imp(320))+16,C().muted,10,'center');
          var TT = sT.value; ctx.save(); ctx.strokeStyle=C().c2; ctx.setLineDash([4,3]); ctx.beginPath(); ctx.moveTo(ax.X(TT),ax.Y(20)); ctx.lineTo(ax.X(TT),ax.Y(70)); ctx.stroke(); ctx.restore();
          // bar with temper colours (heated at right end)
          var bx=60, by=290, bw=600; ctext(ctx,'Experiment: polished quenched bar heated at the right end — colour band at your temperature',bx,by-8,C().fg2,12);
          for (var i=0;i<bw;i+=2){ var Tl = 150 + (i/bw)*550; ctx.fillStyle = tcol(Tl)[1]; ctx.fillRect(bx+i,by,2,26); }
          ctx.strokeStyle='#fff'; ctx.lineWidth=2; ctx.strokeRect(bx+(TT-150)/550*bw-3,by-3,6,32);
          ctx.fillStyle='#ff6b3d'; ctx.beginPath(); ctx.moveTo(bx+bw+10,by+40); ctx.quadraticCurveTo(bx+bw+28,by+10,bx+bw+12,by-6); ctx.quadraticCurveTo(bx+bw+2,by+18,bx+bw+10,by+40); ctx.fill();
          var tc = tcol(TT);
          ro.innerHTML = '<span class="v2">T</span> = '+TT+' °C → temper colour <b style="color:'+tc[1]+'">'+tc[2]+'</b> | ≈ <span class="v4">'+hrc(TT).toFixed(0)+' HRC</span> | impact ≈ <span class="v3">'+imp(TT).toFixed(0)+' J</span> | suits: <b>'+app(TT)+'</b>';
        }
        draw();
      }},
      formula:'<div class="eq"><span class="e"><span class="v2">T</span><sub>temper</sub> ↑ ⇒ <span class="v4">hardness</span> ↓ , <span class="v3">toughness</span> ↑</span></div><ul class="vars"><li><b class="v2">T</b> 200–250 °C (straw): tools – keep hardness</li><li>280–300 °C (purple–blue): springs, chisels</li><li>450–650 °C: shafts, gears, con-rods, bolts – toughness</li><li><b>Case hardening</b> (carburising, induction, nitriding): hard wear surface + tough core for gears, camshafts</li></ul>',
      trap:'<b>Trap:</b> Justify by linking <i>service requirement → property → microstructure → process</i>. “Steel is strong” earns nothing; “quenched &amp; tempered at 550 °C to tempered martensite for high toughness under cyclic shock loads” earns full marks.',
      check:{ q:'Using the tempering data (HRC: 62 at 200 °C, 50 at 400 °C, 38 at 600 °C; impact energy: 6 J, 15 J, 70 J respectively), select a tempering temperature for (a) a cold chisel used to cut rivets and (b) a truck crankshaft. Justify each choice.', marks:4,
        steps:['(a) Chisel: needs a hard cutting edge but must not shatter under hammer blows → temper ≈ 250–300 °C (between 200 and 400 °C data), e.g. purple/blue temper colour (~55–60 HRC).','Justification: retains most of the martensitic hardness for edge retention while gaining enough toughness to resist chipping.','(b) Crankshaft: subject to fatigue and shock torsional loads → temper ≈ 600 °C (38 HRC, 70 J).','Justification: tempered martensite with high toughness and fatigue resistance; journals may be surface (induction) hardened for wear.'],
        criteria:[['Appropriate chisel temperature',1],['Chisel justified via hardness/toughness balance',1],['Appropriate crankshaft temperature',1],['Crankshaft justified with data (toughness, fatigue)',1]] } }
    ]});

  /* ============ TOPIC 2: manufacturing processes for ferrous metals ============ */
  T.push({ id:'e2b-t2', title:'Manufacturing processes for ferrous metals',
    iq:'Engineering materials: how do forming processes change the structure and properties of ferrous transport parts?',
    points:[
    { id:'e2b-t2-1', title:'Forging & rolling: hot vs cold working',
      syllabus:'manufacturing processes for ferrous metals: forging, rolling; changes in macrostructure and microstructure; changes in properties; explain the method and applications',
      intuition:'<p>Squeezing metal between rolls or dies makes grains change shape. <b>Cold</b> working stretches the grains and tangles dislocations → stronger, harder, less ductile (work hardening). <b>Hot</b> working (above recrystallisation temperature) lets new equiaxed grains grow as you deform, so the metal stays soft and ductile. Forging also makes the grain flow follow the part’s shape.</p>',
      visual:{ init:function(root,H){
        var cv = H.canvas(root,720,370), ctx = cv.ctx, c = H.controls(root);
        var tg = H.toggle(c,{label:'Process',options:[{value:'cold',label:'Cold rolling'},{value:'hot',label:'Hot rolling'},{value:'forge',label:'Forged vs machined'}],value:'cold',onChange:redraw});
        var sr = H.slider(c,{label:'Reduction <span class="v1">r</span>',min:0,max:70,step:5,value:40,unit:'%',color:C().c1,onInput:redraw});
        var ro = H.readout(root); var bg = null;
        function redraw(){ bg = null; }
        function statics(){
          var off = document.createElement('canvas'); off.width = 720*2; off.height = 370*2; var o = off.getContext('2d'); o.scale(2,2);
          o.fillStyle='#0f141d'; o.fillRect(0,0,720,370);
          var r = sr.value/100, p = tg.value;
          if (p==='forge'){
            ctext(o,'Machined from bar: grain flow cut',170,30,C().bad,13,'center',1); ctext(o,'Forged (upset) head: grain flow follows contour',540,30,C().good,13,'center',1);
            o.fillStyle='#3a4458'; o.fillRect(60,70,220,60); o.fillRect(140,130,60,190);
            o.fillRect(430,70,220,60); o.fillRect(510,130,60,190);
            o.strokeStyle='#cfd5de'; o.lineWidth=1.2; var k;
            for (k=0;k<9;k++){ var xx=146+k*6; o.beginPath(); o.moveTo(xx,320); o.lineTo(xx,70); o.stroke(); }
            for (k=0;k<9;k++){ var x2=516+k*6, spread=(k-4)*24; o.beginPath(); o.moveTo(x2,320); o.lineTo(x2,150); o.quadraticCurveTo(x2,110,540+spread,100); o.lineTo(540+spread*1.05,72); o.stroke(); }
            ctext(o,'flow lines end at surface → fatigue cracks',170,350,C().muted,11,'center'); ctext(o,'continuous flow lines → stronger, fatigue resistant',540,350,C().muted,11,'center');
            return off;
          }
          ctext(o,'Before',150,200,C().fg2,12,'center',1); ctext(o,'After',560,200,C().fg2,12,'center',1);
          micro(o,150,285,72,{n:22,k:'F',seed:3});
          if (p==='cold') micro(o,560,285,72,{n:22,k:'F',seed:3,stretch:Math.pow(1/(1-r),0.75)});
          else micro(o,560,285,72,{n:Math.round(22+90*r),k:'F',seed:5});
          return off;
        }
        var t0x = 0;
        H.loop(root,function(t){
          if (!bg) bg = statics(); cv.clear(); ctx.drawImage(bg,0,0,720,370);
          var r = sr.value/100, p = tg.value;
          if (p!=='forge'){
            var t0 = 36, t1 = t0*(1-r), cy = 95, rx = 360, R = 34;
            var hot = p==='hot'; var fill = hot ? '#e0803f' : '#9aa3b0';
            ctx.fillStyle = fill; ctx.fillRect(40,cy-t0/2,rx-40,t0); ctx.fillRect(rx,cy-t1/2,320,t1);
            [-1,1].forEach(function(sg){ var yy = cy+sg*(Math.max(t1,4)/2+R); ctx.fillStyle='#2a3344'; ctx.beginPath(); ctx.arc(rx,yy,R,0,7); ctx.fill(); ctx.strokeStyle=C().fg2; ctx.lineWidth=2; ctx.stroke();
              var a = t*1.4*(-sg); for (var k=0;k<4;k++){ ctx.beginPath(); ctx.moveTo(rx,yy); ctx.lineTo(rx+R*Math.cos(a+k*Math.PI/2), yy+R*Math.sin(a+k*Math.PI/2)); ctx.stroke(); } });
            var sh = (t*40)%40; ctx.strokeStyle='rgba(0,0,0,0.35)'; for (var x=40+sh;x<rx;x+=40){ ctx.beginPath(); ctx.moveTo(x,cy-t0/2); ctx.lineTo(x,cy+t0/2); ctx.stroke(); }
            for (var x3=rx+sh/(1-r+0.001)%(40/(1-r+0.001)); x3<680; x3+=40/(1-r+0.001)){ ctx.beginPath(); ctx.moveTo(x3,cy-t1/2); ctx.lineTo(x3,cy+t1/2); ctx.stroke(); }
            ctext(ctx,'t₀ = 10 mm',60,cy-t0/2-8,C().fg2,11); ctext(ctx,'t = '+(10*(1-r)).toFixed(1)+' mm',560,cy-t1/2-8,C().c1,11);
            ctext(ctx,hot?'Hot: > recrystallisation T (~1100 °C for steel), scale forms':'Cold: room temperature, bright accurate finish',360,185,hot?C().c2:C().fg2,12,'center');
          }
        });
        function upd(){ var r = sr.value/100, p = tg.value, s;
          if (p==='cold') s = 'Cold work '+(r*100).toFixed(0)+' %: grains elongated in rolling direction, dislocation density ↑ → UTS & hardness ↑, ductility ↓ (anisotropic). Process annealing restores ductility. Uses: car body sheet, bright drawn bar.';
          else if (p==='hot') s = 'Hot rolling: dynamic recrystallisation gives fine equiaxed grains – no work hardening, ductile, but oxide scale & poorer tolerance. Uses: rail, I-beams, chassis plate.';
          else s = 'Forging: hammer/press deforms hot billet in dies → refined grains, continuous grain flow, no internal porosity. Uses: crankshafts, con-rods, axle stubs, steering knuckles.';
          ro.innerHTML = s + (p!=='forge'?' | % reduction = (t₀ − t)/t₀ × 100 = <span class="v1">'+(r*100).toFixed(0)+' %</span>':''); }
        tg.wrap.addEventListener('click',upd); sr.input.addEventListener('input',upd); upd();
      }},
      formula:'<div class="eq"><span class="e">% cold work = <span class="frac"><span><span class="v2">A₀</span> − <span class="v3">A<sub>f</sub></span></span><span><span class="v2">A₀</span></span></span> × 100</span></div><ul class="vars"><li><b class="v2">A₀</b> original cross-section (or thickness for strip)</li><li><b class="v3">A<sub>f</sub></b> final cross-section</li><li>Cold work ↑ → strength, hardness ↑; ductility ↓ (work hardening)</li><li>Hot work: above recrystallisation temperature (~0.4–0.6 T<sub>m</sub>)</li></ul>',
      trap:'<b>Trap:</b> “Hot” and “cold” working are defined relative to the <i>recrystallisation temperature</i>, not to room temperature. Also note forging improves properties by grain <i>flow</i> (macrostructure), not just grain size.',
      check:{ q:'A 10.0 mm thick low-carbon steel strip is cold rolled to 6.0 mm for a car door inner panel.<br>(a) Calculate the percentage cold work. (b) Describe the change in microstructure and properties. (c) Recommend a process if the panel must then be deep drawn.', marks:4,
        steps:['% cold work = (10.0 − 6.0)/10.0 × 100 = <b>40 %</b> (width constant).','Grains become elongated (flattened) in the rolling direction; dislocation density increases.','Hardness and tensile strength increase, ductility (% elongation) decreases – work hardened and directionally anisotropic.','Process (recrystallisation) anneal ≈ 550–650 °C: new equiaxed strain-free grains restore ductility for deep drawing.'],
        criteria:[['Correct % cold work',1],['Microstructural change described',1],['Property change described',1],['Appropriate annealing recommendation',1]] } },

    { id:'e2b-t2-2', title:'Casting, extrusion, powder forming & welding',
      syllabus:'manufacturing processes for ferrous metals: casting, extrusion, powder forming, welding; changes in macro/microstructure and properties; explain the method and applications',
      intuition:'<p>Each process leaves a fingerprint in the grains. <b>Casting</b> freezes from the mould wall inward (chill, columnar, equiaxed zones). <b>Extrusion</b> pushes a billet through a die, elongating grains. <b>Powder forming</b> presses and sinters particles, leaving controlled porosity. <b>Welding</b> melts a local zone and heat-treats the metal beside it – the heat-affected zone (HAZ).</p>',
      visual:{ init:function(root,H){
        var cv = H.canvas(root,720,360), ctx = cv.ctx, c = H.controls(root);
        var tg = H.toggle(c,{label:'Process',options:[{value:'cast',label:'Casting'},{value:'ext',label:'Extrusion'},{value:'pm',label:'Powder forming'},{value:'weld',label:'Welding (HAZ)'}],value:'weld',onChange:draw});
        var sd = H.slider(c,{label:'Weld: distance from centreline <span class="v1">x</span>',min:0,max:16,step:0.5,value:5,unit:'mm',color:C().c1,onInput:draw});
        var ro = H.readout(root);
        function draw(){
          cv.clear(); var p = tg.value, txt = '';
          if (p==='cast'){
            ctext(ctx,'Ingot / casting cross-section',190,24,C().fg2,13,'center',1);
            ctx.fillStyle='#6b5a43'; ctx.fillRect(40,40,300,300); ctx.fillStyle='#3c4558'; ctx.fillRect(60,60,260,260);
            var R = rng(9); ctx.strokeStyle='#9aa3b0'; ctx.lineWidth=1;
            for (var i=0;i<60;i++){ var s0=60+R()*260; ctx.beginPath(); ctx.moveTo(s0,60); ctx.lineTo(s0+(R()-0.5)*6,120); ctx.stroke(); ctx.beginPath(); ctx.moveTo(s0,320); ctx.lineTo(s0+(R()-0.5)*6,260); ctx.stroke(); ctx.beginPath(); ctx.moveTo(60,s0); ctx.lineTo(120,s0+(R()-0.5)*6); ctx.stroke(); ctx.beginPath(); ctx.moveTo(320,s0); ctx.lineTo(260,s0+(R()-0.5)*6); ctx.stroke(); }
            ctx.strokeStyle='#e9edf3'; ctx.lineWidth=3; ctx.strokeRect(62,62,256,256);
            micro(ctx,190,190,68,{n:26,k:'F',seed:21});
            ctext(ctx,'chill zone',350,66,C().fg2,11); ctext(ctx,'columnar zone',350,100,C().fg2,11); ctext(ctx,'equiaxed core',350,190,C().fg2,11);
            txt='Sand/die/investment casting: molten metal poured into a mould. Chill zone (fine), columnar grains growing toward heat, equiaxed centre; possible porosity & shrinkage. Grey cast iron: engine blocks, brake drums/discs (graphite flakes damp vibration, good wear, machinable, weak in tension).';
          } else if (p==='ext'){
            ctext(ctx,'Direct extrusion',190,24,C().fg2,13,'center',1);
            ctx.fillStyle='#2a3344'; ctx.fillRect(30,70,260,20); ctx.fillRect(30,230,260,20); ctx.fillRect(290,70,20,70); ctx.fillRect(290,180,20,70);
            ctx.fillStyle='#e0803f'; ctx.fillRect(110,90,180,140); ctx.fillRect(290,140,120,40);
            ctx.fillStyle='#8a93a3'; ctx.fillRect(40,100,70,120); H.ctxArrow(ctx,10,160,100,160,C().c2,4);
            ctext(ctx,'ram',60,95,C().fg2,11); ctext(ctx,'billet',200,165,'#1b1b1b',12,'center',1); ctext(ctx,'die',300,62,C().fg2,11,'center'); ctext(ctx,'extrudate',360,200,C().fg2,11,'center');
            micro(ctx,560,180,110,{n:40,k:'F',seed:7,stretch:2.1});
            txt='Hot billet forced through a shaped die: constant cross-section, long lengths, elongated grains along extrusion direction (fibrous), good surface. Steel: seamless tube for exhausts, hydraulic lines; (Al extrusions: window frames, rail carriage sections).';
          } else if (p==='pm'){
            ctext(ctx,'Mix → compact → sinter',190,24,C().fg2,13,'center',1);
            var R2 = rng(4); [[70,'powder'],[190,'compact (press)'],[310,'sinter (~1100 °C)']].forEach(function(st,j){
              ctx.strokeStyle=C().line2; ctx.strokeRect(st[0]-45,90,90,190);
              for (var q=0;q<80;q++){ var yy = j===0 ? 120+R2()*150 : 170+R2()*100, rr = j===2?6:4; ctx.fillStyle=j===2?'#b8c0cc':'#8a93a3'; ctx.beginPath(); ctx.arc(st[0]-38+R2()*76, yy, rr, 0, 7); ctx.fill(); }
              if (j===1){ ctx.fillStyle='#5b6270'; ctx.fillRect(st[0]-45,140,90,24); H.ctxArrow(ctx,st[0],100,st[0],138,C().c2,3); }
              ctext(ctx,st[1],st[0],305,C().fg2,11,'center'); });
            micro(ctx,560,180,110,{n:40,k:'F',seed:12,pores:90});
            txt='Metal powders pressed in a die then sintered below melting: near-net shape, little waste, controlled porosity (~5–20 %) that can be oil-impregnated. Uses: self-lubricating bushes, gears, sprockets, cam lobes, con-rods. Lower ductility & toughness than wrought.';
          } else {
            var x = sd.value;
            ctext(ctx,'Butt weld cross-section & peak temperature',190,24,C().fg2,13,'center',1);
            var cx=190, sc=10;
            var zones=[[16,'#4a5468'],[12,'#6a6a7e'],[9,'#4f6d8f'],[6,'#8a5a5a'],[4,'#c96f3a']];
            zones.forEach(function(z){ ctx.fillStyle=z[1]; ctx.beginPath(); ctx.ellipse(cx,140,z[0]*sc,z[0]*sc*0.55,0,0,Math.PI); ctx.fill(); ctx.fillRect(cx-z[0]*sc,110,2*z[0]*sc,30); });
            ctx.fillStyle='#d48a4a'; ctx.beginPath(); ctx.moveTo(cx-44,110); ctx.quadraticCurveTo(cx,92,cx+44,110); ctx.fill();
            ctx.strokeStyle=C().line2; ctx.strokeRect(20,110,340,90);
            ctx.strokeStyle=C().c1; ctx.lineWidth=2; ctx.beginPath(); ctx.moveTo(cx+x*sc,100); ctx.lineTo(cx+x*sc,210); ctx.stroke();
            var Tp = x<=4?1500:Math.max(25, 1500*Math.exp(-(x-4)/4.5));
            // temperature profile
            ctx.strokeStyle=C().c2; ctx.beginPath(); for (var xx=-16;xx<=16;xx+=0.25){ var ax2=Math.abs(xx), tp = ax2<=4?1500:1500*Math.exp(-(ax2-4)/4.5); var px=cx+xx*sc, py=340-tp/1500*110; if (xx===-16) ctx.moveTo(px,py); else ctx.lineTo(px,py);} ctx.stroke();
            ctx.save(); ctx.setLineDash([3,3]); ctx.strokeStyle=C().c5; var y723=340-723/1500*110; ctx.beginPath(); ctx.moveTo(20,y723); ctx.lineTo(360,y723); ctx.stroke(); ctx.restore(); ctext(ctx,'723 °C',362,y723+4,C().c5,10);
            ctext(ctx,'peak T',22,236,C().c2,11);
            var zn, o;
            if (x<=4){ zn='Fusion zone: cast weld metal, columnar grains'; o={n:22,k:'F',seed:30,stretch:0.5}; }
            else if (x<=6){ zn='HAZ – coarse grain region (overheated; may form martensite if fast-cooled)'; o={n:9,cls:function(i,R){return R()<0.4?'M':'P';},needles:40,seed:31}; }
            else if (x<=9){ zn='HAZ – fine grain (normalised) region: tough'; o={n:90,cls:function(i,R){return R()<0.35?'P':'F';},spacing:3.5,seed:32}; }
            else if (x<=12){ zn='HAZ – partially transformed (between A₁ and A₃)'; o={n:45,cls:function(i,R){return R()<0.3?'P':'F';},spacing:4,seed:33}; }
            else { zn='Unaffected parent metal (rolled ferrite + pearlite)'; o={n:32,cls:function(i,R){return R()<0.35?'P':'F';},seed:34}; }
            micro(ctx,560,170,115,o); ctext(ctx,zn,560,312,C().fg,12,'center',1);
            txt='At <span class="v1">x</span> = '+x+' mm: peak ≈ <span class="v2">'+Math.round(Tp)+' °C</span>. Fusion welding (MIG, MMAW, TIG) melts joint edges + filler. Rapid cooling of high-C/alloy steels in the HAZ can form brittle martensite → pre-heat and post-weld normalise/stress-relieve. Uses: car bodies (spot welds), chassis, rail, bridges.';
          }
          ro.innerHTML = txt;
        }
        draw();
      }},
      formula:'<div class="eq"><span class="e">porosity = 1 − <span class="frac"><span><span class="v1">ρ</span><sub>sintered</sub></span><span><span class="v2">ρ</span><sub>solid</sub></span></span></span><span class="e">cooling rate ↑ in HAZ ⇒ martensite ⇒ hardness ↑, toughness ↓</span></div><ul class="vars"><li><b>Casting</b>: complex shapes; dendritic/columnar grains, porosity</li><li><b>Extrusion</b>: uniform profile; elongated grains</li><li><b>Powder forming</b>: net shape; porosity, self-lubricating</li><li><b>Welding</b>: fusion zone + HAZ (coarse, fine, partial) + parent metal</li></ul>',
      trap:'<b>Trap:</b> The weakest part of a welded joint is often not the weld metal but the <i>coarse-grained HAZ</i>. Explain HAZ property changes with grain size and cooling-rate-dependent microstructure.',
      check:{ q:'A sintered iron bush has a measured density of 6.80 g cm⁻³ (solid iron 7.87 g cm⁻³).<br>(a) Calculate the porosity. (b) Explain why powder forming suits this camshaft-support bush. (c) State one limitation compared with a forged bush.', marks:4,
        steps:['Porosity = 1 − 6.80/7.87 = 1 − 0.864 = <b>0.136 ≈ 13.6 %</b>','Interconnected pores can be vacuum-impregnated with oil → self-lubricating bearing, low maintenance.','Near-net shape: accurate dimensions, minimal machining/waste, economical for high volumes.','Limitation: pores act as stress concentrators → lower tensile strength, ductility and impact toughness than a forged (fully dense, grain-flow) part.'],
        criteria:[['Correct porosity calculation',1],['Self-lubricating explanation',1],['Process advantage (net shape/economy)',1],['Valid limitation linked to structure',1]] } }
    ]});

  window.__e2b = { C:C, T:T, micro:micro, cbars:cbars, ctext:ctext, stext:stext, rng:rng, cl:cl, col:col };
})();
(function(){
  var E = window.__e2b, C = E.C, T = E.T, micro = E.micro, cbars = E.cbars, ctext = E.ctext, stext = E.stext, rng = E.rng, cl = E.cl;

  /* ============ TOPIC 3: non-ferrous ============ */
  T.push({ id:'e2b-t3', title:'Non-ferrous metals',
    iq:'Engineering materials: how do alloying and annealing control the properties of non-ferrous metals used in transport?',
    points:[
    { id:'e2b-t3-1', title:'Alloying & solid solution hardening',
      syllabus:'manufacturing processes for non-ferrous metals: alloying, solid solution hardening; changes in macro/microstructure and properties',
      intuition:'<p>Metals deform when <b>dislocations</b> glide along slip planes. Dissolve different-sized atoms into the lattice (Zn in Cu → brass) and they distort it locally, like bumps on a track: dislocations snag on them, so more stress is needed to deform the metal – it gets stronger and harder while staying single-phase and fairly ductile.</p>',
      visual:{ init:function(root,H){
        var s = H.svg(root,720,330), g = H.svgEl(s,'g'), c = H.controls(root);
        var tg = H.toggle(c,{label:'Solid solution',options:[{value:'sub',label:'Substitutional (Zn in Cu)'},{value:'int',label:'Interstitial (C in Fe)'}],value:'sub',onChange:build});
        var sp = H.slider(c,{label:'Solute <span class="v2">%</span>',min:0,max:30,step:1,value:15,unit:'at %',color:C().c2,onInput:build});
        var ro = H.readout(root);
        var rows=7, cols=18, a=36, x0=50, y0=45, atoms=[], sol=[], slipY = y0+3.5*a, dx=0;
        function build(){
          var R = rng(17), pc = sp.value/100; atoms=[]; sol=[];
          for (var j=0;j<rows;j++) for (var i=0;i<cols;i++){ var isS = tg.value==='sub' && R()<pc; atoms.push({x:x0+i*a, y:y0+j*a, s:isS}); if (isS) sol.push({x:x0+i*a,y:y0+j*a,big:true}); }
          if (tg.value==='int'){ var R3 = rng(5); for (var j2=0;j2<rows-1;j2++) for (var i2=0;i2<cols-1;i2++) if (R3()<pc*0.5) sol.push({x:x0+(i2+0.5)*a, y:y0+(j2+0.5)*a, big:false}); }
          atoms.forEach(function(at){ var ddx=0, ddy=0; sol.forEach(function(so){ var vx=at.x-so.x, vy=at.y-so.y, d=Math.hypot(vx,vy); if (d>1 && d<a*1.6){ var k = so.big?3.2:5; ddx += vx/d*k; ddy += vy/d*k; } }); at.dx=ddx; at.dy=ddy; });
          var uts = 220 + 3.7*sp.value;
          ro.innerHTML = tg.value==='sub' ? 'Cu–'+sp.value+' % Zn: indicative annealed UTS ≈ <b>'+uts.toFixed(0)+' MPa</b> (pure Cu ≈ 220 MPa). Larger Zn atoms (orange) strain the FCC lattice → dislocations pinned → yield & UTS ↑, still ductile (single α phase up to ≈ 35 % Zn).'
            : 'Small C atoms squeeze into interstices of BCC Fe → large local distortion; even 0.02 % C strengthens strongly (and drives martensite hardness when trapped by quenching).';
        }
        build();
        H.loop(root,function(t,dt){
          H.clear(g);
          var near = sol.some(function(so){ return Math.abs(so.x-(x0+dx))<a*0.9 && Math.abs(so.y-slipY)<a; });
          var v = 70/(1+0.12*sp.value) * (near?0.25:1); dx += v*dt; if (dx>(cols-1)*a) dx = 0;
          H.svgEl(g,'line',{x1:x0-20,y1:slipY,x2:x0+cols*a,y2:slipY,stroke:C().c1,'stroke-dasharray':'6 4','stroke-width':1.5});
          stext(g,x0+cols*a-10,slipY-6,'slip plane',{c:C().c1,a:'end',s:11});
          atoms.forEach(function(at){ var sh = (at.y<slipY && at.x < x0+dx) ? a/2*0 : 0; H.svgEl(g,'circle',{cx:at.x+at.dx+sh,cy:at.y+at.dy,r:at.s?15:12.5,fill:at.s?C().c2:'#7d8aa0',stroke:'#0f141d','stroke-width':1}); });
          sol.forEach(function(so){ if (!so.big) H.svgEl(g,'circle',{cx:so.x,cy:so.y,r:6,fill:C().c2,stroke:'#0f141d'}); });
          var dxp = x0+dx; H.svgEl(g,'path',{d:'M'+(dxp-11)+','+(slipY+2)+' L'+(dxp+11)+','+(slipY+2)+' M'+dxp+','+(slipY+2)+' L'+dxp+','+(slipY-20),stroke:C().c4,'stroke-width':4,fill:'none'});
          stext(g,dxp+14,slipY-14,'dislocation ⊥'+(near?' (pinned!)':''),{c:C().c4,s:12,w:600});
          H.arrow(g,x0,y0-28,x0+90,y0-28,C().fg2,2,{label:'shear τ'}); H.arrow(g,x0+cols*a-20,y0+rows*a-8,x0+cols*a-110,y0+rows*a-8,C().fg2,2);
        });
      }},
      formula:'<div class="eq"><span class="e">strength ∝ lattice strain ∝ <span class="v2">solute %</span></span><span class="e">Cu + <span class="v2">Zn</span> → brass (α solid solution)</span></div><ul class="vars"><li><b class="v2">Substitutional</b>: similar-size atoms replace host atoms (Zn in Cu, Ni in Cu, Mg in Al)</li><li><b class="v2">Interstitial</b>: small atoms between host atoms (C, N in Fe)</li><li><b class="v4">⊥</b> dislocation movement = plastic deformation; pinning ⇒ yield strength ↑</li></ul>',
      trap:'<b>Trap:</b> Solid solution hardening is NOT precipitation (age) hardening – there is no second phase. Name the mechanism: distorted lattice impedes dislocation movement.',
      check:{ q:'Annealed copper has a UTS of 220 MPa and 70/30 brass (70 % Cu, 30 % Zn) a UTS of 330 MPa.<br>(a) Calculate the percentage increase in UTS. (b) Explain the strengthening mechanism with reference to the lattice. (c) Justify brass for a vehicle radiator tank fitting.', marks:4,
        steps:['% increase = (330 − 220)/220 × 100 = <b>50 %</b>','Zn atoms substitute for Cu atoms in the FCC lattice; their different size distorts the lattice creating strain fields.','The strain fields impede dislocation movement, so higher stress is needed for slip → higher yield strength and UTS, while single-phase α brass remains ductile.','Fitting: good strength, ductile enough to form/braze, corrosion resistant to coolant, good thermal conductivity, easily machined.'],
        criteria:[['Correct % increase',1],['Substitutional solid solution / lattice distortion',1],['Dislocation movement impeded',1],['Appropriate property-based justification',1]] } },

    { id:'e2b-t3-2', title:'Cold work & annealing of non-ferrous metals',
      syllabus:'manufacturing processes for non-ferrous metals: annealing; changes in macrostructure and microstructure; changes in properties',
      intuition:'<p>Cold-working copper or brass tube makes it hard and springy. Heating it releases the stored energy in three stages: <b>recovery</b> (stresses relax), <b>recrystallisation</b> (brand-new strain-free equiaxed grains appear – hardness drops sharply) and <b>grain growth</b> (grains coarsen if held too hot or too long).</p>',
      visual:{ init:function(root,H){
        var cv = H.canvas(root,720,360), ctx = cv.ctx, c = H.controls(root);
        var sT = H.slider(c,{label:'Annealing temperature <span class="v2">T</span>',min:20,max:700,step:10,value:300,unit:'°C',color:C().c2,onInput:draw});
        var ro = H.readout(root);
        function hv(T){ return 65 + 115/(1+Math.exp((T-360)/28)) + 10*Math.exp(-T/150)*0 - (T>450? (T-450)*0.03:0); }
        function el(T){ return 5 + 60/(1+Math.exp(-(T-360)/28)); }
        function draw(){
          cv.clear(); var ax = H.axes(cv,{x0:20,x1:700,y0:0,y1:200,pad:{l:52,r:290,t:20,b:38},xlabel:'Annealing temperature (°C) – 70/30 brass, 50 % cold worked',ylabel:'Hardness (HV) / Elongation ×2.5 (%)',xticks:4,yticks:4});
          ax.plot(hv,C().c4,2.6); ax.plot(function(T){return el(T)*2.5;},C().c3,2.4);
          ctx.fillStyle='rgba(255,255,255,0.04)'; ctx.fillRect(ax.X(20),ax.Y(200),ax.X(280)-ax.X(20),ax.Y(0)-ax.Y(200)); ctx.fillStyle='rgba(99,230,190,0.07)'; ctx.fillRect(ax.X(280),ax.Y(200),ax.X(440)-ax.X(280),ax.Y(0)-ax.Y(200));
          ctext(ctx,'recovery',ax.X(150),ax.Y(190),C().muted,11,'center'); ctext(ctx,'recrystallisation',ax.X(360),ax.Y(190),C().muted,11,'center'); ctext(ctx,'grain growth',ax.X(570),ax.Y(190),C().muted,11,'center');
          ctext(ctx,'HV',ax.X(60),ax.Y(hv(60))-6,C().c4,12,'left',1); ctext(ctx,'elongation',ax.X(560),ax.Y(el(560)*2.5)-6,C().c3,12,'left',1);
          var TT = sT.value; ctx.save(); ctx.strokeStyle=C().c2; ctx.setLineDash([4,3]); ctx.beginPath(); ctx.moveTo(ax.X(TT),ax.Y(0)); ctx.lineTo(ax.X(TT),ax.Y(200)); ctx.stroke(); ctx.restore();
          var f = cl((TT-290)/130,0,1), st = 2.4 - 1.4*f, n = Math.round(26 + 90*f), stage;
          if (TT>440){ n = Math.max(14, Math.round(116 - (TT-440)*0.4)); st = 1; }
          stage = TT<280 ? 'Recovery (grains still elongated; internal stress relieved)' : TT<=440 ? 'Recrystallisation (new strain-free equiaxed grains)' : 'Grain growth (coarser grains, slightly softer)';
          micro(ctx,590,150,115,{n:n,k:'B',seed:8,stretch:st});
          ctext(ctx,stage.split(' (')[0],590,290,C().fg,13,'center',1);
          ro.innerHTML = '<span class="v2">T</span> = '+TT+' °C → '+stage+' | hardness ≈ <span class="v4">'+hv(TT).toFixed(0)+' HV</span>, elongation ≈ <span class="v3">'+el(TT).toFixed(0)+' %</span>';
        }
        draw();
      }},
      formula:'<div class="eq"><span class="e"><span class="v2">T</span><sub>recrystallisation</sub> ≈ 0.4 <span class="v1">T<sub>m</sub></span> (in kelvin)</span></div><ul class="vars"><li><b class="v2">T</b> annealing temperature</li><li><b class="v1">T<sub>m</sub></b> melting point (K); lower with more cold work &amp; longer time</li><li>Annealing ⇒ <span class="v4">hardness ↓</span>, <span class="v3">ductility ↑</span>, conductivity ↑</li></ul>',
      trap:'<b>Trap:</b> Always convert to kelvin before using 0.4 T<sub>m</sub>. And over-annealing causes grain growth, which <i>lowers</i> strength and gives an “orange peel” surface on formed parts.',
      check:{ q:'Copper brake/fuel tube (T<sub>m</sub> = 1085 °C) is cold drawn to 120 HV and cracks when flared.<br>(a) Estimate its recrystallisation temperature. (b) Describe the microstructural stages during annealing and the effect on flaring.', marks:4,
        steps:['T<sub>m</sub> = 1085 + 273 = 1358 K; T<sub>r</sub> ≈ 0.4 × 1358 = 543 K','T<sub>r</sub> ≈ 543 − 273 = <b>≈ 270 °C</b> (anneal in practice a little above, ~300–500 °C)','Recovery: internal stresses relieved, little hardness change. Recrystallisation: new equiaxed strain-free grains replace elongated cold-worked grains → hardness falls, ductility rises.','Excess temperature/time → grain growth. Annealed tube is ductile enough to flare without cracking.'],
        criteria:[['Kelvin conversion and 0.4 T<sub>m</sub>',1],['Correct T<sub>r</sub> in °C',1],['Recovery/recrystallisation/grain growth described',1],['Links to improved ductility for flaring',1]] } },

    { id:'e2b-t3-3', title:'Justifying non-ferrous metals in transport',
      syllabus:'justify the use of non-ferrous metals in transportation parts and systems based on relevant structure/property relationships',
      intuition:'<p>Non-ferrous metals win where steel’s weaknesses hurt: <b>aluminium</b> and <b>magnesium</b> alloys are light (high strength-to-weight), <b>titanium</b> is strong, light and corrosion-proof, <b>copper</b> conducts electricity, and <b>brasses/bronzes</b> resist corrosion and wear. Compare on the property that matters, often per kilogram.</p>',
      visual:{ init:function(root,H){
        var s = H.svg(root,720,340), g = H.svgEl(s,'g'), c = H.controls(root);
        var mats = [['Mild steel',7850,430,12,1,'chassis, body (cheap, weldable)'],['Al 6061-T6',2700,310,43,4,'wheels, frames, truck trays'],['Al 7075-T6',2810,570,33,3,'aircraft wing spars'],['Copper',8960,220,100,4,'wiring, motor windings'],['70/30 brass',8530,330,28,4,'fittings, radiator tanks'],['Ti-6Al-4V',4430,950,1,5,'jet engine fans, landing gear'],['Mg AZ91',1810,230,12,2,'gearbox housings, seat frames']];
        var props = {rho:['Density (kg m⁻³)',function(m){return m[1];},9000,C().c1],uts:['UTS (MPa)',function(m){return m[2];},1000,C().c4],ss:['Specific strength UTS/ρ (kN·m/kg)',function(m){return m[2]/m[1]*1000;},250,C().c3],cond:['Electrical conductivity (% IACS)',function(m){return m[3];},100,C().c5],corr:['Corrosion resistance (1–5)',function(m){return m[4];},5,C().c6]};
        var tg = H.toggle(c,{label:'Compare by',options:[{value:'rho',label:'Density'},{value:'uts',label:'UTS'},{value:'ss',label:'Specific strength'},{value:'cond',label:'Conductivity'},{value:'corr',label:'Corrosion'}],value:'ss',onChange:draw});
        var ro = H.readout(root);
        function draw(){
          H.clear(g); var p = props[tg.value]; stext(g,360,24,p[0],{a:'middle',c:p[3],s:14,w:600});
          var best = -1, bi = 0; mats.forEach(function(m,i){ var v = p[1](m); if (tg.value==='rho' ? (best<0||v<best) : v>best){ best=v; bi=i; } });
          mats.forEach(function(m,i){ var v = p[1](m), y = 44+i*40, w = v/p[2]*420;
            stext(g,130,y+18,m[0],{a:'end',c:C().fg});
            H.svgEl(g,'rect',{x:140,y:y+4,width:Math.max(2,w),height:22,rx:3,fill:p[3],opacity:i===bi?1:0.55});
            stext(g,146+w,y+20,(tg.value==='ss'?v.toFixed(0):v)+'',{c:C().fg2});
            stext(g,600,y+20,m[5],{c:C().muted,s:10.5,a:'start'}); });
          ro.innerHTML = 'Best for <b>'+p[0]+'</b>: <b>'+mats[bi][0]+'</b>. Justify with <i>property → structure</i>: e.g. Al: FCC, light atoms, protective Al₂O₃ film; Cu: free electrons in FCC lattice → conductivity; Ti: strong HCP/BCC alloy, stable TiO₂ film.';
        }
        draw();
      }},
      formula:'<div class="eq"><span class="e">specific strength = <span class="frac"><span><span class="v4">UTS</span></span><span><span class="v1">ρ</span></span></span></span><span class="e">specific stiffness = <span class="frac"><span>E</span><span><span class="v1">ρ</span></span></span></span></div><ul class="vars"><li><b class="v4">UTS</b> ultimate tensile strength (MPa)</li><li><b class="v1">ρ</b> density (kg m⁻³)</li><li>Units: MPa ÷ kg m⁻³ = kN·m kg⁻¹ (×1000 if MPa = 10⁶ Pa)</li></ul>',
      trap:'<b>Trap:</b> “Aluminium is stronger than steel” is false – it wins on <i>specific</i> strength and corrosion resistance, not absolute strength. Quote the per-mass comparison.',
      check:{ q:'Compare Al 7075-T6 (UTS 570 MPa, ρ = 2810 kg m⁻³) with alloy steel 4340 (UTS 1000 MPa, ρ = 7850 kg m⁻³) for an aircraft wing spar.<br>(a) Calculate the specific strength of each. (b) Justify the choice for the spar.', marks:4,
        steps:['Al: 570 × 10⁶ / 2810 = 2.03 × 10⁵ N·m/kg = <b>203 kN·m/kg</b>','Steel: 1000 × 10⁶ / 7850 = 1.27 × 10⁵ N·m/kg = <b>127 kN·m/kg</b>','Al 7075 has ≈ 1.6 × the specific strength → lighter spar for the same load, reducing fuel use.','Also: good fatigue performance when precipitation hardened, corrosion resistance (often clad); steel kept for compact, very highly loaded parts like landing gear.'],
        criteria:[['Correct Al specific strength with unit',1],['Correct steel specific strength with unit',1],['Comparison drawn from figures',1],['Justification linked to service (weight/fuel, corrosion, fatigue)',1]] } }
    ]});

  /* ============ TOPIC 4: ceramics & glasses ============ */
  T.push({ id:'e2b-t4', title:'Ceramics & glasses',
    iq:'Engineering materials: why are ceramics and glasses chosen for insulation and safety glazing in transport?',
    points:[
    { id:'e2b-t4-1', title:'Ceramics as insulators: structure & properties',
      syllabus:'ceramics and glasses – as an insulation material; structure/property relationships and their application; justify appropriate choices of ceramics used in transportation',
      intuition:'<p>Ceramics like alumina (Al₂O₃) are held together by strong <b>ionic/covalent</b> bonds with no free electrons, so they don’t conduct electricity or heat well, and they survive high temperatures. But the bonds can’t slip, so a tiny flaw under <b>tension</b> runs straight through – they are strong in compression, weak and brittle in tension.</p>',
      visual:{ init:function(root,H){
        var s = H.svg(root,720,340), g = H.svgEl(s,'g'), c = H.controls(root);
        var tg = H.toggle(c,{label:'Load on ceramic bar',options:[{value:'t',label:'Tension'},{value:'c',label:'Compression'}],value:'t',onChange:draw});
        var sl = H.slider(c,{label:'Applied stress <span class="v1">σ</span>',min:0,max:400,step:10,value:150,unit:'MPa',color:C().c1,onInput:draw});
        var ro = H.readout(root);
        H.loop(root,function(t){ draw(t); });
        function draw(t){
          t = t||0; H.clear(g);
          // spark plug
          stext(g,140,22,'Spark plug (section)',{a:'middle',c:C().fg2,w:600});
          H.svgEl(g,'rect',{x:126,y:30,width:28,height:30,fill:'#9aa3b0'});
          H.svgEl(g,'path',{d:'M110,60 L170,60 L170,170 L160,175 L160,250 L120,250 L120,175 L110,170 Z',fill:'#f1f1ec',stroke:'#c8c8c0'});
          for (var k=0;k<5;k++) H.svgEl(g,'line',{x1:110,y1:72+k*18,x2:170,y2:72+k*18,stroke:'#c8c8c0'});
          H.svgEl(g,'rect',{x:95,y:170,width:90,height:90,fill:'#6b7280',stroke:'#9aa3b0'});
          H.svgEl(g,'rect',{x:118,y:175,width:44,height:100,fill:'#f1f1ec'});
          H.svgEl(g,'rect',{x:136,y:40,width:8,height:250,fill:'#c9824a'});
          H.svgEl(g,'path',{d:'M100,260 L100,300 L140,300',fill:'none',stroke:'#9aa3b0','stroke-width':6});
          if (Math.sin(t*12)>0.3) H.svgEl(g,'path',{d:'M140,291 L136,294 L143,296 L139,299',stroke:C().c5,'stroke-width':2,fill:'none'});
          stext(g,185,110,'alumina insulator',{c:C().fg}); stext(g,185,126,'ribs lengthen leakage path',{c:C().muted,s:11});
          stext(g,150,40,'~20–40 kV',{c:C().c5,s:11}); stext(g,190,215,'steel shell (earth)',{c:C().muted,s:11}); stext(g,150,318,'spark gap',{c:C().c5,s:11});
          // bar
          var tens = tg.value==='t', sig = sl.value, fail = tens && sig>=260;
          var bx=400, by=140, bw=260, bh=60;
          stext(g,530,40,'Alumina bar with micro-flaws',{a:'middle',c:C().fg2,w:600});
          if (!fail) H.svgEl(g,'rect',{x:bx,y:by,width:bw,height:bh,fill:'#e8e6dc'});
          else { H.svgEl(g,'path',{d:'M'+bx+','+by+' L'+(bx+120)+','+by+' L'+(bx+128)+','+(by+20)+' L'+(bx+118)+','+(by+40)+' L'+(bx+126)+','+(by+bh)+' L'+bx+','+(by+bh)+'Z',fill:'#e8e6dc',transform:'translate(-14,0)'}); H.svgEl(g,'path',{d:'M'+(bx+120)+','+by+' L'+(bx+bw)+','+by+' L'+(bx+bw)+','+(by+bh)+' L'+(bx+126)+','+(by+bh)+' L'+(bx+118)+','+(by+40)+' L'+(bx+128)+','+(by+20)+'Z',fill:'#e8e6dc',transform:'translate(14,0)'}); }
          var R = rng(3); for (var i=0;i<9;i++){ var fx=bx+20+R()*220, fy=by+8+R()*44, open = tens? 1+sig/40 : 0.4; H.svgEl(g,'ellipse',{cx:fx,cy:fy,rx:1+open*0.6,ry:6,fill:tens && sig>120?C().bad:'#555'}); }
          var len = 20+sig/8;
          if (tens){ H.arrow(g,bx-6,by+bh/2,bx-6-len,by+bh/2,C().tension,3); H.arrow(g,bx+bw+6,by+bh/2,bx+bw+6+len,by+bh/2,C().tension,3); }
          else { H.arrow(g,bx-6-len,by+bh/2,bx-6,by+bh/2,C().compression,3); H.arrow(g,bx+bw+6+len,by+bh/2,bx+bw+6,by+bh/2,C().compression,3); }
          stext(g,530,by+bh+30,fail?'FRACTURE – crack ran from largest flaw':(tens?'flaws open (stress concentration)':'flaws pushed closed'),{a:'middle',c:fail?C().bad:C().fg2,w:600});
          var lim = tens?260:2600;
          H.svgEl(g,'rect',{x:420,y:270,width:220,height:14,fill:'#1b2433'}); H.svgEl(g,'rect',{x:420,y:270,width:Math.min(220,220*sig/lim),height:14,fill:fail?C().bad:(tens?C().tension:C().compression)});
          stext(g,530,300,'σ / strength = '+(sig/lim*100).toFixed(0)+' %',{a:'middle',c:C().fg2,s:11});
          ro.innerHTML = '<span class="v1">σ</span> = '+sig+' MPa in '+(tens?'tension':'compression')+' | alumina strength ≈ '+(tens?'260 MPa tension':'2600 MPa compression')+' | resistivity ≈ 10¹⁴ Ω·m, melting point 2050 °C, hard & wear resistant';
        }
      }},
      formula:'<div class="eq"><span class="e">σ<sub>compressive</sub> ≈ 10 × σ<sub>tensile</sub></span><span class="e">ionic/covalent bonds ⇒ no free e⁻ ⇒ insulator</span></div><ul class="vars"><li><b class="v1">σ</b> applied stress (MPa)</li><li>Uses: spark plug insulators, catalytic-converter substrates (cordierite), brake/clutch friction materials, thermal barrier coatings on turbine blades, sensors</li></ul>',
      trap:'<b>Trap:</b> Ceramics are brittle because dislocations cannot move (directional/ionic bonds) – not because they are “weak”. Always state <i>tension</i> vs <i>compression</i> when commenting on strength.',
      check:{ q:'A spark plug insulator is made from alumina (Al₂O₃). Data: resistivity 10¹⁴ Ω·m, melting point 2050 °C, compressive strength 2600 MPa, tensile strength 260 MPa, thermal shock resistance moderate.<br>(a) Justify alumina for this application using structure/property relationships. (b) Identify one design feature that reduces failure risk.', marks:4,
        steps:['Strong ionic/covalent bonds with no free electrons → excellent electrical insulator, withstands 20–40 kV without breakdown.','High melting point and chemical stability → survives combustion temperatures and corrosive gases.','Very high compressive strength: the insulator is held in compression by the crimped steel shell; low tensile strength (brittle) is therefore not exposed.','Design feature: ribs on the insulator lengthen the surface leakage path (prevents flashover); shell crimping keeps ceramic in compression; rounded shapes avoid stress concentrations.'],
        criteria:[['Insulation linked to bonding/no free electrons',1],['High-temperature performance justified',1],['Compression vs tension (brittleness) addressed',1],['Valid design feature',1]] } },

    { id:'e2b-t4-2', title:'Glass: laminated vs toughened (heat treated)',
      syllabus:'ceramics and glasses – laminating and heat treatment of glass; justify appropriate choices of glasses used in transportation',
      intuition:'<p>Glass breaks from surface flaws under tension. <b>Toughening</b> blasts the hot surface with cold air so it sets first; as the core cools and shrinks it pulls the skin into <b>compression</b> – a load must overcome that before cracks can open, and when it does fail it shatters into small blunt cubes. <b>Laminating</b> glues two sheets to a PVB plastic interlayer so broken glass stays stuck in place.</p>',
      visual:{ init:function(root,H){
        var s = H.svg(root,720,340), g = H.svgEl(s,'g'), c = H.controls(root);
        var tg = H.toggle(c,{label:'Glass',options:[{value:'an',label:'Annealed (float)'},{value:'to',label:'Toughened'},{value:'la',label:'Laminated'}],value:'to',onChange:function(){ hit=false; draw(); }});
        var hit = false; H.button(c,'Strike pane',function(){ hit=true; draw(); }); H.button(c,'Reset',function(){ hit=false; draw(); });
        var ro = H.readout(root);
        function draw(){
          H.clear(g); var p = tg.value, px=30, py=40, pw=360, ph=250, ix=px+250, iy=py+90;
          H.svgEl(g,'rect',{x:px,y:py,width:pw,height:ph,fill:'#9cc9e6',opacity:0.22,stroke:'#9cc9e6'});
          stext(g,px+pw/2,py-10,{an:'Annealed float glass',to:'Toughened (tempered) glass – side/rear windows',la:'Laminated glass – windscreen'}[p],{a:'middle',c:C().fg2,w:600});
          if (hit){
            var R = rng(42), i;
            if (p==='an'){ for (i=0;i<9;i++){ var a=i/9*2*Math.PI+R()*0.4, L=180+R()*120; var d='M'+ix+','+iy; var x=ix,y=iy; for (var k=1;k<=5;k++){ x=ix+Math.cos(a+(R()-0.5)*0.2)*L*k/5; y=iy+Math.sin(a+(R()-0.5)*0.2)*L*k/5; d+=' L'+x+','+y; } H.svgEl(g,'path',{d:d,stroke:'#e9f4ff','stroke-width':1.6,fill:'none'}); }
              for (i=0;i<3;i++){ H.svgEl(g,'circle',{cx:ix,cy:iy,r:30+i*45,fill:'none',stroke:'#e9f4ff','stroke-width':1,opacity:0.6,'stroke-dasharray':'20 30'}); }
              H.svgEl(g,'polygon',{points:(ix-40)+','+(py+ph)+' '+(ix-10)+','+(py+ph+40)+' '+(ix+30)+','+(py+ph+20),fill:'#9cc9e6',opacity:0.6}); stext(g,px+10,py+ph+30,'long sharp shards fall out → laceration hazard',{c:C().bad,s:11});
            } else if (p==='to'){ var cs=11; for (var xx=px; xx<px+pw; xx+=cs) H.svgEl(g,'path',{d:'M'+xx+','+py+' '+Array.apply(null,Array(24)).map(function(_,j){ return 'L'+(xx+(R()-0.5)*5)+','+(py+(j+1)*ph/24); }).join(' '),stroke:'#e9f4ff','stroke-width':0.8,fill:'none'});
              for (var yy=py; yy<py+ph; yy+=cs) H.svgEl(g,'path',{d:'M'+px+','+yy+' '+Array.apply(null,Array(32)).map(function(_,j){ return 'L'+(px+(j+1)*pw/32)+','+(yy+(R()-0.5)*5); }).join(' '),stroke:'#e9f4ff','stroke-width':0.8,fill:'none'});
              stext(g,px+10,py+ph+30,'whole pane dices into small blunt cubes',{c:C().good,s:11});
            } else { for (i=0;i<14;i++){ var a2=i/14*2*Math.PI+R()*0.3, L2=60+R()*70; H.svgEl(g,'line',{x1:ix,y1:iy,x2:ix+Math.cos(a2)*L2,y2:iy+Math.sin(a2)*L2,stroke:'#e9f4ff','stroke-width':1.2}); }
              for (i=1;i<=4;i++) H.svgEl(g,'circle',{cx:ix,cy:iy,r:i*24,fill:'none',stroke:'#e9f4ff','stroke-width':0.9});
              stext(g,px+10,py+ph+30,'spider-web crack; fragments held by PVB, pane stays in frame',{c:C().good,s:11}); }
            H.svgEl(g,'circle',{cx:ix,cy:iy,r:5,fill:C().c4});
          }
          // stress profile through thickness / layup
          var sx=470, sy=60, sh=200, sw=220, mid=sx+sw/2;
          stext(g,mid,sy-14,p==='la'?'Cross-section':'Residual stress through thickness',{a:'middle',c:C().fg2,w:600});
          if (p==='la'){ H.svgEl(g,'rect',{x:mid-60,y:sy,width:40,height:sh,fill:'#9cc9e6',opacity:0.4,stroke:'#9cc9e6'}); H.svgEl(g,'rect',{x:mid-20,y:sy,width:10,height:sh,fill:C().c5,opacity:0.8}); H.svgEl(g,'rect',{x:mid-10,y:sy,width:40,height:sh,fill:'#9cc9e6',opacity:0.4,stroke:'#9cc9e6'});
            stext(g,mid-15,sy+sh+20,'glass | PVB 0.76 mm | glass',{a:'middle',c:C().c5,s:11}); }
          else {
            H.svgEl(g,'line',{x1:mid,y1:sy,x2:mid,y2:sy+sh,stroke:C().muted}); H.svgEl(g,'line',{x1:sx,y1:sy,x2:sx+sw,y2:sy,stroke:C().line2}); H.svgEl(g,'line',{x1:sx,y1:sy+sh,x2:sx+sw,y2:sy+sh,stroke:C().line2});
            if (p==='to'){ var d2='M'+mid+','+sy; for (var z=0; z<=1.0001; z+=0.05){ var st = 100*(1-3*Math.pow(2*z-1,2))/2; d2 += ' L'+(mid + st*1.1)+','+(sy+z*sh); } d2 += ' L'+mid+','+(sy+sh)+' Z';
              H.svgEl(g,'path',{d:d2,fill:'rgba(120,160,255,0.15)',stroke:C().fg2});
              stext(g,mid-70,sy+14,'compression −100 MPa',{c:C().compression,s:11,a:'middle'}); stext(g,mid+60,sy+sh/2,'tension +50',{c:C().tension,s:11,a:'middle'}); stext(g,mid-70,sy+sh-6,'compression',{c:C().compression,s:11,a:'middle'}); }
            else stext(g,mid,sy+sh/2,'≈ 0 (stress-free)',{a:'middle',c:C().fg2});
            stext(g,mid,sy+sh+20,'surface ↕ thickness ↕ surface',{a:'middle',c:C().muted,s:11});
          }
          ro.innerHTML = {an:'Annealed: slowly cooled, stress-free; fails at low surface tensile stress (~40–50 MPa) into dangerous shards.',
            to:'Toughened: heated ~620–650 °C then air-quenched → surface compression ≈ 100 MPa; ~3–5× stronger in bending; cannot be cut after toughening.',
            la:'Laminated: two plies bonded to PVB under heat & pressure; cracks but stays intact – keeps occupants in, resists penetration, preserves some visibility. Required for windscreens.'}[p];
        }
        draw();
      }},
      formula:'<div class="eq"><span class="e">σ<sub>surface</sub> = <span class="v1">σ<sub>applied</sub></span> − <span class="vc">σ<sub>residual comp.</sub></span></span><span class="e">fracture when σ<sub>surface</sub> &gt; σ<sub>glass</sub></span></div><ul class="vars"><li><b class="v1">σ<sub>applied</sub></b> bending (tensile) stress at surface</li><li><b class="vc">σ<sub>residual</sub></b> quench-induced compression (~100 MPa)</li><li><b>PVB</b> polyvinyl butyral interlayer – tough, adhesive, UV filtering</li></ul>',
      trap:'<b>Trap:</b> Toughened glass is not “unbreakable” – an edge chip or stone strike on the tension core shatters the whole pane. Windscreens are <i>laminated</i> (not toughened) so the driver keeps visibility and occupants are retained.',
      check:{ q:'Annealed glass fails when surface tensile stress reaches 50 MPa. Toughening introduces a surface residual compressive stress of 100 MPa.<br>(a) Calculate the maximum applied bending surface stress for each glass. (b) Explain why a car uses laminated glass for the windscreen but toughened glass for side windows.', marks:4,
        steps:['Annealed: applied stress limit = <b>50 MPa</b>.','Toughened: applied stress must first cancel 100 MPa compression → limit = 100 + 50 = <b>150 MPa</b> (3× annealed).','Windscreen: laminated – when struck it cracks but the PVB interlayer holds fragments, keeping visibility, preventing ejection and supporting airbag deployment/roof strength.','Side windows: toughened – strong, cheaper, breaks into small blunt fragments that allow emergency egress.'],
        criteria:[['Annealed limit',1],['Toughened limit with reasoning (150 MPa)',1],['Laminated windscreen justified',1],['Toughened side windows justified',1]] } }
    ]});

  /* ============ TOPIC 5: polymers ============ */
  T.push({ id:'e2b-t5', title:'Polymers, textiles & materials selection',
    iq:'Engineering materials: how do polymer structure and processing suit transport components, and how are materials selected overall?',
    points:[
    { id:'e2b-t5-1', title:'Thermosoftening polymers & engineering textiles',
      syllabus:'thermo softening polymers; engineering textiles; structure/property relationships and application',
      intuition:'<p>A thermosoftening (thermoplastic) polymer is a tangle of long chains held together only by weak forces between chains – no cross-links. Heat lets the chains slide (rubbery above T<sub>g</sub>, molten above T<sub>m</sub>), so it can be re-melted and moulded. Line the chains up into fibres and the strong backbone bonds carry the load – that is why aramid and nylon textiles are so strong.</p>',
      visual:{ init:function(root,H){
        var cv = H.canvas(root,720,340), ctx = cv.ctx, c = H.controls(root);
        var P = {pp:{n:'Polypropylene (PP)',tg:-10,tm:165,cr:true},pmma:{n:'Acrylic (PMMA)',tg:105,tm:null,cr:false},pa:{n:'Nylon 6,6 (PA66)',tg:50,tm:265,cr:true},ar:{n:'Aramid fibre (Kevlar)',tg:null,tm:null,cr:true}};
        var tg = H.toggle(c,{label:'Polymer',options:[{value:'pp',label:'PP'},{value:'pmma',label:'PMMA'},{value:'pa',label:'Nylon'},{value:'ar',label:'Aramid fibre'}],value:'pp',onChange:gen});
        var sT = H.slider(c,{label:'Temperature <span class="v2">T</span>',min:-50,max:300,step:5,value:20,unit:'°C',color:C().c2});
        var ro = H.readout(root); var chains = [];
        function gen(){ var R = rng(77); chains = []; var al = tg.value==='ar';
          for (var k=0;k<9;k++){ var pts=[], x=60+R()*560, y=40+R()*240, a=R()*6.28; for (var i=0;i<40;i++){ if (al){ pts.push([40+i*16, 40+k*30]); } else { a += (R()-0.5)*1.4; x = cl(x+Math.cos(a)*14,30,690); y = cl(y+Math.sin(a)*14,20,300); pts.push([x,y]); } } chains.push({p:pts,ph:R()*6}); } }
        gen();
        H.loop(root,function(t,dt){
          cv.clear(); var m = P[tg.value], T = sT.value, state, amp, col2;
          if (tg.value==='ar'){ state='Highly aligned, crystalline fibre: strong covalent backbone along fibre + H-bonds between chains; decomposes (~500 °C) rather than melting'; amp=0.3; }
          else if (m.tm!==null && T>=m.tm){ state='Melt (viscous liquid) – can be extruded/moulded'; amp=5; }
          else if (m.tm===null && T>=m.tg+60){ state='Soft viscous (amorphous – no sharp melting point) – thermoformable'; amp=4; }
          else if (T>=m.tg){ state='Above T<sub>g</sub>: rubbery/leathery – tough, flexible'; amp=1.8; }
          else { state='Below T<sub>g</sub>: glassy – rigid, can be brittle'; amp=0.4; }
          // crystalline lamella
          if (m.cr && tg.value!=='ar' && !(m.tm!==null && T>=m.tm)){ ctx.strokeStyle='rgba(255,212,59,0.55)'; ctx.lineWidth=2; for (var q=0;q<10;q++){ ctx.beginPath(); ctx.moveTo(470+q*8,90); ctx.lineTo(470+q*8,180); ctx.stroke(); } ctext(ctx,'crystalline region',510,82,C().c5,11,'center'); }
          chains.forEach(function(ch,k){ ctx.strokeStyle = ['#5ab0ff','#63e6be','#f783ac','#ffa94d','#b197fc','#9aa3b0','#5ab0ff','#63e6be','#f783ac'][k]; ctx.lineWidth=2.2; ctx.beginPath();
            ch.p.forEach(function(p,i){ var jx = amp*Math.sin(t*3+i*0.9+ch.ph)*2, jy = amp*Math.cos(t*2.6+i*1.3+ch.ph)*2; var drift = amp>3 ? Math.sin(t*0.4+ch.ph)*amp*4 : 0; if (i) ctx.lineTo(p[0]+jx+drift,p[1]+jy); else ctx.moveTo(p[0]+jx+drift,p[1]+jy); }); ctx.stroke(); });
          if (tg.value==='ar'){ ctx.strokeStyle='rgba(255,255,255,0.35)'; ctx.setLineDash([2,3]); for (var k2=0;k2<8;k2++) for (var i2=0;i2<40;i2+=3){ ctx.beginPath(); ctx.moveTo(44+i2*16,44+k2*30); ctx.lineTo(44+i2*16,66+k2*30); ctx.stroke(); } ctx.setLineDash([]); ctext(ctx,'H-bonds between aligned chains',360,318,C().fg2,12,'center'); }
          ro.innerHTML = '<b>'+m.n+'</b>'+(m.tg!==null?' | T<sub>g</sub> = '+m.tg+' °C':'')+(m.tm!==null?' | T<sub>m</sub> = '+m.tm+' °C':'')+' | at <span class="v2">'+T+' °C</span>: '+state;
        });
      }},
      formula:'<div class="eq"><span class="e">chains + weak inter-chain forces (no cross-links) ⇒ re-mouldable</span><span class="e"><span class="v2">T</span> &lt; T<sub>g</sub>: glassy &nbsp;|&nbsp; T<sub>g</sub> – T<sub>m</sub>: rubbery &nbsp;|&nbsp; &gt; T<sub>m</sub>: melt</span></div><ul class="vars"><li>Crystallinity ↑ ⇒ stiffness, strength, chemical resistance ↑</li><li><b>PP</b> bumpers, battery cases; <b>ABS</b> dashboards; <b>PC</b> headlamp lenses; <b>PA</b> intake manifolds, gears</li><li><b>Textiles</b>: polyester/nylon seat belts, nylon 6,6 airbags, aramid &amp; polyester tyre cords, Kevlar brake pads, upholstery</li></ul>',
      trap:'<b>Trap:</b> Thermosoftening ≠ thermosetting. Thermosets (epoxy, phenolics) have covalent <i>cross-links</i> and char instead of softening, so they cannot be re-melted or recycled by melting.',
      check:{ q:'Data: PP (T<sub>g</sub> −10 °C, low density 905 kg m⁻³, good impact toughness, chemical resistance); PMMA (T<sub>g</sub> 105 °C, transparent, brittle). <br>(a) Explain why PP is suitable for a car bumper fascia operating from −5 °C to 60 °C. (b) Explain why seat belts use woven polyester (PET) fibre rather than moulded PP.', marks:4,
        steps:['Service range is above PP’s T<sub>g</sub> (−10 °C), so the amorphous regions are rubbery → tough and impact absorbing, not brittle.','Thermosoftening → can be injection moulded into large complex shapes; low density reduces mass; resists fuels/road salts; recyclable.','Seat belt: drawn PET fibres have highly aligned, crystalline chains → the covalent backbone carries load → very high tensile strength and controlled elongation (energy absorption).','Weaving gives flexibility and abrasion resistance; moulded PP has random chains, much lower strength and would creep.'],
        criteria:[['Relates T<sub>g</sub> to service temperature',1],['Additional valid PP justification (processing/density/chemical)',1],['Chain alignment in fibres explained',1],['Textile property link (strength/flexibility/abrasion)',1]] } },

    { id:'e2b-t5-2', title:'Polymer processing: extrusion, injection & blow moulding',
      syllabus:'polymers – manufacturing processes: extrusion, injection moulding, blow moulding',
      intuition:'<p>All three start the same way: plastic pellets fall from a hopper into a heated barrel where a rotating screw melts and pushes them forward. <b>Extrusion</b> forces the melt continuously through a shaped die (pipe, trim). <b>Injection moulding</b> shoots a measured shot into a closed mould (dashboards). <b>Blow moulding</b> inflates a hot tube (parison) against a hollow mould (fuel tanks, bottles).</p>',
      visual:{ init:function(root,H){
        var cv = H.canvas(root,720,320), ctx = cv.ctx, c = H.controls(root);
        var tg = H.toggle(c,{label:'Process',options:[{value:'ex',label:'Extrusion'},{value:'im',label:'Injection moulding'},{value:'bm',label:'Blow moulding'}],value:'im'});
        var ro = H.readout(root);
        H.loop(root,function(t){
          cv.clear(); var p = tg.value, bx=40, by=150, bw=360, bh=50;
          // hopper
          ctx.fillStyle='#3a4458'; ctx.beginPath(); ctx.moveTo(70,60); ctx.lineTo(130,60); ctx.lineTo(110,by-bh/2); ctx.lineTo(90,by-bh/2); ctx.fill();
          var R = rng(3); ctx.fillStyle='#ffd43b'; for (var i=0;i<18;i++){ ctx.beginPath(); ctx.arc(78+R()*44, 66+((R()*60+t*20)%60), 3, 0, 7); ctx.fill(); }
          ctext(ctx,'hopper (pellets)',100,52,C().fg2,11,'center');
          // barrel
          ctx.fillStyle='#2a3344'; ctx.fillRect(bx,by-bh/2,bw,bh);
          for (var h=0;h<4;h++){ ctx.fillStyle='#c0392b'; ctx.fillRect(bx+120+h*60,by-bh/2-8,40,6); ctx.fillRect(bx+120+h*60,by+bh/2+2,40,6); }
          ctext(ctx,'heater bands',bx+230,by-bh/2-14,C().bad,11,'center');
          var grad = ctx.createLinearGradient(bx,0,bx+bw,0); grad.addColorStop(0,'#ffd43b'); grad.addColorStop(1,'#ff8a3d'); ctx.fillStyle=grad; ctx.fillRect(bx+40,by-bh/2+8,bw-40,bh-16);
          ctx.strokeStyle='#cfd5de'; ctx.lineWidth=2; ctx.beginPath(); for (var x=bx+40;x<bx+bw;x+=2){ var y = by + Math.sin((x-t*60)/10)*(bh/2-10); if (x===bx+40) ctx.moveTo(x,y); else ctx.lineTo(x,y);} ctx.stroke();
          ctx.fillStyle='#9aa3b0'; ctx.fillRect(bx-20,by-6,60,12); ctext(ctx,'rotating screw',bx+150,by+bh/2+24,C().fg2,11,'center');
          var ex = bx+bw, phase='', cyc;
          if (p==='ex'){
            ctx.fillStyle='#5b6270'; ctx.fillRect(ex,by-bh/2,20,bh); ctx.fillStyle='#ff8a3d'; ctx.fillRect(ex,by-10,20,20);
            var L = 250; ctx.fillStyle='#ff9f5a'; ctx.fillRect(ex+20,by-12,L,24); ctx.fillStyle='#0f141d'; ctx.fillRect(ex+20,by-5,L,10);
            ctx.fillStyle='rgba(90,176,255,0.25)'; ctx.fillRect(ex+120,by-40,140,80); ctext(ctx,'cooling bath',ex+190,by+56,C().c1,11,'center');
            ctx.fillStyle='#ffffff'; for (var k=0;k<6;k++){ ctx.fillRect(ex+20+((t*40+k*45)%L),by-12,2,24); }
            ctext(ctx,'die → continuous profile (tube)',ex+120,by-50,C().fg2,12,'center');
            phase='Continuous: melt forced through die, sized and cooled, cut to length. Products: fuel & brake lines, window seals, wiring insulation, pipe.';
          } else if (p==='im'){
            cyc = (t%6)/6; var mx = ex+40, open = cyc>0.75 ? Math.min(1,(cyc-0.75)/0.1)*40 : 0;
            ctx.fillStyle='#5b6270'; ctx.fillRect(ex,by-8,40,16); ctx.fillRect(mx,by-90,40,180); ctx.fillRect(mx+40+open,by-90,40,180);
            ctx.fillStyle='#0f141d'; ctx.fillRect(mx+28,by-60,24,120);
            var fill = cyc<0.4 ? cyc/0.4 : 1; if (cyc<0.85){ ctx.fillStyle = cyc<0.4?'#ff8a3d':(cyc<0.75?'#d08a4a':'#c9a26a'); ctx.fillRect(mx+28+(open?open:0)*0,by+60-120*fill,24,120*fill); }
            if (cyc>=0.85){ ctx.fillStyle='#c9a26a'; ctx.fillRect(mx+60, by+60+(cyc-0.85)*600, 24, 120); }
            phase = cyc<0.4?'1. Inject: screw rams forward, melt fills cavity under high pressure':(cyc<0.75?'2. Hold & cool: packing pressure, part solidifies':(cyc<0.85?'3. Mould opens':'4. Ejector pins push part out – cycle repeats'));
            ctext(ctx,'mould (two halves)',mx+40,by-100,C().fg2,11,'center');
            phase += '. Products: dashboards, door handles, light housings, fan blades – complex shapes, high volume.';
          } else {
            cyc = (t%6)/6; var mx2 = ex+120, close = cyc<0.25 ? 0 : 1, inflate = cyc<0.3?0:Math.min(1,(cyc-0.3)/0.25);
            ctx.fillStyle='#5b6270'; ctx.fillRect(ex,by-8,60,16); ctx.fillRect(ex+60,by-30,30,60);
            var parL = Math.min(1,cyc/0.25)*160;
            var mw = 70; ctx.fillStyle='#5b6270'; ctx.fillRect(mx2-mw-(close?0:40),by-10,30,190); ctx.fillRect(mx2+mw-30+(close?0:40),by-10,30,190);
            var r2 = 10 + inflate*(mw-40);
            if (cyc<0.85){ ctx.fillStyle='#ff9f5a'; ctx.fillRect(mx2-r2,by+20,2*r2,Math.max(parL,10)); }
            if (inflate>0 && cyc<0.85) H.ctxArrow(ctx,mx2,by-20,mx2,by+60,C().c1,3);
            if (cyc>=0.85){ ctx.fillStyle='#d6b98a'; ctx.fillRect(mx2+140,by+20,2*(mw-30),160); }
            ctext(ctx,'parison + air',mx2,by-30,C().c1,11,'center');
            phase = cyc<0.25?'1. Extrude hot hollow parison':(cyc<0.3?'2. Mould closes, pinching base':(cyc<0.85?'3. Compressed air inflates parison against mould walls, cools':'4. Mould opens, hollow part ejected'));
            phase += '. Products: fuel tanks (HDPE), washer-fluid & coolant reservoirs, air ducts.';
          }
          ro.innerHTML = phase;
        });
      }},
      formula:'<div class="eq"><span class="e">output rate = <span class="frac"><span>3600 × <span class="v1">n</span><sub>cavities</sub></span><span><span class="v2">t</span><sub>cycle</sub></span></span></span><span class="e">m = <span class="v3">ρ</span>V</span></div><ul class="vars"><li><b class="v1">n</b> parts per cycle (cavities)</li><li><b class="v2">t</b> cycle time (s)</li><li><b class="v3">ρ</b> polymer density</li><li>Extrusion = continuous constant section; injection = solid complex shapes; blow = hollow</li></ul>',
      trap:'<b>Trap:</b> Don’t say a fuel tank is injection moulded – it is hollow and seamless, so it is <i>blow</i> moulded (often multilayer HDPE with a barrier layer). Match the process to the geometry.',
      check:{ q:'An ABS mirror housing has a volume of 120 cm³ (ρ<sub>ABS</sub> = 1.05 g cm⁻³). It is injection moulded in a 2-cavity mould with a 40 s cycle.<br>(a) Calculate the mass of one housing. (b) Calculate the hourly output and ABS consumed per hour. (c) Explain why injection moulding suits this part.', marks:4,
        steps:['m = ρV = 1.05 × 120 = <b>126 g</b>','Cycles per hour = 3600/40 = 90 → output = 90 × 2 = <b>180 housings/h</b>','ABS used = 180 × 126 g = 22 680 g ≈ <b>22.7 kg/h</b> (plus sprue/runner)','Complex 3D shape with clips/bosses produced in one step, accurate, good surface finish, high volume justifies mould cost.'],
        criteria:[['Correct mass',1],['Correct hourly output',1],['Correct material consumption',1],['Valid process justification',1]] } },

    { id:'e2b-t5-3', title:'Selecting materials for transport parts',
      syllabus:'explain the properties, uses, testing and appropriateness of materials used in transportation',
      intuition:'<p>Good material selection is a chain: <b>what the part must do</b> → <b>which properties</b> that demands → <b>which material/structure</b> gives them → <b>how it is processed and tested</b>. Pick a part and see how the candidates score.</p>',
      visual:{ init:function(root,H){
        var s = H.svg(root,720,340), g = H.svgEl(s,'g'), c = H.controls(root);
        var parts = {
          bike:{n:'Bicycle frame',req:['stiffness/mass','fatigue','corrosion','cost'],m:[['Chromoly steel',[3,4,2,4]],['Al 6061-T6',[3,3,4,4]],['CFRP composite',[5,4,5,2]],['Ti-3Al-2.5V',[3,5,5,1]]],test:'fatigue testing, tensile test, ultrasonic (NDT) for CFRP'},
          disc:{n:'Brake disc',req:['heat capacity','wear','thermal shock','damping'],m:[['Grey cast iron',[4,4,4,5]],['Carbon-ceramic',[5,5,5,3]],['Al alloy',[2,1,3,2]],['Mild steel',[4,3,3,2]]],test:'hardness test, thermal cycling, dyno'},
          screen:{n:'Windscreen',req:['transparency','retention','scratch res.','impact'],m:[['Laminated glass',[5,5,4,4]],['Toughened glass',[5,1,4,4]],['Polycarbonate',[4,4,1,5]],['Annealed glass',[5,0,4,1]]],test:'impact (ball/headform) test, optical test'},
          bumper:{n:'Bumper fascia',req:['impact toughness','mouldability','mass','cost'],m:[['PP (talc filled)',[5,5,5,5]],['ABS',[3,5,4,4]],['Mild steel',[3,1,1,4]],['GFRP',[3,3,4,2]]],test:'pendulum/impact test, low-temperature impact'},
          wire:{n:'Wiring loom',req:['conductivity','ductility','mass','cost'],m:[['Copper + PVC',[5,5,2,3]],['Aluminium + PVC',[3,4,5,5]],['Steel',[1,3,1,5]],['Brass',[2,4,2,3]]],test:'resistance, flex/bend test'}
        };
        var tg = H.toggle(c,{label:'Part',options:[{value:'bike',label:'Bike frame'},{value:'disc',label:'Brake disc'},{value:'screen',label:'Windscreen'},{value:'bumper',label:'Bumper'},{value:'wire',label:'Wiring'}],value:'bike',onChange:draw});
        var ro = H.readout(root);
        function draw(){
          H.clear(g); var P = parts[tg.value], cols=[C().c1,C().c2,C().c3,C().c4];
          stext(g,360,22,P.n+' – candidate scores (0–5)',{a:'middle',c:C().fg,w:600,s:14});
          P.req.forEach(function(r,j){ stext(g,210+j*120,52,r,{a:'middle',c:cols[j],s:12,w:600}); });
          var best=-1,bi=0; P.m.forEach(function(m,i){ var tot = m[1].reduce(function(a,b){return a+b;},0); if (tot>best){best=tot;bi=i;} });
          P.m.forEach(function(m,i){ var y = 70+i*60; var tot = m[1].reduce(function(a,b){return a+b;},0);
            H.svgEl(g,'rect',{x:10,y:y,width:700,height:50,rx:6,fill:i===bi?'rgba(99,230,190,0.08)':'none',stroke:i===bi?C().good:C().line});
            stext(g,20,y+30,m[0],{c:C().fg,w:i===bi?600:400});
            m[1].forEach(function(v,j){ for (var k=0;k<5;k++) H.svgEl(g,'rect',{x:166+j*120+k*18,y:y+18,width:14,height:14,rx:2,fill:k<v?cols[j]:'#1b2433'}); });
            stext(g,690,y+30,tot+'/20',{a:'end',c:i===bi?C().good:C().fg2,w:600}); });
          ro.innerHTML = 'Highest overall: <b>'+P.m[bi][0]+'</b> – but the weighting of requirements (e.g. cost vs mass) can change the choice. Typical tests: '+P.test+'.';
        }
        draw();
      }},
      formula:'<div class="eq"><span class="e">function → <span class="v1">properties</span> → <span class="v3">structure</span> → <span class="v2">process</span> → <span class="v4">test</span></span><span class="e">specific stiffness = E / ρ</span></div><ul class="vars"><li><b class="v1">properties</b>: mechanical, physical, chemical</li><li><b class="v3">structure</b>: bonding, grains, phases, chains</li><li><b class="v4">test</b>: tensile, hardness, impact, fatigue, NDT (dye penetrant, ultrasonic, X-ray)</li></ul>',
      trap:'<b>Trap:</b> “Appropriateness” questions need trade-offs – mention at least one disadvantage (cost, recyclability, joining, corrosion) of the chosen material, not just its advantages.',
      check:{ q:'For a bicycle frame tube: steel E = 200 GPa, ρ = 7850 kg m⁻³; Al alloy E = 70 GPa, ρ = 2700 kg m⁻³; CFRP E = 150 GPa, ρ = 1600 kg m⁻³.<br>(a) Calculate the specific stiffness of each. (b) Recommend a material for a racing frame and identify one disadvantage and one appropriate test.', marks:5,
        steps:['Steel: 200 × 10⁹ / 7850 = <b>25.5 MN·m/kg</b>','Al: 70 × 10⁹ / 2700 = <b>25.9 MN·m/kg</b>','CFRP: 150 × 10⁹ / 1600 = <b>93.8 MN·m/kg</b>','Recommend CFRP: ≈ 3.7× the specific stiffness → stiff, very light frame; fibres can be oriented to load paths; corrosion-free.','Disadvantage: expensive, brittle under impact, difficult to repair/recycle. Test: ultrasonic/NDT inspection for delamination, or fatigue testing.'],
        criteria:[['Steel specific stiffness',1],['Al specific stiffness',1],['CFRP specific stiffness',1],['Recommendation justified with values',1],['Disadvantage and appropriate test',1]] } }
    ]});
})();
(function(){
  var E = window.__e2b, C = E.C, T = E.T, micro = E.micro, cbars = E.cbars, ctext = E.ctext, stext = E.stext, rng = E.rng, cl = E.cl;

  /* ============ TOPIC 6: electricity / electronics ============ */
  T.push({ id:'e2b-t6', title:'Electrical power, circuits & motors',
    iq:'Engineering electricity/electronics: how is electrical energy generated, distributed, controlled and used safely in transport systems?',
    points:[
    { id:'e2b-t6-1', title:'Power generation, distribution & transport systems',
      syllabus:'power generation/distribution; electrical energy and power; identify the electrical systems used in the transport industry; describe current transmission',
      intuition:'<p>Power stations generate AC at ~20 kV, then transformers <b>step it up</b> to 132–500 kV. For the same power P = VI, a higher voltage means a much smaller current, and line losses go as <b>I²R</b> – so losses fall with the square of the voltage. Substations step it down again for homes and for traction supplies like Sydney Trains’ 1500 V DC overhead.</p>',
      visual:{ init:function(root,H){
        var s = H.svg(root,720,320), g = H.svgEl(s,'g'), c = H.controls(root);
        var sv = H.slider(c,{label:'Transmission voltage <span class="v1">V</span>',min:11,max:500,step:1,value:132,unit:'kV',color:C().c1});
        var sp = H.slider(c,{label:'Power sent <span class="v3">P</span>',min:10,max:200,step:5,value:50,unit:'MW',color:C().c3});
        var R = 4.0; var ro = H.readout(root);
        var gd = H.svgEl(s,'g'), key = '', V, P, I, loss, pct;
        H.loop(root,function(t){
          var k2 = sv.value+'|'+sp.value;
          if (k2!==key){ key = k2; H.clear(g); V = sv.value*1e3; P = sp.value*1e6; I = P/V; loss = I*I*R; pct = loss/P*100;
          var nodes = [[60,'Power station','~20 kV AC'],[180,'Step-up','transformer'],[380,'HV lines','R = 4.0 Ω'],[560,'Substation','step-down'],[670,'Users','230/400 V AC']];
          H.svgEl(g,'line',{x1:60,y1:150,x2:670,y2:150,stroke:C().line2,'stroke-width':2});
          H.svgEl(g,'path',{d:'M220,150 L540,150',stroke:pct>10?C().bad:C().c2,'stroke-width':2+Math.min(14,I/400),opacity:0.85});
          nodes.forEach(function(n){ H.svgEl(g,'rect',{x:n[0]-38,y:120,width:76,height:60,rx:8,fill:'#1b2433',stroke:C().line2}); stext(g,n[0],105,n[1],{a:'middle',c:C().fg,s:12,w:600}); stext(g,n[0],200,n[2],{a:'middle',c:C().muted,s:11}); });
          [180,560].forEach(function(x){ H.svgEl(g,'circle',{cx:x-8,cy:150,r:12,fill:'none',stroke:C().fg2,'stroke-width':2}); H.svgEl(g,'circle',{cx:x+8,cy:150,r:12,fill:'none',stroke:C().fg2,'stroke-width':2}); });
          stext(g,380,240,'I = P/V = '+H.fmt(I,3)+' A',{a:'middle',c:C().c2,s:14,w:600});
          stext(g,380,264,'P_loss = I²R = '+(loss>=1e6?H.fmt(loss/1e6,3)+' MW':H.fmt(loss/1e3,3)+' kW')+'  ('+(pct>100?'> 100 % – impossible':H.fmt(pct,3)+' %')+')',{a:'middle',c:pct>10?C().bad:C().fg,s:13});
          stext(g,20,300,'Transport supplies: Sydney Trains 1500 V DC overhead · light rail 750 V DC · EV packs 400–800 V DC · car 12 V DC (alternator → rectifier)',{c:C().muted,s:11});
          ro.innerHTML = '<span class="v3">P</span> = '+sp.value+' MW at <span class="v1">V</span> = '+sv.value+' kV → <span class="v2">I</span> = '+H.fmt(I,3)+' A, loss = '+H.fmt(loss/1e3,3)+' kW. Doubling V quarters the loss.';
          }
          H.clear(gd); var spd = 30 + 2000/Math.sqrt(I); for (var k=0;k<10;k++){ var x = 220 + ((t*spd*0.3 + k*32)%320); H.svgEl(gd,'circle',{cx:x,cy:150,r:3,fill:'#fff'}); }
          for (var j=0;j<Math.min(30,Math.round(pct*2));j++){ var hx = 230+((j*37)%300), hy = 135 - ((t*30+j*13)%40); H.svgEl(gd,'path',{d:'M'+hx+','+hy+' q3,-5 0,-10',stroke:C().bad,fill:'none',opacity:0.7}); }
        });
      }},
      formula:'<div class="eq"><span class="e"><span class="v3">P</span> = <span class="v1">V</span><span class="v2">I</span></span><span class="e">P<sub>loss</sub> = <span class="v2">I</span>²R</span><span class="e"><span class="frac"><span>V<sub>p</sub></span><span>V<sub>s</sub></span></span> = <span class="frac"><span>N<sub>p</sub></span><span>N<sub>s</sub></span></span></span></div><ul class="vars"><li><b class="v3">P</b> power transmitted (W)</li><li><b class="v1">V</b> transmission voltage (V)</li><li><b class="v2">I</b> line current (A)</li><li><b>R</b> line resistance (Ω)</li></ul>',
      trap:'<b>Trap:</b> Don’t use P = V²/R with the <i>transmission</i> voltage to find line loss – that V is not the voltage across the line. Find I = P/V first, then P<sub>loss</sub> = I²R.',
      check:{ q:'A wind farm sends 50 MW to a rail traction substation through lines of total resistance 4.0 Ω.<br>(a) Calculate the power lost if transmitted at 132 kV. (b) Calculate the loss at 330 kV. (c) Explain why the substation converts the supply to 1500 V DC for the trains.', marks:5,
        steps:['132 kV: I = P/V = 50 × 10⁶ / 132 × 10³ = 379 A','P<sub>loss</sub> = I²R = 379² × 4.0 = <b>5.74 × 10⁵ W ≈ 574 kW</b> (1.15 %)','330 kV: I = 50 × 10⁶ / 330 × 10³ = 152 A; P<sub>loss</sub> = 152² × 4.0 ≈ <b>91.8 kW</b> (≈ 6.25× less)','Substation steps AC down via transformer and rectifies to 1500 V DC – historically suited DC series traction motors and simple speed control, and is safer than HV AC at the overhead wire, with substations spaced along the line to limit voltage drop.'],
        criteria:[['Current at 132 kV',1],['Loss at 132 kV with unit',1],['Loss at 330 kV with unit',1],['Explains step-down/rectification',1],['Valid reason for DC traction supply',1]] } },

    { id:'e2b-t6-2', title:'Simple circuits, energy & power in vehicles',
      syllabus:'electrical energy and power; simple circuits; describe simple circuit diagrams',
      intuition:'<p>A car’s 12 V system wires each load in <b>parallel</b> so every lamp gets the full battery voltage and one failure doesn’t kill the rest. Wire lamps in <b>series</b> and they share the voltage – the current drops and each glows dimly. Energy drawn = power × time, which drains the battery’s amp-hours.</p>',
      visual:{ init:function(root,H){
        var s = H.svg(root,720,320), g = H.svgEl(s,'g'), c = H.controls(root);
        var tg = H.toggle(c,{label:'Connection',options:[{value:'p',label:'Parallel'},{value:'s',label:'Series'}],value:'p',onChange:draw});
        var sw = H.toggle(c,{label:'Switch',options:[{value:1,label:'ON'},{value:0,label:'OFF'}],value:1,onChange:draw});
        var sn = H.slider(c,{label:'Lamps <span class="v5">n</span>',min:1,max:4,step:1,value:2,color:C().c5,onInput:draw});
        var sP = H.slider(c,{label:'Lamp rating <span class="v3">P</span> (at 12 V)',min:5,max:60,step:1,value:55,unit:'W',color:C().c3,onInput:draw});
        var ro = H.readout(root);
        function draw(){
          H.clear(g); var n = sn.value, V = 12, Rl = V*V/sP.value, on = sw.value===1, par = tg.value==='p';
          var Rt = par ? Rl/n : Rl*n, I = on ? V/Rt : 0, Pl = on ? (par ? V*V/Rl : I*I*Rl) : 0;
          var w = C().fg2;
          // battery
          H.svgEl(g,'line',{x1:80,y1:120,x2:80,y2:200,stroke:w,'stroke-width':2});
          H.svgEl(g,'line',{x1:64,y1:150,x2:96,y2:150,stroke:w,'stroke-width':3}); H.svgEl(g,'line',{x1:72,y1:162,x2:88,y2:162,stroke:w,'stroke-width':3});
          H.svgEl(g,'rect',{x:60,y:149,width:40,height:14,fill:'#0f141d'}); H.svgEl(g,'line',{x1:62,y1:150,x2:98,y2:150,stroke:w,'stroke-width':3}); H.svgEl(g,'line',{x1:72,y1:162,x2:88,y2:162,stroke:w,'stroke-width':5});
          stext(g,40,160,'12 V',{c:C().c1,a:'end',w:600});
          H.svgEl(g,'polyline',{points:'80,120 80,60 150,60',fill:'none',stroke:w,'stroke-width':2});
          // fuse
          H.svgEl(g,'rect',{x:150,y:52,width:40,height:16,fill:'none',stroke:w,'stroke-width':2}); H.svgEl(g,'line',{x1:150,y1:60,x2:190,y2:60,stroke:w}); stext(g,170,44,'fuse 15 A',{a:'middle',c:C().muted,s:11});
          // switch
          H.svgEl(g,'line',{x1:190,y1:60,x2:230,y2:60,stroke:w,'stroke-width':2}); H.svgEl(g,'circle',{cx:232,cy:60,r:3,fill:w}); H.svgEl(g,'circle',{cx:272,cy:60,r:3,fill:w});
          H.svgEl(g,'line',{x1:232,y1:60,x2:270,y2:on?60:40,stroke:w,'stroke-width':2.4}); stext(g,252,44,'S',{a:'middle',c:C().muted,s:11});
          H.svgEl(g,'line',{x1:272,y1:60,x2:320,y2:60,stroke:w,'stroke-width':2});
          var bright = on ? cl(Pl/sP.value,0,1) : 0;
          function lamp(x,y){ H.svgEl(g,'circle',{cx:x,cy:y,r:22,fill:'rgba(255,212,59,'+(bright*0.85)+')',filter:null}); H.svgEl(g,'circle',{cx:x,cy:y,r:14,fill:'#0f141d',stroke:w,'stroke-width':2}); H.svgEl(g,'line',{x1:x-10,y1:y-10,x2:x+10,y2:y+10,stroke:w,'stroke-width':2}); H.svgEl(g,'line',{x1:x-10,y1:y+10,x2:x+10,y2:y-10,stroke:w,'stroke-width':2}); }
          if (par){ var xr = 320 + (n-1)*90;
            H.svgEl(g,'line',{x1:320,y1:60,x2:xr,y2:60,stroke:w,'stroke-width':2}); H.svgEl(g,'line',{x1:320,y1:240,x2:xr,y2:240,stroke:w,'stroke-width':2});
            for (var i=0;i<n;i++){ var x=320+i*90; H.svgEl(g,'line',{x1:x,y1:60,x2:x,y2:240,stroke:w,'stroke-width':2}); lamp(x,150); }
            H.svgEl(g,'polyline',{points:'320,240 80,240 80,200',fill:'none',stroke:w,'stroke-width':2});
          } else { var x0=320; H.svgEl(g,'line',{x1:x0,y1:60,x2:x0,y2:150-14,stroke:w,'stroke-width':2});
            for (var j=0;j<n;j++){ var xx = 320+j*90; lamp(xx,150); if (j<n-1){ H.svgEl(g,'line',{x1:xx+14,y1:150,x2:xx+76,y2:150,stroke:w,'stroke-width':2}); } }
            var xe = 320+(n-1)*90; H.svgEl(g,'polyline',{points:(xe)+','+164+' '+xe+',240 80,240 80,200',fill:'none',stroke:w,'stroke-width':2}); }
          H.svgEl(g,'path',{d:'M75,250 L80,240',stroke:'none'}); stext(g,90,270,'chassis earth return (0 V)',{c:C().muted,s:11});
          if (on) H.arrow(g,100,60,135,60,C().c2,2.4,{label:'I = '+H.fmt(I,3)+' A',dx:-40,dy:26});
          ro.innerHTML = 'Each lamp <span class="v3">R</span> = V²/P = 144/'+sP.value+' = '+H.fmt(Rl,3)+' Ω | R<sub>total</sub> = '+H.fmt(Rt,3)+' Ω | <span class="v2">I</span> = V/R = '+H.fmt(I,3)+' A | power per lamp = '+H.fmt(Pl,3)+' W | total = '+H.fmt(V*I,3)+' W'+(I>15?' → <b style="color:var(--bad)">fuse blows (&gt;15 A)</b>':'');
        }
        draw();
      }},
      formula:'<div class="eq"><span class="e"><span class="v1">V</span> = <span class="v2">I</span>R</span><span class="e"><span class="v3">P</span> = <span class="v1">V</span><span class="v2">I</span></span><span class="e">E = <span class="v3">P</span>t</span><span class="e">R<sub>series</sub> = R₁ + R₂ + …</span><span class="e"><span class="frac"><span>1</span><span>R<sub>par</sub></span></span> = <span class="frac"><span>1</span><span>R₁</span></span> + <span class="frac"><span>1</span><span>R₂</span></span> + …</span></div><ul class="vars"><li><b class="v1">V</b> voltage (V)</li><li><b class="v2">I</b> current (A)</li><li><b class="v3">P</b> power (W)</li><li><b>E</b> energy (J or kWh); battery charge = I × t (A·h)</li></ul>',
      trap:'<b>Trap:</b> Energy (J, kWh) is not power (W). A 1 kWh = 3.6 MJ. Battery capacity in A·h is charge, not energy – multiply by voltage for Wh.',
      check:{ q:'A car has two 55 W, 12 V headlamps wired in parallel and left on for 2.0 h with the engine off.<br>(a) Calculate the total current. (b) Calculate the resistance of one lamp. (c) Calculate the energy used in kJ and kWh. (d) Will a 45 A·h battery (usable 50 %) still start the car? Justify.', marks:5,
        steps:['P<sub>total</sub> = 110 W; I = P/V = 110/12 = <b>9.17 A</b>','R = V²/P = 12²/55 = <b>2.62 Ω</b>','E = Pt = 110 × 7200 = 7.92 × 10⁵ J = <b>792 kJ = 0.22 kWh</b>','Charge used = I t = 9.17 × 2.0 = 18.3 A·h','Usable = 0.5 × 45 = 22.5 A·h &gt; 18.3 A·h → just enough remains (about 4 A·h) – marginal; starter draws hundreds of amps briefly, so it may fail.'],
        criteria:[['Correct current',1],['Correct lamp resistance',1],['Correct energy in kJ and kWh',1],['Correct A·h used',1],['Reasoned judgement',1]] } },

    { id:'e2b-t6-3', title:'Electric motors & speed control',
      syllabus:'electric motors used in transport systems – principles, applications; investigate the principles and application of electric motors including motor speed control',
      intuition:'<p>A current-carrying conductor in a magnetic field feels a force (F = BIl). Put two sides of a coil in the field with opposite currents and you get a turning couple; the <b>commutator</b> reverses the current every half turn so the torque keeps the same direction. To control speed efficiently, electronics switch the supply on and off rapidly (<b>PWM</b>): the motor sees the average voltage.</p>',
      visual:{ init:function(root,H){
        var cv = H.canvas(root,720,295), ctx = cv.ctx, c = H.controls(root);
        var sd = H.slider(c,{label:'PWM duty cycle <span class="v5">D</span>',min:0,max:100,step:1,value:60,unit:'%',color:C().c5});
        var tg = H.toggle(c,{label:'Motor type',options:[{value:'dc',label:'Brushed DC'},{value:'bl',label:'Brushless DC'},{value:'ac',label:'AC induction'}],value:'dc'});
        var ro = H.readout(root); var ang = 0, w = 0;
        H.loop(root,function(t,dt){
          cv.clear(); var D = sd.value/100, Vs = 600, Vav = D*Vs, wt = D*12; w += (wt-w)*Math.min(1,dt*2); ang += w*dt;
          var cx=190, cy=150, r=80;
          ctx.fillStyle='#c0392b'; ctx.fillRect(cx-170,cy-70,50,140); ctx.fillStyle='#1c7ed6'; ctx.fillRect(cx+120,cy-70,50,140);
          ctext(ctx,'N',cx-145,cy+6,'#fff',22,'center',1); ctext(ctx,'S',cx+145,cy+6,'#fff',22,'center',1);
          for (var k=-2;k<=2;k++) H.ctxArrow(ctx,cx-115,cy+k*28,cx+115,cy+k*28,'rgba(181,151,252,0.35)',1.2,7);
          ctext(ctx,'B',cx+100,cy-62,C().c6,14,'left',1);
          ctx.strokeStyle=C().line2; ctx.setLineDash([3,3]); ctx.beginPath(); ctx.arc(cx,cy,r,0,7); ctx.stroke(); ctx.setLineDash([]);
          var x1 = cx + r*Math.cos(ang), y1 = cy + r*Math.sin(ang), x2 = cx - r*Math.cos(ang), y2 = cy - r*Math.sin(ang);
          ctx.strokeStyle='#c9824a'; ctx.lineWidth=4; ctx.beginPath(); ctx.moveTo(x1,y1); ctx.lineTo(x2,y2); ctx.stroke();
          // current direction: commutator keeps side on left = into page
          var left1 = x1 < cx; var sides = [[x1,y1,left1],[x2,y2,!left1]];
          sides.forEach(function(sd2){ ctx.fillStyle='#0f141d'; ctx.strokeStyle='#c9824a'; ctx.lineWidth=3; ctx.beginPath(); ctx.arc(sd2[0],sd2[1],12,0,7); ctx.fill(); ctx.stroke();
            ctx.strokeStyle=C().fg; ctx.lineWidth=2;
            if (sd2[2]){ ctx.beginPath(); ctx.moveTo(sd2[0]-6,sd2[1]-6); ctx.lineTo(sd2[0]+6,sd2[1]+6); ctx.moveTo(sd2[0]+6,sd2[1]-6); ctx.lineTo(sd2[0]-6,sd2[1]+6); ctx.stroke(); }
            else { ctx.fillStyle=C().fg; ctx.beginPath(); ctx.arc(sd2[0],sd2[1],3,0,7); ctx.fill(); }
            if (D>0) H.ctxArrow(ctx,sd2[0],sd2[1],sd2[0],sd2[1]+(sd2[2]?-1:1)*45*D,C().c2,3); });
          ctext(ctx,'F = BIl',cx,cy-r-22,C().c2,13,'center',1);
          var tq = Math.abs(Math.sin(ang - Math.PI/2 + Math.PI/2)); // torque ∝ |cos| of coil plane vs B
          tq = Math.abs(Math.cos(ang));
          ctext(ctx,'⊗ current into page   ⊙ out of page   (commutator reverses each ½ turn)',cx,cy+r+38,C().muted,11,'center');
          // PWM waveform
          var px=420, py=60, pw=280, ph=70;
          ctext(ctx,'PWM supply ('+Vs+' V)',px,py-12,C().fg2,12,'left',1);
          ctx.strokeStyle=C().c5; ctx.lineWidth=2; ctx.beginPath(); var per = 56;
          for (var x=0;x<=pw;x++){ var ph2 = ((x + t*40) % per)/per; var y = ph2 < D ? py : py+ph; if (x===0) ctx.moveTo(px+x,y); else ctx.lineTo(px+x,y); } ctx.stroke();
          ctx.setLineDash([5,4]); ctx.strokeStyle=C().c1; var ya = py+ph-(ph*D); ctx.beginPath(); ctx.moveTo(px,ya); ctx.lineTo(px+pw,ya); ctx.stroke(); ctx.setLineDash([]);
          ctext(ctx,'V_avg = D × Vs = '+Vav.toFixed(0)+' V',px+pw,py+ph+18,C().c1,12,'right',1);
          // speed gauge
          var gx=560, gy=250, gr=60; ctx.strokeStyle=C().line2; ctx.lineWidth=8; ctx.beginPath(); ctx.arc(gx,gy,gr,Math.PI,2*Math.PI); ctx.stroke();
          ctx.strokeStyle=C().c3; ctx.beginPath(); ctx.arc(gx,gy,gr,Math.PI,Math.PI+Math.PI*cl(w/12,0,1)); ctx.stroke();
          var rpm = w/12*3000; ctext(ctx,rpm.toFixed(0)+' rpm',gx,gy-8,C().c3,16,'center',1); ctext(ctx,'motor speed',gx,gy+14,C().muted,11,'center');
          var info = {dc:'Brushed DC (commutator + brushes): starter motors, wipers, window lifts.',
                      bl:'Brushless DC/PMSM (electronic commutation): EVs, e-bikes, scooters.',
                      ac:'AC induction (VVVF inverter sets frequency): modern trains, some EVs.'}[tg.value];
          ro.innerHTML = '<span class="v5">D</span> = '+(D*100).toFixed(0)+' % → V<sub>avg</sub> = '+Vav.toFixed(0)+' V, ≈ '+rpm.toFixed(0)+' rpm | '+info;
        });
      }},
      formula:'<div class="eq"><span class="e"><span class="v2">F</span> = <span class="v6">B</span>Il</span><span class="e">τ = nIA<span class="v6">B</span> cos θ</span><span class="e">P = τω</span><span class="e">V<sub>avg</sub> = <span class="v5">D</span> × V<sub>s</sub></span></div><ul class="vars"><li><b class="v2">F</b> force on each coil side (N)</li><li><b class="v6">B</b> magnetic flux density (T)</li><li><b>τ</b> torque (N·m); θ = angle between coil plane and B; ω = 2πN/60 (rad/s)</li><li><b class="v5">D</b> PWM duty cycle (fraction of time on)</li></ul>',
      trap:'<b>Trap:</b> Speed control with a series resistor wastes power as heat (old trams); PWM/chopper or VVVF inverters switch fully on/off so losses stay low. Also: torque is maximum when the coil plane is <i>parallel</i> to B.',
      check:{ q:'An electric bus traction motor delivers 300 N·m at 3000 rpm from a 600 V DC battery via a PWM controller.<br>(a) Calculate the mechanical power output. (b) The controller runs at 40 % duty cycle at low speed – calculate the average motor voltage. (c) Explain why PWM is preferred to a series resistor for speed control.', marks:4,
        steps:['ω = 2π × 3000/60 = 314 rad/s','P = τω = 300 × 314 = 9.42 × 10⁴ W ≈ <b>94.2 kW</b>','V<sub>avg</sub> = 0.40 × 600 = <b>240 V</b>','PWM transistors are either fully on (low voltage drop) or off (no current) → very little power dissipated, so efficiency is high and battery range is preserved; a resistor wastes I²R as heat.'],
        criteria:[['Correct ω conversion',1],['Correct power with unit',1],['Correct average voltage',1],['Efficiency argument for PWM',1]] } }
    ]});

  T.push({ id:'e2b-t6b', title:'Control technology & electrical safety',
    iq:'Engineering electricity/electronics: how are transport systems controlled automatically, and how is electricity used safely?',
    points:[

    { id:'e2b-t6-4', title:'Control technology: open & closed loop',
      syllabus:'control technology – analyse the basic principles of control technology as applied to the transport industry',
      intuition:'<p><b>Open loop</b> sets an output and hopes (fixed throttle slows on a hill). <b>Closed loop</b> measures the output, compares it with the set point and corrects the <b>error</b> – e.g. cruise control. Proportional-only control leaves a small steady error.</p>',
      visual:{ init:function(root,H){
        var cv = H.canvas(root,720,280), ctx = cv.ctx, c = H.controls(root);
        var tm = H.toggle(c,{label:'Control',options:[{value:'o',label:'Open loop'},{value:'c',label:'Closed loop (P)'}],value:'c',onChange:reset});
        var tr = H.toggle(c,{label:'Road',options:[{value:0,label:'Flat'},{value:0.05,label:'Uphill 5 %'},{value:-0.05,label:'Downhill 5 %'}],value:0.05,onChange:function(){}});
        var sk = H.slider(c,{label:'Gain <span class="v4">K<sub>p</sub></span>',min:50,max:500,step:10,value:200,unit:'N per km/h',color:C().c4});
        var ro = H.readout(root);
        var m=1500, v=100/3.6, hist=[], simT=0, vset=100;
        function reset(){ v=vset/3.6; hist=[]; simT=0; }
        H.loop(root,function(t,dt){
          var steps = 8, h = dt*4/steps, grade = +tr.value;
          for (var i=0;i<steps;i++){
            var vs = vset/3.6, F0 = 0.39*vs*vs+200, F = F0;
            if (tm.value==='c') F = F0 + sk.value*(vset - v*3.6);
            F = cl(F,-3000,8000);
            var a = (F - 0.39*v*v - 200 - m*9.8*grade)/m; v = Math.max(0, v + a*h); simT += h;
          }
          hist.push(v*3.6); if (hist.length>360) hist.shift();
          cv.clear();
          // block diagram
          var by=40; function box(x,w,txt,cc){ ctx.strokeStyle=cc||C().line2; ctx.lineWidth=1.6; ctx.strokeRect(x,by-16,w,32); ctext(ctx,txt,x+w/2,by+4,C().fg,12,'center'); }
          ctext(ctx,'set 100 km/h',20,by+4,C().c1,12);
          ctx.strokeStyle=C().fg2; ctx.beginPath(); ctx.arc(130,by,12,0,7); ctx.stroke(); ctext(ctx,'Σ',130,by+5,C().fg,13,'center',1);
          H.ctxArrow(ctx,100,by,117,by,C().fg2,1.6,7);
          box(170,110,'Controller (ECU)',C().c4); H.ctxArrow(ctx,142,by,170,by,C().fg2,1.6,7);
          box(310,110,'Throttle/engine'); H.ctxArrow(ctx,280,by,310,by,C().fg2,1.6,7);
          box(450,90,'Vehicle'); H.ctxArrow(ctx,420,by,450,by,C().fg2,1.6,7);
          H.ctxArrow(ctx,540,by,600,by,C().fg2,1.6,7); ctext(ctx,'speed',605,by+4,C().c3,12);
          ctx.strokeStyle = tm.value==='c'?C().c3:'rgba(255,255,255,0.12)'; ctx.setLineDash(tm.value==='c'?[]:[4,4]); ctx.beginPath(); ctx.moveTo(570,by); ctx.lineTo(570,by+38); ctx.lineTo(130,by+38); ctx.lineTo(130,by+14); ctx.stroke(); ctx.setLineDash([]);
          ctext(ctx,'feedback: wheel-speed sensor'+(tm.value==='c'?'':' (absent in open loop)'),350,by+52,tm.value==='c'?C().c3:C().muted,11,'center');
          // plot
          var ax = H.axes(cv,{x0:0,x1:90,y0:60,y1:120,pad:{l:52,r:20,t:92,b:32},xlabel:'time (s)',ylabel:'speed (km/h)',xticks:6,yticks:6});
          ctx.save(); ctx.setLineDash([6,4]); ctx.strokeStyle=C().c1; ctx.beginPath(); ctx.moveTo(ax.X(0),ax.Y(100)); ctx.lineTo(ax.X(90),ax.Y(100)); ctx.stroke(); ctx.restore();
          ctx.strokeStyle=C().c3; ctx.lineWidth=2.4; ctx.beginPath(); hist.forEach(function(sp,i){ var x = ax.X(i/360*90), y = ax.Y(cl(sp,60,120)); if (i) ctx.lineTo(x,y); else ctx.moveTo(x,y); }); ctx.stroke();
          if (hist.length>=360) hist = hist.slice(180);
          var vk = v*3.6, ss = tm.value==='c' && grade!==0 ? (m*9.8*grade)/sk.value : null;
          ro.innerHTML = 'speed = <span class="v3">'+vk.toFixed(1)+' km/h</span> | error e = set − measured = '+(100-vk).toFixed(1)+' km/h'+(tm.value==='c'?' | correction = <span class="v4">K<sub>p</sub></span>·e = '+(sk.value*(100-vk)).toFixed(0)+' N'+(ss!==null?' | steady error ≈ '+ss.toFixed(1)+' km/h':''):' | open loop: no correction');
        });
      }},
      formula:'<div class="eq"><span class="e">e = <span class="v1">set point</span> − <span class="v3">measured output</span></span><span class="e">correction = <span class="v4">K<sub>p</sub></span> × e</span></div><ul class="vars"><li><b class="v4">K<sub>p</sub></b> gain: higher = smaller error, risk of oscillation</li><li>Examples: cruise control, ABS, engine management, train ATP, SCATS signals</li></ul>',
      trap:'<b>Trap:</b> A timer-based traffic light or a toaster is <i>open loop</i> – it has no sensor measuring the output. Closed loop requires feedback of the controlled variable itself.',
      check:{ q:'A car’s cruise control is set at 100 km/h. On a hill the measured speed falls to 94 km/h. The controller is proportional with K<sub>p</sub> = 150 N per km/h.<br>(a) Calculate the error and the extra drive force demanded. (b) Draw/describe the block diagram labelling input, controller, process, output and feedback. (c) Explain one advantage of closed-loop over open-loop control here.', marks:4,
        steps:['e = 100 − 94 = <b>6 km/h</b>','Extra force = K<sub>p</sub> × e = 150 × 6 = <b>900 N</b>','Block diagram: set speed (input) → comparator Σ → controller/ECU → throttle actuator & engine (process) → vehicle speed (output) → wheel-speed sensor feeding back to comparator.','Closed loop automatically compensates for disturbances (hills, wind, load) keeping speed near the set point; open loop cannot detect the change.'],
        criteria:[['Correct error',1],['Correct force with unit',1],['Block diagram with feedback correctly described',1],['Valid advantage explained',1]] } },

    { id:'e2b-t6-5', title:'Electrical safety',
      syllabus:'electrical safety – appreciate the safe use of electricity and electrical equipment',
      intuition:'<p>Current through the body kills: I = V/R. Earthing lets fault current trip the breaker; an <b>RCD</b> cuts power in ~30 ms if ≥ 30 mA leaks to earth – possibly through you.</p>',
      visual:{ init:function(root,H){
        var s = H.svg(root,720,330), g = H.svgEl(s,'g'), c = H.controls(root);
        var te = H.toggle(c,{label:'Earth wire',options:[{value:1,label:'Connected'},{value:0,label:'Broken'}],value:0,onChange:draw});
        var tr = H.toggle(c,{label:'RCD',options:[{value:1,label:'Fitted'},{value:0,label:'None'}],value:1,onChange:draw});
        var fault = false; H.button(c,'Create fault (active touches case)',function(){ fault=true; draw(); }); H.button(c,'Reset',function(){ fault=false; draw(); });
        var sr = H.slider(c,{label:'Body resistance <span class="v1">R</span>',min:500,max:5000,step:100,value:1000,unit:'Ω',color:C().c1,onInput:draw});
        var ro = H.readout(root);
        function draw(){
          H.clear(g); var earth = te.value===1, rcd = tr.value===1, Rb = sr.value, I = 230/Rb*1000;
          H.svgEl(g,'rect',{x:20,y:40,width:150,height:200,rx:8,fill:'#1b2433',stroke:C().line2}); stext(g,95,30,'Switchboard',{a:'middle',c:C().fg2,w:600});
          H.svgEl(g,'rect',{x:40,y:60,width:110,height:40,fill:'none',stroke:C().c5}); stext(g,95,85,'Circuit breaker',{a:'middle',c:C().c5,s:11});
          H.svgEl(g,'rect',{x:40,y:120,width:110,height:40,fill:'none',stroke:rcd?C().good:C().muted,'stroke-dasharray':rcd?null:'4 3'}); stext(g,95,145,rcd?'RCD 30 mA':'(no RCD)',{a:'middle',c:rcd?C().good:C().muted,s:11});
          var lines=[['A (active)',190,'#c0392b'],['N (neutral)',215,'#1c7ed6'],['E (earth)',240,'#40c057']];
          lines.forEach(function(L,i){ var broken = i===2 && !earth; H.svgEl(g,'line',{x1:170,y1:L[1]-110,x2:broken?330:430,y2:L[1]-110,stroke:L[2],'stroke-width':3}); stext(g,180,L[1]-116,L[0],{c:L[2],s:11}); if (broken) stext(g,340,L[1]-106,'✕ broken',{c:C().bad,s:12,w:600}); });
          H.svgEl(g,'rect',{x:430,y:60,width:110,height:90,rx:6,fill:fault?'#5a2a2a':'#3a4458',stroke:C().fg2}); stext(g,485,110,'metal-cased tool',{a:'middle',c:C().fg,s:11});
          var outcome, danger=false;
          if (!fault) outcome = 'Normal: I<sub>A</sub> = I<sub>N</sub>, case at 0 V. Press “Create fault”.';
          else if (earth){ outcome = 'Fault current flows A → case → earth wire (very low resistance) → large current → <b>circuit breaker / RCD trips</b>. Case never stays live: SAFE.'; }
          else { if (rcd){ outcome = 'Case is live (230 V). Body current = 230/'+Rb+' = <b>'+I.toFixed(0)+' mA</b> leaks to earth → imbalance ≥ 30 mA → <b>RCD trips in &lt; 30 ms</b>: brief shock, likely survivable.'; }
            else { danger = true; outcome = 'Case is live (230 V). Body current = <b>'+I.toFixed(0)+' mA</b> sustained → '+(I>50?'ventricular fibrillation likely – <b style="color:var(--bad)">FATAL RISK</b>':(I>10?'muscles lock (can’t let go) – <b style="color:var(--bad)">DANGEROUS</b>':'painful shock'))+'.'; } }
          if (fault && !earth){
            H.svgEl(g,'circle',{cx:600,cy:90,r:14,fill:'none',stroke:C().fg2,'stroke-width':2}); H.svgEl(g,'line',{x1:600,y1:104,x2:600,y2:180,stroke:C().fg2,'stroke-width':3}); H.svgEl(g,'line',{x1:600,y1:120,x2:540,y2:110,stroke:C().fg2,'stroke-width':3}); H.svgEl(g,'line',{x1:600,y1:180,x2:585,y2:250,stroke:C().fg2,'stroke-width':3}); H.svgEl(g,'line',{x1:600,y1:180,x2:615,y2:250,stroke:C().fg2,'stroke-width':3});
            H.svgEl(g,'path',{d:'M540,110 L600,120 L600,180 L600,250',stroke:danger?C().bad:C().c5,'stroke-width':4,fill:'none',opacity:0.7,'stroke-dasharray':'8 5'});
          }
          H.svgEl(g,'line',{x1:380,y1:260,x2:700,y2:260,stroke:'#6b5a43','stroke-width':4}); stext(g,690,280,'ground',{a:'end',c:C().muted,s:11});
          // threshold scale
          var sx=40, sy=300, sw=640; H.svgEl(g,'rect',{x:sx,y:sy,width:sw,height:8,fill:'#1b2433'});
          [[1,'1 mA feel'],[10,'10 mA let-go'],[30,'30 mA RCD'],[50,'50 mA fibrillation'],[230,'230 mA']].forEach(function(p,ii){ var x = sx + Math.log10(p[0])/Math.log10(500)*sw; H.svgEl(g,'line',{x1:x,y1:sy-4,x2:x,y2:sy+12,stroke:C().muted}); stext(g,x,ii===3?sy-8:sy+24,p[1],{a:'middle',c:C().muted,s:10}); });
          var xb = sx + Math.log10(cl(I,1,500))/Math.log10(500)*sw; H.svgEl(g,'circle',{cx:xb,cy:sy+4,r:6,fill:C().c1});
          ro.innerHTML = outcome;
        }
        draw();
      }},
      formula:'<div class="eq"><span class="e">I<sub>body</sub> = <span class="frac"><span>V</span><span><span class="v1">R</span><sub>body</sub></span></span></span><span class="e">RCD trips if |I<sub>A</sub> − I<sub>N</sub>| ≥ 30 mA</span></div><ul class="vars"><li><b class="v1">R</b> body + contact resistance (≈ 1 kΩ wet, much higher dry)</li><li><b>Earthing</b> + circuit breaker/fuse protect equipment &amp; wiring</li><li><b>RCD</b> protects people; double insulation (⧈) for tools; isolation/lock-out tags; orange HV cabling &amp; isolation procedures on EVs/trains</li></ul>',
      trap:'<b>Trap:</b> A fuse/circuit breaker protects the <i>wiring</i> (trips at amps), not the person – it won’t trip on a 100 mA body current. Only an RCD responds to milliamp leakage.',
      check:{ q:'A mechanic with wet hands (body resistance 2.0 kΩ) touches the live metal case of a faulty 230 V grinder whose earth wire is broken.<br>(a) Calculate the current through the mechanic. (b) Explain why the 10 A circuit breaker will not trip. (c) Explain how an RCD would protect the mechanic.', marks:4,
        steps:['I = V/R = 230/2000 = 0.115 A = <b>115 mA</b>','This is far below 10 A, so the breaker (designed to protect wiring from overload) does not trip; 115 mA can cause fibrillation.','The RCD continuously compares active and neutral currents; 115 mA flowing to earth through the body creates an imbalance ≥ 30 mA.','It disconnects supply within ~30 ms, limiting shock duration so the shock is very unlikely to be fatal.'],
        criteria:[['Correct current with unit',1],['Breaker explanation',1],['RCD current imbalance principle',1],['Trip time/threshold and protective outcome',1]] } }
    ]});

  /* ============ TOPIC 7: communication ============ */
  var LB = {w:80,d:40,hb:20,uw:20,h:50,hx:55,hy:20,hr:8};
  T.push({ id:'e2b-t7', title:'Communication: AS 1100 drawings & sections',
    iq:'Communication: how do engineers communicate transport designs through AS 1100 drawings, CAD, teamwork and reports?',
    points:[
    { id:'e2b-t7-1', title:'Freehand sketching & orthogonal drawing (AS 1100)',
      syllabus:'freehand sketching, design and orthogonal drawings; Australian Standard (AS 1100); produce dimensioned orthogonal drawings',
      intuition:'<p>An orthogonal drawing flattens a 3D object into separate 2D views looking square-on at each face. Australia uses <b>third-angle projection</b>: the top view sits <i>above</i> the front, the right view to the <i>right</i> – as if the views fold out from a glass box. Line types tell the reader what each line means.</p>',
      visual:{ init:function(root,H){
        var s = H.svg(root,720,380), g = H.svgEl(s,'g'), c = H.controls(root);
        var tp = H.toggle(c,{label:'Projection',options:[{value:3,label:'Third angle (AS 1100)'},{value:1,label:'First angle'}],value:3,onChange:draw});
        var td = H.toggle(c,{label:'Dimensions',options:[{value:1,label:'Show'},{value:0,label:'Hide'}],value:1,onChange:draw});
        var ro = H.readout(root);
        function L(x1,y1,x2,y2,type){ var o = {x1:x1,y1:y1,x2:x2,y2:y2,stroke:C().fg,'stroke-width':2}; if (type==='h'){ o['stroke-dasharray']='6 4'; o['stroke-width']=1.2; o.stroke=C().c2; } if (type==='c'){ o['stroke-dasharray']='14 3 3 3'; o['stroke-width']=0.9; o.stroke=C().c3; } H.svgEl(g,'line',o); }
        function draw(){
          H.clear(g); var k=1.5, third = tp.value===3, dims = td.value===1;
          // isometric pictorial
          var ix=95, iy=210, cs=Math.cos(Math.PI/6), sn=0.5, q=0.9;
          function P(x,y,z){ return [ix + (x - y)*cs*q, iy + (x + y)*sn*q - z*q]; }
          function poly(pts,fill){ H.svgEl(g,'polygon',{points:pts.map(function(p){ var r=P(p[0],p[1],p[2]); return r[0]+','+r[1]; }).join(' '),fill:fill,stroke:C().fg,'stroke-width':1.4}); }
          poly([[0,40,0],[80,40,0],[80,40,20],[20,40,20],[20,40,50],[0,40,50]],'#2a3a55');
          poly([[80,0,0],[80,40,0],[80,40,20],[80,0,20]],'#22304a');
          poly([[20,0,20],[80,0,20],[80,40,20],[20,40,20]],'#3a4f73'); poly([[0,0,50],[20,0,50],[20,40,50],[0,40,50]],'#3a4f73'); poly([[20,0,20],[20,40,20],[20,40,50],[20,0,50]],'#22304a');
          var hc = P(55,20,20); H.svgEl(g,'ellipse',{cx:hc[0],cy:hc[1],rx:8*q*1.22,ry:8*q*0.7,fill:'#0f141d',stroke:C().fg});
          stext(g,95,40,'Pictorial (isometric)',{a:'middle',c:C().fg2,w:600}); var fa = P(40,40,10); H.arrow(g,fa[0]-10,fa[1]+60,fa[0]-2,fa[1]+14,C().c5,2,{label:'front',dx:-30,dy:22});
          // orthographic views
          var fx=330, fy=third?330:180;   // front view origin (bottom-left)
          function front(){ var ox=fx, oy=fy; [[0,0,80,0],[80,0,80,20],[80,20,20,20],[20,20,20,50],[20,50,0,50],[0,50,0,0]].forEach(function(e){ L(ox+e[0]*k,oy-e[1]*k,ox+e[2]*k,oy-e[3]*k); });
            L(ox+47*k,oy,ox+47*k,oy-20*k,'h'); L(ox+63*k,oy,ox+63*k,oy-20*k,'h'); L(ox+55*k,oy+6,ox+55*k,oy-20*k-6,'c'); stext(g,ox+40*k,oy+(dims?54:18),'FRONT',{a:'middle',c:C().muted,s:11});
            if (dims){ H.dimension(g,ox,oy,ox+80*k,oy,'80',30); H.dimension(g,ox+80*k,oy,ox+80*k,oy-20*k,'20',18); H.dimension(g,ox,oy,ox,oy-50*k,'50',-34); } }
          var ty = third ? fy-50*k-30 : fy+70;     // top view: y origin top edge
          function top(){ var ox=fx, oy=ty; var y0 = third? oy-40*k : oy; L(ox,y0,ox+80*k,y0); L(ox+80*k,y0,ox+80*k,y0+40*k); L(ox+80*k,y0+40*k,ox,y0+40*k); L(ox,y0+40*k,ox,y0); L(ox+20*k,y0,ox+20*k,y0+40*k);
            H.svgEl(g,'circle',{cx:ox+55*k,cy:y0+20*k,r:8*k,fill:'none',stroke:C().fg,'stroke-width':2}); L(ox+55*k-14*k,y0+20*k,ox+55*k+14*k,y0+20*k,'c'); L(ox+55*k,y0+6*k,ox+55*k,y0+34*k,'c');
            stext(g,ox+40*k,third? y0-8 : y0+40*k+16,'TOP (plan)',{a:'middle',c:C().muted,s:11});
            if (dims){ H.svgEl(g,'text',{x:ox+55*k+12*k,y:y0+12*k,fill:C().fg2,'font-size':12},'Ø16'); H.dimension(g,ox+80*k,y0,ox+80*k,y0+40*k,'40',18); } }
          var sxv = third ? fx+80*k+40 : fx-40*k-40; // side view left x
          function side(){ var ox=sxv, oy=fy; L(ox,oy,ox+40*k,oy); L(ox+40*k,oy,ox+40*k,oy-50*k); L(ox+40*k,oy-50*k,ox,oy-50*k); L(ox,oy-50*k,ox,oy); L(ox,oy-20*k,ox+40*k,oy-20*k);
            L(ox+12*k,oy,ox+12*k,oy-20*k,'h'); L(ox+28*k,oy,ox+28*k,oy-20*k,'h'); L(ox+20*k,oy+6,ox+20*k,oy-20*k-6,'c');
            stext(g,ox+20*k,oy+18,third?'RIGHT SIDE':'LEFT SIDE (placed right)',{a:'middle',c:C().muted,s:11}); }
          front(); top(); if (third || true) side();
          // projection symbol
          var px=640, py=40; stext(g,px,py-12,third?'3rd angle':'1st angle',{a:'middle',c:C().c5,s:11});
          var cone = function(x){ H.svgEl(g,'polygon',{points:(x)+','+(py)+' '+(x+30)+','+(py-8+8)+' ', fill:'none'}); };
          if (!third){ H.svgEl(g,'circle',{cx:px-25,cy:py+14,r:12,fill:'none',stroke:C().fg}); H.svgEl(g,'circle',{cx:px-25,cy:py+14,r:6,fill:'none',stroke:C().fg}); H.svgEl(g,'polygon',{points:(px)+','+(py+8)+' '+(px+30)+','+(py+2)+' '+(px+30)+','+(py+26)+' '+(px)+','+(py+20),fill:'none',stroke:C().fg}); }
          else { H.svgEl(g,'polygon',{points:(px-40)+','+(py+8)+' '+(px-10)+','+(py+2)+' '+(px-10)+','+(py+26)+' '+(px-40)+','+(py+20),fill:'none',stroke:C().fg}); H.svgEl(g,'circle',{cx:px+15,cy:py+14,r:12,fill:'none',stroke:C().fg}); H.svgEl(g,'circle',{cx:px+15,cy:py+14,r:6,fill:'none',stroke:C().fg}); }
          ro.innerHTML = (third ? '<b>Third angle</b> (AS 1100 preferred): plan drawn <i>above</i> front view; right-side view to the <i>right</i>.' : '<b>First angle</b>: plan drawn <i>below</i> front view; the view from the left is placed on the right.') + ' Lines: <b>thick continuous</b> visible outlines, <span class="v2">thin dashed</span> hidden detail, <span class="v3">chain</span> centre lines, thin continuous dimension/projection lines. Dimensions in mm, no unit on drawing, read from bottom/right, not duplicated.';
        }
        draw();
      }},
      formula:'<div class="eq"><span class="e">Type A thick continuous = visible</span><span class="e"><span class="v2">Type E/F dashed</span> = hidden</span><span class="e"><span class="v3">Type G chain</span> = centre line</span></div><ul class="vars"><li>Dimensions: mm, unidirectional/aligned, outside the view where possible, each feature once</li><li>Ø for diameter, R for radius, projection symbol &amp; scale in title block</li><li>Freehand sketching: light construction (crating) → firm outlines; proportion over precision</li></ul>',
      trap:'<b>Trap:</b> Losing marks for the projection: in third angle the plan goes <i>above</i> the elevation. Also never dimension to hidden lines and don’t repeat a dimension in two views.',
      check:{ q:'An L-shaped bracket is 80 mm long, 40 mm deep and 50 mm high at the upright (upright 20 mm thick, base 20 mm thick) with a Ø16 mm vertical hole centred 55 mm from the left end.<br>(a) State the arrangement of front, top and right views in third-angle projection. (b) Describe how the hole appears in each view. (c) Identify two AS 1100 dimensioning rules you would apply.', marks:4,
        steps:['Top view directly above the front view; right-side view directly to the right of the front view, aligned by projection lines; third-angle symbol in title block.','Top: visible Ø16 circle with crossing centre lines. Front &amp; side: two thin dashed hidden lines 16 mm apart through the 20 mm base, with a chain centre line.','Dimensions in mm without unit symbol; each dimension shown once, placed on the view showing the feature’s true shape (Ø16 on the circle in plan).','Dimension lines thin with arrowheads, clear of the outline; avoid dimensioning to hidden detail.'],
        criteria:[['Correct third-angle arrangement',1],['Hole in plan described',1],['Hole as hidden detail in other views',1],['Two correct AS 1100 dimensioning conventions',1]] } },

    { id:'e2b-t7-2', title:'Sectional views (AS 1100)',
      syllabus:'sectional views; Australian Standard (AS 1100); produce dimensioned, sectioned orthogonal drawings',
      intuition:'<p>When a part is full of internal detail, hidden lines become a confusing mess. A <b>section</b> imagines cutting the part along a cutting plane, removing the front piece and looking at the cut face. Solid material that was cut is <b>hatched</b> at 45°; holes stay clear, and the hidden lines disappear.</p>',
      visual:{ init:function(root,H){
        var s = H.svg(root,720,340), g = H.svgEl(s,'g'), c = H.controls(root);
        var pat = H.svgEl(s._defs,'pattern',{id:'e2bhatch',width:8,height:8,patternUnits:'userSpaceOnUse',patternTransform:'rotate(45)'}); H.svgEl(pat,'line',{x1:0,y1:0,x2:0,y2:8,stroke:C().c1,'stroke-width':1.3});
        var tv = H.toggle(c,{label:'View',options:[{value:'ext',label:'Exterior (hidden lines)'},{value:'full',label:'Full section A–A'},{value:'half',label:'Half section'}],value:'full',onChange:draw});
        var ro = H.readout(root);
        function draw(){
          H.clear(g); var v = tv.value, k=3, ox=80, cy=170, fg=C().fg;
          function X(x){ return ox+x*k; } function Y(y){ return cy+y*k; }
          function sec(sign){ var p = [[0,-40],[15,-40],[15,-25],[50,-25],[50,-12.5],[0,-12.5]].map(function(q){ return X(q[0])+','+Y(q[1]*sign); }).join(' '); H.svgEl(g,'polygon',{points:p,fill:'url(#e2bhatch)',stroke:fg,'stroke-width':2.2}); }
          function extHalf(sign){ var p = [[0,0],[0,-40],[15,-40],[15,-25],[50,-25],[50,0]].map(function(q){ return X(q[0])+','+Y(q[1]*sign); }).join(' '); H.svgEl(g,'polyline',{points:p,fill:'none',stroke:fg,'stroke-width':2.2}); H.svgEl(g,'line',{x1:X(15),y1:Y(-25*sign),x2:X(15),y2:Y(0),stroke:fg,'stroke-width':2.2}); }
          if (v==='ext'){ extHalf(1); extHalf(-1); [-12.5,12.5].forEach(function(y){ H.svgEl(g,'line',{x1:X(0),y1:Y(y),x2:X(50),y2:Y(y),stroke:C().c2,'stroke-dasharray':'7 4','stroke-width':1.3}); }); }
          else if (v==='full'){ sec(1); sec(-1); [-12.5,12.5].forEach(function(y){ H.svgEl(g,'line',{x1:X(0),y1:Y(y),x2:X(50),y2:Y(y),stroke:fg,'stroke-width':2.2}); }); }
          else { sec(-1); H.svgEl(g,'line',{x1:X(0),y1:Y(-12.5),x2:X(50),y2:Y(-12.5),stroke:fg,'stroke-width':2.2}); extHalf(1); }
          H.svgEl(g,'line',{x1:X(-6),y1:cy,x2:X(56),y2:cy,stroke:C().c3,'stroke-dasharray':'16 3 3 3','stroke-width':1});
          stext(g,X(25),Y(-40)-14,v==='ext'?'FRONT VIEW':(v==='full'?'SECTION A–A':'HALF SECTION'),{a:'middle',c:C().fg2,w:600});
          // end view with cutting plane
          var ex=520; [40,25,12.5].forEach(function(r){ H.svgEl(g,'circle',{cx:ex,cy:cy,r:r*k,fill:'none',stroke:fg,'stroke-width':2}); });
          H.svgEl(g,'line',{x1:ex-48*k,y1:cy,x2:ex+48*k,y2:cy,stroke:C().c3,'stroke-dasharray':'16 3 3 3','stroke-width':1});
          if (v!=='ext'){ var top = Y(-46), bot = Y(46); var lineEnd = v==='half'? cy : bot;
            H.svgEl(g,'line',{x1:ex,y1:top,x2:ex,y2:lineEnd,stroke:C().c4,'stroke-dasharray':'18 3 3 3','stroke-width':1.2});
            H.svgEl(g,'line',{x1:ex,y1:top,x2:ex,y2:top+14,stroke:C().c4,'stroke-width':3.5}); if (v==='full') H.svgEl(g,'line',{x1:ex,y1:bot-14,x2:ex,y2:bot,stroke:C().c4,'stroke-width':3.5});
            H.arrow(g,ex,top,ex-34,top,C().c4,2.4); if (v==='full') H.arrow(g,ex,bot,ex-34,bot,C().c4,2.4);
            stext(g,ex-44,top+4,'A',{a:'end',c:C().c4,w:700,s:15}); if (v==='full') stext(g,ex-44,bot+4,'A',{a:'end',c:C().c4,w:700,s:15});
            if (v==='half') H.svgEl(g,'line',{x1:ex,y1:cy,x2:ex+48*k,y2:cy,stroke:C().c4,'stroke-width':3.5,opacity:0.6}); }
          stext(g,ex+70,Y(40)+30,'END VIEW',{a:'middle',c:C().muted,s:11});
          ro.innerHTML = {ext:'Exterior view: the Ø25 bore can only be shown with <span class="v2">hidden (dashed) lines</span> – unclear for complex internal detail.',
            full:'Full section: cutting plane (chain line, thick at ends, arrows show viewing direction, labelled A–A). Cut material <span class="v1">hatched</span> with thin lines at 45°, evenly spaced; hidden lines omitted; the bore is unhatched.',
            half:'Half section (symmetric parts): one quarter removed – one half shows internal detail, the other the exterior; a centre line (not a solid line) divides them, hidden lines omitted in both halves.'}[tv.value];
        }
        draw();
      }},
      formula:'<div class="eq"><span class="e"><span class="v4">cutting plane</span>: thin chain, thick ends + arrows + letters</span><span class="e"><span class="v1">hatching</span>: thin, 45°, uniform</span></div><ul class="vars"><li>Not sectioned when cut lengthwise: shafts, bolts, nuts, rivets, keys, pins, ribs/webs, spokes</li><li>Adjacent parts in an assembly: hatch in opposite directions or different spacing</li><li>Types: full, half, offset, revolved, removed, part (broken-out) sections</li></ul>',
      trap:'<b>Trap:</b> Never hatch ribs, webs or shafts cut lengthwise, and never hatch a hole. In a half section the dividing line is a <i>centre line</i>, and hidden detail is omitted.',
      check:{ q:'A flanged bush (flange Ø80 × 15 mm, hub Ø50 × 35 mm, through bore Ø25 mm) is to be drawn as a sectioned front view to AS 1100.<br>(a) Describe how the cutting plane is shown on the end view. (b) Describe how the sectioned view is drawn, including hatching. (c) Explain why a half section could be used instead.', marks:4,
        steps:['Cutting plane: thin chain line through the centre, thickened at the ends, with arrows indicating viewing direction and labelled A–A.','Section A–A: outline in thick continuous lines; cut material hatched with thin continuous lines at 45°, uniformly spaced, same direction for one part.','Bore left unhatched; edges of the bore shown as visible lines; no hidden lines; centre line shown.','Part is symmetrical about its axis, so a half section shows both internal (bore) and external form in a single view, saving a view.'],
        criteria:[['Correct cutting-plane convention',1],['Correct hatching convention',1],['Bore/hidden-line treatment',1],['Half-section justification (symmetry)',1]] } }
    ]});

  T.push({ id:'e2b-t7b', title:'CAD, teamwork & the Engineering Report',
    iq:'Communication: how do CAD software, collaborative practices and the Engineering Report support transport engineering?',
    points:[

    { id:'e2b-t7-3', title:'CAD & computer graphics for orthogonal projection',
      syllabus:'computer graphics, computer aided drawing for orthographic projection; use appropriate software to produce orthogonal drawings',
      intuition:'<p>In 3D CAD you model the part once as a solid; the software then projects it onto any plane to generate the front, top and side views automatically. Change the model and every linked drawing view updates. Rotate the model below and snap to the standard views.</p>',
      visual:{ init:function(root,H){
        var cv = H.canvas(root,720,260), ctx = cv.ctx, c = H.controls(root);
        var sy = H.slider(c,{label:'Rotate (yaw)',min:-180,max:180,step:1,value:-35,unit:'°',color:C().c1});
        var sp = H.slider(c,{label:'Tilt (pitch)',min:-90,max:90,step:1,value:25,unit:'°',color:C().c2});
        var auto = false;
        H.button(c,'Front',function(){ sy.value=0; sp.value=0; auto=false; }); H.button(c,'Top',function(){ sy.value=0; sp.value=90; auto=false; }); H.button(c,'Right',function(){ sy.value=-90; sp.value=0; auto=false; }); H.button(c,'Iso',function(){ sy.value=-45; sp.value=35.26; auto=false; }); H.button(c,'Spin',function(){ auto=!auto; });
        var ro = H.readout(root);
        var V = [[0,0,0],[80,0,0],[80,40,0],[0,40,0],[0,0,20],[80,0,20],[80,40,20],[0,40,20],[20,0,20],[20,40,20],[0,0,50],[20,0,50],[20,40,50],[0,40,50]];
        var Ed = [[0,1],[1,2],[2,3],[3,0],[1,5],[2,6],[0,10],[3,13],[5,6],[5,8],[6,9],[8,9],[8,11],[9,12],[10,11],[11,12],[12,13],[13,10]];
        H.loop(root,function(t,dt){
          if (auto){ var nv = sy.value + dt*40; if (nv>180) nv -= 360; sy.value = Math.round(nv); }
          cv.clear(); var yaw = sy.value*Math.PI/180, pit = sp.value*Math.PI/180, sc = 2.4, cx = 360, cy = 140;
          function pr(p){ var x = p[0]-40, y = p[1]-20, z = p[2]-25; var x1 = x*Math.cos(yaw) + y*Math.sin(yaw), y1 = -x*Math.sin(yaw) + y*Math.cos(yaw);
            var z2 = z*Math.cos(pit) + y1*Math.sin(pit), d2 = -z*Math.sin(pit) + y1*Math.cos(pit); return [cx + x1*sc, cy - z2*sc, d2]; }
          ctx.strokeStyle = C().fg; ctx.lineWidth = 2;
          Ed.forEach(function(e){ var a = pr(V[e[0]]), b = pr(V[e[1]]); ctx.beginPath(); ctx.moveTo(a[0],a[1]); ctx.lineTo(b[0],b[1]); ctx.stroke(); });
          [0,20].forEach(function(z){ ctx.strokeStyle = z? C().fg : C().c2; ctx.setLineDash(z?[]:[5,4]); ctx.beginPath(); for (var i=0;i<=40;i++){ var a2 = i/40*2*Math.PI, p = pr([55+8*Math.cos(a2),20+8*Math.sin(a2),z]); if (i) ctx.lineTo(p[0],p[1]); else ctx.moveTo(p[0],p[1]); } ctx.stroke(); }); ctx.setLineDash([]);
          // axes triad
          var o = [70,215]; [[ [30,0,0],C().c4,'x'],[[0,30,0],C().c3,'y'],[[0,0,30],C().c1,'z']].forEach(function(a){ var p0 = pr([40,20,25]), p1 = pr([40+a[0][0],20+a[0][1],25+a[0][2]]); H.ctxArrow(ctx,o[0],o[1],o[0]+(p1[0]-p0[0])*0.8,o[1]+(p1[1]-p0[1])*0.8,a[1],2,7); ctext(ctx,a[2],o[0]+(p1[0]-p0[0])*0.9,o[1]+(p1[1]-p0[1])*0.9,a[1],12,'center',1); });
          var nm = (sy.value===0&&sp.value===0)?'FRONT view':(sy.value===0&&sp.value===90)?'TOP view':(sy.value===-90&&sp.value===0)?'RIGHT view':'3D view';
          ctext(ctx,nm,360,30,C().c5,15,'center',1);
          ro.innerHTML = '<b>'+nm+'</b> – the solid is projected with parallel projectors onto the viewing plane.';
        });
      }},
      formula:'<div class="eq"><span class="e">3D solid model → <span class="v1">projection</span> → 2D orthogonal views</span></div><ul class="vars"><li><b>Workflow</b>: sketch → constrain → extrude → linked 2D views → dimension/section → export</li><li><b>Advantages</b>: parametric updates, auto views/sections, mass properties, FEA, CAM/CNC links</li></ul>',
      trap:'<b>Trap:</b> “CAD is faster” alone is weak. Give a specific, engineering-relevant benefit: parametric change propagates to all drawing views; mass/centroid calculated; model exported for FEA or CNC.',
      check:{ q:'A team is designing an aluminium e-scooter stem.<br>(a) Outline the CAD workflow to produce a dimensioned, sectioned orthogonal drawing. (b) Explain two advantages of using CAD rather than manual drawing for this design.', marks:4,
        steps:['Model: sketch profiles with dimensions/constraints → extrude/revolve/fillet to build the 3D solid; assign material (Al 6061).','Drawing: insert front/top/side views from the model on an AS 1100 template, add section view (cutting plane auto-labelled A–A), centre lines, dimensions, title block with third-angle symbol and scale.','Advantage 1: parametric edits (e.g. changing tube diameter) automatically update all views and dimensions – fewer errors.','Advantage 2: mass properties and FEA stress analysis directly from the model; files shared with team/manufacturer for CNC/3D printing.'],
        criteria:[['Modelling stage described',1],['Drawing generation with AS 1100 features',1],['First valid advantage explained',1],['Second valid advantage explained',1]] } },

    { id:'e2b-t7-4', title:'Collaborative work & the Engineering Report',
      syllabus:'collaborative work practices – work with others and identify the benefits of working as a team; Engineering Report writing based on analysis and synthesis of an aspect of personal and public transport using appropriate computer software',
      intuition:'<p>An Engineering Report is how engineers turn analysis into a decision: it states the problem, shows the evidence (history, materials, calculations, drawings) and ends with justified conclusions and recommendations. Real projects are team efforts – shared files, defined roles and a timeline keep everyone working on the same version.</p>',
      visual:{ init:function(root,H){
        var s = H.svg(root,720,340), g = H.svgEl(s,'g'), c = H.controls(root);
        var tv = H.toggle(c,{label:'Show',options:[{value:'rep',label:'Report structure'},{value:'team',label:'Team plan (Gantt)'}],value:'rep',onChange:draw});
        var ro = H.readout(root); var sel = 3;
        var secs = [['Title page','Title, author(s), date, subject (e.g. “Analysis of a bicycle disc-brake lever”).'],['Executive summary / abstract','Brief overview of purpose, key findings and recommendations.'],['Introduction & aim','Purpose, scope and background of the transport product/system.'],['Historical & societal context','Development of the product, materials over time, impact on society/environment.'],['Engineering analysis','Calculations (forces, stresses, power, efficiency), materials & processes, testing; drawings & graphs.'],['Conclusions','Summarise findings drawn from the analysis.'],['Recommendations','Justified improvements (e.g. alternative material/process).'],['References & appendices','Bibliography, data sheets, CAD drawings, test results.']];
        function draw(){
          H.clear(g);
          if (tv.value==='rep'){
            secs.forEach(function(sx,i){ var y = 20+i*38; var r = H.svgEl(g,'rect',{x:30,y:y,width:300,height:32,rx:6,fill:i===sel?'rgba(90,176,255,0.18)':'#1b2433',stroke:i===sel?C().c1:C().line2,style:'cursor:pointer'});
              var tx = stext(g,44,y+21,(i+1)+'. '+sx[0],{c:i===sel?C().c1:C().fg,w:i===sel?600:400}); tx.style.cursor='pointer';
              [r,tx].forEach(function(el){ el.addEventListener('click',function(){ sel=i; draw(); }); }); });
            H.svgEl(g,'rect',{x:360,y:20,width:340,height:300,rx:8,fill:'#141b27',stroke:C().line2});
            stext(g,380,50,secs[sel][0],{c:C().c1,w:600,s:14});
            var words = secs[sel][1].split(' '), line='', yy=80; words.forEach(function(w){ if ((line+w).length>44){ stext(g,380,yy,line,{c:C().fg2}); yy+=20; line=''; } line += w+' '; }); stext(g,380,yy,line,{c:C().fg2});
            stext(g,380,280,'Software: word processor, spreadsheet (calcs/graphs),',{c:C().muted,s:11}); stext(g,380,296,'CAD (drawings), cloud sharing & version control',{c:C().muted,s:11});
            ro.innerHTML = 'Click a section. Write in third person, past tense; number figures/tables; cite sources; every recommendation must trace back to evidence in the analysis.';
          } else {
            var tasks = [['Research & history','Alex',0,3,C().c1],['Materials analysis','Bao',2,4,C().c2],['Calculations','Chloe',3,4,C().c3],['CAD drawings','Dev',3,5,C().c4],['Testing / data','Bao',5,3,C().c5],['Write-up & edit','All',7,3,C().c6]];
            var x0=200, w=48; for (var wk=0; wk<10; wk++){ stext(g,x0+wk*w+w/2,30,'Wk '+(wk+1),{a:'middle',c:C().muted,s:11}); H.svgEl(g,'line',{x1:x0+wk*w,y1:38,x2:x0+wk*w,y2:300,stroke:C().grid}); }
            tasks.forEach(function(tk,i){ var y = 50+i*40; stext(g,20,y+20,tk[0],{c:C().fg}); stext(g,150,y+20,tk[1],{c:C().muted,s:11}); H.svgEl(g,'rect',{x:x0+tk[2]*w,y:y+6,width:tk[3]*w-4,height:22,rx:4,fill:tk[4],opacity:0.85}); });
            H.svgEl(g,'polygon',{points:(x0+10*w-6)+',300 '+(x0+10*w)+',290 '+(x0+10*w+6)+',300 '+(x0+10*w)+',310',fill:C().bad}); stext(g,x0+10*w-10,325,'submission',{a:'end',c:C().bad,s:11});
            ro.innerHTML = 'Team benefits: shared expertise & ideas, division of labour (parallel tasks), peer checking of calculations, communication skills. Practices: defined roles, meetings with minutes, shared cloud documents & CAD vault, agreed deadlines, respectful conflict resolution.';
          }
        }
        draw();
      }},
      formula:'<div class="eq"><span class="e">problem → <span class="v1">research</span> → <span class="v3">analysis</span> (calcs, materials, drawings) → <span class="v2">synthesis</span> → conclusions &amp; recommendations</span></div><ul class="vars"><li><b class="v1">Analysis</b>: break the product/system down (forces, materials, processes, electrics)</li><li><b class="v2">Synthesis</b>: combine findings into a justified judgement/improvement</li><li><b>Tools</b>: word processing, spreadsheets, CAD, presentation, collaborative cloud platforms</li></ul>',
      trap:'<b>Trap:</b> Conclusions must not introduce new information, and recommendations must be justified by the analysis. A report that only describes (no calculations, no evaluation) cannot score highly.',
      check:{ q:'Your team must produce an Engineering Report analysing the brake lever of a bicycle.<br>(a) Outline the main sections of the report and the content of the engineering analysis. (b) Identify two benefits of completing the task collaboratively and one strategy to manage the team.', marks:5,
        steps:['Sections: title page, abstract/summary, introduction, historical development, engineering analysis, conclusion, recommendations, references, appendices.','Analysis content: FBD and lever MA/force calculations, stress in lever (σ = My/I) and FoS, material properties &amp; selection (e.g. forged Al alloy, testing), manufacturing process, CAD orthogonal/sectioned drawing.','Benefit 1: pooled expertise and ideas improve solution quality.','Benefit 2: tasks split and run in parallel – meeting the deadline; peer review reduces errors.','Strategy: assign roles with a Gantt chart and shared cloud document, regular meetings with recorded actions.'],
        criteria:[['Appropriate report sections listed',1],['Engineering analysis content specific (calcs, materials, drawings)',1],['First benefit',1],['Second benefit',1],['Valid team management strategy',1]] } }
    ]});

  HSC.registerModule({ subject:'engineering', id:'e2', title:'Personal and Public Transport', order:2, part:2, topics:T });
  try { delete window.__e2b; } catch(e){ window.__e2b = undefined; }
})();
