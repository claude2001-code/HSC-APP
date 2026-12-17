(function(){
  var BG = '#0f141d';
  function txt(H, g, x, y, s, o){ o = o||{}; return H.svgEl(g,'text',{x:x,y:y,fill:o.fill||H.colors.fg2,'font-size':o.size||13,'text-anchor':o.anchor||'start','font-weight':o.weight||400}, s); }
  /* draw a test tube in SVG: sol = solution colour, ppt = precipitate colour or null */
  function tube(H, g, x, y, sol, ppt, label, bubbles){
    var w = 34, h = 120;
    H.svgEl(g,'path',{d:'M'+x+','+(y+38)+' L'+x+','+(y+h-w/2)+' A'+(w/2)+','+(w/2)+' 0 0 0 '+(x+w)+','+(y+h-w/2)+' L'+(x+w)+','+(y+38)+' Z', fill:sol||'rgba(150,190,255,0.12)'});
    if (ppt) H.svgEl(g,'path',{d:'M'+x+','+(y+h-30)+' L'+x+','+(y+h-w/2)+' A'+(w/2)+','+(w/2)+' 0 0 0 '+(x+w)+','+(y+h-w/2)+' L'+(x+w)+','+(y+h-30)+' Z', fill:ppt});
    if (ppt) for (var i=0;i<10;i++) H.svgEl(g,'circle',{cx:x+4+((i*7)%27), cy:y+50+((i*13)%34), r:1.6, fill:ppt, opacity:0.8});
    if (bubbles) for (var j=0;j<7;j++) H.svgEl(g,'circle',{cx:x+6+((j*9)%24), cy:y+44+((j*17)%60), r:2.5, fill:'none', stroke:'#cfe3ff','stroke-width':1});
    H.svgEl(g,'path',{d:'M'+x+','+y+' L'+x+','+(y+h-w/2)+' A'+(w/2)+','+(w/2)+' 0 0 0 '+(x+w)+','+(y+h-w/2)+' L'+(x+w)+','+y, fill:'none', stroke:H.colors.fg2,'stroke-width':1.6});
    if (label) txt(H, g, x+w/2, y+h+16, label, {anchor:'middle', size:11, fill:H.colors.muted});
  }
  /* generic qualitative-analysis flowchart. cfg {ions:[[id,label]], steps:[{reagent, f(ion)->null|{sol,ppt,bub,obs,done}}]} */
  function flow(root, H, cfg){
    var svg = H.svg(root, 720, 420); var g = H.svgEl(svg,'g');
    var c = H.controls(root); var rd = H.readout(root);
    var opts = cfg.ions.map(function(a){ return {value:a[0], label:a[1]}; }).concat([{value:'?', label:'Mystery'}]);
    var mystery = cfg.ions[0][0], shown = 99, revealed = false;
    var tg = H.toggle(c, {label:'Unknown ion', options:opts, value:cfg.ions[0][0], onChange:function(v){ if (v==='?'){ mystery = cfg.ions[Math.floor(Math.random()*cfg.ions.length)][0]; shown = 1; revealed = false; } else { mystery = v; shown = 99; revealed = true; } draw(); }});
    H.button(c, 'Next test ▸', function(){ shown++; draw(); });
    H.button(c, 'Reveal', function(){ revealed = true; shown = 99; draw(); });
    function draw(){
      H.clear(g);
      var ion = mystery, rows = [];
      for (var i=0;i<cfg.steps.length;i++){ var r = cfg.steps[i].f(ion); if (!r) continue; rows.push({s:cfg.steps[i], r:r}); if (r.done) break; }
      var vis = rows.slice(0, Math.min(rows.length, shown));
      txt(H, g, 16, 22, 'Test sequence (each test on a fresh portion unless stated)', {fill:H.colors.muted, size:12});
      var n = vis.length, rowH = Math.min(62, 360/Math.max(1,rows.length));
      vis.forEach(function(row, k){
        var y = 34 + k*rowH, col = row.r.done ? H.colors.c3 : H.colors.c1;
        H.svgEl(g,'rect',{x:16,y:y,width:260,height:rowH-12,rx:8,fill:'#151c28',stroke:col,'stroke-width':1.4});
        txt(H, g, 26, y+18, (k+1)+'. '+row.s.reagent, {fill:H.colors.fg, size:12.5});
        if (row.s.sub) txt(H, g, 26, y+34, row.s.sub, {fill:H.colors.muted, size:11});
        H.arrow(g, 280, y+(rowH-12)/2, 330, y+(rowH-12)/2, col, 1.6);
        H.svgEl(g,'circle',{cx:350, cy:y+(rowH-12)/2, r:12, fill:row.r.ppt||row.r.sol||'none', stroke:H.colors.fg2,'stroke-width':1.2});
        if (row.r.bub) txt(H, g, 350, y+(rowH-12)/2+4, '○○', {anchor:'middle', size:10, fill:'#cfe3ff'});
        txt(H, g, 372, y+(rowH-12)/2+5, row.r.obs, {fill:row.r.done?H.colors.c3:H.colors.fg2, size:12.5});
      });
      var last = rows[rows.length-1];
      // test tube of the current step
      var cur = vis[vis.length-1];
      if (cur) tube(H, g, 660, 40, cur.r.sol, cur.r.ppt, 'latest', cur.r.bub);
      var name = cfg.ions.filter(function(a){return a[0]===ion;})[0][1];
      if (revealed || shown >= rows.length){
        rd.innerHTML = 'Identified: <b style="color:'+H.colors.c3+'">'+name+'</b> — '+(last.r.done||'');
      } else rd.innerHTML = 'Mystery ion: <b>?</b> — '+vis.length+' of '+rows.length+' tests shown. Predict the ion, then press <b>Next test</b> or <b>Reveal</b>.';
    }
    draw();
  }

  var WHITE = '#e9edf3', LAB = '#1a2230';

  var cationSteps = [
    {reagent:'Add dilute HCl', sub:'Cl⁻ precipitates Ag⁺ and Pb²⁺ only', f:function(i){
      if (i==='Ag'||i==='Pb') return {ppt:WHITE, obs:'White precipitate ('+(i==='Ag'?'AgCl':'PbCl₂')+')'};
      return {sol:i==='Cu'?'rgba(90,170,255,0.45)':i==='Fe2'?'rgba(140,220,160,0.35)':i==='Fe3'?'rgba(230,170,60,0.45)':null, obs:'No precipitate'}; }},
    {reagent:'Confirm: add dilute NH₃ / hot water', sub:'AgCl dissolves in NH₃; PbCl₂ in hot water', f:function(i){
      if (i==='Ag') return {sol:'rgba(200,220,255,0.15)', obs:'Dissolves in NH₃ → [Ag(NH₃)₂]⁺', done:'AgCl white ppt, soluble in dilute NH₃.'};
      if (i==='Pb') return {ppt:'#ffd43b', obs:'Dissolves in hot water; + KI → yellow PbI₂', done:'PbCl₂ soluble in hot water; bright yellow PbI₂ with I⁻.'};
      return null; }},
    {reagent:'Add dilute H₂SO₄', sub:'SO₄²⁻ precipitates Ba²⁺ (and Ca²⁺ if conc.)', f:function(i){
      if (i==='Ba'||i==='Ca') return {ppt:WHITE, obs:'White precipitate ('+(i==='Ba'?'BaSO₄':'CaSO₄, faint')+')'};
      return {sol:i==='Cu'?'rgba(90,170,255,0.45)':i==='Fe2'?'rgba(140,220,160,0.35)':i==='Fe3'?'rgba(230,170,60,0.45)':null, obs:'No precipitate'}; }},
    {reagent:'Confirm: flame test', sub:'distinguishes Ba²⁺ from Ca²⁺', f:function(i){
      if (i==='Ba') return {sol:'#9be37a', obs:'Pale (apple) green flame', done:'BaSO₄ white ppt + pale green flame.'};
      if (i==='Ca') return {sol:'#e8602c', obs:'Brick-red flame', done:'faint CaSO₄ ppt + brick-red flame.'};
      return null; }},
    {reagent:'Add NaOH dropwise', sub:'OH⁻ precipitates remaining cations', f:function(i){
      if (i==='Mg') return {ppt:WHITE, obs:'White ppt Mg(OH)₂, insoluble in excess', done:'white Mg(OH)₂, no flame colour, insoluble in excess NaOH.'};
      if (i==='Cu') return {ppt:'#4d9de0', obs:'Pale blue ppt Cu(OH)₂'};
      if (i==='Fe2') return {ppt:'#4f7f4a', obs:'Dirty-green ppt Fe(OH)₂ (browns in air)'};
      if (i==='Fe3') return {ppt:'#9a4a1c', obs:'Red-brown ppt Fe(OH)₃'};
      return null; }},
    {reagent:'Confirm: complexation', sub:'excess NH₃ (Cu²⁺) or KSCN (Fe³⁺/Fe²⁺)', f:function(i){
      if (i==='Cu') return {sol:'#1f3fd0', obs:'Excess NH₃ → deep blue [Cu(NH₃)₄]²⁺', done:'blue Cu(OH)₂ → deep-blue [Cu(NH₃)₄]²⁺ complex.'};
      if (i==='Fe3') return {sol:'#9e0b0b', obs:'KSCN → blood-red [FeSCN]²⁺', done:'red-brown Fe(OH)₃; blood-red [FeSCN]²⁺.'};
      if (i==='Fe2') return {sol:'rgba(140,220,160,0.35)', obs:'KSCN → no red (until oxidised by H₂O₂)', done:'green Fe(OH)₂; no red with SCN⁻ unless oxidised.'};
      return null; }}
  ];
  var anionSteps = [
    {reagent:'Add dilute HNO₃', sub:'bubble gas through limewater', f:function(i){
      if (i==='CO3') return {bub:true, sol:'rgba(220,230,240,0.35)', obs:'Effervescence; CO₂ turns limewater milky', done:'CO₃²⁻ + 2H⁺ → CO₂ + H₂O.'};
      return {obs:'No gas'}; }},
    {reagent:'Acidified Ba(NO₃)₂', sub:'HNO₃ present stops BaCO₃/Ba₃(PO₄)₂ forming', f:function(i){
      if (i==='SO4') return {ppt:WHITE, obs:'White ppt BaSO₄ (insoluble in acid)', done:'Ba²⁺ + SO₄²⁻ → BaSO₄(s), forms even in acid.'};
      return {obs:'No precipitate'}; }},
    {reagent:'Neutral Ba(NO₃)₂ (then add HNO₃)', sub:'confirm: ammonium molybdate → yellow', f:function(i){
      if (i==='PO4') return {ppt:WHITE, obs:'White ppt Ba₃(PO₄)₂, dissolves in HNO₃', done:'Ba₃(PO₄)₂ white ppt soluble in acid; yellow with ammonium molybdate.'};
      return {obs:'No precipitate'}; }},
    {reagent:'Acidified AgNO₃', sub:'then test ppt with dilute / conc. NH₃', f:function(i){
      if (i==='Cl') return {ppt:WHITE, obs:'White AgCl, soluble in dilute NH₃', done:'Ag⁺ + Cl⁻ → AgCl(s) white.'};
      if (i==='Br') return {ppt:'#efe2b8', obs:'Cream AgBr, soluble in conc. NH₃ only', done:'Ag⁺ + Br⁻ → AgBr(s) cream.'};
      if (i==='I') return {ppt:'#f2e25a', obs:'Pale-yellow AgI, insoluble in NH₃', done:'Ag⁺ + I⁻ → AgI(s) yellow.'};
      return {obs:'No precipitate'}; }},
    {reagent:'Phenolphthalein, then Fe³⁺(aq)', sub:'strong base vs weak base', f:function(i){
      if (i==='OH') return {ppt:'#9a4a1c', sol:'rgba(240,80,170,0.55)', obs:'Deep pink; red-brown Fe(OH)₃ with Fe³⁺', done:'pH ≈ 13, Fe³⁺ + 3OH⁻ → Fe(OH)₃(s).'};
      return {sol:'rgba(240,80,170,0.12)', obs:'Colourless / faint pink (weak base)'}; }},
    {reagent:'Warm with ethanol + conc. H₂SO₄', sub:'esterification (or FeCl₃ → deep red)', f:function(i){
      if (i==='Ac') return {sol:'rgba(255,212,59,0.18)', obs:'Fruity smell of ethyl ethanoate', done:'CH₃COO⁻ + H⁺ → CH₃COOH, then ester forms.'};
      return {obs:'No smell'}; }}
  ];

  /* simple calibration-plot helper on canvas */
  function plotCal(cv, H, o){
    var ax = H.axes(cv, {x0:0, x1:o.xmax, y0:0, y1:o.ymax, xlabel:o.xlabel, ylabel:'Absorbance A', pad:o.pad});
    var ctx = cv.ctx;
    ax.plot(function(x){ return o.m*x + (o.b||0); }, H.colors.c3, 2, 0, Math.min(o.xmax, (o.ymax-(o.b||0))/o.m));
    (o.pts||[]).forEach(function(p){ if (p[1]>o.ymax) return; ctx.fillStyle = H.colors.c3; ctx.beginPath(); ctx.arc(ax.X(p[0]), ax.Y(p[1]), 4.5, 0, 7); ctx.fill(); });
    if (o.yq != null && o.yq <= o.ymax){
      var xq = (o.yq-(o.b||0))/o.m;
      ctx.save(); ctx.setLineDash([5,4]); ctx.strokeStyle = H.colors.c2; ctx.lineWidth=1.6; ctx.beginPath();
      ctx.moveTo(ax.X(0), ax.Y(o.yq)); ctx.lineTo(ax.X(xq), ax.Y(o.yq)); ctx.lineTo(ax.X(xq), ax.Y(0)); ctx.stroke(); ctx.restore();
      ctx.fillStyle = H.colors.c2; ctx.beginPath(); ctx.arc(ax.X(xq), ax.Y(o.yq), 6, 0, 7); ctx.fill();
    }
    return ax;
  }

  var FLAME = {
    Ba:{c:'#9be37a', name:'Ba²⁺', col:'pale (apple) green', lines:[513,524,553]},
    Ca:{c:'#ff6a2b', name:'Ca²⁺', col:'brick red (orange-red)', lines:[554,616,622]},
    Cu:{c:'#33d3b0', name:'Cu²⁺', col:'blue-green', lines:[465,510,515,521]},
    Mg:{c:null, name:'Mg²⁺', col:'no characteristic colour', lines:[]},
    Pb:{c:null, name:'Pb²⁺', col:'no distinctive colour (faint blue-grey)', lines:[406]},
    Ag:{c:null, name:'Ag⁺', col:'no characteristic colour', lines:[]},
    Fe:{c:'#ffb04d', name:'Fe²⁺/Fe³⁺', col:'no reliable colour (orange sparks)', lines:[]},
    Na:{c:'#ffd21f', name:'Na⁺ (contaminant)', col:'intense yellow-orange — masks others', lines:[589]}
  };
  function wl2rgb(l){ var r=0,g=0,b=0; if(l<440){r=-(l-440)/60;b=1;} else if(l<490){g=(l-440)/50;b=1;} else if(l<510){g=1;b=-(l-510)/20;} else if(l<580){r=(l-510)/70;g=1;} else if(l<645){r=1;g=-(l-645)/65;} else r=1; return 'rgb('+Math.round(r*255)+','+Math.round(g*255)+','+Math.round(b*255)+')'; }

  HSC.registerModule({
    subject:'chemistry', id:'c8', title:'Module 8: Applying Chemical Ideas', order:8, part:1,
    topics:[{
      id:'c8a-t1', title:'Analysis of Inorganic Substances',
      iq:'Inquiry question: How are the ions present in the environment identified and measured?',
      points:[
      /* ---------------- 1. monitoring ---------------- */
      { id:'c8a-t1-1', title:'Why we monitor the environment',
        syllabus:'analyse the need for monitoring the environment',
        intuition:'<p>Ions like Pb²⁺, Cu²⁺, NO₃⁻ and PO₄³⁻ are invisible at harmful levels, so the only way to know water is safe is to <b>measure</b> it, repeatedly. Monitoring sets a baseline, detects pollution early (eutrophication, heavy-metal bioaccumulation), checks industry complies with licences and tells us whether remediation is working.</p>',
        visual:{ init:function(root, H){
          var svg = H.svg(root, 720, 360), g = H.svgEl(svg,'g');
          var c = H.controls(root), rd = H.readout(root);
          var sF = H.slider(c,{label:'Fertiliser runoff (<span class="v2">PO₄³⁻</span>)', min:0, max:10, step:0.1, value:3, color:H.colors.c2, onInput:draw});
          var sM = H.slider(c,{label:'Mine discharge (<span class="v4">Pb²⁺</span>)', min:0, max:10, step:0.1, value:2, color:H.colors.c4, onInput:draw});
          var sD = H.slider(c,{label:'Dilution by river flow', min:1, max:10, step:0.1, value:4, onInput:draw});
          function draw(){
            H.clear(g);
            var P = 0.6*sF.value/sD.value*4, Pb = 0.012*sM.value/sD.value*4; // mg/L
            // landscape
            H.svgEl(g,'rect',{x:0,y:0,width:720,height:360,fill:BG});
            H.svgEl(g,'path',{d:'M0,210 C150,190 250,240 400,215 C520,195 600,230 720,210 L720,260 C600,280 520,245 400,265 C250,290 150,240 0,260 Z', fill:P>0.5?'#2f7d3a':'#1f5f9e', opacity:0.85});
            for (var a=0;a<Math.min(40, P*12);a++) H.svgEl(g,'circle',{cx:420+((a*53)%290), cy:222+((a*29)%32), r:3, fill:'#5fbf4a'});
            // farm & mine
            H.svgEl(g,'rect',{x:40,y:110,width:110,height:60,fill:'#3d5a2a'}); txt(H,g,95,100,'Farm',{anchor:'middle',fill:H.colors.c2});
            H.svgEl(g,'path',{d:'M220,170 L260,110 L300,170 Z', fill:'#5a4a3a'}); txt(H,g,260,100,'Mine',{anchor:'middle',fill:H.colors.c4});
            H.arrow(g, 95, 172, 120, 210, H.colors.c2, 2 + sF.value/3);
            H.arrow(g, 260, 172, 280, 212, H.colors.c4, 2 + sM.value/3);
            txt(H,g,560,300,'Algal bloom ⇢ low O₂',{anchor:'middle',fill:P>0.5?H.colors.bad:H.colors.muted,size:12});
            // bars
            function bar(x, label, val, lim, unit, col){
              var hmax = 150, sc = hmax/(lim*3), hh = Math.min(hmax, val*sc);
              H.svgEl(g,'rect',{x:x,y:20,width:44,height:hmax,fill:'#151c28',stroke:H.colors.line2});
              H.svgEl(g,'rect',{x:x,y:20+hmax-hh,width:44,height:hh,fill:col,opacity:0.85});
              var ly = 20+hmax-lim*sc; H.svgEl(g,'line',{x1:x-6,y1:ly,x2:x+50,y2:ly,stroke:H.colors.bad,'stroke-width':2,'stroke-dasharray':'5 3'});
              txt(H,g,x+22,186,label,{anchor:'middle',fill:col,size:12});
              txt(H,g,x+56,ly+4,'limit',{fill:H.colors.bad,size:10});
            }
            bar(500,'PO₄³⁻',P,0.5,'mg/L',H.colors.c2); bar(620,'Pb²⁺',Pb,0.01,'mg/L',H.colors.c4);
            var okP = P<=0.5, okPb = Pb<=0.01;
            rd.innerHTML = '<span class="v2">[PO₄³⁻] = '+H.fmt(P)+' mg L⁻¹</span> '+(okP?'✓ below':'✗ above')+' ecosystem trigger (≈0.5) &nbsp;|&nbsp; <span class="v4">[Pb²⁺] = '+H.fmt(Pb)+' mg L⁻¹</span> '+(okPb?'✓ below':'✗ above')+' drinking-water guideline (0.01 mg L⁻¹)';
          }
          draw();
          H.caption(root,'Illustrative values. Concentrations far below what you can see can still exceed guidelines — hence routine quantitative monitoring.');
        }},
        formula:'<div class="eq"><span class="e">ppm = mg L⁻¹ (dilute aqueous)</span><span class="e"><span class="v1">c</span> = <span class="frac"><span><span class="v2">n</span></span><span><span class="v3">V</span></span></span></span><span class="e"><span class="v2">n</span> = <span class="frac"><span><span class="v4">m</span></span><span>MM</span></span></span></div><table class="tbl"><tr><th>Reason</th><th>Example</th></tr><tr><td>Human health</td><td>Pb²⁺, Hg²⁺, As in drinking water</td></tr><tr><td>Ecosystems</td><td>NO₃⁻/PO₄³⁻ → eutrophication; Cu²⁺ toxic to fish</td></tr><tr><td>Compliance &amp; baseline</td><td>mine/industry licences; detect change over time</td></tr><tr><td>Ethics</td><td>polluter pays; communities downstream have a right to safe water</td></tr></table>',
        trap:'<b>Trap:</b> &ldquo;Analyse&rdquo; needs cause → effect → consequence, not a list. Say <i>which</i> ion, <i>what</i> it does (e.g. Pb²⁺ bioaccumulates, damages nervous system) and <i>why</i> regular quantitative measurement is needed (baseline, trends, compliance).',
        check:{
          q:'A creek sample near an old mine contains 7.5 × 10⁻⁸ mol L⁻¹ Pb²⁺. The Australian drinking-water guideline for lead is 0.01 mg L⁻¹.<br>(a) Determine whether the water meets the guideline. (2 marks)<br>(b) Analyse why ongoing monitoring of this creek is needed. (2 marks)',
          marks:4,
          steps:['m = n × MM: 7.5 × 10⁻⁸ mol L⁻¹ × 207.2 g mol⁻¹ = 1.55 × 10⁻⁵ g L⁻¹','= 1.55 × 10⁻² mg L⁻¹ ≈ 0.016 mg L⁻¹ &gt; 0.01 mg L⁻¹ → does <b>not</b> meet the guideline.','Pb²⁺ is toxic and bioaccumulates up food chains, so even trace levels harm people/organisms using the creek.','Concentrations vary with rainfall and mine activity, so repeated measurement establishes a baseline, detects trends/spikes, enforces compliance and evaluates remediation.'],
          criteria:[['Correctly converts mol L⁻¹ to mg L⁻¹',1],['Compares with guideline and states conclusion',1],['Links Pb²⁺ toxicity/bioaccumulation to need for monitoring',1],['Explains why monitoring must be ongoing (variation, trends, compliance)',1]]
        }
      },
      /* ---------------- 2. flame tests ---------------- */
      { id:'c8a-t1-2', title:'Flame tests for cations',
        syllabus:'conduct qualitative investigations – using flame tests – to test for the presence in aqueous solution of Ba²⁺, Ca²⁺, Cu²⁺ (and recognise Mg²⁺, Pb²⁺, Ag⁺, Fe²⁺, Fe³⁺ give no distinctive colour)',
        intuition:'<p>The flame&apos;s heat promotes electrons in the metal atoms to higher energy levels. When they fall back they emit photons of <b>specific energies</b>, i.e. specific wavelengths, so each element has its own line spectrum and visible colour. If the lines are outside the visible range or very weak, you see no useful colour.</p>',
        visual:{ init:function(root, H){
          var cv = H.canvas(root, 720, 360), ctx = cv.ctx;
          var c = H.controls(root), rd = H.readout(root);
          var ion = 'Ba';
          H.toggle(c,{label:'Metal ion on wire loop', options:['Ba','Ca','Cu','Mg','Pb','Ag','Fe','Na'].map(function(k){return {value:k,label:FLAME[k].name.replace(' (contaminant)','')};}), value:'Ba', onChange:function(v){ ion=v; }});
          H.loop(root, function(t){
            cv.clear(); var F = FLAME[ion];
            // burner
            ctx.fillStyle='#55606f'; ctx.fillRect(150,280,40,70); ctx.fillRect(120,340,100,12);
            // flame
            for (var k=0;k<3;k++){
              var hgt = 150 - k*40 + 8*Math.sin(t*9+k), wd = 34 - k*9;
              var grd = ctx.createLinearGradient(0,280-hgt,0,280);
              var outer = F.c || 'rgba(120,150,255,0.55)';
              grd.addColorStop(0, k===0? outer : 'rgba(120,160,255,0.0)'); grd.addColorStop(1, k===2? 'rgba(90,130,255,0.9)' : (k===0? outer : 'rgba(110,150,255,0.5)'));
              ctx.fillStyle = grd; ctx.globalAlpha = k===0 ? 0.85 : 0.7;
              ctx.beginPath(); ctx.moveTo(170-wd,280); ctx.quadraticCurveTo(170-wd*1.2,280-hgt*0.5,170+3*Math.sin(t*7),280-hgt); ctx.quadraticCurveTo(170+wd*1.2,280-hgt*0.5,170+wd,280); ctx.fill();
            }
            ctx.globalAlpha=1;
            // wire loop
            ctx.strokeStyle='#c9d1dc'; ctx.lineWidth=2; ctx.beginPath(); ctx.moveTo(280,60); ctx.lineTo(190,200); ctx.stroke(); ctx.beginPath(); ctx.arc(184,205,7,0,7); ctx.stroke();
            ctx.fillStyle=H.colors.fg2; ctx.font='13px system-ui'; ctx.textAlign='left';
            ctx.fillText('Nichrome loop, cleaned in conc. HCl', 150, 48);
            // energy level diagram
            ctx.strokeStyle=H.colors.line2; ctx.lineWidth=2;
            var lx=340, ly=[250,190,150,125];
            ly.forEach(function(y,i){ ctx.beginPath(); ctx.moveTo(lx,y); ctx.lineTo(lx+120,y); ctx.stroke(); ctx.fillStyle=H.colors.muted; ctx.fillText('n='+(i+1),lx+126,y+4); });
            var ph = (t*0.8)%1;
            ctx.fillStyle=H.colors.c1; ctx.beginPath(); ctx.arc(lx+40, ph<0.5? H.lerp(250,150,ph*2): H.lerp(150,250,(ph-0.5)*2), 6, 0, 7); ctx.fill();
            if (ph>0.5 && F.lines.length){ var lc = wl2rgb(F.lines[F.lines.length-1]); H.ctxArrow(ctx, lx+60, 200, lx+60+ (ph-0.5)*160, 200-(ph-0.5)*60, lc, 2.5); }
            ctx.fillStyle=H.colors.fg2; ctx.fillText('heat ↑ excite', lx-4, 280); ctx.fillText('emit photon: ΔE = hf', lx+40, 300);
            // spectrum
            var sx=500, sw=200, sy=60;
            ctx.fillStyle='#000'; ctx.fillRect(sx,sy,sw,40);
            F.lines.forEach(function(l){ if(l<400||l>700) return; var x = sx + (l-400)/300*sw; ctx.fillStyle=wl2rgb(l); ctx.fillRect(x-1.5,sy,3,40); });
            ctx.strokeStyle=H.colors.line2; ctx.strokeRect(sx,sy,sw,40);
            ctx.fillStyle=H.colors.muted; ctx.font='11px system-ui'; ctx.textAlign='center';
            [400,500,600,700].forEach(function(l){ ctx.fillText(l, sx+(l-400)/300*sw, sy+54); });
            ctx.fillText('emission line spectrum (nm)', sx+sw/2, sy-8);
            // swatch
            ctx.fillStyle = F.c || '#26303f'; ctx.fillRect(sx+40, 170, 120, 60); ctx.strokeStyle=H.colors.line2; ctx.strokeRect(sx+40,170,120,60);
            ctx.fillStyle=H.colors.fg; ctx.font='13px system-ui'; ctx.fillText('observed colour', sx+100, 160);
          });
          var upd = function(){ var F = FLAME[ion]; rd.innerHTML = '<b>'+F.name+'</b>: '+F.col+'.'; };
          upd(); c.addEventListener('click', upd);
        }},
        formula:'<div class="eq"><span class="e"><span class="v1">ΔE</span> = <span class="v2">h</span><span class="v3">f</span> = <span class="frac"><span><span class="v2">h</span>c</span><span><span class="v4">λ</span></span></span></span></div><table class="tbl"><tr><th>Ion</th><th>Flame colour</th></tr><tr><td>Ba²⁺</td><td>pale / apple green</td></tr><tr><td>Ca²⁺</td><td>brick red (orange-red)</td></tr><tr><td>Cu²⁺</td><td>blue-green</td></tr><tr><td>Mg²⁺, Pb²⁺, Ag⁺, Fe²⁺/Fe³⁺</td><td>no distinctive colour → use precipitation tests</td></tr></table><ul class="vars"><li><b class="v1">ΔE</b> energy gap between levels (J)</li><li><b class="v2">h</b> Planck constant</li><li><b class="v3">f</b> frequency of emitted light</li><li><b class="v4">λ</b> wavelength — unique pattern per element</li></ul>',
        trap:'<b>Trap:</b> Electrons are not &ldquo;burned&rdquo; — light is emitted when excited electrons <b>return to lower levels</b>. Also, flame tests are only confirmatory: Na⁺ contamination masks colours, and Mg²⁺/Pb²⁺/Ag⁺/Fe ions cannot be identified this way.',
        check:{
          q:'Three unlabelled solutions are known to be BaCl₂, CaCl₂ and Cu(NO₃)₂. Explain how flame tests could identify each, and account for the origin of the colours. (4 marks)',
          marks:4,
          steps:['Clean a nichrome loop in conc. HCl until it gives no flame colour; dip in a sample and hold in a blue Bunsen flame.','Pale green → Ba²⁺; brick red → Ca²⁺; blue-green → Cu²⁺ (Cu²⁺ solution also pale blue).','Heat excites electrons to higher energy levels; on returning to lower levels they emit photons with ΔE = hf.','Energy levels differ for each element, so each emits characteristic wavelengths → characteristic colour.'],
          criteria:[['Describes a valid procedure including cleaning the loop',1],['Correct colours for all three ions',1],['Explains excitation and emission of photons on relaxation',1],['Links unique energy levels to characteristic wavelengths',1]]
        }
      },
      /* ---------------- 3. cation flowchart ---------------- */
      { id:'c8a-t1-3', title:'Precipitation & complexation tests: cations',
        syllabus:'conduct qualitative investigations – using precipitation and complexation reactions – to test for Ba²⁺, Ca²⁺, Mg²⁺, Pb²⁺, Ag⁺, Cu²⁺, Fe²⁺, Fe³⁺',
        intuition:'<p>Add reagents in an order that removes one group of ions at a time: Cl⁻ first (only Ag⁺, Pb²⁺ form insoluble chlorides), then SO₄²⁻ (Ba²⁺, Ca²⁺), then OH⁻ (the rest, with tell-tale colours). Complex ions — [Cu(NH₃)₄]²⁺, [FeSCN]²⁺ — give vivid confirmations.</p>',
        visual:{ init:function(root, H){ flow(root, H, {ions:[['Ag','Ag⁺'],['Pb','Pb²⁺'],['Ba','Ba²⁺'],['Ca','Ca²⁺'],['Mg','Mg²⁺'],['Cu','Cu²⁺'],['Fe2','Fe²⁺'],['Fe3','Fe³⁺']], steps:cationSteps}); }},
        formula:'<div class="eq"><span class="e"><span class="v1">Ag⁺</span>(aq) + Cl⁻(aq) → AgCl(s)</span><span class="e"><span class="v2">Ba²⁺</span>(aq) + SO₄²⁻(aq) → BaSO₄(s)</span><span class="e"><span class="v3">Cu²⁺</span>(aq) + 2OH⁻(aq) → Cu(OH)₂(s)</span><span class="e">Cu(OH)₂(s) + 4NH₃ → [Cu(NH₃)₄]²⁺ + 2OH⁻</span><span class="e"><span class="v4">Fe³⁺</span>(aq) + SCN⁻(aq) ⇌ [FeSCN]²⁺(aq)</span></div><ul class="vars"><li><b class="v1">Ag⁺, Pb²⁺</b> white chlorides</li><li><b class="v2">Ba²⁺, Ca²⁺</b> white sulfates (CaSO₄ only slightly)</li><li><b class="v3">Mg²⁺ / Cu²⁺ / Fe²⁺</b> white / blue / green hydroxides</li><li><b class="v4">Fe³⁺</b> red-brown hydroxide, blood-red with SCN⁻</li></ul>',
        trap:'<b>Trap:</b> Order matters. Adding NaOH first precipitates almost every cation (including Ag₂O and Pb(OH)₂), so nothing is identified. Always justify the sequence, write ionic equations with states, and name the <b>colour</b> of each precipitate.',
        check:{
          q:'An unknown solution contains one cation. Adding dilute HCl gives no change. Adding dilute H₂SO₄ gives no change. Adding NaOH gives a blue precipitate, which dissolves in excess aqueous ammonia to form a deep blue solution. Identify the cation, and write net ionic equations for the two reactions with NaOH and NH₃. Justify why the first two tests were needed. (4 marks)',
          marks:4,
          steps:['No ppt with Cl⁻ rules out Ag⁺ and Pb²⁺; no ppt with SO₄²⁻ rules out Ba²⁺ (and Ca²⁺).','Blue hydroxide that forms a deep-blue ammine complex → Cu²⁺.','Cu²⁺(aq) + 2OH⁻(aq) → Cu(OH)₂(s)','Cu(OH)₂(s) + 4NH₃(aq) → [Cu(NH₃)₄]²⁺(aq) + 2OH⁻(aq)'],
          criteria:[['Identifies Cu²⁺',1],['Justifies elimination of Ag⁺/Pb²⁺ and Ba²⁺/Ca²⁺',1],['Correct precipitation equation with states',1],['Correct complexation equation with states',1]]
        }
      },
      /* ---------------- 4. anion flowchart ---------------- */
      { id:'c8a-t1-4', title:'Precipitation & other tests: anions',
        syllabus:'conduct qualitative investigations to test for Cl⁻, Br⁻, I⁻, OH⁻, CH₃COO⁻, CO₃²⁻, SO₄²⁻, PO₄³⁻',
        intuition:'<p>Acid first: carbonate fizzes, and keeping the solution acidic stops BaCO₃ and Ba₃(PO₄)₂ forming, so a Ba²⁺ precipitate in acid must be BaSO₄. Silver ions then sort the halides by colour, while OH⁻ and acetate are found from their basicity and esterification.</p>',
        visual:{ init:function(root, H){ flow(root, H, {ions:[['CO3','CO₃²⁻'],['SO4','SO₄²⁻'],['PO4','PO₄³⁻'],['Cl','Cl⁻'],['Br','Br⁻'],['I','I⁻'],['OH','OH⁻'],['Ac','CH₃COO⁻']], steps:anionSteps}); }},
        formula:'<div class="eq"><span class="e"><span class="v1">CO₃²⁻</span> + 2H⁺ → CO₂(g) + H₂O(l)</span><span class="e">Ba²⁺ + <span class="v2">SO₄²⁻</span> → BaSO₄(s)</span><span class="e">3Ba²⁺ + 2<span class="v3">PO₄³⁻</span> → Ba₃(PO₄)₂(s)</span><span class="e">Ag⁺ + <span class="v4">X⁻</span> → AgX(s)</span><span class="e">Fe³⁺ + 3<span class="v5">OH⁻</span> → Fe(OH)₃(s)</span><span class="e"><span class="v6">CH₃COOH</span> + C₂H₅OH ⇌ CH₃COOC₂H₅ + H₂O</span></div><ul class="vars"><li><b class="v4">AgCl</b> white, <b class="v4">AgBr</b> cream, <b class="v4">AgI</b> yellow</li><li><b class="v1">CO₃²⁻</b> CO₂ turns limewater milky</li><li><b class="v3">PO₄³⁻</b> Ba₃(PO₄)₂ dissolves in acid; yellow with molybdate</li><li><b class="v6">acetate</b> fruity ester smell</li></ul>',
        trap:'<b>Trap:</b> Use HNO₃ (not HCl or H₂SO₄) to acidify — HCl adds Cl⁻ that precipitates with Ag⁺, H₂SO₄ adds SO₄²⁻ that precipitates with Ba²⁺, giving false positives.',
        check:{
          q:'A student adds dilute HNO₃ to a solution of a sodium salt: no gas forms. Acidified Ba(NO₃)₂ gives no precipitate. Acidified AgNO₃ gives a cream precipitate that dissolves only in concentrated ammonia. (a) Identify the anion and write the net ionic equation. (b) Explain why the solution was acidified with HNO₃ rather than HCl. (3 marks)',
          marks:3,
          steps:['Cream precipitate with Ag⁺, soluble only in conc. NH₃ → bromide.','Ag⁺(aq) + Br⁻(aq) → AgBr(s)','HCl would add Cl⁻, which precipitates white AgCl with Ag⁺ — a false positive / masks the result. HNO₃ adds no precipitating anion (all nitrates soluble).'],
          criteria:[['Identifies Br⁻ with reason',1],['Correct net ionic equation with states',1],['Explains Cl⁻ from HCl would give a false positive whereas nitrates are soluble',1]]
        }
      },
      /* ---------------- 5. gravimetric ---------------- */
      { id:'c8a-t1-5', title:'Gravimetric analysis',
        syllabus:'conduct investigations and/or process data involving gravimetric analysis',
        intuition:'<p>Turn the ion you want into an insoluble solid of known formula, collect <b>all</b> of it, dry it to constant mass and weigh it. Mass → moles of precipitate → moles of ion (via the formula) → mass and % of ion in the sample.</p>',
        visual:{ init:function(root, H){
          var svg = H.svg(root, 720, 340), g = H.svgEl(svg,'g');
          var c = H.controls(root), rd = H.readout(root);
          var P = { S:{ppt:'BaSO₄', Mp:233.4, ion:'SO₄²⁻', Mi:96.07, k:1, reag:'excess BaCl₂'}, Cl:{ppt:'AgCl', Mp:143.4, ion:'Cl⁻', Mi:35.45, k:1, reag:'excess AgNO₃'}, Fe:{ppt:'Fe₂O₃', Mp:159.7, ion:'Fe', Mi:55.85, k:2, reag:'NH₃ then ignite'} };
          var cur = 'S', heats = 3;
          H.toggle(c,{label:'Analyte', options:[{value:'S',label:'SO₄²⁻ as BaSO₄'},{value:'Cl',label:'Cl⁻ as AgCl'},{value:'Fe',label:'Fe as Fe₂O₃'}], value:'S', onChange:function(v){cur=v; draw();}});
          var sS = H.slider(c,{label:'Sample mass <span class="v1">m<sub>sample</sub></span>', min:0.5, max:5, step:0.01, value:2.50, unit:'g', color:H.colors.c1, onInput:draw});
          var sP = H.slider(c,{label:'Dry precipitate <span class="v2">m<sub>ppt</sub></span>', min:0.05, max:3, step:0.01, value:1.86, unit:'g', color:H.colors.c2, onInput:draw});
          H.button(c,'Heat → cool → weigh', function(){ heats = Math.min(5, heats+1); draw(); });
          H.button(c,'Reset drying', function(){ heats = 0; draw(); });
          function draw(){
            H.clear(g); var p = P[cur];
            var labels = ['Dissolve','Add '+p.reag,'Filter & wash','Dry to const. mass','Weigh'];
            labels.forEach(function(l,i){ var x=14+i*142; H.svgEl(g,'rect',{x:x,y:14,width:126,height:34,rx:8,fill:'#151c28',stroke:H.colors.line2}); txt(H,g,x+63,36,l,{anchor:'middle',size:11.5,fill:H.colors.fg}); if(i<4) H.arrow(g,x+126,31,x+142,31,H.colors.muted,1.4); });
            // drying curve
            var wet = sP.value*1.35, masses=[]; for (var k=0;k<=5;k++) masses.push(sP.value + (wet-sP.value)*Math.pow(0.25,k)*(k>=3?0:1));
            txt(H,g,20,82,'Mass after each heating (g)',{fill:H.colors.muted,size:12});
            for (var k2=0;k2<=heats;k2++){ var hh = 120*masses[k2]/wet; var x2 = 30+k2*44; H.svgEl(g,'rect',{x:x2,y:220-hh,width:30,height:hh,fill:H.colors.c2,opacity:k2===heats?1:0.45}); txt(H,g,x2+15,236,H.fmt(masses[k2],3),{anchor:'middle',size:10.5}); }
            var constant = heats>=4;
            txt(H,g,30,262, constant? 'Two consecutive readings equal → constant mass ✓' : 'Not yet constant — water still present (mass too high)', {fill:constant?H.colors.good:H.colors.warn,size:12});
            // calc
            var mp = masses[heats];
            var n = mp/p.Mp, ni = n*p.k, mi = ni*p.Mi, pct = 100*mi/sS.value;
            var x0=330;
            txt(H,g,x0,90,'n('+p.ppt+') = '+H.fmt(mp,3)+' g ÷ '+p.Mp+' g mol⁻¹ = '+H.fmt(n,3)+' mol',{fill:H.colors.c2,size:13});
            txt(H,g,x0,118,'n('+p.ion+') = '+(p.k===2?'2 × ':'')+'n('+p.ppt+') = '+H.fmt(ni,3)+' mol',{fill:H.colors.fg2,size:13});
            txt(H,g,x0,146,'m('+p.ion+') = '+H.fmt(ni,3)+' × '+p.Mi+' = '+H.fmt(mi,3)+' g',{fill:H.colors.c3,size:13});
            txt(H,g,x0,174,'%('+p.ion+') = '+H.fmt(mi,3)+' ÷ '+H.fmt(sS.value,3)+' × 100',{fill:H.colors.c1,size:13});
            // pie
            var fr = Math.min(1,pct/100), cx=560, cy=260, r=52, a=fr*2*Math.PI;
            H.svgEl(g,'circle',{cx:cx,cy:cy,r:r,fill:'#1c2533',stroke:H.colors.line2});
            if (fr>=0.999) H.svgEl(g,'circle',{cx:cx,cy:cy,r:r,fill:H.colors.c3});
            else if (fr>0) H.svgEl(g,'path',{d:'M'+cx+','+cy+' L'+cx+','+(cy-r)+' A'+r+','+r+' 0 '+(a>Math.PI?1:0)+' 1 '+(cx+r*Math.sin(a))+','+(cy-r*Math.cos(a))+' Z', fill:H.colors.c3});
            txt(H,g,cx+r+12,cy+5,H.fmt(pct,3)+' %',{fill:H.colors.c3,size:18,weight:600});
            rd.innerHTML = '% '+p.ion+' = <b style="color:'+H.colors.c3+'">'+H.fmt(pct,3)+' %</b>'+(pct>100?' — impossible: precipitate not dry or contaminated!':'')+(constant?'':' (overestimated: not dried to constant mass)');
          }
          draw();
        }},
        formula:'<div class="eq"><span class="e"><span class="v4">n</span> = <span class="frac"><span><span class="v2">m<sub>ppt</sub></span></span><span>MM<sub>ppt</sub></span></span></span><span class="e"><span class="v3">m<sub>ion</sub></span> = <span class="v4">n</span><sub>ion</sub> × MM<sub>ion</sub></span><span class="e">% = <span class="frac"><span><span class="v3">m<sub>ion</sub></span></span><span><span class="v1">m<sub>sample</sub></span></span></span> × 100</span></div><ul class="vars"><li><b class="v2">m<sub>ppt</sub></b> dry precipitate mass (g)</li><li><b class="v4">n</b> moles (use mole ratio in formula)</li><li><b class="v3">m<sub>ion</sub></b> mass of analyte (g)</li><li><b class="v1">m<sub>sample</sub></b> original sample mass (g)</li></ul>',
        trap:'<b>Trap:</b> Know the direction of each error: precipitate not dried to constant mass → % too <b>high</b>; precipitate lost through filter paper or partly soluble (e.g. too much wash water) → % too <b>low</b>; co-precipitated impurities → too <b>high</b>. Validity requires an insoluble precipitate of known formula and excess precipitating reagent.',
        check:{
          q:'A 2.50 g sample of lawn fertiliser was dissolved in water and excess BaCl₂(aq) added. The BaSO₄ precipitate was filtered, washed and dried to constant mass of 1.86 g. Calculate the percentage by mass of sulfate in the fertiliser, and state one reason the precipitate is washed. (4 marks)',
          marks:4,
          steps:['MM(BaSO₄) = 137.3 + 32.07 + 4(16.00) = 233.4 g mol⁻¹; n(BaSO₄) = 1.86 ÷ 233.4 = 7.97 × 10⁻³ mol','n(SO₄²⁻) = n(BaSO₄) = 7.97 × 10⁻³ mol (1:1)','m(SO₄²⁻) = 7.97 × 10⁻³ × 96.07 = 0.766 g','% SO₄²⁻ = 0.766 ÷ 2.50 × 100 = 30.6 %','Washing removes soluble ions (e.g. excess Ba²⁺, Cl⁻) that would otherwise add mass and give an overestimate.'],
          criteria:[['Calculates moles of BaSO₄',1],['Uses 1:1 ratio and calculates mass of sulfate',1],['Correct percentage (30.6 %) with appropriate sig figs',1],['Valid reason for washing linked to accuracy',1]]
        }
      },
      /* ---------------- 6. Mohr titration ---------------- */
      { id:'c8a-t1-6', title:'Precipitation titration (Mohr method)',
        syllabus:'conduct investigations and/or process data involving precipitation titrations',
        intuition:'<p>Ag⁺ from the burette precipitates Cl⁻ as white AgCl. Chromate indicator stays yellow while Cl⁻ is present because AgCl is less soluble than Ag₂CrO₄; the first slight excess of Ag⁺ after all Cl⁻ is used forms red-brown Ag₂CrO₄ — the endpoint.</p>',
        visual:{ init:function(root, H){
          var cv = H.canvas(root, 720, 360), ctx = cv.ctx;
          var c = H.controls(root), rd = H.readout(root);
          var sV = H.slider(c,{label:'AgNO₃ added <span class="v1">V</span>', min:0, max:40, step:0.05, value:12, unit:'mL', color:H.colors.c1, onInput:draw});
          var sC = H.slider(c,{label:'[Cl⁻] in 20.00 mL sample <span class="v2">c</span>', min:0.02, max:0.09, step:0.001, value:0.046, unit:'M', color:H.colors.c2, onInput:draw});
          var cAg = 0.0500, Vs = 20.00, Ksp = 1.77e-10;
          function chem(V){ var Vt = (Vs+V)/1000, C = sC.value*Vs/1000/Vt, A = cAg*V/1000/Vt, d = C-A; var Cl = (d + Math.sqrt(d*d+4*Ksp))/2; return {Cl:Cl, Ag:Ksp/Cl}; }
          function draw(){
            cv.clear();
            var Veq = sC.value*Vs/cAg;
            var ax = H.axes(cv,{x0:0,x1:40,y0:0,y1:10,xlabel:'Volume of 0.0500 M AgNO₃ added (mL)',ylabel:'pAg = −log[Ag⁺]',pad:{l:300,r:16,t:16,b:40},xticks:4});
            ax.plot(function(v){ return -Math.log10(chem(v).Ag); }, H.colors.c1, 2.2);
            ctx.save(); ctx.setLineDash([4,4]); ctx.strokeStyle=H.colors.c2; ctx.beginPath(); ctx.moveTo(ax.X(Veq),ax.Y(0)); ctx.lineTo(ax.X(Veq),ax.Y(10)); ctx.stroke(); ctx.restore();
            ctx.fillStyle=H.colors.c2; ctx.font='11px system-ui'; ctx.textAlign='left'; ctx.fillText('equivalence '+H.fmt(Veq,3)+' mL', ax.X(Veq)+4, ax.Y(9.4));
            var s = chem(sV.value); ctx.fillStyle=H.colors.fg; ctx.beginPath(); ctx.arc(ax.X(sV.value), ax.Y(-Math.log10(s.Ag)), 5, 0, 7); ctx.fill();
            // flask
            var end = s.Ag*s.Ag*0.005 > 1.12e-12;
            var fx=150, fy=320;
            ctx.fillStyle='#55606f'; ctx.fillRect(fx-4,20,8,120); ctx.fillStyle=H.colors.c1; ctx.fillRect(fx-3,20+120*sV.value/40,6,120*(1-sV.value/40)); ctx.fillRect(fx-1,140,2,30);
            ctx.font='11px system-ui'; ctx.fillStyle=H.colors.muted; ctx.textAlign='center'; ctx.fillText('burette Ag⁺', fx, 14);
            ctx.beginPath(); ctx.moveTo(fx-18,180); ctx.lineTo(fx-18,215); ctx.lineTo(fx-80,fy); ctx.lineTo(fx+80,fy); ctx.lineTo(fx+18,215); ctx.lineTo(fx+18,180);
            ctx.strokeStyle=H.colors.fg2; ctx.lineWidth=1.8; ctx.stroke();
            ctx.save(); ctx.clip(); ctx.fillStyle = end ? '#b0452a' : '#e8d24a'; ctx.globalAlpha=0.8; ctx.fillRect(fx-80,250,160,80);
            ctx.globalAlpha=1; var nppt = Math.min(1, sV.value/Math.max(Veq,0.01)); ctx.fillStyle='rgba(240,240,240,0.85)';
            for (var i=0;i<Math.round(80*nppt);i++){ ctx.beginPath(); ctx.arc(fx-60+((i*37)%120), 262+((i*23)%55), 2.2, 0, 7); ctx.fill(); }
            ctx.restore();
            ctx.fillStyle=H.colors.fg2; ctx.textAlign='center'; ctx.fillText(end?'red-brown Ag₂CrO₄: ENDPOINT':'yellow CrO₄²⁻ + white AgCl', fx, fy+22);
            rd.innerHTML = '[Cl⁻] = '+H.fmt(s.Cl,3)+' M, [Ag⁺] = '+H.fmt(s.Ag,3)+' M &nbsp;|&nbsp; '+(end?'<b style="color:'+H.colors.bad+'">Endpoint reached</b> — titre ≈ '+H.fmt(Veq,3)+' mL → c(Cl⁻) = '+H.fmt(cAg*Veq/Vs,3)+' M':'Before endpoint: Cl⁻ still in excess');
          }
          draw();
        }},
        formula:'<div class="eq"><span class="e">Ag⁺(aq) + Cl⁻(aq) → AgCl(s) <small>(white)</small></span><span class="e">2Ag⁺(aq) + CrO₄²⁻(aq) → Ag₂CrO₄(s) <small>(red-brown)</small></span><span class="e"><span class="v3">n</span> = <span class="v2">c</span><span class="v1">V</span></span><span class="e"><span class="v3">n</span>(Cl⁻) = <span class="v3">n</span>(Ag⁺)</span></div><ul class="vars"><li><b class="v1">V</b> titre / aliquot volume (L)</li><li><b class="v2">c</b> concentration (mol L⁻¹)</li><li><b class="v3">n</b> moles, 1:1 at equivalence</li></ul>',
        trap:'<b>Trap:</b> Mohr needs pH ≈ 7–10: in acid CrO₄²⁻ becomes Cr₂O₇²⁻ (endpoint late), in strong base Ag⁺ precipitates as Ag₂O. Endpoint ≠ equivalence point — a tiny excess Ag⁺ is needed to see the colour; a blank titration corrects for it.',
        check:{
          q:'A 20.00 mL sample of bore water was titrated with 0.0500 mol L⁻¹ AgNO₃ using K₂CrO₄ indicator. The mean concordant titre was 18.40 mL. Calculate the chloride concentration in mg L⁻¹ and explain the colour change at the endpoint. (4 marks)',
          marks:4,
          steps:['n(Ag⁺) = 0.0500 × 0.01840 = 9.20 × 10⁻⁴ mol = n(Cl⁻) (1:1)','c(Cl⁻) = 9.20 × 10⁻⁴ ÷ 0.02000 = 0.0460 mol L⁻¹','Mass conc. = 0.0460 × 35.45 = 1.63 g L⁻¹ = 1.63 × 10³ mg L⁻¹','AgCl is less soluble, so it precipitates first; once Cl⁻ is used up, excess Ag⁺ reacts with CrO₄²⁻ forming red-brown Ag₂CrO₄ — yellow → red-brown tint.'],
          criteria:[['Calculates moles of Ag⁺ and applies 1:1 ratio',1],['Calculates mol L⁻¹ of Cl⁻',1],['Converts to mg L⁻¹ correctly',1],['Explains endpoint via preferential precipitation of AgCl then Ag₂CrO₄',1]]
        }
      },
      /* ---------------- 7. colorimetry / UV-Vis ---------------- */
      { id:'c8a-t1-7', title:'Colorimetry & UV-Vis spectrophotometry',
        syllabus:'conduct investigations and/or process data to determine the concentration of coloured species in aqueous solution using colourimetry and ultraviolet-visible spectrophotometry',
        intuition:'<p>A coloured solution absorbs some wavelengths; the more absorbing particles the light passes, the less gets through. Choose the wavelength the species absorbs most (λ<sub>max</sub>, the complementary colour), measure standards to draw a straight calibration line, then read the unknown off it.</p>',
        visual:{ init:function(root, H){
          var cv = H.canvas(root, 720, 380), ctx = cv.ctx;
          var c = H.controls(root), rd = H.readout(root);
          var sE = H.slider(c,{label:'Molar absorptivity <span class="v1">ε</span>', min:5, max:30, step:0.5, value:12, unit:'L mol⁻¹ cm⁻¹', color:H.colors.c1, onInput:draw});
          var sL = H.slider(c,{label:'Path length <span class="v2">l</span>', min:0.5, max:2, step:0.1, value:1, unit:'cm', color:H.colors.c2, onInput:draw});
          var sC = H.slider(c,{label:'Concentration <span class="v3">c</span>', min:0, max:0.08, step:0.001, value:0.025, unit:'mol L⁻¹', color:H.colors.c3, onInput:draw});
          var lam = 'max';
          H.toggle(c,{label:'Wavelength', options:[{value:'max',label:'λmax 620 nm (orange)'},{value:'off',label:'480 nm (blue)'}], value:'max', onChange:function(v){lam=v; draw();}});
          function draw(){
            cv.clear();
            var ef = lam==='max'?1:0.2, eps = sE.value*ef, A = eps*sL.value*sC.value, T = Math.pow(10,-A);
            // schematic
            var y=60; ctx.font='12px system-ui'; ctx.textAlign='center';
            ctx.fillStyle='#ffe9a8'; ctx.beginPath(); ctx.arc(40,y,14,0,7); ctx.fill(); ctx.fillStyle=H.colors.muted; ctx.fillText('lamp',40,y+32);
            var lc = lam==='max'? '#ff9a3c' : '#4d8bff';
            ctx.fillStyle='#2a3446'; ctx.fillRect(90,y-22,60,44); ctx.fillStyle=H.colors.muted; ctx.fillText('filter /',120,y+36); ctx.fillText('monochromator',120,y+50);
            ctx.strokeStyle=lc; ctx.lineWidth=8; ctx.beginPath(); ctx.moveTo(150,y); ctx.lineTo(220,y); ctx.stroke();
            ctx.fillStyle=H.colors.c1; ctx.fillText('I₀',185,y-12);
            var cx=220, cw=40*sL.value;
            ctx.fillStyle='rgba(40,110,255,'+Math.min(0.9,sC.value*10)+')'; ctx.fillRect(cx,y-26,cw,52); ctx.strokeStyle=H.colors.fg2; ctx.lineWidth=1.5; ctx.strokeRect(cx,y-26,cw,52);
            ctx.strokeStyle=H.colors.c2; H.ctxArrow(ctx,cx,y+34,cx+cw,y+34,H.colors.c2,1.5); ctx.fillStyle=H.colors.c2; ctx.fillText('l',cx+cw/2,y+48);
            ctx.globalAlpha = Math.max(0.05,T); ctx.strokeStyle=lc; ctx.lineWidth=8; ctx.beginPath(); ctx.moveTo(cx+cw,y); ctx.lineTo(cx+cw+90,y); ctx.stroke(); ctx.globalAlpha=1;
            ctx.fillStyle=H.colors.fg; ctx.fillText('I',cx+cw+45,y-12);
            ctx.fillStyle='#3a475c'; ctx.fillRect(cx+cw+90,y-20,40,40); ctx.fillStyle=H.colors.muted; ctx.fillText('detector',cx+cw+110,y+36);
            // absorption spectrum mini
            var sx=470, sw=230, sy=110;
            ctx.strokeStyle=H.colors.line2; ctx.strokeRect(sx,10,sw,sy-10);
            ctx.beginPath(); ctx.strokeStyle=H.colors.c1; ctx.lineWidth=2;
            for (var l=400;l<=700;l+=3){ var a = Math.exp(-Math.pow((l-620)/55,2)); var px=sx+(l-400)/300*sw, py=sy-6-a*80; if(l===400) ctx.moveTo(px,py); else ctx.lineTo(px,py); } ctx.stroke();
            var lx = sx+((lam==='max'?620:480)-400)/300*sw; ctx.strokeStyle=lc; ctx.setLineDash([4,3]); ctx.beginPath(); ctx.moveTo(lx,12); ctx.lineTo(lx,sy); ctx.stroke(); ctx.setLineDash([]);
            ctx.fillStyle=H.colors.muted; ctx.font='11px system-ui'; ctx.fillText('Cu²⁺ complex absorbance, 400–700 nm', sx+sw/2, sy+14);
            // calibration
            var slope = eps*sL.value;
            var ax = plotCal(cv, H, {xmax:0.08, ymax:2, m:slope, pts:[0.01,0.02,0.03,0.04,0.05].map(function(x){return [x, slope*x];}), yq:A, xlabel:'Concentration c (mol L⁻¹)', pad:{l:56,r:16,t:140,b:38}});
            rd.innerHTML = '<span class="v4">A</span> = <span class="v1">ε</span><span class="v2">l</span><span class="v3">c</span> = '+H.fmt(eps,3)+' × '+H.fmt(sL.value,2)+' × '+H.fmt(sC.value,2)+' = <b>'+H.fmt(A,3)+'</b> &nbsp;|&nbsp; I/I₀ = '+H.fmt(100*T,3)+' % transmitted'+(A>1.5?' — <span style="color:'+H.colors.warn+'">too absorbing: dilute (Beer–Lambert linear only at low A)</span>':'')+(lam==='off'?' — <span style="color:'+H.colors.warn+'">off λmax: low sensitivity (flat slope)</span>':'');
          }
          draw();
        }},
        formula:'<div class="eq"><span class="e"><span class="v4">A</span> = <span class="v1">ε</span><span class="v2">l</span><span class="v3">c</span> = log<sub>10</sub><span class="frac"><span><span class="v5">I<sub>o</sub></span></span><span><span class="v6">I</span></span></span></span></div><ul class="vars"><li><b class="v4">A</b> absorbance (no units)</li><li><b class="v1">ε</b> molar absorptivity (L mol⁻¹ cm⁻¹), depends on λ</li><li><b class="v2">l</b> path length (cm)</li><li><b class="v3">c</b> concentration (mol L⁻¹)</li><li><b class="v5">I<sub>o</sub></b> incident intensity</li><li><b class="v6">I</b> transmitted intensity</li></ul>',
        trap:'<b>Trap:</b> Set the filter/wavelength to the colour the solution <b>absorbs</b> (complementary to what you see: a blue solution absorbs orange-red), not the colour it appears. Only interpolate within the standards — readings above the highest standard must be diluted and the dilution factor applied.',
        check:{
          q:'Cu²⁺ standards gave absorbances (1.00 cm cell, 620 nm): 0.010 M → 0.12; 0.020 M → 0.24; 0.030 M → 0.36; 0.040 M → 0.48. A 10.0 mL sample of mine effluent was diluted to 100.0 mL and gave A = 0.30. Determine (a) ε and (b) the Cu²⁺ concentration in the original effluent. (4 marks)',
          marks:4,
          steps:['Calibration is linear through origin: slope = 0.12 ÷ 0.010 = 12 L mol⁻¹ = εl','ε = 12 ÷ 1.00 cm = 12 L mol⁻¹ cm⁻¹','Diluted solution: c = A ÷ (εl) = 0.30 ÷ 12 = 0.025 mol L⁻¹ (lies within standards ✓)','Dilution factor 100.0 ÷ 10.0 = 10 → original [Cu²⁺] = 0.25 mol L⁻¹'],
          criteria:[['Determines slope / ε with units',1],['Uses A = εlc or graph to find diluted concentration',1],['Applies dilution factor correctly',1],['Final answer 0.25 mol L⁻¹ with units',1]]
        }
      },
      /* ---------------- 8. AAS ---------------- */
      { id:'c8a-t1-8', title:'Atomic absorption spectroscopy (AAS)',
        syllabus:'conduct investigations and/or process data to determine the concentration of metal ions in aqueous solution using atomic absorption spectroscopy',
        intuition:'<p>A hollow-cathode lamp made of the target metal emits exactly the wavelengths that metal&apos;s atoms absorb. The sample is sprayed into a flame, ions become free gaseous atoms, and the fraction of lamp light absorbed is proportional to how many of that metal&apos;s atoms are present — so AAS is highly specific and sensitive (ppm–ppb).</p>',
        visual:{ init:function(root, H){
          var cv = H.canvas(root, 720, 380), ctx = cv.ctx;
          var c = H.controls(root), rd = H.readout(root);
          var M = { Pb:{l:217.0, m:0.045, col:H.colors.c4}, Cu:{l:324.8, m:0.090, col:H.colors.c1}, Fe:{l:248.3, m:0.060, col:H.colors.c2}, Ca:{l:422.7, m:0.075, col:H.colors.c3} };
          var cur='Pb';
          H.toggle(c,{label:'Lamp / metal', options:['Pb','Cu','Fe','Ca'], value:'Pb', onChange:function(v){cur=v;}});
          var sA = H.slider(c,{label:'Sample absorbance <span class="v4">A</span>', min:0, max:0.5, step:0.001, value:0.207, color:H.colors.c4});
          var sD = H.slider(c,{label:'Dilution factor', min:1, max:20, step:1, value:10});
          var noise = [0.003,-0.004,0.002,-0.002,0.004];
          H.loop(root, function(t){
            cv.clear(); var m = M[cur], A = sA.value;
            ctx.font='12px system-ui'; ctx.textAlign='center';
            var y=55;
            ctx.fillStyle='#3a475c'; ctx.fillRect(20,y-18,70,36); ctx.fillStyle=m.col; ctx.fillRect(80,y-10,10,20);
            ctx.fillStyle=H.colors.muted; ctx.fillText('hollow-cathode',55,y+32); ctx.fillText(cur+' lamp',55,y+46);
            // flame
            for (var k=0;k<14;k++){ var fx=170+k*7; var fh=26+6*Math.sin(t*10+k); ctx.fillStyle='rgba(90,140,255,0.55)'; ctx.fillRect(fx,y+18-fh,6,fh); }
            ctx.fillStyle='#55606f'; ctx.fillRect(160,y+18,110,8); ctx.fillStyle=H.colors.muted; ctx.fillText('flame: sample nebulised → atoms',215,y+42);
            // atoms
            var na = Math.round(A*60); for (var j=0;j<na;j++){ ctx.fillStyle=m.col; ctx.beginPath(); ctx.arc(175+((j*31+t*20)%90), y-8+((j*17)%18), 2.3, 0, 7); ctx.fill(); }
            ctx.strokeStyle=m.col; ctx.lineWidth=5; ctx.beginPath(); ctx.moveTo(90,y); ctx.lineTo(170,y); ctx.stroke();
            ctx.globalAlpha=Math.max(0.1,Math.pow(10,-A)); ctx.beginPath(); ctx.moveTo(265,y); ctx.lineTo(330,y); ctx.stroke(); ctx.globalAlpha=1;
            ctx.fillStyle='#2a3446'; ctx.fillRect(330,y-18,60,36); ctx.fillStyle=H.colors.muted; ctx.fillText('monochromator',360,y+32); ctx.fillText(m.l+' nm',360,y+46);
            ctx.strokeStyle=m.col; ctx.globalAlpha=Math.max(0.1,Math.pow(10,-A)); ctx.beginPath(); ctx.moveTo(390,y); ctx.lineTo(430,y); ctx.stroke(); ctx.globalAlpha=1;
            ctx.fillStyle='#3a475c'; ctx.fillRect(430,y-18,40,36); ctx.fillStyle=H.colors.muted; ctx.fillText('detector',450,y+32);
            ctx.fillStyle=H.colors.fg; ctx.textAlign='left'; ctx.fillText('A = '+A.toFixed(3), 490, y+4);
            var pts = [0,2,4,6,8].map(function(x,i){ return [x, Math.max(0, m.m*x + (i?noise[i]:0))]; });
            var ax = plotCal(cv, H, {xmax:10, ymax:0.5, m:m.m, pts:pts, yq:A, xlabel:'Standard concentration ('+cur+', mg L⁻¹ = ppm)', pad:{l:56,r:16,t:130,b:38}});
          });
          function upd(){ var m=M[cur], cm = sA.value/m.m; rd.innerHTML = 'Measured: <b>'+H.fmt(cm,3)+' mg L⁻¹</b>'+(cm>8?' <span style="color:'+H.colors.warn+'">(outside standards — dilute further!)</span>':'')+' × dilution '+sD.value+' = original <b style="color:'+H.colors.c3+'">'+H.fmt(cm*sD.value,3)+' mg L⁻¹</b> '+cur; }
          upd(); c.addEventListener('input', upd); c.addEventListener('click', upd);
        }},
        formula:'<div class="eq"><span class="e"><span class="v4">A</span> ∝ <span class="v3">c</span> <small>(calibration curve)</small></span><span class="e"><span class="v3">c</span><sub>orig</sub> = <span class="v3">c</span><sub>measured</sub> × <span class="frac"><span><span class="v1">V</span><sub>final</sub></span><span><span class="v1">V</span><sub>aliquot</sub></span></span></span><span class="e">c<sub>1</sub>V<sub>1</sub> = c<sub>2</sub>V<sub>2</sub></span><span class="e">mol L⁻¹ = <span class="frac"><span>g L⁻¹</span><span>MM</span></span></span></div><ul class="vars"><li><b class="v4">A</b> absorbance at metal-specific λ</li><li><b class="v3">c</b> metal concentration (often mg L⁻¹ = ppm)</li><li><b class="v1">V</b> volumes in dilution</li></ul>',
        trap:'<b>Trap:</b> AAS measures absorption by free <b>ground-state atoms</b> in the flame, not emission and not ions in solution. Its selectivity comes from the lamp being made of the same element. Always state the blank (0 ppm) standard is used to zero the instrument.',
        check:{
          q:'Lead standards analysed by AAS at 217.0 nm gave: 0 ppm → 0.000; 2.0 ppm → 0.090; 4.0 ppm → 0.180; 6.0 ppm → 0.270; 8.0 ppm → 0.360. A 25.0 mL river sample was diluted to 250.0 mL and gave A = 0.207. Calculate the Pb²⁺ concentration of the river water in mg L⁻¹ and mol L⁻¹, and explain why AAS is suitable. (4 marks)',
          marks:4,
          steps:['Slope = 0.360 ÷ 8.0 = 0.045 ppm⁻¹; diluted c = 0.207 ÷ 0.045 = 4.6 mg L⁻¹','Dilution factor 250.0 ÷ 25.0 = 10 → river water = 46 mg L⁻¹','n = 0.046 g L⁻¹ ÷ 207.2 g mol⁻¹ = 2.2 × 10⁻⁴ mol L⁻¹','A Pb hollow-cathode lamp emits only Pb wavelengths, so only Pb atoms absorb — specific and sensitive at ppm levels.'],
          criteria:[['Uses calibration to obtain 4.6 mg L⁻¹',1],['Applies dilution factor (46 mg L⁻¹)',1],['Converts to mol L⁻¹',1],['Explains specificity/sensitivity from element-specific lamp',1]]
        }
      }
      ]
    }]
  });
})();
;
(function(){
  /* ============ shared data ============ */
  var CMP = {
    ethanol: { name:'ethanol', f:'C₂H₆O', M:46,
      seq:[[0,'CH₃'],[-1,'–'],[1,'CH₂'],[-1,'–'],[2,'OH']],
      g:[{c:18,h:[1.2,3,2]},{c:58,h:[3.7,2,3]},{h:[2.6,1,0]}],
      ms:[[46,22],[45,50],[31,100],[29,22],[27,20],[15,8]],
      frag:{46:'[CH₃CH₂OH]⁺ molecular ion',45:'[CH₃CHOH]⁺ (M − H)',31:'[CH₂OH]⁺ (loss of CH₃) – base peak',29:'[CH₃CH₂]⁺ (loss of OH)',27:'[C₂H₃]⁺',15:'[CH₃]⁺'},
      ir:[['OHal',3350,150,0.7],['CH',2970,50,0.55],['CO',1050,30,0.7],['FP',880,20,0.35]] },
    propan1ol: { name:'propan-1-ol', f:'C₃H₈O', M:60,
      seq:[[0,'CH₃'],[-1,'–'],[1,'CH₂'],[-1,'–'],[2,'CH₂'],[-1,'–'],[3,'OH']],
      g:[{c:10,h:[0.9,3,2]},{c:26,h:[1.6,2,5]},{c:64,h:[3.6,2,2]},{h:[2.3,1,0]}],
      ms:[[60,8],[59,10],[42,15],[31,100],[29,15],[27,15]],
      frag:{60:'[CH₃CH₂CH₂OH]⁺ molecular ion',59:'(M − H)⁺',42:'[C₃H₆]⁺ (loss of H₂O)',31:'[CH₂OH]⁺ (loss of C₂H₅) – base peak',29:'[C₂H₅]⁺',27:'[C₂H₃]⁺'},
      ir:[['OHal',3340,150,0.7],['CH',2960,50,0.55],['CO',1060,30,0.7],['FP',970,15,0.35]] },
    propan2ol: { name:'propan-2-ol', f:'C₃H₈O', M:60,
      seq:[[0,'CH₃'],[-1,'–'],[1,'CH'],[2,'(OH)'],[-1,'–'],[0,'CH₃']],
      g:[{c:25,h:[1.2,6,1]},{c:64,h:[4.0,1,6]},{h:[2.2,1,0]}],
      ms:[[60,5],[59,5],[45,100],[43,15],[41,8],[27,15]],
      frag:{60:'[(CH₃)₂CHOH]⁺ molecular ion (weak)',59:'(M − H)⁺',45:'[CH₃CHOH]⁺ (loss of CH₃) – base peak',43:'[C₃H₇]⁺ (loss of OH)',41:'[C₃H₅]⁺',27:'[C₂H₃]⁺'},
      ir:[['OHal',3360,150,0.7],['CH',2970,50,0.55],['CO',1130,30,0.7],['FP',950,15,0.4]] },
    propanone: { name:'propanone', f:'C₃H₆O', M:58,
      seq:[[0,'CH₃'],[-1,'–'],[1,'C(=O)'],[-1,'–'],[0,'CH₃']],
      g:[{c:30,h:[2.2,6,0]},{c:206}],
      ms:[[58,30],[43,100],[42,8],[15,25]],
      frag:{58:'[CH₃COCH₃]⁺ molecular ion',43:'[CH₃CO]⁺ (loss of CH₃) – base peak',42:'[C₂H₂O]⁺',15:'[CH₃]⁺'},
      ir:[['CH',3000,40,0.3],['C=O',1715,25,0.9],['FP',1365,15,0.45]] },
    propanoic: { name:'propanoic acid', f:'C₃H₆O₂', M:74,
      seq:[[0,'CH₃'],[-1,'–'],[1,'CH₂'],[-1,'–'],[2,'COOH']],
      g:[{c:9,h:[1.2,3,2]},{c:28,h:[2.4,2,3]},{c:181,h:[11.7,1,0]}],
      ms:[[74,80],[73,20],[57,30],[45,30],[29,100],[28,90],[27,40]],
      frag:{74:'[CH₃CH₂COOH]⁺ molecular ion',73:'(M − H)⁺',57:'[CH₃CH₂CO]⁺ (loss of OH)',45:'[COOH]⁺ (loss of C₂H₅)',29:'[CH₃CH₂]⁺ (loss of COOH) – base peak',28:'[C₂H₄]⁺',27:'[C₂H₃]⁺'},
      ir:[['OHac',2900,330,0.55],['CH',2980,40,0.3],['C=O',1715,25,0.9],['CO',1240,35,0.6]] },
    ethylethanoate: { name:'ethyl ethanoate', f:'C₄H₈O₂', M:88,
      seq:[[0,'CH₃'],[-1,'–'],[1,'COO'],[-1,'–'],[2,'CH₂'],[-1,'–'],[3,'CH₃']],
      g:[{c:21,h:[2.0,3,0]},{c:171},{c:60,h:[4.1,2,3]},{c:14,h:[1.3,3,2]}],
      ms:[[88,10],[73,8],[61,15],[45,18],[43,100],[29,30],[27,20]],
      frag:{88:'[CH₃COOCH₂CH₃]⁺ molecular ion',73:'(M − CH₃)⁺',61:'[CH₃COOH₂]⁺ (rearrangement)',45:'[OCH₂CH₃]⁺',43:'[CH₃CO]⁺ (acylium) – base peak',29:'[CH₃CH₂]⁺',27:'[C₂H₃]⁺'},
      ir:[['CH',2985,40,0.35],['C=O',1742,22,0.9],['CO',1240,35,0.85],['CO',1050,25,0.5]] },
    butene: { name:'but-1-ene', f:'C₄H₈', M:56,
      seq:[[0,'CH₂'],[-1,'='],[1,'CH'],[-1,'–'],[2,'CH₂'],[-1,'–'],[3,'CH₃']],
      g:[{c:113,h:[5.0,2,-1]},{c:140,h:[5.8,1,-1]},{c:27,h:[2.0,2,-1]},{c:13,h:[1.0,3,2]}],
      ms:[[56,40],[55,10],[41,100],[39,35],[29,25],[28,30],[27,35]],
      frag:{56:'[C₄H₈]⁺ molecular ion',55:'(M − H)⁺',41:'[CH₂=CHCH₂]⁺ (loss of CH₃) – base peak',39:'[C₃H₃]⁺',29:'[C₂H₅]⁺',28:'[C₂H₄]⁺',27:'[C₂H₃]⁺'},
      ir:[['CH',3080,25,0.4],['CH',2965,40,0.5],['C=C',1645,15,0.5],['FP',910,15,0.7]] },
    chloroethane: { name:'chloroethane', f:'C₂H₅Cl', M:64,
      seq:[[0,'CH₃'],[-1,'–'],[1,'CH₂Cl']],
      g:[{c:19,h:[1.5,3,2]},{c:40,h:[3.6,2,3]}],
      ms:[[66,32],[64,100],[51,7],[49,20],[29,85],[28,40],[27,60]],
      frag:{66:'[CH₃CH₂³⁷Cl]⁺ (M+2) – ³⁷Cl isotope',64:'[CH₃CH₂³⁵Cl]⁺ molecular ion – base peak',51:'[CH₂³⁷Cl]⁺',49:'[CH₂³⁵Cl]⁺ (loss of CH₃)',29:'[CH₃CH₂]⁺ (loss of Cl)',28:'[C₂H₄]⁺',27:'[C₂H₃]⁺'},
      ir:[['CH',2980,40,0.45],['FP',1280,20,0.4],['FP',680,20,0.7]] }
  };
  var ALL = ['ethanol','propan1ol','propan2ol','propanone','propanoic','ethylethanoate','butene','chloroethane'];
  var IRG = {
    OHal:{lab:'O–H (alcohol) 3230–3550, broad', lo:3230, hi:3550, col:'c1'},
    OHac:{lab:'O–H (acid) 2500–3000, very broad', lo:2500, hi:3000, col:'c6'},
    CH:{lab:'C–H 2850–3300', lo:2850, hi:3300, col:'c5'},
    'C=O':{lab:'C=O 1680–1750', lo:1680, hi:1750, col:'c2'},
    'C=C':{lab:'C=C 1620–1680', lo:1620, hi:1680, col:'c3'},
    CO:{lab:'C–O 1000–1300', lo:1000, hi:1300, col:'c4'}
  };
  var C13R = [[5,40,'C–C alkyl'],[50,90,'C–O'],[90,150,'C=C'],[160,185,'C=O acid/ester'],[190,220,'C=O ald/ketone']];
  function gc(H,i){ var k=['c1','c2','c3','c4','c5','c6']; return H.colors[k[i%6]]; }
  function opts(list){ return list.map(function(k){ return {value:k, label:CMP[k].name}; }); }

  /* mini frame on canvas */
  function frame(H, ctx, r, x0, x1, y0, y1, xl, ticks){
    var X=function(v){ return r.x + (v-x0)/(x1-x0)*r.w; }, Y=function(v){ return r.y + r.h - (v-y0)/(y1-y0)*r.h; };
    ctx.save(); ctx.strokeStyle=H.colors.line2; ctx.lineWidth=1.2; ctx.beginPath(); ctx.moveTo(r.x,r.y); ctx.lineTo(r.x,r.y+r.h); ctx.lineTo(r.x+r.w,r.y+r.h); ctx.stroke();
    ctx.fillStyle=H.colors.muted; ctx.font='10.5px system-ui,sans-serif'; ctx.textAlign='center';
    (ticks||[]).forEach(function(t){ var xx=X(t); ctx.strokeStyle=H.colors.grid; ctx.beginPath(); ctx.moveTo(xx,r.y+r.h); ctx.lineTo(xx,r.y+r.h+4); ctx.stroke(); ctx.fillText(t, xx, r.y+r.h+15); });
    ctx.fillStyle=H.colors.fg2; ctx.font='11.5px system-ui,sans-serif'; if (xl) ctx.fillText(xl, r.x+r.w/2, r.y+r.h+29);
    ctx.restore(); return {X:X,Y:Y};
  }
  function drawFormula(H, ctx, c, x, y, size){
    ctx.save(); ctx.font='600 '+(size||16)+'px system-ui,sans-serif'; ctx.textAlign='left';
    c.seq.forEach(function(s){ ctx.fillStyle = s[0]<0? H.colors.fg2 : gc(H,s[0]); ctx.fillText(s[1], x, y); x += ctx.measureText(s[1]).width + 1; });
    ctx.restore(); return x;
  }
  function drawMS(H, ctx, r, c, sel, small){
    var maxM = Math.ceil((c.M+12)/10)*10;
    var A = frame(H, ctx, r, 10, maxM, 0, 110, small?'m/z':'mass-to-charge ratio (m/z)', small?[10,maxM]:range(10,maxM,10));
    ctx.save();
    c.ms.forEach(function(p,i){ var x=A.X(p[0]); ctx.strokeStyle = (i===sel)? H.colors.c2 : (p[0]===c.M? H.colors.c1 : H.colors.fg2); ctx.lineWidth = small?2.5:4; ctx.beginPath(); ctx.moveTo(x, A.Y(0)); ctx.lineTo(x, A.Y(p[1])); ctx.stroke();
      if (!small || p[1]>=40 || p[0]===c.M){ ctx.fillStyle=ctx.strokeStyle; ctx.font=(small?'9.5':'11')+'px system-ui'; ctx.textAlign='center'; ctx.fillText(p[0], x, A.Y(p[1])-4); } });
    ctx.restore();
  }
  function range(a,b,s){ var o=[]; for (var v=a; v<=b+1e-9; v+=s) o.push(Math.round(v*100)/100); return o; }
  function irT(c, v){ var T=1; c.ir.forEach(function(b){ T *= 1 - b[3]*Math.exp(-Math.pow((v-b[1])/b[2],2)); }); return Math.max(0.02, T*(0.975+0.008*Math.sin(v/23)+0.006*Math.sin(v/9.1))); }
  function drawIR(H, ctx, r, c, hl, small){
    var A = frame(H, ctx, r, 4000, 500, 0, 1.05, small?'wavenumber (cm⁻¹)':'wavenumber (cm⁻¹)', small?[4000,3000,2000,1000]:[4000,3500,3000,2500,2000,1500,1000,500]);
    if (hl && IRG[hl]){ var gr=IRG[hl]; ctx.save(); ctx.fillStyle=H.colors[gr.col]; ctx.globalAlpha=0.18; ctx.fillRect(A.X(gr.hi), r.y, A.X(gr.lo)-A.X(gr.hi), r.h); ctx.restore(); }
    ctx.save(); ctx.strokeStyle=H.colors.fg; ctx.lineWidth=1.6; ctx.beginPath();
    for (var v=4000; v>=500; v-=5){ var x=A.X(v), y=A.Y(irT(c,v)*100/100); if (v===4000) ctx.moveTo(x,y); else ctx.lineTo(x,y); } ctx.stroke();
    if (!small){ c.ir.forEach(function(b){ if (b[0]==='FP') return; var g=IRG[b[0]]; ctx.fillStyle=H.colors[g.col]; ctx.font='600 11px system-ui'; ctx.textAlign='center'; ctx.fillText(b[0]==='OHal'||b[0]==='OHac'?'O–H':(b[0]==='CH'?'C–H':(b[0]==='CO'?'C–O':b[0])), A.X(b[1]), A.Y(irT(c,b[1]))+14); }); }
    ctx.fillStyle=H.colors.muted; ctx.font='10px system-ui'; ctx.textAlign='left'; ctx.fillText(small?'%T':'transmittance (%)', r.x+4, r.y+10);
    ctx.restore();
  }
  function drawC13(H, ctx, r, c, small, ranges){
    var A = frame(H, ctx, r, 220, 0, 0, 1.1, 'chemical shift δ (ppm)', small?[200,150,100,50,0]:range(0,220,20).reverse());
    if (ranges){ ctx.save(); C13R.forEach(function(q,i){ ctx.fillStyle = i%2? '#1a2436':'#16202f'; ctx.fillRect(A.X(q[1]), r.y, A.X(q[0])-A.X(q[1]), r.h); ctx.fillStyle=H.colors.muted; ctx.font='9.5px system-ui'; ctx.textAlign='center'; ctx.fillText(q[2], (A.X(q[0])+A.X(q[1]))/2, r.y+11); }); ctx.restore(); }
    ctx.save(); c.g.forEach(function(g,i){ if (g.c==null) return; var x=A.X(g.c); ctx.strokeStyle=gc(H,i); ctx.lineWidth=small?2:3; ctx.beginPath(); ctx.moveTo(x,A.Y(0)); ctx.lineTo(x,A.Y(0.85)); ctx.stroke(); ctx.fillStyle=gc(H,i); ctx.font=(small?'9.5':'11.5')+'px system-ui'; ctx.textAlign='center'; ctx.fillText(g.c, x, A.Y(0.85)-4); });
    ctx.restore();
  }
  function pascal(n){ var row=[1]; for (var i=0;i<n;i++){ var nr=[1]; for (var j=1;j<row.length;j++) nr.push(row[j-1]+row[j]); nr.push(1); row=nr; } return row; }
  var MULT = ['singlet','doublet','triplet','quartet','quintet','sextet','septet'];
  function drawH1(H, ctx, r, c, split, small){
    var A = frame(H, ctx, r, 13, 0, 0, 1.15, 'chemical shift δ (ppm)', small?[12,10,8,6,4,2,0]:range(0,13,1).reverse());
    var maxI = 0; c.g.forEach(function(g){ if (g.h) maxI=Math.max(maxI,g.h[1]); });
    ctx.save();
    c.g.forEach(function(g,i){ if (!g.h) return; var d=g.h[0], I=g.h[1], n=g.h[2], col=gc(H,i), hgt = 0.25+0.65*I/maxI;
      ctx.strokeStyle=col; ctx.lineWidth=small?1.4:2;
      var lines;
      if (!split || n===0) lines=[[0,1]];
      else if (n<0) { lines=[[-2,0.45],[-1.3,0.8],[-0.6,1],[0.2,0.7],[0.9,0.9],[1.7,0.5]]; }
      else { var p=pascal(n), mx=Math.max.apply(null,p); lines=p.map(function(v,k){ return [k-n/2, v/mx]; }); }
      var sp = small?0.055:0.07, tot=0; lines.forEach(function(l){ tot+=l[1]; });
      lines.forEach(function(l){ var x=A.X(d + l[0]*sp); var hh = (!split||n===0)? hgt : hgt*l[1]*(n>0? Math.min(1, 1.6/Math.sqrt(lines.length)) *1.3 : 1); hh=Math.min(hh,1.05); ctx.beginPath(); ctx.moveTo(x,A.Y(0)); ctx.lineTo(x,A.Y(hh)); ctx.stroke(); });
      ctx.fillStyle=col; ctx.font=(small?'9.5':'11')+'px system-ui'; ctx.textAlign='center';
      if (!small) ctx.fillText(I+'H'+(split? (n<0?' m':' '+MULT[n].slice(0,1)) : ''), A.X(d), A.Y(1.1));
      else ctx.fillText(I+'H', A.X(d), A.Y(1.08));
    });
    ctx.restore();
  }
  function dtag(H){ return { bg:'#0f141d' }; }

  /* ============ test-tube lab ============ */
  var LABC = {
    hexane:{n:'hexane', t:'alkane'}, hexene:{n:'hex-1-ene', t:'alkene'}, cyclohexene:{n:'cyclohexene', t:'alkene'},
    ethanol:{n:'ethanol (1°)', t:'1'}, propan2ol:{n:'propan-2-ol (2°)', t:'2'}, mp2ol:{n:'2-methylpropan-2-ol (3°)', t:'3'}, ethanoic:{n:'ethanoic acid', t:'acid'}
  };
  var REAG = {
    br:{n:'bromine water', col:[214,120,30]},
    cr:{n:'acidified K₂Cr₂O₇ (warm)', col:[235,130,20]},
    co3:{n:'NaHCO₃ / Na₂CO₃', col:[200,210,225]}
  };
  function labResult(r, t){
    if (r==='br') return t==='alkene'? {to:[235,235,225], gas:false, txt:'Orange-brown → colourless rapidly (addition across C=C)'} : {to:REAG.br.col, gas:false, txt:'Stays orange-brown (no C=C; alkanes only react slowly in UV light by substitution)'};
    if (r==='cr') return (t==='1'||t==='2')? {to:[40,150,90], gas:false, txt:(t==='1'?'Orange → green: 1° alcohol oxidised (to aldehyde, then carboxylic acid); Cr₂O₇²⁻ reduced to Cr³⁺':'Orange → green: 2° alcohol oxidised to a ketone; Cr₂O₇²⁻ reduced to Cr³⁺')} : {to:REAG.cr.col, gas:false, txt: t==='3'?'Stays orange: 3° alcohol has no H on the C–OH carbon, so it is not oxidised':'Stays orange: no oxidisable –OH group'};
    if (r==='co3') return t==='acid'? {to:[200,210,225], gas:true, txt:'Effervescence: CO₂ gas (turns limewater milky). Only the –COOH group is acidic enough'} : {to:[200,210,225], gas:false, txt:'No effervescence (alcohols/alkenes are not acidic enough to react with carbonate)'};
  }
  function testLab(defR, defC){
    return { init:function(root, H){
      var s = H.svg(root, 720, 270); var g = H.svgEl(s,'g');
      var ctl = H.controls(root); var rd = H.readout(root);
      var R = defR, C = defC, prog = 0, run = false, bubbles = [];
      H.toggle(ctl,{label:'Reagent', options:Object.keys(REAG).map(function(k){return {value:k,label:REAG[k].n};}), value:R, onChange:function(v){ R=v; prog=0; run=false; draw(); }});
      H.toggle(ctl,{label:'Sample', options:Object.keys(LABC).map(function(k){return {value:k,label:LABC[k].n};}), value:C, onChange:function(v){ C=v; prog=0; run=false; draw(); }});
      H.button(ctl,'▶ Add reagent & shake', function(){ prog=0; run=true; bubbles=[]; });
      function rgb(a){ return 'rgb('+a.map(Math.round).join(',')+')'; }
      function draw(){
        H.clear(g); var res = labResult(R, LABC[C].t); var from = REAG[R].col;
        var col = from.map(function(v,i){ return H.lerp(v, res.to[i], H.clamp(prog,0,1)); });
        // tube
        var tx=90, ty=32, tw=64, th=195;
        H.svgEl(g,'rect',{x:tx, y:ty+90, width:tw, height:th-120, fill:rgb(col), opacity:0.9});
        H.svgEl(g,'path',{d:'M'+tx+','+ty+' L'+tx+','+(ty+th-35)+' A35,35 0 0 0 '+(tx+tw)+','+(ty+th-35)+' L'+(tx+tw)+','+ty, fill:'none', stroke:H.colors.fg2, 'stroke-width':2.5});
        H.svgEl(g,'path',{d:'M'+tx+','+(ty+th-35)+' A35,35 0 0 0 '+(tx+tw)+','+(ty+th-35)+' Z', fill:rgb(col), opacity:0.9});
        bubbles.forEach(function(b){ H.svgEl(g,'circle',{cx:tx+b.x, cy:b.y, r:b.r, fill:'none', stroke:'#e8eef8', 'stroke-width':1.2}); });
        H.svgEl(g,'text',{x:tx+tw/2, y:ty-12, fill:H.colors.fg, 'font-size':14, 'text-anchor':'middle', 'font-weight':600}, LABC[C].n);
        H.svgEl(g,'text',{x:tx+tw/2, y:ty+th+26, fill:H.colors.c2, 'font-size':13, 'text-anchor':'middle'}, '+ '+REAG[R].n.replace(/<[^>]+>/g,''));
        // result panel
        var px=250; H.svgEl(g,'text',{x:px, y:60, fill:H.colors.fg2, 'font-size':13}, 'Functional group tests (summary)');
        var rows = [['C=C','bromine water','orange → colourless', 'c3'],['–OH (1°, 2°)','acid. K₂Cr₂O₇','orange → green','c1'],['–COOH','NaHCO₃/Na₂CO₃','fizz, CO₂ → limewater milky','c2']];
        rows.forEach(function(rw,i){ var y=92+i*34; var on = (R==='br'&&i===0)||(R==='cr'&&i===1)||(R==='co3'&&i===2);
          H.svgEl(g,'rect',{x:px-8, y:y-20, width:450, height:28, rx:6, fill: on?'#1b2740':'none', stroke: on?H.colors[rw[3]]:'none'});
          H.svgEl(g,'text',{x:px, y:y, fill:H.colors[rw[3]], 'font-size':13, 'font-weight':700}, rw[0]);
          H.svgEl(g,'text',{x:px+95, y:y, fill:H.colors.fg2, 'font-size':12.5}, rw[1]+': '+rw[2]); });
        var done = prog>=1;
        H.svgEl(g,'text',{x:px, y:196, fill: done? H.colors.good : H.colors.muted, 'font-size':13, 'font-weight':600}, done? 'Observation:' : (run? 'Reacting…' : 'Press “Add reagent” to run the test'));
        if (done){ var words = res.txt.split(' '), line='', yy=218; words.forEach(function(w){ if ((line+w).length>64){ H.svgEl(g,'text',{x:px,y:yy,fill:H.colors.fg,'font-size':12.5},line); line=''; yy+=18; } line+=w+' '; }); H.svgEl(g,'text',{x:px,y:yy,fill:H.colors.fg,'font-size':12.5},line); }
        rd.innerHTML = 'Sample: <b>'+LABC[C].n+'</b> · reagent: <b>'+REAG[R].n+'</b> · test result: <b>'+(done? (res.gas||res.to!==from && res.to.join()!==from.join() ? 'POSITIVE' : 'negative') : '—')+'</b>';
      }
      H.loop(root, function(t, dt){
        if (!run) return; prog += dt*0.6; var res = labResult(R, LABC[C].t);
        if (res.gas && Math.random()<0.5) bubbles.push({x:10+Math.random()*50, y:250, r:2+Math.random()*3});
        bubbles.forEach(function(b){ b.y -= 60*dt; }); bubbles = bubbles.filter(function(b){ return b.y>135; });
        if (prog>=1.6){ prog=1; run=false; bubbles=[]; }
        draw();
      });
      draw();
    }};
  }

  /* ============ spectra explorers ============ */
  var msVis = { init:function(root,H){
    var cv = H.canvas(root, 720, 300), ctl=H.controls(root), rd=H.readout(root); var key='ethanol', sel=0;
    var sl;
    H.toggle(ctl,{label:'Compound', options:opts(['ethanol','propanone','propanoic','ethylethanoate','butene','chloroethane','propan2ol']), value:key, onChange:function(v){ key=v; sel=0; sl.input.max=CMP[key].ms.length-1; sl.value=0; draw(); }});
    sl = H.slider(ctl,{label:'Select peak', min:0, max:CMP[key].ms.length-1, step:1, value:0, color:H.colors.c2, fmt:function(v){ var p=CMP[key].ms[Math.min(v,CMP[key].ms.length-1)]; return 'm/z '+p[0]; }, onInput:function(v){ sel=v; draw(); }});
    function draw(){ var c=CMP[key]; sel=Math.min(sel,c.ms.length-1); cv.clear(); var ctx=cv.ctx;
      drawFormula(H, ctx, c, 70, 26, 17); ctx.fillStyle=H.colors.muted; ctx.font='12px system-ui'; ctx.fillText(c.f+',  M = '+c.M+' g mol⁻¹', 330, 26);
      ctx.save(); ctx.fillStyle=H.colors.muted; ctx.font='11px system-ui'; ctx.translate(20,160); ctx.rotate(-Math.PI/2); ctx.textAlign='center'; ctx.fillText('relative abundance (%)',0,0); ctx.restore();
      drawMS(H, ctx, {x:60,y:50,w:630,h:205}, c, sel, false);
      var p=c.ms[sel], base=c.ms.reduce(function(a,b){ return b[1]>a[1]?b:a; });
      ctx.fillStyle=H.colors.c1; ctx.font='11px system-ui'; ctx.textAlign='right'; ctx.fillText('blue = molecular ion (M⁺)   orange = selected', 690, 46);
      rd.innerHTML = '<span class="v2">m/z '+p[0]+'</span>: '+c.frag[p[0]]+(p[0]!==c.M && !(key==='chloroethane'&&p[0]===66)? ' · lost fragment mass = '+(c.M-p[0]) : '')+' · base peak m/z <b>'+base[0]+'</b> · <span class="v1">M⁺ = '+c.M+'</span>'; }
    draw(); } };

  var irVis = { init:function(root,H){
    var cv=H.canvas(root,720,300), ctl=H.controls(root), rd=H.readout(root), key='ethanol', hl='OHal';
    H.toggle(ctl,{label:'Compound', options:opts(['ethanol','propanoic','propanone','ethylethanoate','butene','propan2ol']), value:key, onChange:function(v){ key=v; draw(); }});
    H.toggle(ctl,{label:'Highlight data-sheet range', options:Object.keys(IRG).map(function(k){ return {value:k, label:'<span class="v'+IRG[k].col.slice(1)+'">'+IRG[k].lab.split(' ')[0]+(k==='OHal'?' alc':k==='OHac'?' acid':'')+'</span>'}; }), value:hl, onChange:function(v){ hl=v; draw(); }});
    function draw(){ var c=CMP[key]; cv.clear(); var ctx=cv.ctx; drawFormula(H, ctx, c, 60, 24, 16);
      drawIR(H, ctx, {x:50,y:40,w:650,h:220}, c, hl, false);
      var has = c.ir.some(function(b){ return b[0]===hl; });
      if (hl==='CH') has = true;
      rd.innerHTML = '<span class="v'+IRG[hl].col.slice(1)+'">'+IRG[hl].lab+' cm⁻¹</span> → '+(has? '<b>absorption present</b>' : '<b>no absorption</b>')+' in '+c.name+'. Below ~1500 cm⁻¹ is the fingerprint region (unique to each compound).'; }
    draw(); } };

  var c13Vis = { init:function(root,H){
    var cv=H.canvas(root,720,300), ctl=H.controls(root), rd=H.readout(root), key='ethylethanoate', rng=true;
    H.toggle(ctl,{label:'Compound', options:opts(['ethanol','propan1ol','propan2ol','propanone','propanoic','ethylethanoate','butene']), value:key, onChange:function(v){ key=v; draw(); }});
    H.toggle(ctl,{label:'Data-sheet ranges', options:[{value:true,label:'show'},{value:false,label:'hide'}], value:true, onChange:function(v){ rng=v; draw(); }});
    function draw(){ var c=CMP[key]; cv.clear(); var ctx=cv.ctx; drawFormula(H, ctx, c, 60, 26, 18);
      drawC13(H, ctx, {x:40,y:50,w:660,h:205}, c, false, rng);
      var n=c.g.filter(function(g){ return g.c!=null; }).length; var carbons = c.f.match(/C(\d|₂|₃|₄)?/);
      rd.innerHTML = c.name+': <b>'+n+'</b> signals = '+n+' carbon environments (colour-matched to formula). '+c.g.filter(function(g){return g.c!=null;}).map(function(g){ return g.c+' ppm'; }).join(', ')+'. Peak height in ¹³C NMR is NOT used for counting carbons.'; }
    draw(); } };

  var h1Vis = { init:function(root,H){
    var cv=H.canvas(root,720,250), ctl=H.controls(root), rd=H.readout(root), key='ethanol', split=true;
    H.toggle(ctl,{label:'Compound', options:opts(['ethanol','propan1ol','propan2ol','propanone','propanoic','ethylethanoate','chloroethane']), value:key, onChange:function(v){ key=v; draw(); }});
    H.toggle(ctl,{label:'Spin–spin splitting', options:[{value:true,label:'n + 1 on'},{value:false,label:'off'}], value:true, onChange:function(v){ split=v; draw(); }});
    function draw(){ var c=CMP[key]; cv.clear(); var ctx=cv.ctx; drawFormula(H, ctx, c, 60, 26, 18);
      drawH1(H, ctx, {x:40,y:44,w:660,h:166}, c, split, false);
      rd.innerHTML = c.g.map(function(g,i){ if (!g.h) return ''; var n=g.h[2]; return '<span class="v'+(i%6+1)+'">δ '+g.h[0]+': '+g.h[1]+'H '+(n<0?'multiplet':MULT[n]+' (n='+n+')')+'</span>'; }).filter(Boolean).join(' · '); }
    draw(); } };

  var UNK = [
    {key:'ethylethanoate', opts:['butanoic acid','ethyl ethanoate','butan-2-one']},
    {key:'propanoic', opts:['propanoic acid','methyl ethanoate','propan-1-ol']},
    {key:'propan2ol', opts:['propan-1-ol','propan-2-ol','propanone']}
  ];
  var comboVis = { init:function(root,H){
    var cv=H.canvas(root,720,360), ctl=H.controls(root), rd=H.readout(root), u=0, guess=null, ga;
    H.toggle(ctl,{label:'Unknown', options:[{value:0,label:'Unknown A (C₄H₈O₂)'},{value:1,label:'Unknown B (C₃H₆O₂)'},{value:2,label:'Unknown C (C₃H₈O)'}], value:0, onChange:function(v){ u=v; guess=null; build(); draw(); }});
    var gw = H.el('div',{style:{display:'contents'}}, ctl);
    function build(){ H.clear(gw); ga = H.toggle(gw,{label:'Your identification', options:UNK[u].opts.map(function(o){return {value:o,label:o};}), value:null, onChange:function(v){ guess=v; draw(); }}); }
    function draw(){ var c=CMP[UNK[u].key]; cv.clear(); var ctx=cv.ctx;
      ctx.fillStyle=H.colors.fg2; ctx.font='600 12px system-ui';
      [['Mass spectrum',20,14],['IR spectrum',380,14],['¹³C NMR',20,192],['¹H NMR',380,192]].forEach(function(t){ ctx.fillText(t[0],t[1],t[2]); });
      drawMS(H, ctx, {x:30,y:26,w:310,h:122}, c, -1, true);
      drawIR(H, ctx, {x:390,y:26,w:310,h:122}, c, null, true);
      drawC13(H, ctx, {x:30,y:204,w:310,h:120}, c, true, false);
      drawH1(H, ctx, {x:390,y:204,w:310,h:120}, c, true, true);
      if (guess){ var ok = guess===c.name; rd.innerHTML = ok? '<b style="color:var(--good)">Correct – '+c.name+'.</b> M⁺ = '+c.M+'; '+c.g.filter(function(g){return g.c!=null;}).length+' C environments; '+c.g.filter(function(g){return g.h;}).length+' H environments; key IR: '+c.ir.filter(function(b){return b[0]!=='FP'&&b[0]!=='CH';}).map(function(b){return b[0].replace('OHal','O–H (alcohol)').replace('OHac','O–H (acid)').replace('CO','C–O')+' ~'+b[1];}).join(', ')+' cm⁻¹.' : '<b style="color:var(--bad)">Not consistent.</b> Check: does the IR show a broad O–H? How many ¹³C signals? Is there a signal above 160 ppm? What splitting pattern appears in ¹H NMR?'; }
      else rd.innerHTML = 'Use all four spectra: MS → molar mass; IR → functional groups; ¹³C → carbon environments; ¹H → H environments, ratio and neighbours. Then pick an identity.'; }
    build(); draw(); } };

  /* ============ synthesis design ============ */
  function Kp(T){ return Math.exp(-27.46+12617/T); }
  function yeq(Tc,P){ var T=Tc+273.15, K=Kp(T), lo=0, hi=0.99999; for (var i=0;i<60;i++){ var x=(lo+hi)/2, t=4-2*x, yn=2*x/t, yN=(1-x)/t, yH=3*(1-x)/t; var q=yn*yn/(yN*Math.pow(yH,3)*P*P); if (q<K) lo=x; else hi=x; } return 2*lo/(4-2*lo); }
  function approach(Tc,P,cat){ var Ea = cat? 80000 : 160000; var kr = Math.exp(-Ea/8.314*(1/(Tc+273.15)-1/723.15))*(P/200)*(cat?1:0.02); return 1-Math.exp(-1.2*kr); }
  var haberVis = { init:function(root,H){
    var cv=H.canvas(root,720,320), ctl=H.controls(root), rd=H.readout(root), cat=true;
    var sT=H.slider(ctl,{label:'Temperature <span class="v2">T</span>', min:300, max:700, step:5, value:450, unit:'°C', color:H.colors.c2, onInput:draw});
    var sP=H.slider(ctl,{label:'Pressure <span class="v4">P</span>', min:50, max:350, step:5, value:200, unit:'atm', color:H.colors.c4, onInput:draw});
    H.toggle(ctl,{label:'Catalyst (Fe/Fe₃O₄)', options:[{value:true,label:'on'},{value:false,label:'off'}], value:true, onChange:function(v){ cat=v; draw(); }});
    function draw(){ cv.clear(); var T=sT.value, P=sP.value;
      var A=H.axes(cv,{x0:300,x1:700,y0:0,y1:100,xlabel:'temperature (°C)',ylabel:'%',xticks:8,yticks:5,pad:{l:44,r:150,t:14,b:38}});
      A.plot(function(t){ return 100*yeq(t,P); }, H.colors.c1, 2.5);
      A.plot(function(t){ return 100*approach(t,P,cat); }, H.colors.c2, 2, null, null, 200);
      A.plot(function(t){ return 100*yeq(t,P)*approach(t,P,cat); }, H.colors.c3, 3);
      var ctx=cv.ctx; ctx.save(); ctx.strokeStyle=H.colors.fg2; ctx.setLineDash([4,4]); ctx.beginPath(); ctx.moveTo(A.X(T),14); ctx.lineTo(A.X(T),282); ctx.stroke(); ctx.restore();
      var y=yeq(T,P), f=approach(T,P,cat), pp=y*f;
      [[H.colors.c1,'equilibrium NH₃ %'],[H.colors.c2,'% of equilibrium'],[H.colors.c2,'reached (rate)'],[H.colors.c3,'NH₃ % per pass'],[H.colors.c3,'(yield × rate)']].forEach(function(l,i){ ctx.fillStyle=l[0]; ctx.font='12px system-ui'; ctx.fillText(l[1], 580, 30+i*18); });
      ctx.fillStyle=H.colors.c3; ctx.beginPath(); ctx.arc(A.X(T), A.Y(100*pp), 5, 0, 7); ctx.fill();
      var cost = 0.6*P/200 + 0.4*(T-300)/400;
      ctx.fillStyle=H.colors.fg2; ctx.fillText('Compression +', 580, 140); ctx.fillText('heating cost', 580, 156);
      ctx.fillStyle='#223049'; ctx.fillRect(580,164,110,12); ctx.fillStyle=cost>1?H.colors.bad:H.colors.c5; ctx.fillRect(580,164,Math.min(110,110*cost/1.4),12);
      rd.innerHTML = 'N₂ + 3H₂ ⇌ 2NH₃, ΔH = −92 kJ mol⁻¹ · equilibrium NH₃ = <span class="v1">'+H.fmt(100*y,3)+'%</span> · rate factor = <span class="v2">'+H.fmt(100*f,3)+'%</span> · per-pass NH₃ = <span class="v3">'+H.fmt(100*pp,3)+'%</span>'+(P>250?' · very high P: thick-walled plant, high energy & safety cost':'')+(cat?'':' · without catalyst the rate is negligible at any safe T'); }
    draw(); } };

  var yieldVis = { init:function(root,H){
    var s=H.svg(root,720,300), g=H.svgEl(s,'g'), ctl=H.controls(root), rd=H.readout(root);
    var sn=H.slider(ctl,{label:'Number of steps <span class="v6">n</span>', min:1, max:8, step:1, value:3, color:H.colors.c6, onInput:draw});
    var sy=H.slider(ctl,{label:'Yield per step', min:40, max:100, step:1, value:80, unit:'%', color:H.colors.c3, onInput:draw});
    var sr=H.slider(ctl,{label:'Recrystallisations', min:0, max:3, step:1, value:1, color:H.colors.c4, onInput:draw});
    function draw(){ H.clear(g); var n=sn.value, y=sy.value/100, r=sr.value;
      var m=1, xs=40, bw=Math.min(70,(560/(n+1))-14); var pur = 0.80;
      H.svgEl(g,'text',{x:20,y:24,fill:H.colors.fg2,'font-size':13},'Mass of material carried forward (start = 100%)');
      for (var i=0;i<=n;i++){ var h=200*m, x=xs+i*(bw+14);
        H.svgEl(g,'rect',{x:x,y:240-h,width:bw,height:h,rx:4,fill:i===0?H.colors.c1:H.colors.c3,opacity:0.85});
        H.svgEl(g,'text',{x:x+bw/2,y:235-h,fill:H.colors.fg,'font-size':11,'text-anchor':'middle'},H.fmt(100*m,3)+'%');
        H.svgEl(g,'text',{x:x+bw/2,y:258,fill:H.colors.muted,'font-size':11,'text-anchor':'middle'},i===0?'start':'step '+i);
        if (i<n) m*=y; }
      var crude=m, purity=pur, mf=m; for (var k=0;k<r;k++){ mf*=0.85; purity = 1-(1-purity)*0.3; }
      var x0 = xs+(n+1)*(bw+14)+10; if (r>0){ var h2=200*mf; H.svgEl(g,'rect',{x:x0,y:240-h2,width:bw,height:h2,rx:4,fill:H.colors.c4,opacity:0.85}); H.svgEl(g,'text',{x:x0+bw/2,y:235-h2,fill:H.colors.fg,'font-size':11,'text-anchor':'middle'},H.fmt(100*mf,3)+'%'); H.svgEl(g,'text',{x:x0+bw/2,y:258,fill:H.colors.c4,'font-size':11,'text-anchor':'middle'},'purified'); }
      H.svgEl(g,'line',{x1:30,y1:240,x2:700,y2:240,stroke:H.colors.line2});
      // purity gauge
      H.svgEl(g,'text',{x:20,y:290,fill:H.colors.fg2,'font-size':12.5},'Purity');
      H.svgEl(g,'rect',{x:80,y:279,width:400,height:14,rx:7,fill:'#223049'});
      H.svgEl(g,'rect',{x:80,y:279,width:400*purity,height:14,rx:7,fill:H.colors.c4});
      H.svgEl(g,'text',{x:490,y:291,fill:H.colors.c4,'font-size':12.5},H.fmt(100*purity,3)+'% pure');
      rd.innerHTML = 'Overall yield = (yield per step)<sup>n</sup> = '+H.fmt(y,3)+'<sup>'+n+'</sup> = <b>'+H.fmt(100*crude,3)+'%</b> crude'+(r? ' → <span class="v4">'+H.fmt(100*mf,3)+'%</span> after '+r+' recrystallisation(s) (purity '+H.fmt(100*purity,3)+'%)':'')+'. Purification trades yield for purity.'; }
    draw(); } };

  var SECT = {
    pharm:{n:'Pharmaceutical', eq:'C₇H₆O₃ + (CH₃CO)₂O → C₉H₈O₄ + CH₃COOH', ex:'aspirin from salicylic acid', b:[10,3,9,10], note:'Purity (> 99.5%) and regulation dominate; small batches; high value product so costly reagents/purification are acceptable.'},
    cosm:{n:'Cosmetics', eq:'CH₃COOH + C₅H₁₁OH ⇌ CH₃COOC₅H₁₁ + H₂O', ex:'esters for fragrances (pentyl ethanoate)', b:[7,5,6,7], note:'Odour, skin safety and consistency matter; equilibrium esterification is pushed with excess acid/removal of water.'},
    clean:{n:'Cleaning products', eq:'fat + 3NaOH → glycerol + 3 sodium carboxylate (soap)', ex:'saponification of triglycerides', b:[4,8,3,5], note:'Large scale and low cost: cheap, available reagents (fats, NaOH); moderate purity is acceptable.'},
    fuel:{n:'Fuels', eq:'triglyceride + 3CH₃OH → glycerol + 3 methyl esters (biodiesel)', ex:'biodiesel; ethanol by fermentation/hydration', b:[3,10,2,4], note:'Huge volumes, thin margins: continuous processes, energy efficiency, feedstock availability and cost drive design.'}
  };
  var indVis = { init:function(root,H){
    var s=H.svg(root,720,300), g=H.svgEl(s,'g'), ctl=H.controls(root), rd=H.readout(root), k='pharm';
    H.toggle(ctl,{label:'Industry', options:Object.keys(SECT).map(function(x){ return {value:x,label:SECT[x].n}; }), value:k, onChange:function(v){ k=v; draw(); }});
    function draw(){ H.clear(g); var S=SECT[k];
      H.svgEl(g,'text',{x:20,y:30,fill:H.colors.fg,'font-size':16,'font-weight':700},S.n+': '+S.ex);
      H.svgEl(g,'text',{x:20,y:58,fill:H.colors.c5,'font-size':14},S.eq);
      var labs=[['Purity required','c4'],['Scale of production','c1'],['Tolerable cost per kg','c2'],['Regulation / safety testing','c6']];
      labs.forEach(function(l,i){ var y=100+i*48; H.svgEl(g,'text',{x:20,y:y+14,fill:H.colors[l[1]],'font-size':13},l[0]);
        H.svgEl(g,'rect',{x:220,y:y,width:400,height:20,rx:5,fill:'#1a2333'});
        H.svgEl(g,'rect',{x:220,y:y,width:40*S.b[i],height:20,rx:5,fill:H.colors[l[1]],opacity:0.85});
        H.svgEl(g,'text',{x:630,y:y+15,fill:H.colors.fg2,'font-size':12},S.b[i]+'/10'); });
      rd.innerHTML = S.note; }
    draw(); } };

  var envVis = { init:function(root,H){
    var s=H.svg(root,720,300), g=H.svgEl(s,'g'), ctl=H.controls(root), rd=H.readout(root);
    var we=H.slider(ctl,{label:'<span class="v3">Env.</span> weight', min:0, max:10, step:1, value:5, color:H.colors.c3, onInput:draw});
    var wc=H.slider(ctl,{label:'<span class="v5">Econ.</span> weight', min:0, max:10, step:1, value:5, color:H.colors.c5, onInput:draw});
    var ws=H.slider(ctl,{label:'<span class="v6">Social</span> weight', min:0, max:10, step:1, value:5, color:H.colors.c6, onInput:draw});
    var oil=H.slider(ctl,{label:'Oil price', min:40, max:160, step:5, value:80, fmt:function(v){ return 'USD '+v; }, color:H.colors.c2, onInput:draw});
    function draw(){ H.clear(g); var o=(oil.value-40)/120;
      var R=[{n:'Hydration of ethene',eq:'C₂H₄ + H₂O → C₂H₅OH  (H₃PO₄, 300 °C, 6–7 MPa)',ae:100,sc:[3,8.5-5*o,5]},
             {n:'Fermentation of glucose',eq:'C₆H₁₂O₆ → 2C₂H₅OH + 2CO₂  (yeast, 30–40 °C)',ae:51.1,sc:[7,4.5+1.5*o,6]}];
      var cols=['c3','c5','c6'], names=['environmental','economic','social'], W=[we.value,wc.value,ws.value], tw=W[0]+W[1]+W[2]||1;
      R.forEach(function(r,i){ var y0=14+i*144; H.svgEl(g,'text',{x:20,y:y0+12,fill:H.colors.fg,'font-size':15,'font-weight':700},r.n);
        H.svgEl(g,'text',{x:20,y:y0+32,fill:H.colors.c1,'font-size':12.5},r.eq+'   atom economy '+r.ae+'%');
        r.sc.forEach(function(v,j){ var y=y0+46+j*24; H.svgEl(g,'text',{x:20,y:y+13,fill:H.colors[cols[j]],'font-size':12},names[j]);
          H.svgEl(g,'rect',{x:120,y:y,width:300,height:16,rx:4,fill:'#1a2333'}); H.svgEl(g,'rect',{x:120,y:y,width:30*v,height:16,rx:4,fill:H.colors[cols[j]],opacity:0.85}); });
        r.tot = (r.sc[0]*W[0]+r.sc[1]*W[1]+r.sc[2]*W[2])/tw;
        H.svgEl(g,'text',{x:460,y:y0+80,fill:H.colors.fg2,'font-size':13},'weighted score');
        H.svgEl(g,'text',{x:460,y:y0+110,fill:H.colors.fg,'font-size':28,'font-weight':700},r.tot.toFixed(1)+' /10'); });
      var best = R[0].tot>R[1].tot? R[0].n : (R[1].tot>R[0].tot? R[1].n : 'tie');
      rd.innerHTML = 'Preferred route with these priorities: <b>'+best+'</b>. Hydration: fast, continuous, 100% atom economy but non-renewable feedstock & high energy. Fermentation: renewable, low temperature, but slow batch process, CO₂ by-product, needs distillation, competes with food crops for land.'; }
    draw(); } };

  /* ============ module ============ */
  HSC.registerModule({
    subject:'chemistry', id:'c8', title:'Module 8: Applying Chemical Ideas', order:8, part:2,
    topics:[
    { id:'c8b-t1', title:'Analysis of Organic Substances',
      iq:'Inquiry question: How is information about the reactivity and structure of organic compounds obtained?',
      points:[
      { id:'c8b-t1-1', title:'Testing for C=C double bonds (bromine water)',
        syllabus:'conduct qualitative investigations to test for the presence in organic molecules of carbon–carbon double bonds',
        intuition:'<p>The π bond of a C=C is electron-rich and easily broken, so Br₂ adds straight across it. Orange-brown Br₂ is used up, so the solution goes colourless within seconds. Alkanes have no π bond and only react (by substitution) slowly in UV light.</p>',
        visual:testLab('br','hexene'),
        formula:'<div class="eq"><span class="e"><span class="v3">CH₂=CH</span>CH₂CH₂CH₂CH₃ + <span class="v2">Br₂</span> → CH₂<span class="v2">Br</span>CH<span class="v2">Br</span>CH₂CH₂CH₂CH₃</span></div><ul class="vars"><li><b class="v3">C=C</b> alkene (sample)</li><li><b class="v2">Br₂</b> bromine water, orange-brown → colourless (1,2-dibromo product)</li></ul>',
        trap:'<b>Trap:</b> Write the observation as a colour <i>change</i> (“orange-brown to colourless”), never “clear” (clear ≠ colourless). Also do the test in the dark, or the alkane control may slowly decolourise by substitution.',
        check:{ q:'A student has two unlabelled colourless liquids: cyclohexane and cyclohexene. Describe a chemical test to distinguish them, including expected observations and a balanced equation for any reaction.', marks:3,
          steps:['Add a few drops of bromine water to a sample of each liquid and shake (in the absence of UV light).','Cyclohexene: orange-brown colour disappears rapidly (decolourises). Cyclohexane: remains orange-brown.','C₆H₁₀ + Br₂ → C₆H₁₀Br₂ (1,2-dibromocyclohexane), an addition reaction across the C=C.'],
          criteria:[['Identifies an appropriate reagent (bromine water) and method',1],['States contrasting observations for both liquids',1],['Gives a correct balanced equation for the addition reaction',1]] } },
      { id:'c8b-t1-2', title:'Testing for hydroxyl groups (acidified dichromate)',
        syllabus:'conduct qualitative investigations to test for the presence in organic molecules of hydroxyl groups',
        intuition:'<p>Primary and secondary alcohols have an H atom on the carbon bearing the –OH, so an oxidant can remove it. Orange Cr₂O₇²⁻ is reduced to green Cr³⁺ as the alcohol is oxidised. Tertiary alcohols have no such H, so the dichromate stays orange.</p>',
        visual:testLab('cr','ethanol'),
        formula:'<div class="eq"><span class="e"><span class="v1">3CH₃CH₂OH</span> + <span class="v2">2Cr₂O₇²⁻</span> + 16H⁺ → 3CH₃COOH + <span class="v3">4Cr³⁺</span> + 11H₂O</span></div><ul class="vars"><li><b class="v1">1° / 2° alcohol</b> is oxidised (1° → aldehyde → carboxylic acid; 2° → ketone)</li><li><b class="v2">Cr₂O₇²⁻</b> orange, reduced to <b class="v3">Cr³⁺</b> green</li><li>3° alcohol: no reaction</li></ul>',
        trap:'<b>Trap:</b> Dichromate does not detect “–OH” in general: tertiary alcohols give a <i>negative</i> result, and carboxylic acids (already fully oxidised) do not react. Always name the colour change of the <i>reagent</i>: orange → green.',
        check:{ q:'Three bottles contain butan-1-ol, butan-2-ol and 2-methylpropan-2-ol. Each is warmed with acidified potassium dichromate solution. Predict the observation for each, name the organic product (if any) and explain the difference using structure.', marks:4,
          steps:['Butan-1-ol (1°): orange → green; oxidised to butanal and then butanoic acid (with excess oxidant/reflux).','Butan-2-ol (2°): orange → green; oxidised to butan-2-one.','2-Methylpropan-2-ol (3°): remains orange; no reaction.','The C bonded to –OH in the 3° alcohol carries no H atom, so it cannot be oxidised without breaking a C–C bond; 1° and 2° alcohols have H on that carbon.'],
          criteria:[['Correct observations for all three alcohols',1],['Names the product for the 1° alcohol (aldehyde and/or carboxylic acid)',1],['Names the product for the 2° alcohol (ketone)',1],['Explains the 3° result in terms of no H on the carbinol carbon',1]] } },
      { id:'c8b-t1-3', title:'Testing for carboxylic acids (carbonate)',
        syllabus:'conduct qualitative investigations to test for the presence in organic molecules of carboxylic acids',
        intuition:'<p>The –COOH group is acidic enough to donate H⁺ to carbonate or hydrogencarbonate ions, releasing CO₂ gas. Alcohols are far weaker acids, so they give no fizzing. Bubbling the gas through limewater confirms it is CO₂.</p>',
        visual:testLab('co3','ethanoic'),
        formula:'<div class="eq"><span class="e"><span class="v2">CH₃COOH</span> + <span class="v1">NaHCO₃</span> → CH₃COONa + H₂O + <span class="v3">CO₂</span></span><span class="e"><span class="v3">CO₂</span> + Ca(OH)₂ → CaCO₃(s) + H₂O</span></div><ul class="vars"><li><b class="v2">–COOH</b> carboxylic acid</li><li><b class="v1">HCO₃⁻ / CO₃²⁻</b> test reagent</li><li><b class="v3">CO₂</b> effervescence; limewater turns milky</li></ul>',
        trap:'<b>Trap:</b> Universal indicator alone is not a functional-group test (many substances are acidic). The positive test is <i>effervescence of a gas that turns limewater milky</i> with a carbonate.',
        check:{ q:'25.0 mL of 0.200 mol L⁻¹ ethanoic acid is added to excess sodium hydrogencarbonate. (a) Write a balanced equation. (b) Calculate the volume of CO₂ produced at 25 °C and 100 kPa. (c) State how ethanol would behave in the same test.', marks:4,
          steps:['(a) CH₃COOH(aq) + NaHCO₃(s) → CH₃COONa(aq) + H₂O(l) + CO₂(g)','(b) n(CH₃COOH) = 0.200 × 0.0250 = 5.00 × 10⁻³ mol; mole ratio 1 : 1, so n(CO₂) = 5.00 × 10⁻³ mol','V = n × 24.79 = 5.00 × 10⁻³ × 24.79 = 0.124 L (124 mL)','(c) Ethanol: no effervescence – it is not acidic enough to react with HCO₃⁻.'],
          criteria:[['Correct balanced equation',1],['Correct moles of CO₂ from stoichiometry',1],['Correct volume with units (0.124 L)',1],['Correct observation for ethanol',1]] } },
      { id:'c8b-t1-4', title:'Mass spectrometry: molecular ion & fragments',
        syllabus:'investigate the processes used to analyse the structure of simple organic compounds, including mass spectrometry',
        intuition:'<p>Molecules are ionised and broken into charged fragments, which are sorted by mass-to-charge ratio. The highest-m/z peak (molecular ion, M⁺) gives the molar mass; the gaps between peaks reveal which pieces broke off (e.g. 15 = CH₃, 17 = OH, 29 = C₂H₅).</p>',
        visual:msVis,
        formula:'<div class="eq"><span class="e">M → <span class="v1">M⁺</span> + e⁻</span><span class="e"><span class="v1">M⁺</span> → <span class="v2">fragment⁺</span> + neutral radical</span></div><ul class="vars"><li><b class="v1">M⁺</b> molecular ion: m/z = molar mass</li><li><b class="v2">fragment⁺</b> selected peak; tallest peak = base peak (100%)</li><li>Cl compounds: M and M+2 in 3 : 1 ratio (³⁵Cl : ³⁷Cl); Br: 1 : 1</li></ul>',
        trap:'<b>Trap:</b> The base peak (tallest) is NOT the molecular ion – M⁺ is the furthest-right significant peak (ignoring M+1/M+2 isotope peaks). Only charged fragments are detected; the neutral piece lost is found from the difference.',
        check:{ q:'The mass spectrum of a compound shows peaks at m/z 64 and 66 in a 3 : 1 intensity ratio, and a large peak at m/z 29. The compound contains carbon, hydrogen and one halogen atom. Identify the compound and account for each of these peaks.', marks:3,
          steps:['A 3 : 1 pair separated by 2 indicates one Cl atom (³⁵Cl : ³⁷Cl ≈ 3 : 1).','M = 64 with ³⁵Cl: 64 − 35 = 29 = C₂H₅, so the compound is chloroethane, CH₃CH₂Cl. m/z 66 = CH₃CH₂³⁷Cl⁺.','m/z 29 = [CH₃CH₂]⁺, formed by loss of a Cl atom from the molecular ion.'],
          criteria:[['Identifies chloroethane',1],['Explains the 64/66 peaks using chlorine isotopes',1],['Identifies m/z 29 as C₂H₅⁺ (loss of Cl)',1]] } },
      { id:'c8b-t1-5', title:'Infrared spectroscopy: functional groups',
        syllabus:'investigate the processes used to analyse the structure of simple organic compounds, including infrared spectroscopy',
        intuition:'<p>Covalent bonds vibrate like springs and absorb IR at characteristic frequencies. A dip (low transmittance) at a known wavenumber means that bond is present. Stronger, lighter bonds (O–H, C–H) absorb at higher wavenumber; the cluttered region below ~1500 cm⁻¹ is a fingerprint.</p>',
        visual:irVis,
        formula:'<div class="eq"><span class="e"><span class="v1">O–H alcohol 3230–3550 (broad)</span></span><span class="e"><span class="v6">O–H acid 2500–3000 (very broad)</span></span><span class="e"><span class="v5">C–H 2850–3300</span></span><span class="e"><span class="v2">C=O 1680–1750</span></span><span class="e"><span class="v3">C=C 1620–1680</span></span><span class="e"><span class="v4">C–O 1000–1300</span></span></div><ul class="vars"><li>Values in cm⁻¹ from the NESA data sheet</li><li>Downward peaks = absorption (low % transmittance)</li></ul>',
        trap:'<b>Trap:</b> Almost every organic molecule shows C–H near 3000 cm⁻¹ – it tells you nothing. Distinguish acid vs alcohol O–H by width and position (acid: very broad 2500–3000 overlapping C–H, plus C=O). Quote ranges from the data sheet, not single numbers.',
        check:{ q:'A compound with molecular formula C₃H₆O₂ is either propanoic acid or methyl ethanoate. Its IR spectrum shows a very broad absorption from 2500–3000 cm⁻¹ and a strong, sharp absorption at 1715 cm⁻¹. Identify the compound, justifying with reference to the data sheet.', marks:3,
          steps:['1715 cm⁻¹ lies in the C=O range (1680–1750 cm⁻¹): both candidates contain C=O, so this alone does not decide.','The very broad 2500–3000 cm⁻¹ band is the O–H of a carboxylic acid; an ester has no O–H.','Therefore the compound is propanoic acid, CH₃CH₂COOH.'],
          criteria:[['Assigns 1715 cm⁻¹ to C=O',1],['Assigns the broad 2500–3000 cm⁻¹ band to acid O–H and notes the ester lacks O–H',1],['Correctly identifies propanoic acid',1]] } },
      { id:'c8b-t1-6', title:'Carbon-13 NMR: carbon environments',
        syllabus:'investigate the processes used to analyse the structure of simple organic compounds, including carbon-13 NMR',
        intuition:'<p>Each chemically different carbon environment gives one signal. Carbons near electronegative atoms (O, Cl) are deshielded and appear further left (higher δ); C=O carbons appear around 160–220 ppm. Symmetry makes equivalent carbons share one signal.</p>',
        visual:c13Vis,
        formula:'<div class="eq"><span class="e">number of signals = number of <span class="v1">C</span> <span class="v2">environments</span></span></div><ul class="vars"><li>δ (ppm): C–C alkyl 5–40; C–O 50–90; C=C 90–150; C=O ester/acid 160–185; C=O aldehyde/ketone 190–220</li><li>Colours: each environment in the formula matches its peak</li></ul>',
        trap:'<b>Trap:</b> Routine ¹³C spectra are proton-decoupled: every signal is a single line and peak heights are not proportional to the number of carbons. Count environments, not atoms (propanone C₃H₆O has only 2 signals).',
        check:{ q:'A compound C₃H₈O is either propan-1-ol or propan-2-ol. Its ¹³C NMR spectrum shows two signals, at 25 ppm and 64 ppm. Identify the compound and assign each signal.', marks:3,
          steps:['Propan-1-ol has 3 different C environments (3 signals); propan-2-ol has 2 (the two CH₃ groups are equivalent by symmetry).','Two signals → propan-2-ol, CH₃CH(OH)CH₃.','64 ppm: CH–OH carbon (C–O range 50–90 ppm); 25 ppm: the two equivalent CH₃ carbons (alkyl 5–40 ppm).'],
          criteria:[['Relates number of signals to environments for both isomers',1],['Identifies propan-2-ol',1],['Correctly assigns both signals using data-sheet ranges',1]] } },
      { id:'c8b-t1-7', title:'Proton (¹H) NMR: shift, integration, n + 1 splitting',
        syllabus:'investigate the processes used to analyse the structure of simple organic compounds, including proton NMR',
        intuition:'<p>Each H environment gives a signal; its area (integration) is proportional to the number of H atoms. Neighbouring H atoms on adjacent carbons split a signal into n + 1 peaks, so the pattern tells you what is next door (e.g. ethyl = triplet + quartet).</p>',
        visual:h1Vis,
        formula:'<div class="eq"><span class="e">peaks in signal = <span class="v1">n</span> + 1</span><span class="e">area ∝ number of <span class="v2">H</span> in environment</span></div><ul class="vars"><li><b class="v1">n</b> number of H on adjacent carbons (O–H usually a singlet, no splitting)</li><li><b class="v2">integration</b> gives the ratio of H atoms</li></ul>',
        trap:'<b>Trap:</b> n counts H on the <i>neighbouring</i> carbons, not on the carbon itself. A CH₃ next to a CH₂ is a triplet (n = 2), and the CH₂ next to CH₃ is a quartet (n = 3). Integration gives a ratio, not absolute numbers.',
        check:{ q:'Predict the ¹H NMR spectrum of ethyl ethanoate, CH₃COOCH₂CH₃. For each signal give the approximate chemical shift, relative integration and splitting pattern, with reasons.', marks:4,
          steps:['Three H environments → three signals: CH₃ (acyl), OCH₂, CH₃ (ethyl).','CH₃–C(=O): δ ≈ 2.0, 3H, singlet (no H on adjacent carbon, n = 0).','O–CH₂: δ ≈ 4.1, 2H, quartet (adjacent CH₃, n = 3); shifted downfield by the electronegative O.','CH₂–CH₃: δ ≈ 1.3, 3H, triplet (adjacent CH₂, n = 2). Ratio 3 : 2 : 3.'],
          criteria:[['Identifies three H environments',1],['Correct integration ratio 3 : 2 : 3',1],['Correct splitting for all signals using n + 1',1],['Reasonable chemical shifts with justification (O deshielding)',1]] } },
      { id:'c8b-t1-8', title:'Combining spectra to identify a compound',
        syllabus:'investigate the processes used to analyse the structure of simple organic compounds (combining NMR, MS and IR data)',
        intuition:'<p>No single technique proves a structure. MS gives the molar mass, IR shows which functional groups are present, ¹³C NMR counts carbon environments and ¹H NMR shows the H ratio and neighbours. A structure must be consistent with all four.</p>',
        visual:comboVis,
        formula:'<div class="eq"><span class="e">MS → <span class="v1">M</span></span><span class="e">IR → <span class="v2">functional groups</span></span><span class="e">¹³C → <span class="v3">C environments</span></span><span class="e">¹H → <span class="v4">H environments, ratio, neighbours</span></span></div>',
        trap:'<b>Trap:</b> In “identify the compound” questions marks are for <i>linking each piece of evidence to a structural feature</i>. Stating the name without referencing each spectrum (with data-sheet values) earns very few marks.',
        check:{ q:'A compound C₄H₈O₂ gives: MS – M⁺ at m/z 88, base peak 43; IR – strong 1740 cm⁻¹, strong 1240 cm⁻¹, no broad band 2500–3550 cm⁻¹; ¹³C NMR – 171, 60, 21, 14 ppm; ¹H NMR – 4.1 (2H, quartet), 2.0 (3H, singlet), 1.3 (3H, triplet). Identify the compound, justifying your answer with all the data.', marks:5,
          steps:['MS: M = 88 g mol⁻¹ matches C₄H₈O₂; m/z 43 = CH₃CO⁺.','IR: 1740 cm⁻¹ = C=O and 1240 cm⁻¹ = C–O; no O–H, so ester rather than carboxylic acid.','¹³C: 4 environments; 171 ppm = ester C=O (160–185); 60 ppm = C–O (50–90); 21 and 14 ppm alkyl.','¹H: quartet 2H + triplet 3H = ethyl group (CH₂CH₃) on O (δ 4.1); singlet 3H = CH₃ on C=O with no neighbours.','Compound: ethyl ethanoate, CH₃COOCH₂CH₃.'],
          criteria:[['Uses MS to confirm molar mass/fragment',1],['Uses IR to identify C=O and absence of O–H (ester)',1],['Uses ¹³C data to identify environments with data-sheet ranges',1],['Uses ¹H integration and splitting to deduce ethyl and isolated methyl groups',1],['Correct name and structure',1]] } }
      ] },
    { id:'c8b-t2', title:'Chemical Synthesis and Design',
      iq:'Inquiry question: What are the implications for society of chemical synthesis and design?',
      points:[
      { id:'c8b-t2-1', title:'Reagent availability & reaction conditions (Haber)',
        syllabus:'evaluate the factors that need to be considered when designing a chemical synthesis process, including availability of reagents and reaction conditions',
        intuition:'<p>Reagents must be cheap and plentiful: N₂ comes from air, H₂ from natural gas. Conditions are a compromise: low temperature favours a high equilibrium yield of an exothermic reaction, but makes the reaction too slow; high pressure helps yield and rate but costs energy and safety.</p>',
        visual:haberVis,
        formula:'<div class="eq"><span class="e">N₂(g) + 3H₂(g) ⇌ 2NH₃(g)   ΔH = −92 kJ mol⁻¹</span></div><ul class="vars"><li><b class="v2">T</b> ↑: rate ↑ but equilibrium yield ↓ (exothermic)</li><li><b class="v4">P</b> ↑: yield ↑ (4 mol gas → 2 mol) and rate ↑, but cost/safety ↑</li><li>Catalyst: rate ↑, yield unchanged; compromise ≈ 400–450 °C, 15–25 MPa, NH₃ removed & gases recycled</li></ul>',
        trap:'<b>Trap:</b> A catalyst does NOT increase the equilibrium yield – it only lets equilibrium be reached faster (allowing a lower temperature). “Compromise” answers must state both the rate argument and the equilibrium (Le Chatelier) argument.',
        check:{ q:'The Haber process is run at about 450 °C and 20 MPa with an iron catalyst. Explain why these conditions are chosen, with reference to both yield and rate.', marks:4,
          steps:['The forward reaction is exothermic; by Le Chatelier’s principle a lower temperature gives a higher equilibrium yield of NH₃.','But at low temperature the rate is too slow; 450 °C is a compromise giving an acceptable rate and yield. The Fe catalyst lowers activation energy so this moderate temperature is fast enough.','High pressure shifts equilibrium to the side with fewer gas moles (2 vs 4), raising yield, and increases rate (higher concentration).','Pressures much above ~20 MPa are too costly (energy, thick-walled equipment, safety); unreacted gases are recycled to raise overall conversion.'],
          criteria:[['Explains temperature effect on equilibrium yield (exothermic)',1],['Explains temperature/catalyst effect on rate and the compromise',1],['Explains pressure effect on yield (gas moles) and rate',1],['Refers to economic/safety limits on pressure or recycling',1]] } },
      { id:'c8b-t2-2', title:'Yield and purity',
        syllabus:'evaluate the factors that need to be considered when designing a chemical synthesis process, including yield and purity',
        intuition:'<p>Each step loses product (incomplete reactions, side reactions, transfer losses), so a multi-step synthesis multiplies those losses. Purification (recrystallisation, distillation) removes impurities but always costs some product, so yield and purity must be balanced against the product’s use.</p>',
        visual:yieldVis,
        formula:'<div class="eq"><span class="e">% yield = <span class="frac"><span>actual mass</span><span>theoretical mass</span></span> × 100</span><span class="e">overall yield = (yield per step)<sup><span class="v6">n</span></sup></span></div><ul class="vars"><li><b class="v6">n</b> number of steps</li><li>theoretical mass from n = m/MM and the mole ratio</li></ul>',
        trap:'<b>Trap:</b> A % yield over 100% signals an impure (e.g. wet) product, not a great reaction. Yield is about quantity, purity about composition – don’t confuse them.',
        check:{ q:'2.00 g of salicylic acid (MM = 138.12 g mol⁻¹) reacts with excess ethanoic anhydride to form aspirin (MM = 180.16 g mol⁻¹), 1 : 1 mole ratio. After recrystallisation, 1.85 g of dry aspirin is obtained. (a) Calculate the percentage yield. (b) Explain why recrystallisation lowers the yield but is essential for a pharmaceutical.', marks:4,
          steps:['n(salicylic acid) = 2.00 / 138.12 = 1.448 × 10⁻² mol = n(aspirin) theoretical','Theoretical mass = 1.448 × 10⁻² × 180.16 = 2.609 g','% yield = 1.85 / 2.609 × 100 = 70.9%','Some aspirin remains dissolved in the solvent / is lost on transfer, lowering yield; but unreacted salicylic acid and by-products must be removed because medicines must meet strict purity standards for safety.'],
          criteria:[['Correct theoretical moles/mass',1],['Correct % yield (70.9%) to appropriate sig figs',1],['Explains loss of product during recrystallisation',1],['Links purity to pharmaceutical safety/regulation',1]] } },
      { id:'c8b-t2-3', title:'Industrial uses: pharmaceuticals, cosmetics, cleaning, fuels',
        syllabus:'evaluate the factors that need to be considered when designing a chemical synthesis process, including industrial uses (eg pharmaceutical, cosmetics, cleaning products, fuels)',
        intuition:'<p>The intended use sets the design priorities. Medicines need extreme purity and testing but are made in small, valuable batches; soaps and fuels are made in huge tonnages where cheap, available reagents and energy efficiency dominate.</p>',
        visual:indVis,
        formula:'<div class="eq"><span class="e">triglyceride + 3NaOH → glycerol + 3RCOO⁻Na⁺ (soap)</span><span class="e">triglyceride + 3CH₃OH → glycerol + 3RCOOCH₃ (biodiesel)</span><span class="e">C₇H₆O₃ + (CH₃CO)₂O → C₉H₈O₄ (aspirin) + CH₃COOH</span></div><ul class="vars"><li>Bars compare <b class="v4">purity</b>, <b class="v1">scale</b>, <b class="v2">tolerable cost</b>, <b class="v6">regulation</b> by sector</li></ul>',
        trap:'<b>Trap:</b> “Evaluate” needs a judgement: link each factor to the specific product (e.g. high purity is <i>essential</i> for a drug but uneconomic for a fuel), rather than listing factors.',
        check:{ q:'Soap is made by heating glyceryl tristearate (C₅₇H₁₁₀O₆, MM = 891.5 g mol⁻¹) with excess NaOH: C₅₇H₁₁₀O₆ + 3NaOH → C₃H₈O₃ + 3C₁₇H₃₅COONa. (a) Calculate the maximum mass of sodium stearate (MM = 306.5 g mol⁻¹) from 1.00 kg of fat. (b) Explain why the purity requirement for this product is lower than for a pharmaceutical.', marks:4,
          steps:['n(fat) = 1000 / 891.5 = 1.122 mol','n(sodium stearate) = 3 × 1.122 = 3.365 mol','m = 3.365 × 306.5 = 1.03 × 10³ g = 1.03 kg','Soap is a low-cost, high-volume cleaning product applied externally; trace impurities (e.g. glycerol) do not affect performance or safety, whereas medicines are ingested and must meet strict regulatory purity.'],
          criteria:[['Correct moles of fat',1],['Uses 1 : 3 mole ratio',1],['Correct mass with units',1],['Valid comparison of purity requirements linked to use',1]] } },
      { id:'c8b-t2-4', title:'Environmental, social and economic issues',
        syllabus:'evaluate the factors that need to be considered when designing a chemical synthesis process, including environmental, social and economic issues',
        intuition:'<p>The “best” route depends on what society values. Making ethanol from ethene is fast and wastes no atoms but uses non-renewable crude oil; fermentation uses renewable sugar at low temperature but is slow, makes CO₂ and needs farmland. Changing priorities or oil prices changes the winner.</p>',
        visual:envVis,
        formula:'<div class="eq"><span class="e">atom economy = <span class="frac"><span>MM of desired product</span><span>total MM of reactants</span></span> × 100</span><span class="e">C₂H₄ + H₂O → C₂H₅OH</span><span class="e">C₆H₁₂O₆ → 2C₂H₅OH + 2CO₂</span></div><ul class="vars"><li><b class="v3">environmental</b>: feedstock renewability, energy, waste, emissions</li><li><b class="v5">economic</b>: reagent cost, energy, rate, yield, plant cost</li><li><b class="v6">social</b>: jobs, safety, land use, community health</li></ul>',
        trap:'<b>Trap:</b> “Renewable” does not mean “carbon neutral” automatically – fermentation still needs energy for distillation, fertiliser and transport. Evaluate both sides before judging.',
        check:{ q:'Ethanol can be made by hydration of ethene or by fermentation of glucose. (a) Calculate the atom economy of each process (MM: C₂H₄ 28.05, H₂O 18.02, C₂H₅OH 46.07, C₆H₁₂O₆ 180.16 g mol⁻¹). (b) Evaluate the two processes with reference to environmental and economic factors.', marks:5,
          steps:['Hydration: 46.07 / (28.05 + 18.02) × 100 = 100% (all atoms end up in the product).','Fermentation: (2 × 46.07) / 180.16 × 100 = 92.14 / 180.16 × 100 = 51.1%.','Hydration: fast, continuous, high purity, but uses non-renewable ethene from crude oil and high T/P energy.','Fermentation: renewable feedstock, low temperature, but slow batch process, only ~15% ethanol (costly distillation), CO₂ by-product, land use competes with food.','Judgement: e.g. fermentation is more sustainable long-term, while hydration is currently more economical where oil is cheap.'],
          criteria:[['Correct atom economy for hydration',1],['Correct atom economy for fermentation (51.1%)',1],['Environmental comparison',1],['Economic comparison',1],['Clear supported judgement',1]] } }
      ] }
    ]
  });
})();
