(function(){
  var H = window.HSC.H;
  var BG = '#0f141d';
  var SUBD = '₀₁₂₃₄₅₆₇₈₉';
  function sb(n){ return String(n).split('').map(function(c){ return SUBD[+c]; }).join(''); }
  var STEM = ['meth','eth','prop','but','pent','hex','hept','oct'];
  function S(x){ return '<sub>'+x+'</sub>'; }
  function mfHTML(o){ var out=''; ['C','H','Br','Cl','F','I','N','O'].forEach(function(k){ if (o[k]>0) out += k + (o[k]>1? S(o[k]) : ''); }); return out; }
  function molarMass(o){ var m = {C:12.01,H:1.008,O:16.00,N:14.01,Cl:35.45,Br:79.90,F:19.00,I:126.9}; var t=0; for (var k in o) t += (m[k]||0)*o[k]; return t; }
  function cmp(a,b){ for (var i=0;i<Math.max(a.length,b.length);i++){ var x=a[i]==null?-1:a[i], y=b[i]==null?-1:b[i]; if (x!==y) return x-y; } return 0; }
  function bgRect(s,w,h){ H.svgEl(s,'rect',{x:0,y:0,width:w,height:h,fill:BG}); }
  function txt(g,x,y,t,col,size,anchor,weight){ return H.svgEl(g,'text',{x:x,y:y,fill:col||H.colors.fg,'font-size':size||13,'text-anchor':anchor||'start','font-weight':weight||400}, t); }

  /* ---------- skeletal / labelled zigzag drawer ---------- */
  function skel(g, o){
    var col = H.colors;
    var labels = o.chain || []; var n = o.chain ? o.chain.length : o.n;
    var s = o.s||1, dx=(o.dx||46)*s, dy=(o.dy||26)*s, L=(o.L||50)*s, fs=(o.fs||15)*s;
    var x0 = o.cx!=null ? o.cx-(n-1)*dx/2 : o.x, y0 = o.y;
    function P(i){ return [x0+i*dx, y0+((i%2+2)%2 ? -dy/2 : dy/2)]; }
    var bonds = o.bonds||{}, subs = o.subs||[], i;
    var val = []; for (i=0;i<n;i++) val[i]=0;
    for (i=0;i<n-1;i++){ var ord = bonds[i]||1; val[i]+=ord; val[i+1]+=ord; }
    subs.forEach(function(q){ val[q.at] += q.dbl?2:1; });
    var lay = H.svgEl(g,'g',{}), top = H.svgEl(g,'g',{});
    function line(a,b,c,w){ H.svgEl(lay,'line',{x1:a[0],y1:a[1],x2:b[0],y2:b[1],stroke:c,'stroke-width':w||2.4,'stroke-linecap':'round'}); }
    function multi(a,b,ord,c){
      if (ord===1){ line(a,b,c); return; }
      var ux=b[0]-a[0], uy=b[1]-a[1], l=Math.sqrt(ux*ux+uy*uy)||1, px=-uy/l, py=ux/l;
      (ord===2?[-2.7,2.7]:[-4.4,0,4.4]).forEach(function(d){ line([a[0]+px*d*s,a[1]+py*d*s],[b[0]+px*d*s,b[1]+py*d*s],c,1.9); });
    }
    function label(p,t,c){ var w=t.length*fs*0.56+6; H.svgEl(top,'rect',{x:p[0]-w/2,y:p[1]-fs*0.7,width:w,height:fs*1.35,rx:4,fill:BG}); H.svgEl(top,'text',{x:p[0],y:p[1]+fs*0.36,fill:c,'font-size':fs,'font-weight':600,'text-anchor':'middle'}, t); }
    function outv(at){ if (n===1) return [0,-1]; return ((at%2+2)%2) ? [0,-1] : [0,1]; }
    function dir(q){
      var d;
      if (q.dir==='in'){ var o2=outv(q.at); d=[-o2[0],-o2[1]]; }
      else if (q.dir==='end'){
        if (n===1) d=[1,0];
        else { var a=P(q.at), b = q.at===0 ? P(-1) : P(n); var vx=b[0]-a[0], vy=b[1]-a[1], l=Math.sqrt(vx*vx+vy*vy); d=[vx/l,vy/l]; }
      }
      else if (q.dir==='left') d=[-1,0];
      else if (q.dir==='right') d=[1,0];
      else d = outv(q.at);
      if (q.rot){ var r=q.rot*Math.PI/180; d=[d[0]*Math.cos(r)-d[1]*Math.sin(r), d[0]*Math.sin(r)+d[1]*Math.cos(r)]; }
      return d;
    }
    for (i=0;i<n-1;i++){ var od = bonds[i]||1; multi(P(i),P(i+1),od, od>1 ? (o.bcol||col.c1) : (o.ccol||col.fg)); }
    subs.forEach(function(q){
      var p=P(q.at), d=dir(q), e=[p[0]+d[0]*L, p[1]+d[1]*L], c=q.col||col.c2;
      multi(p,e,q.dbl?2:1,c);
      var endp = e;
      if (q.len===2){ var r=(q.r2||60)*Math.PI/180; var d2=[d[0]*Math.cos(r)-d[1]*Math.sin(r), d[0]*Math.sin(r)+d[1]*Math.cos(r)]; endp=[e[0]+d2[0]*L, e[1]+d2[1]*L]; line(e,endp,c); }
      if (q.label) label(endp,q.label,c);
    });
    for (i=0;i<n;i++){
      if (labels[i]) label(P(i), labels[i], o.hcol||col.c3);
      else if (n===1 || o.labelAll){ var k=4-val[i]; label(P(i),'C'+(k>0?'H'+(k>1?sb(k):''):''), o.ccol||col.fg); }
      if (o.nums && o.nums[i]!=null){ var ov=outv(i); txt(top,P(i)[0]-ov[0]*17*s+ (i===0&&n>1?-6:0), P(i)[1]-ov[1]*17*s+4, String(o.nums[i]), col.c5, 11*s, 'middle', 600); }
    }
    return {P:P, val:val};
  }

  /* condensed group text */
  function cgroup(k, G, pos, n){
    var hs = k>0 ? 'H'+(k>1?S(k):'') : '';
    if (!G) return 'C'+hs;
    if (n===1) return 'C'+hs+G[0];
    if (pos==='L') return (G[1]||G[0])+'C'+hs;
    if (pos==='R') return 'C'+hs+G[0];
    return 'C'+hs+'('+G[0]+')';
  }

  /* ---------- hydrocarbon namer ---------- */
  function nameHC(n, bt, bp, subs){
    var best=null;
    [0,1].forEach(function(r){
      var bl = bt>1 ? (r? n-bp : bp) : 0;
      var ss = subs.map(function(q){ return {p: r? n+1-q.p : q.p, nm:q.nm}; });
      var locs = ss.map(function(x){return x.p;}).sort(function(a,b){return a-b;});
      var alpha = ss.slice().sort(function(a,b){ return a.nm<b.nm?-1:a.nm>b.nm?1:a.p-b.p; }).map(function(x){return x.p;});
      var key=[bl].concat(locs, alpha);
      if (!best || cmp(key,best.key)<0) best={key:key,r:r,ss:ss,bl:bl};
    });
    var groups={}; best.ss.forEach(function(q){ (groups[q.nm]=groups[q.nm]||[]).push(q.p); });
    var pre = Object.keys(groups).sort().map(function(k){ var l=groups[k].sort(function(a,b){return a-b;}); return l.join(',')+'-'+(['','di','tri','tetra'][l.length-1])+k; }).join('-');
    var stem=STEM[n-1], root;
    if (bt===1) root=stem+'ane';
    else { var suf = bt===2?'ene':'yne'; if (n===2) root='eth'+suf; else if (n===3 && !subs.length) root='prop'+suf; else root=stem+'-'+best.bl+'-'+suf; }
    return {name: pre+root, r:best.r};
  }

  function vlab(root){ return H.el('div',{style:{fontSize:'13px',color:'var(--muted)',margin:'4px 0'}}, root); }

  /* ===== Card visuals ===== */

  // 1. hydrocarbon builder
  function visHC(root){
    var s=H.svg(root,720,300); var g=H.svgEl(s,'g');
    var c=H.controls(root);
    var st={n:5,bt:2,bp:2,m1:3,m2:0,et:0};
    var sN=H.slider(c,{label:'Chain length',min:1,max:8,step:1,value:5,fmt:function(v){return v+' C';},onInput:function(v){st.n=v;draw();}});
    H.toggle(c,{label:'Series',options:[{value:1,label:'alkane'},{value:2,label:'alk<span class="v1">ene</span>'},{value:3,label:'alk<span class="v1">yne</span>'}],value:2,onChange:function(v){st.bt=v;draw();}});
    H.slider(c,{label:'<span class="v1">Multiple bond</span> at C',min:1,max:7,step:1,value:2,color:H.colors.c1,onInput:function(v){st.bp=v;draw();}});
    var nf=function(v){return v===0?'none':'C'+v;};
    H.slider(c,{label:'<span class="v2">Methyl</span> 1 at',min:0,max:8,step:1,value:3,fmt:nf,color:H.colors.c2,onInput:function(v){st.m1=v;draw();}});
    H.slider(c,{label:'<span class="v2">Methyl</span> 2 at',min:0,max:8,step:1,value:0,fmt:nf,color:H.colors.c2,onInput:function(v){st.m2=v;draw();}});
    H.slider(c,{label:'<span class="v6">Ethyl</span> at',min:0,max:8,step:1,value:0,fmt:nf,color:H.colors.c6,onInput:function(v){st.et=v;draw();}});
    var ro=H.readout(root);
    function draw(){
      H.clear(g); bgRect(g,720,300);
      var n=st.n, bt = n<2?1:st.bt, bp=Math.min(st.bp,n-1), err=[];
      var subs=[], spec=[];
      [['m1','methyl'],['m2','methyl'],['et','ethyl']].forEach(function(a){
        var p=st[a[0]]; if (!p) return;
        if (a[1]==='methyl' && (p<2||p>n-1)){ err.push('Methyl on C'+p+' is not allowed: on an end carbon (or off the chain) it just lengthens the main chain.'); return; }
        if (a[1]==='ethyl' && (p<3||p>n-2)){ err.push('Ethyl on C'+p+' would create a longer chain — the longest chain must be the parent.'); return; }
        subs.push({p:p,nm:a[1]});
      });
      var bonds={}; if (bt>1) bonds[bp-1]=bt;
      var cnt={}; subs.forEach(function(q){ cnt[q.p]=(cnt[q.p]||0)+1; });
      subs.forEach(function(q){
        var k = cnt[q.p]; var first = !q._done; var dirs = spec.filter(function(z){return z.at===q.p-1;}).length;
        spec.push({at:q.p-1, len:q.nm==='ethyl'?2:1, col:q.nm==='ethyl'?H.colors.c6:H.colors.c2, dir: dirs===0?'out':'in'});
      });
      var dxs = n>6?56:64;
      var res = skel(g,{n:n,bonds:bonds,subs:spec,cx:360,y:150,dx:dxs,dy:34,L:50});
      res.val.forEach(function(v,i){ if (v>4) err.push('C'+(i+1)+' would have '+v+' bonds — carbon can only form 4.'); });
      var nm = nameHC(n,bt,bp,subs);
      var nums=[]; for (var i=0;i<n;i++) nums[i]= nm.r? n-i : i+1;
      for (i=0;i<n;i++){ var p=res.P(i); var up = (i%2)?1:0; txt(g,p[0],p[1]+(up?28:-18),'C'+nums[i],H.colors.c5,11,'middle',600); }
      txt(g,20,26,'IUPAC numbering (yellow) '+(nm.r?'runs right → left: gives the lower locants':'runs left → right'),H.colors.muted,12);
      var C = n + subs.reduce(function(a,q){return a+(q.nm==='ethyl'?2:1);},0), Hn = 2*C+2-2*(bt-1);
      var cond=[]; for (i=0;i<n;i++){ var k=4-res.val[i]; var m=subs.filter(function(q){return q.p===i+1&&q.nm==='methyl';}).length, e=subs.filter(function(q){return q.p===i+1&&q.nm==='ethyl';}).length;
        var gtxt='C'+(k>0?'H'+(k>1?S(k):''):'')+(m===1?'(CH'+S(3)+')':m===2?'(CH'+S(3)+')'+S(2):'')+(e?'(C'+S(2)+'H'+S(5)+')':'');
        cond.push(gtxt); if (i<n-1) cond.push(bonds[i]===2?'=':bonds[i]===3?'≡':''); }
      if (err.length){ ro.innerHTML='<b style="color:var(--bad)">Not a valid structure:</b> '+err.join(' '); return; }
      ro.innerHTML='<b style="font-size:17px">'+nm.name+'</b><br>Molecular formula: <b>'+mfHTML({C:C,H:Hn})+'</b> &nbsp;·&nbsp; condensed: '+cond.join('')+' &nbsp;·&nbsp; general formula: C<sub>n</sub>H<sub>'+(bt===1?'2n+2':bt===2?'2n':'2n−2')+'</sub>';
    }
    draw();
  }

  // 2. O-containing functional groups
  function visO(root){
    var s=H.svg(root,720,280); var g=H.svgEl(s,'g'); var c=H.controls(root);
    var st={cls:'ol',n:4,p:2,me:false};
    H.toggle(c,{label:'Class',options:[{value:'ol',label:'alcohol'},{value:'al',label:'aldehyde'},{value:'one',label:'ketone'},{value:'oic',label:'carboxylic acid'}],value:'ol',onChange:function(v){st.cls=v;draw();}});
    H.slider(c,{label:'Chain length',min:1,max:8,step:1,value:4,fmt:function(v){return v+' C';},onInput:function(v){st.n=v;draw();}});
    H.slider(c,{label:'<span class="v3">Group</span> at C',min:1,max:8,step:1,value:2,color:H.colors.c3,onInput:function(v){st.p=v;draw();}});
    H.toggle(c,{label:'<span class="v2">Methyl</span> on the C–OH carbon',options:[{value:false,label:'no'},{value:true,label:'yes'}],value:false,onChange:function(v){st.me=v;draw();}});
    var ro=H.readout(root);
    function draw(){
      H.clear(g); bgRect(g,720,280);
      var n=st.n, cls=st.cls, p=Math.min(st.p,n), subs=[], name, cond=[], info='', O=1, dbe=0, Cn=n, nums=[], i, err='';
      var stem=STEM[n-1];
      if (cls==='ol'){
        var at=p-1, term=(at===0||at===n-1);
        subs.push({at:at,label:'OH',col:H.colors.c3,dir:(n>1&&term)?'end':'out'});
        var me = st.me && !term;
        if (st.me && term) err='Methyl on an end carbon just extends the chain — move the OH to an inner carbon to make a tertiary alcohol.';
        if (me){ subs.push({at:at,col:H.colors.c2,dir:'in'}); Cn++; }
        var loc=Math.min(p,n+1-p), r = (n+1-p)<p;
        name = n===1?'methanol': n===2?'ethanol': (me? loc+'-methyl':'')+stem+'an-'+loc+'-ol';
        var nb = (n>1?(term?1:2):0)+(me?1:0);
        info = 'Classification: <b>'+(nb===3?'tertiary (3°)':nb===2?'secondary (2°)':'primary (1°)')+'</b> — the C bearing OH is bonded to '+nb+' other C atom'+(nb===1?'':'s');
        for (i=0;i<n;i++) nums[i]= r? n-i : i+1;
      } else if (cls==='al'){
        subs.push({at:n-1,label:'O',dbl:true,col:H.colors.c3,dir:n===1?'right':'end'}); dbe=1;
        name = stem+'anal'; info='Aldehyde: C=O on the <b>end</b> carbon (always C1, so no locant).';
        for (i=0;i<n;i++) nums[i]=n-i;
      } else if (cls==='one'){
        if (n<3){ err='A ketone needs at least 3 C — the C=O must be on an inner carbon.'; }
        else {
          var pp=H.clamp(p,2,n-1); subs.push({at:pp-1,label:'O',dbl:true,col:H.colors.c3,dir:'out'}); dbe=1;
          var l2=Math.min(pp,n+1-pp), r2=(n+1-pp)<pp;
          name = n===3?'propanone': n===4?'butanone (butan-2-one)': stem+'an-'+l2+'-one';
          info='Ketone: C=O on an <b>inner</b> carbon (bonded to two C).';
          for (i=0;i<n;i++) nums[i]= r2? n-i : i+1;
        }
      } else {
        subs.push({at:n-1,label:'O',dbl:true,col:H.colors.c3,dir:'out'}); subs.push({at:n-1,label:'OH',col:H.colors.c3,dir:n===1?'right':'end'}); dbe=1; O=2;
        name = stem+'anoic acid'; info='Carboxylic acid: –COOH on C1 (end carbon), so no locant.';
        for (i=0;i<n;i++) nums[i]=n-i;
      }
      if (err){ ro.innerHTML='<b style="color:var(--bad)">'+err+'</b>'; skel(g,{n:n,cx:360,y:150,dx:60,dy:34}); return; }
      var res=skel(g,{n:n,subs:subs,cx:330,y:150,dx:60,dy:34,L:48,nums:nums});
      for (i=0;i<n;i++){ var k=4-res.val[i]; var G=null; var pos = n===1?'R': i===0?'L': i===n-1?'R':'M';
        subs.filter(function(q){return q.at===i;}).forEach(function(q){ G=G||[]; });
        var t;
        if (cls==='ol' && i===p-1){ t = (st.me && pos==='M') ? 'C(CH'+S(3)+')(OH)' : cgroup(k,['OH','HO'],pos,n); }
        else if (cls==='al' && i===n-1){ t = n===1?'HCHO':'CHO'; }
        else if (cls==='one' && subs.length && i===subs[0].at){ t='CO'; }
        else if (cls==='oic' && i===n-1){ t = n===1?'HCOOH':'COOH'; }
        else t=cgroup(k,null,pos,n);
        cond.push(t);
      }
      var Hn=2*Cn+2-2*dbe;
      txt(g,20,26,'Locants (yellow) number from the end that gives the functional group the lowest number',H.colors.muted,12);
      ro.innerHTML='<b style="font-size:17px">'+name+'</b><br>'+mfHTML({C:Cn,H:Hn,O:O})+' &nbsp;·&nbsp; '+cond.join('')+'<br>'+info;
    }
    draw();
  }

  // 3. N and halogen groups
  function visNX(root){
    var s=H.svg(root,720,280); var g=H.svgEl(s,'g'); var c=H.controls(root);
    var st={cls:'halo',n:3,p:2,X:'Cl',di:false};
    H.toggle(c,{label:'Class',options:[{value:'amine',label:'amine'},{value:'amide',label:'amide'},{value:'halo',label:'haloalkane'}],value:'halo',onChange:function(v){st.cls=v;draw();}});
    H.slider(c,{label:'Chain length',min:1,max:8,step:1,value:3,fmt:function(v){return v+' C';},onInput:function(v){st.n=v;draw();}});
    H.slider(c,{label:'<span class="v3">Group</span> at C',min:1,max:8,step:1,value:2,color:H.colors.c3,onInput:function(v){st.p=v;draw();}});
    H.toggle(c,{label:'Halogen',options:['F','Cl','Br','I'],value:'Cl',onChange:function(v){st.X=v;draw();}});
    H.toggle(c,{label:'2nd halogen on next C',options:[{value:false,label:'no'},{value:true,label:'yes'}],value:false,onChange:function(v){st.di=v;draw();}});
    var ro=H.readout(root);
    var XN={F:'fluoro',Cl:'chloro',Br:'bromo',I:'iodo'};
    function draw(){
      H.clear(g); bgRect(g,720,280);
      var n=st.n, p=Math.min(st.p,n), subs=[], name, info='', nums=[], i, f={C:n}, stem=STEM[n-1], cond=[];
      if (st.cls==='amine'){
        var at=p-1, term=(at===0||at===n-1);
        subs.push({at:at,label:'NH₂',col:H.colors.c4,dir:(n>1&&term)?'end':'out'});
        var loc=Math.min(p,n+1-p), r=(n+1-p)<p;
        name = n===1?'methanamine': n===2?'ethanamine': stem+'an-'+loc+'-amine';
        f.H=2*n+3; f.N=1; info='Amine: –NH<sub>2</sub> replaces an H on the chain. Suffix <b>-amine</b>, locant = carbon bearing N.';
        for (i=0;i<n;i++){ nums[i]= r? n-i : i+1; }
        for (i=0;i<n;i++){ var pos=n===1?'R':i===0?'L':i===n-1?'R':'M'; cond.push(cgroup(3-(i>0&&i<n-1?1:0)-(n===1?-1:0)-(i===at?1:0), i===at?['NH'+S(2),'H'+S(2)+'N']:null, pos, n)); }
      } else if (st.cls==='amide'){
        subs.push({at:n-1,label:'O',dbl:true,col:H.colors.c4,dir:'out'}); subs.push({at:n-1,label:'NH₂',col:H.colors.c4,dir:n===1?'right':'end'});
        name = stem+'anamide'; f.H=2*n+1; f.N=1; f.O=1; info='Amide: –CONH<sub>2</sub> on C1 (end carbon) — suffix <b>-amide</b>, no locant.';
        for (i=0;i<n;i++) nums[i]=n-i;
        for (i=0;i<n;i++){ var pos2=n===1?'R':i===0?'L':i===n-1?'R':'M'; cond.push(i===n-1?(n===1?'HCONH'+S(2):'CONH'+S(2)):cgroup(i===0?3:2,null,pos2,n)); }
      } else {
        var two = st.di && p<n; var lst=[p]; if (two) lst.push(p+1);
        if (st.di && p>=n) info='(No next carbon for a 2nd halogen — move the group left.) ';
        lst.forEach(function(q){ var a=q-1, tm=(a===0||a===n-1); subs.push({at:a,label:st.X,col:H.colors.c3,dir:(n>1&&tm)?'end':'out'}); });
        var fw=lst.slice(), rv=lst.map(function(q){return n+1-q;}).sort(function(a,b){return a-b;});
        var r2 = cmp(rv,fw)<0, use=r2?rv:fw;
        var pre = (lst.length===2?use.join(',')+'-di':(n<=2?'':use[0]+'-'))+XN[st.X];
        name = pre + stem + 'ane';
        if (n<=2 && lst.length===1) name = XN[st.X]+stem+'ane';
        f.H=2*n+2-lst.length; f[st.X]=lst.length;
        var nb = n===1?0:((p===1||p===n)?1:2);
        info += 'Halogen = prefix (<b>'+XN[st.X]+'</b>). The C–'+st.X+' carbon is bonded to '+nb+' other C → '+(nb===2?'secondary':'primary')+' haloalkane.';
        for (i=0;i<n;i++) nums[i]= r2? n-i : i+1;
        for (i=0;i<n;i++){ var pos3=n===1?'R':i===0?'L':i===n-1?'R':'M'; var has=lst.indexOf(i+1)>=0; var k=4-(n===1?0:(i===0||i===n-1)?1:2)-(has?1:0); cond.push(cgroup(k,has?[st.X]:null,pos3,n)); }
      }
      skel(g,{n:n,subs:subs,cx:330,y:150,dx:60,dy:34,L:48,nums:nums});
      txt(g,20,26,'Locants in yellow',H.colors.muted,12);
      ro.innerHTML='<b style="font-size:17px">'+name+'</b><br>'+mfHTML(f)+' &nbsp;·&nbsp; '+cond.join('')+'<br>'+info;
    }
    draw();
  }

  // 4. isomer explorer
  var ISO = {
    C5H12:[{nm:'pentane',g:'ane',sk:'a',sp:{n:5}},{nm:'2-methylbutane',g:'ane',sk:'b',sp:{n:4,subs:[{at:1}]}},{nm:'2,2-dimethylpropane',g:'ane',sk:'c',sp:{n:3,subs:[{at:1},{at:1,dir:'in'}]}}],
    C4H8:[{nm:'but-1-ene',g:'ene',sk:'a',sp:{n:4,bonds:{0:2}}},{nm:'but-2-ene',g:'ene',sk:'a',sp:{n:4,bonds:{1:2}}},{nm:'methylpropene',g:'ene',sk:'b',sp:{n:3,bonds:{0:2},subs:[{at:1}]}},{nm:'cyclobutane',g:'ring',sk:'r',ring:4}],
    C3H8O:[{nm:'propan-1-ol',g:'ol',sk:'a',sp:{n:3,subs:[{at:2,label:'OH',dir:'end',c3:1}]}},{nm:'propan-2-ol',g:'ol',sk:'a',sp:{n:3,subs:[{at:1,label:'OH',c3:1}]}},{nm:'methoxyethane (ether)',g:'ether',sk:'e',sp:{chain:['','O','','']}}],
    C3H6O:[{nm:'propanal',g:'al',sk:'a',sp:{n:3,subs:[{at:2,label:'O',dbl:true,dir:'end',c3:1}]}},{nm:'propanone',g:'one',sk:'a',sp:{n:3,subs:[{at:1,label:'O',dbl:true,c3:1}]}}]
  };
  function visIso(root){
    var s=H.svg(root,720,300); var g=H.svgEl(s,'g'); var c=H.controls(root);
    var set='C4H8', ref=0;
    var tg=H.toggle(c,{label:'Molecular formula',options:[{value:'C5H12',label:'C₅H₁₂'},{value:'C4H8',label:'C₄H₈'},{value:'C3H8O',label:'C₃H₈O'},{value:'C3H6O',label:'C₃H₆O'}],value:'C4H8',onChange:function(v){set=v;ref=0;draw();}});
    var ctl=H.el('div',{'class':'ctl'},c); H.el('label',null,ctl,'Click a molecule to make it the reference');
    var ro=H.readout(root);
    function rel(a,b){ if (a===b) return ['reference',H.colors.fg]; if (a.g!==b.g) return ['functional group isomer',H.colors.c3]; if (a.sk!==b.sk) return ['chain isomer',H.colors.c2]; return ['position isomer',H.colors.c1]; }
    function draw(){
      H.clear(g); bgRect(g,720,300);
      var L=ISO[set], w=720/L.length;
      L.forEach(function(m,i){
        var cx=w*i+w/2, gg=H.svgEl(g,'g',{style:'cursor:pointer'});
        H.svgEl(gg,'rect',{x:w*i+8,y:40,width:w-16,height:230,rx:12,fill: i===ref?'#1a2433':'#121a26',stroke:i===ref?H.colors.c5:H.colors.line,'stroke-width':i===ref?2:1});
        if (m.ring){ var r=32; H.svgEl(gg,'rect',{x:cx-r,y:130-r,width:2*r,height:2*r,fill:'none',stroke:H.colors.fg,'stroke-width':2.4}); }
        else { var sp=JSON.parse(JSON.stringify(m.sp)); (sp.subs||[]).forEach(function(q){ q.col = q.c3?H.colors.c3:H.colors.c2; }); sp.cx=cx; sp.y=135; sp.s=0.78; sp.hcol=H.colors.c3; skel(gg,sp); }
        txt(gg,cx,205,m.nm,H.colors.fg,13,'middle',600);
        var rr=rel(L[ref],m); txt(gg,cx,232,rr[0],rr[1],12,'middle',600);
        gg.addEventListener('click',function(){ ref=i; draw(); });
      });
      txt(g,360,24,'All structures share the formula '+set.replace(/(\d+)/g,function(d){return sb(d);}),H.colors.muted,13,'middle');
      ro.innerHTML='Same molecular formula, different structure. <span style="color:var(--c2)">Chain</span>: different carbon skeleton · <span style="color:var(--c1)">Position</span>: same skeleton &amp; group, group/bond moved · <span style="color:var(--c3)">Functional group</span>: different homologous series.';
    }
    draw();
  }

  // full structural formula chain
  function fullChain(g, n, ord, cx, y, sp){
    var col=H.colors, x0=cx-(n-1)*sp/2, r=40;
    function at(x,yy,t,c){ H.svgEl(g,'rect',{x:x-10,y:yy-11,width:20,height:22,rx:4,fill:BG}); txt(g,x,yy+6,t,c,17,'middle',700); }
    function ln(x1,y1,x2,y2,c,w){ H.svgEl(g,'line',{x1:x1,y1:y1,x2:x2,y2:y2,stroke:c,'stroke-width':w||2}); }
    var i;
    for (i=0;i<n-1;i++){ var o = i===0?ord:1, xa=x0+i*sp, xb=x0+(i+1)*sp;
      if (o===1) ln(xa,y,xb,y,col.fg2); else (o===2?[-3,3]:[-5,0,5]).forEach(function(d){ ln(xa,y+d,xb,y+d,col.c1); }); }
    for (i=0;i<n;i++){
      var x=x0+i*sp, b=(i>0?(i===1?ord:1):0)+(i<n-1?(i===0?ord:1):0), h=4-b, slots;
      if (n===1) slots=['u','d','l','r'];
      else if (i===0) slots = h===3?['l','u','d']:h===2?['u','d']:['l'];
      else if (i===n-1) slots = h===3?['r','u','d']:h===2?['u','d']:['r'];
      else slots = h===2?['u','d']:h===1?['u']:[];
      slots.slice(0,h).forEach(function(sl){ var hx=x+(sl==='l'?-r:sl==='r'?r:0), hy=y+(sl==='u'?-r:sl==='d'?r:0); ln(x,y,hx,hy,col.fg2,1.6); at(hx,hy,'H',col.muted); });
      at(x,y,'C', (ord>1 && i<2 && n>1)?col.c1:col.fg);
    }
  }

  // 5. homologous series
  function visHom(root){
    var s=H.svg(root,720,260); var g=H.svgEl(s,'g'); var c=H.controls(root);
    var st={ser:1,n:4};
    H.toggle(c,{label:'Homologous series',options:[{value:1,label:'alkanes'},{value:2,label:'alkenes'},{value:3,label:'alkynes'}],value:1,onChange:function(v){st.ser=v;draw();}});
    H.slider(c,{label:'Number of C (<span class="v2">n</span>)',min:1,max:8,step:1,value:4,color:H.colors.c2,onInput:function(v){st.n=v;draw();}});
    var ro=H.readout(root);
    function draw(){
      H.clear(g); bgRect(g,720,260);
      var n=st.n, o=st.ser; if (o>1 && n<2) n=2;
      fullChain(g,n,o,360,130,n>6?78:86);
      var Hn = o===1?2*n+2:o===2?2*n:2*n-2;
      var nm = o===1? STEM[n-1]+'ane' : (n===2?'eth':n===3?'prop':STEM[n-1]+'-1-')+(o===2?'ene':'yne');
      var gen = o===1?'2n+2':o===2?'2n':'2n−2';
      txt(g,20,26,'Full structural formula — every atom and bond shown',H.colors.muted,12);
      var cond='';
      if (n===1) cond='CH'+S(4); else { for (var i=0;i<n;i++){ var b=(i>0?(i===1?o:1):0)+(i<n-1?(i===0?o:1):0), h=4-b; cond+='C'+(h? 'H'+(h>1?S(h):''):''); if (i===0) cond+= o===2?'=':o===3?'≡':''; } }
      ro.innerHTML='<b style="font-size:17px">'+nm+'</b> &nbsp; '+mfHTML({C:n,H:Hn})+' &nbsp;·&nbsp; general formula C<sub><span class="v2">n</span></sub>H<sub>'+gen+'</sub> &nbsp;·&nbsp; condensed: '+cond+'<br>Functional group: '+(o===1?'none (only C–C and C–H single bonds; saturated)':o===2?'<span class="v1">C=C</span> double bond (unsaturated)':'<span class="v1">C≡C</span> triple bond (unsaturated)')+' &nbsp;·&nbsp; M = '+molarMass({C:n,H:Hn}).toFixed(2)+' g mol<sup>−1</sup> &nbsp;·&nbsp; each member differs by –CH<sub>2</sub>– (14.03 g mol<sup>−1</sup>)';
    }
    draw();
  }

  var BP = { ane:[-162,-89,-42,-0.5,36,69,98,126], ene:[null,-104,-48,-6.3,30,63,94,121], yne:[null,-84,-23,8,40,71,100,126] };

  // 6. virtual lab
  function visLab(root){
    var s=H.svg(root,720,340); var g=H.svgEl(s,'g'); var c=H.controls(root);
    var comps=[['pentane',36],['hexane',69],['hex-1-ene',63],['hex-1-yne',71],['heptane',98],['octane',126]];
    var st={ci:1,T:25,d:1};
    H.toggle(c,{label:'Sample',options:comps.map(function(x,i){return {value:i,label:x[0]};}),value:1,onChange:function(v){st.ci=v;st.d=1;}});
    H.slider(c,{label:'Bath temperature <span class="v2">T</span>',min:20,max:140,step:1,value:25,unit:'°C',color:H.colors.c2,onInput:function(v){st.T=v;st.d=1;}});
    var ro=H.readout(root); var bub=[]; for (var i=0;i<14;i++) bub.push({x:Math.random(),y:Math.random(),v:0.5+Math.random()});
    H.loop(root,function(t,dt){
      var cp=comps[st.ci], boil = st.T>=cp[1], oil = st.T>100;
      if (!boil && !st.d) return; st.d=0;
      H.clear(g); bgRect(g,720,340);
      // bath
      H.svgEl(g,'rect',{x:90,y:110,width:220,height:170,rx:10,fill:oil?'#4a3514':'#13314d',stroke:H.colors.line2});
      txt(g,200,318,oil?'oil bath (water cannot exceed 100 °C)':'water bath',oil?H.colors.c5:H.colors.c1,12,'middle');
      // hotplate
      H.svgEl(g,'rect',{x:80,y:282,width:240,height:14,rx:3,fill:'#3a1f1f'});
      // test tube
      H.svgEl(g,'path',{d:'M180,50 L180,240 a20,20 0 0 0 40,0 L220,50',fill:'none',stroke:H.colors.fg2,'stroke-width':2});
      H.svgEl(g,'path',{d:'M182,170 L182,240 a18,18 0 0 0 36,0 L218,170 Z',fill:'#d8e6f5',opacity:0.35});
      if (boil){ bub.forEach(function(b){ b.y-=b.v*dt*0.8; if (b.y<0){ b.y=1; b.x=Math.random(); } H.svgEl(g,'circle',{cx:186+b.x*28,cy:172+b.y*80,r:2.5+b.v*1.5,fill:'none',stroke:'#e8f1ff','stroke-width':1.2}); });
        for (var k=0;k<3;k++){ var yy=150-((t*40+k*35)%100); H.svgEl(g,'circle',{cx:200+Math.sin(t*2+k)*6,cy:yy,r:6,fill:'#9fb3c8',opacity:0.25}); } }
      // thermometer
      H.svgEl(g,'rect',{x:255,y:40,width:12,height:230,rx:6,fill:'#1b2433',stroke:H.colors.line2});
      var th=H.map(st.T,0,150,262,50);
      H.svgEl(g,'rect',{x:258,y:th,width:6,height:262-th,fill:H.colors.c2});
      txt(g,275,th+4,st.T+' °C',H.colors.c2,12,'start',700);
      // scale
      var X=function(v){ return H.map(v,20,140,380,700); };
      H.svgEl(g,'line',{x1:380,y1:250,x2:700,y2:250,stroke:H.colors.line2,'stroke-width':1.5});
      for (var v=20; v<=140; v+=20){ H.svgEl(g,'line',{x1:X(v),y1:250,x2:X(v),y2:255,stroke:H.colors.muted}); txt(g,X(v),270,String(v),H.colors.muted,11,'middle'); }
      txt(g,540,292,'boiling point / °C',H.colors.fg2,12,'middle');
      comps.forEach(function(x,i){ var y=70+i*28, on=i===st.ci, b2=st.T>=x[1];
        H.svgEl(g,'line',{x1:X(x[1]),y1:y+4,x2:X(x[1]),y2:250,stroke:on?H.colors.c5:H.colors.line,'stroke-dasharray':'3 3'});
        H.svgEl(g,'circle',{cx:X(x[1]),cy:y,r:6,fill:b2?H.colors.c4:'#1b2433',stroke:on?H.colors.c5:H.colors.muted,'stroke-width':on?2:1});
        txt(g,X(x[1])+(x[1]>110?-10:10),y+4,x[0]+' '+x[1]+' °C',on?H.colors.fg:H.colors.muted,11,x[1]>110?'end':'start',on?700:400); });
      H.svgEl(g,'line',{x1:X(st.T),y1:50,x2:X(st.T),y2:250,stroke:H.colors.c2,'stroke-width':2});
      txt(g,380,30,'Pink = boiling at this bath temperature',H.colors.muted,12);
      ro.innerHTML = '<b>'+cp[0]+'</b>: b.p. '+cp[1]+' °C → at <span class="v2">T</span> = '+st.T+' °C it is <b>'+(boil?'boiling (liquid → gas)':'liquid')+'</b>. Longer chain → more electrons → stronger dispersion forces → higher b.p.';
    });
  }

  // 7. molecular shapes 3D
  function visShape(root){
    var c=H.controls(root); var st={m:1,spin:true,ang:0.6,tw:0};
    H.toggle(c,{label:'C–C bond',options:[{value:1,label:'single (ethane)'},{value:2,label:'double (ethene)'},{value:3,label:'triple (ethyne)'}],value:1,onChange:function(v){st.m=v;}});
    H.toggle(c,{label:'Spin view',options:[{value:true,label:'on'},{value:false,label:'off'}],value:true,onChange:function(v){st.spin=v;}});
    var cv=H.canvas(root,720,340); var ro=H.readout(root);
    function mol(m,tw){
      var A=[],B=[],i,f;
      if (m===1){ A.push([-0.77,0,0,'C'],[0.77,0,0,'C']);
        for (i=0;i<3;i++){ f=Math.PI/2+i*2*Math.PI/3; A.push([-0.77-0.36,1.03*Math.cos(f),1.03*Math.sin(f),'H']); B.push([0,A.length-1,1]); }
        for (i=0;i<3;i++){ f=Math.PI/2+Math.PI/3+i*2*Math.PI/3+tw; A.push([0.77+0.36,1.03*Math.cos(f),1.03*Math.sin(f),'H']); B.push([1,A.length-1,1]); }
        B.push([0,1,1]); }
      else if (m===2){ A.push([-0.67,0,0,'C'],[0.67,0,0,'C'],[-1.21,0.93,0,'H'],[-1.21,-0.93,0,'H'],[1.21,0.93,0,'H'],[1.21,-0.93,0,'H']); B.push([0,1,2],[0,2,1],[0,3,1],[1,4,1],[1,5,1]); }
      else { A.push([-0.6,0,0,'C'],[0.6,0,0,'C'],[-1.66,0,0,'H'],[1.66,0,0,'H']); B.push([0,1,3],[0,2,1],[1,3,1]); }
      return {A:A,B:B};
    }
    H.loop(root,function(t,dt){
      if (st.spin) st.ang+=dt*0.5; if (st.m===1) st.tw+=dt*0.8;
      var ctx=cv.ctx; cv.clear();
      var M=mol(st.m,st.tw), ca=Math.cos(st.ang), sa=Math.sin(st.ang), tl=0.35, ct=Math.cos(tl), stt=Math.sin(tl), sc=90, ox=220, oy=175;
      var P=M.A.map(function(a){ var x=a[0]*ca+a[2]*sa, z=-a[0]*sa+a[2]*ca, y=a[1]; var y2=y*ct-z*stt, z2=y*stt+z*ct; return {x:ox+x*sc, y:oy-y2*sc, z:z2, e:a[3]}; });
      M.B.forEach(function(b){ var p=P[b[0]], q=P[b[1]]; var dx=q.x-p.x, dy=q.y-p.y, l=Math.sqrt(dx*dx+dy*dy)||1, px=-dy/l, py=dx/l;
        var offs=b[2]===1?[0]:b[2]===2?[-4,4]:[-6,0,6]; ctx.strokeStyle=b[2]>1?H.colors.c1:(p.e==='C'&&q.e==='C'?H.colors.fg2:'#8392a8'); ctx.lineWidth=b[2]>1?3:4;
        offs.forEach(function(o){ ctx.beginPath(); ctx.moveTo(p.x+px*o,p.y+py*o); ctx.lineTo(q.x+px*o,q.y+py*o); ctx.stroke(); }); });
      P.map(function(p,i){return p;}).sort(function(a,b){return a.z-b.z;}).forEach(function(p){
        var r=p.e==='C'?17:11; ctx.beginPath(); ctx.arc(p.x,p.y,r*(1+p.z*0.08),0,Math.PI*2); ctx.fillStyle=p.e==='C'?'#566173':'#e9eef5'; ctx.fill(); ctx.strokeStyle='#0f141d'; ctx.lineWidth=1.5; ctx.stroke();
        ctx.fillStyle=p.e==='C'?'#fff':'#222'; ctx.font='bold 12px system-ui'; ctx.textAlign='center'; ctx.fillText(p.e,p.x,p.y+4); });
      var info = st.m===1?['Tetrahedral','109.5°','4 bonding domains around each C','Free rotation about C–C (right CH₃ twists)']:st.m===2?['Trigonal planar','120°','3 electron domains (C=C counts as one)','No rotation about C=C; all 6 atoms planar']:['Linear','180°','2 electron domains (C≡C counts as one)','All 4 atoms in a straight line'];
      ctx.textAlign='left'; ctx.fillStyle=H.colors.c3; ctx.font='bold 22px system-ui'; ctx.fillText(info[0],440,90);
      ctx.fillStyle=H.colors.c5; ctx.font='bold 34px system-ui'; ctx.fillText(info[1],440,140);
      ctx.fillStyle=H.colors.fg2; ctx.font='13px system-ui'; ctx.fillText('bond angle around each C',440,162); ctx.fillText(info[2],440,200);
      ctx.fillStyle=H.colors.muted; ctx.fillText(info[3],440,222);
      ctx.fillStyle=H.colors.muted; ctx.fillText('C–C length: '+(st.m===1?'154':st.m===2?'134':'120')+' pm',440,262); ctx.fillText('(shorter & stronger as bond order ↑)',440,280);
      ro.innerHTML='VSEPR: electron domains around each carbon repel to be as far apart as possible → <b>'+info[0].toLowerCase()+'</b>, <b style="color:var(--c5)">'+info[1]+'</b>.';
    });
  }

  // 8. bp vs chain length
  function visBP(root){
    var c=H.controls(root); var st={n:5,br:true,ene:false};
    H.slider(c,{label:'Chain length <span class="v2">n</span>',min:1,max:8,step:1,value:5,color:H.colors.c2,onInput:function(v){st.n=v;draw();}});
    H.toggle(c,{label:'Show C₅ branched isomers',options:[{value:true,label:'on'},{value:false,label:'off'}],value:true,onChange:function(v){st.br=v;draw();}});
    H.toggle(c,{label:'Overlay alkenes',options:[{value:false,label:'off'},{value:true,label:'on'}],value:false,onChange:function(v){st.ene=v;draw();}});
    var cv=H.canvas(root,720,360); var ro=H.readout(root);
    function draw(){
      cv.clear(); var ctx=cv.ctx;
      var ax=H.axes(cv,{x0:0,x1:9,y0:-200,y1:150,xlabel:'number of carbon atoms',ylabel:'boiling point / °C',pad:{r:250},xticks:9,yticks:7,xfmt:function(v){return String(Math.round(v));},yfmt:function(v){return String(Math.round(v));}});
      function series(arr,colr){ ctx.strokeStyle=colr; ctx.lineWidth=2; ctx.beginPath(); var f=true; arr.forEach(function(b,i){ if (b==null) return; var x=ax.X(i+1), y=ax.Y(b); if (f){ctx.moveTo(x,y);f=false;} else ctx.lineTo(x,y); }); ctx.stroke();
        arr.forEach(function(b,i){ if (b==null) return; ctx.beginPath(); ctx.arc(ax.X(i+1),ax.Y(b),4,0,7); ctx.fillStyle=colr; ctx.fill(); }); }
      ctx.strokeStyle=H.colors.muted; ctx.setLineDash([4,4]); ctx.beginPath(); ctx.moveTo(ax.X(0),ax.Y(25)); ctx.lineTo(ax.X(9),ax.Y(25)); ctx.stroke(); ctx.setLineDash([]);
      ctx.fillStyle=H.colors.muted; ctx.font='11px system-ui'; ctx.textAlign='left'; ctx.fillText('25 °C (room temp.)',ax.X(0.1),ax.Y(25)-5);
      series(BP.ane,H.colors.c1); if (st.ene) series(BP.ene,H.colors.c6);
      if (st.br){ [[28,'2-methylbutane'],[9.5,'2,2-dimethylpropane']].forEach(function(b,i){ ctx.beginPath(); ctx.arc(ax.X(5),ax.Y(b[0]),5,0,7); ctx.fillStyle=H.colors.c4; ctx.fill(); ctx.fillStyle=H.colors.c4; ctx.textAlign='left'; ctx.fillText(b[1]+' '+b[0]+' °C',ax.X(5)+9,ax.Y(b[0])+(i?12:4)); }); }
      var n=st.n, bp=BP.ane[n-1]; ctx.beginPath(); ctx.arc(ax.X(n),ax.Y(bp),8,0,7); ctx.strokeStyle=H.colors.c5; ctx.lineWidth=2.5; ctx.stroke();
      // molecule panel: two chains with dispersion contacts
      var x0=490, dx=Math.min(28,200/Math.max(1,n-1)); ctx.fillStyle=H.colors.fg2; ctx.font='bold 13px system-ui'; ctx.textAlign='left'; ctx.fillText('Two '+STEM[n-1]+'ane molecules',x0,40);
      [120,200].forEach(function(yb,mi){ ctx.strokeStyle=H.colors.c1; ctx.lineWidth=2.5; ctx.beginPath(); for (var i=0;i<n;i++){ var x=x0+i*dx, y=yb+(i%2?-10:10); if(i===0) ctx.moveTo(x,y); else ctx.lineTo(x,y);} ctx.stroke(); for (i=0;i<n;i++){ ctx.beginPath(); ctx.arc(x0+i*dx,yb+(i%2?-10:10),4,0,7); ctx.fillStyle=H.colors.c1; ctx.fill(); } });
      ctx.strokeStyle=H.colors.c2; ctx.setLineDash([3,3]); ctx.lineWidth=1.5; for (var i=0;i<n;i++){ var x=x0+i*dx; ctx.beginPath(); ctx.moveTo(x,120+(i%2?-10:10)+6); ctx.lineTo(x,200+(i%2?-10:10)-6); ctx.stroke(); } ctx.setLineDash([]);
      ctx.fillStyle=H.colors.c2; ctx.font='12px system-ui'; ctx.fillText(n+' contact point'+(n>1?'s':'')+' (dispersion forces)',x0,240);
      ctx.fillStyle=H.colors.muted; ctx.fillText('Covalent C–C / C–H bonds',x0,270); ctx.fillText('(intramolecular) are NOT',x0,286); ctx.fillText('broken on boiling.',x0,302);
      var e=8*n+2, M=molarMass({C:n,H:2*n+2});
      ro.innerHTML='<b>'+STEM[n-1]+'ane</b>: b.p. <b style="color:var(--c5)">'+bp+' °C</b> ('+(bp<25?'gas':'liquid')+' at 25 °C) · '+e+' electrons · M = '+M.toFixed(2)+' g mol<sup>−1</sup>. Non-polar → only <span class="v2">dispersion forces</span> between molecules; insoluble in water.';
    }
    draw();
  }

  // 9. safety
  var SAFE = {
    hexane:{hz:['FLAMMABLE','HEALTH HAZARD','IRRITANT'],ctl:['Fume hood — volatile, vapour is a neurotoxin','No naked flames (b.p. 69 °C, vapour ignites)','Goggles + nitrile gloves; small volumes'],bin:0},
    cyclohexene:{hz:['FLAMMABLE','IRRITANT'],ctl:['Fume hood; keep stoppered','No naked flames — heat with water bath/hotplate','Goggles + gloves'],bin:0},
    '1-bromobutane':{hz:['FLAMMABLE','IRRITANT','ENVIRONMENT'],ctl:['Fume hood','Gloves — absorbed through skin','Never down the sink (persistent, toxic to aquatic life)'],bin:1},
    'bromine water':{hz:['TOXIC','CORROSIVE'],ctl:['Fume hood — Br₂ vapour is toxic','Goggles + gloves','Reduce excess Br₂ with sodium thiosulfate before disposal'],bin:1},
    ethanol:{hz:['FLAMMABLE','IRRITANT'],ctl:['No naked flames','Goggles','Small volumes; stopper bottles'],bin:0}
  };
  function visSafe(root){
    var s=H.svg(root,720,340); var g=H.svgEl(s,'g'); var c=H.controls(root); var cur='hexane';
    H.toggle(c,{label:'Substance',options:Object.keys(SAFE),value:'hexane',onChange:function(v){cur=v;draw();}});
    var ro=H.readout(root);
    var hzc={'FLAMMABLE':H.colors.c2,'IRRITANT':H.colors.c5,'HEALTH HAZARD':H.colors.c4,'TOXIC':H.colors.c4,'CORROSIVE':H.colors.c6,'ENVIRONMENT':H.colors.c3};
    function draw(){
      H.clear(g); bgRect(g,720,340); var d=SAFE[cur];
      // flask
      H.svgEl(g,'path',{d:'M80,60 L80,120 L40,200 Q35,215 50,215 L150,215 Q165,215 160,200 L120,120 L120,60 Z',fill:'none',stroke:H.colors.fg2,'stroke-width':2});
      H.svgEl(g,'path',{d:'M58,170 L142,170 L160,203 Q162,213 150,213 L50,213 Q38,213 42,203 Z',fill:cur==='bromine water'?'#c8651b':'#9fc5ff',opacity:0.45});
      txt(g,100,240,cur,H.colors.fg,14,'middle',700);
      // pictograms
      d.hz.forEach(function(h,i){ var x=230+i*95, y=70; H.svgEl(g,'path',{d:'M'+x+','+(y-36)+' L'+(x+36)+','+y+' L'+x+','+(y+36)+' L'+(x-36)+','+y+' Z',fill:'#1a1f2a',stroke:'#e5484d','stroke-width':4});
        txt(g,x,y+4,h.length>10?h.split(' ')[0]:h,hzc[h],h.length>9?8.5:10,'middle',700); if (h.length>10) txt(g,x,y+15,h.split(' ')[1],hzc[h],8.5,'middle',700); });
      // controls list
      d.ctl.forEach(function(t,i){ txt(g,200,138+i*20,'✓ '+t,H.colors.fg2,13); });
      // bins
      var bins=['Non-halogenated organic waste','Halogenated organic waste','Sink / general drain'];
      bins.forEach(function(b,i){ var x=60+i*230, y=262, on=i===d.bin, bad=i===2;
        H.svgEl(g,'rect',{x:x,y:y,width:190,height:70,rx:10,fill:on?'#15301f':'#141b27',stroke:on?H.colors.good:bad?H.colors.bad:H.colors.line,'stroke-width':on?2.5:1.2});
        txt(g,x+95,y+30,b,on?H.colors.good:bad?H.colors.bad:H.colors.muted,12,'middle',700);
        txt(g,x+95,y+50,on?'✔ correct container':bad?'✘ never for organics':'',on?H.colors.good:H.colors.bad,11,'middle'); });
      H.arrow(g,100,248,60+d.bin*230+95,258,H.colors.good,2);
      ro.innerHTML='Check the <b>SDS</b> first. Dispose of <b>'+cur+'</b> in the <b style="color:var(--good)">'+bins[d.bin]+'</b> bottle (labelled, lid on, in the fume hood). Organic liquids are never poured down the sink or evaporated in the open.';
    }
    draw();
  }

  // 10. obtaining & using hydrocarbons
  var IMPL = {
    env:'<b>Environmental:</b> CO<sub>2</sub> from combustion → enhanced greenhouse effect/climate change; CO (toxic) and soot from incomplete combustion; SO<sub>2</sub>/NO<sub>x</sub> → acid rain, smog; oil spills & fracking contaminate water and habitats; plastics persist in the environment.',
    eco:'<b>Economic:</b> crude oil/natural gas supply cheap energy and feedstocks (plastics, pharmaceuticals, solvents); export revenue and jobs; but non-renewable, price volatility, costs of extraction, climate damage and carbon pricing; transition investment in renewables.',
    soc:'<b>Sociocultural:</b> mining and pipelines on Country can damage sacred sites and must involve Aboriginal and Torres Strait Islander consent; health impacts on nearby communities; modern transport and lifestyle depend on fuels; intergenerational equity of using a finite resource.'
  };
  function visEnv(root){
    var s=H.svg(root,720,340); var g=H.svgEl(s,'g'); var c=H.controls(root); var st={n:8,mode:'c',imp:'env'};
    H.slider(c,{label:'Alkane fuel (<span class="v2">n</span> carbons)',min:1,max:8,step:1,value:8,color:H.colors.c2,onInput:function(v){st.n=v;draw();}});
    H.toggle(c,{label:'Oxygen supply',options:[{value:'c',label:'plentiful (complete)'},{value:'co',label:'limited (CO)'},{value:'s',label:'very limited (soot)'}],value:'c',onChange:function(v){st.mode=v;draw();}});
    H.toggle(c,{label:'Implications',options:[{value:'env',label:'environmental'},{value:'eco',label:'economic'},{value:'soc',label:'sociocultural'}],value:'env',onChange:function(v){st.imp=v;draw();}});
    var ro=H.readout(root);
    var fr=[['Refinery gas','C1–C4',1,4],['Petrol','C5–C10',5,10],['Kerosene','C10–C16',11,16],['Diesel','C14–C20',17,20],['Lubricating oil','C20–C40',21,40],['Bitumen residue','> C40',41,99]];
    function draw(){
      H.clear(g); bgRect(g,720,340); var n=st.n;
      H.svgEl(g,'rect',{x:60,y:30,width:80,height:270,rx:14,fill:'#141b27',stroke:H.colors.line2});
      txt(g,100,22,'Fractional distillation',H.colors.muted,11,'middle');
      fr.forEach(function(f,i){ var y=50+i*42, on=n>=f[2]&&n<=f[3];
        H.svgEl(g,'line',{x1:60,y1:y+10,x2:140,y2:y+10,stroke:H.colors.line,'stroke-dasharray':'4 3'});
        H.arrow(g,140,y+10,170,y+10,on?H.colors.c2:H.colors.muted,on?2.4:1.2);
        txt(g,176,y+8,f[0],on?H.colors.c2:H.colors.fg2,12,'start',on?700:400); txt(g,176,y+22,f[1],H.colors.muted,10); });
      txt(g,100,318,'hot crude in (~400 °C)',H.colors.c4,10,'middle'); txt(g,30,60,'cool',H.colors.c1,10,'middle'); txt(g,30,290,'hot',H.colors.c4,10,'middle');
      // combustion equation
      var mode=st.mode, o2x2 = mode==='c'?3*n+1: mode==='co'?2*n+1 : n+1, f = (o2x2%2===0)?1:2;
      var cf=[f, o2x2*f/2, n*f, (n+1)*f]; function k(v){ return v===1?'':String(v); }
      var fuel='C'+(n>1?sb(n):'')+'H'+sb(2*n+2), prod = mode==='c'?'CO₂':mode==='co'?'CO':'C';
      txt(g,290,70,'Combustion of '+STEM[n-1]+'ane',H.colors.fg2,13,'start',700);
      txt(g,290,104,k(cf[0])+fuel+' + '+k(cf[1])+'O₂  →  '+k(cf[2])+prod+' + '+k(cf[3])+'H₂O',H.colors.fg,18,'start',700);
      // bars per mole fuel
      var items=[['O₂ used',o2x2/2,H.colors.c1],[prod+' formed',n,mode==='c'?H.colors.c4:mode==='co'?H.colors.c5:H.colors.muted],['H₂O formed',n+1,H.colors.c3]];
      items.forEach(function(it,i){ var y=140+i*34, w=it[1]*14; H.svgEl(g,'rect',{x:400,y:y,width:w,height:22,rx:4,fill:it[2]}); txt(g,392,y+16,it[0],H.colors.fg2,12,'end'); txt(g,406+w,y+16,H.fmt(it[1],3)+' mol',H.colors.fg2,12); });
      txt(g,290,250,'(per mole of fuel)',H.colors.muted,11);
      var M=molarMass({C:n,H:2*n+2}), co2kg=n*44.01/M;
      txt(g,290,285,mode==='c'?('1.00 kg fuel → '+co2kg.toFixed(2)+' kg CO₂ released'):mode==='co'?'CO: colourless, odourless, toxic (binds haemoglobin)':'Soot (C): particulates → respiratory disease, blackens surfaces',mode==='c'?H.colors.c4:H.colors.c5,13,'start',700);
      txt(g,290,308,'Less O₂ → less energy released per mole of fuel',H.colors.muted,11);
      ro.innerHTML=IMPL[st.imp];
    }
    draw();
  }

  // 11. addition: H2 and X2 (+ bromine water test)
  var ALK = { ethene:{n:2,d:0}, propene:{n:3,d:0}, 'but-2-ene':{n:4,d:1} };
  var ANAME = { H2:{ethene:'ethane',propene:'propane','but-2-ene':'butane'}, Cl2:{ethene:'1,2-dichloroethane',propene:'1,2-dichloropropane','but-2-ene':'2,3-dichlorobutane'}, Br2:{ethene:'1,2-dibromoethane',propene:'1,2-dibromopropane','but-2-ene':'2,3-dibromobutane'} };
  function visAdd1(root){
    var s=H.svg(root,720,380); var g=H.svgEl(s,'g'); var c=H.controls(root); var st={a:'propene',r:'Br2',tt:0,go:false,d:1};
    H.toggle(c,{label:'Alkene',options:Object.keys(ALK),value:'propene',onChange:function(v){st.a=v;st.d=1;}});
    H.toggle(c,{label:'Reagent',options:[{value:'H2',label:'H₂'},{value:'Cl2',label:'Cl₂'},{value:'Br2',label:'Br₂'}],value:'Br2',onChange:function(v){st.r=v;st.d=1;}});
    H.button(c,'Add bromine water to both tubes',function(){ st.tt=0; st.go=true; });
    var ro=H.readout(root);
    H.loop(root,function(t,dt){
      if (!st.d && !(st.go && st.tt<1)) return; st.d=0;
      H.clear(g); bgRect(g,720,380);
      var A=ALK[st.a], at=st.r==='H2'?'H':st.r==='Cl2'?'Cl':'Br';
      var bonds={}; bonds[A.d]=2;
      skel(g,{n:A.n,bonds:bonds,cx:120,y:95,dx:44,dy:30,labelAll:true,fs:14});
      txt(g,215,102,'+',H.colors.fg,22,'middle',700);
      txt(g,262,102,at+'–'+at,H.colors.c3,18,'middle',700);
      H.arrow(g,310,95,420,95,H.colors.fg2,2.2);
      txt(g,365,82,st.r==='H2'?'Ni/Pt catalyst, 150 °C':'room temp.',H.colors.c5,11,'middle');
      skel(g,{n:A.n,cx:560,y:95,dx:52,dy:30,labelAll:true,fs:14,subs:[{at:A.d,label:at,col:H.colors.c3},{at:A.d+1,label:at,col:H.colors.c3}],L:42});
      txt(g,560,170,ANAME[st.r][st.a],H.colors.fg,14,'middle',700);
      txt(g,120,170,st.a,H.colors.fg,14,'middle',700);
      H.svgEl(g,'line',{x1:20,y1:195,x2:700,y2:195,stroke:H.colors.line});
      txt(g,20,220,'Bromine-water test (in the dark)',H.colors.fg2,13,'start',700);
      if (st.go) st.tt=Math.min(1,st.tt+dt/1.5);
      var k=st.tt;
      [['hexane (alkane)',0,250],['hex-1-ene (alkene)',1,470]].forEach(function(tb){ var x=tb[2];
        H.svgEl(g,'path',{d:'M'+(x-18)+',240 L'+(x-18)+',340 a18,18 0 0 0 36,0 L'+(x+18)+',240',fill:'none',stroke:H.colors.fg2,'stroke-width':2});
        var colr = !st.go? 'rgba(200,210,230,0.18)' : tb[1]? 'rgba(214,110,30,'+(0.8*(1-k)+0.05)+')' : 'rgba(214,110,30,0.8)';
        H.svgEl(g,'path',{d:'M'+(x-16)+',290 L'+(x-16)+',340 a16,16 0 0 0 32,0 L'+(x+16)+',290 Z',fill:colr});
        txt(g,x,372,tb[0],H.colors.fg2,12,'middle');
        if (st.go && k>0.95) txt(g,x+30,300,tb[1]?'decolourises rapidly':'stays orange (no fast reaction)',tb[1]?H.colors.good:H.colors.c2,12,'start',700);
      });
      ro.innerHTML='Addition: the C=C <span class="v1">π bond</span> breaks and one atom adds to each carbon → saturated product <b>'+ANAME[st.r][st.a]+'</b>. Only one product (both added atoms are the same).';
    });
  }

  // 12. addition: HX and H2O
  var ALK2 = { ethene:{n:2,d:0,sym:true}, propene:{n:3,d:0}, 'but-1-ene':{n:4,d:0}, 'but-2-ene':{n:4,d:1,sym:true} };
  function nm2(a,r,major){
    var X=r==='HCl'?'chloro':'bromo';
    var base={ethene:'eth',propene:'prop','but-1-ene':'but','but-2-ene':'but'}[a];
    if (a==='ethene') return r==='H2O'?'ethanol':X+'ethane';
    var loc = (a==='but-2-ene'||major)?2:1;
    return r==='H2O'? base+'an-'+loc+'-ol' : loc+'-'+X+base+'ane';
  }
  function visAdd2(root){
    var s=H.svg(root,720,330); var g=H.svgEl(s,'g'); var c=H.controls(root); var st={a:'propene',r:'H2O'};
    H.toggle(c,{label:'Alkene',options:Object.keys(ALK2),value:'propene',onChange:function(v){st.a=v;draw();}});
    H.toggle(c,{label:'Reagent',options:[{value:'HCl',label:'HCl'},{value:'HBr',label:'HBr'},{value:'H2O',label:'H₂O'}],value:'H2O',onChange:function(v){st.r=v;draw();}});
    var ro=H.readout(root);
    function draw(){
      H.clear(g); bgRect(g,720,330); var A=ALK2[st.a], X=st.r==='H2O'?'OH':st.r==='HCl'?'Cl':'Br';
      var b={}; b[A.d]=2;
      skel(g,{n:A.n,bonds:b,cx:110,y:150,dx:44,dy:30,labelAll:true,fs:14}); txt(g,110,215,st.a,H.colors.fg,14,'middle',700);
      txt(g,205,157,'+ '+(st.r==='H2O'?'H–OH':'H–'+X),H.colors.c3,17,'start',700);
      H.arrow(g,290,150,380,150,H.colors.fg2,2.2);
      txt(g,335,135,st.r==='H2O'?'dil. H₂SO₄ or H₃PO₄':'room temp.',H.colors.c5,10.5,'middle');
      if (st.r==='H2O') txt(g,335,172,'catalyst, heat',H.colors.c5,10.5,'middle');
      function prod(y, xAt, tag, col){
        var hAt = xAt===A.d? A.d+1 : A.d;
        skel(g,{n:A.n,cx:500,y:y,dx:50,dy:28,labelAll:true,fs:13,L:38,subs:[{at:xAt,label:X,col:H.colors.c3},{at:hAt,label:'H',col:H.colors.c4}]});
        txt(g,605,y-4,tag,col,12,'start',700); txt(g,605,y+14,nm2(st.a,st.r,tag!=='minor'),H.colors.fg,13,'start',700);
      }
      if (A.sym){ prod(150,A.d+1,'only product',H.colors.good); }
      else { prod(80,A.d+1,'major',H.colors.good);
        prod(225,A.d,'minor',H.colors.muted);
        H.svgEl(g,'line',{x1:385,y1:145,x2:415,y2:100,stroke:H.colors.line2}); H.svgEl(g,'line',{x1:385,y1:155,x2:415,y2:205,stroke:H.colors.line2}); }
      txt(g,20,315,A.sym?'Symmetrical alkene → both carbons equivalent → one product.':'Unsymmetrical alkene → two products. Major: H adds to the C=C carbon that already has more H.',H.colors.muted,12);
      ro.innerHTML='<span style="color:var(--c4)">H</span> adds to one carbon of the C=C, <span style="color:var(--c3)">'+X+'</span> to the other. '+(st.r==='H2O'?'This is <b>hydration</b> — industrial route to ethanol from ethene.':'This is <b>hydrohalogenation</b> → a haloalkane.');
    }
    draw();
  }

  // 13. substitution
  function visSub(root){
    var s=H.svg(root,720,330); var g=H.svgEl(s,'g'); var c=H.controls(root); var st={X:'Cl',uv:true,k:1,r:1};
    H.toggle(c,{label:'Halogen',options:[{value:'Cl',label:'Cl₂'},{value:'Br',label:'Br₂'}],value:'Cl',onChange:function(v){st.X=v;draw();}});
    H.toggle(c,{label:'UV light',options:[{value:true,label:'on'},{value:false,label:'dark'}],value:true,onChange:function(v){st.uv=v;draw();}});
    H.slider(c,{label:'Substitution step',min:1,max:4,step:1,value:1,onInput:function(v){st.k=v;draw();}});
    H.slider(c,{label:'Mole ratio <span class="v3">X₂</span> : CH₄',min:0,max:4,step:0.1,value:1,color:H.colors.c3,onInput:function(v){st.r=v;draw();}});
    var ro=H.readout(root);
    var pre=['','','di','tri','tetra'];
    function name(k,X){ var x=X==='Cl'?'chloro':'bromo'; return k===0?'methane':pre[k]+x+'methane'; }
    function form(k,X){ return 'C'+(4-k>0?'H'+(4-k>1?sb(4-k):''):'')+(k?X+(k>1?sb(k):''):''); }
    function draw(){
      H.clear(g); bgRect(g,720,330); var X=st.X, k=st.k;
      var cx=120, cy=150, r=50, pos=[[1,0],[0,-1],[-1,0],[0,1]];
      pos.forEach(function(p,i){ var isX=i<k; H.svgEl(g,'line',{x1:cx,y1:cy,x2:cx+p[0]*r,y2:cy+p[1]*r,stroke:H.colors.fg2,'stroke-width':2});
        H.svgEl(g,'rect',{x:cx+p[0]*r-14,y:cy+p[1]*r-12,width:28,height:24,rx:4,fill:BG}); txt(g,cx+p[0]*r,cy+p[1]*r+6,isX?X:'H',isX?H.colors.c3:H.colors.muted,17,'middle',700); });
      H.svgEl(g,'rect',{x:cx-12,y:cy-12,width:24,height:24,rx:4,fill:BG}); txt(g,cx,cy+6,'C',H.colors.fg,18,'middle',700);
      txt(g,cx,240,name(k,X),H.colors.fg,14,'middle',700);
      txt(g,20,290,'Step '+k+':  '+form(k-1,X)+' + '+X+'₂  →  '+form(k,X)+' + H'+X,st.uv?H.colors.fg:H.colors.muted,16,'start',700);
      txt(g,20,315,st.uv?'UV light breaks X–X bonds → reaction proceeds (slow compared with alkene addition)':'In the dark at room temperature: NO reaction — alkanes are unreactive',st.uv?H.colors.c5:H.colors.bad,12);
      // mixture bars (binomial model)
      var q = st.uv? Math.min(1,st.r/4) : 0, comb=[1,4,6,4,1];
      txt(g,300,40,'Product mixture (mole fraction) — each H replaced independently',H.colors.muted,12);
      for (var j=0;j<=4;j++){ var fr=comb[j]*Math.pow(q,j)*Math.pow(1-q,4-j), y=60+j*44, w=fr*300;
        txt(g,420,y+18,form(j,X),j===k?H.colors.c5:H.colors.fg2,14,'end',700);
        H.svgEl(g,'rect',{x:430,y:y,width:Math.max(1,w),height:26,rx:4,fill:j===0?H.colors.muted:H.colors.c3,opacity:j===k?1:0.65});
        txt(g,436+w,y+18,(fr*100).toFixed(0)+'%',H.colors.fg2,12); }
      ro.innerHTML='Substitution: one H is <b>replaced</b> by <span class="v3">'+X+'</span> per step, and H'+X+' is always a by-product. Excess CH<sub>4</sub> favours '+name(1,X)+'; excess '+X+'<sub>2</sub> pushes toward '+name(4,X)+'. A mixture always forms.';
    }
    draw();
  }

  /* ===================== MODULE ===================== */
  HSC.registerModule({
    subject:'chemistry', id:'c7', title:'Module 7: Organic Chemistry', order:7, part:1,
    topics:[
    { id:'c7a-t1', title:'Nomenclature',
      iq:'Inquiry question: How do we systematically name organic chemical compounds?',
      points:[
      { id:'c7a-t1-1', title:'Naming hydrocarbons: alkanes, alkenes, alkynes',
        syllabus:'investigate the nomenclature of organic chemicals, up to C8, using IUPAC conventions, including simple methyl and ethyl branched chains: alkanes, alkenes, alkynes',
        intuition:'<p>An IUPAC name is a set of instructions for drawing the molecule: <b>prefix</b> (branches) + <b>stem</b> (longest chain) + <b>suffix</b> (series). Find the longest chain containing the multiple bond, then number from the end that gives the multiple bond (or, for alkanes, the branches) the lowest numbers.</p>',
        visual:{ init:function(root){ visHC(root); } },
        formula:'<div class="eq"><span class="e"><span class="v2">locant-substituent</span> + stem + <span class="v1">-locant-suffix</span></span></div><div class="eq"><span class="e">e.g. <span class="v2">4-methyl</span>pent<span class="v1">-2-ene</span> = CH<sub>3</sub>CH(CH<sub>3</sub>)CH=CHCH<sub>3</sub></span></div><ul class="vars"><li>Stems: meth (1), eth (2), prop (3), but (4), pent (5), hex (6), hept (7), oct (8)</li><li><b class="v1">-ane / -ene / -yne</b>: C–C only / C=C / C≡C; locant = lower-numbered carbon of the multiple bond</li><li><b class="v2">methyl, ethyl</b> branches: alphabetical order (ethyl before methyl), di/tri for repeats, commas between numbers, hyphens between numbers and letters</li><li>Priority for numbering: multiple bond first, then lowest set of branch locants</li></ul>',
        trap:'<b>Trap:</b> the longest chain is not always drawn horizontally. CH<sub>3</sub>CH(C<sub>2</sub>H<sub>5</sub>)CH<sub>2</sub>CH<sub>3</sub> is <b>3-methylpentane</b>, not “2-ethylbutane”. A methyl on C1 or an ethyl on C2 means you have picked the wrong chain.',
        check:{ q:'Give the IUPAC name of each compound and justify the numbering used.<br>(a) CH<sub>3</sub>CH(C<sub>2</sub>H<sub>5</sub>)CH<sub>2</sub>CH<sub>3</sub><br>(b) CH<sub>3</sub>C≡CCH(CH<sub>3</sub>)CH<sub>3</sub>', marks:4,
          steps:['(a) Longest continuous chain runs through the ethyl branch: CH<sub>3</sub>CH<sub>2</sub>–CH(CH<sub>3</sub>)–CH<sub>2</sub>CH<sub>3</sub> = 5 C → pentane.','The single methyl branch is on C3 from either end → <b>3-methylpentane</b>.','(b) Chain of 5 C containing the triple bond → pentyne. Numbering from the left puts C≡C at C2 (from the right it would be C3), so number from the left.','The methyl is then on C4 → <b>4-methylpent-2-yne</b>.'],
          criteria:[['Identifies the longest chain in (a) and names it 3-methylpentane',2],['Numbers (b) to give the triple bond the lowest locant, with reason',1],['Correct name 4-methylpent-2-yne',1]] } },
      { id:'c7a-t1-2', title:'Alcohols, aldehydes, ketones & carboxylic acids',
        syllabus:'nomenclature up to C8 of alcohols (primary, secondary and tertiary), aldehydes and ketones, carboxylic acids',
        intuition:'<p>Oxygen-containing groups replace the “-e” of the alkane with a new suffix: <b>-ol</b>, <b>-al</b>, <b>-one</b>, <b>-oic acid</b>. Aldehydes and acids sit on the end carbon (always C1); alcohols and ketones need a number. Alcohols are 1°, 2° or 3° depending on how many carbons are attached to the C–OH carbon.</p>',
        visual:{ init:function(root){ visO(root); } },
        formula:'<div class="eq"><span class="e">stem + an + <span class="v3">-locant-ol</span> &nbsp;|&nbsp; stem + <span class="v3">anal</span> &nbsp;|&nbsp; stem + an + <span class="v3">-locant-one</span> &nbsp;|&nbsp; stem + <span class="v3">anoic acid</span></span></div><ul class="vars"><li><b class="v3">–OH</b> hydroxyl (alcohol) e.g. butan-2-ol CH<sub>3</sub>CH(OH)CH<sub>2</sub>CH<sub>3</sub></li><li><b class="v3">–CHO</b> aldehyde (C=O at chain end) e.g. propanal CH<sub>3</sub>CH<sub>2</sub>CHO</li><li><b class="v3">C=O</b> ketone (inner carbon) e.g. pentan-3-one CH<sub>3</sub>CH<sub>2</sub>COCH<sub>2</sub>CH<sub>3</sub></li><li><b class="v3">–COOH</b> carboxyl e.g. ethanoic acid CH<sub>3</sub>COOH (the C of COOH is counted in the chain)</li><li>1° alcohol: C–OH bonded to 1 C; 2°: 2 C; 3°: 3 C (e.g. <span class="v2">2-methyl</span>propan-2-ol)</li></ul>',
        trap:'<b>Trap:</b> the carbon in –CHO or –COOH <b>is part of the parent chain</b>. CH<sub>3</sub>CH<sub>2</sub>CH<sub>2</sub>COOH is <b>butanoic acid</b> (4 C), not propanoic acid. Also do not write “propan-3-ol” — always number from the end nearer the OH.',
        check:{ q:'Name each compound and, for the alcohol, classify it as primary, secondary or tertiary.<br>(a) (CH<sub>3</sub>)<sub>2</sub>C(OH)CH<sub>2</sub>CH<sub>3</sub> &nbsp; (b) CH<sub>3</sub>CH<sub>2</sub>COCH<sub>3</sub> &nbsp; (c) CH<sub>3</sub>CH<sub>2</sub>CH<sub>2</sub>CHO &nbsp; (d) CH<sub>3</sub>(CH<sub>2</sub>)<sub>3</sub>COOH', marks:4,
          steps:['(a) Longest chain = 4 C, OH and a methyl on C2 → <b>2-methylbutan-2-ol</b>; the C–OH carbon is bonded to 3 C → <b>tertiary</b>.','(b) 4 C with C=O on an inner carbon → <b>butanone</b> (butan-2-one).','(c) 4 C including the CHO carbon → <b>butanal</b>.','(d) 5 C including the COOH carbon → <b>pentanoic acid</b>.'],
          criteria:[['Correct name and classification of (a)',1],['Correct name of (b)',1],['Correct name of (c)',1],['Correct name of (d)',1]] } },
      { id:'c7a-t1-3', title:'Amines, amides & halogenated compounds',
        syllabus:'nomenclature up to C8 of amines and amides, and halogenated organic compounds',
        intuition:'<p>Nitrogen groups are suffixes: an <b>amine</b> has –NH<sub>2</sub> on any carbon (<b>-amine</b>), an <b>amide</b> has –CONH<sub>2</sub> at the chain end (<b>-amide</b>). Halogens are only ever <b>prefixes</b> (fluoro-, chloro-, bromo-, iodo-), treated like alkyl branches and listed alphabetically.</p>',
        visual:{ init:function(root){ visNX(root); } },
        formula:'<div class="eq"><span class="e">stem + an + <span class="v4">-locant-amine</span> &nbsp;|&nbsp; stem + <span class="v4">anamide</span> &nbsp;|&nbsp; <span class="v3">locant-halo</span> + alkane</span></div><ul class="vars"><li><b class="v4">–NH<sub>2</sub></b> amine, e.g. propan-2-amine CH<sub>3</sub>CH(NH<sub>2</sub>)CH<sub>3</sub></li><li><b class="v4">–CONH<sub>2</sub></b> amide, e.g. ethanamide CH<sub>3</sub>CONH<sub>2</sub> (C=O carbon counted in chain)</li><li><b class="v3">F, Cl, Br, I</b> prefixes, e.g. 1,2-dichloroethane ClCH<sub>2</sub>CH<sub>2</sub>Cl; 2-bromo-1-chloropropane</li></ul>',
        trap:'<b>Trap:</b> amine vs amide — the amide N is attached to a <b>C=O</b> carbon. CH<sub>3</sub>CH<sub>2</sub>NH<sub>2</sub> is ethanamine; CH<sub>3</sub>CONH<sub>2</sub> is ethanamide. With two different halogens, list alphabetically (bromo before chloro) but number for the lowest <i>set</i> of locants.',
        check:{ q:'Name: (a) CH<sub>3</sub>CH<sub>2</sub>CH(NH<sub>2</sub>)CH<sub>3</sub> &nbsp; (b) CH<sub>3</sub>CH<sub>2</sub>CONH<sub>2</sub> &nbsp; (c) CH<sub>3</sub>CHBrCH<sub>2</sub>Cl. Justify the numbering in (c).', marks:3,
          steps:['(a) 4 C chain with NH<sub>2</sub> on C2 (numbering from the right) → <b>butan-2-amine</b>.','(b) 3 C including the C=O carbon bearing NH<sub>2</sub> → <b>propanamide</b>.','(c) Numbering from the CH<sub>2</sub>Cl end gives locants {1,2} rather than {2,3}; prefixes in alphabetical order → <b>2-bromo-1-chloropropane</b>.'],
          criteria:[['Correct name for (a)',1],['Correct name for (b)',1],['Correct name for (c) with lowest-locant and alphabetical reasoning',1]] } },
      { id:'c7a-t1-4', title:'Structural isomers: chain, position, functional group',
        syllabus:'explore and distinguish the different types of structural isomers, including saturated and unsaturated hydrocarbons: chain isomers, position isomers, functional group isomers',
        intuition:'<p>Structural isomers have the <b>same molecular formula</b> but atoms joined in a different order. Rearrange the carbon skeleton → chain isomer; slide the group or double bond along → position isomer; reorganise into a different homologous series → functional group isomer.</p>',
        visual:{ init:function(root){ visIso(root); } },
        formula:'<div class="eq"><span class="e">C<sub>4</sub>H<sub>8</sub>: but-1-ene <span class="v1">⇄ position</span> but-2-ene &nbsp;·&nbsp; but-1-ene <span class="v2">⇄ chain</span> methylpropene &nbsp;·&nbsp; alkene <span class="v3">⇄ functional group</span> cyclobutane</span></div><ul class="vars"><li><b class="v2">Chain</b>: different carbon skeleton (straight vs branched), same functional group</li><li><b class="v1">Position</b>: same skeleton, functional group/multiple bond on a different carbon</li><li><b class="v3">Functional group</b>: different class, e.g. propanal/propanone (C<sub>3</sub>H<sub>6</sub>O); propan-1-ol/methoxyethane (C<sub>3</sub>H<sub>8</sub>O); alkene/cycloalkane (C<sub>n</sub>H<sub>2n</sub>)</li></ul>',
        trap:'<b>Trap:</b> drawing the same molecule twice (e.g. a bent chain, or “butan-3-ol”) is <b>not</b> an isomer — always name each structure to check. Isomers must have identical molecular formulae; butane and but-1-ene are not isomers.',
        check:{ q:'For molecular formula C<sub>4</sub>H<sub>10</sub>O: (a) draw/name two alcohols that are position isomers; (b) name an alcohol that is a chain isomer of butan-1-ol; (c) name a functional group isomer and explain why it qualifies.', marks:4,
          steps:['(a) Butan-1-ol CH<sub>3</sub>CH<sub>2</sub>CH<sub>2</sub>CH<sub>2</sub>OH and butan-2-ol CH<sub>3</sub>CH(OH)CH<sub>2</sub>CH<sub>3</sub>: same 4-C chain, OH on a different carbon.','(b) 2-methylpropan-1-ol (CH<sub>3</sub>)<sub>2</sub>CHCH<sub>2</sub>OH: branched skeleton, same –OH group → chain isomer.','(c) Ethoxyethane CH<sub>3</sub>CH<sub>2</sub>OCH<sub>2</sub>CH<sub>3</sub> (an ether) has formula C<sub>4</sub>H<sub>10</sub>O but a C–O–C group instead of –OH → different homologous series → functional group isomer.'],
          criteria:[['Two correct position isomers named/drawn',1],['Correct chain isomer',1],['Correct functional group isomer',1],['Explains same molecular formula but different functional group',1]] } }
      ]},
    { id:'c7a-t2', title:'Hydrocarbons',
      iq:'Inquiry question: How can hydrocarbons be classified based on their structure and reactivity?',
      points:[
      { id:'c7a-t2-1', title:'Homologous series: alkanes, alkenes, alkynes',
        syllabus:'construct models, identify the functional group, and write structural and molecular formulae for homologous series of organic chemical compounds, up to C8: alkanes, alkenes, alkynes',
        intuition:'<p>A homologous series is a family with the same functional group and the same general formula; each member adds one –CH<sub>2</sub>–. Alkanes are saturated (all single bonds); alkenes and alkynes are unsaturated, and each C=C or C≡C removes two H atoms.</p>',
        visual:{ init:function(root){ visHom(root); } },
        formula:'<div class="eq"><span class="e">alkanes C<sub><span class="v2">n</span></sub>H<sub>2<span class="v2">n</span>+2</sub> &nbsp;·&nbsp; alkenes C<sub><span class="v2">n</span></sub>H<sub>2<span class="v2">n</span></sub> &nbsp;·&nbsp; alkynes C<sub><span class="v2">n</span></sub>H<sub>2<span class="v2">n</span>−2</sub></span></div><ul class="vars"><li><b class="v2">n</b> number of carbon atoms (alkanes n ≥ 1; alkenes/alkynes n ≥ 2)</li><li><b class="v1">C=C / C≡C</b> functional group of alkenes / alkynes</li><li>Molecular formula (atom count), structural formula (all bonds), condensed (CH<sub>3</sub>CH=CH<sub>2</sub>), skeletal (zig-zag lines)</li></ul>',
        trap:'<b>Trap:</b> in a full structural formula every C must show <b>4 bonds</b> (a double bond counts as 2). Students often leave an extra H on a C=C carbon. Also “C<sub>n</sub>H<sub>2n</sub>” also fits cycloalkanes, so a formula alone does not prove an alkene.',
        check:{ q:'For hept-2-yne: (a) write the molecular formula and condensed structural formula; (b) state the general formula of its series; (c) calculate its molar mass.', marks:3,
          steps:['(a) 7 C, triple bond between C2 and C3: CH<sub>3</sub>C≡CCH<sub>2</sub>CH<sub>2</sub>CH<sub>2</sub>CH<sub>3</sub>, molecular formula C<sub>7</sub>H<sub>12</sub>.','(b) Alkynes: C<sub>n</sub>H<sub>2n−2</sub> (2 × 7 − 2 = 12 ✓).','(c) M = 7(12.01) + 12(1.008) = 84.07 + 12.10 = <b>96.17 g mol<sup>−1</sup></b>.'],
          criteria:[['Correct molecular and condensed structural formula',1],['Correct general formula',1],['Correct molar mass with units',1]] } },
      { id:'c7a-t2-2', title:'Investigation: properties within a homologous series',
        syllabus:'conduct an investigation to compare the properties of organic chemical compounds within a homologous series, and explain these differences in terms of bonding',
        intuition:'<p>Heat each liquid in a bath and watch when it boils: the longer the chain, the hotter it must be. Each extra –CH<sub>2</sub>– adds electrons and surface area, so dispersion forces between molecules strengthen and more energy is needed to separate them. Viscosity rises and volatility/flammability fall along the series for the same reason.</p>',
        visual:{ init:function(root){ visLab(root); } },
        formula:'<div class="eq"><span class="e">↑ chain length → ↑ electrons &amp; surface contact → ↑ dispersion forces → ↑ b.p., ↑ viscosity, ↓ volatility</span></div><ul class="vars"><li>Independent variable: number of C atoms; dependent: boiling point (or viscosity, flammability)</li><li>Controlled: same series, volume, heating method, pressure</li><li>Bath temperature <b class="v2">T</b>: water bath ≤ 100 °C; use an oil bath or heating mantle above this</li></ul>',
        trap:'<b>Trap:</b> explaining a b.p. trend by “breaking C–C bonds” loses marks — boiling only overcomes <b>intermolecular</b> forces. Also, never heat flammable organics with a naked flame (use a water bath/hotplate in a fume hood).',
        check:{ q:'A student planned to measure the boiling points of hexane, heptane and octane by heating each in a test tube in a water bath. (a) Identify one flaw in this method and propose an improvement. (b) Predict the trend in results and explain it in terms of bonding.', marks:4,
          steps:['(a) Water bath cannot exceed 100 °C, but octane boils at 126 °C, so octane would not boil. Use an oil bath/heating mantle (or simple distillation with a thermometer at the side arm), with no naked flame, in a fume hood.','(b) Boiling point increases: hexane (69 °C) &lt; heptane (98 °C) &lt; octane (126 °C).','All are non-polar, so only dispersion forces act between molecules.','Each extra CH<sub>2</sub> increases the number of electrons and contact area, so dispersion forces are stronger and more energy is needed to separate the molecules.'],
          criteria:[['Identifies flaw (100 °C limit) with a valid, safe improvement',2],['Correct trend',1],['Explains trend via strength of dispersion forces related to molecular size',1]] } },
      { id:'c7a-t2-3', title:'Molecular shape around C–C, C=C and C≡C',
        syllabus:'analyse the shape of molecules formed between carbon atoms when a single, double or triple bond is formed between them',
        intuition:'<p>Electron groups around a carbon push apart as far as possible (VSEPR). Four single bonds → tetrahedral; a double bond counts as one group so three groups → flat trigonal planar; a triple bond leaves two groups → a straight line.</p>',
        visual:{ init:function(root){ visShape(root); } },
        formula:'<div class="eq"><span class="e">C–C: tetrahedral <span class="v5">109.5°</span> &nbsp;·&nbsp; <span class="v1">C=C</span>: trigonal planar <span class="v5">120°</span> &nbsp;·&nbsp; <span class="v1">C≡C</span>: linear <span class="v5">180°</span></span></div><ul class="vars"><li>Electron domains around each C: 4 / 3 / 2</li><li>Bond length: C–C 154 pm &gt; C=C 134 pm &gt; C≡C 120 pm; bond strength increases with bond order</li><li>Free rotation about C–C; no rotation about C=C (rigid, planar)</li></ul>',
        trap:'<b>Trap:</b> the shape is described around <b>each carbon</b>, not the whole molecule — hexane is not “linear” even if drawn in a line; every C in it is tetrahedral, so the chain zig-zags.',
        check:{ q:'Compare the shape around the carbon atoms in ethane, ethene and ethyne. Account for the differences.', marks:3,
          steps:['Ethane: each C has 4 bonding domains → tetrahedral, H–C–H ≈ 109.5°.','Ethene: each C has 3 electron domains (C=C counts as one) → trigonal planar, ≈ 120°; whole molecule is flat.','Ethyne: each C has 2 electron domains → linear, 180°. Domains repel to maximise separation (VSEPR).'],
          criteria:[['Correct shapes and angles for all three',2],['Explains using electron-domain repulsion (VSEPR)',1]] } },
      { id:'c7a-t2-4', title:'Alkane properties: intermolecular vs intramolecular',
        syllabus:'explain the properties within and between the homologous series of alkanes with reference to the intermolecular and intramolecular bonding present',
        intuition:'<p>Inside each alkane, strong covalent C–C and C–H bonds (intramolecular) hold atoms together and make alkanes fairly unreactive. Between molecules only weak dispersion forces act, so small alkanes are gases; longer chains have more electrons and more contact, so b.p. climbs. Branching makes molecules more compact, reducing contact and lowering b.p.</p>',
        visual:{ init:function(root){ visBP(root); } },
        formula:'<div class="eq"><span class="e">↑ <span class="v2">n</span> → ↑ electrons (8<span class="v2">n</span>+2) → ↑ <span class="v2">dispersion forces</span> → ↑ b.p. &nbsp;·&nbsp; ↑ branching → ↓ surface contact → ↓ b.p.</span></div><ul class="vars"><li>Intramolecular: covalent C–C (≈ 346 kJ mol<sup>−1</sup>) and C–H (≈ 414 kJ mol<sup>−1</sup>) — strong, non-polar → low reactivity</li><li>Intermolecular: dispersion forces only → low b.p., insoluble in water, soluble in non-polar solvents, less dense than water</li><li>C1–C4 gases, C5–C17 liquids, C18+ waxy solids at 25 °C</li></ul>',
        trap:'<b>Trap:</b> say “stronger <b>dispersion forces</b> between molecules”, not “stronger bonds”. And branched isomers have the <b>same</b> number of electrons — their lower b.p. comes from reduced surface contact, not mass.',
        check:{ q:'Pentane boils at 36 °C, 2,2-dimethylpropane at 9.5 °C and butane at −0.5 °C. Explain these data with reference to intermolecular and intramolecular bonding.', marks:4,
          steps:['All three are non-polar alkanes: intramolecular bonds are covalent C–C/C–H, which are not broken on boiling; only dispersion forces between molecules are overcome.','Pentane vs butane: pentane has more electrons (42 vs 34) and a longer chain → stronger dispersion forces → higher b.p.','Pentane vs 2,2-dimethylpropane: same formula C<sub>5</sub>H<sub>12</sub> (same electrons), but the branched isomer is compact/spherical, so less surface contact → weaker dispersion forces → lower b.p.','Branching outweighs the extra CH<sub>2</sub> only slightly: 2,2-dimethylpropane (9.5 °C) is still above butane (−0.5 °C).'],
          criteria:[['States boiling overcomes dispersion forces, not covalent bonds',1],['Explains chain length effect (pentane vs butane)',1],['Explains branching effect via surface contact',1],['Coherent comparison of all three using data',1]] } },
      { id:'c7a-t2-5', title:'Safe handling & disposal of organic substances',
        syllabus:'describe the procedures required to safely handle and dispose of organic substances',
        intuition:'<p>Most small organics are volatile and flammable, and many are toxic or irritant: their vapours are invisible and can travel to an ignition source. So work in a fume hood, keep flames away, wear goggles and gloves, and collect waste in labelled organic waste bottles — halogenated waste kept separate.</p>',
        visual:{ init:function(root){ visSafe(root); } },
        formula:'<div class="eq"><span class="e">SDS → hazards → controls (fume hood, no flames, PPE) → correct waste container</span></div><ul class="vars"><li>Flammable: no naked flames; heat with water bath, hotplate or heating mantle</li><li>Volatile/toxic vapour: fume hood, small volumes, stoppered bottles</li><li>Disposal: non-halogenated vs <b>halogenated</b> organic waste; never down the sink; Br<sub>2</sub> reduced with sodium thiosulfate</li></ul>',
        trap:'<b>Trap:</b> “wear safety glasses” alone is never enough — link each procedure to the specific hazard (e.g. “fume hood <i>because</i> hexane vapour is toxic and flammable”). Generic answers score 1 mark at most.',
        check:{ q:'A student reacts cyclohexene with bromine water in a test tube. Describe TWO safety procedures for this experiment and how the waste should be disposed of, justifying each.', marks:3,
          steps:['Work in a fume hood: bromine and cyclohexene vapours are toxic/irritant.','No naked flames in the area (cyclohexene is highly flammable); wear goggles and gloves as Br<sub>2</sub> is corrosive.','Waste contains a brominated organic product (trans-1,2-dibromocyclohexane) → collect in a labelled <b>halogenated organic waste</b> container (excess Br<sub>2</sub> first reduced with sodium thiosulfate); never pour down the sink.'],
          criteria:[['Two appropriate procedures linked to specific hazards',2],['Correct disposal with justification',1]] } },
      { id:'c7a-t2-6', title:'Implications of obtaining & using hydrocarbons',
        syllabus:'examine the environmental, economic and sociocultural implications of obtaining and using hydrocarbons from the Earth',
        intuition:'<p>Crude oil and gas are separated by fractional distillation and mostly burnt for energy. Burning releases stored carbon as CO<sub>2</sub> (or toxic CO and soot when oxygen is short), linking fuels to climate change and air pollution, while the industry underpins jobs, transport and plastics.</p>',
        visual:{ init:function(root){ visEnv(root); } },
        formula:'<div class="eq"><span class="e">C<sub><span class="v2">n</span></sub>H<sub>2<span class="v2">n</span>+2</sub> + <span class="frac"><span>3<span class="v2">n</span>+1</span><span>2</span></span> <span class="v1">O<sub>2</sub></span> → <span class="v2">n</span> <span class="v4">CO<sub>2</sub></span> + (<span class="v2">n</span>+1) <span class="v3">H<sub>2</sub>O</span></span></div><div class="eq"><span class="e">2C<sub>8</sub>H<sub>18</sub>(l) + 25O<sub>2</sub>(g) → 16CO<sub>2</sub>(g) + 18H<sub>2</sub>O(l)</span></div><ul class="vars"><li>Limited O<sub>2</sub>: <b class="v5">CO</b> or C (soot) forms — less energy released</li><li>Environmental · economic · sociocultural — evaluate both benefits and costs</li></ul>',
        trap:'<b>Trap:</b> “examine implications” needs <b>both sides</b> and all three categories with specific examples; one-sided “fossil fuels are bad” answers cap out at mid-band. Also balance with whole numbers for even-n alkanes (multiply through by 2).',
        check:{ q:'(a) Calculate the mass of CO<sub>2</sub> produced by the complete combustion of 1.00 kg of octane. (b) Assess one environmental and one sociocultural implication of using octane-rich petrol as a fuel.', marks:5,
          steps:['2C<sub>8</sub>H<sub>18</sub> + 25O<sub>2</sub> → 16CO<sub>2</sub> + 18H<sub>2</sub>O','M(C<sub>8</sub>H<sub>18</sub>) = 8(12.01) + 18(1.008) = 114.22 g mol<sup>−1</sup>; n = 1000 ÷ 114.22 = 8.755 mol','n(CO<sub>2</sub>) = 8 × 8.755 = 70.04 mol; m = 70.04 × 44.01 = 3.08 × 10<sup>3</sup> g = <b>3.08 kg</b>','Environmental: 3 kg CO<sub>2</sub> per kg fuel adds to the enhanced greenhouse effect and climate change; incomplete combustion releases toxic CO/particulates.','Sociocultural: cheap, energy-dense fuel enables transport and access to services, but extraction can damage Country/sacred sites and harm communities near refineries — benefits and costs unevenly shared.'],
          criteria:[['Balanced equation and moles of octane',1],['Correct mass of CO<sub>2</sub> (3.08 kg)',2],['Environmental implication with judgement',1],['Sociocultural implication with judgement',1]] } }
      ]},
    { id:'c7a-t3', title:'Products of Reactions Involving Hydrocarbons',
      iq:'Inquiry question: What are the products of reactions of hydrocarbons and how do they react?',
      points:[
      { id:'c7a-t3-1', title:'Addition of H₂ and X₂ to alkenes (bromine test)',
        syllabus:'investigate, write equations and construct models to represent the reactions of unsaturated hydrocarbons when added to hydrogen (H₂) and halogens (X₂)',
        intuition:'<p>The second bond of a C=C (the π bond) is weak and electron-rich, so it opens up and each carbon grabs one new atom. Two molecules become one saturated product — nothing is lost. That is why alkenes decolourise orange bromine water within seconds, while alkanes do not.</p>',
        visual:{ init:function(root){ visAdd1(root); } },
        formula:'<div class="eq"><span class="e">CH<sub>2</sub><span class="v1">=</span>CH<sub>2</sub> + <span class="v3">H<sub>2</sub></span> <span class="v5">—Ni/Pt, 150 °C→</span> CH<sub>3</sub>CH<sub>3</sub></span></div><div class="eq"><span class="e">CH<sub>3</sub>CH<span class="v1">=</span>CH<sub>2</sub> + <span class="v3">Br<sub>2</sub></span> → CH<sub>3</sub>CH<span class="v3">Br</span>CH<sub>2</sub><span class="v3">Br</span> (1,2-dibromopropane)</span></div><ul class="vars"><li><b class="v1">C=C</b> π bond breaks; one new σ bond to each C</li><li><b class="v3">H<sub>2</sub></b> hydrogenation (catalyst) · <b class="v3">X<sub>2</sub></b> halogenation (room temp.)</li><li>Test: Br<sub>2</sub>(aq) orange → colourless rapidly with alkenes</li></ul>',
        trap:'<b>Trap:</b> halogens add to <b>adjacent</b> carbons — the product of propene + Br<sub>2</sub> is 1,2-dibromopropane, never 1,3- or 2,2-. And addition gives <b>one</b> product with no HBr by-product (that is substitution).',
        check:{ q:'(a) Write balanced equations, using structural formulae, for the reaction of but-2-ene with (i) bromine and (ii) hydrogen, naming the products and stating conditions. (b) Describe a test to distinguish hexane from hex-1-ene.', marks:4,
          steps:['(i) CH<sub>3</sub>CH=CHCH<sub>3</sub> + Br<sub>2</sub> → CH<sub>3</sub>CHBrCHBrCH<sub>3</sub>, <b>2,3-dibromobutane</b>, room temperature.','(ii) CH<sub>3</sub>CH=CHCH<sub>3</sub> + H<sub>2</sub> → CH<sub>3</sub>CH<sub>2</sub>CH<sub>2</sub>CH<sub>3</sub>, <b>butane</b>, Ni (or Pt/Pd) catalyst, heat.','(b) Add a few drops of bromine water to each in the dark: hex-1-ene decolourises it rapidly (orange → colourless, addition); hexane stays orange (no fast reaction).'],
          criteria:[['Correct equation and name for (i)',1],['Correct equation, name and catalyst for (ii)',1],['Correct test with observations for both compounds',2]] } },
      { id:'c7a-t3-2', title:'Addition of HX and H₂O to alkenes',
        syllabus:'investigate, write equations and construct models to represent the reactions of unsaturated hydrocarbons when added to hydrogen halides (HX) and water (H₂O)',
        intuition:'<p>HX and water add across C=C too, but now the two added pieces are different (H and X, or H and OH). On a symmetrical alkene it does not matter which carbon gets which, but on an unsymmetrical alkene two products are possible, and the H prefers the carbon that already holds more H.</p>',
        visual:{ init:function(root){ visAdd2(root); } },
        formula:'<div class="eq"><span class="e">CH<sub>2</sub>=CH<sub>2</sub> + <span class="v4">H</span>–<span class="v3">Cl</span> → CH<sub>3</sub>CH<sub>2</sub><span class="v3">Cl</span> (chloroethane)</span></div><div class="eq"><span class="e">CH<sub>2</sub>=CH<sub>2</sub> + <span class="v4">H</span>–<span class="v3">OH</span> <span class="v5">—dil. H<sub>2</sub>SO<sub>4</sub>/H<sub>3</sub>PO<sub>4</sub>, heat→</span> CH<sub>3</sub>CH<sub>2</sub><span class="v3">OH</span> (ethanol)</span></div><div class="eq"><span class="e">CH<sub>3</sub>CH=CH<sub>2</sub> + H<sub>2</sub>O → CH<sub>3</sub>CH(OH)CH<sub>3</sub> (major) + CH<sub>3</sub>CH<sub>2</sub>CH<sub>2</sub>OH (minor)</span></div><ul class="vars"><li><b class="v4">H</b> adds to one C of the C=C; <b class="v3">X / OH</b> to the other</li><li>Hydration needs an acid catalyst; hydrohalogenation occurs at room temperature</li></ul>',
        trap:'<b>Trap:</b> for an unsymmetrical alkene the marking guidelines expect <b>both</b> possible products (or the major one identified). For a symmetrical alkene (ethene, but-2-ene) stating “two products” is wrong.',
        check:{ q:'(a) Write equations showing the two possible products when propene reacts with water, naming each and stating the conditions. (b) Explain why but-2-ene gives only one product with HCl, naming it.', marks:4,
          steps:['(a) CH<sub>3</sub>CH=CH<sub>2</sub> + H<sub>2</sub>O → CH<sub>3</sub>CH(OH)CH<sub>3</sub>, <b>propan-2-ol</b> (major).','CH<sub>3</sub>CH=CH<sub>2</sub> + H<sub>2</sub>O → CH<sub>3</sub>CH<sub>2</sub>CH<sub>2</sub>OH, <b>propan-1-ol</b> (minor). Conditions: dilute H<sub>2</sub>SO<sub>4</sub> or H<sub>3</sub>PO<sub>4</sub> catalyst, heat (high pressure industrially).','(b) But-2-ene is symmetrical: both C=C carbons are equivalent (each bonded to one CH<sub>3</sub> and one H).','So whichever carbon receives Cl, the product is the same: CH<sub>3</sub>CHClCH<sub>2</sub>CH<sub>3</sub>, <b>2-chlorobutane</b>.'],
          criteria:[['Both products of propene hydration correctly drawn and named',2],['Acid catalyst condition stated',1],['Symmetry explanation and correct product name for (b)',1]] } },
      { id:'c7a-t3-3', title:'Substitution of alkanes with halogens',
        syllabus:'investigate, write equations and construct models to represent the reactions of saturated hydrocarbons when substituted with halogens',
        intuition:'<p>Alkanes have no spare bond to open, so a halogen can only react by <b>swapping out</b> an H atom — and only once UV light splits the X–X bond. Each swap releases HX, and because any H can be replaced, a mixture of mono-, di-, tri- and tetra-substituted products forms.</p>',
        visual:{ init:function(root){ visSub(root); } },
        formula:'<div class="eq"><span class="e">CH<sub>4</sub> + <span class="v3">Cl<sub>2</sub></span> <span class="v5">—UV→</span> CH<sub>3</sub><span class="v3">Cl</span> + H<span class="v3">Cl</span></span></div><div class="eq"><span class="e">CH<sub>3</sub>CH<sub>3</sub> + <span class="v3">Br<sub>2</sub></span> <span class="v5">—UV→</span> CH<sub>3</sub>CH<sub>2</sub><span class="v3">Br</span> + H<span class="v3">Br</span></span></div><ul class="vars"><li><b class="v3">X<sub>2</sub></b> halogen (Cl<sub>2</sub>, Br<sub>2</sub>); <b class="v5">UV light</b> required</li><li>Further substitution: CH<sub>2</sub>Cl<sub>2</sub>, CHCl<sub>3</sub>, CCl<sub>4</sub> (each step + HCl)</li><li>Slow (bromine decolourises slowly, only in UV) vs fast addition to alkenes</li></ul>',
        trap:'<b>Trap:</b> substitution always has <b>two products</b> — forgetting the HX costs the equation mark. Don’t write CH<sub>4</sub> + Cl<sub>2</sub> → CH<sub>2</sub>Cl<sub>2</sub> + H<sub>2</sub>: H<sub>2</sub> is never formed.',
        check:{ q:'Ethane reacts with chlorine in UV light. (a) Write a balanced equation for the formation of the monosubstituted product, naming it. (b) Name the two possible dichloro products. (c) Contrast the conditions and observations with the reaction of ethene and chlorine.', marks:4,
          steps:['(a) CH<sub>3</sub>CH<sub>3</sub> + Cl<sub>2</sub> → CH<sub>3</sub>CH<sub>2</sub>Cl + HCl (UV); product <b>chloroethane</b>.','(b) Further substitution gives <b>1,1-dichloroethane</b> (CH<sub>3</sub>CHCl<sub>2</sub>) and <b>1,2-dichloroethane</b> (ClCH<sub>2</sub>CH<sub>2</sub>Cl).','(c) Ethane needs UV light and reacts slowly, giving a mixture plus HCl (substitution).','Ethene reacts rapidly at room temperature in the dark by addition, giving a single product, 1,2-dichloroethane, with no HCl.'],
          criteria:[['Balanced substitution equation including HCl, product named',1],['Both dichloro isomers named',1],['Contrasts conditions/rate (UV vs room temp.)',1],['Contrasts products (mixture + HX vs single addition product)',1]] } }
      ]}
    ]
  });
})();
;
(function(){
  /* ---------- shared helpers for c7b ---------- */
  function T(g,x,y,s,col,size,anchor,weight){ return HSC.H.svgEl(g,'text',{x:x,y:y,fill:col||HSC.H.colors.fg,'font-size':size||13,'text-anchor':anchor||'middle','font-weight':weight||400},s); }
  function R(g,x,y,w,h,stroke,fill,rx){ return HSC.H.svgEl(g,'rect',{x:x,y:y,width:w,height:h,rx:rx==null?8:rx,fill:fill||'#151d2b',stroke:stroke||HSC.H.colors.line2,'stroke-width':1.6}); }
  function L(g,x1,y1,x2,y2,col,w,dash){ return HSC.H.svgEl(g,'line',{x1:x1,y1:y1,x2:x2,y2:y2,stroke:col||HSC.H.colors.fg2,'stroke-width':w||2,'stroke-dasharray':dash||null,'stroke-linecap':'round'}); }
  function C(g,x,y,r,fill,stroke){ return HSC.H.svgEl(g,'circle',{cx:x,cy:y,r:r,fill:fill||'none',stroke:stroke||'none','stroke-width':1.6}); }
  // atom label with dark backing so bonds stop short
  function A(g,x,y,s,col,size){ size=size||16; C(g,x,y,size*0.62,'#0f141d'); return T(g,x,y+size*0.36,s,col||HSC.H.colors.fg,size,'middle',600); }
  function B(g,x1,y1,x2,y2,order,col){ col=col||HSC.H.colors.fg2; if(order===2){ var dx=y2-y1, dy=x1-x2, l=Math.hypot(dx,dy)||1; dx=dx/l*3.2; dy=dy/l*3.2; L(g,x1+dx,y1+dy,x2+dx,y2+dy,col,1.8); L(g,x1-dx,y1-dy,x2-dx,y2-dy,col,1.8);} else L(g,x1,y1,x2,y2,col,2); }
  function bg(s,w,h){ HSC.H.svgEl(s,'rect',{x:0,y:0,width:w,height:h,fill:'#0f141d',rx:10}); }
  function barChart(g,x0,y0,w,h,data,max,unit){ // data [[label,value,color]]
    var H=HSC.H, n=data.length, bw=w/n*0.62;
    L(g,x0,y0+h,x0+w,y0+h,H.colors.line2,1.4);
    data.forEach(function(d,i){ var x=x0+(i+0.5)*w/n-bw/2, bh=Math.max(0,d[1])/max*h; R(g,x,y0+h-bh,bw,bh,d[2],d[2]+'55',3); T(g,x+bw/2,y0+h-bh-6,(d[3]||H.fmt(d[1]))+(unit||''),d[2],12,'middle',600); T(g,x+bw/2,y0+h+16,d[0],H.colors.fg2,11.5); });
  }

  HSC.registerModule({
    subject:'chemistry', id:'c7', title:'Module 7: Organic Chemistry', order:7, part:2,
    topics:[
/* ===================== ALCOHOLS ===================== */
{ id:'c7b-t1', title:'Alcohols', iq:'Inquiry question: How can alcohols be produced and what are their properties?',
  points:[
  { id:'c7b-t1-1', title:'Primary, secondary and tertiary alcohols',
    syllabus:'investigate the structural formulae, properties and functional group including primary, secondary and tertiary alcohols',
    intuition:'<p>Every alcohol has an –OH (hydroxyl) group on an sp³ carbon. What matters is <b>how many other carbons are bonded to that C–OH carbon</b>: one → primary, two → secondary, three → tertiary. That count decides how the alcohol oxidises.</p>',
    visual:{ init:function(root,H){
      var W=720,Hh=330, s=H.svg(root,W,Hh); bg(s,W,Hh); var g=H.svgEl(s,'g'); var c=H.controls(root);
      var data={
        p:{name:'butan-1-ol',cond:'CH₃CH₂CH₂CH₂OH',n:1,cls:'Primary (1°)',r:['CH₃CH₂CH₂–','H','H']},
        s:{name:'butan-2-ol',cond:'CH₃CH(OH)CH₂CH₃',n:2,cls:'Secondary (2°)',r:['CH₃CH₂–','CH₃–','H']},
        t:{name:'2-methylpropan-2-ol',cond:'(CH₃)₃COH',n:3,cls:'Tertiary (3°)',r:['CH₃–','CH₃–','CH₃–']}};
      var tg=H.toggle(c,{label:'Alcohol type',options:[{value:'p',label:'1°'},{value:'s',label:'2°'},{value:'t',label:'3°'}],value:'p',onChange:draw});
      var ro=H.readout(root);
      function draw(){ H.clear(g); var d=data[tg.value]; var cx=330, cy=165;
        T(g,W/2,32,d.cls+' alcohol — C₄H₁₀O isomer: '+d.name,H.colors.fg,16,'middle',700);
        // central C
        var pos=[[cx-130,cy],[cx,cy-85],[cx,cy+85]];
        pos.forEach(function(p,i){ var isC=d.r[i]!=='H'; B(g,cx,cy,p[0]+(i===0?60:0),p[1]+(i===1?14:(i===2?-14:0)),1,isC?H.colors.c2:H.colors.muted); });
        B(g,cx,cy,cx+105,cy,1,H.colors.c1); B(g,cx+105,cy,cx+160,cy,1,H.colors.c1);
        T(g,pos[0][0],pos[0][1]+6,d.r[0],d.r[0]==='H'?H.colors.muted:H.colors.c2,17,'middle',600);
        T(g,pos[1][0],pos[1][1],d.r[1],d.r[1]==='H'?H.colors.muted:H.colors.c2,17,'middle',600);
        T(g,pos[2][0],pos[2][1]+12,d.r[2],d.r[2]==='H'?H.colors.muted:H.colors.c2,17,'middle',600);
        C(g,cx,cy,20,'#1d2a40',H.colors.c5); T(g,cx,cy+6,'C',H.colors.c5,18,'middle',700);
        A(g,cx+105,cy,'O',H.colors.c1,18); A(g,cx+165,cy,'H',H.colors.c1,18);
        T(g,cx+135,cy+40,'hydroxyl group',H.colors.c1,12);
        T(g,cx,cy+122,'carbinol carbon (C–OH)',H.colors.c5,12);
        R(g,540,70,160,190,H.colors.line2,'#121a27');
        T(g,620,98,'C atoms on C–OH',H.colors.fg2,13); T(g,620,150,String(d.n),H.colors.c2,54,'middle',700);
        T(g,620,190,d.cond,H.colors.fg,12.5); T(g,620,222,tg.value==='t'?'no H on C–OH':'H on C–OH: '+(3-d.n),tg.value==='t'?H.colors.bad:H.colors.good,13,'middle',600);
        T(g,620,244,tg.value==='t'?'→ resists oxidation':'→ can be oxidised',H.colors.fg2,12);
        ro.innerHTML='<b>'+d.name+'</b> · '+d.cls+' · functional group –OH · general formula C<sub>n</sub>H<sub>2n+1</sub>OH';
      } draw(); } },
    formula:'<div class="eq"><span class="e">R–CH<sub>2</sub>–<span class="v1">OH</span></span><span class="e">R<sub>2</sub>CH–<span class="v1">OH</span></span><span class="e">R<sub>3</sub>C–<span class="v1">OH</span></span><span class="e">general: C<sub>n</sub>H<sub>2n+1</sub>OH</span></div><ul class="vars"><li><b class="v1">OH</b> hydroxyl functional group (suffix -ol)</li><li><b class="v2">R</b> alkyl groups bonded to the carbinol carbon</li><li><b class="v5">C</b> carbinol carbon: count its C neighbours → 1°, 2°, 3°</li></ul>',
    trap:'<b>Trap:</b> classification counts <i>carbons</i> attached to the C–OH carbon, not the number of –OH groups or the position number. Methanol (no C neighbours) is treated as primary.',
    check:{ q:'Three isomers of C<sub>5</sub>H<sub>11</sub>OH are pentan-1-ol, pentan-3-ol and 2-methylbutan-2-ol. (a) Draw/describe the structural formula of each and classify it as primary, secondary or tertiary. (b) Identify which isomer will NOT react with acidified potassium dichromate and explain why.', marks:4,
      steps:['Pentan-1-ol: CH<sub>3</sub>CH<sub>2</sub>CH<sub>2</sub>CH<sub>2</sub>CH<sub>2</sub>OH — C–OH carbon bonded to 1 carbon → <b>primary</b>.','Pentan-3-ol: CH<sub>3</sub>CH<sub>2</sub>CH(OH)CH<sub>2</sub>CH<sub>3</sub> — C–OH carbon bonded to 2 carbons → <b>secondary</b>.','2-methylbutan-2-ol: CH<sub>3</sub>C(CH<sub>3</sub>)(OH)CH<sub>2</sub>CH<sub>3</sub> — C–OH carbon bonded to 3 carbons → <b>tertiary</b>.','(b) 2-methylbutan-2-ol: oxidation requires removal of an H atom from the carbinol carbon to form C=O; a tertiary carbinol carbon has no H, so dichromate stays orange.'],
      criteria:[['Correct structure and classification of all three isomers',2],['Identifies 2-methylbutan-2-ol (tertiary)',1],['Explains no H on the carbinol carbon so C=O cannot form',1]] } },

  { id:'c7b-t1-2', title:'Properties of alcohols and bonding',
    syllabus:'explain the properties within and between the homologous series of alcohols with reference to the intermolecular and intramolecular bonding present',
    intuition:'<p>The –OH lets alcohol molecules hydrogen-bond to each other and to water, so alcohols boil far higher than alkanes of similar size and the small ones mix with water. Adding CH<sub>2</sub> units increases dispersion forces (higher boiling point) but makes the non-polar tail dominate (lower water solubility).</p>',
    visual:{ init:function(root,H){
      var cv=H.canvas(root,720,340), ctx=cv.ctx, c=H.controls(root), ro=H.readout(root);
      var alc=[65,78,97,117,138,157,176,195], alk=[-162,-89,-42,-0.5,36,69,98,126], sol=[null,null,null,7.4,2.2,0.59,0.17,0.054];
      var names=['methanol','ethanol','propan-1-ol','butan-1-ol','pentan-1-ol','hexan-1-ol','heptan-1-ol','octan-1-ol'];
      var sl=H.slider(c,{label:'Chain length <span class="v2">n</span> (C atoms)',min:1,max:8,step:1,value:2,onInput:draw,color:H.colors.c2});
      function draw(){ cv.clear(); var ax=H.axes(cv,{x0:1,x1:8,y0:-180,y1:220,xticks:7,yticks:8,xlabel:'number of carbon atoms n',ylabel:'boiling point (°C)',pad:{l:56,r:200,t:16,b:40}});
        function pts(arr,col){ ctx.strokeStyle=col; ctx.lineWidth=2.4; ctx.beginPath(); arr.forEach(function(v,i){ var x=ax.X(i+1),y=ax.Y(v); i?ctx.lineTo(x,y):ctx.moveTo(x,y); }); ctx.stroke(); arr.forEach(function(v,i){ ctx.fillStyle=col; ctx.beginPath(); ctx.arc(ax.X(i+1),ax.Y(v),4,0,7); ctx.fill(); }); }
        pts(alc,H.colors.c1); pts(alk,H.colors.muted);
        var n=sl.value, i=n-1; ctx.strokeStyle=H.colors.c3; ctx.lineWidth=2; ctx.setLineDash([5,4]); ctx.beginPath(); ctx.moveTo(ax.X(n),ax.Y(alc[i])); ctx.lineTo(ax.X(n),ax.Y(alk[i])); ctx.stroke(); ctx.setLineDash([]);
        ctx.fillStyle=H.colors.c3; ctx.font='600 12px system-ui'; ctx.textAlign='left'; ctx.fillText('ΔBP = '+Math.round(alc[i]-alk[i])+' °C (H-bonding)',ax.X(n)+6,(ax.Y(alc[i])+ax.Y(alk[i]))/2);
        ctx.fillStyle=H.colors.c1; ctx.fillText('alcohols (H-bond + dispersion)',ax.X(5.2),ax.Y(alc[4])-34);
        ctx.fillStyle=H.colors.muted; ctx.fillText('alkanes (dispersion only)',ax.X(5.2),ax.Y(alk[4])+34);
        // solubility panel
        var px=540; ctx.fillStyle='#121a27'; ctx.fillRect(px,20,170,290); ctx.strokeStyle=H.colors.line2; ctx.strokeRect(px,20,170,290);
        ctx.fillStyle=H.colors.fg; ctx.textAlign='center'; ctx.font='600 13px system-ui'; ctx.fillText(names[i],px+85,42);
        ctx.font='12px system-ui'; ctx.fillStyle=H.colors.fg2; ctx.fillText('molecule:',px+85,64);
        // draw chain: OH head + n tail beads
        for(var k=0;k<n;k++){ ctx.fillStyle=H.colors.c2; ctx.beginPath(); ctx.arc(px+30+k*16,90,7,0,7); ctx.fill(); }
        ctx.fillStyle=H.colors.c1; ctx.beginPath(); ctx.arc(px+30+n*16,90,8,0,7); ctx.fill(); ctx.fillStyle='#0f141d'; ctx.font='bold 8px system-ui'; ctx.fillText('OH',px+30+n*16,93);
        ctx.font='12px system-ui'; ctx.fillStyle=H.colors.c2; ctx.fillText('non-polar tail: '+n+' C',px+85,122); ctx.fillStyle=H.colors.c1; ctx.fillText('polar –OH head: 1',px+85,140);
        ctx.fillStyle=H.colors.fg2; ctx.fillText('solubility in water',px+85,176); ctx.font='600 15px system-ui'; ctx.fillStyle=H.colors.c3;
        ctx.fillText(sol[i]==null?'miscible':sol[i]+' g/100 mL',px+85,198);
        var frac=sol[i]==null?1:Math.min(1,sol[i]/10); ctx.fillStyle=H.colors.c3+'55'; ctx.fillRect(px+20,215,130*frac,14); ctx.strokeStyle=H.colors.c3; ctx.strokeRect(px+20,215,130,14);
        ctx.font='11.5px system-ui'; ctx.fillStyle=H.colors.fg2; ctx.fillText('BP '+alc[i]+' °C vs alkane '+alk[i]+' °C',px+85,256);
        ctx.fillText(n<=3?'–OH dominates: H-bonds to water':'tail dominates: disrupts water H-bonds',px+85,280);
        ro.innerHTML='<b>'+names[i]+'</b>: BP '+alc[i]+' °C · equivalent alkane BP '+alk[i]+' °C · solubility '+(sol[i]==null?'miscible':sol[i]+' g/100 mL water');
      } draw(); } },
    formula:'<div class="eq"><span class="e">BP: <span class="v1">alcohol</span> ≫ <span class="v6">alkane</span> (similar M)</span><span class="e">↑<span class="v2">n</span> ⇒ ↑ dispersion ⇒ ↑BP</span><span class="e">↑<span class="v2">n</span> ⇒ ↓ solubility in H<sub>2</sub>O</span></div><ul class="vars"><li><b class="v1">–OH</b> hydrogen bonding between molecules (intermolecular)</li><li><b class="v2">n</b> chain length → strength of dispersion forces</li><li><b class="v3">ΔBP</b> gap due to H-bonding</li><li>Intramolecular: covalent C–C, C–H, C–O, O–H (polar O–H) — broken only in reactions</li></ul>',
    trap:'<b>Trap:</b> boiling breaks <i>intermolecular</i> forces, never covalent bonds. Saying "the O–H bond breaks when ethanol boils" scores zero for that line.',
    check:{ q:'Butan-1-ol (M = 74.1 g mol<sup>−1</sup>) boils at 117 °C, pentane (M = 72.1 g mol<sup>−1</sup>) at 36 °C. Butan-1-ol has a solubility of about 7 g per 100 mL of water, whereas ethanol is miscible. Explain both observations with reference to intermolecular forces.', marks:4,
      steps:['Both have similar molar mass, so dispersion forces are similar in strength.','Butan-1-ol also has a polar –OH group, so it forms hydrogen bonds between molecules; pentane has only dispersion forces → much more energy is needed to separate butan-1-ol molecules → higher BP.','Both alcohols H-bond with water through –OH, but butan-1-ol has a longer non-polar C<sub>4</sub> chain.','The longer hydrocarbon chain cannot H-bond and disrupts the water H-bond network, so solubility decreases; ethanol’s short chain allows full miscibility.'],
      criteria:[['Identifies similar dispersion forces due to similar molar mass',1],['Relates higher BP of butan-1-ol to hydrogen bonding',1],['Identifies H-bonding between alcohol and water',1],['Explains reduced solubility due to longer non-polar chain',1]] } },

  { id:'c7b-t1-3', title:'Enthalpy of combustion of alcohols (practical)',
    syllabus:'conduct a practical investigation to measure and reliably compare the enthalpy of combustion for a range of alcohols',
    intuition:'<p>Burn a spirit burner under a can of water: the heat the water gains (q = mcΔT) divided by the moles of alcohol burnt gives the molar enthalpy of combustion. Heat escapes to the air and the can and combustion is incomplete, so the experimental value is always less negative than the data book value.</p>',
    visual:{ init:function(root,H){
      var W=720,Hh=340, s=H.svg(root,W,Hh); bg(s,W,Hh); var g=H.svgEl(s,'g'), fl=H.svgEl(s,'g'); var c=H.controls(root), ro=H.readout(root);
      var al={methanol:[32.04,726],ethanol:[46.07,1367],'propan-1-ol':[60.09,2021],'butan-1-ol':[74.12,2676]};
      var tg=H.toggle(c,{label:'Alcohol',options:['methanol','ethanol','propan-1-ol','butan-1-ol'],value:'ethanol',onChange:draw});
      var mb=H.slider(c,{label:'Mass burnt (g)',min:0.2,max:1.5,step:0.01,value:0.80,onInput:draw});
      var mw=H.slider(c,{label:'<span class="v2">m</span> water (g)',min:100,max:400,step:10,value:200,onInput:draw,color:H.colors.c2});
      var ef=H.slider(c,{label:'Heat transferred to water (%)',min:30,max:100,step:1,value:60,onInput:draw});
      function draw(){ H.clear(g); var a=al[tg.value], n=mb.value/a[0], qtrue=n*a[1]*1000*ef.value/100, dT=qtrue/(mw.value/1000*4180);
        // can
        R(g,120,70,140,150,H.colors.fg2,'#1a2233',6); var lvl=70+150-Math.min(140,mw.value/400*140);
        HSC.H.svgEl(g,'rect',{x:122,y:lvl,width:136,height:220-lvl-2,fill:H.colors.c1+'44'});
        T(g,165,62,'copper can + water',H.colors.fg2,12);
        // thermometer
        R(g,225,20,12,180,H.colors.fg2,'#0f141d',6); var th=Math.min(170,(dT+20)/80*170); HSC.H.svgEl(g,'rect',{x:228,y:197-th,width:6,height:th,fill:H.colors.c4}); T(g,270,40,'T',H.colors.c5,15,'start',700);
        // burner
        R(g,150,270,80,45,H.colors.fg2,'#1a2233',10); T(g,190,298,tg.value,H.colors.fg2,11);
        L(g,190,270,190,258,H.colors.fg2,3);
        // draught shield
        L(g,100,60,100,320,H.colors.muted,3,'6 5'); L(g,280,60,280,320,H.colors.muted,3,'6 5'); T(g,190,334,'draught shield',H.colors.muted,11);
        // heat loss arrows
        var loss=100-ef.value; if(loss>0){ H.arrow(g,160,245,80,215,H.colors.bad,1+loss/20); H.arrow(g,220,245,300,215,H.colors.bad,1+loss/20); T(g,20,200,'heat lost '+loss+'%',H.colors.bad,12,'start',600); }
        // calc panel
        var px=380; R(g,px,30,320,280,H.colors.line2,'#121a27');
        var lines=[['n = m/MM = '+mb.value.toFixed(2)+' / '+a[0]+' = '+n.toFixed(4)+' mol',H.colors.c6],
          ['ΔT = '+dT.toFixed(1)+' K  (simulated)',H.colors.c5],
          ['q = mcΔT = '+(mw.value/1000).toFixed(3)+' × 4.18×10³ × '+dT.toFixed(1),H.colors.fg],
          ['q = '+(qtrue/1000).toFixed(2)+' kJ',H.colors.fg],
          ['ΔcH(exp) = −q/n = −'+Math.round(qtrue/1000/n)+' kJ mol⁻¹',H.colors.c3],
          ['ΔcH(data) = −'+a[1]+' kJ mol⁻¹',H.colors.fg2],
          ['% of theoretical = '+ef.value+' %',ef.value<70?H.colors.warn:H.colors.good]];
        lines.forEach(function(l,i){ T(g,px+16,62+i*34,l[0],l[1],13.5,'start',i===4?700:400); });
        ro.innerHTML='Simulated ΔT = <b>'+dT.toFixed(1)+' K</b>; experimental Δ<sub>c</sub>H = <b>−'+Math.round(qtrue/1000/n)+' kJ mol⁻¹</b> (data: −'+a[1]+'). Each CH<sub>2</sub> adds ≈ −650 kJ mol⁻¹.';
      }
      H.loop(root,function(t){ H.clear(fl); var f=1+0.15*Math.sin(t*14); HSC.H.svgEl(fl,'path',{d:'M180,258 Q190,'+(258-38*f)+' 200,258 Z',fill:H.colors.c2,opacity:0.9}); HSC.H.svgEl(fl,'path',{d:'M185,258 Q190,'+(258-20*f)+' 195,258 Z',fill:H.colors.c5}); });
      draw(); } },
    formula:'<div class="eq"><span class="e">q = <span class="v2">m</span><span class="v3">c</span><span class="v5">ΔT</span></span><span class="e"><span class="v6">n</span> = <span class="frac"><span>m<sub>alcohol</sub></span><span>MM</span></span></span><span class="e">Δ<sub>c</sub>H = −<span class="frac"><span>q</span><span><span class="v6">n</span></span></span></span></div><ul class="vars"><li><b class="v2">m</b> mass of WATER heated (kg)</li><li><b class="v3">c</b> 4.18×10³ J kg⁻¹ K⁻¹</li><li><b class="v5">ΔT</b> temperature rise of water (K)</li><li><b class="v6">n</b> moles of alcohol burnt (mass loss of burner)</li></ul>',
    trap:'<b>Trap:</b> use the mass of <i>water</i> in q = mcΔT (in kg with c = 4.18×10³), not the mass of alcohol, and give Δ<sub>c</sub>H a <b>negative</b> sign in kJ mol⁻¹. "Reliable" = repeat trials and compare consistency; "valid" = controlling variables (same water mass, distance, draught shield).',
    check:{ q:'A student burns ethanol (MM = 46.07 g mol<sup>−1</sup>) in a spirit burner to heat 250 g of water. The water temperature rises from 21.0 °C to 43.5 °C and the burner loses 0.980 g. (a) Calculate the experimental molar enthalpy of combustion of ethanol. (b) The data value is −1367 kJ mol<sup>−1</sup>. Identify TWO reasons for the difference.', marks:5,
      steps:['ΔT = 43.5 − 21.0 = 22.5 K; q = mcΔT = 0.250 × 4.18×10³ × 22.5 = 2.35×10⁴ J = 23.5 kJ.','n(ethanol) = 0.980 / 46.07 = 0.02127 mol.','Δ<sub>c</sub>H = −q/n = −23.5 / 0.02127 = <b>−1.11×10³ kJ mol<sup>−1</sup></b> (3 s.f.).','(b) Heat lost to surroundings (air, can, thermometer) rather than water; incomplete combustion (soot/CO) releases less energy; also evaporation of alcohol from the wick inflates mass loss.'],
      criteria:[['Correct q with water mass in kg and ΔT',1],['Correct moles of ethanol',1],['Correct ΔcH with negative sign and kJ mol⁻¹',1],['Two valid sources of error explained',2]] } },

  { id:'c7b-t1-4', title:'Reactions of alcohols',
    syllabus:'write equations, state conditions and predict products to represent the reactions of alcohols, including combustion, dehydration, substitution with HX, oxidation',
    intuition:'<p>Alcohols react at the –OH and the C–OH carbon. Burn them → CO<sub>2</sub> + H<sub>2</sub>O; strip out water with hot conc. H<sub>2</sub>SO<sub>4</sub> → alkene; swap –OH for a halogen with HX → haloalkane; remove H from O–H and C–H with an oxidant → C=O compounds.</p>',
    visual:{ init:function(root,H){
      var W=720,Hh=320, s=H.svg(root,W,Hh); bg(s,W,Hh); var g=H.svgEl(s,'g'); var c=H.controls(root), ro=H.readout(root);
      var rx={
        comb:{t:'Combustion',eq:'C₂H₅OH(l) + 3O₂(g) → 2CO₂(g) + 3H₂O(l)',cond:'excess O₂, ignition',prod:'carbon dioxide + water',col:H.colors.c2,type:'exothermic redox'},
        dehy:{t:'Dehydration (elimination)',eq:'C₂H₅OH → CH₂=CH₂ + H₂O',cond:'conc. H₂SO₄ (or H₃PO₄) catalyst, ~170 °C',prod:'ethene (alkene) + water',col:H.colors.c3,type:'elimination'},
        sub:{t:'Substitution with HX',eq:'C₂H₅OH + HBr → C₂H₅Br + H₂O',cond:'conc. HX (e.g. NaBr + H₂SO₄), heat/reflux',prod:'bromoethane (haloalkane) + water',col:H.colors.c4,type:'substitution'},
        ox:{t:'Oxidation',eq:'3C₂H₅OH + 2Cr₂O₇²⁻ + 16H⁺ → 3CH₃COOH + 4Cr³⁺ + 11H₂O',cond:'acidified K₂Cr₂O₇ or KMnO₄, heat under reflux',prod:'ethanoic acid (via ethanal)',col:H.colors.c1,type:'oxidation'}};
      var tg=H.toggle(c,{label:'Reaction',options:[{value:'comb',label:'Combustion'},{value:'dehy',label:'Dehydration'},{value:'sub',label:'+ HX'},{value:'ox',label:'Oxidation'}],value:'dehy',onChange:draw});
      function draw(){ H.clear(g); var r=rx[tg.value];
        T(g,W/2,34,r.t,r.col,18,'middle',700);
        // ethanol structure left
        var y=140; A(g,70,y,'H',H.colors.muted); B(g,82,y,108,y); A(g,120,y,'C'); B(g,132,y,168,y); A(g,180,y,'C'); B(g,192,y,218,y,1,H.colors.c1); A(g,230,y,'O',H.colors.c1); B(g,242,y,262,y,1,H.colors.c1); A(g,274,y,'H',H.colors.c1);
        [[120,y-40],[120,y+40],[180,y-40],[180,y+40]].forEach(function(p){ B(g,p[0],y+(p[1]<y?-12:12),p[0],p[1]+(p[1]<y?10:-10)); A(g,p[0],p[1],'H',H.colors.muted); });
        // highlight bonds broken
        if(tg.value==='dehy'){ C(g,120,y+40,14,'none',r.col); C(g,230,y,16,'none',r.col); T(g,175,y+78,'H from C₂ + OH from C₁ removed as H₂O',r.col,12); }
        if(tg.value==='sub'){ L(g,198,y-14,212,y+14,r.col,3); T(g,205,y+78,'C–O bond breaks; Br replaces OH',r.col,12); }
        if(tg.value==='ox'){ C(g,180,y+40,14,'none',r.col); C(g,274,y,14,'none',r.col); T(g,215,y+78,'H on C–OH carbon + H on O removed',r.col,12); }
        if(tg.value==='comb'){ T(g,175,y+78,'all C–C, C–H, C–O, O–H bonds broken',r.col,12); }
        H.arrow(g,310,y,400,y,r.col,3); T(g,355,y-14,'→',r.col,1);
        T(g,355,y+24,'conditions',H.colors.muted,11);
        // product box
        R(g,420,85,280,110,r.col,'#121a27'); T(g,560,120,r.prod,H.colors.fg,15,'middle',600); T(g,560,150,'reaction type: '+r.type,H.colors.fg2,13); T(g,560,175,tg.value==='ox'?'orange Cr₂O₇²⁻ → green Cr³⁺':'',H.colors.c3,12);
        R(g,30,230,660,72,H.colors.line2,'#121a27'); T(g,W/2,258,r.eq,H.colors.fg,15.5,'middle',600); T(g,W/2,286,'Conditions: '+r.cond,r.col,13.5);
        ro.innerHTML='<b>'+r.t+'</b>: '+r.eq+' &nbsp;|&nbsp; '+r.cond;
      } draw(); } },
    formula:'<div class="eq"><span class="e"><span class="v2">C<sub>n</sub>H<sub>2n+1</sub>OH + <span class="frac"><span>3n</span><span>2</span></span>O<sub>2</sub> → nCO<sub>2</sub> + (n+1)H<sub>2</sub>O</span></span><span class="e"><span class="v3">R–CH<sub>2</sub>CH<sub>2</sub>OH → R–CH=CH<sub>2</sub> + H<sub>2</sub>O</span></span><span class="e"><span class="v4">R–OH + HX → R–X + H<sub>2</sub>O</span></span><span class="e"><span class="v1">RCH<sub>2</sub>OH → RCHO → RCOOH</span></span></div><ul class="vars"><li><b class="v2">combustion</b> excess O<sub>2</sub></li><li><b class="v3">dehydration</b> conc. H<sub>2</sub>SO<sub>4</sub>, heat</li><li><b class="v4">substitution</b> HX, heat</li><li><b class="v1">oxidation</b> H<sup>+</sup>/Cr<sub>2</sub>O<sub>7</sub><sup>2−</sup> or H<sup>+</sup>/MnO<sub>4</sub><sup>−</sup></li></ul>',
    trap:'<b>Trap:</b> conc. H<sub>2</sub>SO<sub>4</sub> is a <i>catalyst</i> in dehydration, not a reactant — and dehydration of an unsymmetrical 2° alcohol (e.g. butan-2-ol) gives a <b>mixture</b> of alkenes (but-1-ene and but-2-ene).',
    check:{ q:'Propan-2-ol is used in three separate reactions. For each, write a balanced equation using structural or condensed formulae, state the conditions, and name the organic product: (a) dehydration, (b) reaction with HCl, (c) oxidation.', marks:5,
      steps:['(a) CH<sub>3</sub>CH(OH)CH<sub>3</sub> → CH<sub>2</sub>=CHCH<sub>3</sub> + H<sub>2</sub>O; conc. H<sub>2</sub>SO<sub>4</sub>, heat; product <b>propene</b>.','(b) CH<sub>3</sub>CH(OH)CH<sub>3</sub> + HCl → CH<sub>3</sub>CHClCH<sub>3</sub> + H<sub>2</sub>O; conc. HCl, heat; product <b>2-chloropropane</b>.','(c) CH<sub>3</sub>CH(OH)CH<sub>3</sub> + [O] → CH<sub>3</sub>COCH<sub>3</sub> + H<sub>2</sub>O; acidified K<sub>2</sub>Cr<sub>2</sub>O<sub>7</sub>, heat; product <b>propanone</b> (ketone; secondary alcohol → no further oxidation).'],
      criteria:[['Correct dehydration equation, conditions and product',2],['Correct substitution equation and product name',1],['Correct oxidation product (propanone) with oxidant/conditions',2]] } },

  { id:'c7b-t1-5', title:'Producing alcohols: substitution and fermentation',
    syllabus:'investigate the production of alcohols, including substitution reactions of halogenated organic compounds and fermentation',
    intuition:'<p>Two routes: chemically, a hydroxide ion knocks a halogen off a haloalkane (R–X + OH⁻ → R–OH + X⁻). Biologically, yeast enzymes break glucose into ethanol and CO<sub>2</sub> without oxygen — slow, warm, and it stops near 15% ethanol because the alcohol kills the yeast.</p>',
    visual:{ init:function(root,H){
      var W=720,Hh=330, s=H.svg(root,W,Hh); bg(s,W,Hh); var g=H.svgEl(s,'g'), an=H.svgEl(s,'g'); var c=H.controls(root), ro=H.readout(root);
      var tg=H.toggle(c,{label:'Route',options:[{value:'f',label:'Fermentation'},{value:'s',label:'Substitution of R–X'}],value:'f',onChange:draw});
      var tp=H.slider(c,{label:'Temperature (°C)',min:5,max:60,step:1,value:35,onInput:draw});
      var ox=H.toggle(c,{label:'Air',options:[{value:'an',label:'anaerobic'},{value:'ae',label:'aerobic'}],value:'an',onChange:draw});
      var rate=0;
      function draw(){ H.clear(g); var T0=tp.value;
        if(tg.value==='f'){
          tp.wrap.style.display=''; ox.wrap.style.display='';
          rate = Math.max(0, Math.exp(-Math.pow((T0-35)/11,2))) * (T0>45? Math.max(0,1-(T0-45)/10):1) * (ox.value==='an'?1:0.1);
          R(g,60,80,180,200,H.colors.fg2,'#1a2233',14); HSC.H.svgEl(g,'rect',{x:62,y:120,width:176,height:158,fill:H.colors.c5+'22'});
          T(g,150,70,'glucose solution + yeast',H.colors.fg2,12); L(g,150,80,150,40,H.colors.fg2,3); L(g,150,40,300,40,H.colors.fg2,3); L(g,300,40,300,110,H.colors.fg2,3);
          R(g,270,110,60,80,H.colors.fg2,'#1a2233',6); HSC.H.svgEl(g,'rect',{x:272,y:140,width:56,height:48,fill:'#dfe7ef33'}); T(g,300,208,'limewater',H.colors.fg2,11); T(g,300,224,'turns milky (CO₂)',H.colors.fg2,11);
          // rate graph
          var gx=400,gy=70,gw=290,gh=150; R(g,gx-10,gy-30,gw+20,gh+70,H.colors.line2,'#121a27'); T(g,gx+gw/2,gy-10,'yeast enzyme activity vs T',H.colors.fg2,12);
          var d=''; for(var x=5;x<=60;x++){ var r=Math.exp(-Math.pow((x-35)/11,2))*(x>45?Math.max(0,1-(x-45)/10):1); d+=(x===5?'M':'L')+(gx+(x-5)/55*gw)+','+(gy+gh-r*gh); } HSC.H.svgEl(g,'path',{d:d,fill:'none',stroke:H.colors.c3,'stroke-width':2.4});
          C(g,gx+(T0-5)/55*gw,gy+gh-rate*gh/(ox.value==='an'?1:0.1)*(ox.value==='an'?1:1),6,H.colors.c5);
          L(g,gx,gy+gh,gx+gw,gy+gh,H.colors.line2,1.4); T(g,gx,gy+gh+16,'5',H.colors.muted,11); T(g,gx+gw,gy+gh+16,'60 °C',H.colors.muted,11); T(g,gx+(30/55)*gw,gy+gh+16,'35',H.colors.muted,11);
          T(g,W/2,300,'C₆H₁₂O₆(aq) → 2C₂H₅OH(aq) + 2CO₂(g)   yeast (zymase), ~35 °C, anaerobic, pH ≈ 4–5',H.colors.c5,14,'middle',600);
          T(g,545,265,ox.value==='ae'?'O₂ present → yeast respire to CO₂ + H₂O, little ethanol':(T0>45?'enzymes denatured':'ethanol production rate: '+Math.round(rate*100)+'%'),ox.value==='ae'||T0>45?H.colors.bad:H.colors.c3,12.5,'middle',600);
          ro.innerHTML='Relative fermentation rate <b>'+Math.round(rate*100)+'%</b>. Ethanol is limited to ~15% v/v (toxic to yeast); separate by fractional distillation.';
        } else {
          tp.wrap.style.display='none'; ox.wrap.style.display='none'; rate=0;
          T(g,W/2,40,'Nucleophilic substitution: hydroxide replaces halogen',H.colors.fg,16,'middle',700);
          var y=140; A(g,90,y,'CH₃',H.colors.fg,16); B(g,118,y,160,y); A(g,180,y,'CH₂',H.colors.fg,16); B(g,205,y,250,y,1,H.colors.c4); A(g,268,y,'Br',H.colors.c4,18);
          A(g,180,y+70,'OH⁻',H.colors.c1,18); H.arrow(g,180,y+52,180,y+18,H.colors.c1,2.2);
          H.arrow(g,320,y,410,y,H.colors.fg2,3); T(g,365,y-14,'NaOH(aq), heat',H.colors.fg2,12); T(g,365,y+22,'reflux',H.colors.fg2,12);
          A(g,460,y,'CH₃',H.colors.fg,16); B(g,488,y,530,y); A(g,550,y,'CH₂',H.colors.fg,16); B(g,575,y,610,y,1,H.colors.c1); A(g,630,y,'OH',H.colors.c1,18);
          A(g,630,y+70,'+ Br⁻',H.colors.c4,16);
          R(g,40,240,640,60,H.colors.line2,'#121a27'); T(g,W/2,265,'CH₃CH₂Br + NaOH(aq) → CH₃CH₂OH + NaBr',H.colors.fg,15.5,'middle',600); T(g,W/2,288,'bromoethane → ethanol (aqueous hydroxide, heat under reflux)',H.colors.c1,13);
          ro.innerHTML='Haloalkane + OH⁻(aq) → alcohol + halide ion. Reactivity: C–I > C–Br > C–Cl (weaker C–X bond breaks more easily).';
        }
      }
      var bub=[]; for(var i=0;i<14;i++) bub.push({x:80+Math.random()*140,y:270-Math.random()*150});
      H.loop(root,function(t,dt){ H.clear(an); if(tg.value!=='f') return; bub.forEach(function(b){ b.y-=dt*90*rate; if(b.y<122){ b.y=272; b.x=80+Math.random()*140; } C(an,b.x,b.y,3.5,'none',H.colors.fg2); }); for(var k=0;k<5;k++){ var yy=180-((t*50*rate+k*12)%40); C(an,296+(k%2)*8,yy,2.5,'none',H.colors.fg2);} });
      draw(); } },
    formula:'<div class="eq"><span class="e"><span class="v5">C<sub>6</sub>H<sub>12</sub>O<sub>6</sub>(aq) → 2C<sub>2</sub>H<sub>5</sub>OH(aq) + 2CO<sub>2</sub>(g)</span></span><span class="e"><span class="v4">R–X</span> + <span class="v1">OH<sup>−</sup></span> → R–<span class="v1">OH</span> + X<sup>−</sup></span><span class="e">(industrial: CH<sub>2</sub>=CH<sub>2</sub> + H<sub>2</sub>O → C<sub>2</sub>H<sub>5</sub>OH, H<sub>3</sub>PO<sub>4</sub>, 300 °C)</span></div><ul class="vars"><li><b class="v5">fermentation</b> yeast, 30–40 °C, anaerobic, ≤ ~15% ethanol</li><li><b class="v4">R–X</b> haloalkane</li><li><b class="v1">OH⁻</b> from NaOH(aq) / KOH(aq), heat</li></ul>',
    trap:'<b>Trap:</b> fermentation must be <b>anaerobic</b> — with O<sub>2</sub> yeast respire glucose fully to CO<sub>2</sub> + H<sub>2</sub>O. And use <i>aqueous</i> NaOH for substitution: ethanolic (alcoholic) KOH favours elimination to an alkene instead.',
    check:{ q:'A student ferments 90.0 g of glucose (MM = 180.16 g mol<sup>−1</sup>). (a) Write the balanced equation including conditions. (b) Calculate the maximum mass of ethanol (MM = 46.07 g mol<sup>−1</sup>) produced. (c) Explain why the CO<sub>2</sub> outlet uses an airlock.', marks:4,
      steps:['(a) C<sub>6</sub>H<sub>12</sub>O<sub>6</sub>(aq) → 2C<sub>2</sub>H<sub>5</sub>OH(aq) + 2CO<sub>2</sub>(g); yeast, ~35 °C, anaerobic.','(b) n(glucose) = 90.0/180.16 = 0.4996 mol; n(ethanol) = 2 × 0.4996 = 0.9991 mol.','m(ethanol) = 0.9991 × 46.07 = <b>46.0 g</b>.','(c) The airlock lets CO<sub>2</sub> escape but stops O<sub>2</sub> entering, keeping conditions anaerobic so yeast produce ethanol (and prevents contamination/oxidation to ethanoic acid).'],
      criteria:[['Balanced equation with yeast/anaerobic/temperature',1],['Correct mole ratio 1:2',1],['Correct mass 46.0 g',1],['Explains airlock maintains anaerobic conditions',1]] } },

  { id:'c7b-t1-6', title:'Oxidation products of 1° and 2° alcohols',
    syllabus:'investigate the products of the oxidation of primary and secondary alcohols',
    intuition:'<p>Oxidation removes two H atoms (one from O–H, one from the C–OH carbon) to make C=O. A primary alcohol becomes an aldehyde, which oxidises further to a carboxylic acid unless you distil it off quickly. A secondary alcohol stops at a ketone; a tertiary alcohol has no H to lose.</p>',
    visual:{ init:function(root,H){
      var W=720,Hh=330, s=H.svg(root,W,Hh); bg(s,W,Hh); var g=H.svgEl(s,'g'); var c=H.controls(root), ro=H.readout(root);
      var ty=H.toggle(c,{label:'Alcohol',options:[{value:'1',label:'1° propan-1-ol'},{value:'2',label:'2° propan-2-ol'},{value:'3',label:'3° 2-methylpropan-2-ol'}],value:'1',onChange:draw});
      var ap=H.toggle(c,{label:'Set-up',options:[{value:'d',label:'distil immediately'},{value:'r',label:'reflux'}],value:'r',onChange:draw});
      var pr=H.slider(c,{label:'Reaction progress',min:0,max:1,step:0.01,value:1,onInput:draw});
      function node(x,y,name,form,col,on){ R(g,x-85,y-36,170,72,on?col:H.colors.line2,on?col+'22':'#121a27'); T(g,x,y-6,name,on?H.colors.fg:H.colors.muted,14,'middle',600); T(g,x,y+18,form,on?col:H.colors.muted,13); }
      function draw(){ H.clear(g); var p=pr.value, t=ty.value;
        var y=130, stage = t==='3'?0:(t==='2'?(p>0.4?1:0):(p<0.4?0:(ap.value==='d'||p<0.75?1:2)));
        if(t==='1'){ node(110,y,'propan-1-ol','CH₃CH₂CH₂OH',H.colors.c1,stage===0); node(360,y,'propanal (aldehyde)','CH₃CH₂CHO',H.colors.c2,stage===1); node(610,y,'propanoic acid','CH₃CH₂COOH',H.colors.c3,stage===2);
          H.arrow(g,197,y,270,y,stage>=1?H.colors.c2:H.colors.line2,2.6); H.arrow(g,447,y,520,y,stage>=2?H.colors.c3:H.colors.line2,2.6,{dash:ap.value==='d'?'5 5':null});
          T(g,485,y-46,ap.value==='d'?'blocked: aldehyde distilled off':'[O] under reflux',ap.value==='d'?H.colors.warn:H.colors.c3,12); T(g,233,y-46,'[O]',H.colors.c2,12); }
        if(t==='2'){ node(200,y,'propan-2-ol','CH₃CH(OH)CH₃',H.colors.c1,stage===0); node(520,y,'propanone (ketone)','CH₃COCH₃',H.colors.c2,stage===1); H.arrow(g,287,y,430,y,stage>=1?H.colors.c2:H.colors.line2,2.6); T(g,360,y-46,'[O]',H.colors.c2,12); T(g,520,y+60,'no further oxidation (would need C–C bond broken)',H.colors.muted,12); }
        if(t==='3'){ node(200,y,'2-methylpropan-2-ol','(CH₃)₃COH',H.colors.c1,true); H.arrow(g,287,y,430,y,H.colors.bad,2.6,{dash:'5 5'}); T(g,360,y-14,'✗',H.colors.bad,22,'middle',700); T(g,520,y+6,'no reaction',H.colors.bad,16,'middle',700); }
        // colour beaker
        var frac = t==='3'?0:Math.min(1,p*(t==='1'&&ap.value==='r'?1:0.7)/0.9); var orange=[255,150,40], green=[60,200,110];
        var col='rgb('+orange.map(function(v,i){return Math.round(v+(green[i]-v)*frac);}).join(',')+')';
        R(g,260,215,200,90,H.colors.fg2,'#1a2233',10); HSC.H.svgEl(g,'rect',{x:262,y:235,width:196,height:68,fill:col,opacity:0.65});
        T(g,360,320,'acidified Cr₂O₇²⁻ (orange) → Cr³⁺ (green)',H.colors.fg2,12);
        T(g,580,250,t==='3'?'stays orange':'test product:',H.colors.fg2,12.5);
        T(g,580,272,t==='1'?(stage===1?'aldehyde: Tollens’ → silver mirror':(stage===2?'acid: Na₂CO₃ → CO₂ fizz':'')):(t==='2'&&stage===1?'ketone: no Tollens’ reaction':''),H.colors.c5,12);
        ro.innerHTML= t==='1'?'Primary alcohol → <b>aldehyde</b> (distil off as it forms; lower BP, no H-bonding) → <b>carboxylic acid</b> (reflux, excess oxidant).':(t==='2'?'Secondary alcohol → <b>ketone</b> only.':'Tertiary alcohol: <b>no oxidation</b> — no H on carbinol carbon.');
      } draw(); } },
    formula:'<div class="eq"><span class="e"><span class="v1">RCH<sub>2</sub>OH</span> →<sup>[O]</sup> <span class="v2">RCHO</span> →<sup>[O]</sup> <span class="v3">RCOOH</span></span><span class="e"><span class="v1">R<sub>2</sub>CHOH</span> →<sup>[O]</sup> <span class="v2">R<sub>2</sub>CO</span></span><span class="e">Cr<sub>2</sub>O<sub>7</sub><sup>2−</sup> + 14H<sup>+</sup> + 6e<sup>−</sup> → 2Cr<sup>3+</sup> + 7H<sub>2</sub>O</span></div><ul class="vars"><li><b class="v1">alcohol</b> reactant</li><li><b class="v2">aldehyde / ketone</b> first oxidation product</li><li><b class="v3">carboxylic acid</b> needs reflux & excess oxidant</li></ul>',
    trap:'<b>Trap:</b> to stop at the aldehyde you must <b>distil</b> it out as it forms (aldehyde has the lowest BP — no H-bonding); reflux returns it to the flask so it oxidises all the way to the acid.',
    check:{ q:'Butan-1-ol and butan-2-ol are each heated with excess acidified potassium dichromate under reflux. (a) Name and give the condensed formula of the final organic product of each. (b) Describe one chemical test that would distinguish the two products, with expected observations.', marks:4,
      steps:['Butan-1-ol (1°) → butanal → <b>butanoic acid</b>, CH<sub>3</sub>CH<sub>2</sub>CH<sub>2</sub>COOH (reflux oxidises fully).','Butan-2-ol (2°) → <b>butanone</b>, CH<sub>3</sub>COCH<sub>2</sub>CH<sub>3</sub>.','Add sodium carbonate (or NaHCO<sub>3</sub>) solution to each.','Butanoic acid effervesces (CO<sub>2</sub> bubbles turn limewater milky); butanone shows no change.'],
      criteria:[['Butanoic acid named with formula',1],['Butanone named with formula',1],['Appropriate test identified',1],['Correct observations for both',1]] } },

  { id:'c7b-t1-7', title:'Fossil fuels vs biofuels (ethanol)',
    syllabus:'compare and contrast fuels from organic sources to biofuels, including ethanol',
    intuition:'<p>Petrol (octane) is ancient carbon: burning it adds new CO<sub>2</sub> to the atmosphere. Ethanol from fermented crops recycles carbon the plants just absorbed, so it is renewable — but it releases less energy per gram (it is already partly oxidised) and needs farmland, water and energy to make.</p>',
    visual:{ init:function(root,H){
      var W=720,Hh=320, s=H.svg(root,W,Hh); bg(s,W,Hh); var g=H.svgEl(s,'g'); var c=H.controls(root), ro=H.readout(root);
      var sl=H.slider(c,{label:'Ethanol in blend (% v/v), E',min:0,max:100,step:5,value:10,onInput:draw,color:H.colors.c3});
      function draw(){ H.clear(g); var e=sl.value/100;
        // per mL energy: octane 0.703 g/mL × 47.9 kJ/g = 33.7; ethanol 0.789 × 29.7 = 23.4
        var Eml = (1-e)*33.7 + e*23.4;
        T(g,W/2,28,'Blend E'+sl.value+' — energy & carbon',H.colors.fg,16,'middle',700);
        barChart(g,40,60,320,180,[['octane',33.7,H.colors.c2],['ethanol',23.4,H.colors.c3],['E'+sl.value+' blend',Eml,H.colors.c5,Eml.toFixed(1)]],40,'');
        T(g,200,52,'energy released per mL of fuel (kJ mL⁻¹)',H.colors.fg2,12);
        T(g,200,290,'per gram: octane 47.9, ethanol 29.7 kJ g⁻¹',H.colors.fg2,12);
        // carbon cycle
        var fos=(1-e);
        R(g,400,50,300,240,H.colors.line2,'#121a27');
        T(g,550,74,'Net "new" CO₂ added per litre burnt',H.colors.fg2,12.5);
        HSC.H.svgEl(g,'rect',{x:430,y:220-150*fos,width:70,height:150*fos,fill:H.colors.bad+'66',stroke:H.colors.bad}); T(g,465,240,'fossil C',H.colors.bad,12);
        HSC.H.svgEl(g,'rect',{x:540,y:220-150*e,width:70,height:150*e,fill:H.colors.c3+'44',stroke:H.colors.c3}); T(g,575,240,'recycled C',H.colors.c3,12);
        T(g,660,122,'plants',H.colors.c3,12); H.arrow(g,640,150,615,180,H.colors.c3,2); T(g,660,138,'absorb CO₂',H.colors.c3,11);
        T(g,550,272,'(ignores farming/distillation energy inputs)',H.colors.muted,11);
        ro.innerHTML='E'+sl.value+' delivers <b>'+Eml.toFixed(1)+' kJ mL⁻¹</b> ('+Math.round(Eml/33.7*100)+'% of pure petrol) → more fuel per km, but '+Math.round(e*100)+'% of its carbon is recently fixed (renewable).';
      } draw(); } },
    formula:'<div class="eq"><span class="e"><span class="v2">C<sub>8</sub>H<sub>18</sub> + <span class="frac"><span>25</span><span>2</span></span>O<sub>2</sub> → 8CO<sub>2</sub> + 9H<sub>2</sub>O</span> &nbsp;ΔH = −5470 kJ mol<sup>−1</sup></span><span class="e"><span class="v3">C<sub>2</sub>H<sub>5</sub>OH + 3O<sub>2</sub> → 2CO<sub>2</sub> + 3H<sub>2</sub>O</span> &nbsp;ΔH = −1367 kJ mol<sup>−1</sup></span></div><ul class="vars"><li><b class="v2">fossil (octane)</b> 47.9 kJ g⁻¹, non-renewable, ancient carbon → net CO<sub>2</sub> increase</li><li><b class="v3">biofuel (ethanol)</b> 29.7 kJ g⁻¹, renewable, cleaner burning (contains O), absorbs water, needs land</li><li>Similarities: both organic, both release CO<sub>2</sub> + H<sub>2</sub>O, both exothermic</li></ul>',
    trap:'<b>Trap:</b> ethanol is NOT "carbon neutral" outright — it still emits CO<sub>2</sub> when burnt and fossil energy is used in farming, fermentation and distillation. Say "potentially lower net CO<sub>2</sub>" and give both sides.',
    check:{ q:'Using the data (octane: ΔcH = −5470 kJ mol<sup>−1</sup>, MM = 114.2 g mol<sup>−1</sup>; ethanol: ΔcH = −1367 kJ mol<sup>−1</sup>, MM = 46.07 g mol<sup>−1</sup>), (a) calculate the energy released per gram of each fuel and (b) evaluate the use of ethanol as a replacement for petrol.', marks:5,
      steps:['Octane: 5470 / 114.2 = <b>47.9 kJ g<sup>−1</sup></b>.','Ethanol: 1367 / 46.07 = <b>29.7 kJ g<sup>−1</sup></b> — about 62% of octane, because ethanol is already partially oxidised (contains O).','Advantages: renewable (from crops); carbon recently absorbed by photosynthesis gives potentially lower net CO<sub>2</sub>; more complete combustion (less CO/soot).','Disadvantages: less energy per gram/litre (more fuel needed); land/water competing with food; energy inputs for fertiliser and distillation; hygroscopic/corrosive in engines.','Judgement: useful as a blend (E10) to reduce fossil fuel use, but not a complete replacement.'],
      criteria:[['Correct energy per gram for both fuels',2],['Advantages of ethanol identified',1],['Disadvantages of ethanol identified',1],['Clear judgement supported by evidence',1]] } }
  ] },

/* ===================== ORGANIC ACIDS AND BASES ===================== */
{ id:'c7b-t2', title:'Organic acids and bases', iq:'Inquiry question: What are the properties of organic acids and bases?',
  points:[
  { id:'c7b-t2-1', title:'Functional groups: C=O, amines, amides, acids',
    syllabus:'investigate the structural formulae, properties and functional group including primary, secondary and tertiary alcohols; aldehydes and ketones; amines and amides; carboxylic acids',
    intuition:'<p>Each family is defined by the atoms around one carbon. Put C=O at the end of a chain → aldehyde; in the middle → ketone; add an –OH to that C=O → carboxylic acid; swap the –OH for –NH<sub>2</sub> → amide. An amine is just N bonded to alkyl groups (no C=O).</p>',
    visual:{ init:function(root,H){
      var W=720,Hh=300, s=H.svg(root,W,Hh); bg(s,W,Hh); var g=H.svgEl(s,'g'); var c=H.controls(root), ro=H.readout(root);
      var F={
        ald:{n:'Aldehyde',ex:'propanal CH₃CH₂CHO',suf:'-al',a:[['H',H.colors.muted]],c:H.colors.c2},
        ket:{n:'Ketone',ex:'propanone CH₃COCH₃',suf:'-one',a:[['CH₃',H.colors.fg]],c:H.colors.c2},
        acid:{n:'Carboxylic acid',ex:'ethanoic acid CH₃COOH',suf:'-oic acid',a:[['O–H',H.colors.c1]],c:H.colors.c3},
        amide:{n:'Amide (1°)',ex:'ethanamide CH₃CONH₂',suf:'-amide',a:[['NH₂',H.colors.c6]],c:H.colors.c4},
        amine:{n:'Amine (1°)',ex:'ethanamine CH₃CH₂NH₂',suf:'-amine',a:null,c:H.colors.c6}};
      var tg=H.toggle(c,{label:'Family',options:[{value:'ald',label:'Aldehyde'},{value:'ket',label:'Ketone'},{value:'acid',label:'Acid'},{value:'amide',label:'Amide'},{value:'amine',label:'Amine'}],value:'acid',onChange:draw});
      function draw(){ H.clear(g); var f=F[tg.value]; var cx=300, cy=160;
        T(g,W/2,36,f.n+' — suffix "'+f.suf+'"',f.c,18,'middle',700);
        if(tg.value==='amine'){ A(g,cx-120,cy,'CH₃',H.colors.fg); B(g,cx-92,cy,cx-50,cy); A(g,cx-30,cy,'CH₂',H.colors.fg); B(g,cx-4,cy,cx+40,cy,1,f.c); A(g,cx+60,cy,'N',f.c,20); B(g,cx+70,cy-10,cx+100,cy-45,1,f.c); B(g,cx+70,cy+10,cx+100,cy+45,1,f.c); A(g,cx+110,cy-55,'H',f.c); A(g,cx+110,cy+55,'H',f.c); C(g,cx+60,cy,30,'none',f.c); T(g,cx+60,cy-34,'lone pair : (base)',f.c,11.5);
        } else {
          A(g,cx-120,cy,'CH₃',H.colors.fg); B(g,cx-92,cy,cx-14,cy); A(g,cx,cy,'C',H.colors.c5,20); B(g,cx,cy-14,cx,cy-62,2,H.colors.c2); A(g,cx,cy-76,'O',H.colors.c2,20);
          var a=f.a[0]; B(g,cx+14,cy,cx+70,cy,1,a[1]); A(g,cx+100,cy,a[0],a[1],18);
          HSC.H.svgEl(g,'rect',{x:cx-24,y:cy-100,width:tg.value==='ket'?48:170,height:126,rx:12,fill:'none',stroke:f.c,'stroke-dasharray':'5 4'});
          T(g,cx,cy+50,tg.value==='ket'?'carbonyl (C=O) between two C':'functional group',f.c,12);
        }
        R(g,480,70,220,190,H.colors.line2,'#121a27');
        var props={ald:['C=O polar: dipole–dipole','no O–H → no H-bond donors','BP < alcohol of similar M','oxidised → acid (Tollens’ +)'],ket:['C=O polar: dipole–dipole','no H-bond donors','BP < alcohol of similar M','resists oxidation'],acid:['–COOH: strong H-bonding','forms H-bonded dimers','weak acid, pKa ≈ 4.8','reacts with carbonates → CO₂'],amide:['N–H and C=O: extensive H-bonds','highest BP of the series','neutral (not basic)','solid at room T (ethanamide)'],amine:['N–H: H-bonding (weaker than O–H)','weak base (N lone pair)','fishy smell','3° amines: no N–H'] }[tg.value];
        T(g,590,96,f.ex,H.colors.fg,13,'middle',600); props.forEach(function(p,i){ T(g,495,132+i*30,'• '+p,H.colors.fg2,12.5,'start'); });
        ro.innerHTML='<b>'+f.n+'</b> e.g. '+f.ex+' · name ends in <b>'+f.suf+'</b>';
      } draw(); } },
    formula:'<div class="eq"><span class="e"><span class="v2">R–CHO</span></span><span class="e"><span class="v2">R–CO–R′</span></span><span class="e"><span class="v3">R–COOH</span></span><span class="e"><span class="v4">R–CONH<sub>2</sub></span></span><span class="e"><span class="v6">R–NH<sub>2</sub></span></span></div><ul class="vars"><li><b class="v2">aldehyde / ketone</b> carbonyl C=O (-al / -one)</li><li><b class="v3">carboxylic acid</b> –COOH (-oic acid)</li><li><b class="v4">amide</b> –CONH<sub>2</sub> (-amide)</li><li><b class="v6">amine</b> –NH<sub>2</sub> (-amine / amino-)</li></ul>',
    trap:'<b>Trap:</b> amines and amides are NOT the same base: amines are weak bases, but amides are essentially neutral because the C=O pulls the N lone pair into resonance. Also the C=O carbon counts in the parent chain (propanal has 3 C).',
    check:{ q:'Four compounds each contain three carbon atoms: propanal, propanone, propanoic acid and propanamide. (a) Draw/write condensed structural formulae for each and circle the functional group. (b) Identify which can act as an H-bond donor to each other and explain.', marks:4,
      steps:['Propanal CH<sub>3</sub>CH<sub>2</sub>CHO (aldehyde, C=O at chain end); propanone CH<sub>3</sub>COCH<sub>3</sub> (ketone, C=O on C2).','Propanoic acid CH<sub>3</sub>CH<sub>2</sub>COOH (–COOH); propanamide CH<sub>3</sub>CH<sub>2</sub>CONH<sub>2</sub> (–CONH<sub>2</sub>).','Propanoic acid (O–H) and propanamide (N–H) have H bonded to a highly electronegative O or N → can donate H-bonds between molecules.','Propanal and propanone have no O–H/N–H, so only dipole–dipole (plus dispersion) between molecules.'],
      criteria:[['Correct structures for all four',2],['Identifies acid and amide as H-bond donors',1],['Explains with reference to O–H / N–H',1]] } },

  { id:'c7b-t2-2', title:'Properties of acids, amines and amides',
    syllabus:'explain the properties within and between the homologous series of carboxylic acids, amines and amides with reference to the intermolecular and intramolecular bonding present',
    intuition:'<p>Compare molecules of similar mass and the boiling point simply tracks how strongly they stick together. Acids form H-bonded pairs (dimers) and amides H-bond through both N–H and C=O, so they boil highest; amines H-bond weakly (N is less electronegative than O). Within each series, longer chains add dispersion and lower solubility.</p>',
    visual:{ init:function(root,H){
      var W=720,Hh=340, s=H.svg(root,W,Hh); bg(s,W,Hh); var g=H.svgEl(s,'g'); var c=H.controls(root), ro=H.readout(root);
      var D={
        butane:['butane',58,-0.5,'dispersion only',H.colors.muted],propanal:['propanal',58,48,'dipole–dipole',H.colors.c2],amine:['propan-1-amine',59,48,'H-bond (N–H)',H.colors.c6],alcohol:['propan-1-ol',60,97,'H-bond (O–H)',H.colors.c1],acid:['ethanoic acid',60,118,'H-bond dimers',H.colors.c3],amide:['ethanamide',59,221,'extensive H-bonds',H.colors.c4]};
      var acidBP=[101,118,141,164,186,205], amBP=[-6,17,48,78,104,131];
      var sl=H.slider(c,{label:'Chain length n (series trend)',min:1,max:6,step:1,value:2,onInput:draw,color:H.colors.c2});
      function draw(){ H.clear(g);
        T(g,190,26,'Similar M (58–60 g mol⁻¹): boiling point (°C)',H.colors.fg,13,'middle',700);
        var keys=['butane','propanal','amine','alcohol','acid','amide']; var x0=30,w=340,y0=50,h=220,max=240,zero=y0+h*(max/(max+20));
        L(g,x0,zero,x0+w,zero,H.colors.line2,1.4);
        keys.forEach(function(k,i){ var d=D[k], bw=38, x=x0+i*(w/6)+8, bh=d[2]/(max+20)*h; HSC.H.svgEl(g,'rect',{x:x,y:bh>=0?zero-bh:zero,width:bw,height:Math.abs(bh),fill:d[4]+'55',stroke:d[4],rx:3}); T(g,x+bw/2,(bh>=0?zero-bh:zero)-6,String(d[2]),d[4],12,'middle',600); T(g,x+bw/2,zero+22,['butane','propanal','propylamine','propanol','ethanoic','ethanamide'][i],H.colors.fg2,10); T(g,x+bw/2,zero+36,d[3].split(' ')[0],d[4],9.5); });
        // trend panel
        var px=400,py=40,pw=300,ph=240; R(g,px-10,py-10,pw+20,ph+60,H.colors.line2,'#121a27');
        T(g,px+pw/2,py+8,'Series trend: BP vs n',H.colors.fg,13,'middle',700);
        function line(arr,col){ var d=''; arr.forEach(function(v,i){ d+=(i?'L':'M')+(px+20+i*(pw-40)/5)+','+(py+ph-(v+20)/240*(ph-30)); }); HSC.H.svgEl(g,'path',{d:d,fill:'none',stroke:col,'stroke-width':2.4}); }
        line(acidBP,H.colors.c3); line(amBP,H.colors.c6);
        var n=sl.value, xi=px+20+(n-1)*(pw-40)/5; L(g,xi,py+20,xi,py+ph,H.colors.c2,1.5,'4 4');
        C(g,xi,py+ph-(acidBP[n-1]+20)/240*(ph-30),5,H.colors.c3); C(g,xi,py+ph-(amBP[n-1]+20)/240*(ph-30),5,H.colors.c6);
        T(g,px+pw-10,py+40,'carboxylic acids',H.colors.c3,12,'end'); T(g,px+pw-10,py+ph-40,'1° amines',H.colors.c6,12,'end');
        T(g,px+pw/2,py+ph+24,'n = '+n+': acid '+acidBP[n-1]+' °C · amine '+amBP[n-1]+' °C',H.colors.fg2,12.5);
        T(g,px+pw/2,py+ph+42,n<=4?'small: soluble in water (H-bonds to water)':'longer tail: solubility falls',n<=4?H.colors.c3:H.colors.warn,11.5);
        ro.innerHTML='Order at similar M: alkane < aldehyde ≈ amine < alcohol < carboxylic acid < amide. Each +CH<sub>2</sub> adds ≈ 20–25 °C (dispersion).';
      } draw(); } },
    formula:'<div class="eq"><span class="e">BP: <span class="v6">amine</span> &lt; <span class="v1">alcohol</span> &lt; <span class="v3">acid</span> &lt; <span class="v4">amide</span></span><span class="e">↑ chain length ⇒ ↑ dispersion ⇒ ↑ BP, ↓ solubility</span></div><ul class="vars"><li><b class="v3">acid</b> two H-bonds per pair (dimer), polar C=O and O–H</li><li><b class="v4">amide</b> N–H donors + C=O acceptor, many H-bonds</li><li><b class="v6">amine</b> N–H weaker H-bond (N less electronegative than O)</li><li>Intramolecular: covalent bonds; polar C=O, O–H, N–H give the dipoles</li></ul>',
    trap:'<b>Trap:</b> always compare molecules of <i>similar molar mass</i> before citing H-bonding; and tertiary amines (R<sub>3</sub>N) have no N–H, so they cannot H-bond to each other at all.',
    check:{ q:'Explain the order of boiling points: propan-1-amine (48 °C) &lt; propan-1-ol (97 °C) &lt; ethanoic acid (118 °C) &lt; ethanamide (221 °C). All have molar masses of 59–60 g mol<sup>−1</sup>.', marks:4,
      steps:['Similar molar mass → similar dispersion forces, so differences are due to polar groups / H-bonding.','Amine: N–H H-bonding, but N is less electronegative than O so H-bonds are weaker than in the alcohol.','Ethanoic acid: O–H and polar C=O allow two H-bonds between pairs (dimers) → stronger than alcohol.','Ethanamide: two N–H donors and a strong C=O acceptor form an extensive H-bond network → highest BP.'],
      criteria:[['States similar dispersion due to similar M',1],['Explains amine < alcohol (N vs O electronegativity)',1],['Explains acid dimer / extra C=O',1],['Explains amide extensive H-bonding',1]] } },

  { id:'c7b-t2-3', title:'Producing esters in the school lab',
    syllabus:'investigate the production, in a school laboratory, of simple esters',
    intuition:'<p>Heat a carboxylic acid with an alcohol and a few drops of concentrated H<sub>2</sub>SO<sub>4</sub>: the –OH of the acid and the H of the alcohol leave as water and the two halves join through –COO–. It is a slow, reversible equilibrium, so you reflux (boil without losing volatile reactants) and then purify.</p>',
    visual:{ init:function(root,H){
      var W=720,Hh=360, s=H.svg(root,W,Hh); bg(s,W,Hh); var g=H.svgEl(s,'g'), an=H.svgEl(s,'g'); var c=H.controls(root), ro=H.readout(root);
      var acids={'ethanoic':['ethan','oate',2],'propanoic':['propan','oate',3],'butanoic':['butan','oate',4]}, alcs={'methanol':['methyl',1],'ethanol':['ethyl',2],'pentan-1-ol':['pentyl',5]};
      var ta=H.toggle(c,{label:'Acid',options:['ethanoic','propanoic','butanoic'],value:'ethanoic',onChange:draw});
      var tb=H.toggle(c,{label:'Alcohol',options:['methanol','ethanol','pentan-1-ol'],value:'ethanol',onChange:draw});
      var tt=H.slider(c,{label:'Reflux time (min)',min:0,max:60,step:1,value:20,onInput:draw});
      var cat=H.toggle(c,{label:'conc. H₂SO₄',options:[{value:'y',label:'added'},{value:'n',label:'none'}],value:'y',onChange:draw});
      var yieldv=0;
      function draw(){ H.clear(g); var a=acids[ta.value], b=alcs[tb.value]; var k=cat.value==='y'?0.09:0.012; yieldv=67*(1-Math.exp(-k*tt.value));
        // apparatus: flask, heating mantle, Liebig condenser vertical
        HSC.H.svgEl(g,'path',{d:'M100,250 a60,60 0 1,0 80,0 l0,-40 l-80,0 z',fill:'#1a2233',stroke:H.colors.fg2,'stroke-width':2});
        HSC.H.svgEl(g,'path',{d:'M86,290 a55,48 0 0,0 108,0 z',fill:H.colors.c5+'44'});
        R(g,70,320,140,26,H.colors.c2,H.colors.c2+'33',6); T(g,140,338,'heating mantle',H.colors.c2,11);
        R(g,120,40,40,170,H.colors.fg2,'#1a2233',4); R(g,128,40,24,170,H.colors.c1,'#0f141d',3);
        T(g,210,70,'water out',H.colors.c1,11,'start'); H.arrow(g,160,70,205,66,H.colors.c1,1.6); T(g,210,195,'water in',H.colors.c1,11,'start'); H.arrow(g,205,192,160,190,H.colors.c1,1.6);
        T(g,40,130,'Liebig condenser',H.colors.fg2,11,'start'); T(g,40,145,'(reflux, vertical)',H.colors.fg2,11,'start'); T(g,140,385,'',H.colors.fg2,1);
        T(g,140,30,'open top — never stopper',H.colors.warn,11);
        // equation
        var ester=b[0]+' '+a[0]+a[1];
        R(g,270,40,430,110,H.colors.line2,'#121a27');
        T(g,485,70,ta.value+' acid + '+tb.value+' ⇌ ester + water',H.colors.fg,13.5,'middle',600);
        T(g,485,104,ester,H.colors.c3,22,'middle',700);
        T(g,485,134,'alkyl (from alcohol) first · -oate (from acid) second',H.colors.muted,11.5);
        // yield graph
        var gx=290,gy=180,gw=390,gh=120; L(g,gx,gy+gh,gx+gw,gy+gh,H.colors.line2,1.4); L(g,gx,gy,gx,gy+gh,H.colors.line2,1.4);
        var d=''; for(var t=0;t<=60;t++){ d+=(t?'L':'M')+(gx+t/60*gw)+','+(gy+gh-67*(1-Math.exp(-k*t))/100*gh); } HSC.H.svgEl(g,'path',{d:d,fill:'none',stroke:H.colors.c3,'stroke-width':2.4});
        L(g,gx,gy+gh-0.67*gh,gx+gw,gy+gh-0.67*gh,H.colors.muted,1,'4 4'); T(g,gx+gw-4,gy+gh-0.67*gh-6,'equilibrium ≈ 67%',H.colors.muted,11,'end');
        C(g,gx+tt.value/60*gw,gy+gh-yieldv/100*gh,6,H.colors.c5); T(g,gx+gw/2,gy+gh+18,'reflux time (min) →',H.colors.muted,11); T(g,gx+4,gy-6,'% yield',H.colors.muted,11,'start');
        T(g,gx+gw/2,348,'Purify: wash with Na₂CO₃(aq) in separating funnel → dry → distil',H.colors.fg2,12);
        ro.innerHTML='Ester: <b>'+ester+'</b> (C'+(a[2]+b[1])+') · yield after '+tt.value+' min ≈ <b>'+Math.round(yieldv)+'%</b>'+(cat.value==='n'?' — without H₂SO₄ the rate is very slow':'');
      }
      var dr=[]; for(var i=0;i<6;i++) dr.push(Math.random());
      H.loop(root,function(t,dt){ H.clear(an); dr.forEach(function(p,i){ var y=200-((t*30+p*170)%170); C(an,140,40+((t*40+p*170)%170),2.5,H.colors.c5); }); for(var j=0;j<6;j++){ C(an,110+j*12,295-((t*25+j*9)%35),2.5,'none',H.colors.fg2); } });
      draw(); } },
    formula:'<div class="eq"><span class="e"><span class="v3">R–COOH</span> + <span class="v1">R′–OH</span> <span>⇌</span> <span class="v3">R–CO</span>O–<span class="v1">R′</span> + H<sub>2</sub>O</span><span class="e">catalyst: conc. <span class="v5">H<sub>2</sub>SO<sub>4</sub></span>, reflux</span></div><ul class="vars"><li><b class="v3">acid</b> gives the "-oate" part (incl. C=O)</li><li><b class="v1">alcohol</b> gives the alkyl "first word"</li><li><b class="v5">H₂SO₄</b> catalyst + absorbs water (shifts equilibrium right)</li></ul>',
    trap:'<b>Trap:</b> name order is <i>alkyl (alcohol) + alkanoate (acid)</i>: ethanol + propanoic acid → <b>ethyl propanoate</b>, not propyl ethanoate. Reflux is used because reactants/products are volatile and flammable and the reaction is slow — a closed system would be dangerous (pressure).',
    check:{ q:'A student prepares an ester from butanoic acid and methanol. (a) Name the ester and write its condensed structural formula. (b) Explain TWO purposes of heating under reflux and TWO roles of concentrated sulfuric acid. (c) Explain why the crude product is washed with sodium carbonate solution.', marks:5,
      steps:['(a) <b>Methyl butanoate</b>, CH<sub>3</sub>CH<sub>2</sub>CH<sub>2</sub>COOCH<sub>3</sub>.','(b) Reflux: allows heating for a long time to increase rate without losing volatile reactants/products (vapour condenses and returns); safer as volatile flammable vapours are contained (open to air so no pressure build-up).','H<sub>2</sub>SO<sub>4</sub>: catalyst (provides H<sup>+</sup>, lowers activation energy); dehydrating agent absorbs water, shifting the equilibrium right to increase yield.','(c) Na<sub>2</sub>CO<sub>3</sub> neutralises unreacted butanoic acid and the H<sub>2</sub>SO<sub>4</sub> into water-soluble salts (CO<sub>2</sub> released), which are removed in the aqueous layer using a separating funnel.'],
      criteria:[['Correct name and formula',1],['Two purposes of reflux',1],['Two roles of conc. H₂SO₄',2],['Explains Na₂CO₃ wash removes acids',1]] } },

  { id:'c7b-t2-4', title:'Organic acid vs organic base',
    syllabus:'investigate the differences between an organic acid and organic base',
    intuition:'<p>A carboxylic acid donates the H<sup>+</sup> from its –COOH (the carboxylate ion left behind is stabilised by sharing the charge over two O atoms). An amine accepts H<sup>+</sup> using the lone pair on N. Both are weak — only a small fraction reacts with water — so their pH is moderate, not extreme.</p>',
    visual:{ init:function(root,H){
      var W=720,Hh=320, s=H.svg(root,W,Hh); bg(s,W,Hh); var g=H.svgEl(s,'g'); var c=H.controls(root), ro=H.readout(root);
      var tg=H.toggle(c,{label:'Species',options:[{value:'a',label:'ethanoic acid'},{value:'b',label:'methanamine'}],value:'a',onChange:draw});
      var cc=H.slider(c,{label:'Concentration (mol L⁻¹)',min:0.01,max:1,step:0.01,value:0.10,onInput:draw});
      function draw(){ H.clear(g); var C0=cc.value, acid=tg.value==='a';
        var K=acid?1.8e-5:4.4e-4; var x=(-K+Math.sqrt(K*K+4*K*C0))/2; var pH=acid?-Math.log10(x):14+Math.log10(x); var ion=x/C0*100;
        T(g,W/2,32,acid?'CH₃COOH(aq) + H₂O(l) ⇌ CH₃COO⁻(aq) + H₃O⁺(aq)':'CH₃NH₂(aq) + H₂O(l) ⇌ CH₃NH₃⁺(aq) + OH⁻(aq)',acid?H.colors.c3:H.colors.c6,16,'middle',700);
        // molecule
        var cx=170, cy=140;
        if(acid){ A(g,cx-90,cy,'CH₃'); B(g,cx-62,cy,cx-14,cy); A(g,cx,cy,'C',H.colors.c5,18); B(g,cx,cy-14,cx,cy-50,2,H.colors.c2); A(g,cx,cy-62,'O',H.colors.c2,18); B(g,cx+14,cy,cx+46,cy); A(g,cx+60,cy,'O',H.colors.c3,18); B(g,cx+72,cy,cx+96,cy,1,H.colors.c3); A(g,cx+110,cy,'H⁺',H.colors.c1,18); H.arrow(g,cx+120,cy+16,cx+170,cy+60,H.colors.c1,2.4); T(g,cx+180,cy+80,'donated to H₂O',H.colors.c1,12);
          T(g,cx,cy+60,'O–H bond breaks; charge delocalised over 2 O',H.colors.fg2,12); T(g,cx,cy+80,'Brønsted–Lowry ACID (proton donor)',H.colors.c3,13,'middle',600);
        } else { A(g,cx-60,cy,'CH₃'); B(g,cx-34,cy,cx+6,cy); A(g,cx+20,cy,'N',H.colors.c6,20); B(g,cx+30,cy-10,cx+55,cy-38,1,H.colors.c6); B(g,cx+30,cy+10,cx+55,cy+38,1,H.colors.c6); A(g,cx+64,cy-48,'H'); A(g,cx+64,cy+48,'H'); C(g,cx+6,cy-24,3,H.colors.c5); C(g,cx+14,cy-28,3,H.colors.c5); H.arrow(g,cx+130,cy-60,cx+40,cy-30,H.colors.c1,2.4); A(g,cx+140,cy-66,'H⁺',H.colors.c1,18); T(g,cx+150,cy-90,'from H₂O',H.colors.c1,12);
          T(g,cx,cy+80,'N lone pair accepts H⁺',H.colors.fg2,12); T(g,cx,cy+100,'Brønsted–Lowry BASE (proton acceptor)',H.colors.c6,13,'middle',600); }
        // pH scale
        var px=420, py=95, pw=280; for(var i=0;i<14;i++){ var hue=i<7?(0+i*17):(120+(i-7)*25); HSC.H.svgEl(g,'rect',{x:px+i*pw/14,y:py,width:pw/14,height:26,fill:'hsl('+hue+',70%,45%)'}); }
        T(g,px,py+42,'0',H.colors.muted,11); T(g,px+pw/2,py+42,'7',H.colors.muted,11); T(g,px+pw,py+42,'14',H.colors.muted,11);
        var mx=px+pH/14*pw; HSC.H.svgEl(g,'path',{d:'M'+mx+','+(py-4)+' l-8,-14 l16,0 z',fill:H.colors.fg});
        T(g,px+pw/2,py-24,'pH = '+pH.toFixed(2),H.colors.fg,18,'middle',700);
        R(g,px,160,pw,140,H.colors.line2,'#121a27');
        var lines=[acid?'Ka = 1.8×10⁻⁵ (pKa 4.76)':'Kb = 4.4×10⁻⁴ (conj. acid pKa 10.64)', (acid?'[H₃O⁺] = ':'[OH⁻] = ')+H.fmt(x,3)+' mol L⁻¹','% ionised = '+ion.toFixed(2)+' %', acid?'+ NaHCO₃ → CO₂ fizz; litmus red':'+ HCl → CH₃NH₃⁺Cl⁻ salt; litmus blue'];
        lines.forEach(function(l,i){ T(g,px+14,190+i*28,l,i===2?H.colors.c5:H.colors.fg2,13,'start'); });
        ro.innerHTML=(acid?'Weak acid':'Weak base')+': only <b>'+ion.toFixed(2)+'%</b> ionised at '+C0.toFixed(2)+' mol L⁻¹ → pH <b>'+pH.toFixed(2)+'</b>. Dilution increases % ionisation.';
      } draw(); } },
    formula:'<div class="eq"><span class="e"><span class="v3">RCOOH</span> + H<sub>2</sub>O ⇌ RCOO<sup>−</sup> + <span class="v1">H<sub>3</sub>O<sup>+</sup></span></span><span class="e"><span class="v6">RNH<sub>2</sub></span> + H<sub>2</sub>O ⇌ RNH<sub>3</sub><sup>+</sup> + OH<sup>−</sup></span><span class="e">pH = −log<sub>10</sub>[<span class="v1">H<sup>+</sup></span>]</span><span class="e">pK<sub>a</sub> = −log<sub>10</sub>[K<sub>a</sub>]</span></div><ul class="vars"><li><b class="v3">carboxylic acid</b> proton donor (weak)</li><li><b class="v6">amine</b> proton acceptor via N lone pair (weak)</li><li><b class="v1">H⁺/H₃O⁺</b> the transferred proton</li><li>Acid + amine → ammonium carboxylate salt (neutralisation)</li></ul>',
    trap:'<b>Trap:</b> "weak" ≠ "dilute". Ethanoic acid is weak at any concentration because it only partially ionises; and only the H on the –COOH is acidic — the CH<sub>3</sub> hydrogens are not.',
    check:{ q:'A 0.100 mol L<sup>−1</sup> solution of propanoic acid has a pH of 2.94. (a) Calculate [H<sub>3</sub>O<sup>+</sup>] and the percentage ionisation. (b) Write equations showing propanoic acid acting as an acid, and ethanamine acting as a base, with water.', marks:4,
      steps:['[H<sub>3</sub>O<sup>+</sup>] = 10<sup>−2.94</sup> = <b>1.15×10<sup>−3</sup> mol L<sup>−1</sup></b>.','% ionisation = 1.15×10<sup>−3</sup> / 0.100 × 100 = <b>1.15%</b> → weak acid.','CH<sub>3</sub>CH<sub>2</sub>COOH(aq) + H<sub>2</sub>O(l) ⇌ CH<sub>3</sub>CH<sub>2</sub>COO<sup>−</sup>(aq) + H<sub>3</sub>O<sup>+</sup>(aq)','CH<sub>3</sub>CH<sub>2</sub>NH<sub>2</sub>(aq) + H<sub>2</sub>O(l) ⇌ CH<sub>3</sub>CH<sub>2</sub>NH<sub>3</sub><sup>+</sup>(aq) + OH<sup>−</sup>(aq)'],
      criteria:[['Correct [H₃O⁺]',1],['Correct % ionisation',1],['Correct acid equation with ⇌',1],['Correct base equation with ⇌',1]] } },

  { id:'c7b-t2-5', title:'Soaps and detergents',
    syllabus:'investigate the structure and action of soaps and detergents',
    intuition:'<p>A soap is a long non-polar hydrocarbon tail with a charged head (–COO<sup>−</sup>Na<sup>+</sup>). The tails dissolve in grease, the heads stay in water, so the grease gets wrapped into micelles that rinse away. Detergents work the same way but with sulfonate, ammonium or non-ionic heads that don’t form scum in hard water.</p>',
    visual:{ init:function(root,H){
      var cv=H.canvas(root,720,360), ctx=cv.ctx, c=H.controls(root), ro=H.readout(root);
      var tg=H.toggle(c,{label:'Surfactant',options:[{value:'soap',label:'Soap (RCOO⁻)'},{value:'an',label:'Anionic (RSO₃⁻)'},{value:'cat',label:'Cationic (RN(CH₃)₃⁺)'},{value:'non',label:'Non-ionic'}],value:'soap',onChange:upd});
      var hw=H.toggle(c,{label:'Water',options:[{value:'soft',label:'soft'},{value:'hard',label:'hard (Ca²⁺/Mg²⁺)'}],value:'soft',onChange:upd});
      var sl=H.slider(c,{label:'Agitation / time',min:0,max:1,step:0.01,value:0.6,onInput:upd});
      var info={soap:['–COO⁻ Na⁺','sodium stearate C₁₇H₃₅COO⁻Na⁺'],an:['–SO₃⁻ Na⁺','sodium dodecylbenzenesulfonate'],cat:['–N(CH₃)₃⁺','cetyltrimethylammonium (fabric softener)'],non:['–(OCH₂CH₂)ₙOH','polyethoxylate (dishwasher)']};
      function upd(){ var scum = tg.value==='soap'&&hw.value==='hard'; ro.innerHTML='<b>'+info[tg.value][1]+'</b>, head '+info[tg.value][0]+'. '+(scum?'Hard water: 2RCOO⁻ + Ca²⁺ → (RCOO)₂Ca(s) scum — soap wasted, fewer micelles.':'Tails in grease, heads in water → micelles; head–head repulsion keeps droplets dispersed (emulsion).'); }
      var N=22;
      H.loop(root,function(t){ cv.clear(); var scum=tg.value==='soap'&&hw.value==='hard'; var k=sl.value; var headCol= tg.value==='cat'?H.colors.c4:(tg.value==='non'?H.colors.c6:H.colors.c1);
        ctx.fillStyle='#14304a55'; ctx.fillRect(0,0,720,360); ctx.fillStyle=H.colors.fg2; ctx.font='12px system-ui'; ctx.textAlign='left'; ctx.fillText('water',14,20);
        // fabric
        ctx.fillStyle='#3a3150'; ctx.fillRect(0,320,720,40); ctx.fillStyle=H.colors.fg2; ctx.fillText('fabric',14,344);
        // grease droplet lifts with k
        var gx=360, gy=H.lerp(300,170,k), r=H.lerp(60,46,k);
        ctx.fillStyle='#d4a12a88'; ctx.beginPath(); ctx.ellipse(gx,gy,r*(1.4-0.4*k),r,0,0,7); ctx.fill();
        ctx.fillStyle='#1a1205'; ctx.font='600 12px system-ui'; ctx.textAlign='center'; ctx.fillText('grease (non-polar)',gx,gy+4);
        var n = scum?8:N;
        for(var i=0;i<n;i++){ var a=i/n*Math.PI*2+0.05*Math.sin(t*2+i); var rx=r*(1.4-0.4*k);
          var ex=gx+Math.cos(a)*(rx+22), ey=gy+Math.sin(a)*(r+22), ix=gx+Math.cos(a)*(rx-10), iy=gy+Math.sin(a)*(r-10);
          if (ey>318) continue;
          ctx.strokeStyle=H.colors.c2; ctx.lineWidth=2.2; ctx.beginPath(); ctx.moveTo(ex,ey); for(var q=1;q<=6;q++){ var f=q/6; ctx.lineTo(H.lerp(ex,ix,f)+((q%2)?3:-3)*Math.sin(a), H.lerp(ey,iy,f)+((q%2)?-3:3)*Math.cos(a)); } ctx.stroke();
          ctx.fillStyle=headCol; ctx.beginPath(); ctx.arc(ex,ey,6,0,7); ctx.fill();
          if(tg.value!=='non'){ ctx.fillStyle='#0f141d'; ctx.font='bold 9px system-ui'; ctx.fillText(tg.value==='cat'?'+':'−',ex,ey+3); } }
        if(scum){ for(var j=0;j<14;j++){ var sx=40+j*48+8*Math.sin(t+j), sy=300+6*Math.sin(t*1.3+j); ctx.fillStyle='#bfc6d199'; ctx.fillRect(sx,sy,26,10); } ctx.fillStyle=H.colors.bad; ctx.font='600 13px system-ui'; ctx.fillText('Ca²⁺ soap scum precipitate',600,290); }
        // legend
        ctx.textAlign='left'; ctx.font='12px system-ui'; ctx.fillStyle=headCol; ctx.beginPath(); ctx.arc(450,36,6,0,7); ctx.fill(); ctx.fillText('hydrophilic head '+info[tg.value][0],462,40);
        ctx.strokeStyle=H.colors.c2; ctx.beginPath(); ctx.moveTo(440,62); ctx.lineTo(460,62); ctx.stroke(); ctx.fillStyle=H.colors.c2; ctx.fillText('hydrophobic C₁₂–C₁₈ tail',466,66);
      });
      upd(); } },
    formula:'<div class="eq"><span class="e"><span class="v5">fat (triglyceride)</span> + 3NaOH → glycerol + 3<span class="v2">RCOO</span><span class="v1"><sup>−</sup>Na<sup>+</sup></span></span><span class="e">2RCOO<sup>−</sup>(aq) + Ca<sup>2+</sup>(aq) → (RCOO)<sub>2</sub>Ca(s)</span></div><ul class="vars"><li><b class="v2">R tail</b> long hydrocarbon, hydrophobic, dispersion forces with grease</li><li><b class="v1">head</b> ionic/polar, hydrophilic, ion–dipole with water</li><li><b class="v5">saponification</b> alkaline hydrolysis of fats</li><li>Detergents: anionic –SO<sub>3</sub><sup>−</sup>, cationic –NR<sub>3</sub><sup>+</sup>, non-ionic polyether</li></ul>',
    trap:'<b>Trap:</b> say which forces act where: the tail interacts with grease via <i>dispersion forces</i>, the head with water via <i>ion–dipole</i> (or H-bonding for non-ionic). "Soap dissolves grease" alone gets no marks; and soaps fail in hard water, detergents don’t.',
    check:{ q:'Sodium palmitate, CH<sub>3</sub>(CH<sub>2</sub>)<sub>14</sub>COO<sup>−</sup>Na<sup>+</sup>, is a soap. (a) Explain, with a labelled description of a micelle, how it removes oily dirt from fabric. (b) Explain why a sulfonate detergent is preferred in hard water, including an equation.', marks:5,
      steps:['The long C<sub>15</sub> hydrocarbon tail is non-polar (hydrophobic) and dissolves in oil via dispersion forces; the –COO<sup>−</sup> head is ionic (hydrophilic) and forms ion–dipole attractions with water.','Tails embed in the oil, heads point outward into water: the oil is surrounded and forms a micelle with a negatively charged surface; agitation lifts it from the fabric.','Like-charged micelles repel each other, so droplets stay suspended (emulsion) and are rinsed away.','In hard water: 2CH<sub>3</sub>(CH<sub>2</sub>)<sub>14</sub>COO<sup>−</sup>(aq) + Ca<sup>2+</sup>(aq) → (CH<sub>3</sub>(CH<sub>2</sub>)<sub>14</sub>COO)<sub>2</sub>Ca(s) — insoluble scum wastes soap.','Sulfonate detergents’ calcium salts are soluble, so they do not precipitate and continue to clean.'],
      criteria:[['Describes hydrophobic tail and hydrophilic head with forces',2],['Describes micelle formation and dispersion by repulsion',1],['Correct precipitation equation',1],['Explains detergent does not form precipitate',1]] } },

  { id:'c7b-t2-6', title:'Reaction pathway flow charts',
    syllabus:'draft and construct flow charts to show reaction pathways for chemical synthesis, including those that involve more than one step',
    intuition:'<p>Organic synthesis is route-finding: each functional group is a station and each reaction (with its reagent and conditions) is a line between stations. To make a target from ethene you chain steps, e.g. ethene → ethanol → ethanoic acid → ester.</p>',
    visual:{ init:function(root,H){
      var W=720,Hh=380, s=H.svg(root,W,Hh); bg(s,W,Hh); var g=H.svgEl(s,'g'); var c=H.controls(root), ro=H.readout(root);
      var N={ ethane:[90,60,'ethane','C₂H₆'], ethene:[90,190,'ethene','C₂H₄'], chloro:[330,60,'chloroethane','C₂H₅Cl'], ethanol:[330,190,'ethanol','C₂H₅OH'], ethanal:[570,110,'ethanal','CH₃CHO'], acid:[570,270,'ethanoic acid','CH₃COOH'], ester:[330,330,'ethyl ethanoate','CH₃COOC₂H₅'], pe:[90,330,'polyethylene','–(CH₂CH₂)ₙ–'] };
      var E=[['ethene','ethane','H₂, Ni/Pt catalyst',8,4,'start'],['ethane','chloro','Cl₂, UV light',0,-10,'middle'],['ethene','chloro','HCl',14,10,'start'],['ethene','ethanol','H₂O(g), H₃PO₄, 300 °C',0,-14,'middle'],['chloro','ethanol','NaOH(aq), heat',8,4,'start'],['ethanol','ethene','conc. H₂SO₄, 170 °C',0,20,'middle'],['ethanol','ethanal','H⁺/Cr₂O₇²⁻, distil',-8,-16,'middle'],['ethanal','acid','H⁺/Cr₂O₇²⁻, reflux',8,4,'start'],['ethanol','acid','H⁺/Cr₂O₇²⁻ (xs), reflux',-50,26,'middle'],['acid','ester','+ ethanol, conc. H₂SO₄, reflux',-30,30,'start'],['ethene','pe','heat, pressure, initiator',8,4,'start']];
      var routes={ ester:['ethene','ethanol','acid','ester'], acid:['ethene','ethanol','ethanal','acid'], ethanol2:['ethane','chloro','ethanol'], pe:['ethanol','ethene','pe'] };
      var tg=H.toggle(c,{label:'Target route',options:[{value:'ester',label:'ethene → ester'},{value:'acid',label:'ethene → acid (via aldehyde)'},{value:'ethanol2',label:'ethane → ethanol'},{value:'pe',label:'ethanol → PE'}],value:'ester',onChange:draw});
      function onRoute(a,b,r){ for(var i=0;i<r.length-1;i++) if(r[i]===a&&r[i+1]===b) return i+1; return 0; }
      function draw(){ H.clear(g); var r=routes[tg.value];
        E.forEach(function(e){ var a=N[e[0]], b=N[e[1]], st=onRoute(e[0],e[1],r); var dx=b[0]-a[0], dy=b[1]-a[1], l=Math.hypot(dx,dy), ux=dx/l, uy=dy/l, off=(e[0]==='ethanol'&&e[1]==='ethene')||(e[0]==='ethene'&&e[1]==='ethanol')?8:0;
          var x1=a[0]+ux*72-uy*off, y1=a[1]+uy*26-ux*off, x2=b[0]-ux*72-uy*off, y2=b[1]-uy*26-ux*off;
          H.arrow(g,x1,y1,x2,y2,st?H.colors.c5:H.colors.line2,st?3:1.6);
          var mx=(x1+x2)/2+e[3], my=(y1+y2)/2+e[4];
          T(g,mx,my,e[2],st?H.colors.c5:H.colors.muted,st?11.5:10,e[5],st?600:400);
          if(st){ C(g,(x1+x2)/2,(y1+y2)/2,10,'#0f141d',H.colors.c5); T(g,(x1+x2)/2,(y1+y2)/2+4,String(st),H.colors.c5,11,'middle',700); }
        });
        Object.keys(N).forEach(function(k){ var n=N[k]; if(!n[2]) return; var on=r.indexOf(k)>=0; R(g,n[0]-70,n[1]-24,140,48,on?H.colors.c3:H.colors.line2,on?'#173326':'#121a27'); T(g,n[0],n[1]-4,n[2],on?H.colors.fg:H.colors.fg2,13,'middle',600); T(g,n[0],n[1]+14,n[3],on?H.colors.c3:H.colors.muted,11.5); });
        var steps=[]; for(var i=0;i<r.length-1;i++){ E.forEach(function(e){ if(e[0]===r[i]&&e[1]===r[i+1]) steps.push((i+1)+'. '+N[r[i]][2]+' → '+N[r[i+1]][2]+' ('+e[2]+')'); }); }
        ro.innerHTML='<b>Route ('+(r.length-1)+' steps):</b> '+steps.join(' &nbsp;·&nbsp; ');
      } draw(); } },
    formula:'<div class="eq"><span class="e"><span class="v3">reactant</span> —[<span class="v5">reagent, conditions</span>]→ <span class="v3">product</span></span><span class="e">CH<sub>2</sub>=CH<sub>2</sub> → C<sub>2</sub>H<sub>5</sub>OH → CH<sub>3</sub>COOH → CH<sub>3</sub>COOC<sub>2</sub>H<sub>5</sub></span></div><ul class="vars"><li><b class="v3">boxes</b> name + structural formula of each intermediate</li><li><b class="v5">arrows</b> reagent AND conditions (catalyst, temperature, reflux/distil)</li><li>Number each step; identify reaction type (addition, substitution, oxidation, esterification, elimination)</li></ul>',
    trap:'<b>Trap:</b> a flow chart without reagents/conditions on every arrow loses marks. Also check the carbon count is conserved — none of these steps adds C except esterification (two pieces joined).',
    check:{ q:'Construct a flow chart to synthesise propyl propanoate using propene as the ONLY organic starting material. Include the name and structure of each intermediate and the reagents and conditions for each step.', marks:5,
      steps:['Step 1: propene + H<sub>2</sub>O(g), H<sub>3</sub>PO<sub>4</sub> or dilute H<sub>2</sub>SO<sub>4</sub> catalyst, heat → propan-1-ol CH<sub>3</sub>CH<sub>2</sub>CH<sub>2</sub>OH (with propan-2-ol as the major side product by Markovnikov’s rule; separate by fractional distillation).','Step 2: part of the propan-1-ol + excess acidified K<sub>2</sub>Cr<sub>2</sub>O<sub>7</sub>, heat under reflux → propanoic acid CH<sub>3</sub>CH<sub>2</sub>COOH.','Step 3: propanoic acid + propan-1-ol, conc. H<sub>2</sub>SO<sub>4</sub>, reflux → propyl propanoate CH<sub>3</sub>CH<sub>2</sub>COOCH<sub>2</sub>CH<sub>2</sub>CH<sub>3</sub> + H<sub>2</sub>O.','Purify the ester: wash with Na<sub>2</sub>CO<sub>3</sub>(aq), separate, dry, distil.'],
      criteria:[['Hydration step with conditions and correct intermediate',1],['Recognises isomer issue / need for primary alcohol',1],['Oxidation step with reagent and reflux',1],['Esterification step with conditions',1],['Correct names/structures throughout in flow-chart form',1]] } }
  ] },

/* ===================== POLYMERS ===================== */
{ id:'c7b-t3', title:'Polymers', iq:'Inquiry question: What are the properties and uses of polymers?',
  points:[
  { id:'c7b-t3-1', title:'Addition polymers: PE, PVC, PS, PTFE',
    syllabus:'model and compare the structure, properties and uses of addition polymers of ethylene and related monomers, e.g. PE, PVC, PS, PTFE',
    intuition:'<p>Addition polymers are made by opening the C=C double bond of many monomers and linking them head-to-tail — nothing is lost, so the polymer has the same empirical formula as the monomer. What hangs off the chain (H, Cl, a benzene ring, F) controls how chains attract each other and so the properties.</p>',
    visual:{ init:function(root,H){
      var W=720,Hh=340, s=H.svg(root,W,Hh); bg(s,W,Hh); var g=H.svgEl(s,'g'), an=H.svgEl(s,'g'); var c=H.controls(root), ro=H.readout(root);
      var P={ PE:['ethene','CH₂=CH₂','H',H.colors.muted,'polyethylene','dispersion only; flexible, chemically inert, low MP (LDPE ~110 °C)','bags, cling film (LDPE); bottles, pipes (HDPE)'],
              PVC:['chloroethene','CH₂=CHCl','Cl',H.colors.c3,'polyvinyl chloride','polar C–Cl: dipole–dipole → rigid, strong; flame resistant','pipes, window frames; plasticised: hoses, cable insulation'],
              PS:['styrene (phenylethene)','CH₂=CH(C₆H₅)','Ph',H.colors.c6,'polystyrene','bulky benzene rings stop packing → amorphous, rigid, brittle; transparent','CD cases, disposable cups; expanded: foam packaging'],
              PTFE:['tetrafluoroethene','CF₂=CF₂','F',H.colors.c5,'polytetrafluoroethylene','very strong C–F bonds, F sheath → inert, very low friction, high MP (~327 °C)','non-stick pans, plumber’s tape, bearings']};
      var tg=H.toggle(c,{label:'Polymer',options:['PE','PVC','PS','PTFE'],value:'PVC',onChange:draw});
      var sl=H.slider(c,{label:'Polymerisation progress',min:0,max:1,step:0.01,value:0.5,onInput:draw});
      function sub(x,y,lab,col,up){ var y2=up?y-34:y+34; L(g,x,y+(up?-10:10),x,y2+(up?10:-10),H.colors.fg2,2); if(lab==='Ph'){ HSC.H.svgEl(g,'polygon',{points:[0,1,2,3,4,5].map(function(i){ var a=Math.PI/3*i+Math.PI/6; return (x+14*Math.cos(a))+','+(y2+(up?-8:8)+14*Math.sin(a)); }).join(' '),fill:'none',stroke:col,'stroke-width':2}); } else A(g,x,y2,lab,col,15); }
      function draw(){ H.clear(g); var p=P[tg.value], pr=sl.value, nb=Math.round(pr*5);
        T(g,W/2,26,'n '+p[1]+'  →  –[–'+(tg.value==='PTFE'?'CF₂–CF₂':(tg.value==='PE'?'CH₂–CH₂':'CH₂–CH'+(tg.value==='PVC'?'Cl':'(C₆H₅)')))+'–]ₙ–  ('+p[4]+')',p[3],15,'middle',700);
        // 5 monomers; first nb are joined
        for(var i=0;i<5;i++){ var joined=i<nb; var x=90+i*130, y=150;
          var x1=x-25, x2=x+25;
          A(g,x1,y,'C',H.colors.fg,16); A(g,x2,y,'C',H.colors.fg,16);
          if(joined) B(g,x1+10,y,x2-10,y,1,H.colors.c1); else B(g,x1+10,y,x2-10,y,2,H.colors.c2);
          var s1=tg.value==='PTFE'?'F':'H', s2=tg.value==='PTFE'?'F':'H', s3=tg.value==='PTFE'?'F':'H', s4=tg.value==='PTFE'?'F':(tg.value==='PE'?'H':p[2]);
          sub(x1,y,s1,s1==='H'?H.colors.muted:p[3],true); sub(x1,y,s2,s2==='H'?H.colors.muted:p[3],false); sub(x2,y,s3,s3==='H'?H.colors.muted:p[3],true); sub(x2,y,s4,s4==='H'?H.colors.muted:p[3],false);
          if(i<4 && i<nb-1){ B(g,x2+10,y,x+130-25-10,y,1,H.colors.c1); }
          else if(i<4){ T(g,x+65,y+5,'+',H.colors.muted,18); }
        }
        T(g,W/2,232,nb+' of 5 C=C opened (blue = new C–C σ bonds); initiator radical starts the chain',H.colors.fg2,12);
        R(g,30,250,660,76,H.colors.line2,'#121a27');
        T(g,46,274,'Monomer: '+p[0]+' '+p[1],p[3],13,'start',600);
        T(g,46,296,'Properties: '+p[5],H.colors.fg2,12.5,'start'); T(g,46,316,'Uses: '+p[6],H.colors.fg2,12.5,'start');
        ro.innerHTML='<b>'+tg.value+'</b> — addition polymer; no by-product; repeating unit has same atoms as monomer ('+p[1].replace('=','–')+').';
      }
      draw(); } },
    formula:'<div class="eq"><span class="e">n <span class="v2">CH<sub>2</sub>=CHX</span> → –[–CH<sub>2</sub>–CH<span class="v3">X</span>–]<sub>n</sub>–</span><span class="e">X = H (PE), <span class="v3">Cl</span> (PVC), <span class="v6">C<sub>6</sub>H<sub>5</sub></span> (PS); CF<sub>2</sub>=CF<sub>2</sub> → <span class="v5">PTFE</span></span></div><ul class="vars"><li><b class="v2">C=C</b> π bond breaks to form new C–C bonds</li><li><b class="v3">Cl</b> polar C–Cl → dipole–dipole → rigid</li><li><b class="v6">phenyl</b> bulky → poor packing, brittle</li><li><b class="v5">C–F</b> strong bonds → inert, non-stick</li></ul>',
    trap:'<b>Trap:</b> when drawing the repeating unit, show the bonds extending through the brackets and keep the C=C as a <b>single</b> bond in the polymer. "Polyethylene contains double bonds" is wrong.',
    check:{ q:'(a) Draw the structure of chloroethene and a section of PVC showing three repeating units. (b) Explain why PVC is more rigid and has a higher softening temperature than low-density polyethylene, and relate one property of each to a use.', marks:5,
      steps:['(a) Chloroethene: CH<sub>2</sub>=CHCl. PVC section: –CH<sub>2</sub>–CHCl–CH<sub>2</sub>–CHCl–CH<sub>2</sub>–CHCl– (single C–C bonds, Cl on alternate carbons).','(b) The C–Cl bond is polar, so PVC chains attract via dipole–dipole forces in addition to dispersion forces.','LDPE has only weak dispersion forces and branched chains that cannot pack closely.','Stronger intermolecular forces between PVC chains → more energy to make chains slide → more rigid, higher softening temperature.','Uses: rigid, durable PVC → water pipes; flexible, low-density LDPE → plastic bags / cling wrap.'],
      criteria:[['Correct monomer and polymer section',2],['Identifies dipole–dipole forces in PVC vs dispersion in LDPE',1],['Links force strength to rigidity/softening point',1],['Relates a property to a use for each',1]] } },

  { id:'c7b-t3-2', title:'Comparing addition polymer properties: LDPE vs HDPE',
    syllabus:'model and compare the structure, properties and uses of addition polymers of ethylene and related monomers (chain branching, crystallinity)',
    intuition:'<p>Same monomer, different polymer: LDPE (high pressure, free radical) has many branches, so chains can’t line up — low density, soft and flexible. HDPE (Ziegler–Natta catalyst) has straight chains that pack into crystalline regions — denser, stronger, higher melting.</p>',
    visual:{ init:function(root,H){
      var cv=H.canvas(root,720,340), ctx=cv.ctx, c=H.controls(root), ro=H.readout(root);
      var sl=H.slider(c,{label:'Branching (branches per 1000 C)',min:0,max:30,step:1,value:20,onInput:draw,color:H.colors.c2});
      var seed=[]; for(var i=0;i<200;i++) seed.push(Math.random());
      function draw(){ cv.clear(); var b=sl.value, f=b/30; var cryst=H.lerp(85,45,f), dens=H.lerp(0.965,0.915,f), mp=H.lerp(135,108,f), ts=H.lerp(32,10,f);
        ctx.fillStyle=H.colors.fg; ctx.font='600 14px system-ui'; ctx.textAlign='left'; ctx.fillText(f<0.3?'HDPE-like: linear chains pack (crystalline)':(f>0.6?'LDPE-like: branched chains (amorphous)':'intermediate'),20,24);
        // chains
        for(var k=0;k<9;k++){ var y0=50+k*30; ctx.strokeStyle=H.colors.c1; ctx.lineWidth=2.2; ctx.beginPath();
          var wig=f*14; for(var x=20;x<=440;x+=10){ var yy=y0+wig*Math.sin(x*0.05+k*1.7+seed[k]*6)+ (f*10)*Math.sin(x*0.013+k); x===20?ctx.moveTo(x,yy):ctx.lineTo(x,yy); } ctx.stroke();
          var nbr=Math.round(b/5); for(var j=0;j<nbr;j++){ var bx=40+seed[k*7+j]*380, by=y0+wig*Math.sin(bx*0.05+k*1.7+seed[k]*6)+(f*10)*Math.sin(bx*0.013+k); ctx.strokeStyle=H.colors.c2; ctx.beginPath(); ctx.moveTo(bx,by); ctx.lineTo(bx+10,by-14*(j%2?1:-1)); ctx.lineTo(bx+20,by-16*(j%2?1:-1)); ctx.stroke(); } }
        ctx.fillStyle=H.colors.muted; ctx.font='11px system-ui'; ctx.fillText('blue = main chain, orange = side branches',20,330);
        // property bars
        var props=[['crystallinity',cryst,100,'%',H.colors.c3],['density',dens,1,' g cm⁻³',H.colors.c5],['melting point',mp,150,' °C',H.colors.c4],['tensile strength',ts,40,' MPa',H.colors.c6]];
        props.forEach(function(p,i){ var y=60+i*65; ctx.fillStyle=H.colors.fg2; ctx.font='12px system-ui'; ctx.fillText(p[0],480,y); ctx.fillStyle='#1b2433'; ctx.fillRect(480,y+8,220,16); ctx.fillStyle=p[4]; var frac=(i===1)?(p[1]-0.9)/0.08:p[1]/p[2]; ctx.fillRect(480,y+8,220*frac,16); ctx.fillStyle=H.colors.fg; ctx.font='600 12px system-ui'; ctx.fillText((i===1?p[1].toFixed(3):Math.round(p[1]))+p[3],480,y+42); });
        ro.innerHTML='Branching '+b+'/1000 C → crystallinity ≈ <b>'+Math.round(cryst)+'%</b>, density ≈ <b>'+dens.toFixed(3)+' g cm⁻³</b>, MP ≈ <b>'+Math.round(mp)+' °C</b>. '+(f>0.5?'Uses: squeeze bottles, film, bags.':'Uses: milk crates, pipes, chopping boards.');
      } draw(); } },
    formula:'<div class="eq"><span class="e">↑ <span class="v2">branching</span> ⇒ ↓ packing ⇒ ↓ <span class="v3">crystallinity</span>, ↓ <span class="v5">density</span>, ↓ <span class="v4">MP</span>, ↓ <span class="v6">strength</span></span></div><ul class="vars"><li><b class="v2">branches</b> side chains from radical chain transfer (LDPE)</li><li><b class="v3">crystallinity</b> fraction of aligned chains</li><li><b class="v5">density</b> LDPE ≈ 0.92, HDPE ≈ 0.95–0.97 g cm⁻³</li><li><b class="v4">MP</b> LDPE ≈ 110 °C, HDPE ≈ 135 °C</li></ul>',
    trap:'<b>Trap:</b> LDPE and HDPE differ in <i>chain structure</i>, not in chain composition or bond type; both have only dispersion forces. HDPE is stronger because closer packing makes those dispersion forces more effective.',
    check:{ q:'Polyethylene can be manufactured as LDPE or HDPE. Compare the structure of the two forms and explain how the structural difference accounts for HDPE being used for rigid milk crates while LDPE is used for cling wrap.', marks:4,
      steps:['LDPE: highly branched chains (radical polymerisation at high pressure); HDPE: mostly linear chains (Ziegler–Natta catalyst, low pressure).','Linear HDPE chains pack closely in ordered crystalline regions; branches in LDPE keep chains apart.','Closer packing → more extensive dispersion forces between chains in HDPE → higher density, rigidity, tensile strength and melting point → suits load-bearing crates.','LDPE’s weaker overall attraction lets chains slide → soft, flexible, transparent film → cling wrap.'],
      criteria:[['Describes branched vs linear chains',1],['Relates structure to packing/crystallinity',1],['Links stronger dispersion forces to HDPE properties and use',1],['Links LDPE flexibility to its use',1]] } },

  { id:'c7b-t3-3', title:'Condensation polymers: nylon and polyesters',
    syllabus:'model and compare the structure, properties and uses of condensation polymers, for example nylon and polyesters',
    intuition:'<p>Condensation polymers form when two different functional groups on bifunctional monomers react and expel a small molecule (usually water) each time a link forms. Acid + amine → amide links (nylon); acid + alcohol → ester links (polyester, e.g. PET). The polar links let chains H-bond (nylon) or dipole-bond (PET), giving strong fibres.</p>',
    visual:{ init:function(root,H){
      var W=720,Hh=340, s=H.svg(root,W,Hh); bg(s,W,Hh); var g=H.svgEl(s,'g'), an=H.svgEl(s,'g'); var c=H.controls(root), ro=H.readout(root);
      var tg=H.toggle(c,{label:'Polymer',options:[{value:'ny',label:'Nylon-6,6'},{value:'pet',label:'Polyester (PET)'}],value:'ny',onChange:function(){ draw(); }});
      var sl=H.slider(c,{label:'Links formed',min:0,max:4,step:1,value:2,onInput:draw});
      var ph=0;
      function draw(){ H.clear(g); var ny=tg.value==='ny', k=sl.value;
        var mA=ny?['HOOC–(CH₂)₄–COOH','hexanedioic acid']:['HOOC–C₆H₄–COOH','benzene-1,4-dicarboxylic acid'];
        var mB=ny?['H₂N–(CH₂)₆–NH₂','1,6-diaminohexane']:['HO–CH₂CH₂–OH','ethane-1,2-diol'];
        T(g,W/2,28,ny?'Nylon-6,6: diacid + diamine → polyamide + water':'PET: diacid + diol → polyester + water',ny?H.colors.c4:H.colors.c3,16,'middle',700);
        for(var i=0;i<5;i++){ var x=70+i*145, y=110, isA=i%2===0; R(g,x-58,y-22,116,44,isA?H.colors.c2:H.colors.c1,(isA?H.colors.c2:H.colors.c1)+'22'); T(g,x,y+5,isA?(ny?'–OC(CH₂)₄CO–':'–OC–C₆H₄–CO–'):(ny?'–NH(CH₂)₆NH–':'–OCH₂CH₂O–'),isA?H.colors.c2:H.colors.c1,11.5,'middle',600);
          if(i<4){ var joined=i<k; if(joined){ R(g,x+58,y-12,29,24,ny?H.colors.c4:H.colors.c3,'#0f141d',4); T(g,x+72,y+4,ny?'amide':'ester',ny?H.colors.c4:H.colors.c3,8.5,'middle',600); T(g,x+72,y+50,'+ H₂O',H.colors.c5,11); } else { T(g,x+72,y+5,'·  ·',H.colors.muted,14); } } }
        T(g,70,78,mA[1],H.colors.c2,11); T(g,215,78,mB[1],H.colors.c1,11);
        // link detail
        R(g,30,190,320,130,H.colors.line2,'#121a27'); T(g,190,212,'Forming one link',H.colors.fg,13,'middle',700);
        T(g,190,242,ny?'–COOH + H₂N– → –CO–NH– + H₂O':'–COOH + HO– → –CO–O– + H₂O',H.colors.fg2,13.5);
        T(g,190,272,ny?'amide (peptide-type) linkage':'ester linkage',ny?H.colors.c4:H.colors.c3,13,'middle',600);
        T(g,190,298,'n monomer pairs → (2n − 1) H₂O released',H.colors.c5,12);
        R(g,370,190,330,130,H.colors.line2,'#121a27');
        var pr=ny?['H-bonds between N–H and C=O of chains','very strong, tough, elastic fibres; MP ~265 °C','uses: ropes, stockings, gears, carpets','absorbs some water (H-bonding)']:['dipole–dipole between ester C=O groups','rigid benzene rings → strong, stiff','uses: drink bottles, polyester clothing fibres','can be hydrolysed → recyclable'];
        pr.forEach(function(p,i){ T(g,384,216+i*26,'• '+p,H.colors.fg2,12.2,'start'); });
        ro.innerHTML=k+' links formed → <b>'+k+' H₂O</b> released. Condensation: two different functional groups, small molecule lost; repeating unit is not the same as either monomer.';
      }
      H.loop(root,function(t){ H.clear(an); var k=sl.value; for(var i=0;i<k;i++){ var x=70+i*145+72, yy=150+((t*30+i*20)%40); HSC.H.svgEl(an,'circle',{cx:x+18,cy:yy+20,r:3,fill:H.colors.c5,opacity:1-((t*30+i*20)%40)/40}); } });
      draw(); } },
    formula:'<div class="eq"><span class="e">n <span class="v2">HOOC–R–COOH</span> + n <span class="v1">H<sub>2</sub>N–R′–NH<sub>2</sub></span> → –[–OC–R–<span class="v4">CO–NH</span>–R′–NH–]<sub>n</sub>– + (2n−1)<span class="v5">H<sub>2</sub>O</span></span><span class="e">n <span class="v2">HOOC–R–COOH</span> + n <span class="v1">HO–R′–OH</span> → –[–OC–R–<span class="v3">CO–O</span>–R′–O–]<sub>n</sub>– + (2n−1)<span class="v5">H<sub>2</sub>O</span></span></div><ul class="vars"><li><b class="v2">diacid</b> bifunctional monomer A</li><li><b class="v1">diamine / diol</b> bifunctional monomer B</li><li><b class="v4">amide link</b> nylon (H-bonding)</li><li><b class="v3">ester link</b> polyester</li><li><b class="v5">H₂O</b> small molecule eliminated</li></ul>',
    trap:'<b>Trap:</b> monomers must be <b>bifunctional</b> (a functional group at each end) — a monofunctional acid would cap the chain. When comparing with addition polymers, state that condensation releases a small molecule and the polymer contains heteroatoms (O, N) in the backbone.',
    check:{ q:'Nylon-6,6 is made from hexanedioic acid and 1,6-diaminohexane. (a) Write an equation for the formation of one repeating unit and name the linkage formed. (b) Compare nylon-6,6 with polyethylene in terms of type of polymerisation and intermolecular forces, and relate this to nylon’s use in ropes.', marks:5,
      steps:['HOOC(CH<sub>2</sub>)<sub>4</sub>COOH + H<sub>2</sub>N(CH<sub>2</sub>)<sub>6</sub>NH<sub>2</sub> → –[–OC(CH<sub>2</sub>)<sub>4</sub>CONH(CH<sub>2</sub>)<sub>6</sub>NH–]– + 2H<sub>2</sub>O (per repeat unit in a long chain); <b>amide</b> linkage –CO–NH–.','Nylon: condensation polymerisation (two bifunctional monomers, water eliminated). PE: addition polymerisation of ethene, no by-product.','Nylon chains H-bond between N–H and C=O groups of neighbouring chains plus dispersion; PE has dispersion forces only.','Strong H-bonding gives nylon high tensile strength and toughness, ideal for ropes that must bear large loads without breaking.'],
      criteria:[['Correct equation with water',1],['Names amide linkage',1],['Compares condensation vs addition',1],['Compares H-bonding vs dispersion',1],['Relates strength to rope use',1]] } }
  ] }
    ]
  });
})();
