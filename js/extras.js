
(function(){
 var H=HSC.H,$=function(i){return document.getElementById(i)};
 function jget(k,d){try{return JSON.parse(localStorage.getItem(k))||d}catch(e){return d}}
 function jset(k,v,o){return HSC.store.set(k,v,o)} /* returns true only if persisted */
 $('fabT').onclick=function(){$('fab').classList.toggle('open')};
 function closeAll(){document.querySelectorAll('.drawer').forEach(function(d){d.classList.remove('open')})}
 document.querySelectorAll('[data-close]').forEach(function(b){b.onclick=closeAll});
 /* ---------- formulas drawer ---------- */

 /* ---------- offline LaTeX -> MathML ---------- */
 var SYM={alpha:'α',beta:'β',gamma:'γ',delta:'δ',Delta:'Δ',epsilon:'ε',varepsilon:'ε',theta:'θ',lambda:'λ',mu:'μ',nu:'ν',pi:'π',rho:'ρ',sigma:'σ',tau:'τ',phi:'φ',Phi:'Φ',omega:'ω',Omega:'Ω',cdot:'·',times:'×',pm:'±',circ:'°',leftrightarrow:'⇌',rightleftharpoons:'⇌',rightarrow:'→',approx:'≈',propto:'∝',sum:'Σ',ln:'ln',log:'log',sin:'sin',cos:'cos',tan:'tan',max:'max',min:'min',partial:'∂',infty:'∞',le:'≤',ge:'≥',geq:'≥',leq:'≤'};
 var FN={ln:1,log:1,sin:1,cos:1,tan:1,max:1,min:1};
 function tex(src){var i=0;
  function seq(stop){var out='';while(i<src.length&&src[i]!==stop){var a=atom();if(a==null)continue;out+=scripts(a)}return out}
  function group(){if(src[i]==='{'){i++;var r=seq('}');i++;return '<mrow>'+r+'</mrow>'}return atom()||''}
  function scripts(base){var sub=null,sup=null;while(src[i]==='^'||src[i]==='_'){var c=src[i++];var g=group();if(c==='^')sup=g;else sub=g}
   if(sub&&sup)return '<msubsup>'+base+sub+sup+'</msubsup>';if(sup)return '<msup>'+base+sup+'</msup>';if(sub)return '<msub>'+base+sub+'</msub>';return base}
  function atom(){var c=src[i];
   if(c===' '||c==='\n'){i++;return null}
   if(c==='{'){return group()}
   if(c==='\\'){i++;var n='';while(i<src.length&&/[a-zA-Z]/.test(src[i]))n+=src[i++];if(!n){var ch=src[i++];return '<mo>'+(ch===','?'\u2009':ch)+'</mo>'}
    if(n==='frac'){var x=group(),y=group();return '<mfrac>'+x+y+'</mfrac>'}
    if(n==='sqrt'){return '<msqrt>'+group()+'</msqrt>'}
    if(n==='text'||n==='mathrm'||n==='mathbf'){var g=group();return g.replace(/<mi>/g,'<mi mathvariant="normal">')}
    if(n==='vec'){return '<mover>'+group()+'<mo>→</mo></mover>'}
    if(n==='quad'){return '<mspace width="1.5em"/>'}
    if(n==='left'||n==='right')return null;if(FN[n])return '<mi mathvariant="normal">'+n+'</mi>';
    var sy=SYM[n]||n;return /[a-zA-ZΑ-ω]/.test(sy)&&sy.length===1?'<mi>'+sy+'</mi>':'<mo>'+sy+'</mo>'}
   i++;
   if(/[0-9.]/.test(c)){var d=c;while(i<src.length&&/[0-9.]/.test(src[i]))d+=src[i++];return '<mn>'+d+'</mn>'}
   if(/[a-zA-Z]/.test(c)){var w=c;return '<mi>'+w+'</mi>'}
   return '<mo>'+(c==='<'?'&lt;':c==='>'?'&gt;':c==='&'?'&amp;':c)+'</mo>'}
  return '<math display="inline" xmlns="http://www.w3.org/1998/Math/MathML"><mrow>'+seq()+'</mrow></math>'}
 HSC.tex=tex;
 var FS={Physics:[
  ['Kinematics','v=u+at \\quad s=ut+\\frac{1}{2}at^{2} \\quad v^{2}=u^{2}+2as','Choose a +ve direction and keep it; g = 9.8 m s⁻²'],
  ['Newton 2 / impulse','F_{net}=ma \\quad \\Delta p=F_{net}\\Delta t','Momentum and impulse are vectors, so signs matter. N s = kg m s⁻¹'],
  ['Momentum conservation','\\sum mv_{before}=\\sum mv_{after}','Elastic collisions only: kinetic energy is also conserved'],
  ['Work, energy, power','W=Fs\\cos\\theta \\quad K=\\frac{1}{2}mv^{2} \\quad \\Delta U=mg\\Delta h \\quad P=\\frac{\\Delta E}{\\Delta t}','θ is the angle between F and displacement'],
  ['Circular motion','v=\\frac{2\\pi r}{T} \\quad a_{c}=\\frac{v^{2}}{r} \\quad F_{c}=\\frac{mv^{2}}{r} \\quad \\omega=\\frac{\\Delta\\theta}{t}','Centripetal force is a net force, never a separate force on the FBD'],
  ['Torque','\\tau=r_{\\perp}F=rF\\sin\\theta','Use the perpendicular distance'],
  ['Gravitation','F=\\frac{GMm}{r^{2}} \\quad \\frac{r^{3}}{T^{2}}=\\frac{GM}{4\\pi^{2}} \\quad U=-\\frac{GMm}{r}','r is measured from the centre of the planet, not the surface'],
  ['Waves','v=f\\lambda \\quad f=\\frac{1}{T} \\quad f_{beat}=|f_{2}-f_{1}| \\quad f^{\\prime}=f\\frac{v_{wave}+v_{observer}}{v_{wave}-v_{source}}','Check signs: approaching raises f'],
  ['Refraction','n_{1}\\sin\\theta_{1}=n_{2}\\sin\\theta_{2} \\quad \\sin\\theta_{c}=\\frac{n_{2}}{n_{1}} \\quad n=\\frac{c}{v}','Angles from the NORMAL; critical angle needs n₁ > n₂'],
  ['Diffraction / polarisation','d\\sin\\theta=m\\lambda \\quad I=I_{max}\\cos^{2}\\theta \\quad I_{1}r_{1}^{2}=I_{2}r_{2}^{2}','d is slit spacing (lines per mm → m); m=0 is the central maximum'],
  ['Thermal','Q=mc\\Delta T \\quad \\frac{Q}{t}=\\frac{kA\\Delta T}{d}','ΔT in K or °C (same size); mass in kg'],
  ['Electric fields','E=\\frac{V}{d} \\quad F=qE \\quad W=qV=qEd \\quad F=\\frac{1}{4\\pi\\varepsilon_{0}}\\frac{q_{1}q_{2}}{r^{2}}','Plate separation d in metres; sign of q sets the direction'],
  ['Circuits','V=IR \\quad P=VI \\quad I=\\frac{q}{t}','Mind the prefixes: mA, kΩ'],
  ['Magnetism','F=qvB\\sin\\theta \\quad F=lIB\\sin\\theta \\quad \\frac{F}{l}=\\frac{\\mu_{0}}{2\\pi}\\frac{I_{1}I_{2}}{r} \\quad \\tau=nIAB\\sin\\theta','θ is between v (or I) and B; right-hand rule for +ve charge, flip for electrons'],
  ['Fields from currents','B=\\frac{\\mu_{0}I}{2\\pi r} \\quad B=\\frac{\\mu_{0}NI}{L}','B in tesla, r in metres'],
  ['Induction','\\Phi=BA\\cos\\theta \\quad \\varepsilon=-N\\frac{\\Delta\\Phi}{\\Delta t}','θ is between B and the NORMAL to the loop; the minus sign is Lenz’s law'],
  ['Transformers','\\frac{V_{p}}{V_{s}}=\\frac{N_{p}}{N_{s}} \\quad V_{p}I_{p}=V_{s}I_{s}','Ideal only; real transformers lose energy as heat'],
  ['Quantum','E=hf \\quad K_{max}=hf-\\phi \\quad \\lambda=\\frac{h}{mv} \\quad \\lambda_{max}=\\frac{b}{T}','Convert eV ↔ J with 1.602×10⁻¹⁹; nm = 10⁻⁹ m'],
  ['Atomic spectra','\\frac{1}{\\lambda}=R\\left(\\frac{1}{n_{f}^{2}}-\\frac{1}{n_{i}^{2}}\\right)','n_f is the lower level for emission'],
  ['Relativity','t=\\frac{t_{0}}{\\sqrt{1-\\frac{v^{2}}{c^{2}}}} \\quad l=l_{0}\\sqrt{1-\\frac{v^{2}}{c^{2}}} \\quad p_{v}=\\frac{m_{0}v}{\\sqrt{1-\\frac{v^{2}}{c^{2}}}} \\quad E=mc^{2}','t₀ and l₀ are PROPER values (measured in the object’s own frame)'],
  ['Radioactivity','N_{t}=N_{0}e^{-\\lambda t} \\quad \\lambda=\\frac{\\ln 2}{t_{1/2}}','u → kg: ×1.661×10⁻²⁷; 1 u = 931.5 MeV/c²']],
 Chemistry:[
  ['Moles and concentration','n=\\frac{m}{MM} \\quad c=\\frac{n}{V}','Volume in litres (mL ÷ 1000)'],
  ['Ideal gas','PV=nRT','P in kPa with R = 8.314 gives V in L; T in kelvin'],
  ['Energy','q=mc\\Delta T \\quad \\Delta G^{\\circ}=\\Delta H^{\\circ}-T\\Delta S^{\\circ}','kJ vs J mismatch between ΔH and TΔS is a classic slip'],
  ['Acids and bases','\\text{pH}=-\\log_{10}[\\text{H}^{+}] \\quad pK_{a}=-\\log_{10}[K_{a}]','K_w = 1.0×10⁻¹⁴ at 25 °C; strong vs concentrated are different things'],
  ['Spectroscopy','A=\\varepsilon lc=\\log_{10}\\frac{I_{o}}{I}','Absorbance has no units; l is path length in cm']],
 Engineering:[
  ['Stress and strain','\\sigma=\\frac{F}{A} \\quad \\varepsilon=\\frac{\\Delta L}{L} \\quad E=\\frac{\\sigma}{\\varepsilon}','MPa = N mm⁻²; strain has no units; do not confuse stress with strain'],
  ['Bending','\\sigma_{b}=\\frac{My}{I}','M in N mm with I in mm⁴ gives MPa; always write kNm for moments'],
  ['Factor of safety','FoS=\\frac{\\sigma_{failure}}{\\sigma_{working}}','State which strength (yield or UTS) you used'],
  ['Equilibrium','\\sum F_{x}=0 \\quad \\sum F_{y}=0 \\quad \\sum M=0','Truss members: tension BLUE, compression RED, with sense arrows'],
  ['Work, power, efficiency','W=Fs \\quad P=\\frac{W}{t} \\quad \\eta=\\frac{\\text{output}}{\\text{input}}','Efficiency has no units (state as % if asked)'],
  ['Aerodynamics','L=\\frac{1}{2}\\rho v^{2}SC_{L} \\quad D=\\frac{1}{2}\\rho v^{2}SC_{D}','Lift drops sharply past the stall angle'],
  ['Telecom','dB=10\\log_{10}\\frac{P_{2}}{P_{1}} \\quad f_{s}\\geq 2f_{max}','Sample above 2× the highest frequency (Nyquist) to avoid aliasing']]};
 var P=[['m','milli','10^{-3}'],['\\mu','micro','10^{-6}'],['n','nano','10^{-9}'],['p','pico','10^{-12}'],['k','kilo','10^{3}'],['M','mega','10^{6}'],['G','giga','10^{9}']];
 var fb='<p class="note">Typeset offline from LaTeX. Type your own below to preview it.</p><div class="tbar" style="margin-bottom:10px"><input id="texIn" style="width:100%" placeholder="e.g. F=\\frac{GMm}{r^{2}}" value="E=\\frac{hc}{\\lambda}"><div id="texOut" style="font-size:22px;padding:8px 4px"></div></div>';
 Object.keys(FS).forEach(function(k,j){fb+='<details class="fsub" '+(j==0?'open':'')+'><summary>'+k+'</summary>'+FS[k].map(function(r){return '<div class="frow"><div class="fn">'+r[0]+'</div><div class="fm">'+tex(r[1])+'</div><div class="ft2">⚠ '+r[2]+'</div></div>'}).join('')+'</details>'});
 fb+='<details class="fsub"><summary>Prefixes</summary><div class="frow"><table class="ft"><tr>'+P.map(function(p){return '<th>'+tex(p[0])+' ('+p[1]+')</th>'}).join('')+'</tr><tr>'+P.map(function(p){return '<td>'+tex(p[2])+'</td>'}).join('')+'</tr></table></div></details><details class="fsub"><summary>Unit &amp; sign traps</summary><ul style="color:var(--fg2);font-size:13px;margin:8px"><li>Bending moment is <b>kNm</b>, not kN. Stress is MPa. Strain has no units.</li><li>cm²→m² ×10⁻⁴; cm³→m³ ×10⁻⁶; mm²→m² ×10⁻⁶.</li><li>Draw sense arrows (tension/compression, current, field) and state directions for vectors.</li><li>Match sig figs to the least precise data and put units on every line.</li></ul></details>';
 $('formBody').innerHTML=fb;
 $('texIn').oninput=function(){$('texOut').innerHTML=tex(this.value)};$('texOut').innerHTML=tex($('texIn').value);
 $('bForm').onclick=function(){var o=$('dForm').classList.contains('open');closeAll();if(!o)$('dForm').classList.add('open')};
 /* ---------- sketch pad ---------- */
 var PADCAP=300000,cv=$('pad'),ctx=cv.getContext('2d'),strokes=jset&&jget('hsc-pad',[]),redo=[],cur=null,eraser=false;
 function fit(){var r=cv.parentNode.getBoundingClientRect(),d=window.devicePixelRatio||1;if(!r.width)return;cv.width=r.width*d;cv.height=r.height*d;ctx.setTransform(d,0,0,d,0,0);draw()}
 function seg(s,i){var a=s.p[i-1],b=s.p[i];ctx.beginPath();ctx.moveTo(a[0],a[1]);ctx.lineTo(b[0],b[1]);ctx.lineWidth=s.w*(s.er?4:1)*(0.4+1.2*b[2]);ctx.stroke()}
 function draw(){ctx.clearRect(0,0,cv.width,cv.height);ctx.lineCap='round';ctx.lineJoin='round';strokes.forEach(function(s){ctx.globalCompositeOperation=s.er?'destination-out':'source-over';ctx.strokeStyle=s.c;if(s.p.length==1){ctx.beginPath();ctx.arc(s.p[0][0],s.p[0][1],s.w/2,0,7);ctx.fillStyle=s.c;ctx.fill()}for(var i=1;i<s.p.length;i++)seg(s,i)});ctx.globalCompositeOperation='source-over'}
 function pt(e){var r=cv.getBoundingClientRect();return [e.clientX-r.left,e.clientY-r.top,e.pressure>0?e.pressure:0.5]}
 cv.addEventListener('pointerdown',function(e){cv.setPointerCapture(e.pointerId);cur={c:$('pCol').value,w:+$('pW').value,er:eraser,p:[pt(e)]};strokes.push(cur);redo=[];e.preventDefault()});
 cv.addEventListener('pointermove',function(e){if(!cur)return;var ev=e.getCoalescedEvents?e.getCoalescedEvents():[e];if(!ev.length)ev=[e];ev.forEach(function(x){var q=pt(x),l=cur.p[cur.p.length-1];q[2]=l[2]*0.6+q[2]*0.4;cur.p.push(q);ctx.globalCompositeOperation=cur.er?'destination-out':'source-over';ctx.strokeStyle=cur.c;ctx.lineCap='round';seg(cur,cur.p.length-1)});ctx.globalCompositeOperation='source-over'});
 function up(){if(cur){cur=null;savePad()}}
 function savePad(){var s=strokes.slice(-400);while(s.length>1&&JSON.stringify(s).length>PADCAP)s.shift();if(s.length<strokes.length){strokes=s;HSC.store.toast('Sketch pad is full: the oldest strokes were dropped.')}jset('hsc-pad',strokes,{cap:PADCAP*2,label:'Sketch pad'})}
 cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);
 function undo(){if(strokes.length){redo.push(strokes.pop());draw();savePad()}}
 function rdo(){if(redo.length){strokes.push(redo.pop());draw();savePad()}}
 $('pUn').onclick=undo;$('pRe').onclick=rdo;$('pCl').onclick=function(){if(strokes.length&&confirm('Clear the pad?')){strokes=[];redo=[];draw();jset('hsc-pad',[])}};
 $('pPen').onclick=function(){eraser=false;$('pPen').classList.add('on');$('pEr').classList.remove('on')};
 $('pEr').onclick=function(){eraser=true;$('pEr').classList.add('on');$('pPen').classList.remove('on')};
 document.addEventListener('keydown',function(e){if($('dPad').classList.contains('open')&&(e.ctrlKey||e.metaKey)&&e.key.toLowerCase()=='z'){e.preventDefault();e.shiftKey?rdo():undo()}if(e.key==='Escape')closeAll()});
 $('bPad').onclick=function(){var o=$('dPad').classList.contains('open');closeAll();if(!o){$('dPad').classList.add('open');setTimeout(fit,230)}};window.addEventListener('resize',function(){if($('dPad').classList.contains('open'))fit()});
 /* ---------- mistake log: self-grade under every Quick Check ---------- */
 var log=jget('hsc-grades',{}); // id -> 1 full,2 partial,3 missed
 var hist=jget('hsc-history',[]),srs=jget('hsc-srs',{});
 function setGrade(id,g){var now=Date.now(),day=864e5;log[id]=g;jset('hsc-grades',log);hist.push({t:now,id:id,g:g});if(hist.length>2000)hist=hist.slice(-2000);jset('hsc-history',hist);
  if(g===1){if(srs[id]){srs[id].step++;if(srs[id].step>=3)delete srs[id];else srs[id].due=now+[1,3,7][srs[id].step]*day}}else srs[id]={step:0,due:now+day};jset('hsc-srs',srs);window.dispatchEvent(new Event('hsc-graded'))}
 var byId=HSC.byId; /* shared registry, built-in points are added by app.js */
 function addGrade(sol){var card=sol.closest('.card');if(!card||sol._g)return;sol._g=1;var id=card.id.slice(3);var d=H.el('div',{'class':'grade'},sol,'<span>Self-mark:</span>');[['g1','Full marks',1],['g2','Partial',2],['g3','Missed',3]].forEach(function(x){var b=H.el('button',{'class':x[0]+(log[id]==x[2]?' on':'')},d,x[1]);b.onclick=function(){setGrade(id,x[2]);d.querySelectorAll('button').forEach(function(y){y.classList.remove('on')});b.classList.add('on')}})}
 new MutationObserver(function(){document.querySelectorAll('#view details.sol').forEach(addGrade)}).observe($('view'),{childList:true,subtree:true});
 /* ---------- paper builder + weak spots ---------- */
 var view=$('view');
 function qcard(p,n,mk){var m=p._mod,E=p._local?esc:function(x){return x};return '<div class="q"><h4>Question '+n+' ('+p.check.marks+' marks) · '+E(m.title.replace(/^Module \d+: /,''))+' · '+E(p._topic.title)+'</h4><div>'+p.check.q+'</div></div>'}
 function sols(list){return '<div class="sols"><h2>Marking guide &amp; worked solutions</h2>'+list.map(function(p,i){var c=p.check;return '<div class="q"><h4>Question '+(i+1)+' ('+c.marks+' marks)</h4>'+(c.steps?'<ol class="steps">'+c.steps.map(function(s){return '<li>'+s+'</li>'}).join('')+'</ol>':'')+(c.solution||'')+(c.criteria?'<table class="crit"><tr><th>Criteria</th><th>Marks</th></tr>'+c.criteria.map(function(r){return '<tr><td>'+r[0]+'</td><td>'+r[1]+'</td></tr>'}).join('')+'</table>':'')+'</div>'}).join('')+'</div>'}
 function showPaper(list,title,opts){opts=opts||{};title=esc(title);
  closeAll();view.innerHTML='';document.getElementById('crumbs').innerHTML='<b>'+title+'</b>';
  var total=list.reduce(function(a,p){return a+(+p.check.marks||0)},0),mins=Math.round(total*1.8);
  var w=H.el('div',{'class':'paper'+(opts.exam?' exam':'')},view);H.el('h1',{'class':'page'},w,title);
  var tm=H.el('div',{'class':'timer'},w,'<span>⏱ <b id="tmv">'+mins+':00</b></span><span>'+total+' marks · '+mins+' min (1.8 min/mark)</span>');
  var run=null,left=mins*60;function tick(){left--;var a=Math.abs(left);$('tmv').textContent=(left<0?'-':'')+Math.floor(a/60)+':'+('0'+a%60).slice(-2);$('tmv').style.color=left<0?'var(--bad)':''}
  function finish(){clearInterval(run);run=null;w.classList.add('done');if(ban)ban.innerHTML='<b>Exam finished.</b> Solutions are unlocked below: open each one and self-mark.';}
  var bs=H.button(tm,'Start',function(){if(run){clearInterval(run);run=null;bs.textContent='Resume'}else{run=setInterval(function(){tick();if(opts.exam&&left<=0)finish()},1000);bs.textContent='Pause'}});
  var ban=null;if(opts.exam){ban=H.el('div',{'class':'exambanner'},w,'<b>Exam mode.</b> The clock is set to the full paper. Solutions stay locked until time runs out or you press Finish.');H.button(tm,'Finish exam',finish);setTimeout(function(){bs.click()},0)}
  H.button(tm,'Reset',function(){clearInterval(run);run=null;left=mins*60;left++;tick();bs.textContent='Start'});
  var cb=H.el('label',{style:{fontSize:'13px'}},tm,'<input type="checkbox" id="psol"> solutions in print');$('psol').onchange=function(){w.classList.toggle('showsol',this.checked)};
  H.button(tm,'🖨 Print / PDF',function(){window.print()});
  list.forEach(function(p,i){var q=H.el('div',null,w,qcard(p,i+1));var d=H.el('details',{'class':'sol noprint'},q.firstChild);d.innerHTML='<summary>Show solution & self-mark</summary>'+(p.check.steps?'<ol class="steps">'+p.check.steps.map(function(s){return '<li>'+s+'</li>'}).join('')+'</ol>':'')+(p.check.solution||'')+(p.check.criteria?'<table class="crit"><tr><th>Criteria</th><th>Marks</th></tr>'+p.check.criteria.map(function(r){return '<tr><td>'+r[0]+'</td><td>'+r[1]+'</td></tr>'}).join('')+'</table>':'');var gd=H.el('div',{'class':'grade'},d,'<span>Self-mark (feeds Weak spots):</span>');[['g1','Full marks',1],['g2','Partial',2],['g3','Missed',3]].forEach(function(x){var bb=H.el('button',{'class':x[0]+(log[p.id]==x[2]?' on':'')},gd,x[1]);bb.onclick=function(){setGrade(p.id,x[2]);gd.querySelectorAll('button').forEach(function(y){y.classList.remove('on')});bb.classList.add('on')}})});
  w.insertAdjacentHTML('beforeend',sols(list));
  main_scroll();
 }
 function main_scroll(){document.getElementById('main').scrollTo(0,0)}
 function allQs(){return Object.keys(byId).map(function(k){return byId[k]}).filter(function(p){return p.check&&p.check.q})}

 /* ---------- local papers (JSON import, localStorage) ---------- */
 var LKEY='hsc-local-papers-v1',local=jget(LKEY,[]);
 var SUBJN={physics:'Physics',chemistry:'Chemistry',engineering:'Engineering',software:'Software Engineering'};var SUBS=window.HSC_SUBJECTS||['physics','chemistry','engineering','software'];
 function esc(t){return String(t==null?'':t).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
 function isHtml(t){return /<[a-z][\s\S]*>/i.test(t)}
 /* Imported JSON is untrusted: markup is reduced to an allowlist of text-formatting tags with NO attributes. */
 var OKTAG={B:1,I:1,EM:1,STRONG:1,U:1,SUB:1,SUP:1,BR:1,P:1,UL:1,OL:1,LI:1,SPAN:1,CODE:1,PRE:1,SMALL:1,TABLE:1,THEAD:1,TBODY:1,TR:1,TD:1,TH:1};
 function clean(node){[].slice.call(node.childNodes).forEach(function(c){
  if(c.nodeType===3)return;
  if(c.nodeType!==1||!OKTAG[c.tagName]){if(c.nodeType===1&&/^(SCRIPT|STYLE|IFRAME|OBJECT|EMBED|SVG|MATH|TEMPLATE)$/i.test(c.tagName)){c.remove();return}clean(c);while(c.firstChild)node.insertBefore(c.firstChild,c);c.remove();return}
  while(c.attributes.length)c.removeAttribute(c.attributes[0].name);clean(c)})}
 function sanitize(h){var d=new DOMParser().parseFromString('<body>'+h,'text/html').body;clean(d);return d.innerHTML}
 function rich(t){t=String(t==null?'':t);return isHtml(t)?sanitize(t):esc(t).replace(/\n/g,'<br>')}
 function okImg(u){return typeof u==='string'&&/^(data\/img\/[\w\-./]+(\?h=[0-9a-f]+)?|data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+\/=]+)$/.test(u)}
 var IMGC={};
 function getImgs(pid){if(IMGC[pid])return IMGC[pid];var el=document.getElementById('IMG-'+pid),o={};if(el){try{o=JSON.parse(el.textContent)}catch(e){}}return IMGC[pid]=o}
 function imgsFor(paper,q){var o=getImgs(paper.id)[q.id]||{};return {i:q.images||o.i||[],s:q.solutionImages||o.s||[]}}
 function imgHtml(a){return a.filter(okImg).map(function(u){return '<img class="qimg" loading="lazy" src="'+esc(u)+'">'}).join('')}
 function lq(paper,q){
  var o={id:'L:'+paper.id+':'+q.id,title:'Q'+(q.number||'')+' '+paper.title,_local:1,_ref:!!paper.ref,_paper:paper,
   _mod:{title:q.module||paper.title,subject:paper.subject||'physics'},_topic:{id:'L:'+(paper.subject||'')+'|'+(q.topic||'Uncategorised'),title:q.topic||'Uncategorised'}};
  var chk={marks:+q.marks||1,criteria:q.criteria||null};
  Object.defineProperty(chk,'q',{enumerable:true,get:function(){
   var im=imgsFor(paper,q),qh='<span class="qlbl">'+esc(paper.title)+' · Q'+esc(q.number||'')+'</span>';
   if(im.i.length)qh+=imgHtml(im.i);else qh+='<br>'+rich(q.question);
   if(!im.i.length&&q.options&&q.options.length)qh+='<ol type="A" style="margin:6px 0 0 20px">'+q.options.map(function(x){return '<li>'+rich(x)+'</li>'}).join('')+'</ol>';
   return qh}});
  Object.defineProperty(chk,'steps',{enumerable:true,get:function(){
   var im=imgsFor(paper,q),st=[];if(q.answer)st.push('<b>Answer: '+esc(q.answer)+'</b>');
   if(q.solution&&!(q.type==='mcq'&&im.i.length))st.push(rich(q.solution));
   if(im.s.length)st.push(imgHtml(im.s));return st}});
  o.check=chk;return o}
 function locAll(){var ids={};local.forEach(function(x){ids[x.id]=1});var pre=((window.HSC_PRELOAD&&window.HSC_PRELOAD.papers)||[]).filter(function(x){return !ids[x.id]});return pre.concat(local).filter(function(x){return SUBS.indexOf(x.subject)>-1})}
 function reindexLocal(){Object.keys(byId).forEach(function(k){if(k.indexOf('L:')===0)delete byId[k]});locAll().forEach(function(pp){(pp.questions||[]).forEach(function(q){var o=lq(pp,q);byId[o.id]=o})});window.dispatchEvent(new Event('hsc-reindexed'))}
 if(window.HSC_PRELOAD&&!localStorage.getItem('hsc-img-v3')){var pids={};window.HSC_PRELOAD.papers.forEach(function(p){pids[p.id]=1});local=local.filter(function(x){return !pids[x.id]});if(jset(LKEY,local))jset('hsc-img-v3','1')}
 reindexLocal();
 function validate(j){
  if(!j||!Array.isArray(j.papers))throw new Error('Expected {"format":"hsc-local-papers-v1","papers":[…]}');
  j.papers.forEach(function(p){if(typeof p.id!=='string'||typeof p.title!=='string'||!p.id||!p.title||!Array.isArray(p.questions))throw new Error('Each paper needs id, title and questions[]');p.questions.forEach(function(q,i){if(typeof q.id!=='string'||!q.id||q.question==null||q.question==='')throw new Error(p.id+': question '+(i+1)+' needs id and question')})});return j}
 function importJSON(txt){var j=validate(JSON.parse(txt));j.papers.forEach(function(p){local=local.filter(function(x){return x.id!==p.id});local.push(p)});if(!jset(LKEY,local,{cap:3e6,label:'Imported paper library'}))HSC.store.toast('Imported papers are only kept until you close this tab. Use Export library to keep them.');reindexLocal();return j.papers.length}
 var PROMPT='You are converting NSW HSC exam papers into JSON for my offline study app. I will attach one or more paper PDFs and their marking guidelines PDFs.\nOutput ONE JSON object only (a downloadable .json file if you can), in exactly this schema:\n{"format":"hsc-local-papers-v1","papers":[{"id":"2025-physics","title":"2025 HSC Physics","subject":"physics|chemistry|engineering","year":2025,"questions":[{"id":"2025-physics-q21a","number":"21(a)","marks":3,"type":"mcq|short|extended","module":"Module 6: Electromagnetism","topic":"Electromagnetic Induction","difficulty":"band 4|band 5|band 6","question":"Full question text. Use plain text, <sub>/<sup> for formulas, and describe any diagram in square brackets.","options":["A. …","B. …","C. …","D. …"],"answer":"B","solution":"Worked answer / sample response from the marking guidelines","criteria":[["Marking criterion text from the guidelines",1],["Next criterion",2]]}]}]}\nRules: (1) one entry per question part (e.g. 21a and 21b separately) so each can be drawn into a practice paper; (2) options and answer only for multiple choice; (3) criteria marks must sum to marks for written questions; take criteria and sample answers from the marking guidelines, not invented; (4) module and topic must come from the current NSW syllabus for that subject (Physics Modules 5-8, Chemistry Modules 5-8, or the Engineering Studies HSC modules); Year 11 questions are fine too, use their module/topic names; (5) copy question wording faithfully, include data given in the question; (6) unique ids; (7) valid JSON only, no commentary.';
 function showLocal(){
  closeAll();view.innerHTML='';document.getElementById('crumbs').innerHTML='<b>Local papers</b>';
  H.el('h1',{'class':'page'},view,'Local papers');
  H.el('p',{'class':'note'},view,'Past-paper questions stored in this browser. Import a .json file made with the extraction prompt below, then open a whole paper or draw questions into the Paper builder (timer, self-marking and Weak spots all work on them).');
  var c=H.el('div',{'class':'controls'},view);
  var fi=H.el('input',{type:'file',accept:'.json,application/json',multiple:'multiple'},c);
  fi.onchange=function(){var fs=[].slice.call(fi.files),n=0,err=[];var left=fs.length;fs.forEach(function(f){var r=new FileReader();r.onload=function(){try{n+=importJSON(r.result)}catch(e){err.push(f.name+': '+e.message)}if(--left===0){showLocal();if(err.length)alert('Import problems:\n'+err.join('\n'));}};r.readAsText(f)})};
  H.button(c,'Copy extraction prompt',function(){var ta=H.el('textarea',null,document.body);ta.value=PROMPT;ta.select();try{document.execCommand('copy');this.textContent='Copied ✓'}catch(e){}if(navigator.clipboard)navigator.clipboard.writeText(PROMPT);ta.remove()});
  H.button(c,'Export library',function(){var a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify({format:'hsc-local-papers-v1',papers:local})],{type:'application/json'}));a.download='hsc-local-papers.json';a.click()});
  var det=H.el('details',{'class':'fsub'},view,'<summary>Extraction prompt (give this to Claude with your PDFs)</summary>');H.el('pre',{style:{whiteSpace:'pre-wrap',fontSize:'12px',padding:'10px',color:'var(--fg2)'}},det).textContent=PROMPT;
  var all=locAll();if(!all.length){H.el('p',{'class':'note'},view,'No local papers yet.');return}
  var fb=H.el('div',{'class':'controls'},view);
  function sel(label,opts){var l=H.el('label',{style:{fontSize:'12.5px',color:'var(--muted)',marginRight:'10px'}},fb,label+' ');var x=H.el('select',null,l);opts.forEach(function(o){var op=document.createElement('option');op.value=o[0];op.textContent=o[1];x.appendChild(op)});return x}
  var yrs={},tps={};all.forEach(function(p){yrs[p.year||'']=1;(p.questions||[]).forEach(function(q){tps[(p.subject||'')+'|'+(q.topic||'Uncategorised')]=1})});
  var sS=sel('Subject',[['','All']].concat(SUBS.map(function(x){return [x,SUBJN[x]]})));
  var sY=sel('Year',[['','All']].concat(Object.keys(yrs).sort().reverse().map(function(y){return [y,y]})));
  var sT=sel('Topic',[['','All topics']]);
  var sK=sel('Type',[['','All'],['mcq','Multiple choice'],['short','Written']]);
  function fillTopics(){var cur=sT.value;sT.innerHTML='';var o=document.createElement('option');o.value='';o.textContent='All topics';sT.appendChild(o);Object.keys(tps).filter(function(k){return !sS.value||k.split('|')[0]===sS.value}).sort().forEach(function(k){var op=document.createElement('option');op.value=k;op.textContent=(sS.value?'':SUBJN[k.split('|')[0]]+' · ')+k.split('|').slice(1).join('|');sT.appendChild(op)});sT.value=cur&&[].some.call(sT.options,function(x){return x.value===cur})?cur:''}
  fillTopics();
  var out=H.el('div',null,view);
  function matches(p,q){return (!sS.value||p.subject===sS.value)&&(!sY.value||String(p.year)===sY.value)&&(!sT.value||(p.subject+'|'+(q.topic||'Uncategorised'))===sT.value)&&(!sK.value||(sK.value==='mcq'?q.type==='mcq':q.type!=='mcq'))}
  function render(){out.innerHTML='';var pool=[];
   all.forEach(function(p){(p.questions||[]).forEach(function(q){if(matches(p,q)){var o=byId['L:'+p.id+':'+q.id];if(o)pool.push(o)}})});
   var bar=H.el('div',{'class':'controls'},out,'<b>'+pool.length+' matching questions</b>');
   if(pool.length){H.button(bar,'Open as practice paper',function(){showPaper(pool.slice(),'Local past-paper questions ('+pool.length+')')});H.button(bar,'Shuffle 10',function(){showPaper(pool.slice().sort(function(){return Math.random()-.5}).slice(0,10),'Past-paper practice (10 questions)')})}
   all.slice().sort(function(a,b){return (b.year||0)-(a.year||0)||String(a.subject).localeCompare(a.subject)}).forEach(function(p){
    var qs=(p.questions||[]).filter(function(q){return matches(p,q)});if(!qs.length)return;
    var marks=qs.reduce(function(a,q){return a+(+q.marks||0)},0),tops={};qs.forEach(function(q){tops[q.topic||'Uncategorised']=(tops[q.topic||'Uncategorised']||0)+1});
    var d=H.el('div',{'class':'q',style:{border:'1px solid var(--line)',borderRadius:'12px',padding:'12px 16px',margin:'10px 0',background:'var(--panel)'}},out,'<b>'+esc(p.title)+'</b> <span style="color:var(--muted)">· '+SUBJN[p.subject]+' · '+qs.length+' questions · '+marks+' marks</span><div style="font-size:12.5px;color:var(--muted);margin:6px 0">'+Object.keys(tops).map(function(t){return esc(t)+' ('+tops[t]+')'}).join(' · ')+'</div>');
    H.button(d,sS.value||sY.value||sT.value||sK.value?'Open these questions':'Open full paper',function(){showPaper(qs.map(function(q){return byId['L:'+p.id+':'+q.id]}),p.title)});
    if(!p.ref)H.button(d,'Exam mode',function(){showPaper(qs.map(function(q){return byId['L:'+p.id+':'+q.id]}),p.title+' (exam)',{exam:true})}).style.marginLeft='8px';else H.el('div',{'class':'note'},d,'NESA publishes no question paper for this subject, so these are the marking guidelines only: use them to study the answers and criteria.');
    if(local.some(function(x){return x.id===p.id}))H.button(d,'Delete',function(){if(confirm('Delete '+p.title+'?')){local=local.filter(function(x){return x.id!==p.id});try{jset(LKEY,local)}catch(e){}reindexLocal();showLocal()}}).style.marginLeft='8px'})}
  [sS,sY,sT,sK].forEach(function(x){x.onchange=function(){if(x===sS)fillTopics();render()}});render()}
 $('bLocal').onclick=showLocal;
 /* ---------- paper builder with dropdowns ---------- */
 $('bPaper').onclick=function(){
  closeAll();view.innerHTML='';document.getElementById('crumbs').innerHTML='<b>Practice paper builder</b>';
  H.el('h1',{'class':'page'},view,'Practice paper builder');
  H.el('p',{'class':'note'},view,'Tick topics (dropdowns per subject and module), choose a question count and generate a timed paper. Built-in quick checks and any imported local past-paper questions are both used.');
  var tree=H.el('div',null,view),boxes=[];
  function branch(parent,label,cls){var d=H.el('details',{'class':'fsub'},parent,'<summary>'+label+'</summary>');var body=H.el('div',{style:{padding:'4px 12px 8px'}},d);var allb=H.el('label',{style:{fontSize:'12.5px',color:'var(--muted)'}},body,'<input type="checkbox"> select all');var inner=H.el('div',{'class':'pickgrid'},body);allb.firstChild.onchange=function(){inner.querySelectorAll('input').forEach(function(i){i.checked=allb.firstChild.checked})};return inner}
  SUBS.forEach(function(sj){
   var sd=H.el('details',{'class':'fsub'},tree,'<summary>'+SUBJN[sj]+'</summary>');var sb=H.el('div',{style:{padding:'4px 10px'}},sd);
   HSC.modules.filter(function(m){return m.subject===sj}).forEach(function(m){var inner=branch(sb,m.title);m.topics.forEach(function(t){var l=H.el('label',null,inner,'<input type="checkbox" data-t="'+t.id+'"> '+t.title);boxes.push(l.firstChild)})});
   var lt={};locAll().forEach(function(p){if(p.subject!==sj||p.ref)return;(p.questions||[]).forEach(function(q){var k=q.topic||'Uncategorised';lt[k]=(lt[k]||0)+1})});
   if(Object.keys(lt).length){var inner=branch(sb,'Local past-paper questions');Object.keys(lt).forEach(function(k){var l=H.el('label',null,inner,'<input type="checkbox" data-t="'+esc('L:'+sj+'|'+k)+'"> '+esc(k)+' ('+lt[k]+')');boxes.push(l.firstChild)})}});
  var c=H.el('div',{'class':'controls bctl',style:{display:'flex',flexWrap:'wrap',gap:'12px 18px',alignItems:'center',margin:'14px 0'}},view);var nn=H.slider(c,{label:'Questions',min:3,max:25,step:1,value:8});nn.wrap.style.flex='1 1 260px';
  H.button(c,'Select everything',function(){boxes.forEach(function(i){i.checked=true})});
  var srcL=H.el('label',{style:{fontSize:'12.5px',color:'var(--muted)',display:'flex',alignItems:'center',gap:'8px',flex:'1 1 240px',flexWrap:'wrap',maxWidth:'100%'}},c,'Questions from ');var src=H.el('select',{style:{maxWidth:'100%',minWidth:'0'}},srcL);[['past','Past papers (original images)'],['quick','Built-in quick checks'],['gen','Generated practice (new numbers, Physics Module 6 so far)'],['both','Everything']].forEach(function(o){var op=document.createElement('option');op.value=o[0];op.textContent=o[1];src.appendChild(op)});
  var msg=H.el('p',{'class':'note',style:{color:'var(--bad)'}},view);
  var exL=H.el('label',{style:{fontSize:'12.5px',color:'var(--muted)',display:'flex',alignItems:'center',gap:'6px',flex:'0 1 auto'}},c,'<input type="checkbox" id="examMode"> Exam mode (solutions locked)');
  H.button(c,'Generate paper',function(){var go=this;if(!go._tried&&(src.value==='gen'||src.value==='both')&&HSC.loadGenQuestions&&!Object.keys(byId).some(function(k){return byId[k]._gen})){msg.textContent='Loading generated questions…';Promise.all(SUBS.map(function(s){return HSC.loadGenQuestions(s)})).then(function(){go._tried=true;if(!Object.keys(byId).some(function(k){return byId[k]._gen})&&src.value==='gen')msg.textContent='Generated questions could not be loaded'+(HSC.genStatus&&HSC.genStatus.error?' ('+HSC.genStatus.error+')':'')+'. Open the site through a web server (for example python3 -m http.server), not by double-clicking index.html, and check that data/gen/ exists.';else{msg.textContent='';go.click()}go._tried=false});return}var sel={},tt={};boxes.forEach(function(i){if(i.checked){sel[i.dataset.t]=1;tt[i.parentNode.textContent.replace(/\s*\(\d+\)\s*$/,'').trim().toLowerCase()]=1}});var want=src.value,note='';
   function build(w){var base=allQs().filter(function(p){return !p._ref&&(w==='both'||(w==='past'?p._local:w==='gen'?p._gen:(!p._local&&!p._gen)))});if(!Object.keys(sel).length)return base; /* nothing ticked: draw from everything in the subjects you study */
   return base.filter(function(p){return sel[p._topic.id]||(p._local&&tt[p._topic.title.toLowerCase()])})}
   var pool=build(want);
   /* Software Engineering has no published NESA question papers (only reference marking guidelines), so "past papers" can be empty: fall back to quick checks. */
   if(!pool.length&&want==='past'){pool=build('quick');if(pool.length)note='No past-paper questions are available for the chosen topics (NESA has not published question papers for some subjects), so quick checks were used instead.'}
   if(!pool.length){msg.textContent=want==='gen'?'No generated questions match the ticked topics. Generated practice currently covers Physics Module 6 (The Motor Effect and Electromagnetic Induction): tick those, or untick everything to use all generated questions.':'No questions are available for that selection. Choose other topics or a different question source.';return}
   msg.textContent='';pool.sort(function(){return Math.random()-.5});showPaper(pool.slice(0,nn.value),'Practice paper ('+Math.min(nn.value,pool.length)+' questions)',{exam:$('examMode').checked});
   if(note){var w=view.querySelector('.paper');if(w){var nd=document.createElement('div');nd.className='note noprint';nd.textContent=note;w.insertBefore(nd,w.children[1]||null)}}});
 };
 /* "Generated practice" shortcut: opens the builder with the generated source preselected */
 (function(){var m=document.getElementById('fabM'),b=$('bPaper');if(!m||!b)return;var g=document.createElement('button');g.id='bGen';g.textContent='🎲 Generated practice';m.insertBefore(g,b.nextSibling);
  g.onclick=function(){if(HSC.loadGenQuestions)HSC.loadGenQuestions('physics');b.onclick();var sel=view.querySelector('select');if(sel)sel.value='gen';if(!Object.keys(byId).some(function(k){return byId[k]._gen}))H.el('p',{'class':'note'},view,'Generated questions are still loading or are unavailable offline. Reopen this in a moment.')}})();
 $('bWeak').onclick=function(){
  closeAll();var ids=Object.keys(log).filter(function(k){return log[k]>1&&byId[k]});
  if(!ids.length){view.innerHTML='';H.el('h1',{'class':'page'},view,'Weak spots');H.el('p',{'class':'note'},view,'Nothing logged yet. Open a Quick Check, show the solution, then self-mark Partial or Missed — those dot points are collected here.');return}
  var nowT=Date.now();var list=ids.map(function(k){return byId[k]}).sort(function(a,b){var da=srs[a.id]&&srs[a.id].due<=nowT?0:1,db=srs[b.id]&&srs[b.id].due<=nowT?0:1;return da-db||log[b.id]-log[a.id]});
  var dueN=list.filter(function(p){return srs[p.id]&&srs[p.id].due<=nowT}).length;showPaper(list,'Review weak spots ('+list.length+(dueN?', '+dueN+' due today':'')+')');
  var w=view.querySelector('.paper');var d=H.el('div',{'class':'noprint note'},w,'Jump to the lesson: ');list.filter(function(p){return !p._local}).forEach(function(p){var a=H.el('a',{href:'#'+p.id},d,p.title+' ');a.style.marginRight='10px'});
 };
 window.HSCX={byId:byId,showPaper:showPaper,locAll:locAll,log:log,hist:function(){return hist},srs:function(){return srs},closeAll:closeAll,view:view,reindex:reindexLocal};
})();
