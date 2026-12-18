(function(){
  /* ---------- shared helpers (c6a) ---------- */
  var BG = '#0f141d';
  function hex(c){ c=c.replace('#',''); return [parseInt(c.substr(0,2),16),parseInt(c.substr(2,2),16),parseInt(c.substr(4,2),16)]; }
  function mix(a,b,t){ var A=hex(a),B=hex(b); return 'rgb('+A.map(function(v,i){return Math.round(v+(B[i]-v)*t);}).join(',')+')'; }
  function ramp(stops, x){ // stops [[x,col],...]
    if (x<=stops[0][0]) return mix(stops[0][1],stops[0][1],0);
    for (var i=1;i<stops.length;i++){ if (x<=stops[i][0]){ var t=(x-stops[i-1][0])/(stops[i][0]-stops[i-1][0]); return mix(stops[i-1][1],stops[i][1],t);} }
    return mix(stops[stops.length-1][1],stops[stops.length-1][1],0);
  }
  var UI = [[0,'#d7263d'],[2,'#ef4b2a'],[4,'#f59e0b'],[5.5,'#f6d32d'],[7,'#3bb273'],[8.5,'#20a39e'],[10,'#2e6fde'],[12,'#4b3fbf'],[14,'#7b2cbf']];
  function uiColor(pH){ return ramp(UI, pH); }
  // indicators: [name, low colour, high colour, pH start, pH end]
  var INDS = [
    ['Methyl orange','#e03131','#f6d32d',3.1,4.4],
    ['Bromothymol blue','#f6d32d','#2e6fde',6.0,7.6],
    ['Phenolphthalein','#1a2230','#e64980',8.3,10.0],
    ['Litmus','#e03131','#3b5bdb',5.0,8.0]
  ];
  function indColor(ind, pH){ var t=H_clamp((pH-ind[3])/(ind[4]-ind[3]),0,1); return mix(ind[1],ind[2],t); }
  function H_clamp(v,a,b){ return Math.max(a,Math.min(b,v)); }
  function txt(g,H,x,y,s,o){ o=o||{}; return H.svgEl(g,'text',{x:x,y:y,fill:o.fill||H.colors.fg,'font-size':o.size||13,'text-anchor':o.anchor||'start','font-weight':o.weight||400,'font-family':o.mono?'ui-monospace,Menlo,monospace':null},s); }
  function rich(g,H,x,y,parts,o){ // parts: [[text,colour,opts]] with sub/sup
    o=o||{}; var t=H.svgEl(g,'text',{x:x,y:y,'font-size':o.size||14,'text-anchor':o.anchor||'start',fill:H.colors.fg});
    parts.forEach(function(p){ var a={fill:p[1]||H.colors.fg}; if (p[2]==='sub') {a['baseline-shift']='sub'; a['font-size']=(o.size||14)*0.72;} if (p[2]==='sup'){a['baseline-shift']='super'; a['font-size']=(o.size||14)*0.72;} if (p[2]==='b') a['font-weight']=700; H.svgEl(t,'tspan',a,p[0]); });
    return t;
  }
  // parse simple chem string: digits after letters/parens -> subscripts; ^ marks superscripts e.g. 'SO4^2-'
  function chem(s, col){ var out=[], i=0; while(i<s.length){ var c=s[i];
      if (c==='^'){ var j=i+1, sup=''; while(j<s.length && /[0-9+\-−]/.test(s[j])){ sup+=s[j]; j++; } out.push([sup.replace('-','−'),col,'sup']); i=j; continue; }
      if (/[0-9]/.test(c) && i>0 && /[A-Za-z\)]/.test(s[i-1])){ var d=''; while(i<s.length && /[0-9]/.test(s[i])){ d+=s[i]; i++; } out.push([d,col,'sub']); continue; }
      out.push([c,col]); i++; }
    return out; }
  function eq(g,H,x,y,terms,o){ // terms: array of [string,col] or plain strings as operators
    var parts=[]; terms.forEach(function(t){ if (typeof t==='string') parts.push([t,H.colors.fg2]); else parts=parts.concat(chem(t[0],t[1])); });
    return rich(g,H,x,y,parts,o);
  }
  function beaker(g,H,x,y,w,h,fillFrac,col,opts){ opts=opts||{};
    var lvl=y+h-h*fillFrac;
    H.svgEl(g,'rect',{x:x+2,y:lvl,width:w-4,height:Math.max(0,y+h-lvl-2),fill:col,opacity:opts.op||0.75,rx:4});
    H.svgEl(g,'path',{d:'M'+(x-6)+','+y+' L'+x+','+(y+6)+' L'+x+','+(y+h)+' Q'+x+','+(y+h+6)+' '+(x+6)+','+(y+h+6)+' L'+(x+w-6)+','+(y+h+6)+' Q'+(x+w)+','+(y+h+6)+' '+(x+w)+','+(y+h)+' L'+(x+w)+','+y,fill:'none',stroke:H.colors.fg2,'stroke-width':2});
  }
  function scaleBar(g,H,x,y,w,h,pH){ // universal indicator pH bar with marker
    for (var i=0;i<140;i++){ H.svgEl(g,'rect',{x:x+w*i/140,y:y,width:w/140+0.6,height:h,fill:uiColor(i/10)}); }
    for (var k=0;k<=14;k++){ txt(g,H,x+w*k/14,y+h+14,String(k),{size:10,anchor:'middle',fill:H.colors.muted}); }
    if (pH!=null){ var px=x+w*H_clamp(pH,0,14)/14; H.svgEl(g,'path',{d:'M'+px+','+(y-2)+' l-6,-9 h12 z',fill:H.colors.fg}); }
  }
  function weakH(Ka,C){ return (-Ka+Math.sqrt(Ka*Ka+4*Ka*C))/2; }
  function log10(v){ return Math.log(v)/Math.LN10; }

  HSC.registerModule({
    subject:'chemistry', id:'c6', title:'Module 6: Acid/Base Reactions', order:6, part:1,
    topics:[
    /* ================= IQ1 ================= */
    { id:'c6a-t1', title:'Properties of Acids and Bases',
      iq:'Inquiry question: What is an acid and what is a base?',
      points:[
      /* ---- 1 nomenclature ---- */
      { id:'c6a-t1-1', title:'IUPAC names & properties of common acids/bases',
        syllabus:'investigate the correct IUPAC nomenclature and properties of common inorganic acids and bases',
        intuition:'<p>Acids are compounds that release H<sup>+</sup> (as H<sub>3</sub>O<sup>+</sup>) in water: they taste sour, turn blue litmus red, conduct electricity and react with metals, carbonates and bases. Bases accept H<sup>+</sup> (often by supplying OH<sup>−</sup>): they feel slippery, taste bitter and turn red litmus blue. Soluble bases are called <i>alkalis</i>.</p>',
        visual:{ init:function(root,H){
          var L=[
            ['HCl','hydrochloric acid','strong acid','monoprotic',1.0,'a'],
            ['HNO3','nitric acid','strong acid','monoprotic',1.0,'a'],
            ['H2SO4','sulfuric acid','strong acid (1st H⁺)','diprotic',0.96,'a'],
            ['H3PO4','phosphoric acid','weak acid','triprotic',1.6,'a'],
            ['CH3COOH','ethanoic acid','weak acid','monoprotic',2.9,'a'],
            ['H2CO3','carbonic acid','weak acid','diprotic',3.7,'a'],
            ['NaOH','sodium hydroxide','strong base (alkali)','1 OH⁻',13.0,'b'],
            ['Ca(OH)2','calcium hydroxide','strong base (sparingly soluble)','2 OH⁻',12.4,'b'],
            ['NH3','ammonia','weak base','accepts 1 H⁺',11.1,'b'],
            ['Na2CO3','sodium carbonate','weak base (basic salt)','accepts 2 H⁺',11.6,'b']
          ];
          var s=H.svg(root,720,330), g=H.svgEl(s,'g'), c=H.controls(root);
          var sl={value:0};
          var tg=H.toggle(c,{label:'Show',options:[{value:'all',label:'All'},{value:'a',label:'Acids'},{value:'b',label:'Bases'}],value:'all',onChange:draw});
          var ro=H.readout(root);
          function draw(){ H.clear(g);
            var list=L.filter(function(x){return tg.value==='all'||x[5]===tg.value;});
            var it=L[sl.value]; if(list.indexOf(it)<0){ it=list[0]; sl.value=L.indexOf(it); }
            list.forEach(function(x,k){ var y=22+k*31, on=x===it; var col=x[5]==='a'?H.colors.c4:H.colors.c1;
              H.svgEl(g,'rect',{x:10,y:y-17,width:270,height:25,rx:6,fill:on?'#1c2636':'transparent',stroke:on?col:'none'});
              rich(g,H,20,y,chem(x[0],col),{size:14}); txt(g,H,110,y,x[1],{size:12.5,fill:on?H.colors.fg:H.colors.fg2});
              H.hit(g,10,y-17,270,25,x[1],function(){ sl.value=L.indexOf(x); draw(); }); });
            var col=it[5]==='a'?H.colors.c4:H.colors.c1;
            rich(g,H,320,50,chem(it[0],col),{size:30});
            txt(g,H,320,80,it[1],{size:18,weight:600});
            txt(g,H,320,108,it[2]+' · '+it[3],{size:14,fill:col});
            txt(g,H,320,140,'Typical pH of 0.1 mol L⁻¹ solution ≈ '+it[4],{size:13,fill:H.colors.fg2});
            scaleBar(g,H,320,160,380,18,it[4]);
            var props = it[5]==='a' ? ['sour taste · blue litmus → red','reacts with active metals → H₂(g)','reacts with carbonates → CO₂(g)','neutralises bases → salt + water','conducts (ions in solution)']
                                    : ['bitter taste · slippery feel','red litmus → blue','neutralises acids → salt + water','conducts (ions in solution)','phenolphthalein → pink'];
            props.forEach(function(p,k){ txt(g,H,330,218+k*22,'• '+p,{size:13,fill:H.colors.fg2}); });
            ro.innerHTML='<b>'+it[1]+'</b>: '+(it[5]==='a'?'acid named from anion: -ide → hydro…ic acid, -ate → …ic acid, -ite → …ous acid':'base: metal name + hydroxide / carbonate / oxide');
          }
          draw();
        }},
        formula:'<div class="eq"><span class="e"><span class="v4">HCl(aq)</span> + H<sub>2</sub>O(l) → H<sub>3</sub>O<sup>+</sup>(aq) + Cl<sup>−</sup>(aq)</span></div><div class="eq"><span class="e"><span class="v1">NaOH(s)</span> → Na<sup>+</sup>(aq) + OH<sup>−</sup>(aq)</span></div><ul class="vars"><li>Binary acid (H + non-metal): <b>hydro…ic acid</b> (HCl hydrochloric, HBr hydrobromic)</li><li>Oxyacid: anion <b>-ate → -ic acid</b> (SO<sub>4</sub><sup>2−</sup> → sulfuric, NO<sub>3</sub><sup>−</sup> → nitric); <b>-ite → -ous acid</b> (NO<sub>2</sub><sup>−</sup> → nitrous, SO<sub>3</sub><sup>2−</sup> → sulfurous)</li><li><b class="v4">acids</b> pink · <b class="v1">bases</b> blue in the visual</li></ul>',
        trap:'<b>Trap:</b> “ethanoic acid” not “acetic acid” and “sulfuric” not “sulphuric” in IUPAC naming; and an <i>alkali</i> is only a <b>soluble</b> base — Mg(OH)<sub>2</sub> is a base but not much of an alkali.',
        check:{
          q:'(a) Give the IUPAC names of HNO<sub>2</sub>, H<sub>2</sub>SO<sub>3</sub>, H<sub>3</sub>PO<sub>4</sub> and KOH. (2 marks)<br>(b) Equal volumes of 0.10 mol L<sup>−1</sup> HCl and 0.10 mol L<sup>−1</sup> CH<sub>3</sub>COOH are tested with a conductivity meter. Predict and explain the result. (2 marks)',
          marks:4,
          steps:['(a) HNO<sub>2</sub> nitrous acid; H<sub>2</sub>SO<sub>3</sub> sulfurous acid; H<sub>3</sub>PO<sub>4</sub> phosphoric acid; KOH potassium hydroxide.',
                 '(b) HCl is a strong acid: essentially 100% ionised, HCl + H<sub>2</sub>O → H<sub>3</sub>O<sup>+</sup> + Cl<sup>−</sup>, giving ≈0.20 mol L<sup>−1</sup> of mobile ions.',
                 'CH<sub>3</sub>COOH is weak: only ≈1% ionised (CH<sub>3</sub>COOH + H<sub>2</sub>O ⇌ CH<sub>3</sub>COO<sup>−</sup> + H<sub>3</sub>O<sup>+</sup>), so far fewer ions.',
                 'Therefore HCl has much higher conductivity, even though both have the same concentration.'],
          criteria:[['All four names correct',2],['Two or three names correct',1],['Predicts HCl conducts better AND explains via degree of ionisation / ion concentration',2],['Predicts HCl conducts better with limited explanation',1]]
        }
      },
      /* ---- 2 indicators ---- */
      { id:'c6a-t1-2', title:'Indicators: preparation & colour changes',
        syllabus:'conduct an investigation to demonstrate the preparation and use of indicators as illustrators of the characteristics and properties of acids and bases and their reversible reactions',
        intuition:'<p>An indicator is itself a weak acid (HIn) whose acid form and conjugate base form (In<sup>−</sup>) have different colours. Adding H<sub>3</sub>O<sup>+</sup> pushes the equilibrium left (acid colour); adding OH<sup>−</sup> removes H<sub>3</sub>O<sup>+</sup> and pushes it right (base colour) — the change is reversible. Natural indicators (red cabbage, beetroot) are made by boiling/crushing plant material in water or ethanol and filtering.</p>',
        visual:{ init:function(root,H){
          var s=H.svg(root,720,340), g=H.svgEl(s,'g'), c=H.controls(root);
          var sl=H.slider(c,{label:'<span class="v5">pH</span>',min:0,max:14,step:0.1,value:7,color:H.colors.c5,onInput:draw});
          var ro=H.readout(root);
          var cab=[[0,'#e03131'],[3,'#e64980'],[5,'#9c36b5'],[7,'#5f3dc4'],[8,'#1c7ed6'],[10,'#2f9e44'],[12,'#94d82d'],[14,'#fab005']];
          function draw(){ H.clear(g); var pH=sl.value;
            var tubes=INDS.map(function(d){return [d[0],indColor(d,pH),d[3]+'–'+d[4]];});
            tubes.push(['Red cabbage',ramp(cab,pH),'many']); tubes.push(['Universal',uiColor(pH),'1–14']);
            tubes.forEach(function(t,i){ var x=30+i*115;
              H.svgEl(g,'rect',{x:x+30,y:30,width:40,height:150,rx:18,fill:'none',stroke:H.colors.fg2,'stroke-width':2});
              H.svgEl(g,'rect',{x:x+32,y:80,width:36,height:98,rx:16,fill:t[1]});
              txt(g,H,x+50,205,t[0],{size:12,anchor:'middle',weight:600});
              txt(g,H,x+50,222,'range '+t[2],{size:11,anchor:'middle',fill:H.colors.muted});
            });
            scaleBar(g,H,40,252,640,16,pH);
            // HIn equilibrium bar for bromothymol blue
            var Ka=Math.pow(10,-6.8), ratio=Ka/Math.pow(10,-pH), fIn=ratio/(1+ratio);
            txt(g,H,40,320,'Bromothymol blue:',{size:12,fill:H.colors.fg2});
            H.svgEl(g,'rect',{x:160,y:308,width:400*(1-fIn),height:16,fill:'#f6d32d'});
            H.svgEl(g,'rect',{x:160+400*(1-fIn),y:308,width:400*fIn,height:16,fill:'#2e6fde'});
            txt(g,H,165,321,'HIn (yellow)',{size:11,fill:'#111'}); txt(g,H,555,321,'In⁻ (blue)',{size:11,fill:'#fff',anchor:'end'});
            txt(g,H,570,321,(100*fIn).toFixed(0)+'% In⁻',{size:12,fill:H.colors.c3});
            ro.innerHTML='pH '+pH.toFixed(1)+': '+(pH<7?'acidic — high [H<sub>3</sub>O<sup>+</sup>] pushes HIn ⇌ H<sup>+</sup> + In<sup>−</sup> to the left':pH>7?'basic — OH<sup>−</sup> removes H<sub>3</sub>O<sup>+</sup>, equilibrium shifts right to In<sup>−</sup>':'neutral');
          }
          draw();
        }},
        formula:'<div class="eq"><span class="e"><span class="v5">HIn</span>(aq) + H<sub>2</sub>O(l) ⇌ H<sub>3</sub>O<sup>+</sup>(aq) + <span class="v1">In<sup>−</sup></span>(aq)</span></div><ul class="vars"><li><b class="v5">HIn</b> acid-form colour (bromothymol blue: yellow)</li><li><b class="v1">In<sup>−</sup></b> base-form colour (bromothymol blue: blue)</li><li>Colour changes over ≈ pK<sub>a</sub>(HIn) ± 1. Methyl orange red→yellow 3.1–4.4; bromothymol blue yellow→blue 6.0–7.6; phenolphthalein colourless→pink 8.3–10.0; litmus red→blue ≈5–8</li></ul>',
        trap:'<b>Trap:</b> one indicator only tells you which side of its range the pH is on — phenolphthalein colourless does <i>not</i> mean acidic (pH 7–8.3 is also colourless). Use several indicators to narrow the range.',
        check:{
          q:'A colourless solution is tested in three separate samples: methyl orange turns <b>yellow</b>, bromothymol blue turns <b>yellow</b> and phenolphthalein stays <b>colourless</b>. (Ranges: methyl orange red–yellow 3.1–4.4; bromothymol blue yellow–blue 6.0–7.6; phenolphthalein colourless–pink 8.3–10.0.)<br>(a) Determine the pH range of the solution. (2 marks)<br>(b) Using an equation, explain why bromothymol blue turns blue when NaOH is added. (2 marks)',
          marks:4,
          steps:['Methyl orange yellow → pH &gt; 4.4.','Bromothymol blue yellow → pH &lt; 6.0. Phenolphthalein colourless → pH &lt; 8.3 (no extra information).','So 4.4 &lt; pH &lt; 6.0.',
                 '(b) HIn(aq) + H<sub>2</sub>O(l) ⇌ H<sub>3</sub>O<sup>+</sup>(aq) + In<sup>−</sup>(aq). OH<sup>−</sup> reacts with H<sub>3</sub>O<sup>+</sup> (forming water), lowering [H<sub>3</sub>O<sup>+</sup>]; by Le Chatelier’s principle the equilibrium shifts right, increasing [In<sup>−</sup>] (blue).'],
          criteria:[['(a) Range 4.4–6.0 reasoned from two indicators (1 mark if only one indicator used correctly)',2],['(b) Indicator equilibrium AND shift right explained via removal of H<sub>3</sub>O<sup>+</sup> (1 mark for equation OR explanation only)',2]]
        }
      },
      /* ---- 3 acid reactions ---- */
      { id:'c6a-t1-3', title:'Predicting products of acid reactions',
        syllabus:'predict the products of acid reactions and write balanced equations: acids + bases, acids + carbonates, acids + metals',
        intuition:'<p>Three patterns cover almost everything: acid + base → salt + water; acid + carbonate → salt + water + carbon dioxide; acid + active metal → salt + hydrogen gas. The salt is the metal cation from the base/metal paired with the anion from the acid — then balance charges and atoms.</p>',
        visual:{ init:function(root,H){
          var R={
            base:{ acid:['HCl','H2SO4','HNO3'], name:'Acid + base', make:function(a){ return {
              HCl:[['HCl','NaOH'],['NaCl','H2O'],[1,1,1,1],'(aq)'],
              H2SO4:[['H2SO4','NaOH'],['Na2SO4','H2O'],[1,2,1,2],'(aq)'],
              HNO3:[['HNO3','Ca(OH)2'],['Ca(NO3)2','H2O'],[2,1,1,2],'(aq)']}[a]; }, gas:null },
            carb:{ name:'Acid + carbonate', make:function(a){ return {
              HCl:[['HCl','CaCO3'],['CaCl2','H2O','CO2'],[2,1,1,1,1]],
              H2SO4:[['H2SO4','Na2CO3'],['Na2SO4','H2O','CO2'],[1,1,1,1,1]],
              HNO3:[['HNO3','NaHCO3'],['NaNO3','H2O','CO2'],[1,1,1,1,1]]}[a]; }, gas:'CO₂ — limewater turns milky' },
            metal:{ name:'Acid + metal', make:function(a){ return {
              HCl:[['HCl','Zn'],['ZnCl2','H2'],[2,1,1,1]],
              H2SO4:[['H2SO4','Mg'],['MgSO4','H2'],[1,1,1,1]],
              HNO3:[['HCl','Mg'],['MgCl2','H2'],[2,1,1,1]]}[a]; }, gas:'H₂ — “pop” with a lit splint' }
          };
          var s=H.svg(root,720,320), g=H.svgEl(s,'g'), c=H.controls(root);
          var tp=H.toggle(c,{label:'Reaction type',options:[{value:'base',label:'+ base'},{value:'carb',label:'+ carbonate'},{value:'metal',label:'+ metal'}],value:'carb',onChange:draw});
          var ac=H.toggle(c,{label:'Acid',options:[{value:'HCl',label:'HCl'},{value:'H2SO4',label:'H₂SO₄'},{value:'HNO3',label:'HNO₃ / other'}],value:'HCl',onChange:draw});
          var bub=[]; for (var i=0;i<26;i++) bub.push({x:Math.random(),y:Math.random(),r:2+Math.random()*3});
          var bg=H.svgEl(s,'g');
          function draw(){ H.clear(g); var r=R[tp.value], d=r.make(ac.value);
            txt(g,H,360,30,r.name+' → '+(tp.value==='base'?'salt + water':tp.value==='carb'?'salt + water + carbon dioxide':'salt + hydrogen'),{size:15,anchor:'middle',weight:600});
            var terms=[], k=0, cols=[H.colors.c4,H.colors.c1,H.colors.c3,H.colors.c2,H.colors.c5];
            d[0].forEach(function(f,i){ if(i) terms.push(' + '); terms.push((d[2][k]>1?d[2][k]+' ':'')); terms.push([f,cols[i]]); k++; });
            terms.push('  →  ');
            d[1].forEach(function(f,i){ if(i) terms.push(' + '); terms.push((d[2][k]>1?d[2][k]+' ':'')); terms.push([f,cols[2+i]]); k++; });
            eq(g,H,360,72,terms,{size:20,anchor:'middle'});
            beaker(g,H,250,130,220,150,0.62,tp.value==='base'?'#2b5d8a':'#3a4d6a',{op:0.6});
            if (tp.value==='carb') H.svgEl(g,'rect',{x:320,y:255,width:80,height:22,rx:6,fill:'#ced4da'});
            if (tp.value==='metal') H.svgEl(g,'rect',{x:335,y:215,width:50,height:62,rx:3,fill:'#adb5bd'});
            txt(g,H,360,310,r.gas?('Gas: '+r.gas):'No gas — temperature rises (exothermic), pH → 7 at equivalence',{size:13,anchor:'middle',fill:r.gas?H.colors.c5:H.colors.fg2});
            // ionic hint
            var ion = tp.value==='base'?'Net ionic: H⁺(aq) + OH⁻(aq) → H₂O(l)':tp.value==='carb'?'Net ionic: 2H⁺(aq) + CO₃²⁻ → H₂O(l) + CO₂(g)':'Net ionic: 2H⁺(aq) + M(s) → M²⁺(aq) + H₂(g)';
            txt(g,H,360,108,ion,{size:13,anchor:'middle',fill:H.colors.muted});
          }
          H.loop(root,function(t,dt){ H.clear(bg); if (!R[tp.value].gas) return; bub.forEach(function(b){ b.y-=dt*0.35*(0.5+b.r/5); if(b.y<0){b.y=1;b.x=Math.random();}
              H.svgEl(bg,'circle',{cx:300+b.x*120,cy:180+b.y*95,r:b.r,fill:'none',stroke:'#e6edf3','stroke-width':1.2,opacity:0.8}); }); });
          draw();
        }},
        formula:'<div class="eq"><span class="e"><span class="v4">acid</span> + <span class="v1">base</span> → <span class="v3">salt</span> + <span class="v2">water</span></span></div><div class="eq"><span class="e"><span class="v4">acid</span> + <span class="v1">carbonate</span> → <span class="v3">salt</span> + <span class="v2">water</span> + <span class="v5">CO<sub>2</sub></span></span></div><div class="eq"><span class="e"><span class="v4">acid</span> + <span class="v1">metal</span> → <span class="v3">salt</span> + <span class="v2">H<sub>2</sub></span></span></div><ul class="vars"><li>e.g. 2HCl(aq) + CaCO<sub>3</sub>(s) → CaCl<sub>2</sub>(aq) + H<sub>2</sub>O(l) + CO<sub>2</sub>(g)</li><li>Always include states; hydrogen carbonates (HCO<sub>3</sub><sup>−</sup>) react the same way as carbonates.</li></ul>',
        trap:'<b>Trap:</b> metals below hydrogen (Cu, Ag, Au) do <b>not</b> release H<sub>2</sub> with dilute acids — check the activity series before predicting a reaction. Also CaSO<sub>4</sub>/PbCl<sub>2</sub> may precipitate and coat the solid, stopping the reaction.',
        check:{
          q:'Write balanced equations, with states, for: (a) nitric acid with calcium carbonate; (b) dilute sulfuric acid with magnesium. (c) Calculate the volume of gas produced at 25 °C and 100 kPa when 0.486 g of magnesium reacts completely in (b). (4 marks)',
          marks:4,
          steps:['(a) 2HNO<sub>3</sub>(aq) + CaCO<sub>3</sub>(s) → Ca(NO<sub>3</sub>)<sub>2</sub>(aq) + H<sub>2</sub>O(l) + CO<sub>2</sub>(g)',
                 '(b) H<sub>2</sub>SO<sub>4</sub>(aq) + Mg(s) → MgSO<sub>4</sub>(aq) + H<sub>2</sub>(g)',
                 '(c) n(Mg) = m/MM = 0.486 / 24.31 = 0.01999 mol; n(H<sub>2</sub>) = n(Mg) = 0.01999 mol (1:1)',
                 'V = n × 24.79 L mol<sup>−1</sup> = 0.01999 × 24.79 = 0.496 L'],
          criteria:[['Correct balanced equation (a) with states',1],['Correct balanced equation (b) with states',1],['Correct moles of H<sub>2</sub> from mole ratio',1],['Correct volume 0.496 L using 24.79 L mol<sup>−1</sup>',1]]
        }
      },
      /* ---- 4 neutralisation applications ---- */
      { id:'c6a-t1-4', title:'Neutralisation in everyday life & industry',
        syllabus:'investigate applications of neutralisation reactions in everyday life and industrial processes',
        intuition:'<p>Neutralisation removes excess H<sup>+</sup> or OH<sup>−</sup>: antacids soothe stomach acid, lime raises soil pH, bicarbonate cleans up acid spills, and industry neutralises waste before discharge or makes salts (fertilisers like ammonium sulfate). The amount of neutraliser needed is set by stoichiometry.</p>',
        visual:{ init:function(root,H){
          var A={
            antacid:{t:'Antacid (Mg(OH)₂) on stomach HCl',e:[['Mg(OH)2','#5ab0ff'],' + 2',['HCl','#f783ac'],' → ',['MgCl2','#63e6be'],' + 2',['H2O','#ffa94d']],ratio:0.5,unit:'mol HCl',mm:58.33,b:'Mg(OH)₂',why:'weak, insoluble base: no excess OH⁻ to burn tissue'},
            soil:{t:'Agricultural lime (CaCO₃) on acidic soil',e:[['CaCO3','#5ab0ff'],' + 2',['H^+','#f783ac'],' → ',['Ca^2+','#63e6be'],' + ',['H2O','#ffa94d'],' + ',['CO2','#ffd43b']],ratio:0.5,unit:'mol H⁺',mm:100.09,b:'CaCO₃',why:'cheap, insoluble so pH cannot overshoot'},
            spill:{t:'Acid spill cleaned with NaHCO₃',e:[['NaHCO3','#5ab0ff'],' + ',['HCl','#f783ac'],' → ',['NaCl','#63e6be'],' + ',['H2O','#ffa94d'],' + ',['CO2','#ffd43b']],ratio:1,unit:'mol HCl',mm:84.01,b:'NaHCO₃',why:'amphiprotic, weak base: excess is harmless; fizzing shows when done'},
            fert:{t:'Fertiliser production: ammonium sulfate',e:['2',['NH3','#5ab0ff'],' + ',['H2SO4','#f783ac'],' → ',['(NH4)2SO4','#63e6be']],ratio:2,unit:'mol H₂SO₄',mm:17.03,b:'NH₃',why:'neutralisation makes the salt directly'}
          };
          var s=H.svg(root,720,300), g=H.svgEl(s,'g'), c=H.controls(root);
          var tg=H.toggle(c,{label:'Application',options:[{value:'antacid',label:'Antacid'},{value:'soil',label:'Soil lime'},{value:'spill',label:'Spill'},{value:'fert',label:'Fertiliser'}],value:'spill',onChange:draw});
          var sl=H.slider(c,{label:'<span class="v4">n(acid)</span>',min:0.01,max:10,step:0.01,value:2,unit:'mol',color:H.colors.c4,onInput:draw});
          var ro=H.readout(root);
          function draw(){ H.clear(g); var a=A[tg.value], n=sl.value, nb=n*a.ratio, m=nb*a.mm;
            txt(g,H,360,32,a.t,{size:16,anchor:'middle',weight:600});
            eq(g,H,360,72,a.e,{size:20,anchor:'middle'});
            // bar comparison
            var maxn=10*Math.max(a.ratio,1);
            H.svgEl(g,'rect',{x:120,y:115,width:500*n/maxn,height:32,fill:H.colors.c4,rx:4}); txt(g,H,110,136,'acid',{size:13,anchor:'end',fill:H.colors.c4});
            H.svgEl(g,'rect',{x:120,y:160,width:500*nb/maxn,height:32,fill:H.colors.c1,rx:4}); txt(g,H,110,181,a.b,{size:13,anchor:'end',fill:H.colors.c1});
            txt(g,H,128+500*n/maxn,136,H.fmt(n)+' mol',{size:12,fill:H.colors.fg2}); txt(g,H,128+500*nb/maxn,181,H.fmt(nb)+' mol',{size:12,fill:H.colors.fg2});
            txt(g,H,360,230,'Mass of '+a.b+' needed = '+H.fmt(nb)+' mol × '+a.mm+' g mol⁻¹ = '+H.fmt(m)+' g',{size:15,anchor:'middle',fill:H.colors.c3});
            txt(g,H,360,262,'Why this choice: '+a.why,{size:13,anchor:'middle',fill:H.colors.fg2});
            ro.innerHTML='Mole ratio neutraliser : acid = '+a.ratio+' : 1 (from the balanced equation). Products are a salt + water (± CO<sub>2</sub>).';
          }
          draw();
        }},
        formula:'<div class="eq"><span class="e">H<sup>+</sup>(aq) + OH<sup>−</sup>(aq) → H<sub>2</sub>O(l)</span></div><div class="eq"><span class="e"><span class="v1">n(base)</span> = <span class="v4">n(acid)</span> × mole ratio ;  m = n × MM</span></div><ul class="vars"><li><b class="v4">n(acid)</b> moles of acid to neutralise</li><li><b class="v1">n(base)</b> moles of neutraliser (mole ratio from balanced equation)</li><li><b class="v3">salt</b> product; e.g. NaHCO<sub>3</sub> + HCl → NaCl + H<sub>2</sub>O + CO<sub>2</sub></li></ul>',
        trap:'<b>Trap:</b> never justify a spill neutraliser by “it neutralises the acid” alone — Band 6 answers explain why a <i>weak</i> base (NaHCO<sub>3</sub>, CaCO<sub>3</sub>) is chosen over NaOH: excess is safe, it is cheap, and the reaction is less exothermic.',
        check:{
          q:'A truck spills 250 L of 0.80 mol L<sup>−1</sup> hydrochloric acid. (a) Calculate the mass of sodium hydrogen carbonate needed to neutralise it. (3 marks) (b) Justify why NaHCO<sub>3</sub> rather than NaOH is used. (1 mark)',
          marks:4,
          steps:['NaHCO<sub>3</sub>(s) + HCl(aq) → NaCl(aq) + H<sub>2</sub>O(l) + CO<sub>2</sub>(g)',
                 'n(HCl) = cV = 0.80 × 250 = 200 mol; ratio 1:1 so n(NaHCO<sub>3</sub>) = 200 mol',
                 'MM(NaHCO<sub>3</sub>) = 22.99 + 1.008 + 12.01 + 3(16.00) = 84.01 g mol<sup>−1</sup>; m = 200 × 84.01 = 1.68 × 10<sup>4</sup> g = 16.8 kg',
                 '(b) NaHCO<sub>3</sub> is a weak base/amphiprotic: excess does not make the area strongly basic, it is safe to handle and cheap; NaOH is corrosive and an excess would create a caustic hazard.'],
          criteria:[['Balanced equation / correct 1:1 ratio',1],['Correct n(HCl) = 200 mol',1],['Correct mass 16.8 kg (1.68 × 10<sup>4</sup> g)',1],['Valid justification referring to excess being harmless / weak base',1]]
        }
      },
      /* ---- 5 enthalpy of neutralisation ---- */
      { id:'c6a-t1-5', title:'Measuring the enthalpy of neutralisation',
        syllabus:'conduct a practical investigation to measure the enthalpy of neutralisation',
        intuition:'<p>Forming water from H<sup>+</sup> and OH<sup>−</sup> releases about 57 kJ per mole of water. Mix known amounts of acid and base in an insulated cup, measure the temperature rise, find q = mcΔT, then divide by the moles of water formed (limiting reagent). Weak acids give slightly less because some energy is used to ionise them.</p>',
        visual:{ init:function(root,H){
          var s=H.svg(root,720,330), g=H.svgEl(s,'g'), c=H.controls(root);
          var va=H.slider(c,{label:'V(HCl, 1.0 M)',min:10,max:100,step:5,value:50,unit:'mL',onInput:draw});
          var vb=H.slider(c,{label:'V(NaOH, 1.0 M)',min:10,max:100,step:5,value:50,unit:'mL',onInput:draw});
          var ls=H.slider(c,{label:'Heat loss',min:0,max:40,step:1,value:5,unit:'%',onInput:draw});
          var tg=H.toggle(H.controls(root),{label:'Acid',options:[{value:'s',label:'HCl (strong)'},{value:'w',label:'CH₃COOH (weak)'}],value:'s',onChange:draw});
          var ro=H.readout(root);
          function draw(){ H.clear(g); var dHtrue=tg.value==='s'?57.1:55.9; var nA=va.value/1000, nB=vb.value/1000, n=Math.min(nA,nB), m=(va.value+vb.value)/1000;
            var q=n*dHtrue*1000*(1-ls.value/100), dT=q/(m*4180), dHexp=-q/n/1000;
            // cup
            H.svgEl(g,'path',{d:'M80,90 L100,290 L240,290 L260,90 Z',fill:'#e9ecef',opacity:0.12,stroke:H.colors.fg2,'stroke-width':2});
            H.svgEl(g,'rect',{x:70,y:80,width:200,height:12,rx:3,fill:H.colors.line2});
            var lvl=290-150*m/0.2; H.svgEl(g,'path',{d:'M'+(100-20*(290-lvl)/200)+','+lvl+' L100,290 L240,290 L'+(240+20*(290-lvl)/200)+','+lvl+' Z',fill:'#3b82c4',opacity:0.55});
            txt(g,H,170,315,'polystyrene cup + lid',{size:12,anchor:'middle',fill:H.colors.muted});
            // thermometer
            var T0=22.0, T=T0+dT, ty=270-(T-15)*8;
            H.svgEl(g,'rect',{x:300,y:40,width:16,height:240,rx:8,fill:'none',stroke:H.colors.fg2,'stroke-width':2});
            H.svgEl(g,'circle',{cx:308,cy:286,r:13,fill:H.colors.c2});
            H.svgEl(g,'rect',{x:303,y:ty,width:10,height:286-ty,fill:H.colors.c2});
            for (var k=15;k<=40;k+=5){ var yy=270-(k-15)*8; H.svgEl(g,'line',{x1:316,y1:yy,x2:324,y2:yy,stroke:H.colors.muted}); txt(g,H,328,yy+4,k+' °C',{size:11,fill:H.colors.muted}); }
            // calculations
            var X=420, Y=70, L=26;
            txt(g,H,X,Y,'n(H₂O) = limiting n = '+H.fmt(n,3)+' mol',{size:14,fill:H.colors.c1});
            txt(g,H,X,Y+L,'m(solution) ≈ '+H.fmt(m,3)+' kg   c = 4.18×10³ J kg⁻¹ K⁻¹',{size:14,fill:H.colors.fg2});
            txt(g,H,X,Y+2*L,'ΔT = '+dT.toFixed(2)+' K  ('+T0.toFixed(1)+' → '+T.toFixed(1)+' °C)',{size:14,fill:H.colors.c2});
            txt(g,H,X,Y+3*L,'q = mcΔT = '+H.fmt(q,3)+' J',{size:14,fill:H.colors.c5});
            txt(g,H,X,Y+4*L+8,'ΔH = −q / n = '+dHexp.toFixed(1)+' kJ mol⁻¹',{size:17,weight:700,fill:H.colors.c3});
            txt(g,H,X,Y+5*L+12,'Accepted: −'+dHtrue+' kJ mol⁻¹'+(tg.value==='w'?' (weak acid)':''),{size:13,fill:H.colors.muted});
            if (nA!==nB) txt(g,H,X,Y+6*L+12,'Excess '+(nA>nB?'acid':'base')+' only adds mass — no extra heat',{size:12.5,fill:H.colors.warn});
            ro.innerHTML='Heat loss makes the measured |ΔH| <b>smaller</b> than accepted. Error from loss: '+(ls.value)+'%.';
          }
          draw();
        }},
        formula:'<div class="eq"><span class="e"><span class="v5">q</span> = m c <span class="v2">ΔT</span></span></div><div class="eq"><span class="e"><span class="v3">ΔH</span> = −<span class="frac"><span><span class="v5">q</span></span><span><span class="v1">n</span></span></span></span></div><ul class="vars"><li><b class="v5">q</b> heat absorbed by solution (J); m mass of solution (kg, ≈ total volume × 1.00 kg L<sup>−1</sup>); c = 4.18 × 10<sup>3</sup> J kg<sup>−1</sup> K<sup>−1</sup></li><li><b class="v2">ΔT</b> temperature rise (K)</li><li><b class="v1">n</b> moles of water formed = moles of limiting reagent</li><li><b class="v3">ΔH</b> negative (exothermic), ≈ −57 kJ mol<sup>−1</sup> for strong acid + strong base</li></ul>',
        trap:'<b>Trap:</b> m is the mass of the <b>whole mixture</b> (acid + base), not one solution; n is moles of <b>water</b> formed (limiting reagent; for H<sub>2</sub>SO<sub>4</sub> + 2NaOH, n(H<sub>2</sub>O) = 2n(H<sub>2</sub>SO<sub>4</sub>)). And give ΔH a negative sign.',
        check:{
          q:'50.0 mL of 1.00 mol L<sup>−1</sup> HCl is mixed with 50.0 mL of 1.00 mol L<sup>−1</sup> NaOH in a polystyrene cup. The temperature rises by 6.7 °C. (a) Calculate the molar enthalpy of neutralisation. (3 marks) (b) The accepted value is −57.1 kJ mol<sup>−1</sup>. Identify one reason for the difference. (1 mark)',
          marks:4,
          steps:['m = 100.0 mL ≈ 0.100 kg; q = mcΔT = 0.100 × 4.18 × 10<sup>3</sup> × 6.7 = 2.80 × 10<sup>3</sup> J',
                 'n(H<sub>2</sub>O) = n(HCl) = 1.00 × 0.0500 = 0.0500 mol (equimolar, neither in excess)',
                 'ΔH = −q/n = −2800.6 / 0.0500 = −5.6 × 10<sup>4</sup> J mol<sup>−1</sup> = −56 kJ mol<sup>−1</sup> (2 s.f., limited by ΔT)',
                 '(b) Heat lost to the surroundings/cup and thermometer, so the measured ΔT (and |ΔH|) is lower than expected.'],
          criteria:[['Correct q using total mass of solution',1],['Correct moles of water formed',1],['Correct ΔH ≈ −56 kJ mol<sup>−1</sup> with negative sign and units',1],['Valid source of error linked to lower value',1]]
        }
      },
      /* ---- 6 Arrhenius vs BL ---- */
      { id:'c6a-t1-6', title:'Changing models: Arrhenius → Brønsted–Lowry',
        syllabus:'explore the changes in definitions and models of an acid and a base over time to explain the limitations of each model, including Arrhenius’ theory and Brønsted–Lowry theory',
        intuition:'<p>Lavoisier thought acids contained oxygen; Davy showed HCl has none, so hydrogen was key. Arrhenius (1887): acids produce H<sup>+</sup> and bases produce OH<sup>−</sup> <i>in water</i>. Brønsted and Lowry (1923) widened this: an acid is a <b>proton donor</b>, a base a <b>proton acceptor</b>, so NH<sub>3</sub> and reactions without water (gases) fit, and every acid has a conjugate base.</p>',
        visual:{ init:function(root,H){
          var X={
            hcl:{l:'HCl + H₂O',a:'HCl',b:'H2O',ca:'H3O^+',cb:'Cl^-',ar:'Arrhenius ✓ (H⁺ released in water)'},
            nh3:{l:'NH₃ + H₂O',a:'H2O',b:'NH3',ca:'NH4^+',cb:'OH^-',ar:'Arrhenius ✗ — NH₃ contains no OH⁻'},
            gas:{l:'HCl(g) + NH₃(g)',a:'HCl',b:'NH3',ca:'NH4^+',cb:'Cl^-',ar:'Arrhenius ✗ — no water, no aqueous ions'},
            co3:{l:'Na₂CO₃ in water',a:'H2O',b:'CO3^2-',ca:'HCO3^-',cb:'OH^-',ar:'Arrhenius ✗ — basic salt with no OH⁻ in formula'}
          };
          var s=H.svg(root,720,330), g=H.svgEl(s,'g'), pg=H.svgEl(s,'g'), c=H.controls(root);
          var tg=H.toggle(c,{label:'Reaction',options:Object.keys(X).map(function(k){return {value:k,label:X[k].l};}),value:'nh3',onChange:function(){t0=null;draw();}});
          var ro=H.readout(root); var t0=null, ph=0;
          function draw(){ H.clear(g); var x=X[tg.value];
            txt(g,H,360,28,'Brønsted–Lowry: proton (H⁺) transfer from acid to base',{size:15,anchor:'middle',weight:600});
            // reactants
            H.svgEl(g,'circle',{cx:150,cy:120,r:44,fill:'none',stroke:H.colors.c4,'stroke-width':2.5});
            H.svgEl(g,'circle',{cx:330,cy:120,r:44,fill:'none',stroke:H.colors.c1,'stroke-width':2.5});
            rich(g,H,150,126,chem(x.a,H.colors.c4),{size:18,anchor:'middle'}); rich(g,H,330,126,chem(x.b,H.colors.c1),{size:18,anchor:'middle'});
            txt(g,H,150,185,'acid (donor)',{size:12,anchor:'middle',fill:H.colors.c4}); txt(g,H,330,185,'base (acceptor)',{size:12,anchor:'middle',fill:H.colors.c1});
            txt(g,H,240,126,'+',{size:20,anchor:'middle',fill:H.colors.fg2});
            txt(g,H,420,126,'⇌',{size:26,anchor:'middle',fill:H.colors.fg2});
            H.svgEl(g,'circle',{cx:510,cy:120,r:44,fill:'none',stroke:H.colors.c3,'stroke-width':2.5});
            H.svgEl(g,'circle',{cx:650,cy:120,r:44,fill:'none',stroke:H.colors.c2,'stroke-width':2.5});
            rich(g,H,510,126,chem(x.ca,H.colors.c3),{size:18,anchor:'middle'}); rich(g,H,650,126,chem(x.cb,H.colors.c2),{size:18,anchor:'middle'});
            txt(g,H,510,185,'conjugate acid',{size:12,anchor:'middle',fill:H.colors.c3}); txt(g,H,650,185,'conjugate base',{size:12,anchor:'middle',fill:H.colors.c2});
            // pair brackets
            H.svgEl(g,'path',{d:'M150,200 v18 H650 v-18',fill:'none',stroke:H.colors.c4,'stroke-width':1.5,'stroke-dasharray':'5 4'});
            txt(g,H,400,234,'conjugate pair 1: acid / conjugate base (differ by one H⁺)',{size:12,anchor:'middle',fill:H.colors.c4});
            H.svgEl(g,'path',{d:'M330,250 v14 H510 v-14',fill:'none',stroke:H.colors.c1,'stroke-width':1.5,'stroke-dasharray':'5 4'});
            txt(g,H,420,282,'conjugate pair 2: base / conjugate acid',{size:12,anchor:'middle',fill:H.colors.c1});
            txt(g,H,360,315,x.ar+'   ·   Brønsted–Lowry ✓',{size:13.5,anchor:'middle',fill:H.colors.c5});
            ro.innerHTML='<b>Limitations:</b> Arrhenius — only aqueous solutions, cannot explain basic NH<sub>3</sub>/carbonates or salts’ pH. Brønsted–Lowry — still needs a transferable H<sup>+</sup>; cannot explain acidic oxides such as SO<sub>3</sub>, CO<sub>2</sub> reacting with basic oxides without protons (Lewis model needed).';
          }
          H.loop(root,function(t){ H.clear(pg); var p=(t%2.4)/2.4; var e=p<0.7?p/0.7:1; var x=H.lerp(178,302,e), y=120-60*Math.sin(Math.PI*e);
            H.svgEl(pg,'circle',{cx:x,cy:y,r:10,fill:H.colors.c5,opacity:p<0.85?1:(1-p)/0.15*1});
            H.svgEl(pg,'text',{x:x,y:y+4,'text-anchor':'middle','font-size':11,fill:'#111','font-weight':700},'H⁺'); });
          draw();
        }},
        formula:'<div class="eq"><span class="e"><span class="v4">HA</span> + <span class="v1">B</span> ⇌ <span class="v2">A<sup>−</sup></span> + <span class="v3">HB<sup>+</sup></span></span></div><ul class="vars"><li><b class="v4">HA</b> Brønsted–Lowry acid (proton donor) → <b class="v2">A<sup>−</sup></b> its conjugate base</li><li><b class="v1">B</b> Brønsted–Lowry base (proton acceptor) → <b class="v3">HB<sup>+</sup></b> its conjugate acid</li><li>Timeline: Lavoisier (O in acids) → Davy (H, HCl) → Arrhenius (H<sup>+</sup>/OH<sup>−</sup> in water) → Brønsted–Lowry (proton transfer)</li></ul>',
        trap:'<b>Trap:</b> “explain a limitation” needs a <b>specific example</b> the model fails on (e.g. NH<sub>3</sub>(g) + HCl(g) → NH<sub>4</sub>Cl(s) has no water, so Arrhenius cannot classify it). Generic statements score 1 mark at most.',
        check:{
          q:'Ammonia gas and hydrogen chloride gas react to form a white smoke of ammonium chloride. (a) Write a balanced equation and identify both conjugate acid/base pairs. (2 marks) (b) Explain why this reaction supports the replacement of the Arrhenius model by the Brønsted–Lowry model. (2 marks)',
          marks:4,
          steps:['(a) NH<sub>3</sub>(g) + HCl(g) → NH<sub>4</sub>Cl(s)',
                 'Pairs: HCl / Cl<sup>−</sup> (acid / conjugate base) and NH<sub>4</sub><sup>+</sup> / NH<sub>3</sub> (conjugate acid / base).',
                 '(b) Arrhenius defines acids/bases by producing H<sup>+</sup>/OH<sup>−</sup> in <b>aqueous</b> solution; here there is no water and NH<sub>3</sub> contains no OH<sup>−</sup>, so Arrhenius cannot class it as acid–base.',
                 'Brønsted–Lowry defines an acid as a proton donor and a base as a proton acceptor: HCl donates H<sup>+</sup> to NH<sub>3</sub>, so it is clearly an acid–base reaction — the newer model explains more observations.'],
          criteria:[['Correct equation',1],['Both conjugate pairs correctly identified',1],['States Arrhenius limitation (aqueous / OH⁻) applied to this reaction',1],['Explains proton transfer under Brønsted–Lowry',1]]
        }
      }
      ]
    },
    /* ================= IQ2 ================= */
    { id:'c6a-t2', title:'Using Brønsted–Lowry Theory',
      iq:'Inquiry question: What is the role of water in solutions of acids and bases?',
      points:[
      /* ---- 7 measuring pH ---- */
      { id:'c6a-t2-1', title:'Measuring the pH of acids and bases',
        syllabus:'conduct a practical investigation to measure the pH of a range of acids and bases',
        intuition:'<p>A pH meter (calibrated with buffer solutions) gives a precise number; universal indicator or pH paper gives a quick colour estimate to about ±1. Measuring a range of 0.10 mol L<sup>−1</sup> solutions shows strong acids lowest, salts like NaCl neutral, and some salts acidic or basic because their ions react with water.</p>',
        visual:{ init:function(root,H){
          var S=[['HCl',1.00],['CH₃COOH',2.88],['NH₄Cl',5.13],['NaCl',7.00],['NaHCO₃',8.3],['NH₃',11.13],['Na₂CO₃',11.6],['NaOH',13.00]];
          var s=H.svg(root,720,340), g=H.svgEl(s,'g'), c=H.controls(root);
          var sl={value:1};
          var tg=H.toggle(H.controls(root),{label:'Method',options:[{value:'m',label:'pH meter'},{value:'u',label:'Universal indicator'}],value:'m',onChange:draw});
          var ro=H.readout(root);
          function draw(){ H.clear(g); var it=S[sl.value], pH=it[1];
            beaker(g,H,40,90,140,150,0.65,tg.value==='u'?uiColor(pH):'#3a4d6a',{op:0.8});
            txt(g,H,110,268,it[0],{size:15,anchor:'middle',weight:600});
            if (tg.value==='m'){ H.svgEl(g,'rect',{x:60,y:10,width:100,height:50,rx:6,fill:'#1c2636',stroke:H.colors.line2});
              txt(g,H,110,45,pH.toFixed(2),{size:24,anchor:'middle',fill:H.colors.c3,mono:true}); H.svgEl(g,'line',{x1:110,y1:60,x2:110,y2:200,stroke:H.colors.fg2,'stroke-width':4}); }
            else txt(g,H,110,50,'≈ pH '+Math.round(pH),{size:20,anchor:'middle',fill:uiColor(pH)});
            // bar chart of all
            var x0=240,w=460,y0=300; H.svgEl(g,'line',{x1:x0,y1:y0-140,x2:x0+w,y2:y0-140,stroke:H.colors.muted,'stroke-dasharray':'4 4'});
            txt(g,H,x0+w,y0-145,'pH 7',{size:11,anchor:'end',fill:H.colors.muted});
            S.forEach(function(q,i){ var bw=w/S.length, h=q[1]*20; H.svgEl(g,'rect',{x:x0+i*bw+6,y:y0-h,width:bw-12,height:h,fill:uiColor(q[1]),opacity:i===sl.value?1:0.45,rx:3});
              txt(g,H,x0+i*bw+bw/2,y0+16,q[0],{size:10.5,anchor:'middle',fill:i===sl.value?H.colors.fg:H.colors.muted});
              txt(g,H,x0+i*bw+bw/2,y0-h-5,q[1].toFixed(1),{size:10.5,anchor:'middle',fill:H.colors.fg2});
              H.hit(g,x0+i*bw,y0-150,bw,170,q[0]+' 0.10 mol per litre',function(){ sl.value=i; draw(); }); });
            var note={'NH₄Cl':'NH₄⁺ + H₂O ⇌ NH₃ + H₃O⁺ → acidic salt','NaCl':'neither ion reacts with water → neutral','NaHCO₃':'HCO₃⁻ is amphiprotic; Kb > Ka → slightly basic','Na₂CO₃':'CO₃²⁻ + H₂O ⇌ HCO₃⁻ + OH⁻ → basic salt','CH₃COOH':'weak acid: only ~1% ionised','HCl':'strong acid: fully ionised, [H₃O⁺] = 0.10','NH₃':'weak base: NH₃ + H₂O ⇌ NH₄⁺ + OH⁻','NaOH':'strong base: [OH⁻] = 0.10, pOH 1'}[it[0]];
            ro.innerHTML=note+(tg.value==='m'?' · Calibrate meter with pH 4, 7, 10 buffers; rinse probe with deionised water between samples.':' · Indicator colour is subjective → low precision.');
          }
          draw();
        }},
        formula:'<div class="eq"><span class="e">pH = −log<sub>10</sub>[<span class="v1">H<sup>+</sup></span>]</span></div><ul class="vars"><li><b class="v1">[H<sup>+</sup>]</b> = [H<sub>3</sub>O<sup>+</sup>] in mol L<sup>−1</sup></li><li>Acidic salt: cation is a weak conjugate acid (NH<sub>4</sub><sup>+</sup>); basic salt: anion is a weak conjugate base (CH<sub>3</sub>COO<sup>−</sup>, CO<sub>3</sub><sup>2−</sup>); neutral salt: both from strong acid + strong base (NaCl)</li></ul>',
        trap:'<b>Trap:</b> “salts are neutral” is false — always check whether the ions are conjugates of <i>weak</i> acids/bases. For validity, control concentration and temperature (K<sub>w</sub> and pH depend on T).',
        check:{
          q:'A student measured the pH of 0.10 mol L<sup>−1</sup> solutions with a pH meter: HCl 1.0; CH<sub>3</sub>COOH 2.9; NaCl 7.0; Na<sub>2</sub>CO<sub>3</sub> 11.6.<br>(a) Calculate [H<sub>3</sub>O<sup>+</sup>] in the ethanoic acid. (1 mark) (b) Explain, using an equation, why the sodium carbonate solution is basic. (2 marks) (c) Outline one step to improve the accuracy of the measurements. (1 mark)',
          marks:4,
          steps:['(a) [H<sub>3</sub>O<sup>+</sup>] = 10<sup>−2.9</sup> = 1.3 × 10<sup>−3</sup> mol L<sup>−1</sup>',
                 '(b) CO<sub>3</sub><sup>2−</sup>(aq) + H<sub>2</sub>O(l) ⇌ HCO<sub>3</sub><sup>−</sup>(aq) + OH<sup>−</sup>(aq)',
                 'Carbonate is the conjugate base of a weak acid (HCO<sub>3</sub><sup>−</sup>), so it accepts protons from water, producing OH<sup>−</sup>, making [OH<sup>−</sup>] &gt; [H<sub>3</sub>O<sup>+</sup>].',
                 '(c) Calibrate the pH meter with standard buffer solutions (e.g. pH 4, 7, 10) before use (and rinse the probe between samples).'],
          criteria:[['Correct [H<sub>3</sub>O<sup>+</sup>]',1],['Correct hydrolysis equation',1],['Explains CO<sub>3</sub><sup>2−</sup> accepts protons from water forming OH<sup>−</sup>',1],['Valid accuracy improvement (calibration)',1]]
        }
      },
      /* ---- 8 pH/pOH calcs ---- */
      { id:'c6a-t2-2', title:'Calculating pH, pOH, [H⁺] and [OH⁻]',
        syllabus:'calculate pH, pOH, hydrogen ion concentration ([H⁺]) and hydroxide ion concentration ([OH⁻]) for a range of solutions',
        intuition:'<p>Water self-ionises slightly: H<sub>2</sub>O + H<sub>2</sub>O ⇌ H<sub>3</sub>O<sup>+</sup> + OH<sup>−</sup>, and at 25 °C [H<sup>+</sup>][OH<sup>−</sup>] is always 1.0 × 10<sup>−14</sup>. So raising one lowers the other, and the log scale turns these tiny numbers into pH and pOH that always add to 14. One pH unit = a 10× change in [H<sup>+</sup>].</p>',
        visual:{ init:function(root,H){
          var s=H.svg(root,720,300), g=H.svgEl(s,'g'), c=H.controls(root);
          var sl=H.slider(c,{label:'<span class="v1">pH</span>',min:0,max:14,step:0.05,value:3,color:H.colors.c1,onInput:draw});
          var ro=H.readout(root);
          function draw(){ H.clear(g); var pH=sl.value, pOH=14-pH, h=Math.pow(10,-pH), oh=Math.pow(10,-pOH);
            scaleBar(g,H,40,40,640,22,pH);
            txt(g,H,40,30,'acidic',{size:12,fill:H.colors.c4}); txt(g,H,680,30,'basic',{size:12,anchor:'end',fill:H.colors.c1}); txt(g,H,360,30,'neutral (25 °C)',{size:12,anchor:'middle',fill:H.colors.c3});
            // log bars
            var bx=40, bw=640, by=120;
            [[14-pH,'[H⁺] = '+H.fmt(h,2)+' mol L⁻¹',H.colors.c1,0],[14-pOH,'[OH⁻] = '+H.fmt(oh,2)+' mol L⁻¹',H.colors.c2,40]].forEach(function(r){ var w=bw*r[0]/14; H.svgEl(g,'rect',{x:bx,y:by+r[3],width:w,height:26,fill:r[2],rx:4});
              if (w>210) txt(g,H,bx+6,by+r[3]+18,r[1],{size:13,fill:'#0b1220',weight:700}); else txt(g,H,bx+w+8,by+r[3]+18,r[1],{size:13,fill:r[2],weight:700}); });
            txt(g,H,360,by+100,'bar length ∝ −log (bigger bar = higher concentration)',{size:11,anchor:'middle',fill:H.colors.muted});
            txt(g,H,60,250,'pH = '+pH.toFixed(2),{size:18,fill:H.colors.c1,weight:700});
            txt(g,H,230,250,'pOH = '+pOH.toFixed(2),{size:18,fill:H.colors.c2,weight:700});
            txt(g,H,420,250,'[H⁺][OH⁻] = 1.0×10⁻¹⁴',{size:16,fill:H.colors.c3});
            txt(g,H,360,285,'Each step of 1 pH unit = ×10 in [H⁺]',{size:13,anchor:'middle',fill:H.colors.fg2});
            ro.innerHTML='pH + pOH = 14.00 at 25 °C → '+pH.toFixed(2)+' + '+pOH.toFixed(2)+' = 14.00';
          }
          draw();
        }},
        formula:'<div class="eq"><span class="e">pH = −log<sub>10</sub>[<span class="v1">H<sup>+</sup></span>]  ;  pOH = −log<sub>10</sub>[<span class="v2">OH<sup>−</sup></span>]</span></div><div class="eq"><span class="e">K<sub>w</sub> = [<span class="v1">H<sup>+</sup></span>][<span class="v2">OH<sup>−</sup></span>] = 1.0 × 10<sup>−14</sup> ; pH + pOH = 14 (25 °C)</span></div><ul class="vars"><li><b class="v1">[H<sup>+</sup>]</b> = 10<sup>−pH</sup> mol L<sup>−1</sup></li><li><b class="v2">[OH<sup>−</sup>]</b> = 10<sup>−pOH</sup> mol L<sup>−1</sup></li><li>Strong diprotic/dibasic: multiply concentration by 2 (e.g. Ba(OH)<sub>2</sub>)</li></ul>',
        trap:'<b>Trap:</b> pH decimal places = significant figures of [H<sup>+</sup>] (0.0050 M → pH 2.30). For Ba(OH)<sub>2</sub>/Ca(OH)<sub>2</sub>, [OH<sup>−</sup>] = 2 × concentration. Neutral = 7 <i>only at 25 °C</i>.',
        check:{
          q:'A solution of barium hydroxide has a concentration of 0.025 mol L<sup>−1</sup>. Calculate its [OH<sup>−</sup>], pOH, pH and [H<sup>+</sup>] at 25 °C. (4 marks)',
          marks:4,
          steps:['Ba(OH)<sub>2</sub>(s) → Ba<sup>2+</sup>(aq) + 2OH<sup>−</sup>(aq); [OH<sup>−</sup>] = 2 × 0.025 = 0.050 mol L<sup>−1</sup>',
                 'pOH = −log<sub>10</sub>(0.050) = 1.30',
                 'pH = 14.00 − 1.30 = 12.70',
                 '[H<sup>+</sup>] = 10<sup>−12.70</sup> = 2.0 × 10<sup>−13</sup> mol L<sup>−1</sup> (check: K<sub>w</sub>/[OH<sup>−</sup>] = 1.0 × 10<sup>−14</sup>/0.050)'],
          criteria:[['[OH<sup>−</sup>] = 0.050 M (uses 2:1 ratio)',1],['Correct pOH',1],['Correct pH',1],['Correct [H<sup>+</sup>] with units',1]]
        }
      },
      /* ---- 9 pH & strength, Ka ---- */
      { id:'c6a-t2-3', title:'Using pH to compare acid/base strength (Kₐ, pKₐ)',
        syllabus:'conduct an investigation to demonstrate the use of pH to indicate the differences between the strength of acids and bases',
        intuition:'<p>At the <i>same</i> concentration, a stronger acid ionises more, so it has a higher [H<sub>3</sub>O<sup>+</sup>] and lower pH. Strength is measured by K<sub>a</sub>: the bigger K<sub>a</sub> (smaller pK<sub>a</sub>), the further the ionisation equilibrium lies to the right. Diluting a strong acid 10× raises pH by 1; a weak acid rises by only ≈ 0.5 because it ionises more as it dilutes.</p>',
        visual:{ init:function(root,H){
          var cv=H.canvas(root,720,340), c=H.controls(root);
          var pk=H.slider(c,{label:'<span class="v2">pK<sub>a</sub></span> of weak acid',min:1,max:9,step:0.05,value:4.76,color:H.colors.c2,onInput:draw});
          var lc=H.slider(H.controls(root),{label:'<span class="v5">log c</span>',min:-4,max:0,step:0.05,value:-1,color:H.colors.c5,fmt:function(v){return H.fmt(Math.pow(10,v),2)+' M';},onInput:draw});
          var ro=H.readout(root);
          function draw(){ cv.clear(); var Ka=Math.pow(10,-pk.value);
            var ax=H.axes(cv,{x0:-4,x1:0,y0:0,y1:7,xlabel:'log₁₀ c (mol L⁻¹)',ylabel:'pH',xticks:4,yticks:7});
            ax.plot(function(x){return -x;},H.colors.c4,2.5);
            ax.plot(function(x){return -log10(weakH(Ka,Math.pow(10,x)));},H.colors.c2,2.5);
            var C=Math.pow(10,lc.value), ps=-lc.value, hw=weakH(Ka,C), pw=-log10(hw), ctx=cv.ctx;
            [[ps,H.colors.c4],[pw,H.colors.c2]].forEach(function(p){ ctx.fillStyle=p[1]; ctx.beginPath(); ctx.arc(ax.X(lc.value),ax.Y(p[0]),6,0,7); ctx.fill(); });
            ctx.strokeStyle=H.colors.c5; ctx.setLineDash([4,4]); ctx.beginPath(); ctx.moveTo(ax.X(lc.value),ax.Y(0)); ctx.lineTo(ax.X(lc.value),ax.Y(7)); ctx.stroke(); ctx.setLineDash([]);
            ctx.font='13px system-ui'; ctx.fillStyle=H.colors.c4; ctx.textAlign='right'; ctx.fillText('strong acid (100% ionised)',700,50); ctx.fillStyle=H.colors.c2; ctx.fillText('weak acid, Ka = '+H.fmt(Ka,2),700,30); ctx.textAlign='left';
            ro.innerHTML='c = '+H.fmt(C,2)+' M · strong pH = <b style="color:'+H.colors.c4+'">'+ps.toFixed(2)+'</b> · weak pH = <b style="color:'+H.colors.c2+'">'+pw.toFixed(2)+'</b> · % ionised (weak) = '+H.fmt(100*hw/C,3)+'%';
          }
          draw();
        }},
        formula:'<div class="eq"><span class="e">HA + H<sub>2</sub>O ⇌ H<sub>3</sub>O<sup>+</sup> + A<sup>−</sup> ;  <span class="v2">K<sub>a</sub></span> = <span class="frac"><span>[H<sub>3</sub>O<sup>+</sup>][A<sup>−</sup>]</span><span>[HA]</span></span></span></div><div class="eq"><span class="e"><span class="v2">pK<sub>a</sub></span> = −log<sub>10</sub>[<span class="v2">K<sub>a</sub></span>]</span></div><ul class="vars"><li><b class="v2">K<sub>a</sub></b> acid dissociation constant (larger = stronger); <b class="v2">pK<sub>a</sub></b> smaller = stronger</li><li><b class="v5">c</b> initial concentration; <b class="v4">strong</b> acid: [H<sup>+</sup>] = c; weak: [H<sup>+</sup>] ≈ √(K<sub>a</sub>c)</li><li>% ionisation = [H<sub>3</sub>O<sup>+</sup>]<sub>eq</sub> / c × 100</li></ul>',
        trap:'<b>Trap:</b> comparing pH only shows strength if concentration is <b>equal</b>. Water is omitted from K<sub>a</sub> (it is the solvent, constant). Don’t say a weak acid “partially dissociates so it is dilute” — strength ≠ concentration.',
        check:{
          q:'A 0.10 mol L<sup>−1</sup> solution of methanoic acid (HCOOH) has a pH of 2.38. Calculate K<sub>a</sub> and pK<sub>a</sub> for methanoic acid, and its percentage ionisation. (4 marks)',
          marks:4,
          steps:['[H<sub>3</sub>O<sup>+</sup>] = 10<sup>−2.38</sup> = 4.17 × 10<sup>−3</sup> mol L<sup>−1</sup> = [HCOO<sup>−</sup>]',
                 '[HCOOH]<sub>eq</sub> = 0.10 − 0.00417 = 0.0958 mol L<sup>−1</sup>',
                 'K<sub>a</sub> = (4.17 × 10<sup>−3</sup>)<sup>2</sup> / 0.0958 = 1.8 × 10<sup>−4</sup>; pK<sub>a</sub> = −log<sub>10</sub>(1.8 × 10<sup>−4</sup>) = 3.74',
                 '% ionisation = 4.17 × 10<sup>−3</sup> / 0.10 × 100 = 4.2%'],
          criteria:[['Correct [H<sub>3</sub>O<sup>+</sup>] from pH',1],['Correct K<sub>a</sub> expression with equilibrium concentrations',1],['Correct K<sub>a</sub> and pK<sub>a</sub>',1],['Correct % ionisation',1]]
        }
      },
      /* ---- 10 ionic equations, conjugate pairs, amphiprotic ---- */
      { id:'c6a-t2-4', title:'Ionic equations, conjugate pairs & amphiprotic salts',
        syllabus:'write ionic equations to represent the dissociation of acids and bases in water, conjugate acid/base pairs in solution and amphiprotic nature of some salts, e.g. sodium hydrogen carbonate, potassium dihydrogen phosphate',
        intuition:'<p>Water is the key player: it accepts a proton from acids (becoming H<sub>3</sub>O<sup>+</sup>) and donates one to bases (becoming OH<sup>−</sup>) — water itself is amphiprotic. Ions like HCO<sub>3</sub><sup>−</sup> and H<sub>2</sub>PO<sub>4</sub><sup>−</sup> can also do both: donate an H<sup>+</sup> to a base or accept one from an acid.</p>',
        visual:{ init:function(root,H){
          var SP={
            hco3:{n:'HCO3^-',salt:'NaHCO₃',acid:[['HCO3^-','#f783ac'],' + ',['OH^-','#5ab0ff'],' ⇌ ',['CO3^2-','#ffa94d'],' + ',['H2O','#63e6be']],base:[['HCO3^-','#5ab0ff'],' + ',['H3O^+','#f783ac'],' ⇌ ',['H2CO3','#63e6be'],' + ',['H2O','#ffa94d']],down:'CO3^2-',up:'H2CO3',pH:'≈ 8.3 (acts more as base)'},
            h2po4:{n:'H2PO4^-',salt:'KH₂PO₄',acid:[['H2PO4^-','#f783ac'],' + ',['OH^-','#5ab0ff'],' ⇌ ',['HPO4^2-','#ffa94d'],' + ',['H2O','#63e6be']],base:[['H2PO4^-','#5ab0ff'],' + ',['H3O^+','#f783ac'],' ⇌ ',['H3PO4','#63e6be'],' + ',['H2O','#ffa94d']],down:'HPO4^2-',up:'H3PO4',pH:'≈ 4.5 (acts more as acid)'},
            h2o:{n:'H2O',salt:'water',acid:[['H2O','#f783ac'],' + ',['NH3','#5ab0ff'],' ⇌ ',['OH^-','#ffa94d'],' + ',['NH4^+','#63e6be']],base:[['H2O','#5ab0ff'],' + ',['HCl','#f783ac'],' → ',['H3O^+','#63e6be'],' + ',['Cl^-','#ffa94d']],down:'OH^-',up:'H3O^+',pH:'7.00 at 25 °C'}
          };
          var s=H.svg(root,720,330), g=H.svgEl(s,'g'), c=H.controls(root);
          var tg=H.toggle(c,{label:'Species',options:[{value:'hco3',label:'HCO₃⁻'},{value:'h2po4',label:'H₂PO₄⁻'},{value:'h2o',label:'H₂O'}],value:'hco3',onChange:draw});
          var md=H.toggle(c,{label:'Acting as',options:[{value:'acid',label:'acid (donor)'},{value:'base',label:'base (acceptor)'}],value:'acid',onChange:draw});
          var ro=H.readout(root);
          function draw(){ H.clear(g); var p=SP[tg.value];
            // ladder
            var cx=150; [[p.up,'gains H⁺ →',60],[p.n,'',150],[p.down,'loses H⁺ →',240]].forEach(function(r,i){
              var on=(i===1)||(md.value==='base'&&i===0)||(md.value==='acid'&&i===2);
              H.svgEl(g,'rect',{x:cx-70,y:r[2]-24,width:140,height:40,rx:8,fill:on?'#1c2636':'transparent',stroke:i===1?H.colors.c5:on?H.colors.c3:H.colors.line2,'stroke-width':2});
              rich(g,H,cx,r[2]+3,chem(r[0],i===1?H.colors.c5:H.colors.fg),{size:18,anchor:'middle'}); });
            H.arrow(g,cx,124,cx,92,md.value==='base'?H.colors.c3:H.colors.line2,2.5,{label:'+H⁺',dx:8,dy:20});
            H.arrow(g,cx,176,cx,212,md.value==='acid'?H.colors.c3:H.colors.line2,2.5,{label:'−H⁺',dx:8,dy:-8});
            txt(g,H,470,70,{hco3:'NaHCO₃(s) → Na⁺(aq) + HCO₃⁻(aq)',h2po4:'KH₂PO₄(s) → K⁺(aq) + H₂PO₄⁻(aq)',h2o:'H₂O + H₂O ⇌ H₃O⁺ + OH⁻ (self-ionisation)'}[tg.value],{size:14,anchor:'middle',fill:H.colors.fg2});
            txt(g,H,470,110,'As '+(md.value==='acid'?'an acid (with a base):':'a base (with an acid):'),{size:15,anchor:'middle',weight:600,fill:md.value==='acid'?H.colors.c4:H.colors.c1});
            eq(g,H,470,150,p[md.value],{size:19,anchor:'middle'});
            txt(g,H,470,195,'acid₁ + base₂ ⇌ base₁ + acid₂',{size:13,anchor:'middle',fill:H.colors.muted});
            txt(g,H,470,240,'Solution pH of salt: '+p.pH,{size:14,anchor:'middle',fill:H.colors.c5});
            txt(g,H,470,280,'Amphiprotic: can donate OR accept a proton',{size:14,anchor:'middle',fill:H.colors.c3});
            ro.innerHTML='Pink = proton donor, blue = proton acceptor; conjugates differ by exactly one H<sup>+</sup>.';
          }
          draw();
        }},
        formula:'<div class="eq"><span class="e"><span class="v4">HCO<sub>3</sub><sup>−</sup></span>(aq) + OH<sup>−</sup>(aq) ⇌ <span class="v2">CO<sub>3</sub><sup>2−</sup></span>(aq) + H<sub>2</sub>O(l)</span></div><div class="eq"><span class="e"><span class="v1">HCO<sub>3</sub><sup>−</sup></span>(aq) + H<sub>3</sub>O<sup>+</sup>(aq) ⇌ <span class="v3">H<sub>2</sub>CO<sub>3</sub></span>(aq) + H<sub>2</sub>O(l)</span></div><ul class="vars"><li><b class="v4">acting as acid</b> → forms its <b class="v2">conjugate base</b></li><li><b class="v1">acting as base</b> → forms its <b class="v3">conjugate acid</b></li><li>Strong acid in water: HNO<sub>3</sub> + H<sub>2</sub>O → H<sub>3</sub>O<sup>+</sup> + NO<sub>3</sub><sup>−</sup> (one-way arrow); weak: ⇌</li></ul>',
        trap:'<b>Trap:</b> amphiprotic ≠ amphoteric. Amphiprotic species donate/accept <b>protons</b> (HCO<sub>3</sub><sup>−</sup>, H<sub>2</sub>O). Use ⇌ for weak species, → for strong; include the spectator ion only in the dissolution step (NaHCO<sub>3</sub>(s) → Na<sup>+</sup> + HCO<sub>3</sub><sup>−</sup>).',
        check:{
          q:'Potassium dihydrogen phosphate, KH<sub>2</sub>PO<sub>4</sub>, is described as amphiprotic. (a) Write ionic equations to show H<sub>2</sub>PO<sub>4</sub><sup>−</sup> acting as an acid with OH<sup>−</sup> and as a base with H<sub>3</sub>O<sup>+</sup>. (2 marks) (b) Identify the conjugate acid/base pairs in each equation. (2 marks)',
          marks:4,
          steps:['Acid: H<sub>2</sub>PO<sub>4</sub><sup>−</sup>(aq) + OH<sup>−</sup>(aq) ⇌ HPO<sub>4</sub><sup>2−</sup>(aq) + H<sub>2</sub>O(l)',
                 'Base: H<sub>2</sub>PO<sub>4</sub><sup>−</sup>(aq) + H<sub>3</sub>O<sup>+</sup>(aq) ⇌ H<sub>3</sub>PO<sub>4</sub>(aq) + H<sub>2</sub>O(l)',
                 'Pairs (acid eq.): H<sub>2</sub>PO<sub>4</sub><sup>−</sup>/HPO<sub>4</sub><sup>2−</sup> and H<sub>2</sub>O/OH<sup>−</sup>',
                 'Pairs (base eq.): H<sub>3</sub>PO<sub>4</sub>/H<sub>2</sub>PO<sub>4</sub><sup>−</sup> and H<sub>3</sub>O<sup>+</sup>/H<sub>2</sub>O'],
          criteria:[['Correct equation as acid',1],['Correct equation as base',1],['Correct pairs for first equation',1],['Correct pairs for second equation',1]]
        }
      },
      /* ---- 11 strong/weak/conc/dilute model ---- */
      { id:'c6a-t2-5', title:'Strong vs weak, concentrated vs dilute',
        syllabus:'construct models and/or animations to communicate the differences between strong, weak, concentrated and dilute acids and bases',
        intuition:'<p><b>Strength</b> is the <i>fraction</i> of molecules that ionise (strong ≈ 100%, weak ≈ a few %). <b>Concentration</b> is <i>how much</i> acid is dissolved per litre. They are independent: a concentrated weak acid can have a lower pH than a very dilute strong one — or not.</p>',
        visual:{ init:function(root,H){
          var cv=H.canvas(root,720,340), c=H.controls(root);
          var cs=H.slider(c,{label:'<span class="v5">Concentration</span>',min:0.01,max:1,step:0.01,value:0.5,unit:'mol L⁻¹',color:H.colors.c5,onInput:setup});
          var st=H.toggle(c,{label:'Acid',options:[{value:1e8,label:'Strong (HCl)'},{value:1.8e-5,label:'Weak (CH₃COOH)'},{value:1.8e-4,label:'Weak (HCOOH)'}],value:1e8,onChange:setup});
          var ro=H.readout(root); var P=[];
          function setup(){ var C=cs.value, Ka=st.value, h=Ka>1?C:weakH(Ka,C), frac=h/C; var N=Math.round(4+C*36), nI=Math.round(N*frac); if (Ka<1 && nI<1 && frac>0.002) nI=1;
            P=[]; for (var i=0;i<N;i++){ P.push({x:40+Math.random()*640,y:60+Math.random()*240,vx:(Math.random()-0.5)*40,vy:(Math.random()-0.5)*40,ion:i<nI}); }
            ro.innerHTML='[HA]<sub>0</sub> = '+C.toFixed(2)+' M · % ionised = '+H.fmt(100*frac,3)+'% · [H<sub>3</sub>O<sup>+</sup>] = '+H.fmt(h,2)+' M · <b>pH = '+(-log10(h)).toFixed(2)+'</b>';
          }
          H.loop(root,function(t,dt){ var ctx=cv.ctx; cv.clear(); ctx.strokeStyle=H.colors.line2; ctx.strokeRect(20,40,680,280);
            ctx.font='13px system-ui'; ctx.fillStyle=H.colors.fg2; [['HA (un-ionised)',H.colors.c2,30],['H₃O⁺',H.colors.c4,170],['A⁻',H.colors.c1,250]].forEach(function(l){ ctx.fillStyle=l[1]; ctx.beginPath(); ctx.arc(l[2],23,6,0,7); ctx.fill(); ctx.fillStyle=H.colors.fg2; ctx.fillText(l[0],l[2]+11,28); }); ctx.fillStyle=H.colors.muted; ctx.fillText('(each dot ≈ many particles; water not shown)',310,28);
            P.forEach(function(p){ p.x+=p.vx*dt; p.y+=p.vy*dt; if(p.x<30||p.x>690)p.vx*=-1; if(p.y<50||p.y>310)p.vy*=-1;
              if (p.ion){ ctx.fillStyle=H.colors.c4; ctx.beginPath(); ctx.arc(p.x-9,p.y,6,0,7); ctx.fill(); ctx.fillStyle=H.colors.c1; ctx.beginPath(); ctx.arc(p.x+9,p.y+4,7,0,7); ctx.fill(); }
              else { ctx.fillStyle=H.colors.c2; ctx.beginPath(); ctx.arc(p.x,p.y,9,0,7); ctx.fill(); ctx.fillStyle=H.colors.c4; ctx.beginPath(); ctx.arc(p.x+7,p.y-6,4,0,7); ctx.fill(); } });
            
          });
          setup();
        }},
        formula:'<div class="eq"><span class="e">strong: HCl + H<sub>2</sub>O → <span class="v4">H<sub>3</sub>O<sup>+</sup></span> + <span class="v1">Cl<sup>−</sup></span> ; weak: <span class="v2">CH<sub>3</sub>COOH</span> + H<sub>2</sub>O ⇌ <span class="v4">H<sub>3</sub>O<sup>+</sup></span> + <span class="v1">CH<sub>3</sub>COO<sup>−</sup></span></span></div><div class="eq"><span class="e">c = <span class="frac"><span>n</span><span>V</span></span></span></div><ul class="vars"><li><b class="v2">HA</b> un-ionised molecules (orange); <b class="v4">H<sub>3</sub>O<sup>+</sup></b> pink; <b class="v1">A<sup>−</sup></b> blue</li><li><b class="v5">concentrated / dilute</b> = many / few moles per litre (n/V)</li><li><b>strong / weak</b> = complete / partial ionisation (K<sub>a</sub>)</li></ul>',
        trap:'<b>Trap:</b> never use “strong” to mean “concentrated”. Also note: at equal concentration a strong and weak acid need the <b>same</b> volume of NaOH to neutralise (same moles of HA) — weak acid molecules keep ionising as H<sub>3</sub>O<sup>+</sup> is removed.',
        check:{
          q:'Compare 2.0 mol L<sup>−1</sup> ethanoic acid (K<sub>a</sub> = 1.8 × 10<sup>−5</sup>) with 0.010 mol L<sup>−1</sup> hydrochloric acid. Calculate the pH of each and use your answers to explain the difference between acid strength and concentration. (4 marks)',
          marks:4,
          steps:['HCl strong: [H<sub>3</sub>O<sup>+</sup>] = 0.010 M → pH = 2.00',
                 'CH<sub>3</sub>COOH: x<sup>2</sup>/(2.0 − x) = 1.8 × 10<sup>−5</sup>, x ≪ 2.0 so x = √(3.6 × 10<sup>−5</sup>) = 6.0 × 10<sup>−3</sup> M → pH = 2.22',
                 'Ethanoic acid is 200× more concentrated but only 0.30% ionised (weak), while HCl is 100% ionised (strong).',
                 'Concentration is the amount of acid per litre; strength is the extent of ionisation. Here the dilute strong acid has the lower pH.'],
          criteria:[['Correct pH of HCl',1],['Correct pH of ethanoic acid using K<sub>a</sub>',1],['Defines strength as degree of ionisation and concentration as mol L<sup>−1</sup>',1],['Links calculated values to the distinction',1]]
        }
      },
      /* ---- 12 dilution and mixing ---- */
      { id:'c6a-t2-6', title:'pH after dilution or mixing',
        syllabus:'calculate the pH of the resultant solution when solutions of acids and/or bases are diluted or mixed',
        intuition:'<p>Diluting keeps the moles of H<sup>+</sup> (or OH<sup>−</sup>) the same but spreads them through more volume (c<sub>1</sub>V<sub>1</sub> = c<sub>2</sub>V<sub>2</sub>), so pH moves towards 7 but never crosses it. Mixing an acid with a base: H<sup>+</sup> and OH<sup>−</sup> cancel mole-for-mole; whatever is left over, divided by the <i>total</i> volume, sets the pH.</p>',
        visual:{ init:function(root,H){
          var s=H.svg(root,720,330), g=H.svgEl(s,'g'), c=H.controls(root);
          var md=H.toggle(c,{label:'Mode',options:[{value:'d',label:'Dilute HCl'},{value:'m',label:'Mix HCl + NaOH'}],value:'m',onChange:draw});
          var a=H.slider(c,{label:'<span class="v4">V(HCl 0.100 M)</span>',min:5,max:50,step:1,value:25,unit:'mL',color:H.colors.c4,onInput:draw});
          var b=H.slider(c,{label:'<span class="v1">V added</span> (NaOH 0.100 M / water)',min:0,max:100,step:1,value:20,unit:'mL',color:H.colors.c1,onInput:draw});
          var ro=H.readout(root);
          function draw(){ H.clear(g); var Va=a.value/1000, Vb=b.value/1000, nH=0.1*Va, Vt=Va+Vb, pH, line1, line2, line3='';
            if (md.value==='d'){ var cH=nH/Vt; pH=-log10(cH); line1='n(H⁺) = '+H.fmt(nH,3)+' mol (unchanged)'; line2='c₂ = c₁V₁/V₂'; line3='     = '+H.fmt(cH,3)+' M'; }
            else { var nOH=0.1*Vb, ex=nH-nOH; if (Math.abs(ex)<1e-12){ pH=7; line2='exact neutralisation → pH 7.00'; }
              else if (ex>0){ pH=-log10(ex/Vt); line2='excess H⁺ = '+H.fmt(ex,3)+' mol'; line3='[H⁺] = '+H.fmt(ex/Vt,3)+' M (in '+H.fmt(Vt*1000,3)+' mL)'; }
              else { var pOH=-log10(-ex/Vt); pH=14-pOH; line2='excess OH⁻ = '+H.fmt(-ex,3)+' mol'; line3='[OH⁻] = '+H.fmt(-ex/Vt,3)+' M → pOH '+pOH.toFixed(2); }
              line1='n(H⁺) '+H.fmt(nH,3)+' · n(OH⁻) '+H.fmt(nOH,3)+' mol'; }
            beaker(g,H,60,60,90,120,Va/0.06,'#b33a5a',{op:0.7}); txt(g,H,105,205,'HCl',{size:13,anchor:'middle',fill:H.colors.c4});
            beaker(g,H,180,60,90,120,Math.max(0.01,Vb/0.12),md.value==='d'?'#3a4d6a':'#2f5f9e',{op:0.7}); txt(g,H,225,205,md.value==='d'?'water':'NaOH',{size:13,anchor:'middle',fill:H.colors.c1});
            H.arrow(g,290,120,330,120,H.colors.fg2,2.5);
            beaker(g,H,350,40,150,160,Math.min(1,Vt/0.16),uiColor(pH),{op:0.85}); txt(g,H,425,225,'total '+H.fmt(Vt*1000,3)+' mL',{size:13,anchor:'middle',fill:H.colors.fg2});
            txt(g,H,520,90,'pH = '+pH.toFixed(2),{size:26,weight:700,fill:H.colors.c3});
            [line1,line2,line3].forEach(function(l,i){ txt(g,H,520,125+i*20,l,{size:12,fill:H.colors.fg2}); });
            scaleBar(g,H,60,270,600,16,pH);
            ro.innerHTML=md.value==='d'?'×10 dilution of a strong acid raises pH by exactly 1; dilution alone can never make an acid basic.':'Steps: moles of each → subtract (1:1) → divide excess by TOTAL volume → pH (or pOH then 14 − pOH).';
          }
          draw();
        }},
        formula:'<div class="eq"><span class="e"><span class="v4">c<sub>1</sub>V<sub>1</sub></span> = c<sub>2</sub><span class="v1">V<sub>2</sub></span></span></div><div class="eq"><span class="e">[H<sup>+</sup>]<sub>final</sub> = <span class="frac"><span>n(H<sup>+</sup>) − n(OH<sup>−</sup>)</span><span><span class="v4">V<sub>acid</sub></span> + <span class="v1">V<sub>base</sub></span></span></span> ; pH = −log<sub>10</sub>[H<sup>+</sup>]</span></div><ul class="vars"><li><b class="v4">V<sub>1</sub>, V<sub>acid</sub></b> initial acid volume</li><li><b class="v1">V<sub>2</sub>, V<sub>base</sub></b> final volume / volume of base added</li><li>If OH<sup>−</sup> is in excess: [OH<sup>−</sup>] = excess / V<sub>total</sub>, pH = 14 − pOH</li></ul>',
        trap:'<b>Trap:</b> divide the excess moles by the <b>total</b> volume of the mixture, not the volume of one solution — the most common lost mark. And remember diprotic acids (H<sub>2</sub>SO<sub>4</sub>) give 2 mol H<sup>+</sup> per mole.',
        check:{
          q:'25.0 mL of 0.100 mol L<sup>−1</sup> hydrochloric acid is mixed with 15.0 mL of 0.120 mol L<sup>−1</sup> sodium hydroxide. Calculate the pH of the resulting solution. (4 marks)',
          marks:4,
          steps:['n(H<sup>+</sup>) = 0.100 × 0.0250 = 2.50 × 10<sup>−3</sup> mol; n(OH<sup>−</sup>) = 0.120 × 0.0150 = 1.80 × 10<sup>−3</sup> mol',
                 'H<sup>+</sup> + OH<sup>−</sup> → H<sub>2</sub>O (1:1): excess H<sup>+</sup> = 2.50 × 10<sup>−3</sup> − 1.80 × 10<sup>−3</sup> = 7.0 × 10<sup>−4</sup> mol',
                 'Total volume = 25.0 + 15.0 = 40.0 mL = 0.0400 L; [H<sup>+</sup>] = 7.0 × 10<sup>−4</sup> / 0.0400 = 0.0175 mol L<sup>−1</sup>',
                 'pH = −log<sub>10</sub>(0.0175) = 1.76'],
          criteria:[['Correct moles of H<sup>+</sup> and OH<sup>−</sup>',1],['Correct excess moles of H<sup>+</sup>',1],['Uses total volume to find [H<sup>+</sup>]',1],['Correct pH 1.76',1]]
        }
      }
      ]
    }
    ]
  });
})();
;
(function(){
  var Kw = 1e-14;
  /* exact [H3O+] by charge balance. sp: [{t:'a'|'b', s:true|false, K:Ka(acid) or Kb(base), c:mol/L}] */
  function solveH(sp){
    function f(lh){ var h = Math.pow(10, lh), pos = h, neg = Kw/h;
      for (var i=0;i<sp.length;i++){ var x = sp[i]; if (!(x.c>0)) continue;
        if (x.t==='a') neg += x.s ? x.c : x.c*x.K/(x.K+h);
        else pos += x.s ? x.c : x.c*h/(h+Kw/x.K); }
      return pos-neg; }
    var lo=-15.5, hi=1.5;
    for (var k=0;k<48;k++){ var m=(lo+hi)/2; if (f(m)>0) hi=m; else lo=m; }
    return Math.pow(10,(lo+hi)/2);
  }
  function pH(sp){ return -Math.log10(solveH(sp)); }
  function rrect(ctx,x,y,w,h){ ctx.beginPath(); ctx.rect(x,y,w,h); }
  /* titration systems: analyte in flask (Va mL, Ca), titrant (Cb) */
  var SYS = {
    sasb:{name:'HCl (flask) + NaOH', flask:{t:'a',s:true}, tit:{t:'b',s:true}, kLabel:null},
    wasb:{name:'CH₃COOH (flask) + NaOH', flask:{t:'a',s:false}, tit:{t:'b',s:true}, kLabel:'p<i>K</i><sub>a</sub> (acid)'},
    sawb:{name:'NH₃ (flask) + HCl', flask:{t:'b',s:false}, tit:{t:'a',s:true}, kLabel:'p<i>K</i><sub>b</sub> (base)'}
  };
  function mixSp(sys, Va, Ca, Cb, pK, V){
    var Vt = Va+V; var f = sys.flask, t = sys.tit; var K = Math.pow(10,-pK);
    return [{t:f.t, s:f.s, K:K, c:Ca*Va/Vt},{t:t.t, s:t.s, K:K, c:Cb*V/Vt}];
  }
  var IND = {
    mo:{name:'Methyl orange', lo:3.1, hi:4.4, ca:'#e5484d', cb:'#f5c542'},
    btb:{name:'Bromothymol blue', lo:6.0, hi:7.6, ca:'#e8d34a', cb:'#3b82f6'},
    pp:{name:'Phenolphthalein', lo:8.3, hi:10.0, ca:'rgba(255,255,255,0.10)', cb:'#e83e8c'}
  };
  function indColour(ind, p){ var I = IND[ind]; if (p < I.lo) return I.ca; if (p > I.hi) return I.cb; return 'mix'; }
  function blend(a,b,t){ function hx(c){ if (c.indexOf('rgba')===0) return [200,200,210]; return [parseInt(c.substr(1,2),16),parseInt(c.substr(3,2),16),parseInt(c.substr(5,2),16)]; } var A=hx(a),B=hx(b); return 'rgb('+Math.round(A[0]+(B[0]-A[0])*t)+','+Math.round(A[1]+(B[1]-A[1])*t)+','+Math.round(A[2]+(B[2]-A[2])*t)+')'; }
  function indFill(ind, p){ var I = IND[ind]; var t = H_.clamp((p-I.lo)/(I.hi-I.lo),0,1); if (ind==='pp') return t<=0 ? 'rgba(180,200,230,0.18)' : 'rgba(232,62,140,'+(0.15+0.75*t)+')'; return blend(I.ca, I.cb, t); }
  var H_ = null;
  /* molar conductivities, S cm2 mol-1 (25 C, approx) */
  var LAM = {H:350, OH:198, Na:50, Cl:76, Ac:41, NH4:73};
  function kappa(sysKey, sp){
    var h = solveH(sp), oh = Kw/h, k = LAM.H*h + LAM.OH*oh;
    var f = sp[0], t = sp[1];
    if (sysKey==='sasb'){ k += LAM.Cl*f.c + LAM.Na*t.c; }
    else if (sysKey==='wasb'){ k += LAM.Ac*f.c*f.K/(f.K+h) + LAM.Na*t.c; }
    else { k += LAM.NH4*f.c*h/(h+Kw/f.K) + LAM.Cl*t.c; }
    return k; /* x1e-3 S/cm => mS/cm numerically k (mol/L * S cm2/mol /1000 *1000) */
  }

  /* ---------- glassware SVG helper ---------- */
  function drawBurette(g, H, x, y, h, frac, col){
    H.svgEl(g,'rect',{x:x-9,y:y,width:18,height:h,rx:3,fill:'none',stroke:H.colors.fg2,'stroke-width':1.6});
    var lh = h*frac; H.svgEl(g,'rect',{x:x-7.5,y:y+h-lh,width:15,height:lh,fill:col,opacity:0.55});
    for (var i=0;i<=10;i++){ var yy = y+h*i/10; H.svgEl(g,'line',{x1:x-9,y1:yy,x2:x-2,y2:yy,stroke:H.colors.muted,'stroke-width':1}); if (i%2===0) H.svgEl(g,'text',{x:x+13,y:yy+4,fill:H.colors.muted,'font-size':10},String(i*5)); }
    H.svgEl(g,'path',{d:'M'+(x-9)+','+(y+h)+' L'+(x-3)+','+(y+h+18)+' L'+(x-2)+','+(y+h+32)+' L'+(x+2)+','+(y+h+32)+' L'+(x+3)+','+(y+h+18)+' L'+(x+9)+','+(y+h)+'',fill:'none',stroke:H.colors.fg2,'stroke-width':1.6});
    H.svgEl(g,'rect',{x:x-14,y:y+h+14,width:28,height:6,rx:2,fill:H.colors.c5});
  }
  function drawFlask(g, H, x, y, fill){
    var p = 'M'+(x-14)+','+y+' L'+(x-14)+','+(y+40)+' L'+(x-62)+','+(y+120)+' Q'+(x-66)+','+(y+130)+' '+(x-54)+','+(y+130)+' L'+(x+54)+','+(y+130)+' Q'+(x+66)+','+(y+130)+' '+(x+62)+','+(y+120)+' L'+(x+14)+','+(y+40)+' L'+(x+14)+','+y;
    H.svgEl(g,'path',{d:'M'+(x-44)+','+(y+90)+' L'+(x+44)+','+(y+90)+' L'+(x+62)+','+(y+120)+' Q'+(x+66)+','+(y+130)+' '+(x+54)+','+(y+130)+' L'+(x-54)+','+(y+130)+' Q'+(x-66)+','+(y+130)+' '+(x-62)+','+(y+120)+' Z',fill:fill});
    H.svgEl(g,'path',{d:p,fill:'none',stroke:H.colors.fg2,'stroke-width':1.8});
  }

  /* ---------- titration curve canvas (shared) ---------- */
  function curveVisual(root, H, mode){
    H_ = H;
    var cv = H.canvas(root, 720, 360);
    var c = H.controls(root);
    var sysT = H.toggle(c,{label:'System', options:[{value:'sasb',label:'SA / SB'},{value:'wasb',label:'WA / SB'},{value:'sawb',label:'SA / WB'}], value: mode==='cond'?'sasb':'wasb', onChange:draw});
    var indT = mode==='cond' ? null : H.toggle(c,{label:'Indicator', options:[{value:'mo',label:'Methyl orange'},{value:'btb',label:'Bromothymol blue'},{value:'pp',label:'Phenolphthalein'}], value:'pp', onChange:draw});
    var sCa = H.slider(c,{label:'<span class="v1">c</span> analyte (25.00 mL)', min:0.02, max:0.20, step:0.01, value:0.10, unit:'mol L⁻¹', color:H.colors.c1, onInput:draw});
    var sCb = H.slider(c,{label:'<span class="v2">c</span> titrant', min:0.05, max:0.20, step:0.01, value:0.10, unit:'mol L⁻¹', color:H.colors.c2, onInput:draw});
    var sK = H.slider(c,{label:'p<i>K</i> of weak species', min:3, max:7, step:0.05, value:4.76, color:H.colors.c3, onInput:draw});
    var sV = H.slider(c,{label:'<span class="v4">V</span> titrant added', min:0, max:50, step:0.1, value:12.5, unit:'mL', color:H.colors.c4, onInput:draw});
    var ro = H.readout(root);
    function draw(){
      var key = sysT.value, sys = SYS[key], Va = 25, Ca = sCa.value, Cb = sCb.value, pK = sK.value;
      sK.wrap.style.opacity = key==='sasb' ? 0.4 : 1;
      var Veq = Ca*Va/Cb, ctx = cv.ctx; cv.clear();
      var f = function(V){ return mode==='cond' ? kappa(key, mixSp(sys,Va,Ca,Cb,pK,V)) : pH(mixSp(sys,Va,Ca,Cb,pK,V)); };
      var ymax = 14;
      if (mode==='cond'){ ymax = 0; for (var q=0;q<=50;q+=1) ymax = Math.max(ymax, f(q)); ymax = Math.ceil(ymax*1.15/5)*5; }
      var ax = H.axes(cv,{x0:0,x1:50,y0:0,y1:ymax,xticks:10,yticks:mode==='cond'?5:7,xlabel:'Volume of titrant added (mL)',ylabel:mode==='cond'?'Conductivity (mS cm⁻¹, modelled)':'pH'});
      if (mode!=='cond'){
        var I = IND[indT.value];
        ctx.save(); ctx.fillStyle = I.cb==='#e83e8c' ? 'rgba(232,62,140,0.16)' : (indT.value==='mo'?'rgba(245,160,66,0.18)':'rgba(59,130,246,0.18)');
        ctx.fillRect(ax.X(0), ax.Y(I.hi), ax.X(50)-ax.X(0), ax.Y(I.lo)-ax.Y(I.hi));
        ctx.fillStyle = H.colors.fg2; ctx.font='11px system-ui'; ctx.textAlign='right'; ctx.fillText(I.name+' range '+I.lo+'–'+I.hi, ax.X(50)-4, ax.Y(I.hi)-4); ctx.restore();
      }
      if (Veq<=50){ ctx.save(); ctx.setLineDash([5,4]); ctx.strokeStyle=H.colors.c5; ctx.beginPath(); ctx.moveTo(ax.X(Veq),ax.Y(0)); ctx.lineTo(ax.X(Veq),ax.Y(ymax)); ctx.stroke();
        if (key!=='sasb' && mode!=='cond'){ ctx.strokeStyle=H.colors.c3; ctx.beginPath(); ctx.moveTo(ax.X(Veq/2),ax.Y(0)); ctx.lineTo(ax.X(Veq/2),ax.Y(ymax)); ctx.stroke(); }
        ctx.restore(); }
      ax.plot(f, mode==='cond'?H.colors.c6:H.colors.c1, 2.6, 0, 50, 500);
      var V = sV.value, y = f(V);
      ctx.save(); ctx.fillStyle = H.colors.c4; ctx.beginPath(); ctx.arc(ax.X(V), ax.Y(y), 6, 0, 7); ctx.fill(); ctx.restore();
      var peq = pH(mixSp(sys,Va,Ca,Cb,pK,Veq)), pnow = pH(mixSp(sys,Va,Ca,Cb,pK,V));
      if (Veq<=50){ ctx.save(); ctx.fillStyle=H.colors.c5; ctx.font='bold 12px system-ui'; ctx.textAlign='left'; ctx.fillText('equivalence '+H.fmt(Veq,3)+' mL'+(mode==='cond'?'':' (pH '+peq.toFixed(2)+')'), ax.X(Veq)+6, ax.Y(ymax)+28); if (key!=='sasb' && mode!=='cond'){ ctx.fillStyle=H.colors.c3; ctx.fillText('½-equiv: pH = p'+(key==='wasb'?'Ka':'Ka(NH₄⁺)')+' = '+(key==='wasb'?pK:(14-pK)).toFixed(2), ax.X(Veq/2)+6, ax.Y(ymax)+46); } ctx.restore(); }
      var s = '<b>'+sys.name+'</b> &nbsp; V<sub>eq</sub> = <span class="v1">c</span>V/<span class="v2">c</span> = <b>'+H.fmt(Veq,3)+' mL</b> &nbsp;|&nbsp; at <span class="v4">V</span> = '+V.toFixed(1)+' mL: pH = <b>'+pnow.toFixed(2)+'</b>';
      if (mode==='cond') s += ', κ ≈ <b>'+H.fmt(y,3)+' mS cm⁻¹</b>';
      else { var I2 = IND[indT.value]; var ok = (peq>=I2.lo-0.6 && peq<=I2.hi+0.6); s += '<br>pH at equivalence = <b>'+peq.toFixed(2)+'</b> → '+I2.name+' is <b style="color:'+(ok?H.colors.good:H.colors.bad)+'">'+(ok?'suitable':'NOT suitable')+'</b> (end point must fall in the vertical region around equivalence)'; }
      ro.innerHTML = s;
    }
    draw();
  }

  HSC.registerModule({
    subject:'chemistry', id:'c6', title:'Module 6: Acid/Base Reactions', order:6, part:2,
    topics:[
    {
      id:'c6b-t1', title:'Titration & Reaction Profiles',
      iq:'Inquiry question: How are solutions of acids and bases analysed?',
      points:[
      {
        id:'c6b-t1-1', title:'Titration to find an unknown concentration',
        syllabus:'conduct practical investigations to analyse the concentration of an unknown acid or base by titration',
        intuition:'<p>A titration counts moles by volume: you add a solution of <i>known</i> concentration until it has <i>exactly</i> reacted with the unknown. At that point the mole ratio from the balanced equation links the two, so the unknown concentration falls out of <i>n = cV</i>.</p>',
        visual:{ init:function(root,H){
          H_ = H;
          var unknown = 0.0800 + Math.round(Math.random()*40)/1000; /* hidden c(HCl) */
          var s = H.svg(root, 720, 400); var g = H.svgEl(s,'g');
          var c = H.controls(root);
          var sV = H.slider(c,{label:'<span class="v2">V</span> NaOH added (0.1000 mol L⁻¹)', min:0, max:40, step:0.05, value:0, unit:'mL', color:H.colors.c2, onInput:draw});
          var titres = [];
          H.button(c,'+0.05 mL drop', function(){ sV.value = Math.min(40, sV.value+0.05); draw(); });
          H.button(c,'Record titre', function(){ titres.push(sV.value); sV.value = 0; draw(); });
          H.button(c,'New unknown', function(){ unknown = 0.0800 + Math.round(Math.random()*40)/1000; titres=[]; sV.value=0; draw(); });
          var ro = H.readout(root);
          function draw(){
            H.clear(g);
            var V = sV.value, p = pH([{t:'a',s:true,c:unknown*25/(25+V)},{t:'b',s:true,c:0.1*V/(25+V)}]);
            drawBurette(g, H, 120, 24, 190, (50-V)/50, H.colors.c2);
            H.svgEl(g,'text',{x:120,y:16,fill:H.colors.c2,'font-size':12,'text-anchor':'middle'},'burette: NaOH');
            drawFlask(g, H, 120, 250, indFill('pp', p));
            H.svgEl(g,'text',{x:120,y:396,fill:H.colors.fg2,'font-size':12,'text-anchor':'middle'},'25.00 mL HCl (pipette) + phenolphthalein');
            /* glassware panel */
            var gx = 290;
            H.svgEl(g,'text',{x:gx,y:28,fill:H.colors.fg,'font-size':14,'font-weight':700},'Glassware & rinsing');
            var rows = [['Volumetric flask','make standard solution','rinse: distilled water only'],['Pipette (25.00 mL)','deliver aliquot of unknown','rinse: the solution it holds'],['Burette','deliver titrant, read to ±0.05 mL','rinse: the titrant'],['Conical flask','reaction vessel (swirl)','rinse: distilled water only']];
            rows.forEach(function(r,i){ var y = 52+i*40; H.svgEl(g,'rect',{x:gx,y:y,width:410,height:34,rx:6,fill:'#151d2a',stroke:H.colors.line}); H.svgEl(g,'text',{x:gx+10,y:y+14,fill:H.colors.c1,'font-size':12,'font-weight':700},r[0]); H.svgEl(g,'text',{x:gx+150,y:y+14,fill:H.colors.fg2,'font-size':11},r[1]); H.svgEl(g,'text',{x:gx+150,y:y+28,fill:i%3===0?H.colors.c3:H.colors.c5,'font-size':11},r[2]); });
            H.svgEl(g,'text',{x:gx,y:228,fill:H.colors.fg,'font-size':14,'font-weight':700},'Titres (mL)');
            titres.forEach(function(t,i){ H.svgEl(g,'text',{x:gx+i*70,y:252,fill:i===0?H.colors.muted:H.colors.c2,'font-size':13},t.toFixed(2)+(i===0?' (rough)':'')); });
            var conc = titres.slice(1); var avg = null, concordant = false;
            if (conc.length>=3){ var last = conc.slice(-3); var mx = Math.max.apply(null,last), mn = Math.min.apply(null,last); concordant = (mx-mn)<=0.101; avg = (last[0]+last[1]+last[2])/3; }
            H.svgEl(g,'text',{x:gx,y:282,fill:H.colors.fg2,'font-size':12},'Need a rough + 3 concordant titres (within 0.10 mL).');
            if (avg!=null){ H.svgEl(g,'text',{x:gx,y:306,fill:concordant?H.colors.good:H.colors.bad,'font-size':13,'font-weight':700}, concordant ? ('Mean titre '+avg.toFixed(2)+' mL → c(HCl) = 0.1000 × '+avg.toFixed(2)+' / 25.00 = '+(0.1*avg/25).toFixed(4)+' mol L⁻¹') : 'Last 3 titres not concordant — repeat.'); }
            ro.innerHTML = 'Flask pH = <b>'+p.toFixed(2)+'</b> &nbsp; n(NaOH) added = '+H.fmt(0.1*V/1000,3)+' mol &nbsp; '+(p>8.3?'<b style="color:#e83e8c">pink — end point passed / reached</b>':'colourless — keep adding');
          }
          draw();
        }},
        formula:'<div class="eq"><span class="e"><i>n</i> = <i>c</i><i>V</i> &nbsp;&nbsp; <span class="v1">c</span><sub>unknown</sub> = <span class="frac"><span><i>n</i><sub>titrant</sub> × (mole ratio)</span><span><span class="v1">V</span><sub>aliquot</sub></span></span></span></div><div class="eq"><span class="e">HCl(aq) + NaOH(aq) → NaCl(aq) + H₂O(l)</span></div><ul class="vars"><li><b class="v2">V</b> titre (mean of concordant results, in L)</li><li><b class="v1">c</b> concentration of the unknown aliquot</li><li>Primary standard: pure, stable, high molar mass, not hygroscopic (e.g. anhydrous Na₂CO₃)</li></ul>',
        trap:'<b>Trap:</b> rinsing the conical flask with the analyte (adds extra moles) or the burette with water (dilutes titrant, titre too large) — and averaging the rough titre. Always state which way the error shifts the calculated concentration.',
        check:{
          q:'A student dissolved 1.325 g of anhydrous Na₂CO₃ (MM = 105.99 g mol⁻¹) in a 250.0 mL volumetric flask. 25.00 mL aliquots were titrated with HCl(aq) using methyl orange. Titres: 24.50 (rough), 23.80, 23.90, 23.85 mL. Calculate the concentration of the HCl. Include a balanced equation. <b>(5 marks)</b>',
          marks:5,
          steps:['Na₂CO₃(aq) + 2HCl(aq) → 2NaCl(aq) + H₂O(l) + CO₂(g)','n(Na₂CO₃) = 1.325 / 105.99 = 1.2501×10⁻² mol; c = 1.2501×10⁻² / 0.2500 = 0.05000 mol L⁻¹','n(Na₂CO₃) in aliquot = 0.05000 × 0.02500 = 1.2501×10⁻³ mol','Mean concordant titre = (23.80 + 23.90 + 23.85)/3 = 23.85 mL (rough excluded)','n(HCl) = 2 × 1.2501×10⁻³ = 2.5002×10⁻³ mol; c(HCl) = 2.5002×10⁻³ / 0.02385 = <b>0.1048 mol L⁻¹</b>'],
          criteria:[['Correct balanced equation with states',1],['Calculates concentration of standard Na₂CO₃',1],['Uses mean of concordant titres only',1],['Applies 2:1 mole ratio',1],['Correct final answer with units and 4 sig figs',1]]
        }
      },
      {
        id:'c6b-t1-2', title:'Titration curves: SA/SB, WA/SB, SA/WB',
        syllabus:'investigate titration curves to analyse data to indicate characteristic reaction profiles: strong acid/strong base, strong acid/weak base, weak acid/strong base',
        intuition:'<p>pH changes slowly while one reactant is in excess, then jumps vertically at equivalence. The salt formed decides where that jump is centred: neutral for SA/SB (pH 7), basic for WA/SB (the conjugate base hydrolyses), acidic for SA/WB. Pick an indicator whose colour range sits inside the vertical section.</p>',
        visual:{ init:function(root,H){ curveVisual(root,H,'ph'); } },
        formula:'<div class="eq"><span class="e">pH = −log<sub>10</sub>[H<sup>+</sup>] &nbsp;&nbsp; p<i>K</i><sub>a</sub> = −log<sub>10</sub>[<i>K</i><sub>a</sub>]</span></div><div class="eq"><span class="e">At ½-equivalence: [HA] = [A<sup>−</sup>] ⇒ <span class="v3">pH = p<i>K</i><sub>a</sub></span></span></div><div class="eq"><span class="e">CH₃COO<sup>−</sup>(aq) + H₂O(l) ⇌ CH₃COOH(aq) + OH<sup>−</sup>(aq) &nbsp;(why WA/SB equivalence &gt; 7)</span></div><ul class="vars"><li><b class="v1">c</b> analyte, <b class="v2">c</b> titrant, <b class="v4">V</b> added; <b class="v5">dashed line</b> = equivalence point</li><li>SA/SB: eq. pH 7, long jump (~3→11): most indicators work</li><li>WA/SB: eq. pH ≈ 8–9 → phenolphthalein; buffer region before eq.</li><li>SA/WB: eq. pH ≈ 5 → methyl orange</li></ul>',
        trap:'<b>Trap:</b> the equivalence point is NOT always pH 7, and it is not the same as the end point (indicator colour change). Also: equal volumes of 0.1 M strong and weak acid need the SAME volume of base — strength changes the curve shape, not the stoichiometry.',
        check:{
          q:'20.00 mL of a monoprotic weak acid HA was titrated with 0.100 mol L⁻¹ NaOH. The pH curve showed the equivalence point at 16.00 mL and pH = 4.20 after 8.00 mL had been added. (a) Calculate the concentration of HA. (b) Determine K<sub>a</sub>. (c) Select and justify a suitable indicator. <b>(4 marks)</b>',
          marks:4,
          steps:['(a) n(NaOH) = 0.100 × 0.01600 = 1.60×10⁻³ mol = n(HA); c(HA) = 1.60×10⁻³ / 0.02000 = <b>0.0800 mol L⁻¹</b>','(b) 8.00 mL is half-equivalence, so [HA] = [A⁻] and K<sub>a</sub> = [H₃O⁺] = 10<sup>−4.20</sup> = <b>6.3×10⁻⁵</b>','(c) At equivalence the solution contains A⁻, which hydrolyses: A⁻ + H₂O ⇌ HA + OH⁻, so pH &gt; 7 (≈ 8–9).','Phenolphthalein (range 8.3–10.0) changes colour within the vertical section, so it is suitable.'],
          criteria:[['Correct concentration of HA',1],['Identifies half-equivalence so pH = pKa',1],['Correct Ka value',1],['Selects phenolphthalein with justification linked to basic equivalence point',1]]
        }
      },
      {
        id:'c6b-t1-3', title:'Conductivity graphs of titrations',
        syllabus:'investigate conductivity graphs to analyse data to indicate characteristic reaction profiles (strong/weak acids and bases)',
        intuition:'<p>Conductivity depends on how many ions there are and how fast they move — H₃O⁺ and OH⁻ are by far the most mobile. In SA/SB, fast H⁺ is replaced by slow Na⁺ so conductivity drops, then climbs once excess OH⁻ appears: the minimum (V-shape) is equivalence. Weak acids start low (few ions) and rise as ionic salt forms.</p>',
        visual:{ init:function(root,H){ curveVisual(root,H,'cond'); H.caption(root,'Modelled with molar conductivities (S cm² mol⁻¹): H⁺ 350, OH⁻ 198, Cl⁻ 76, NH₄⁺ 73, Na⁺ 50, CH₃COO⁻ 41. Equivalence = intersection of the two straight-line sections.'); } },
        formula:'<div class="eq"><span class="e"><span class="v6">κ</span> ∝ Σ (ion concentration × ion mobility)</span></div><table class="tbl"><tr><th>System</th><th>Before eq.</th><th>After eq.</th></tr><tr><td>SA/SB</td><td>falls steeply (H⁺ → Na⁺)</td><td>rises (excess OH⁻)</td></tr><tr><td>WA/SB</td><td>slight dip then gentle rise (CH₃COO⁻, Na⁺ form)</td><td>steeper rise (OH⁻)</td></tr><tr><td>SA (titrant)/WB</td><td>rises gently (NH₄⁺, Cl⁻ form)</td><td>steep rise (excess H⁺)</td></tr></table>',
        trap:'<b>Trap:</b> conductivity does not hit zero at equivalence — spectator ions (Na⁺, Cl⁻) still conduct. Explain shapes using ion <i>mobility</i> (H⁺/OH⁻ much higher), not just the number of ions.',
        check:{
          q:'25.00 mL of hydrochloric acid was titrated with 0.100 mol L⁻¹ NaOH while conductivity was measured. The graph fell linearly, reached a minimum at 12.50 mL, then rose. (a) Explain the shape of the graph. (b) Calculate c(HCl). <b>(4 marks)</b>',
          marks:4,
          steps:['Before equivalence: H⁺ + OH⁻ → H₂O removes highly mobile H⁺ ions, replacing them with less mobile Na⁺, so conductivity decreases.','After equivalence: excess OH⁻ (high mobility) and Na⁺ accumulate, so conductivity increases; the minimum is the equivalence point.','n(NaOH) = 0.100 × 0.01250 = 1.25×10⁻³ mol = n(HCl) (1:1)','c(HCl) = 1.25×10⁻³ / 0.02500 = <b>0.0500 mol L⁻¹</b>'],
          criteria:[['Explains decrease using replacement of mobile H⁺ by Na⁺',1],['Explains increase due to excess OH⁻; identifies minimum as equivalence',1],['Correct moles using 1:1 ratio',1],['Correct concentration with units',1]]
        }
      },
      {
        id:'c6b-t1-4', title:'Modelling neutralisation of strong & weak acids',
        syllabus:'model neutralisation of strong and weak acids and bases using a variety of media',
        intuition:'<p>Zoom into the flask: a strong acid is already fully ionised, so OH⁻ meets free H₃O⁺. A weak acid is mostly intact HA molecules, so OH⁻ pulls protons straight off HA — the equilibrium keeps shifting until all HA is used. Both need the same moles of base, but the weak acid leaves behind a basic conjugate (A⁻).</p>',
        visual:{ init:function(root,H){
          var s = H.svg(root, 720, 340); var g = H.svgEl(s,'g'); var c = H.controls(root);
          var tA = H.toggle(c,{label:'Acid (0.10 mol L⁻¹)', options:[{value:'s',label:'HCl (strong)'},{value:'w',label:'CH₃COOH (weak)'}], value:'s', onChange:draw});
          var sF = H.slider(c,{label:'NaOH added (% of equivalence)', min:0, max:150, step:5, value:0, unit:'%', color:H.colors.c2, onInput:draw});
          var ro = H.readout(root);
          var seed = []; for (var i=0;i<60;i++) seed.push([Math.random(), Math.random()]);
          function ion(x,y,label,col,r){ H.svgEl(g,'circle',{cx:x,cy:y,r:r||15,fill:col,opacity:0.22,stroke:col,'stroke-width':1.5}); H.svgEl(g,'text',{x:x,y:y+4,fill:col,'font-size':10,'font-weight':700,'text-anchor':'middle'},label); }
          function draw(){
            H.clear(g);
            var N = 10, b = Math.round(sF.value/100*N), w = tA.value==='w';
            var list = [];
            var acidLeft = Math.max(0,N-b), neut = Math.min(b,N), ex = Math.max(0,b-N);
            if (!w){ for (var i=0;i<acidLeft;i++) list.push(['H₃O⁺',H.colors.c4]); for (i=0;i<N;i++) list.push(['Cl⁻',H.colors.muted]); }
            else { var ionised = acidLeft>0 && b===0 ? 1 : 0; for (i=0;i<acidLeft-ionised;i++) list.push(['HA',H.colors.c1]); for (i=0;i<ionised;i++){ list.push(['H₃O⁺',H.colors.c4]); list.push(['A⁻',H.colors.c3]); } for (i=0;i<neut;i++) list.push(['A⁻',H.colors.c3]); }
            for (i=0;i<b;i++) list.push(['Na⁺',H.colors.c5]);
            for (i=0;i<ex;i++) list.push(['OH⁻',H.colors.c2]);
            for (i=0;i<neut;i++) list.push(['H₂O',H.colors.fg2]);
            /* beaker */
            H.svgEl(g,'path',{d:'M40,30 L40,320 L420,320 L420,30',fill:'none',stroke:H.colors.fg2,'stroke-width':2});
            H.svgEl(g,'rect',{x:42,y:60,width:376,height:258,fill:'#14233a',opacity:0.6});
            list.forEach(function(it,k){ var sd = seed[k%seed.length]; var col = k%9, row = Math.floor(k/9); var x = 66+col*40+ (sd[0]-0.5)*10, y = 86+row*38+(sd[1]-0.5)*10; ion(x,y,it[0],it[1], it[0]==='H₂O'?12:15); });
            var p = w ? pH([{t:'a',s:false,K:1.74e-5,c:0.1*25/(25+25*sF.value/100)},{t:'b',s:true,c:0.1*25*sF.value/100/(25+25*sF.value/100)}]) : pH([{t:'a',s:true,c:0.1*25/(25+25*sF.value/100)},{t:'b',s:true,c:0.1*25*sF.value/100/(25+25*sF.value/100)}]);
            /* equation panel */
            var x0 = 450;
            H.svgEl(g,'text',{x:x0,y:50,fill:H.colors.fg,'font-size':14,'font-weight':700}, w?'Weak acid model':'Strong acid model');
            var eqs = w ? ['CH₃COOH ⇌ CH₃COO⁻ + H⁺ (tiny extent)','OH⁻ + CH₃COOH → CH₃COO⁻ + H₂O','at eq: CH₃COO⁻ + H₂O ⇌','     CH₃COOH + OH⁻ → pH > 7'] : ['HCl → H⁺ + Cl⁻ (complete)','H⁺ + OH⁻ → H₂O (net ionic)','at eq: only Na⁺, Cl⁻, H₂O','     → pH = 7'];
            eqs.forEach(function(e,i){ H.svgEl(g,'text',{x:x0,y:80+i*22,fill:i===1?H.colors.c2:H.colors.fg2,'font-size':12},e); });
            H.svgEl(g,'rect',{x:x0,y:190,width:250,height:22,rx:4,fill:'#1b2433'});
            var gp = H.clamp(p/14,0,1); H.svgEl(g,'rect',{x:x0,y:190,width:250*gp,height:22,rx:4,fill:p<6.5?H.colors.c4:(p>7.5?H.colors.c1:H.colors.c3)});
            H.svgEl(g,'text',{x:x0+125,y:206,fill:'#fff','font-size':13,'font-weight':700,'text-anchor':'middle'},'pH '+p.toFixed(2));
            H.svgEl(g,'text',{x:x0,y:240,fill:H.colors.muted,'font-size':11},'Media: particle diagrams, 3D/ball models,');
            H.svgEl(g,'text',{x:x0,y:256,fill:H.colors.muted,'font-size':11},'simulations, data-logger curves, equations.');
            H.svgEl(g,'text',{x:x0,y:290,fill:H.colors.c5,'font-size':12},'Each symbol ≈ 0.25 mmol (25.00 mL, 0.10 M)');
            ro.innerHTML = 'NaOH added = <b>'+sF.value+'%</b> of equivalence ('+(25*sF.value/100).toFixed(2)+' mL of 0.10 M) &nbsp;→ pH = <b>'+p.toFixed(2)+'</b>' + (sF.value===100 ? (w?' — basic: acetate hydrolyses':' — neutral salt') : '');
          }
          draw();
        }},
        formula:'<div class="eq"><span class="e">Strong: <span class="v4">H₃O<sup>+</sup></span>(aq) + <span class="v2">OH<sup>−</sup></span>(aq) → 2H₂O(l)</span></div><div class="eq"><span class="e">Weak: <span class="v1">CH₃COOH</span>(aq) + <span class="v2">OH<sup>−</sup></span>(aq) → <span class="v3">CH₃COO<sup>−</sup></span>(aq) + H₂O(l)</span></div><ul class="vars"><li>Enthalpy of neutralisation of a weak acid is slightly less exothermic (energy used to ionise HA)</li><li>Same mole ratio, same equivalence volume; different equivalence pH</li></ul>',
        trap:'<b>Trap:</b> writing the weak-acid net ionic equation with H⁺ — weak acids are written as the molecule (CH₃COOH), since most of it is un-ionised. Spectator ions (Na⁺, Cl⁻) are omitted from net ionic equations.',
        check:{
          q:'20.0 mL samples of 0.10 mol L⁻¹ HCl and 0.10 mol L⁻¹ CH₃COOH are each neutralised with 0.10 mol L⁻¹ NaOH. Compare the volume of NaOH required and the pH at equivalence, explaining with net ionic equations and calculations (K<sub>a</sub>(CH₃COOH) = 1.74×10⁻⁵). <b>(4 marks)</b>',
          marks:4,
          steps:['Both acids are monoprotic with n = 0.10 × 0.0200 = 2.0×10⁻³ mol, so both need 20.0 mL NaOH (strength does not change stoichiometry).','HCl: H₃O⁺ + OH⁻ → 2H₂O; NaCl solution is neutral, pH = 7.00.','CH₃COOH: CH₃COOH + OH⁻ → CH₃COO⁻ + H₂O; [CH₃COO⁻] = 2.0×10⁻³ / 0.0400 = 0.050 mol L⁻¹.','K<sub>b</sub> = 1.0×10⁻¹⁴ / 1.74×10⁻⁵ = 5.75×10⁻¹⁰; [OH⁻] = √(5.75×10⁻¹⁰ × 0.050) = 5.4×10⁻⁶ → pOH 5.27, <b>pH ≈ 8.73</b>.'],
          criteria:[['States equal volumes with reasoning about moles',1],['Correct net ionic equations for both',1],['Explains basic equivalence due to conjugate base hydrolysis',1],['Calculates pH at equivalence (≈ 8.7)',1]]
        }
      }
      ]
    },
    {
      id:'c6b-t2', title:'Ka, pKa & Acid Strength',
      iq:'Inquiry question: How are solutions of acids and bases analysed?',
      points:[
      {
        id:'c6b-t2-1', title:'Dissociation constant Ka and pKa',
        syllabus:'calculate and apply the dissociation constant (Ka) and pKa (pKa = −log10(Ka)) to determine the difference between strong and weak acids',
        intuition:'<p><i>K</i><sub>a</sub> is the equilibrium constant for an acid donating its proton to water — it measures strength, independent of concentration. Large <i>K</i><sub>a</sub> (small p<i>K</i><sub>a</sub>) means the equilibrium lies far right; a weak acid at the same concentration gives far fewer H₃O⁺ ions and a higher pH.</p>',
        visual:{ init:function(root,H){
          var s = H.svg(root, 720, 360); var g = H.svgEl(s,'g'); var c = H.controls(root);
          var sK = H.slider(c,{label:'p<i>K</i><sub>a</sub>', min:-1, max:10, step:0.05, value:4.76, color:H.colors.c6, onInput:draw});
          var sC = H.slider(c,{label:'<span class="v1">c</span> acid', min:0.001, max:1, step:0.001, value:0.10, unit:'mol L⁻¹', color:H.colors.c1, onInput:draw});
          var ro = H.readout(root);
          var acids = [['HCl','−7 (strong)',-1],['H₃PO₄',2.15],['HF',3.17],['CH₃COOH',4.76],['H₂CO₃',6.35],['HCN',9.21],['NH₄⁺',9.25]];
          function draw(){
            H.clear(g);
            var pK = sK.value, Ka = Math.pow(10,-pK), c0 = sC.value;
            var h = solveH([{t:'a',s:false,K:Ka,c:c0}]), A = c0*Ka/(Ka+h), HA = c0-A, ion = A/c0;
            var pw = -Math.log10(h), ps = pH([{t:'a',s:true,c:c0}]);
            /* bars */
            var bx = 60, by = 250, bh = 190;
            H.svgEl(g,'text',{x:bx,y:26,fill:H.colors.fg,'font-size':14,'font-weight':700},'Species at equilibrium (% of initial acid)');
            [['HA',HA/c0,H.colors.c1],['H₃O⁺',h/c0,H.colors.c4],['A⁻',A/c0,H.colors.c3]].forEach(function(b,i){ var x = bx+i*90, hh = bh*H.clamp(b[1],0,1); H.svgEl(g,'rect',{x:x,y:by-hh,width:60,height:hh,fill:b[2],opacity:0.85}); H.svgEl(g,'text',{x:x+30,y:by+18,fill:b[2],'font-size':13,'text-anchor':'middle','font-weight':700},b[0]); H.svgEl(g,'text',{x:x+30,y:by-hh-6,fill:H.colors.fg2,'font-size':11,'text-anchor':'middle'},H.fmt(100*H.clamp(b[1],0,1),3)+'%'); });
            H.svgEl(g,'line',{x1:bx-10,y1:by,x2:bx+260,y2:by,stroke:H.colors.line2});
            /* pH compare */
            var x0 = 370; H.svgEl(g,'text',{x:x0,y:26,fill:H.colors.fg,'font-size':14,'font-weight':700},'pH at same concentration');
            [['this acid',pw,H.colors.c6],['strong acid',ps,H.colors.c4]].forEach(function(r,i){ var y=48+i*34; H.svgEl(g,'rect',{x:x0,y:y,width:300,height:22,rx:4,fill:'#1b2433'}); H.svgEl(g,'rect',{x:x0,y:y,width:300*H.clamp(r[1]/14,0,1),height:22,rx:4,fill:r[2],opacity:0.85}); H.svgEl(g,'text',{x:x0+6,y:y+16,fill:'#fff','font-size':12,'font-weight':700},r[0]+': pH '+r[1].toFixed(2)); });
            /* pKa scale */
            var sx0 = x0, sx1 = 690, sy = 200;
            var X = function(v){ return sx0 + (v+1)/11*(sx1-sx0); };
            H.svgEl(g,'text',{x:x0,y:150,fill:H.colors.fg,'font-size':13,'font-weight':700},'pKa scale (stronger ←  → weaker)');
            H.svgEl(g,'line',{x1:sx0,y1:sy,x2:sx1,y2:sy,stroke:H.colors.fg2,'stroke-width':2});
            for (var t=-1;t<=10;t++){ H.svgEl(g,'line',{x1:X(t),y1:sy-4,x2:X(t),y2:sy+4,stroke:H.colors.muted}); H.svgEl(g,'text',{x:X(t),y:sy+18,fill:H.colors.muted,'font-size':10,'text-anchor':'middle'},String(t)); }
            acids.forEach(function(a,i){ var v = a.length===3?a[2]:a[1]; var up = i%2===0; H.svgEl(g,'text',{x:X(v),y:up?sy-12:sy+36,fill:H.colors.fg2,'font-size':10,'text-anchor':'middle'},a[0]+(a.length===3?' (pKa ≈ −7)':'')); });
            H.svgEl(g,'path',{d:'M'+X(pK)+','+(sy-6)+' l-7,-14 l14,0 z',fill:H.colors.c6});
            H.svgEl(g,'text',{x:x0,y:270,fill:H.colors.fg2,'font-size':12},'Ka = '+H.fmt(Ka,3)+'   % ionisation = '+H.fmt(100*ion,3)+'%');
            H.svgEl(g,'text',{x:x0,y:292,fill:ion>0.9?H.colors.c4:H.colors.c3,'font-size':12,'font-weight':700}, ion>0.9?'Essentially complete ionisation → behaves as strong':'Partial ionisation → weak acid');
            H.svgEl(g,'text',{x:x0,y:316,fill:H.colors.muted,'font-size':11},'Try diluting a weak acid: % ionisation rises, Ka unchanged.');
            ro.innerHTML = '<span class="v6">K<sub>a</sub></span> = [H₃O⁺][A⁻]/[HA] = '+H.fmt(h,3)+' × '+H.fmt(A,3)+' / '+H.fmt(HA,3)+' = <b>'+H.fmt(Ka,3)+'</b> &nbsp;|&nbsp; pH = <b>'+pw.toFixed(2)+'</b> (strong acid: '+ps.toFixed(2)+')';
          }
          draw();
        }},
        formula:'<div class="eq"><span class="e">HA(aq) + H₂O(l) ⇌ <span class="v3">A<sup>−</sup></span>(aq) + <span class="v4">H₃O<sup>+</sup></span>(aq)</span></div><div class="eq"><span class="e"><span class="v6"><i>K</i><sub>a</sub></span> = <span class="frac"><span>[<span class="v4">H₃O<sup>+</sup></span>][<span class="v3">A<sup>−</sup></span>]</span><span>[<span class="v1">HA</span>]</span></span> &nbsp;&nbsp; p<i>K</i><sub>a</sub> = −log<sub>10</sub>[<span class="v6"><i>K</i><sub>a</sub></span>]</span></div><ul class="vars"><li>Weak acid approximation: [H₃O⁺] = [A⁻] and [HA] ≈ c (valid if ionisation &lt; 5%)</li><li>Strong acid: Ka very large (≫ 1), pKa negative</li><li><i>K</i><sub>a</sub> × <i>K</i><sub>b</sub> = <i>K</i><sub>w</sub> = 1.0×10⁻¹⁴ (25 °C) for a conjugate pair</li></ul>',
        trap:'<b>Trap:</b> confusing strength with concentration — a dilute strong acid can have a higher pH than a concentrated weak acid. Ka depends only on temperature; water (liquid) is never in the Ka expression.',
        check:{
          q:'A 0.050 mol L⁻¹ solution of a monoprotic acid HX has a pH of 3.02. Calculate K<sub>a</sub>, pK<sub>a</sub> and the percentage ionisation, and classify HX as strong or weak. <b>(4 marks)</b>',
          marks:4,
          steps:['[H₃O⁺] = 10<sup>−3.02</sup> = 9.55×10⁻⁴ mol L⁻¹ = [X⁻]','[HX] at equilibrium = 0.050 − 9.55×10⁻⁴ = 0.04905 mol L⁻¹','K<sub>a</sub> = (9.55×10⁻⁴)² / 0.04905 = <b>1.9×10⁻⁵</b>; pK<sub>a</sub> = −log(1.86×10⁻⁵) = <b>4.73</b>','% ionisation = 9.55×10⁻⁴ / 0.050 × 100 = <b>1.9%</b> → only partially ionised, so HX is a <b>weak</b> acid.'],
          criteria:[['Calculates [H₃O⁺] from pH',1],['Correct Ka expression and value',1],['Correct pKa',1],['Percentage ionisation and correct classification with reason',1]]
        }
      }
      ]
    },
    {
      id:'c6b-t3', title:'Applied Analysis & Buffers',
      iq:'Inquiry question: How are solutions of acids and bases analysed?',
      points:[
      {
        id:'c6b-t3-1', title:'Acid/base analysis in industry, culture & probes',
        syllabus:'explore acid/base analysis techniques that are applied in industries, by Aboriginal and Torres Strait Islander Peoples, and using digital probes and instruments',
        intuition:'<p>Analysis ranges from taste and observation to automated sensors. A digital pH probe logs hundreds of readings during a titration; the equivalence point is where the slope dpH/dV is greatest — no indicator colour (or coloured sample) to fool your eye.</p>',
        visual:{ init:function(root,H){
          H_ = H;
          var cv = H.canvas(root, 720, 360); var c = H.controls(root);
          var tS = H.toggle(c,{label:'Sample', options:[{value:'wasb',label:'Wine acid (weak) + NaOH'},{value:'sasb',label:'Strong acid + NaOH'}], value:'wasb', onChange:draw});
          var tV = H.toggle(c,{label:'View', options:[{value:'ph',label:'pH data'},{value:'d',label:'dpH/dV (1st derivative)'}], value:'ph', onChange:draw});
          var sN = H.slider(c,{label:'Probe noise', min:0, max:0.15, step:0.01, value:0.03, unit:'pH', color:H.colors.c5, onInput:draw});
          var ro = H.readout(root);
          var noise = []; for (var i=0;i<400;i++) noise.push(Math.random()*2-1);
          function draw(){
            var key = tS.value, sys = SYS[key], Ca = key==='wasb'?0.08:0.1, pts = [];
            for (var k=0;k<=160;k++){ var V = k*0.25; pts.push([V, pH(mixSp(sys,25,Ca,0.1,3.5,V)) + sN.value*noise[k]]); }
            cv.clear();
            var best = 0, bv = 0, ds = [];
            for (k=1;k<pts.length;k++){ var d = (pts[k][1]-pts[k-1][1])/0.25, vm = (pts[k][0]+pts[k-1][0])/2; ds.push([vm,d]); if (d>best){best=d;bv=vm;} }
            var ctx = cv.ctx, ax;
            if (tV.value==='ph'){
              ax = H.axes(cv,{x0:0,x1:40,y0:0,y1:14,xticks:8,yticks:7,xlabel:'Volume NaOH (mL) — logged every 0.25 mL',ylabel:'pH (probe)'});
              ctx.fillStyle = H.colors.c1; pts.forEach(function(p){ ctx.beginPath(); ctx.arc(ax.X(p[0]),ax.Y(p[1]),2.3,0,7); ctx.fill(); });
            } else {
              var mx = Math.max(4, best*1.1);
              ax = H.axes(cv,{x0:0,x1:40,y0:0,y1:mx,xticks:8,yticks:5,xlabel:'Volume NaOH (mL)',ylabel:'ΔpH / ΔV (mL⁻¹)'});
              ctx.strokeStyle = H.colors.c3; ctx.lineWidth=2; ctx.beginPath(); ds.forEach(function(p,i){ var y = H.clamp(p[1],0,mx); if(i) ctx.lineTo(ax.X(p[0]),ax.Y(y)); else ctx.moveTo(ax.X(p[0]),ax.Y(y)); }); ctx.stroke();
            }
            ctx.save(); ctx.setLineDash([5,4]); ctx.strokeStyle = H.colors.c5; ctx.beginPath(); ctx.moveTo(ax.X(bv),ax.Y(0)); ctx.lineTo(ax.X(bv),ax.pad.t); ctx.stroke(); ctx.restore();
            ctx.fillStyle = H.colors.c5; ctx.font='bold 12px system-ui'; ctx.fillText('max slope at '+bv.toFixed(2)+' mL', ax.X(bv)+6, ax.pad.t+14);
            var Veq = Ca*25/0.1;
            ro.innerHTML = 'Equivalence from data = <b>'+bv.toFixed(2)+' mL</b> (true value '+Veq.toFixed(2)+' mL). Noise makes single-point slopes jumpy → smooth the data or fit a curve; a red wine would mask an indicator but not a probe.';
          }
          draw();
        }},
        formula:'<table class="tbl"><tr><th>Context</th><th>Technique / example</th></tr><tr><td><b class="v1">Digital probes</b></td><td>pH meter/probe (glass electrode, calibrated with buffers at pH 4, 7, 10), conductivity probe, data logger; end point = max <span class="v3">ΔpH/ΔV</span></td></tr><tr><td><b class="v2">Industry</b></td><td>Wine: titratable acidity (as tartaric acid) &amp; pH; dairy: lactic acid in milk; water treatment &amp; pools: pH control; agriculture: soil pH testing, liming; pharmaceuticals: QC by titration (often automated autotitrators)</td></tr><tr><td><b class="v4">Aboriginal &amp; Torres Strait Islander Peoples</b></td><td>Alkaline wood ash mixed with pituri (Duboisia) leaves to release the active alkaloid; sour (acidic) green-ant abdomens used as remedies; sensory testing (taste, smell) of water and foods; ash in food processing — knowledge built by observation over millennia</td></tr></table>',
        trap:'<b>Trap:</b> saying a pH probe "measures concentration of acid". It measures [H₃O⁺] activity (pH) — a weak acid at the same concentration reads higher pH. Probes must be calibrated and rinsed between samples.',
        check:{
          q:'A winemaker titrates a red wine with NaOH to find its acid content. Explain why a pH probe and data logger are preferred over an indicator, and describe how the equivalence point is determined from the logged data. <b>(4 marks)</b>',
          marks:4,
          steps:['Red wine is deeply coloured, so an indicator colour change is masked/hard to see — a probe is unaffected by sample colour.','Wine acids (tartaric, malic) are weak acids, so the equivalence point is basic and the vertical region is short; the probe records the whole curve objectively.','pH is logged against volume of NaOH added (small increments near the end point).','The equivalence point is the volume of steepest slope — the maximum of ΔpH/ΔV (first-derivative plot) or the midpoint of the vertical section.'],
          criteria:[['Identifies colour masking of indicator',1],['Explains weak acid / objectivity or precision advantage of probe',1],['Describes logging pH vs volume',1],['Identifies equivalence as max gradient / derivative peak',1]]
        }
      },
      {
        id:'c6b-t3-2', title:'Analysing a household substance (incl. back titration)',
        syllabus:'conduct a chemical analysis of a common household substance for its acidity or basicity, e.g. soft drink, wine, juice, medicine',
        intuition:'<p>Vinegar or juice can be titrated directly (after dilution so the titre is sensible). An insoluble antacid tablet cannot be titrated directly, so you dissolve it in a <i>known excess</i> of acid and titrate the leftover — the difference is what the tablet neutralised (a back titration).</p>',
        visual:{ init:function(root,H){
          var s = H.svg(root, 720, 360); var g = H.svgEl(s,'g'); var c = H.controls(root);
          var tM = H.toggle(c,{label:'Analysis', options:[{value:'back',label:'Antacid (back titration)'},{value:'vin',label:'Vinegar (direct, diluted 1:10)'}], value:'back', onChange:function(){ build(); draw(); }});
          var box = H.el('div',{'class':'controls'}, root); var ro = H.readout(root);
          var s1, s2, s3;
          function build(){
            H.clear(box);
            if (tM.value==='back'){
              s1 = H.slider(box,{label:'<span class="v1">V</span> HCl added (0.400 M)', min:20, max:50, step:0.5, value:25, unit:'mL', color:H.colors.c1, onInput:draw});
              s2 = H.slider(box,{label:'<span class="v2">V</span> NaOH titre (0.150 M)', min:0, max:40, step:0.05, value:14.2, unit:'mL', color:H.colors.c2, onInput:draw});
              s3 = H.slider(box,{label:'Tablet mass', min:0.3, max:1.0, step:0.01, value:0.5, unit:'g', color:H.colors.c5, onInput:draw});
            } else {
              s1 = H.slider(box,{label:'<span class="v2">V</span> NaOH titre (0.1000 M)', min:10, max:35, step:0.05, value:14.6, unit:'mL', color:H.colors.c2, onInput:draw});
              s2 = null; s3 = null;
            }
          }
          function bar(x,y,w,label,val,col,txt){ H.svgEl(g,'rect',{x:x,y:y,width:Math.max(0,w),height:34,rx:4,fill:col,opacity:0.8}); H.svgEl(g,'text',{x:x+6,y:y+21,fill:'#fff','font-size':12,'font-weight':700},label); H.svgEl(g,'text',{x:x+Math.max(w,0)+8,y:y+21,fill:H.colors.fg2,'font-size':12},txt); }
          function draw(){
            H.clear(g);
            if (tM.value==='back'){
              var nT = 0.4*s1.value/1000, nE = 0.15*s2.value/1000, nR = nT-nE, nC = nR/2, m = nC*100.09, sc = 420/0.02;
              H.svgEl(g,'text',{x:30,y:30,fill:H.colors.fg,'font-size':14,'font-weight':700},'Moles of HCl (bar length ∝ mol)');
              bar(30,50,nT*sc,'total HCl',nT,H.colors.c1,H.fmt(nT,4)+' mol');
              bar(30,100,Math.max(0,nE)*sc,'excess (by NaOH)',nE,H.colors.c2,H.fmt(nE,4)+' mol');
              bar(30+Math.max(0,nE)*sc,100,Math.max(0,nR)*sc,'reacted',nR,H.colors.c3,'');
              H.svgEl(g,'text',{x:30,y:170,fill:H.colors.fg2,'font-size':13},'CaCO₃(s) + 2HCl(aq) → CaCl₂(aq) + H₂O(l) + CO₂(g)');
              H.svgEl(g,'text',{x:30,y:194,fill:H.colors.fg2,'font-size':13},'HCl(aq) + NaOH(aq) → NaCl(aq) + H₂O(l)  (excess)');
              var bad = nR<=0 || m>s3.value;
              H.svgEl(g,'text',{x:30,y:236,fill:bad?H.colors.bad:H.colors.c3,'font-size':15,'font-weight':700}, bad ? 'Impossible data: reacted HCl ≤ 0 or CaCO₃ > tablet mass' : 'n(CaCO₃) = ½ × '+H.fmt(nR,4)+' = '+H.fmt(nC,4)+' mol → m = '+H.fmt(m,4)+' g');
              if (!bad) H.svgEl(g,'text',{x:30,y:262,fill:H.colors.c5,'font-size':15,'font-weight':700},'CaCO₃ = '+(100*m/s3.value).toFixed(1)+'% of tablet');
              H.svgEl(g,'text',{x:30,y:310,fill:H.colors.muted,'font-size':12},'Excess acid must be in excess: if the NaOH titre is ~0 you cannot know how much the tablet consumed.');
              ro.innerHTML = 'n(reacted) = n(total) − n(excess) = '+H.fmt(nT,4)+' − '+H.fmt(nE,4)+' = <b>'+H.fmt(nR,4)+' mol</b>';
            } else {
              var nN = 0.1*s1.value/1000, cd = nN/0.025, co = cd*10, pct = co*60.05/10;
              H.svgEl(g,'text',{x:30,y:30,fill:H.colors.fg,'font-size':14,'font-weight':700},'Vinegar: 10.00 mL diluted to 100.0 mL; 25.00 mL aliquots titrated');
              bar(30,56,nN*sc2(),'n(NaOH) = n(CH₃COOH)',nN,H.colors.c2,H.fmt(nN,4)+' mol');
              H.svgEl(g,'text',{x:30,y:130,fill:H.colors.fg2,'font-size':13},'CH₃COOH(aq) + NaOH(aq) → CH₃COONa(aq) + H₂O(l)');
              H.svgEl(g,'text',{x:30,y:162,fill:H.colors.c1,'font-size':14},'c(diluted) = '+H.fmt(nN,4)+' / 0.02500 = '+H.fmt(cd,4)+' mol L⁻¹');
              H.svgEl(g,'text',{x:30,y:188,fill:H.colors.c1,'font-size':14},'c(original) = ×10 = '+H.fmt(co,4)+' mol L⁻¹');
              H.svgEl(g,'text',{x:30,y:214,fill:H.colors.c3,'font-size':15,'font-weight':700},'= '+(co*60.05).toFixed(1)+' g L⁻¹ ≈ '+pct.toFixed(2)+'% w/v ethanoic acid (label: ~4%)');
              H.svgEl(g,'text',{x:30,y:262,fill:H.colors.muted,'font-size':12},'Weak acid + strong base → use phenolphthalein. Dilution gives a titre in the 15–25 mL range.');
              ro.innerHTML = 'Titre '+s1.value.toFixed(2)+' mL → original vinegar <b>'+H.fmt(co,3)+' mol L⁻¹</b>';
            }
          }
          function sc2(){ return 420/0.003; }
          build(); draw();
        }},
        formula:'<div class="eq"><span class="e"><i>n</i><sub>reacted</sub> = <span class="v1"><i>n</i><sub>acid, total</sub></span> − <span class="v2"><i>n</i><sub>acid, excess</sub></span></span></div><div class="eq"><span class="e"><i>n</i> = <i>c</i><i>V</i> &nbsp;&nbsp; <i>n</i> = <span class="frac"><span><i>m</i></span><span><i>MM</i></span></span></span></div><ul class="vars"><li><b class="v1">total acid</b> = c × V of HCl added to the tablet</li><li><b class="v2">excess</b> = moles of NaOH titre (1:1)</li><li>Soft drink: degas first (CO₂ forms H₂CO₃); wine/juice: weak acids → phenolphthalein or pH probe</li><li>Dilution factor: c<sub>1</sub>V<sub>1</sub> = c<sub>2</sub>V<sub>2</sub></li></ul>',
        trap:'<b>Trap:</b> forgetting the dilution factor (or aliquot scaling) at the end, and using the 1:1 ratio for CaCO₃ — carbonate needs 2 mol HCl. Soft drinks must be degassed or dissolved CO₂ adds to the titre.',
        check:{
          q:'A 0.500 g antacid tablet containing CaCO₃ was added to 25.00 mL of 0.400 mol L⁻¹ HCl. After reaction, the excess HCl required 14.20 mL of 0.150 mol L⁻¹ NaOH for neutralisation. Calculate the percentage by mass of CaCO₃ (MM = 100.09 g mol⁻¹) in the tablet. <b>(5 marks)</b>',
          marks:5,
          steps:['n(HCl) total = 0.400 × 0.02500 = 1.000×10⁻² mol','n(HCl) excess = n(NaOH) = 0.150 × 0.01420 = 2.130×10⁻³ mol','n(HCl) reacted = 1.000×10⁻² − 2.130×10⁻³ = 7.870×10⁻³ mol','CaCO₃ + 2HCl → CaCl₂ + H₂O + CO₂: n(CaCO₃) = 7.870×10⁻³ / 2 = 3.935×10⁻³ mol; m = 3.935×10⁻³ × 100.09 = 0.394 g','% CaCO₃ = 0.394 / 0.500 × 100 = <b>78.8%</b>'],
          criteria:[['Total moles HCl',1],['Moles excess HCl from NaOH',1],['Moles HCl reacted by subtraction',1],['Uses 1:2 ratio and finds mass of CaCO₃',1],['Correct percentage with appropriate sig figs',1]]
        }
      },
      {
        id:'c6b-t3-3', title:'Preparing a buffer & demonstrating its properties',
        syllabus:'conduct a practical investigation to prepare a buffer and demonstrate its properties',
        intuition:'<p>A buffer holds both a weak acid and its conjugate base in similar amounts. Added H₃O⁺ is mopped up by A⁻, added OH⁻ is mopped up by HA — so only the <i>ratio</i> [A⁻]/[HA] shifts a little, and pH barely moves until one component runs out.</p>',
        visual:{ init:function(root,H){
          var cv = H.canvas(root, 720, 360); var c = H.controls(root);
          var sHA = H.slider(c,{label:'<span class="v1">n(CH₃COOH)</span> in 100 mL', min:0.001, max:0.02, step:0.0005, value:0.01, unit:'mol', fmt:function(v){return v.toFixed(4);}, color:H.colors.c1, onInput:draw});
          var sA = H.slider(c,{label:'<span class="v3">n(CH₃COO⁻)</span> (as NaCH₃COO)', min:0.001, max:0.02, step:0.0005, value:0.01, unit:'mol', fmt:function(v){return v.toFixed(4);}, color:H.colors.c3, onInput:draw});
          var sAdd = H.slider(c,{label:'Added: ← HCl | NaOH →', min:-0.015, max:0.015, step:0.0005, value:0.002, unit:'mol', fmt:function(v){return (v<0?'HCl ':'NaOH ')+Math.abs(v).toFixed(4);}, color:H.colors.c2, onInput:draw});
          var ro = H.readout(root); var Ka = 1.74e-5;
          function bpH(x){ var V=0.1; return pH([{t:'a',s:false,K:Ka,c:(sHA.value+sA.value)/V},{t:'b',s:true,c:(sA.value+Math.max(0,x))/V},{t:'a',s:true,c:Math.max(0,-x)/V}]); }
          function wpH(x){ var V=0.1; return pH([{t:'b',s:true,c:Math.max(0,x)/V},{t:'a',s:true,c:Math.max(0,-x)/V}]); }
          function draw(){
            cv.clear(); var ctx = cv.ctx;
            var ax = H.axes(cv,{x0:-0.015,x1:0.015,y0:0,y1:14,xticks:6,yticks:7,xlabel:'mol added to 100 mL   (← HCl   |   NaOH →)',ylabel:'pH',xfmt:function(v){return Math.abs(v)<1e-9?'0':Math.abs(v).toFixed(3);}});
            ctx.save(); ctx.fillStyle='rgba(80,200,120,0.08)'; var lo = -sA.value, hi = sHA.value; ctx.fillRect(ax.X(Math.max(-0.015,lo)), ax.pad.t, ax.X(Math.min(0.015,hi))-ax.X(Math.max(-0.015,lo)), ax.Y(0)-ax.pad.t); ctx.fillStyle=H.colors.c3; ctx.font='11px system-ui'; ctx.fillText('buffer capacity region', ax.X(Math.max(-0.015,lo))+4, ax.pad.t+12); ctx.restore();
            ax.plot(wpH, H.colors.muted, 2, null, null, 400);
            ax.plot(bpH, H.colors.c6, 2.8, null, null, 400);
            var x = sAdd.value, pb = bpH(x), pw = wpH(x), p0 = bpH(0);
            ctx.fillStyle = H.colors.c6; ctx.beginPath(); ctx.arc(ax.X(x),ax.Y(pb),6,0,7); ctx.fill();
            ctx.fillStyle = H.colors.muted; ctx.beginPath(); ctx.arc(ax.X(x),ax.Y(pw),5,0,7); ctx.fill();
            ctx.font='12px system-ui'; ctx.fillStyle=H.colors.c6; ctx.fillText('buffer', ax.X(0.011), ax.Y(bpH(0.011))-8); ctx.fillStyle=H.colors.fg2; ctx.fillText('100 mL pure water', ax.X(0.004)+6, ax.Y(wpH(0.004))+16);
            var nHA = sHA.value - x, nA = sA.value + x;
            ro.innerHTML = 'Initial buffer pH = <b>'+p0.toFixed(2)+'</b> (p<i>K</i><sub>a</sub> 4.76 + log<sub>10</sub>('+H.fmt(sA.value/sHA.value,3)+')) &nbsp;→ after addition: buffer <b>'+pb.toFixed(2)+'</b> (Δ '+(pb-p0>=0?'+':'')+(pb-p0).toFixed(2)+'), water <b>'+pw.toFixed(2)+'</b> (Δ '+(pw-7>=0?'+':'')+(pw-7).toFixed(2)+')<br>'+(nHA>0&&nA>0 ? 'Now n(HA) = '+H.fmt(nHA,3)+', n(A⁻) = '+H.fmt(nA,3)+' mol' : '<b style="color:'+H.colors.bad+'">Buffer capacity exceeded — one component used up</b>');
          }
          draw();
        }},
        formula:'<div class="eq"><span class="e"><span class="v6"><i>K</i><sub>a</sub></span> = <span class="frac"><span>[H₃O<sup>+</sup>][<span class="v3">A<sup>−</sup></span>]</span><span>[<span class="v1">HA</span>]</span></span> &nbsp;⇒&nbsp; [H₃O<sup>+</sup>] = <span class="v6"><i>K</i><sub>a</sub></span> × <span class="frac"><span>[<span class="v1">HA</span>]</span><span>[<span class="v3">A<sup>−</sup></span>]</span></span> &nbsp;⇒&nbsp; pH = p<i>K</i><sub>a</sub> + log<sub>10</sub><span class="frac"><span>[<span class="v3">A<sup>−</sup></span>]</span><span>[<span class="v1">HA</span>]</span></span></span></div><div class="eq"><span class="e">add H<sup>+</sup>: <span class="v3">CH₃COO<sup>−</sup></span> + H₃O<sup>+</sup> → <span class="v1">CH₃COOH</span> + H₂O &nbsp;&nbsp; add OH<sup>−</sup>: <span class="v1">CH₃COOH</span> + OH<sup>−</sup> → <span class="v3">CH₃COO<sup>−</sup></span> + H₂O</span></div><ul class="vars"><li>Prepare: mix weak acid + its salt (e.g. CH₃COOH + CH₃COONa), or half-neutralise a weak acid with NaOH</li><li>Demonstrate: add drops of HCl/NaOH to buffer vs water, measure pH change with a probe</li><li>Best buffering when [HA] ≈ [A⁻] (pH ≈ pKa); capacity ↑ with concentration</li></ul>',
        trap:'<b>Trap:</b> saying a buffer "keeps pH constant" — it <i>resists</i> change; pH still shifts slightly. A strong acid + its salt (HCl/NaCl) is not a buffer. Explain with Le Chatelier and an equation for BOTH added acid and added base.',
        check:{
          q:'A buffer is prepared by adding 0.050 mol NaOH to 0.100 mol CH₃COOH and making up to 500.0 mL (K<sub>a</sub> = 1.74×10⁻⁵). (a) Calculate the pH of the buffer. (b) Calculate the pH after 0.010 mol HCl is added, and explain the small change. <b>(4 marks)</b>',
          marks:4,
          steps:['CH₃COOH + OH⁻ → CH₃COO⁻ + H₂O: leaves 0.050 mol CH₃COOH and 0.050 mol CH₃COO⁻ (same volume, so ratio = 1).','[H₃O⁺] = K<sub>a</sub> × [HA]/[A⁻] = 1.74×10⁻⁵ × 1 → <b>pH = 4.76</b>','Added H₃O⁺ reacts: CH₃COO⁻ + H₃O⁺ → CH₃COOH + H₂O → 0.060 mol HA, 0.040 mol A⁻.','[H₃O⁺] = 1.74×10⁻⁵ × 0.060/0.040 = 2.61×10⁻⁵ → <b>pH = 4.58</b>; the conjugate base consumes most added H₃O⁺, so only the ratio changes slightly (cf. pH ≈ 1.7 if added to water).'],
          criteria:[['Determines moles HA and A⁻ after partial neutralisation',1],['Correct initial pH',1],['Correctly adjusts moles after HCl addition with equation',1],['Correct final pH with explanation of buffer action',1]]
        }
      },
      {
        id:'c6b-t3-4', title:'Buffers in natural systems',
        syllabus:'describe the importance of buffers in natural systems',
        intuition:'<p>Blood must stay between pH 7.35 and 7.45 or enzymes and haemoglobin stop working. The carbonic acid/hydrogencarbonate pair soaks up acid from exercise, and the lungs breathe out the CO₂ produced — so the buffer is continuously regenerated. Oceans and soils are buffered by the same carbonate chemistry.</p>',
        visual:{ init:function(root,H){
          var s = H.svg(root, 720, 360); var g = H.svgEl(s,'g'); var c = H.controls(root);
          var sA = H.slider(c,{label:'Acid load (e.g. lactic acid)', min:0, max:10, step:0.1, value:3, unit:'mmol L⁻¹', color:H.colors.c4, onInput:draw});
          var tL = H.toggle(c,{label:'Lungs', options:[{value:'open',label:'Breathing out CO₂ (open)'},{value:'closed',label:'CO₂ trapped (closed)'}], value:'open', onChange:draw});
          var ro = H.readout(root); var Ka = 7.9e-7;
          function draw(){
            H.clear(g);
            var a = sA.value, hc = 24-a, co = tL.value==='open' ? 1.2*(1-a/40) : 1.2+a;
            if (hc<=0.1) hc = 0.1;
            var h = Ka*co/hc, p = -Math.log10(h), pw = a>0 ? -Math.log10(a*1e-3) : 7;
            /* equation */
            H.svgEl(g,'text',{x:360,y:34,fill:H.colors.fg,'font-size':15,'font-weight':700,'text-anchor':'middle'},'CO₂(g) ⇌ CO₂(aq) + H₂O ⇌ H₂CO₃(aq) ⇌ H⁺(aq) + HCO₃⁻(aq)');
            H.arrow(g, 520, 50, 320, 50, H.colors.c4, 2.5, {label:'added H⁺ shifts left', dx:-150, dy:18});
            if (tL.value==='open') H.arrow(g, 150, 60, 80, 60, H.colors.c1, 2.5, {label:'exhaled', dx:-10, dy:18});
            /* tanks */
            function tank(x, label, val, max, col){ var hh = 160*H.clamp(val/max,0,1); H.svgEl(g,'rect',{x:x,y:110,width:80,height:160,rx:6,fill:'none',stroke:H.colors.fg2}); H.svgEl(g,'rect',{x:x+2,y:268-hh,width:76,height:hh,fill:col,opacity:0.7}); H.svgEl(g,'text',{x:x+40,y:290,fill:col,'font-size':13,'font-weight':700,'text-anchor':'middle'},label); H.svgEl(g,'text',{x:x+40,y:306,fill:H.colors.fg2,'font-size':12,'text-anchor':'middle'},val.toFixed(1)+' mM'); }
            tank(60,'H₂CO₃/CO₂(aq)',co,26,H.colors.c1);
            tank(170,'HCO₃⁻',hc,26,H.colors.c3);
            H.svgEl(g,'text',{x:150,y:334,fill:H.colors.fg2,'font-size':12,'text-anchor':'middle'},'ratio HCO₃⁻ : H₂CO₃ = '+(hc/co).toFixed(1)+' : 1');
            /* pH gauge */
            var gx = 330, gy = 150, gw = 360;
            var X = function(v){ return gx + (v-6.8)/(7.8-6.8)*gw; };
            H.svgEl(g,'rect',{x:gx,y:gy,width:gw,height:26,rx:4,fill:'#1b2433'});
            H.svgEl(g,'rect',{x:X(7.35),y:gy,width:X(7.45)-X(7.35),height:26,fill:H.colors.good,opacity:0.5});
            for (var t=6.8;t<=7.801;t+=0.2){ H.svgEl(g,'text',{x:X(t),y:gy+44,fill:H.colors.muted,'font-size':11,'text-anchor':'middle'},t.toFixed(1)); }
            var pc = H.clamp(p,6.8,7.8);
            H.svgEl(g,'path',{d:'M'+X(pc)+','+(gy-2)+' l-8,-14 l16,0 z',fill:(p>=7.35&&p<=7.45)?H.colors.good:H.colors.bad});
            H.svgEl(g,'text',{x:X(pc),y:gy-20,fill:H.colors.fg,'font-size':14,'font-weight':700,'text-anchor':'middle'},'blood pH '+p.toFixed(2));
            H.svgEl(g,'text',{x:gx,y:gy+76,fill:H.colors.fg2,'font-size':12},'Normal range 7.35–7.45 (green). Outside → acidosis / alkalosis.');
            H.svgEl(g,'text',{x:gx,y:gy+100,fill:H.colors.c4,'font-size':12},'Same acid in unbuffered water: pH '+pw.toFixed(2));
            H.svgEl(g,'text',{x:gx,y:gy+124,fill:H.colors.muted,'font-size':11},'Also: phosphate (H₂PO₄⁻/HPO₄²⁻) in cells, proteins; ocean carbonate buffer.');
            ro.innerHTML = '[H⁺] = K<sub>a</sub> × [H₂CO₃]/[HCO₃⁻] = 7.9×10⁻⁷ × '+co.toFixed(2)+'/'+hc.toFixed(1)+' → pH <b>'+p.toFixed(2)+'</b> '+(tL.value==='open'?'(lungs remove CO₂ — open system keeps the ratio high)':'(CO₂ accumulates — pH falls much further)');
          }
          draw();
        }},
        formula:'<div class="eq"><span class="e">CO₂(aq) + H₂O(l) ⇌ <span class="v1">H₂CO₃</span>(aq) ⇌ H<sup>+</sup>(aq) + <span class="v3">HCO₃<sup>−</sup></span>(aq)</span></div><div class="eq"><span class="e">[H<sup>+</sup>] = <i>K</i><sub>a</sub> × <span class="frac"><span>[<span class="v1">H₂CO₃</span>]</span><span>[<span class="v3">HCO₃<sup>−</sup></span>]</span></span></span></div><table class="tbl"><tr><th>System</th><th>Buffer</th><th>Importance</th></tr><tr><td>Blood</td><td>H₂CO₃ / HCO₃⁻</td><td>pH 7.35–7.45 for enzymes, O₂ transport</td></tr><tr><td>Cells</td><td>H₂PO₄⁻ / HPO₄²⁻, proteins</td><td>intracellular pH</td></tr><tr><td>Oceans</td><td>CO₂ / HCO₃⁻ / CO₃²⁻</td><td>resists acidification; shell (CaCO₃) formation</td></tr><tr><td>Soils / lakes</td><td>carbonates, humus, clays</td><td>nutrient availability, resist acid rain</td></tr></table>',
        trap:'<b>Trap:</b> describing a buffer without equations for its response to BOTH H⁺ and OH⁻, or claiming the ocean buffer is limitless — rising CO₂ uses up CO₃²⁻, lowering pH and harming shell-building organisms.',
        check:{
          q:'In blood, [HCO₃⁻] = 0.024 mol L⁻¹ and [H₂CO₃] = 0.0012 mol L⁻¹ (K<sub>a</sub> = 7.9×10⁻⁷ at 37 °C). (a) Calculate blood pH. (b) Intense exercise adds 0.003 mol L⁻¹ H⁺. Assuming no CO₂ is exhaled, calculate the new pH and explain why breathing out CO₂ is important. <b>(4 marks)</b>',
          marks:4,
          steps:['(a) [H⁺] = 7.9×10⁻⁷ × 0.0012/0.024 = 3.95×10⁻⁸ mol L⁻¹ → <b>pH = 7.40</b>','(b) H⁺ + HCO₃⁻ → H₂CO₃: [HCO₃⁻] = 0.021, [H₂CO₃] = 0.0042 mol L⁻¹','[H⁺] = 7.9×10⁻⁷ × 0.0042/0.021 = 1.58×10⁻⁷ → <b>pH = 6.80</b> (dangerous acidosis)','Exhaling CO₂ removes H₂CO₃ (via CO₂(aq) ⇌ CO₂(g)), shifting equilibrium left and keeping the [HCO₃⁻]/[H₂CO₃] ratio high, so pH stays near 7.4.'],
          criteria:[['Correct initial pH',1],['Adjusts concentrations using reaction with HCO₃⁻',1],['Correct new pH',1],['Explains role of CO₂ removal using equilibrium',1]]
        }
      }
      ]
    }
    ]
  });
})();
