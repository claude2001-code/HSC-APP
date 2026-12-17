(function(){
  /* ================= shared helpers (e1a) ================= */
  var BG = '#0f141d';
  function txt(H, g, x, y, s, o){ o=o||{}; return H.svgEl(g,'text',{x:x,y:y,fill:o.fill||H.colors.fg2,'font-size':o.size||12,'text-anchor':o.anchor||'middle','font-weight':o.bold?700:400}, s); }
  function tag(H, g, x, y, s, col){ var w = s.length*6.6+8; H.svgEl(g,'rect',{x:x-w/2,y:y-10,width:w,height:16,rx:4,fill:BG,stroke:col,'stroke-width':1}); txt(H,g,x,y+2,s,{fill:col,size:11.5,bold:true}); }
  function f1(v){ return (Math.round(v*10)/10).toFixed(1); }
  function f2(v){ return (Math.round(v*100)/100).toFixed(2); }
  function tc(H, F){ return Math.abs(F) < 0.05 ? H.colors.muted : (F > 0 ? H.colors.tension : H.colors.compression); }
  function tcl(F){ return Math.abs(F) < 0.05 ? '0' : f1(Math.abs(F)) + ' kN ' + (F > 0 ? 'T' : 'C'); }

  /* linear solver: Gaussian elimination with partial pivoting */
  function solve(A, b){
    var n = b.length, i, j, k; A = A.map(function(r){ return r.slice(); }); b = b.slice();
    for (i=0;i<n;i++){
      var p=i; for (k=i+1;k<n;k++) if (Math.abs(A[k][i])>Math.abs(A[p][i])) p=k;
      var t=A[i];A[i]=A[p];A[p]=t; var tb=b[i];b[i]=b[p];b[p]=tb;
      if (Math.abs(A[i][i])<1e-12) continue;
      for (k=i+1;k<n;k++){ var f=A[k][i]/A[i][i]; for (j=i;j<n;j++) A[k][j]-=f*A[i][j]; b[k]-=f*b[i]; }
    }
    var x=new Array(n).fill(0);
    for (i=n-1;i>=0;i--){ var s=b[i]; for (j=i+1;j<n;j++) s-=A[i][j]*x[j]; x[i]=Math.abs(A[i][i])<1e-12?0:s/A[i][i]; }
    return x;
  }
  /* Warren truss: bottom joints A(0),B(1),C(2),D(3) at 0,4,8,12 m; top E(4),F(5),G(6) at 2,6,10 m; h=3 m */
  var TN = [[0,0],[4,0],[8,0],[12,0],[2,3],[6,3],[10,3]];
  var TL = ['A','B','C','D','E','F','G'];
  var TM = [[0,1],[1,2],[2,3],[4,5],[5,6],[0,4],[4,1],[1,5],[5,2],[2,6],[6,3]];
  /* loads: array of [node, Fx, Fy] (kN, +y up). Pin at A, roller at D. */
  function solveTruss(loads){
    var nM = TM.length, n = nM+3, A = [], b = [], i;
    for (i=0;i<2*TN.length;i++){ A.push(new Array(n).fill(0)); b.push(0); }
    TM.forEach(function(m, k){
      var a=TN[m[0]], c=TN[m[1]], L=Math.hypot(c[0]-a[0],c[1]-a[1]), ux=(c[0]-a[0])/L, uy=(c[1]-a[1])/L;
      A[2*m[0]][k]+=ux; A[2*m[0]+1][k]+=uy; A[2*m[1]][k]-=ux; A[2*m[1]+1][k]-=uy;
    });
    A[0][nM]=1; A[1][nM+1]=1; A[7][nM+2]=1;
    loads.forEach(function(l){ b[2*l[0]]-=l[1]; b[2*l[0]+1]-=l[2]; });
    var x = solve(A,b);
    return { F:x.slice(0,nM), Ax:x[nM], Ay:x[nM+1], Dy:x[nM+2] };
  }
  var TS = 50, TOX = 60, TOY = 250;
  function tp(nd){ return [TOX + TN[nd][0]*TS, TOY - TN[nd][1]*TS]; }
  function drawTruss(H, g, sol, loads, opt){
    opt = opt||{};
    TM.forEach(function(m,k){
      var a=tp(m[0]), c=tp(m[1]), F=sol.F[k], col=tc(H,F);
      var dim = opt.dimMembers && opt.dimMembers.indexOf(k)<0;
      H.svgEl(g,'line',{x1:a[0],y1:a[1],x2:c[0],y2:c[1],stroke:col,'stroke-width':dim?2:(2+Math.min(5,Math.abs(F)/10)),'stroke-linecap':'round',opacity:dim?0.25:1});
    });
    TN.forEach(function(nd,i){ var p=tp(i); H.svgEl(g,'circle',{cx:p[0],cy:p[1],r:4.5,fill:BG,stroke:H.colors.fg,'stroke-width':1.6}); txt(H,g,p[0]+(i<4?-10:0),p[1]+(i<4?16:-10),TL[i],{fill:H.colors.fg,size:12,bold:true}); });
    if (!opt.noLabels) TM.forEach(function(m,k){
      if (opt.dimMembers && opt.dimMembers.indexOf(k)<0) return;
      var a=tp(m[0]), c=tp(m[1]); tag(H,g,(a[0]+c[0])/2,(a[1]+c[1])/2,tcl(sol.F[k]),tc(H,sol.F[k]));
    });
    H.pinSupport(g, tp(0)[0], tp(0)[1]+4, 15); H.rollerSupport(g, tp(3)[0], tp(3)[1]+4, 15);
    // loads
    loads.forEach(function(l){ if (Math.abs(l[2])<0.01) return; var p=tp(l[0]), len=20+Math.abs(l[2])*1.1;
      if (l[0]>=4) H.arrow(g,p[0],p[1]-len-6,p[0],p[1]-6,H.colors.c2,2.6,{label:f1(Math.abs(l[2]))+' kN',dx:8,dy:-len+8});
      else H.arrow(g,p[0],p[1]+8,p[0],p[1]+8+len,H.colors.c2,2.6,{label:f1(Math.abs(l[2]))+' kN',dx:6,dy:0});
    });
    // reactions
    var A=tp(0), D=tp(3);
    H.arrow(g,A[0],A[1]+75,A[0],A[1]+30,H.colors.c3,2.6,{label:'R\u2090 = '+f1(sol.Ay)+' kN',dx:-40,dy:62});
    H.arrow(g,D[0],D[1]+75,D[0],D[1]+30,H.colors.c3,2.6,{label:'R\u1d05 = '+f1(sol.Dy)+' kN',dx:-40,dy:62});
    if (opt.dims){ H.dimension(g, tp(0)[0], 352, tp(3)[0], 352, '3 \u00d7 4 m panels = 12 m', 0); H.dimension(g, 680, tp(3)[1], 680, tp(6)[1], '3 m', 0); }
  }

  /* ---------- beam analysis ---------- */
  function beamCalc(L, loads, w){
    w = w||0; var W = w*L, mA = w*L*L/2;
    loads.forEach(function(l){ mA += l.P*l.a; W += l.P; });
    var RB = mA/L, RA = W - RB;
    function V(x){ var v = RA - w*x; loads.forEach(function(l){ if (x > l.a + 1e-9) v -= l.P; }); return v; }
    function M(x){ var m = RA*x - w*x*x/2; loads.forEach(function(l){ if (x > l.a) m -= l.P*(x-l.a); }); return m; }
    var Mmax = 0, xm = 0; for (var i=0;i<=400;i++){ var x=L*i/400, m=M(x); if (m>Mmax){ Mmax=m; xm=x; } }
    loads.forEach(function(l){ var m=M(l.a); if (m>=Mmax){ Mmax=m; xm=l.a; } });
    return {RA:RA, RB:RB, V:V, M:M, Mmax:Mmax, xm:xm};
  }
  /* draw a beam with supports, loads, reactions and dimension. bx0..bx1 px, y beam centre */
  function drawBeam(H, g, L, loads, w, r, bx0, bx1, y, opt){
    opt = opt||{}; var s = (bx1-bx0)/L, X = function(x){ return bx0 + x*s; };
    H.svgEl(g,'rect',{x:bx0,y:y-6,width:bx1-bx0,height:12,fill:'#2a3850',stroke:H.colors.fg2,'stroke-width':1.4,rx:2});
    H.pinSupport(g, bx0, y+6, 13); H.rollerSupport(g, bx1, y+6, 13);
    txt(H,g,bx0-14,y-10,'A',{fill:H.colors.fg,bold:true}); txt(H,g,bx1+14,y-10,'B',{fill:H.colors.fg,bold:true});
    if (w){ var n = Math.round((bx1-bx0)/28); H.svgEl(g,'rect',{x:bx0,y:y-34,width:bx1-bx0,height:4,fill:H.colors.c5});
      for (var i=0;i<=n;i++){ var xx=bx0+(bx1-bx0)*i/n; H.arrow(g,xx,y-30,xx,y-8,H.colors.c5,1.5); }
      txt(H,g,(bx0+bx1)/2,y-40,'w = '+f1(w)+' kN/m (UDL)',{fill:H.colors.c5,bold:true}); }
    loads.forEach(function(l, i){ var xx = X(l.a), len = 22+Math.min(40,l.P*0.8); var col = l.col||H.colors.c2;
      H.arrow(g,xx,y-8-len,xx,y-8,col,2.8,{label:(l.name?l.name+' = ':'')+f1(l.P)+' kN',dx:6,dy:-len+8+(i%2)*14}); });
    H.arrow(g,bx0,y+58,bx0,y+24,H.colors.c3,2.6,{label:'R\u2090 = '+f1(r.RA)+' kN',dx:-104,dy:24});
    H.arrow(g,bx1,y+58,bx1,y+24,H.colors.c3,2.6,{label:'R\u0299 = '+f1(r.RB)+' kN',dx:-104,dy:24});
    if (opt.dimLoad){ loads.forEach(function(l,i){ if (l.a>0.05) H.dimension(g,bx0,y+70+i*18,X(l.a),y+70+i*18,f1(l.a)+' m',0); }); }
    if (opt.dimSpan!==false) H.dimension(g,bx0,y+(opt.dimY||110),bx1,y+(opt.dimY||110),'L = '+L+' m',0);
  }
  /* plot a function of x along beam as a filled diagram */
  function diagram(H, g, L, f, bx0, bx1, y0, scale, col, label, unit, opt){
    opt = opt||{}; var n = 300, pts = [], i;
    for (i=0;i<=n;i++){ var x=L*i/n; pts.push([bx0+(bx1-bx0)*i/n, y0 - f(x)*scale]); }
    // handle jumps: sample left/right at discontinuities handled by fine sampling
    var d = 'M'+bx0+','+y0+' '+pts.map(function(p){ return 'L'+p[0].toFixed(1)+','+p[1].toFixed(1); }).join(' ')+' L'+bx1+','+y0+' Z';
    H.svgEl(g,'path',{d:d,fill:col,'fill-opacity':0.18,stroke:col,'stroke-width':2});
    H.svgEl(g,'line',{x1:bx0-10,y1:y0,x2:bx1+10,y2:y0,stroke:H.colors.line2,'stroke-width':1});
    txt(H,g,bx0-16,y0+4,label,{fill:col,anchor:'end',bold:true,size:12});
    if (unit) txt(H,g,bx0-16,y0+18,unit,{fill:H.colors.muted,anchor:'end',size:11});
    (opt.marks||[]).forEach(function(m){ var px = bx0+(bx1-bx0)*m[0]/L, v=m[1], py=y0-v*scale;
      H.svgEl(g,'circle',{cx:px,cy:py,r:3,fill:col}); txt(H,g,px+(m[2]||0),py+(v>=0?-7:15),m[3]||f1(v),{fill:col,size:11.5,bold:true}); });
  }

  /* ---------- stress-strain materials ---------- */
  function ease(t){ t=Math.max(0,Math.min(1,t)); return 1-(1-t)*(1-t); }
  function sstep(t){ t=Math.max(0,Math.min(1,t)); return t*t*(3-2*t); }
  var MATS = {
    steel:{ name:'Mild steel', E:200000, xmax:0.30, ymax:480, frac:0.28,
      f:function(e){ if (e<=0.00125) return 200000*e; if (e<=0.015) return 250; if (e<=0.2) return 250+170*ease((e-0.015)/0.185); if (e<=0.28) return 420-90*Math.pow((e-0.2)/0.08,2); return NaN; },
      el:[0.00125,250], ys:[0.00125,250,'Yield stress'], uts:[0.2,420] },
    al:{ name:'Aluminium alloy', E:70000, xmax:0.20, ymax:360, frac:0.17,
      f:function(e){ var ep=200/70000; if (e<=ep) return 70000*e; if (e<=0.12) return 200+110*(1-Math.pow(1-(e-ep)/(0.12-ep),2.5)); if (e<=0.17) return 310-40*Math.pow((e-0.12)/0.05,2); return NaN; },
      el:[200/70000,200], proof:true, uts:[0.12,310] },
    poly:{ name:'Polymer (HDPE-type)', E:2500, xmax:1.5, ymax:70, frac:1.4,
      f:function(e){ if (e<=0.016) return 2500*e; if (e<=0.06) return 40+15*ease((e-0.016)/0.044); if (e<=0.12) return 55-13*sstep((e-0.06)/0.06); if (e<=1.0) return 42+2*(e-0.12)/0.88; if (e<=1.4) return 44+8*Math.pow((e-1)/0.4,2); return NaN; },
      el:[0.016,40], ys:[0.06,55,'Yield (peak)'], uts:[0.06,55] },
    cer:{ name:'Ceramic (alumina)', E:380000, xmax:0.001, ymax:350, frac:280/380000,
      f:function(e){ if (e<=280/380000+1e-12) return 380000*e; return NaN; },
      el:[280/380000,280], uts:[280/380000,280] }
  };
  function proofStress(m, off){ off = off||0.002; var lo=off, hi=m.frac, i; for (i=0;i<60;i++){ var mid=(lo+hi)/2; if (m.f(mid) - m.E*(mid-off) > 0) lo=mid; else hi=mid; } return [lo, m.f(lo)]; }
  function toughness(m, upto){ upto = Math.min(upto==null?m.frac:upto, m.frac); var n=2000, s=0, i; for (i=0;i<n;i++){ var e0=upto*i/n, e1=upto*(i+1)/n; s += (m.f(e0)+m.f(e1))/2*(e1-e0); } return s; }
  function pctFmt(m){ return function(v){ return m.xmax < 0.01 ? (v*100).toFixed(3) : H0.fmt(v*100); }; }
  var H0 = null;
  function ssPlot(H, cv, m, opt){
    opt = opt||{}; H0 = H; cv.clear();
    var ax = H.axes(cv,{x0:0,x1:m.xmax,y0:0,y1:m.ymax,xlabel:'Strain \u03b5 (%)',ylabel:'Stress \u03c3 (MPa)',xfmt:pctFmt(m),pad:{l:56,r:20,t:16,b:40}});
    var ctx = cv.ctx;
    if (opt.tough){ ctx.save(); ctx.beginPath(); ctx.moveTo(ax.X(0),ax.Y(0)); for (var i=0;i<=400;i++){ var e=m.frac*i/400; ctx.lineTo(ax.X(e),ax.Y(m.f(e))); } ctx.lineTo(ax.X(m.frac),ax.Y(0)); ctx.closePath(); ctx.fillStyle='rgba(177,151,252,0.22)'; ctx.fill(); ctx.restore(); }
    ax.plot(function(e){ return m.f(e); }, H.colors.fg, 2.6, 0, m.frac, 1200);
    // fracture marker
    ctx.save(); ctx.strokeStyle=H.colors.bad; ctx.lineWidth=2; var fx=ax.X(m.frac), fy=ax.Y(m.f(m.frac)); ctx.beginPath(); ctx.moveTo(fx-6,fy-6); ctx.lineTo(fx+6,fy+6); ctx.moveTo(fx+6,fy-6); ctx.lineTo(fx-6,fy+6); ctx.stroke(); ctx.restore();
    return ax;
  }
  function dot(H, ctx, ax, e, s, col, label, dx, dy){ ctx.save(); ctx.fillStyle=col; ctx.beginPath(); ctx.arc(ax.X(e),ax.Y(s),5,0,7); ctx.fill(); ctx.font='bold 12px system-ui,sans-serif'; ctx.textAlign='left'; ctx.fillText(label, ax.X(e)+(dx||8), ax.Y(s)+(dy||-8)); ctx.restore(); }

  /* ================= module ================= */
  HSC.registerModule({
    subject:'engineering', id:'e1', title:'Civil Structures', order:1, part:1,
    topics:[
    /* ---------------- TOPIC 1 ---------------- */
    { id:'e1a-t1', title:'Historical & Societal Influences',
      iq:'Historical and societal influences: how have civil structures, their materials and construction processes changed over time, and what are their impacts on society and the environment?',
      points:[
      { id:'e1a-t1-1', title:'History of technological change in civil structures',
        syllabus:'historical developments of civil structures; engineering innovation and its effect on people\u2019s lives; outline the history of technological change as applied to civil structures',
        intuition:'<p>Every leap in structures came from a leap in <b>materials</b> and <b>analysis</b>: stone could only work in compression (arches), iron and then steel added tension capacity (trusses, suspension), and reinforced/prestressed concrete plus computer analysis gave long, slender spans. Each new span changed how people lived, traded and moved.</p>',
        visual:{ init:function(root,H){
          var ERAS = [
            {y:-2500, t:'Post & lintel (Egypt, Stonehenge)', m:'Stone', f:'post', span:'~5 m', note:'Stone is strong in compression, weak in tension \u2192 short lintels only.'},
            {y:-100, t:'Roman arch & aqueduct (Pont du Gard)', m:'Stone, pozzolana concrete', f:'arch', span:'~25 m', note:'Arch keeps every voussoir in compression; Roman concrete enables domes (Pantheon).'},
            {y:1779, t:'Iron Bridge, Coalbrookdale', m:'Cast iron', f:'arch', span:'30 m', note:'Industrial Revolution: cast iron (good compression) cast into arch ribs.'},
            {y:1850, t:'Britannia tubular bridge / truss railway bridges', m:'Wrought iron', f:'truss', span:'140 m', note:'Wrought iron carries tension \u2192 pin-jointed trusses for railways.'},
            {y:1883, t:'Brooklyn Bridge', m:'Steel wire cables, masonry towers', f:'susp', span:'486 m', note:'Bessemer steel (1856) \u2192 cheap high-tensile cable \u2192 suspension spans.'},
            {y:1932, t:'Sydney Harbour Bridge', m:'Silicon steel, granite pylons', f:'steelarch', span:'503 m', note:'Two-hinged steel arch built by cantilevering halves out from each shore.'},
            {y:1973, t:'Gladesville / prestressed concrete era', m:'Prestressed concrete', f:'arch', span:'305 m', note:'Prestressing puts concrete in pre-compression so it can resist bending tension.'},
            {y:1995, t:'Anzac Bridge (cable-stayed)', m:'Reinforced concrete pylons, steel stays', f:'stay', span:'345 m', note:'Computer analysis (FEA) + high-strength stays allow slender decks.'},
            {y:2024, t:'Modern: CLT mass timber, high-performance concrete', m:'Cross-laminated timber, UHPC, FRP', f:'tower', span:'tall timber', note:'Sustainability drives low-carbon materials and prefabrication.'}
          ];
          var s = H.svg(root,720,330), g = H.svgEl(s,'g'), c = H.controls(root), ro = H.readout(root);
          var sl = H.slider(c,{label:'Era (index along timeline)',min:0,max:ERAS.length-1,step:1,value:5,fmt:function(v){ var y=ERAS[v].y; return y<0?(-y)+' BCE':y+' CE'; },onInput:draw});
          function draw(){
            H.clear(g); var k = sl.value, E = ERAS[k];
            H.svgEl(g,'rect',{x:0,y:0,width:720,height:330,fill:BG});
            // timeline
            H.svgEl(g,'line',{x1:40,y1:300,x2:680,y2:300,stroke:H.colors.line2,'stroke-width':2});
            ERAS.forEach(function(e,i){ var x=40+640*i/(ERAS.length-1); H.svgEl(g,'circle',{cx:x,cy:300,r:i===k?7:4,fill:i===k?H.colors.c5:H.colors.muted}); txt(H,g,x,320,e.y<0?(-e.y)+'BC':String(e.y),{size:10,fill:i===k?H.colors.c5:H.colors.muted}); });
            var wc = H.colors.c1, gy = 230; // ground/water
            H.svgEl(g,'rect',{x:60,y:gy,width:600,height:30,fill:'#13304a',opacity:0.6});
            var st = {stroke:H.colors.fg,'stroke-width':3,fill:'none'};
            if (E.f==='post'){ [200,300,400,500].forEach(function(x){ H.svgEl(g,'rect',{x:x-12,y:130,width:24,height:100,fill:'#5c5346'}); }); H.svgEl(g,'rect',{x:180,y:112,width:140,height:20,fill:'#7a6e5c'}); H.svgEl(g,'rect',{x:380,y:112,width:140,height:20,fill:'#7a6e5c'}); }
            else if (E.f==='arch'){ H.svgEl(g,'path',Object.assign({},st,{d:'M120,'+gy+' Q360,20 600,'+gy,stroke:k===2?'#9aa3ad':(k===6?'#bfc6cf':'#a08c6c'),'stroke-width':10})); H.svgEl(g,'line',{x1:80,y1:110,x2:640,y2:110,stroke:H.colors.fg2,'stroke-width':6}); for (var i=1;i<10;i++){ var x=120+48*i, yy=gy-(1-Math.pow((x-360)/240,2))*(gy-125); H.svgEl(g,'line',{x1:x,y1:110,x2:x,y2:yy,stroke:H.colors.fg2,'stroke-width':2}); } }
            else if (E.f==='truss'){ H.svgEl(g,'line',{x1:100,y1:200,x2:620,y2:200,stroke:H.colors.fg,'stroke-width':4}); H.svgEl(g,'line',{x1:140,y1:120,x2:580,y2:120,stroke:H.colors.fg,'stroke-width':4}); for (var j=0;j<6;j++){ var x0=100+j*86.7; H.svgEl(g,'line',{x1:x0,y1:200,x2:x0+43,y2:120,stroke:H.colors.tension,'stroke-width':3}); H.svgEl(g,'line',{x1:x0+43,y1:120,x2:x0+86.7,y2:200,stroke:H.colors.compression,'stroke-width':3}); } }
            else if (E.f==='susp'){ [200,520].forEach(function(x){ H.svgEl(g,'rect',{x:x-12,y:60,width:24,height:170,fill:'#7a6e5c'}); }); H.svgEl(g,'path',Object.assign({},st,{d:'M60,200 Q130,120 200,60 Q360,190 520,60 Q590,120 660,200',stroke:H.colors.tension})); H.svgEl(g,'line',{x1:60,y1:200,x2:660,y2:200,stroke:H.colors.fg2,'stroke-width':5}); for (var q=0;q<15;q++){ var x2=220+q*20; var yq = 60+ (1-Math.pow((x2-360)/160,2))*0; var ycab = 60 + 130*(1-Math.pow((x2-360)/160,2)); H.svgEl(g,'line',{x1:x2,y1:ycab,x2:x2,y2:200,stroke:H.colors.tension,'stroke-width':1}); } }
            else if (E.f==='steelarch'){ H.svgEl(g,'path',{d:'M140,'+gy+' Q360,0 580,'+gy,stroke:H.colors.compression,'stroke-width':8,fill:'none'}); H.svgEl(g,'path',{d:'M140,'+gy+' Q360,40 580,'+gy,stroke:H.colors.compression,'stroke-width':4,fill:'none'}); H.svgEl(g,'line',{x1:70,y1:150,x2:650,y2:150,stroke:H.colors.fg2,'stroke-width':6}); [110,610].forEach(function(x){ H.svgEl(g,'rect',{x:x-20,y:90,width:40,height:140,fill:'#8a7f6c'}); }); for (var h2=1;h2<10;h2++){ var xh=140+44*h2, ya=gy-(1-Math.pow((xh-360)/220,2))*(gy-115); H.svgEl(g,'line',{x1:xh,y1:Math.min(ya,150),x2:xh,y2:Math.max(ya,150),stroke:H.colors.tension,'stroke-width':1.6}); } }
            else if (E.f==='stay'){ [250,470].forEach(function(x){ H.svgEl(g,'rect',{x:x-9,y:40,width:18,height:190,fill:'#9aa3ad'}); for (var r=0;r<7;r++){ H.svgEl(g,'line',{x1:x,y1:50+r*8,x2:x-40-r*26,y2:170,stroke:H.colors.tension,'stroke-width':1.4}); H.svgEl(g,'line',{x1:x,y1:50+r*8,x2:x+40+r*26,y2:170,stroke:H.colors.tension,'stroke-width':1.4}); } }); H.svgEl(g,'line',{x1:60,y1:170,x2:660,y2:170,stroke:H.colors.fg2,'stroke-width':6}); }
            else { for (var fl=0;fl<8;fl++){ H.svgEl(g,'rect',{x:290,y:220-fl*22,width:140,height:20,fill:fl%2?'#b08a5a':'#c69a64',stroke:'#6b5235'}); } H.svgEl(g,'rect',{x:350,y:44,width:20,height:176,fill:'#9aa3ad'}); txt(H,g,470,140,'CLT floors + concrete core',{fill:H.colors.fg2}); }
            txt(H,g,360,24,E.t,{fill:H.colors.c5,size:15,bold:true});
            ro.innerHTML = '<b>'+(E.y<0?(-E.y)+' BCE':E.y+' CE')+'</b> \u2014 material: <span class="v2">'+E.m+'</span>; typical span: <span class="v3">'+E.span+'</span><br>'+E.note;
          }
          draw();
        } },
        formula:'<div class="eq"><span class="e"><span class="v2">new material property</span> \u2192 <span class="v1">new structural form</span> \u2192 <span class="v3">longer span / taller</span> \u2192 <span class="v4">social change</span></span></div><ul class="vars"><li><b class="v2">Material</b> stone \u2192 cast iron \u2192 wrought iron \u2192 steel \u2192 RC/prestressed \u2192 CLT/FRP</li><li><b class="v1">Form</b> post-lintel \u2192 arch \u2192 truss \u2192 suspension \u2192 cable-stayed</li><li><b class="v3">Analysis</b> rule-of-thumb \u2192 statics (joints/sections) \u2192 FEA/CAD</li><li><b class="v4">Society</b> trade, rail, urban growth, commuting, connected communities</li></ul>',
        trap:'<b>Trap:</b> \u201coutline the history\u201d answers that only list dates lose marks. Link each change to a <i>material property</i> (e.g. steel\u2019s tensile strength) and a <i>consequence</i> (longer spans \u2192 rail networks).',
        check:{ q:'Outline how the development of steel changed bridge design, and explain one effect this had on society. <i>(4 marks)</i>', marks:4,
          steps:['Before cheap steel, bridges used stone/cast iron which are strong in compression but weak/brittle in tension, so spans were limited to arches.','Bessemer/open-hearth processes (mid-1800s) made steel cheap with high tensile strength and ductility.','This enabled tension-based forms: long trusses, suspension and cable-stayed bridges with spans of hundreds of metres (e.g. Brooklyn 1883, Sydney Harbour 1932).','Societal effect: long-span crossings connected communities across harbours/rivers, reducing travel time and enabling commuting, trade and urban growth (e.g. North Sydney development after 1932).'],
          criteria:[['Identifies material limits before steel (compression only / brittle)',1],['Links steel\u2019s tensile strength/ductility to new structural forms and longer spans',2],['Explains a relevant societal effect with an example',1]] } },

      { id:'e1a-t1-2', title:'Construction materials & processes over time',
        syllabus:'construction and processing materials used in civil structures over time; investigate the construction processes and materials used in civil structures from a historical point of view',
        intuition:'<p>Materials were chosen by what they resist: stone and concrete resist <b>compression</b>, timber, wrought iron and steel also resist <b>tension</b>. Processing (casting, puddling, Bessemer converting, reinforcing, prestressing) changed the microstructure and therefore the properties engineers could rely on.</p>',
        visual:{ init:function(root,H){
          var D = [
            ['Stone (granite)', 130, 5, 'Quarried & dressed blocks; mortar joints', 'Ancient\u2013 1800s'],
            ['Timber (hardwood)', 50, 90, 'Hand hewn \u2192 sawn; pinned joints', 'Ancient\u2013 now (CLT)'],
            ['Cast iron', 600, 150, 'Sand-cast; high C (2\u20134%) flakes of graphite \u2192 brittle', '1779\u20131880'],
            ['Wrought iron', 250, 350, 'Puddled & rolled; slag fibres \u2192 ductile', '1840\u20131890'],
            ['Mild steel', 420, 420, 'Bessemer/BOS, hot rolled sections, riveted \u2192 bolted/welded', '1880\u2013 now'],
            ['Concrete', 32, 3, 'Cast in situ / precast; cured 28 days', 'Roman, Portland 1824\u2013'],
            ['Reinforced concrete', 32, 200, 'Steel bars carry tension; concrete carries compression', '1890\u2013 now']
          ];
          var s = H.svg(root,720,340), g = H.svgEl(s,'g'), c = H.controls(root), ro = H.readout(root);
          var sel = H.slider(c,{label:'Select material',min:0,max:D.length-1,step:1,value:4,fmt:function(v){ return D[v][0]; },onInput:draw});
          H.legend(root,[['Compressive strength (MPa)',H.colors.compression],['Tensile strength (MPa)',H.colors.tension]]);
          function draw(){
            H.clear(g); var k=sel.value; var X0=170, sc=0.8;
            for (var t=0;t<=600;t+=100){ var x=X0+t*sc; H.svgEl(g,'line',{x1:x,y1:20,x2:x,y2:310,stroke:H.colors.grid}); txt(H,g,x,328,t+' MPa',{size:10,fill:H.colors.muted}); }
            D.forEach(function(d,i){ var y=26+i*41, on=i===k;
              txt(H,g,X0-8,y+16,d[0],{anchor:'end',fill:on?H.colors.c5:H.colors.fg2,bold:on});
              H.svgEl(g,'rect',{x:X0,y:y,width:d[1]*sc,height:14,fill:H.colors.compression,opacity:on?1:0.45});
              H.svgEl(g,'rect',{x:X0,y:y+16,width:d[2]*sc,height:14,fill:H.colors.tension,opacity:on?1:0.45});
              if (on){ txt(H,g,X0+d[1]*sc+6,y+12,d[1]+' MPa',{anchor:'start',size:11,fill:H.colors.compression}); txt(H,g,X0+d[2]*sc+6,y+28,d[2]+' MPa',{anchor:'start',size:11,fill:H.colors.tension}); }
            });
            var d=D[k]; ro.innerHTML='<b>'+d[0]+'</b> ('+d[4]+') \u2014 process: '+d[3]+'. Ratio <span class="v2">\u03c3<sub>c</sub></span>/<span class="v1">\u03c3<sub>t</sub></span> = '+(d[1]/d[2]).toFixed(1)+' \u2192 '+(d[1]/d[2]>3?'use in <b>compression</b> (arches, piers, columns)':'suitable for <b>tension and bending</b> members');
          }
          draw();
        } },
        formula:'<table class="crit"><tr><th>Era / material</th><th>Process \u2192 microstructure \u2192 property</th></tr><tr><td><span class="v2">Stone, concrete</span></td><td>Brittle ceramic; strong in <span class="v2">compression</span> only \u2192 arches, piers</td></tr><tr><td>Cast iron</td><td>Cast, graphite flakes act as cracks \u2192 brittle in tension</td></tr><tr><td>Wrought iron</td><td>Puddled, slag fibres \u2192 ductile, good <span class="v1">tension</span></td></tr><tr><td>Steel</td><td>Bessemer/BOS, controlled C \u2192 strong, ductile, weldable</td></tr><tr><td><span class="v3">RC / prestressed</span></td><td>Steel carries <span class="v1">tension</span>, concrete <span class="v2">compression</span>; prestress keeps concrete in compression</td></tr></table>',
        trap:'<b>Trap:</b> do not say cast iron is \u201cweak\u201d \u2014 it is very strong in <i>compression</i> but brittle in tension. Always state <i>which</i> type of stress a material resists and link it to microstructure (e.g. graphite flakes).',
        check:{ q:'Early railway bridges used cast iron girders, several of which failed (e.g. Dee Bridge, 1847). Explain why cast iron was replaced by wrought iron and later steel for bridge members in bending. <i>(4 marks)</i>', marks:4,
          steps:['A beam in bending has one face in compression and the other in <b>tension</b>.','Cast iron has graphite flakes in its microstructure that act as internal cracks/stress raisers \u2192 low tensile strength and brittle, sudden failure.','Wrought iron (puddled, low carbon, fibrous slag) is ductile with good tensile strength, so the tension face can yield before fracture.','Bessemer steel later provided higher strength, uniformity and lower cost, enabling rolled I-sections and riveted/bolted trusses.'],
          criteria:[['Identifies tension in the bending member',1],['Explains cast iron\u2019s brittleness via microstructure (graphite flakes)',1],['Explains properties of wrought iron and steel that suit bending',2]] } },

      { id:'e1a-t1-3', title:'Impact on society and the environment',
        syllabus:'environmental implications from the use of materials in civil structures; critically examine the impact of civil structures upon society and the environment',
        intuition:'<p>Structures give access, safety and growth, but every tonne of cement and steel carries <b>embodied carbon</b>, quarrying and habitat loss. A critical answer weighs benefits against costs across the whole life cycle: extraction, construction, use, demolition and recycling.</p>',
        visual:{ init:function(root,H){
          var M = [['Steel (virgin BOS)',2.2,'c1'],['Steel (EAF recycled)',0.7,'c3'],['Concrete (32 MPa)',0.15,'c2'],['Cement',0.9,'c4'],['Aluminium',9.0,'c6'],['Timber (CLT, excl. storage)',0.45,'c5']];
          var s = H.svg(root,720,300), g = H.svgEl(s,'g'), c = H.controls(root), ro = H.readout(root);
          var mass = H.slider(c,{label:'Mass of material used (t)',min:100,max:5000,step:100,value:1000,unit:'t',onInput:draw});
          function draw(){
            H.clear(g); var mx=0; M.forEach(function(m){ mx=Math.max(mx,m[1]*mass.value); });
            M.forEach(function(m,i){ var y=20+i*44, v=m[1]*mass.value, w=460*v/mx;
              txt(H,g,200,y+18,m[0],{anchor:'end'}); H.svgEl(g,'rect',{x:210,y:y,width:w,height:26,fill:H.colors[m[2]],rx:3,opacity:0.85});
              txt(H,g,214+w,y+18,H.fmt(v,3)+' t CO\u2082-e',{anchor:'start',size:11.5,fill:H.colors.fg}); });
            txt(H,g,360,292,'Typical embodied carbon factors (t CO\u2082-e per t of material) \u00d7 mass',{size:11,fill:H.colors.muted});
            ro.innerHTML = 'Switching '+mass.value+' t of virgin steel to recycled EAF steel saves \u2248 <b>'+H.fmt(1.5*mass.value,3)+' t CO\u2082-e</b>. Steel is ~100% recyclable; concrete is usually crushed for aggregate (downcycled).';
          }
          draw();
        } },
        formula:'<div class="eq"><span class="e"><span class="v1">embodied CO\u2082</span> = <span class="v2">mass</span> \u00d7 <span class="v3">carbon factor</span></span></div><table class="crit"><tr><th>Positive impacts (society)</th><th>Negative impacts (environment/society)</th></tr><tr><td>Access, trade, reduced travel time, flood control & water supply (dams), safety, jobs</td><td>Quarrying, deforestation, cement CO\u2082 (~8% of global emissions), runoff, displaced communities/habitats, visual and noise impact</td></tr><tr><td colspan="2">Mitigation: recycled steel, supplementary cementitious materials (fly ash, slag), timber/CLT, design for disassembly, life-cycle assessment (LCA)</td></tr></table>',
        trap:'<b>Trap:</b> \u201ccritically examine\u201d needs <i>both</i> sides plus a judgement. A list of positives alone caps at half marks. Quantify where possible (e.g. cement \u2248 8% of global CO\u2082).',
        check:{ q:'Critically examine the environmental impact of using reinforced concrete compared with steel for a new pedestrian bridge. <i>(5 marks)</i>', marks:5,
          steps:['Concrete: cement manufacture releases large CO\u2082 (calcination + kiln fuel); quarrying of aggregate/sand; heavy so larger foundations; at end of life crushed and downcycled.','Steel: high embodied energy for virgin steel (blast furnace), but EAF recycled steel has much lower CO\u2082; lighter structure; nearly 100% recyclable; needs corrosion protection (paint/galvanising) over life.','Mitigation options: fly ash/slag cement blends for concrete; recycled-content steel; design for disassembly.','Judgement: for a light pedestrian bridge, a steel structure with high recycled content generally has lower life-cycle impact, though RC needs less maintenance \u2014 an LCA should decide.'],
          criteria:[['Identifies environmental impacts of concrete (cement CO\u2082, quarrying)',1],['Identifies environmental impacts of steel (energy, coatings, recyclability)',1],['Compares life-cycle aspects (manufacture, maintenance, end of life)',2],['Makes a justified judgement',1]] } }
      ] },

    /* ---------------- TOPIC 2 ---------------- */
    { id:'e1a-t2', title:'Truss Analysis',
      iq:'Engineering mechanics: how are actions (loads) and reactions used to analyse pin-jointed trusses by the method of joints and the method of sections?',
      points:[
      { id:'e1a-t2-1', title:'Actions (loads) and reactions in equilibrium',
        syllabus:'truss analysis: actions (loads), reactions; apply mathematical and/or graphical methods (\u03a3F\u2093 = 0, \u03a3F\u1d67 = 0, \u03a3M = 0)',
        intuition:'<p><b>Actions</b> are the loads applied to a structure; <b>reactions</b> are the forces the supports push back with. A pin can resist horizontal and vertical force; a roller only perpendicular to its surface. For a structure at rest, forces and moments must all cancel.</p>',
        visual:{ init:function(root,H){
          var s = H.svg(root,720,330), g = H.svgEl(s,'g'), c = H.controls(root), ro = H.readout(root);
          var P = H.slider(c,{label:'Load <span class="v2">P</span>',min:0,max:60,step:1,value:30,unit:'kN',color:H.colors.c2,onInput:draw});
          var a = H.slider(c,{label:'Position <span class="v4">a</span> from A',min:0.5,max:7.5,step:0.5,value:3,unit:'m',onInput:draw});
          var th = H.slider(c,{label:'Load angle \u03b8 from horizontal',min:30,max:90,step:5,value:60,unit:'\u00b0',onInput:draw});
          function draw(){
            H.clear(g); var L=8, x0=110, x1=590, y=140, sx=(x1-x0)/L, t=th.value*Math.PI/180;
            var Px=P.value*Math.cos(t), Py=P.value*Math.sin(t);
            var RB = Py*a.value/L, RAy = Py-RB, RAx = -Px; // load points down-right? load direction (+x,-y)
            H.svgEl(g,'rect',{x:x0,y:y-6,width:x1-x0,height:12,fill:'#2a3850',stroke:H.colors.fg2,'stroke-width':1.4});
            H.pinSupport(g,x0,y+6,13); H.rollerSupport(g,x1,y+6,13);
            txt(H,g,x0-14,y-10,'A',{fill:H.colors.fg,bold:true}); txt(H,g,x1+14,y-10,'B',{fill:H.colors.fg,bold:true});
            var xp = x0+a.value*sx, len = 30+P.value*1.2;
            H.arrow(g,xp-len*Math.cos(t),y-8-len*Math.sin(t),xp,y-8,H.colors.c2,3,{label:'P = '+P.value+' kN',dx:-90,dy:-len*Math.sin(t)-4});
            txt(H,g,xp-22,y-18,'\u03b8',{fill:H.colors.c2});
            H.arrow(g,x0,y+70,x0,y+30,H.colors.c3,2.6,{label:'R\u2090\u1d67 = '+f1(RAy)+' kN',dx:-46,dy:56});
            if (Math.abs(RAx)>0.05) H.arrow(g,x0-20,y+18,x0-20-Math.min(70,Math.abs(RAx)*1.6),y+18,H.colors.c1,2.6,{label:'R\u2090\u2093 = '+f1(Math.abs(RAx))+' kN',dx:-60,dy:-8});
            H.arrow(g,x1,y+70,x1,y+30,H.colors.c3,2.6,{label:'R\u0299 = '+f1(RB)+' kN',dx:-40,dy:56});
            H.dimension(g,x0,y+108,xp,y+108,'a = '+a.value+' m',0); H.dimension(g,x0,y+150,x1,y+150,'L = 8 m',0);
            ro.innerHTML = 'Resolve: P\u2093 = P cos\u03b8 = '+f2(Px)+' kN, P\u1d67 = P sin\u03b8 = '+f2(Py)+' kN<br>\u03a3M<sub>A</sub> = 0: R<sub>B</sub>\u00d78 = '+f2(Py)+'\u00d7'+a.value+' \u21d2 <span class="v3">R<sub>B</sub> = '+f2(RB)+' kN \u2191</span><br>\u03a3F\u1d67 = 0: <span class="v3">R<sub>Ay</sub> = '+f2(RAy)+' kN \u2191</span>; \u03a3F\u2093 = 0: <span class="v1">R<sub>Ax</sub> = '+f2(Math.abs(RAx))+' kN \u2190</span> (only the pin can resist horizontal load)';
          }
          draw();
        } },
        formula:'<div class="eq"><span class="e">\u03a3<span class="v1">F\u2093</span> = 0</span><span class="e">\u03a3<span class="v3">F\u1d67</span> = 0</span><span class="e">\u03a3<span class="v4">M</span> = 0</span><span class="e"><span class="v4">M</span> = <span class="v2">F</span> \u00d7 <span class="v4">d</span><sub>\u22a5</sub></span></div><ul class="vars"><li><b class="v1">F\u2093</b> horizontal components (pin only), kN</li><li><b class="v3">F\u1d67</b> vertical components / reactions, kN</li><li><b class="v4">M</b> moment = force \u00d7 perpendicular distance, kNm</li><li><b class="v2">P</b> applied action (load), kN</li></ul>',
        trap:'<b>Trap:</b> taking moments about A uses the <i>perpendicular</i> distance and only the force component perpendicular to the lever arm. Always state the sense (\u2191, \u2190, clockwise) of each reaction \u2014 a magnitude without direction loses the mark.',
        check:{ q:'A 6 m simply supported beam has a pin at A and a roller at B. Vertical point loads of 12 kN and 6 kN act 1.5 m and 5 m from A. Draw a free body diagram and calculate the reactions at A and B. <i>(3 marks)</i>', marks:3,
          steps:['FBD: pin at A (R<sub>A</sub>), roller at B (R<sub>B</sub>), loads 12 kN @ 1.5 m and 6 kN @ 5 m (no horizontal loads \u21d2 R<sub>Ax</sub> = 0).','\u03a3M<sub>A</sub> = 0 (clockwise +): 12\u00d71.5 + 6\u00d75 \u2212 R<sub>B</sub>\u00d76 = 0 \u21d2 18 + 30 = 6R<sub>B</sub> \u21d2 <b>R<sub>B</sub> = 8 kN \u2191</b>','\u03a3F\u1d67 = 0: R<sub>A</sub> = 12 + 6 \u2212 8 = <b>10 kN \u2191</b>'],
          criteria:[['Correct FBD with supports, loads and dimensions',1],['Correct moment equation and R<sub>B</sub> with direction',1],['Correct R<sub>A</sub> with direction',1]],
          visual:{ init:function(root,H){ var s=H.svg(root,720,280), g=H.svgEl(s,'g'); var loads=[{a:1.5,P:12},{a:5,P:6}]; var r=beamCalc(6,loads); drawBeam(H,g,6,loads,0,r,110,610,100,{dimLoad:true,dimY:150}); } } } },

      { id:'e1a-t2-2', title:'Method of joints \u2014 truss explorer',
        syllabus:'pin jointed trusses only; method of joints; apply mathematical and/or graphical methods to solve problems related to the design of pin jointed trusses',
        intuition:'<p>Each pin joint is a tiny free body: the member forces meeting there plus any load must balance (\u03a3F\u2093 = 0, \u03a3F\u1d67 = 0). Start at a joint with only two unknowns (usually a support), then walk joint-to-joint. A member pulling <i>away</i> from the joint is in <b style="color:var(--tension)">tension</b>; pushing <i>into</i> the joint is <b style="color:var(--compression)">compression</b>.</p>',
        visual:{ init:function(root,H){
          var s = H.svg(root,720,370), g = H.svgEl(s,'g'), c = H.controls(root), ro = H.readout(root);
          var P1 = H.slider(c,{label:'Load at B',min:0,max:50,step:1,value:20,unit:'kN',color:H.colors.c2,onInput:draw});
          var P2 = H.slider(c,{label:'Load at C',min:0,max:50,step:1,value:20,unit:'kN',color:H.colors.c2,onInput:draw});
          var P3 = H.slider(c,{label:'Load at F (top)',min:0,max:50,step:1,value:10,unit:'kN',color:H.colors.c2,onInput:draw});
          var J = H.toggle(c,{label:'Show joint FBD',options:[{value:0,label:'A'},{value:1,label:'B'},{value:4,label:'E'},{value:-1,label:'off'}],value:0,onChange:draw});
          H.legend(root,[['Tension (T)',H.colors.tension],['Compression (C)',H.colors.compression],['Zero-force',H.colors.muted],['Loads',H.colors.c2],['Reactions',H.colors.c3]]);
          function draw(){
            H.clear(g); var loads=[[1,0,-P1.value],[2,0,-P2.value],[5,0,-P3.value]]; var sol = solveTruss(loads);
            drawTruss(H,g,sol,loads,{dims:true});
            var j = J.value, html = 'Reactions: \u03a3M<sub>A</sub> = 0 \u21d2 R<sub>D</sub> = ('+P1.value+'\u00d74 + '+P2.value+'\u00d78 + '+P3.value+'\u00d76)/12 = <b>'+f2(sol.Dy)+' kN</b>; R<sub>A</sub> = <b>'+f2(sol.Ay)+' kN</b>';
            if (j>=0){
              var p = tp(j); H.svgEl(g,'circle',{cx:p[0],cy:p[1],r:16,fill:'none',stroke:H.colors.c5,'stroke-width':2,'stroke-dasharray':'4 3'});
              var lines = [];
              TM.forEach(function(m,k){ if (m[0]!==j && m[1]!==j) return; var o = m[0]===j?m[1]:m[0]; lines.push(TL[j]+TL[o]+' = '+tcl(sol.F[k]).replace(' T',' (T)').replace(' C',' (C)')); });
              html += '<br>Joint <b>'+TL[j]+'</b>: \u03a3F\u2093 = 0, \u03a3F\u1d67 = 0 \u21d2 '+lines.join(', ');
              if (j===0) html += '<br>At A: AE\u00b7sin(56.3\u00b0) + R<sub>A</sub> = 0 (sin = 3/\u221a13 = 0.832), then AB = \u2212AE\u00b7cos(56.3\u00b0).';
            }
            ro.innerHTML = html;
          }
          draw();
        } },
        formula:'<div class="eq"><span class="e">At each joint: \u03a3<span class="v1">F\u2093</span> = 0, \u03a3<span class="v3">F\u1d67</span> = 0</span><span class="e"><span class="v4">F</span>\u2093 = <span class="v4">F</span> cos\u03b8, <span class="v4">F</span>\u1d67 = <span class="v4">F</span> sin\u03b8</span><span class="e">m + r = 2j (statically determinate)</span></div><ul class="vars"><li><b class="v4">F</b> member force (assume tension, + answer = T, \u2212 = C), kN</li><li><b class="v1">F\u2093</b>, <b class="v3">F\u1d67</b> components, kN</li><li><b>m</b> members (11), <b>r</b> reactions (3), <b>j</b> joints (7): 11 + 3 = 14 = 2\u00d77 \u2713</li><li>\u03b8 = tan\u207b\u00b9(3/2) = 56.3\u00b0 for these diagonals</li></ul>',
        trap:'<b>Trap:</b> assume every unknown member is in tension (arrow pointing <i>away</i> from the joint). A negative answer then simply means compression \u2014 state \u201c26.7 kN (C)\u201d, not \u201c\u221226.7 kN\u201d. Mixing sign conventions between joints is the #1 lost mark.',
        check:{ q:'A simple triangular truss ABC has pin A and roller B, 6 m apart on the same level. Apex C is 4 m above the midpoint of AB. A vertical load of 30 kN acts at C. Using the method of joints, determine the forces in AC and AB, stating tension or compression. <i>(4 marks)</i>', marks:4,
          steps:['By symmetry R<sub>A</sub> = R<sub>B</sub> = 30/2 = <b>15 kN \u2191</b>.','Geometry of AC: horizontal 3 m, vertical 4 m, length 5 m \u21d2 sin\u03b8 = 0.8, cos\u03b8 = 0.6.','Joint A, \u03a3F\u1d67 = 0: 15 + F<sub>AC</sub>(0.8) = 0 \u21d2 F<sub>AC</sub> = \u221218.75 kN \u21d2 <b>18.75 kN (C)</b>.','Joint A, \u03a3F\u2093 = 0: F<sub>AB</sub> + F<sub>AC</sub>(0.6) = 0 \u21d2 F<sub>AB</sub> = +11.25 kN \u21d2 <b>11.25 kN (T)</b>.'],
          criteria:[['Correct reactions',1],['Correct geometry/resolution of AC',1],['Correct F<sub>AC</sub> with compression',1],['Correct F<sub>AB</sub> with tension',1]],
          visual:{ init:function(root,H){ var s=H.svg(root,720,280), g=H.svgEl(s,'g'); var A=[210,200],B=[510,200],C=[360,0+40];
            H.svgEl(g,'line',{x1:A[0],y1:A[1],x2:B[0],y2:B[1],stroke:H.colors.tension,'stroke-width':4}); H.svgEl(g,'line',{x1:A[0],y1:A[1],x2:C[0],y2:C[1],stroke:H.colors.compression,'stroke-width':4}); H.svgEl(g,'line',{x1:B[0],y1:B[1],x2:C[0],y2:C[1],stroke:H.colors.compression,'stroke-width':4});
            H.pinSupport(g,A[0],A[1]+4,14); H.rollerSupport(g,B[0],B[1]+4,14); H.arrow(g,C[0],C[1]-36,C[0],C[1]-6,H.colors.c2,3,{label:'30 kN'});
            tag(H,g,270,120,'18.75 kN C',H.colors.compression); tag(H,g,450,120,'18.75 kN C',H.colors.compression); tag(H,g,360,200,'11.25 kN T',H.colors.tension);
            txt(H,g,195,195,'A',{fill:H.colors.fg,bold:true}); txt(H,g,525,195,'B',{fill:H.colors.fg,bold:true}); txt(H,g,380,36,'C',{fill:H.colors.fg,bold:true});
            H.dimension(g,A[0],240,B[0],240,'6 m',0); H.dimension(g,590,C[1],590,A[1],'4 m',0); } } } },

      { id:'e1a-t2-3', title:'Method of sections',
        syllabus:'method of sections; apply mathematical and/or graphical methods to solve problems related to the design of pin jointed trusses',
        intuition:'<p>Slice the truss through <b>no more than three</b> members whose forces you want, and treat one side as a free body. Taking moments about the point where two cut members meet eliminates them, leaving one unknown per equation \u2014 fast for a single member deep in a truss.</p>',
        visual:{ init:function(root,H){
          var CUTS = [{x:3, m:[3,6,0], top:1, bot:4},{x:5, m:[3,7,1], top:1, bot:5},{x:7, m:[4,8,1], top:2, bot:5},{x:9, m:[4,9,2], top:2, bot:6}];
          var s = H.svg(root,720,370), g = H.svgEl(s,'g'), c = H.controls(root), ro = H.readout(root);
          var P1 = H.slider(c,{label:'Load at B',min:0,max:50,step:1,value:30,unit:'kN',color:H.colors.c2,onInput:draw});
          var P2 = H.slider(c,{label:'Load at C',min:0,max:50,step:1,value:0,unit:'kN',color:H.colors.c2,onInput:draw});
          var K = H.toggle(c,{label:'Cut position (x)',options:[{value:0,label:'3 m'},{value:1,label:'5 m'},{value:2,label:'7 m'},{value:3,label:'9 m'}],value:1,onChange:draw});
          function draw(){
            H.clear(g); var loads=[[1,0,-P1.value],[2,0,-P2.value]], sol = solveTruss(loads), C = CUTS[K.value];
            var cx = TOX + C.x*TS;
            H.svgEl(g,'rect',{x:TOX-30,y:70,width:cx-TOX+30,height:230,fill:H.colors.c5,opacity:0.06});
            drawTruss(H,g,sol,loads,{dimMembers:C.m});
            H.svgEl(g,'line',{x1:cx,y1:70,x2:cx,y2:290,stroke:H.colors.c5,'stroke-width':2,'stroke-dasharray':'8 5'});
            txt(H,g,cx,62,'section cut',{fill:H.colors.c5,bold:true});
            var nm = function(k){ return TL[TM[k][0]]+TL[TM[k][1]]; };
            var Ft = sol.F[C.m[0]], Fd = sol.F[C.m[1]], Fb = sol.F[C.m[2]];
            var top = TN[C.top], bot = TN[C.bot];
            // moment of left-side external forces about a point (clockwise +)
            function Mleft(pt){ var m = sol.Ay*(pt[0]-0); loads.forEach(function(l){ var xn = TN[l[0]][0]; if (xn < C.x) m += l[2]*(pt[0]-xn); }); return m; }
            ro.innerHTML = 'Left free body: R<sub>A</sub> = '+f2(sol.Ay)+' kN \u2191 (R<sub>D</sub> = '+f2(sol.Dy)+' kN)<br>'+
              '\u03a3M about <b>'+TL[C.top]+'</b> (eliminates '+nm(C.m[1])+' & '+nm(C.m[2])+'): moment of left loads = '+f2(Mleft(top))+' kNm \u21d2 F<sub>'+nm(C.m[0])+'</sub> = '+f2(Mleft(top))+'/3 \u21d2 <b style="color:'+tc(H,Ft)+'">'+tcl(Ft)+'</b><br>'+
              '\u03a3M about <b>'+TL[C.bot]+'</b>: '+f2(Mleft(bot))+' kNm \u00f7 3 m \u21d2 F<sub>'+nm(C.m[2])+'</sub> = <b style="color:'+tc(H,Fb)+'">'+tcl(Fb)+'</b><br>'+
              '\u03a3F\u1d67 = 0 \u21d2 F<sub>'+nm(C.m[1])+'</sub> = <b style="color:'+tc(H,Fd)+'">'+tcl(Fd)+'</b> (shear in the panel carried by the diagonal)';
          }
          draw();
        } },
        formula:'<div class="eq"><span class="e">\u03a3<span class="v4">M</span><sub>joint</sub> = 0 \u21d2 <span class="v1">F<sub>chord</sub></span> = <span class="frac"><span><span class="v4">M</span><sub>external</sub></span><span><span class="v3">h</span></span></span></span><span class="e">\u03a3F\u1d67 = 0 \u21d2 <span class="v2">F<sub>diag</sub></span> sin\u03b8 = <span class="v5">V</span><sub>panel</sub></span></div><ul class="vars"><li><b class="v1">F<sub>chord</sub></b> top/bottom chord force, kN (top chord C, bottom chord T under gravity loads)</li><li><b class="v4">M</b> moment of forces on one side about the joint, kNm</li><li><b class="v3">h</b> truss depth (3 m)</li><li><b class="v2">F<sub>diag</sub></b> diagonal force, kN</li><li><b class="v5">V</b> net vertical force on the free body (shear), kN</li></ul>',
        trap:'<b>Trap:</b> include <i>only</i> the forces on the chosen side of the cut (reaction + loads on that side). Using the full-span loads, or cutting four members, makes the section unsolvable.',
        check:{ q:'For the Warren truss shown (panels 4 m, depth 3 m, pin A, roller D, span 12 m), a single 30 kN load acts at bottom joint B (x = 4 m). Using the method of sections through EF, BF and BC, find the force in each of these members. <i>(5 marks)</i>', marks:5,
          steps:['Reactions: \u03a3M<sub>A</sub> = 0 \u21d2 R<sub>D</sub> = 30\u00d74/12 = 10 kN \u2191; R<sub>A</sub> = 20 kN \u2191.','\u03a3M<sub>B</sub> = 0 on left section (B at x = 4 m): 20\u00d74 + F<sub>EF</sub>\u00d73 = 0 \u21d2 F<sub>EF</sub> = \u221226.7 kN \u21d2 <b>26.7 kN (C)</b>.','\u03a3M<sub>F</sub> = 0 (F at x = 6 m, 3 m above BC): 20\u00d76 \u2212 30\u00d72 \u2212 F<sub>BC</sub>\u00d73 = 0 \u21d2 F<sub>BC</sub> = <b>20.0 kN (T)</b>.','\u03a3F\u1d67 = 0: 20 \u2212 30 + F<sub>BF</sub>(3/\u221a13) = 0 \u21d2 F<sub>BF</sub> = 10\u00d73.606/3 = <b>12.0 kN (T)</b>.','Check \u03a3F\u2093: \u221226.7 + 20.0 + 12.0\u00d7(2/3.606) = 0 \u2713'],
          criteria:[['Correct reactions',1],['Correct moment equation and F<sub>EF</sub> as compression',1],['Correct F<sub>BC</sub> as tension',1],['Correct F<sub>BF</sub> including resolution of the diagonal',1],['Correct T/C notation and units throughout',1]],
          visual:{ init:function(root,H){ var s=H.svg(root,720,370), g=H.svgEl(s,'g'); var loads=[[1,0,-30]]; var sol=solveTruss(loads); drawTruss(H,g,sol,loads,{dims:true,dimMembers:[3,7,1]}); H.svgEl(g,'line',{x1:TOX+5*TS,y1:70,x2:TOX+5*TS,y2:290,stroke:H.colors.c5,'stroke-width':2,'stroke-dasharray':'8 5'}); } } } }
      ] },

    /* ---------------- TOPIC 3 ---------------- */
    { id:'e1a-t3', title:'Bending: SF, BM & Bending Stress',
      iq:'Engineering mechanics: how do point loads induce shear force, bending moment and bending stress in simply supported beams, and how do uniformly distributed loads affect them?',
      points:[
      { id:'e1a-t3-1', title:'Shear force & bending moment diagrams (moving load)',
        syllabus:'bending stress induced by point loads only: concept of shear force and bending moment; shear force and bending moment diagrams',
        intuition:'<p><b>Shear force</b> at a section is the net vertical force on one side \u2014 it tries to slide the beam apart. <b>Bending moment</b> is the net turning effect on one side \u2014 it tries to bend it. Move the load: the SFD jumps by P at the load, and the BMD peaks exactly where the shear force crosses zero (under the load).</p>',
        visual:{ init:function(root,H){
          var s = H.svg(root,720,470), g = H.svgEl(s,'g'), c = H.controls(root), ro = H.readout(root);
          var P = H.slider(c,{label:'Point load <span class="v2">P</span>',min:5,max:60,step:1,value:40,unit:'kN',color:H.colors.c2,onInput:draw});
          var a = H.slider(c,{label:'Load position <span class="v4">a</span> (drag to move)',min:0.5,max:7.5,step:0.1,value:3,unit:'m',onInput:draw});
          function draw(){
            H.clear(g); var L=8, loads=[{a:a.value,P:P.value,name:'P'}], r=beamCalc(L,loads), bx0=110, bx1=650;
            drawBeam(H,g,L,loads,0,r,bx0,bx1,80,{dimLoad:true,dimSpan:false});
            var xp = bx0+(bx1-bx0)*a.value/L; H.svgEl(g,'line',{x1:xp,y1:90,x2:xp,y2:460,stroke:H.colors.c4,'stroke-dasharray':'3 4','stroke-width':1});
            diagram(H,g,L,r.V,bx0,bx1,250,1.3,H.colors.c1,'SFD','kN',{marks:[[0,r.RA,14,f1(r.RA)+' kN'],[L,-r.RB,-14,'\u2212'+f1(r.RB)+' kN']]});
            diagram(H,g,L,function(x){ return -r.M(x); },bx0,bx1,340,0.9,H.colors.c6,'BMD','kNm',{});
            var mx = bx0+(bx1-bx0)*r.xm/L; H.svgEl(g,'circle',{cx:mx,cy:340+r.Mmax*0.9,r:4,fill:H.colors.c6}); txt(H,g,mx,340+r.Mmax*0.9+18,'M\u2098\u2090\u2093 = '+f1(r.Mmax)+' kNm',{fill:H.colors.c6,bold:true});
            txt(H,g,690,345,'sagging',{fill:H.colors.muted,size:10});
            ro.innerHTML = '<span class="v3">R<sub>A</sub></span> = P(L\u2212a)/L = '+f2(r.RA)+' kN, <span class="v3">R<sub>B</sub></span> = Pa/L = '+f2(r.RB)+' kN<br>SF just left of load = +'+f2(r.RA)+' kN, just right = \u2212'+f2(r.RB)+' kN (jump = P)<br><span class="v6">M<sub>max</sub></span> = R<sub>A</sub>\u00b7a = '+f2(r.RA)+' \u00d7 '+a.value.toFixed(1)+' = <b>'+f2(r.Mmax)+' kNm</b> (= Pab/L) \u2014 greatest when the load is at midspan: PL/4 = '+f2(P.value*2)+' kNm';
          }
          draw();
        } },
        formula:'<div class="eq"><span class="e"><span class="v1">V</span>(x) = \u03a3F\u1d67 (left of x)</span><span class="e"><span class="v6">M</span>(x) = \u03a3(F \u00d7 d) (left of x)</span><span class="e"><span class="v6">M<sub>max</sub></span> where <span class="v1">V</span> = 0</span><span class="e"><span class="v6">M<sub>max</sub></span> = <span class="frac"><span><span class="v2">P</span><span class="v4">a</span>b</span><span>L</span></span></span></div><ul class="vars"><li><b class="v1">V</b> shear force, kN</li><li><b class="v6">M</b> bending moment, kNm</li><li><b class="v2">P</b> point load, kN</li><li><b class="v4">a</b>, b distances from A and B to the load, m</li></ul>',
        trap:'<b>Trap:</b> bending moment units are <b>kNm</b> (not kN), and point-load BMDs are made of <i>straight lines</i> (only UDLs give curves). SFD must close back to zero at B; BMD is zero at both simple supports.',
        check:{ q:'An 8 m simply supported beam carries a 40 kN point load 3 m from support A. Calculate the reactions, sketch the SFD and BMD, and determine the maximum bending moment. <i>(4 marks)</i>', marks:4,
          steps:['\u03a3M<sub>A</sub> = 0: R<sub>B</sub> = 40\u00d73/8 = <b>15 kN \u2191</b>; R<sub>A</sub> = 40 \u2212 15 = <b>25 kN \u2191</b>.','SFD: +25 kN from A to 3 m, drops by 40 kN to \u221215 kN, returns to 0 at B.','BMD: straight lines from 0 at A to peak under the load, back to 0 at B.','M<sub>max</sub> = 25 \u00d7 3 = <b>75 kNm</b> at 3 m from A (where SF changes sign).'],
          criteria:[['Correct reactions',1],['Correct SFD with values',1],['Correct BMD shape (linear, peak under load)',1],['Correct M<sub>max</sub> = 75 kNm with units',1]],
          visual:{ init:function(root,H){ var s=H.svg(root,720,440), g=H.svgEl(s,'g'), L=8, loads=[{a:3,P:40}], r=beamCalc(L,loads); drawBeam(H,g,L,loads,0,r,110,650,80,{dimLoad:true,dimSpan:false}); diagram(H,g,L,r.V,110,650,250,1.3,H.colors.c1,'SFD','kN',{marks:[[0,25,14,'25 kN'],[8,-15,-14,'\u221215 kN']]}); diagram(H,g,L,function(x){return -r.M(x);},110,650,340,1,H.colors.c6,'BMD','kNm',{marks:[[3,-75,0,'75 kNm']]}); } } } },

      { id:'e1a-t3-2', title:'Neutral axis & outer fibre stress',
        syllabus:'concept of neutral axis and outer fibre stress',
        intuition:'<p>A sagging beam shortens on top and stretches on the bottom. Somewhere between is the <b>neutral axis</b> (through the centroid) where length doesn\u2019t change, so stress is zero. Stress grows linearly with distance from it, so the <b>outer fibres</b> carry the maximum stress \u2014 which is why I-beams put material far from the neutral axis.</p>',
        visual:{ init:function(root,H){
          var s = H.svg(root,720,340), g = H.svgEl(s,'g'), c = H.controls(root), ro = H.readout(root);
          var M = H.slider(c,{label:'Bending moment <span class="v6">M</span>',min:0,max:50,step:1,value:20,unit:'kNm',color:H.colors.c6,onInput:draw});
          var d = H.slider(c,{label:'Section depth d (b = 100 mm)',min:100,max:300,step:10,value:200,unit:'mm',onInput:draw});
          var yv = H.slider(c,{label:'Fibre distance <span class="v4">y</span> from NA (fraction of d/2)',min:-1,max:1,step:0.05,value:1,fmt:function(v){ return (v>0?'+':'')+v.toFixed(2); },onInput:draw});
          function draw(){
            H.clear(g); var I = 100*Math.pow(d.value,3)/12, ymax = d.value/2, y = yv.value*ymax, sig = M.value*1e6*y/I, smax = M.value*1e6*ymax/I;
            // bent beam (left)
            var k = M.value/50*0.0035, cx=190, R = 1/Math.max(k,1e-5);
            var hh = d.value*0.35;
            function pts(off){ var r=[]; for (var i=0;i<=40;i++){ var u=-140+280*i/40; r.push([cx+u, 170+off - k*u*u*0.5 + k*9800]); } return r; }
            function path(off){ return pts(off).map(function(q,i){ return (i?'L':'M')+q[0].toFixed(1)+','+q[1].toFixed(1); }).join(' '); }
            var poly = pts(-hh/2).concat(pts(hh/2).reverse());
            H.svgEl(g,'path',{d:poly.map(function(q,i){ return (i?'L':'M')+q[0].toFixed(1)+','+q[1].toFixed(1); }).join(' ')+' Z',fill:'#2a3850',stroke:H.colors.fg2});
            H.svgEl(g,'path',{d:path(0),stroke:H.colors.c5,'stroke-width':2,'stroke-dasharray':'6 4',fill:'none'});
            txt(H,g,cx,50,'Sagging beam segment',{fill:H.colors.fg});
            txt(H,g,cx,170 - hh/2 + k*140*140*0.5 - 10,'top fibres shorten (C)',{fill:H.colors.compression,size:11});
            txt(H,g,cx,170 + hh/2 + k*140*140*0.5 + 20,'bottom fibres stretch (T)',{fill:H.colors.tension,size:11});
            // cross-section (centre)
            var sc = 0.8, sx=420, sy=170, w=100*sc*0.8, h=d.value*sc*0.6;
            H.svgEl(g,'rect',{x:sx-w/2,y:sy-h/2,width:w,height:h,fill:'#2a3850',stroke:H.colors.fg2,'stroke-width':1.5});
            H.svgEl(g,'line',{x1:sx-w/2-14,y1:sy,x2:sx+w/2+14,y2:sy,stroke:H.colors.c5,'stroke-width':1.5,'stroke-dasharray':'6 4'});
            txt(H,g,sx-w/2-18,sy+4,'NA',{fill:H.colors.c5,anchor:'end',bold:true});
            H.dimension(g,sx-w/2,sy+h/2,sx+w/2,sy+h/2,'b = 100',22); H.dimension(g,sx-w/2,sy-h/2,sx-w/2,sy+h/2,'',-30); txt(H,g,sx-w/2-44,sy-h/4,'d = '+d.value,{anchor:'end',size:11});
            var py = sy - yv.value*h/2; H.svgEl(g,'line',{x1:sx-w/2,y1:py,x2:sx+w/2,y2:py,stroke:H.colors.c4,'stroke-width':2.5});
            txt(H,g,sx,40,'Cross-section (mm)',{fill:H.colors.fg});
            // stress distribution (right)
            var ox=570, scl = 90/Math.max(smax,1);
            H.svgEl(g,'line',{x1:ox,y1:sy-h/2-10,x2:ox,y2:sy+h/2+10,stroke:H.colors.line2});
            H.svgEl(g,'path',{d:'M'+ox+','+(sy-h/2)+' L'+(ox-smax*scl)+','+(sy-h/2)+' L'+ox+','+sy+' Z',fill:H.colors.compression,'fill-opacity':0.35,stroke:H.colors.compression});
            H.svgEl(g,'path',{d:'M'+ox+','+(sy+h/2)+' L'+(ox+smax*scl)+','+(sy+h/2)+' L'+ox+','+sy+' Z',fill:H.colors.tension,'fill-opacity':0.35,stroke:H.colors.tension});
            H.arrow(g,ox,py,ox-sig*scl,py,H.colors.c4,2.5);
            txt(H,g,ox-smax*scl-4,sy-h/2-6,'\u2212'+f1(smax)+' MPa',{fill:H.colors.compression,size:11,anchor:'middle'});
            txt(H,g,ox+smax*scl,sy+h/2+16,'+'+f1(smax)+' MPa',{fill:H.colors.tension,size:11,anchor:'end'});
            txt(H,g,ox,40,'Bending stress \u03c3',{fill:H.colors.fg});
            ro.innerHTML = '<span class="v5">I</span> = bd\u00b3/12 = 100\u00d7'+d.value+'\u00b3/12 = '+H.fmt(I,4)+' mm\u2074<br><span class="v4">y</span> = '+f1(y)+' mm \u21d2 \u03c3 = <span class="v6">M</span><span class="v4">y</span>/<span class="v5">I</span> = '+M.value+'\u00d710\u2076 \u00d7 '+f1(y)+' / '+H.fmt(I,4)+' = <b>'+f1(Math.abs(sig))+' MPa '+(Math.abs(sig)<0.05?'(neutral axis: zero)':(y>0?'compression':'tension'))+'</b><br>Outer fibre stress (y = d/2) = '+f1(smax)+' MPa';
          }
          draw();
        } },
        formula:'<div class="eq"><span class="e">\u03c3 = <span class="frac"><span><span class="v6">M</span><span class="v4">y</span></span><span><span class="v5">I</span></span></span></span><span class="e">\u03c3<sub>max</sub> at <span class="v4">y</span><sub>max</sub> (outer fibre)</span><span class="e"><span class="v5">I</span><sub>rect</sub> = <span class="frac"><span>bd\u00b3</span><span>12</span></span></span></div><ul class="vars"><li><b class="v6">M</b> bending moment, N\u00b7mm (kNm \u00d7 10\u2076)</li><li><b class="v4">y</b> distance from neutral axis, mm</li><li><b class="v5">I</b> second moment of area about NA, mm\u2074</li><li><b>\u03c3</b> bending stress, MPa (N/mm\u00b2)</li></ul>',
        trap:'<b>Trap:</b> the neutral axis passes through the <i>centroid</i> of the section, not necessarily mid-depth (e.g. T-sections). Use y to the <i>furthest</i> fibre for maximum stress, and state which face is in tension.',
        check:{ q:'A timber beam has a rectangular section 100 mm wide by 200 mm deep (I = 6.67 \u00d7 10\u2077 mm\u2074). At midspan it carries a sagging bending moment of 20 kNm. Calculate the outer fibre bending stress, and the stress 50 mm above the neutral axis, stating tension or compression. <i>(3 marks)</i>', marks:3,
          steps:['M = 20 kNm = 20 \u00d7 10\u2076 N\u00b7mm; y<sub>max</sub> = 200/2 = 100 mm.','\u03c3<sub>max</sub> = My/I = 20\u00d710\u2076 \u00d7 100 / 6.67\u00d710\u2077 = <b>30.0 MPa</b> (compression on top face, tension on bottom face).','At y = 50 mm above NA: \u03c3 = 20\u00d710\u2076 \u00d7 50 / 6.67\u00d710\u2077 = <b>15.0 MPa (compression)</b>.'],
          criteria:[['Converts units correctly (N\u00b7mm, mm)',1],['Correct outer fibre stress with T/C faces',1],['Correct stress at 50 mm as compression',1]] } },

      { id:'e1a-t3-3', title:'Calculating & graphing bending stress',
        syllabus:'bending stress calculation (second moment of area given); calculate and graph the bending stress and shear force of simply supported beams involving vertical point loads only',
        intuition:'<p>Because \u03c3 = My/I with y and I fixed for a given section, the <b>outer fibre stress along the beam has exactly the shape of the BMD</b>. Find M<sub>max</sub> from the BMD, then one calculation gives the critical stress to compare with the material\u2019s allowable stress.</p>',
        visual:{ init:function(root,H){
          var s = H.svg(root,720,470), g = H.svgEl(s,'g'), c = H.controls(root), ro = H.readout(root);
          var P1 = H.slider(c,{label:'<span class="v2">P\u2081</span> at 2 m',min:0,max:40,step:1,value:10,unit:'kN',color:H.colors.c2,onInput:draw});
          var P2 = H.slider(c,{label:'<span class="v4">P\u2082</span>',min:0,max:40,step:1,value:20,unit:'kN',color:H.colors.c4,onInput:draw});
          var a2 = H.slider(c,{label:'P\u2082 position',min:2.5,max:5.5,step:0.1,value:4,unit:'m',onInput:draw});
          var Iv = H.slider(c,{label:'<span class="v5">I</span> (given)',min:20,max:200,step:5,value:80,unit:'\u00d710\u2076 mm\u2074',onInput:draw});
          function draw(){
            H.clear(g); var L=6, y=150, I=Iv.value*1e6, loads=[{a:2,P:P1.value,name:'P\u2081',col:H.colors.c2},{a:a2.value,P:P2.value,name:'P\u2082',col:H.colors.c4}], r=beamCalc(L,loads), bx0=110,bx1=650;
            drawBeam(H,g,L,loads,0,r,bx0,bx1,80,{dimSpan:false});
            H.dimension(g,bx0,195,bx1,195,'L = 6 m, section depth 300 mm (y = 150 mm)',0);
            diagram(H,g,L,r.V,bx0,bx1,280,1.3,H.colors.c1,'SFD','kN',{marks:[[0,r.RA,14,f1(r.RA)],[L,-r.RB,-14,'\u2212'+f1(r.RB)]]});
            var sg = function(x){ return r.M(x)*1e6*y/I; }, smax = r.Mmax*1e6*y/I, k = Math.min(1.2, 90/Math.max(smax,1));
            diagram(H,g,L,function(x){ return -sg(x); },bx0,bx1,350,k,H.colors.c6,'\u03c3 (outer)','MPa',{});
            var mx=bx0+(bx1-bx0)*r.xm/L; txt(H,g,mx,350+smax*k+18,'\u03c3\u2098\u2090\u2093 = '+f1(smax)+' MPa',{fill:H.colors.c6,bold:true});
            ro.innerHTML = 'R<sub>B</sub> = ('+P1.value+'\u00d72 + '+P2.value+'\u00d7'+a2.value.toFixed(1)+')/6 = '+f2(r.RB)+' kN; R<sub>A</sub> = '+f2(r.RA)+' kN<br>M at P\u2081 = '+f2(r.M(2))+' kNm; M at P\u2082 = '+f2(r.M(a2.value))+' kNm \u21d2 <span class="v6">M<sub>max</sub></span> = '+f2(r.Mmax)+' kNm<br>\u03c3<sub>max</sub> = '+f2(r.Mmax)+'\u00d710\u2076 \u00d7 150 / ('+Iv.value+'\u00d710\u2076) = <b>'+f1(smax)+' MPa</b>';
          }
          draw();
        } },
        formula:'<div class="eq"><span class="e">\u03c3<sub>max</sub> = <span class="frac"><span><span class="v6">M<sub>max</sub></span> <span class="v3">y</span><sub>max</sub></span><span><span class="v5">I</span></span></span></span><span class="e"><span class="v6">M</span> at load = \u03a3(F\u00d7d) one side</span></div><ul class="vars"><li><b class="v6">M<sub>max</sub></b> from BMD (at a load point where SF changes sign), kNm \u2192 \u00d710\u2076 N\u00b7mm</li><li><b class="v3">y<sub>max</sub></b> = depth/2 for symmetric sections, mm</li><li><b class="v5">I</b> second moment of area (given), mm\u2074</li><li><b class="v2">P\u2081</b>, <b class="v4">P\u2082</b> point loads, kN</li></ul>',
        trap:'<b>Trap:</b> the most common Band 6 slip is units: kNm must become N\u00b7mm (\u00d710\u2076) when I is in mm\u2074, giving MPa. Also check BM at <i>every</i> load \u2014 M<sub>max</sub> is not always under the biggest load.',
        check:{ q:'A 6 m simply supported steel beam carries point loads of 10 kN at 2 m and 20 kN at 4 m from A. The beam is 300 mm deep with I = 8.0 \u00d7 10\u2077 mm\u2074. Calculate the reactions, the maximum bending moment and the maximum bending stress. <i>(5 marks)</i>', marks:5,
          steps:['\u03a3M<sub>A</sub> = 0: 6R<sub>B</sub> = 10\u00d72 + 20\u00d74 = 100 \u21d2 <b>R<sub>B</sub> = 16.7 kN \u2191</b>; R<sub>A</sub> = 30 \u2212 16.7 = <b>13.3 kN \u2191</b>.','SF: +13.3 kN (0\u20132 m), +3.3 kN (2\u20134 m), \u221216.7 kN (4\u20136 m) \u21d2 changes sign at 4 m.','M<sub>2</sub> = 13.33\u00d72 = 26.7 kNm; M<sub>4</sub> = 16.67\u00d72 = <b>33.3 kNm</b> = M<sub>max</sub>.','\u03c3<sub>max</sub> = My/I = 33.33\u00d710\u2076 \u00d7 150 / 8.0\u00d710\u2077 = <b>62.5 MPa</b> (bottom fibre tension, top compression).'],
          criteria:[['Correct reactions',1],['Locates M<sub>max</sub> using SF sign change / BM at loads',1],['Correct M<sub>max</sub> in kNm',1],['Correct unit conversion and y = 150 mm',1],['Correct \u03c3<sub>max</sub> in MPa',1]],
          visual:{ init:function(root,H){ var s=H.svg(root,720,300), g=H.svgEl(s,'g'), loads=[{a:2,P:10},{a:4,P:20}], r=beamCalc(6,loads); drawBeam(H,g,6,loads,0,r,110,610,90,{dimLoad:true,dimY:160}); } } } },

      { id:'e1a-t3-4', title:'Uniformly distributed loads (qualitative)',
        syllabus:'uniformly distributed loads; describe the effect of uniformly distributed loads on a simple beam, without calculations',
        intuition:'<p>A UDL spreads load evenly (kN/m) \u2014 like self-weight, a crowd or a concrete slab. Instead of jumps, the shear force falls <b>steadily</b> (straight sloping line) and the bending moment becomes a smooth <b>parabola</b> peaking at midspan. Spreading the same total load lowers the peak moment compared to concentrating it.</p>',
        visual:{ init:function(root,H){
          var s = H.svg(root,720,450), g = H.svgEl(s,'g'), c = H.controls(root), ro = H.readout(root);
          var T = H.toggle(c,{label:'Load type',options:[{value:'pt',label:'Point load at midspan'},{value:'udl',label:'UDL (same total)'},{value:'both',label:'Overlay BMDs'}],value:'udl',onChange:draw});
          var W = H.slider(c,{label:'Total load W',min:10,max:60,step:1,value:40,unit:'kN',onInput:draw});
          function draw(){
            H.clear(g); var L=8, bx0=110,bx1=650, w=W.value/L, mode=T.value;
            var rP = beamCalc(L,[{a:4,P:W.value}]), rU = beamCalc(L,[],w);
            var r = mode==='pt'?rP:rU;
            drawBeam(H,g,L,mode==='pt'?[{a:4,P:W.value,name:'W'}]:[],mode==='pt'?0:w,r,bx0,bx1,90,{dimSpan:false});
            diagram(H,g,L,r.V,bx0,bx1,250,1.6,H.colors.c1,'SFD','kN',{});
            if (mode!=='pt') diagram(H,g,L,function(x){return -rU.M(x);},bx0,bx1,335,1.2,H.colors.c6,'BMD','kNm',{});
            if (mode!=='udl') diagram(H,g,L,function(x){return -rP.M(x);},bx0,bx1,335,1.2,mode==='both'?H.colors.c2:H.colors.c6,mode==='both'?'':'BMD','',{});
            ro.innerHTML = mode==='pt' ? 'Point load: SFD is <b>stepped</b> (constant blocks); BMD is <b>triangular</b> (straight lines) peaking under the load.' : (mode==='udl' ? 'UDL: SFD is a <b>straight sloping line</b> crossing zero at midspan; BMD is a <b>parabola</b> (curved) with its peak at midspan.' : 'Same total load: the <span style="color:'+H.colors.c6+'">UDL parabola</span> peaks at half the height of the <span style="color:'+H.colors.c2+'">point-load triangle</span> \u2014 spreading load reduces peak bending stress and deflection.');
          }
          draw();
        } },
        formula:'<table class="crit"><tr><th>Feature</th><th><span class="v2">Point load</span></th><th><span class="v6">UDL</span></th></tr><tr><td>Load notation</td><td>P (kN)</td><td>w (kN/m), total W = wL acting at centre for reactions</td></tr><tr><td><span class="v1">SFD</span></td><td>horizontal steps, vertical jumps at loads</td><td>straight sloping line (slope = \u2212w)</td></tr><tr><td><span class="v6">BMD</span></td><td>straight lines (triangle)</td><td>smooth parabola (curve)</td></tr><tr><td>Peak moment</td><td>under the load</td><td>midspan, lower for same total load</td></tr></table>',
        trap:'<b>Trap:</b> this dot point is <i>without calculations</i> \u2014 marks come from describing <b>shapes</b> (SFD sloping straight line, BMD parabolic) and <b>location</b> of the maximum, not from numbers. Don\u2019t draw a UDL BMD with straight lines.',
        check:{ q:'A footbridge beam is simply supported. Describe how the shear force and bending moment diagrams change when a crowd spread evenly along the span (a UDL) replaces a single heavy cart at midspan of the same total weight. <i>(3 marks)</i>', marks:3,
          steps:['SFD changes from horizontal steps with a sudden jump at midspan to a single straight sloping line, crossing zero at midspan.','BMD changes from a triangle (straight lines) to a smooth parabola, still maximum at midspan.','For the same total load the peak bending moment (and so bending stress and deflection) is lower (half) for the UDL.'],
          criteria:[['Describes SFD change (steps \u2192 sloping line)',1],['Describes BMD change (triangle \u2192 parabola, max at midspan)',1],['States the reduced peak moment/stress for the UDL',1]] } }
      ] },

    /* ---------------- TOPIC 4 ---------------- */
    { id:'e1a-t4', title:'Stress & Strain',
      iq:'Engineering mechanics: how are stress, strain and the stress/strain diagram used to understand material properties and design safe civil structures?',
      points:[
      { id:'e1a-t4-1', title:'Shear, compressive and tensile stress',
        syllabus:'stress and strain: shear, compressive and tensile stress; apply mathematical methods to solve problems related to stress and strain',
        intuition:'<p>Stress is load shared over area. <b>Tensile</b> stress pulls a member longer, <b>compressive</b> squashes it shorter (both act <i>perpendicular</i> to the area), while <b>shear</b> stress acts <i>parallel</i> to the area, sliding one layer over the next \u2014 like a bolt in a lap joint.</p>',
        visual:{ init:function(root,H){
          var s = H.svg(root,720,320), g = H.svgEl(s,'g'), c = H.controls(root), ro = H.readout(root);
          var T = H.toggle(c,{label:'Stress type',options:[{value:'t',label:'Tensile'},{value:'c',label:'Compressive'},{value:'s',label:'Shear (bolt)'}],value:'t',onChange:draw});
          var F = H.slider(c,{label:'Force <span class="v2">F</span>',min:5,max:100,step:1,value:40,unit:'kN',color:H.colors.c2,onInput:draw});
          var D = H.slider(c,{label:'Diameter d',min:10,max:40,step:1,value:20,unit:'mm',onInput:draw});
          var ph = 0; H.loop(root,function(t){ ph = (Math.sin(t*2)+1)/2; draw(); });
          function draw(){
            H.clear(g); var A = Math.PI*D.value*D.value/4, sig = F.value*1000/A, m=T.value, amp = 6+F.value*0.12*ph;
            var col = m==='t'?H.colors.tension:(m==='c'?H.colors.compression:H.colors.c5), rh = D.value*1.6;
            if (m!=='s'){
              var L0 = 300, Lc = L0 + (m==='t'?amp:-amp), x0 = 360-Lc/2, rhc = rh*(m==='t'?(1-amp/600):(1+amp/600));
              H.svgEl(g,'rect',{x:x0,y:150-rhc/2,width:Lc,height:rhc,fill:col,'fill-opacity':0.25,stroke:col,'stroke-width':2});
              H.svgEl(g,'rect',{x:360-L0/2,y:150-rh/2,width:L0,height:rh,fill:'none',stroke:H.colors.muted,'stroke-dasharray':'4 4'});
              if (m==='t'){ H.arrow(g,x0,150,x0-70,150,H.colors.c2,3,{label:'F',dx:-10,dy:-10}); H.arrow(g,x0+Lc,150,x0+Lc+70,150,H.colors.c2,3,{label:'F'}); }
              else { H.arrow(g,x0-70,150,x0-4,150,H.colors.c2,3,{label:'F',dx:-70,dy:-10}); H.arrow(g,x0+Lc+70,150,x0+Lc+4,150,H.colors.c2,3,{label:'F',dx:64,dy:-10}); }
              H.svgEl(g,'ellipse',{cx:360,cy:150,rx:8,ry:rhc/2,fill:H.colors.c1,'fill-opacity':0.4,stroke:H.colors.c1});
              txt(H,g,360,150-rh/2-24,'area A \u22a5 to force',{fill:H.colors.c1});
              txt(H,g,360,280,m==='t'?'Tensile: member lengthens, \u03c3 = F/A':'Compressive: member shortens, \u03c3 = F/A',{fill:col,size:13,bold:true});
            } else {
              var sl = amp*0.6;
              H.svgEl(g,'rect',{x:120,y:90,width:300,height:40,fill:'#2a3850',stroke:H.colors.fg2}); H.svgEl(g,'rect',{x:300+sl,y:130,width:300,height:40,fill:'#33435f',stroke:H.colors.fg2});
              H.svgEl(g,'rect',{x:360-D.value/2,y:70,width:D.value,height:60,fill:'#9aa3ad'}); H.svgEl(g,'rect',{x:360-D.value/2+sl,y:130,width:D.value,height:60,fill:'#9aa3ad'});
              H.svgEl(g,'line',{x1:330,y1:130,x2:400+sl,y2:130,stroke:H.colors.c5,'stroke-width':3});
              H.arrow(g,120,110,50,110,H.colors.c2,3,{label:'F',dx:-6,dy:-8}); H.arrow(g,600+sl,150,670+sl,150,H.colors.c2,3,{label:'F'});
              txt(H,g,470,122,'shear plane (area A parallel to F)',{fill:H.colors.c5,anchor:'start',size:11});
              txt(H,g,360,280,'Shear: layers slide, \u03c4 = F/A (single shear)',{fill:col,size:13,bold:true});
            }
            ro.innerHTML = '<span class="v1">A</span> = \u03c0d\u00b2/4 = \u03c0\u00d7'+D.value+'\u00b2/4 = '+f1(A)+' mm\u00b2<br>'+(m==='s'?'\u03c4':'\u03c3')+' = <span class="v2">F</span>/<span class="v1">A</span> = '+(F.value*1000)+' N / '+f1(A)+' mm\u00b2 = <b>'+f1(sig)+' MPa</b>'+(m==='s'?' (double shear would halve this: A doubles)':'');
          }
          draw();
        } },
        formula:'<div class="eq"><span class="e">\u03c3 = <span class="frac"><span><span class="v2">F</span></span><span><span class="v1">A</span></span></span></span><span class="e">\u03c4 = <span class="frac"><span><span class="v2">F</span></span><span><span class="v1">A</span><sub>shear</sub></span></span></span><span class="e">1 MPa = 1 N/mm\u00b2</span></div><ul class="vars"><li><b class="v2">F</b> force, N</li><li><b class="v1">A</b> area resisting the load, mm\u00b2 (\u22a5 for \u03c3, \u2225 for \u03c4)</li><li><b>\u03c3</b> tensile/compressive stress, MPa</li><li><b>\u03c4</b> shear stress, MPa</li></ul>',
        trap:'<b>Trap:</b> for shear, A is the area of the <i>shear plane</i> (bolt cross-section \u00d7 number of planes: single vs double shear). Always convert kN \u2192 N before dividing by mm\u00b2.',
        check:{ q:'(a) A 20 mm diameter bolt connects two plates in single shear and transmits 25 kN. Calculate the shear stress in the bolt. (b) A 150 mm \u00d7 150 mm timber post carries a 90 kN axial load. Calculate its compressive stress. <i>(4 marks)</i>', marks:4,
          steps:['(a) A = \u03c0(20)\u00b2/4 = 314.2 mm\u00b2.','\u03c4 = 25 000 / 314.2 = <b>79.6 MPa</b> (shear).','(b) A = 150 \u00d7 150 = 22 500 mm\u00b2.','\u03c3 = 90 000 / 22 500 = <b>4.0 MPa</b> (compressive).'],
          criteria:[['Correct bolt shear area',1],['Correct shear stress with unit',1],['Correct post area',1],['Correct compressive stress with unit',1]] } },

      { id:'e1a-t4-2', title:'Engineering stress vs true stress',
        syllabus:'engineering and true stress',
        intuition:'<p><b>Engineering stress</b> divides load by the <i>original</i> area A\u2080 \u2014 easy, and what designers use. <b>True stress</b> divides by the <i>actual</i> (shrinking) area, so it keeps rising during necking even while the engineering curve falls, because the material is still work hardening.</p>',
        visual:{ init:function(root,H){
          var cv = H.canvas(root,720,340), c = H.controls(root), ro = H.readout(root), m = MATS.steel;
          var e = H.slider(c,{label:'Engineering strain \u03b5',min:0,max:0.28,step:0.005,value:0.24,fmt:function(v){ return (v*100).toFixed(1)+' %'; },onInput:draw});
          H.legend(root,[['Engineering stress (F/A\u2080)',H.colors.c1],['True stress (F/A)',H.colors.c2]]);
          function trueS(x){ var se=m.f(x); if (x<=0.2) return se*(1+x); var su=420*1.2; return su + (x-0.2)/0.08*230; }
          function draw(){
            cv.clear(); var ax = H.axes(cv,{x0:0,x1:0.3,y0:0,y1:800,xlabel:'Engineering strain \u03b5 (%)',ylabel:'Stress (MPa)',xfmt:function(v){ return H.fmt(v*100); }});
            ax.plot(function(x){ return m.f(x); },H.colors.c1,2.6,0,0.28,800); ax.plot(trueS,H.colors.c2,2.6,0,0.28,800);
            var ctx=cv.ctx; ctx.save(); ctx.strokeStyle=H.colors.muted; ctx.setLineDash([4,4]); ctx.beginPath(); ctx.moveTo(ax.X(0.2),ax.Y(0)); ctx.lineTo(ax.X(0.2),ax.Y(780)); ctx.stroke(); ctx.fillStyle=H.colors.muted; ctx.font='11px system-ui'; ctx.fillText('necking begins (UTS)',ax.X(0.2)+4,ax.Y(760)); ctx.restore();
            var x=e.value, se=m.f(x), st=trueS(x); dot(H,ctx,ax,x,se,H.colors.c1,f1(se)+' MPa',8,16); dot(H,ctx,ax,x,st,H.colors.c2,f1(st)+' MPa');
            // specimen sketch
            var nx = x>0.2 ? (x-0.2)/0.08 : 0, w0=34, wn = w0*(1-0.5*nx)/Math.sqrt(1+Math.min(x,0.2));
            ctx.save(); ctx.fillStyle='rgba(90,176,255,0.25)'; ctx.strokeStyle=H.colors.c1; ctx.beginPath(); var cx0=560, cy=60, Lh=50+x*120;
            ctx.moveTo(cx0-Lh,cy-w0/2/Math.sqrt(1+Math.min(x,0.2))); ctx.quadraticCurveTo(cx0,cy-wn/2*1.0+ (nx?0:0),cx0+Lh,cy-w0/2/Math.sqrt(1+Math.min(x,0.2))); ctx.lineTo(cx0+Lh,cy+w0/2/Math.sqrt(1+Math.min(x,0.2))); ctx.quadraticCurveTo(cx0,cy+wn/2,cx0-Lh,cy+w0/2/Math.sqrt(1+Math.min(x,0.2))); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore();
            ro.innerHTML = '\u03b5 = '+(x*100).toFixed(1)+'%: engineering \u03c3 = F/A\u2080 = <span class="v1">'+f1(se)+' MPa</span>; true \u03c3 = F/A = <span class="v2">'+f1(st)+' MPa</span>'+(x<=0.2?' (before necking: \u03c3<sub>true</sub> = \u03c3(1+\u03b5))':' \u2014 <b>necking</b>: area shrinks locally so true stress rises while engineering stress falls');
          }
          draw();
        } },
        formula:'<div class="eq"><span class="e"><span class="v1">\u03c3<sub>eng</sub></span> = <span class="frac"><span>F</span><span>A<sub>0</sub></span></span></span><span class="e"><span class="v2">\u03c3<sub>true</sub></span> = <span class="frac"><span>F</span><span>A<sub>instantaneous</sub></span></span></span><span class="e"><span class="v2">\u03c3<sub>true</sub></span> \u2248 <span class="v1">\u03c3<sub>eng</sub></span>(1 + \u03b5) (up to UTS)</span></div><ul class="vars"><li><b class="v1">\u03c3<sub>eng</sub></b> engineering (nominal) stress, MPa</li><li><b class="v2">\u03c3<sub>true</sub></b> true stress, MPa</li><li><b>A<sub>0</sub></b> original cross-sectional area, mm\u00b2</li><li><b>\u03b5</b> engineering strain</li></ul>',
        trap:'<b>Trap:</b> the falling part of the engineering curve after UTS does <i>not</i> mean the material is getting weaker \u2014 it is the area reducing (necking). True stress keeps increasing to fracture.',
        check:{ q:'A steel tensile specimen with original diameter 10.0 mm carries 30.0 kN. At this instant its diameter has reduced to 9.2 mm. Calculate the engineering stress and the true stress, and explain why they differ. <i>(3 marks)</i>', marks:3,
          steps:['A\u2080 = \u03c0(10.0)\u00b2/4 = 78.54 mm\u00b2 \u21d2 \u03c3<sub>eng</sub> = 30 000/78.54 = <b>382 MPa</b>.','A = \u03c0(9.2)\u00b2/4 = 66.48 mm\u00b2 \u21d2 \u03c3<sub>true</sub> = 30 000/66.48 = <b>451 MPa</b>.','True stress is higher because it uses the actual reduced area as the specimen thins (necking); engineering stress uses the original area.'],
          criteria:[['Correct engineering stress',1],['Correct true stress',1],['Explains difference in terms of area reduction',1]] } },

      { id:'e1a-t4-3', title:'Stress/strain diagram explorer',
        syllabus:'stress/strain diagram; evaluate the importance of the stress/strain diagram in understanding the properties of materials',
        intuition:'<p>One tensile test plots the whole life of a material: a straight <b>elastic</b> line (slope = E, springs back), <b>yield</b> where permanent deformation starts, work hardening up to the <b>UTS</b>, then necking to <b>fracture</b>. The shape instantly tells you stiff vs flexible, strong vs weak, ductile vs brittle, tough vs not.</p>',
        visual:{ init:function(root,H){
          var cv = H.canvas(root,720,360), c = H.controls(root), ro = H.readout(root), key='steel';
          H.toggle(c,{label:'Material',options:[{value:'steel',label:'Steel'},{value:'al',label:'Aluminium'},{value:'poly',label:'Polymer'},{value:'cer',label:'Ceramic'}],value:'steel',onChange:function(v){ key=v; draw(); }});
          var pos = H.slider(c,{label:'Test progress (% of strain to fracture)',min:0,max:100,step:1,value:60,unit:'%',onInput:draw});
          var TG = H.toggle(c,{label:'Shade toughness',options:[{value:1,label:'on'},{value:0,label:'off'}],value:0,onChange:draw});
          H.legend(root,[['E slope (elastic)',H.colors.c3],['Elastic limit',H.colors.c1],['Yield / 0.2% proof',H.colors.c5],['UTS',H.colors.c2],['Fracture',H.colors.bad],['Toughness area',H.colors.c6]]);
          function draw(){
            var m = MATS[key], ax = ssPlot(H,cv,m,{tough:TG.value===1}), ctx=cv.ctx;
            // E slope line
            var ex = Math.min(m.xmax, m.ymax*0.95/m.E); ctx.save(); ctx.strokeStyle=H.colors.c3; ctx.lineWidth=2; ctx.setLineDash([6,4]); ctx.beginPath(); ctx.moveTo(ax.X(0),ax.Y(0)); ctx.lineTo(ax.X(ex),ax.Y(m.E*ex)); ctx.stroke(); ctx.restore();
            dot(H,ctx,ax,m.el[0],m.el[1],H.colors.c1,'Elastic limit',8,key==='cer'?30:18);
            var ys = m.proof ? proofStress(m) : m.ys;
            if (m.proof){ ctx.save(); ctx.strokeStyle=H.colors.c5; ctx.setLineDash([3,3]); ctx.beginPath(); ctx.moveTo(ax.X(0.002),ax.Y(0)); ctx.lineTo(ax.X(ys[0]+0.001),ax.Y(m.E*(ys[0]+0.001-0.002))); ctx.stroke(); ctx.restore(); }
            if (ys && key!=='poly') dot(H,ctx,ax,ys[0],ys[1],H.colors.c5,m.proof?'0.2% proof':'Yield',8,-12);
            if (key==='poly') dot(H,ctx,ax,m.uts[0],m.uts[1],H.colors.c5,'Yield = UTS (peak)',8,-10);
            else if (key!=='cer') dot(H,ctx,ax,m.uts[0],m.uts[1],H.colors.c2,'UTS',-10,-12);
            dot(H,ctx,ax,m.frac,m.f(m.frac),H.colors.bad,key==='cer'?'Fracture (= UTS, no yield)':'Fracture',key==='cer'?-170:8,key==='cer'?-12:-12);
            var e = m.frac*pos.value/100, sg = m.f(e)||0;
            ctx.save(); ctx.fillStyle=H.colors.fg; ctx.beginPath(); ctx.arc(ax.X(e),ax.Y(sg),6,0,7); ctx.fill(); ctx.restore();
            var region = e <= m.el[0] ? 'elastic (Hooke\u2019s law, recovers fully)' : (e <= m.uts[0] ? 'plastic \u2014 uniform deformation / work hardening' : 'necking \u2014 localised thinning to fracture');
            var tough = toughness(m)/1; var ps = m.proof?proofStress(m)[1]:(m.ys?m.ys[1]:null);
            ro.innerHTML = '<b>'+m.name+'</b>: E = <span class="v3">'+H.fmt(m.E/1000,3)+' GPa</span>; '+(ps?(m.proof?'0.2% proof stress':'yield stress')+' \u2248 '+f1(ps)+' MPa; ':'no yield; ')+'UTS = '+m.uts[1]+' MPa; elongation at fracture = '+H.fmt(m.frac*100,3)+'%; toughness \u2248 <span class="v6">'+H.fmt(tough,3)+' MJ/m\u00b3</span><br>Current point: \u03b5 = '+H.fmt(e*100,3)+'%, \u03c3 = '+f1(sg)+' MPa \u2192 '+region;
          }
          draw();
        } },
        formula:'<div class="eq"><span class="e"><span class="v3">E</span> = <span class="frac"><span>\u03c3</span><span>\u03b5</span></span> (slope of elastic line)</span><span class="e"><span class="v6">toughness</span> = area under \u03c3\u2013\u03b5 curve</span><span class="e">ductility = % elongation at fracture</span></div><ul class="vars"><li><b class="v1">Elastic limit</b> max stress with full recovery</li><li><b class="v5">Yield / proof</b> onset of plastic deformation, MPa</li><li><b class="v2">UTS</b> max engineering stress, MPa</li><li><b class="v3">E</b> Young\u2019s modulus (stiffness), GPa</li><li><b class="v6">Toughness</b> energy absorbed per volume, MJ/m\u00b3</li></ul>',
        trap:'<b>Trap:</b> <i>stiffness</i> (E, slope), <i>strength</i> (yield/UTS, height), <i>ductility</i> (strain to fracture, width) and <i>toughness</i> (area) are four different properties. A ceramic is stiff and strong in compression but has almost zero toughness.',
        check:{ q:'A tensile test on a steel sample shows a linear region ending at 250 MPa and a strain of 0.00125, a maximum stress of 420 MPa and fracture at 28% elongation. Calculate Young\u2019s modulus and evaluate the importance of the stress/strain diagram when selecting this steel for a bridge member. <i>(4 marks)</i>', marks:4,
          steps:['E = \u03c3/\u03b5 = 250 / 0.00125 = 200 000 MPa = <b>200 GPa</b>.','Yield stress (250 MPa) gives the limit for design so the member stays elastic (with a factor of safety); E allows deflection to be predicted.','UTS (420 MPa) and large elongation (28%) show high ductility \u2014 the member will yield and deform visibly before fracture, giving warning.','Large area under the curve = high toughness, resisting impact/shock loads. Therefore the diagram allows engineers to justify the steel\u2019s suitability.'],
          criteria:[['Correct E with units',1],['Uses yield/E for design limits',1],['Interprets ductility/UTS/toughness from the diagram',1],['Makes a judgement on importance/suitability',1]] } },

      { id:'e1a-t4-4', title:'Young\u2019s modulus & Hooke\u2019s law',
        syllabus:'Young\u2019s modulus, Hooke\u2019s law, engineering applications; apply mathematical methods to solve problems related to materials used in civil structures',
        intuition:'<p>Below the elastic limit, stress is proportional to strain (<b>Hooke\u2019s law</b>) \u2014 double the load, double the stretch, and it springs back. The constant of proportionality, <b>Young\u2019s modulus E</b>, is stiffness: steel (200 GPa) stretches about a third as much as aluminium (70 GPa) under the same stress.</p>',
        visual:{ init:function(root,H){
          var cv = H.canvas(root,720,320), c = H.controls(root), ro = H.readout(root), EM={steel:200,al:70,cu:120,timber:12};
          var MT = H.toggle(c,{label:'Material',options:[{value:'steel',label:'Steel 200 GPa'},{value:'al',label:'Aluminium 70 GPa'},{value:'cu',label:'Copper 120 GPa'},{value:'timber',label:'Timber 12 GPa'}],value:'steel',onChange:draw});
          var F = H.slider(c,{label:'Load <span class="v2">F</span>',min:0,max:60,step:1,value:40,unit:'kN',color:H.colors.c2,onInput:draw});
          var d = H.slider(c,{label:'Rod diameter',min:10,max:30,step:1,value:16,unit:'mm',onInput:draw});
          var L = H.slider(c,{label:'Length <span class="v4">L</span>',min:1,max:5,step:0.5,value:3,unit:'m',onInput:draw});
          function draw(){
            cv.clear(); var ctx=cv.ctx, E=EM[MT.value]*1000, A=Math.PI*d.value*d.value/4, sig=F.value*1000/A, eps=sig/E, dL=eps*L.value*1000;
            // rod hanging
            var rl = 60+L.value*36, ext = Math.min(120, dL*6);
            ctx.fillStyle='#2a3850'; ctx.fillRect(40,20,120,10);
            ctx.fillStyle='rgba(90,176,255,0.3)'; ctx.strokeStyle=H.colors.c1; ctx.fillRect(92,30,d.value*0.6+4,rl+ext); ctx.strokeRect(92,30,d.value*0.6+4,rl+ext);
            ctx.setLineDash([3,3]); ctx.strokeStyle=H.colors.muted; ctx.beginPath(); ctx.moveTo(70,30+rl); ctx.lineTo(150,30+rl); ctx.stroke(); ctx.setLineDash([]);
            H.ctxArrow(ctx,100,30+rl+ext,100,30+rl+ext+30+F.value*0.6,H.colors.c2,3);
            ctx.fillStyle=H.colors.c4; ctx.font='bold 12px system-ui'; ctx.fillText('\u0394L = '+f2(dL)+' mm (\u00d76 scale)',112,30+rl+ext/2+4);
            ctx.fillStyle=H.colors.c2; ctx.fillText('F = '+F.value+' kN',112,30+rl+ext+30);
            // graph
            var g = {canvas:cv.canvas, ctx:ctx, w:cv.w, h:cv.h};
            ctx.save(); ctx.translate(240,0);
            var sub = {ctx:ctx, w:480, h:320};
            var ax = H.axes(sub,{x0:0,x1:0.006,y0:0,y1:400,xlabel:'Strain \u03b5 (\u00d710\u207b\u00b3)',ylabel:'Stress \u03c3 (MPa)',xfmt:function(v){ return H.fmt(v*1000); }});
            ['steel','al','cu','timber'].forEach(function(k){ var Ek=EM[k]*1000; ax.plot(function(x){ return Ek*x; }, k===MT.value?H.colors.c3:'#3a4a63', k===MT.value?3:1.5, 0, Math.min(0.006,400/Ek)); });
            dot(H,ctx,ax,Math.min(eps,0.006),Math.min(sig,400),H.colors.c4,'\u03c3 = '+f1(sig)+' MPa');
            ctx.restore();
            ro.innerHTML = '<span class="v1">A</span> = '+f1(A)+' mm\u00b2; \u03c3 = F/A = '+f1(sig)+' MPa; \u03b5 = \u03c3/<span class="v3">E</span> = '+H.fmt(eps,3)+'<br>\u0394L = \u03b5L = '+H.fmt(eps,3)+' \u00d7 '+(L.value*1000)+' mm = <b>'+f2(dL)+' mm</b>'+(sig>250&&MT.value==='steel'?' \u26a0 above mild steel yield (250 MPa): Hooke\u2019s law no longer valid':'');
          }
          draw();
        } },
        formula:'<div class="eq"><span class="e">\u03c3 = <span class="v3">E</span>\u03b5 (Hooke\u2019s law)</span><span class="e"><span class="v3">E</span> = <span class="frac"><span>\u03c3</span><span>\u03b5</span></span> = <span class="frac"><span><span class="v2">F</span><span class="v4">L</span></span><span><span class="v1">A</span><span class="v5">\u0394L</span></span></span></span><span class="e">\u03b5 = <span class="frac"><span><span class="v5">\u0394L</span></span><span><span class="v4">L</span></span></span></span></div><ul class="vars"><li><b class="v3">E</b> Young\u2019s modulus, MPa or GPa</li><li><b class="v2">F</b> load, N</li><li><b class="v1">A</b> cross-sectional area, mm\u00b2</li><li><b class="v4">L</b> original length, mm</li><li><b class="v5">\u0394L</b> extension, mm; \u03b5 has no units</li></ul>',
        trap:'<b>Trap:</b> strain has <b>no units</b> (mm/mm) \u2014 writing \u201cMPa\u201d or \u201cmm\u201d on strain is a lost mark; don\u2019t confuse stress with strain. Hooke\u2019s law only applies below the elastic (proportional) limit.',
        check:{ q:'A 3.0 m steel tie rod of 16 mm diameter in a roof truss carries a tensile load of 40 kN. Given E = 200 GPa, calculate the stress, strain and extension of the rod. <i>(4 marks)</i>', marks:4,
          steps:['A = \u03c0(16)\u00b2/4 = 201.1 mm\u00b2.','\u03c3 = 40 000 / 201.1 = <b>198.9 MPa</b> (below yield, so Hooke\u2019s law applies).','\u03b5 = \u03c3/E = 198.9 / 200 000 = <b>9.95 \u00d7 10\u207b\u2074</b> (no units).','\u0394L = \u03b5L = 9.95\u00d710\u207b\u2074 \u00d7 3000 = <b>2.98 mm</b>.'],
          criteria:[['Correct area',1],['Correct stress in MPa',1],['Correct strain (no units)',1],['Correct extension in mm',1]] } },

      { id:'e1a-t4-5', title:'Yield stress, proof stress & toughness',
        syllabus:'yield stress, proof stress, toughness, engineering applications',
        intuition:'<p>Mild steel shows a clear <b>yield point</b>. Many alloys (aluminium, high-strength steel) bend over gradually, so engineers define a <b>0.2% proof stress</b>: draw a line parallel to the elastic slope from 0.2% strain and read where it cuts the curve. <b>Toughness</b> is the energy absorbed to fracture \u2014 the area under the curve.</p>',
        visual:{ init:function(root,H){
          var cv = H.canvas(root,720,340), c = H.controls(root), ro = H.readout(root);
          var off = H.slider(c,{label:'Offset strain',min:0.1,max:0.5,step:0.05,value:0.2,unit:'%',onInput:draw});
          var V = H.toggle(c,{label:'View',options:[{value:'proof',label:'Proof stress (Al alloy)'},{value:'tough',label:'Toughness: steel vs ceramic vs polymer'}],value:'proof',onChange:draw});
          function draw(){
            var ctx = cv.ctx;
            if (V.value==='proof'){
              var m = MATS.al; cv.clear();
              var ax = H.axes(cv,{x0:0,x1:0.02,y0:0,y1:320,xlabel:'Strain \u03b5 (%)',ylabel:'Stress \u03c3 (MPa)',xfmt:function(v){ return H.fmt(v*100); }});
              ax.plot(function(x){ return m.f(x); },H.colors.fg,2.6,0,0.02,600);
              var o = off.value/100, ps = proofStress(m,o);
              ax.plot(function(x){ return m.E*(x-o); },H.colors.c5,2,o,Math.min(0.02,o+330/m.E),100);
              ax.plot(function(x){ return m.E*x; },H.colors.c3,1.5,0,300/m.E,50);
              dot(H,ctx,ax,ps[0],ps[1],H.colors.c5,off.value.toFixed(2)+'% proof stress = '+f1(ps[1])+' MPa',10,18);
              ctx.save(); ctx.fillStyle=H.colors.c5; ctx.font='12px system-ui'; ctx.fillText(off.value.toFixed(2)+'% offset',ax.X(o)+4,ax.Y(0)-6); ctx.restore();
              ro.innerHTML = 'Line drawn from \u03b5 = '+off.value.toFixed(2)+'% with slope <span class="v3">E = 70 GPa</span> meets curve at <b class="v5">'+f1(ps[1])+' MPa</b>. The standard is the <b>0.2% proof stress</b> (\u2248 '+f1(proofStress(m)[1])+' MPa) used in place of yield stress for design.';
            } else {
              cv.clear(); var ax2 = H.axes(cv,{x0:0,x1:0.30,y0:0,y1:450,xlabel:'Strain \u03b5 (%)',ylabel:'Stress \u03c3 (MPa)',xfmt:function(v){ return H.fmt(v*100); }});
              var ms=[['steel',H.colors.c1,'rgba(90,176,255,0.2)'],['poly',H.colors.c3,'rgba(99,230,190,0.25)'],['cer',H.colors.c4,'rgba(247,131,172,0.6)']];
              ms.forEach(function(q){ var m=MATS[q[0]], end=Math.min(m.frac,0.3); ctx.save(); ctx.beginPath(); ctx.moveTo(ax2.X(0),ax2.Y(0)); for (var i=0;i<=300;i++){ var e=end*i/300; ctx.lineTo(ax2.X(e),ax2.Y(m.f(e))); } ctx.lineTo(ax2.X(end),ax2.Y(0)); ctx.closePath(); ctx.fillStyle=q[2]; ctx.fill(); ctx.restore(); ax2.plot(function(x){ return m.f(x); },q[1],2.4,0,end,800); });
              ctx.save(); ctx.font='bold 12px system-ui'; ctx.fillStyle=H.colors.c1; ctx.fillText('Mild steel: \u2248 '+H.fmt(toughness(MATS.steel),3)+' MJ/m\u00b3 (tough)',ax2.X(0.1),ax2.Y(440)); ctx.fillStyle=H.colors.c3; ctx.fillText('Polymer (first 30%): low strength, large strain',ax2.X(0.06),ax2.Y(90)); ctx.fillStyle=H.colors.c4; ctx.fillText('Ceramic: \u2248 '+H.fmt(toughness(MATS.cer),2)+' MJ/m\u00b3 \u2192 brittle (tiny area)',ax2.X(0.01),ax2.Y(300)); ctx.restore();
              ro.innerHTML = 'Toughness = area under the \u03c3\u2013\u03b5 curve (MPa \u00d7 strain = MJ/m\u00b3). Steel absorbs ~'+H.fmt(toughness(MATS.steel)/toughness(MATS.cer),2)+'\u00d7 more energy than the ceramic before fracture \u2014 why steel guard rails and reinforcement are used where impact or earthquake loads occur.';
            }
          }
          draw();
        } },
        formula:'<div class="eq"><span class="e"><span class="v5">\u03c3<sub>0.2</sub></span>: line slope <span class="v3">E</span> from \u03b5 = 0.002 \u2229 curve</span><span class="e"><span class="v6">Toughness</span> = \u222b\u03c3 d\u03b5 (area) [MJ/m\u00b3]</span></div><ul class="vars"><li><b class="v5">Yield stress</b> stress at which plastic deformation begins, MPa</li><li><b class="v5">Proof stress</b> stress giving 0.2% permanent set, MPa</li><li><b class="v3">E</b> elastic slope, GPa</li><li><b class="v6">Toughness</b> energy absorbed per unit volume before fracture</li></ul>',
        trap:'<b>Trap:</b> toughness \u2260 hardness \u2260 strength. Hardness is resistance to indentation/scratching; a hard ceramic can have very low toughness. Proof stress is a <i>defined</i> value (0.2% offset), not a point visible on the curve.',
        check:{ q:'Explain how the 0.2% proof stress is determined from a stress/strain curve, and why it is used for aluminium alloys instead of a yield stress. Compare the toughness of mild steel and a structural ceramic with reference to the stress/strain curve. <i>(4 marks)</i>', marks:4,
          steps:['Mark 0.2% (0.002) strain on the strain axis; draw a line parallel to the elastic (linear) portion of the curve.','The stress where this line intersects the curve is the 0.2% proof stress.','Aluminium alloys show no distinct yield point (gradual transition), so a defined offset gives a repeatable design value.','Toughness = area under the curve: mild steel yields and strains plastically (large area, tough); ceramic fractures in the elastic region with almost no plastic strain (tiny area, brittle).'],
          criteria:[['Describes the offset construction parallel to elastic line',1],['Identifies intersection as proof stress',1],['Explains absence of distinct yield point',1],['Compares toughness using area under curve',1]] } },

      { id:'e1a-t4-6', title:'Factor of safety',
        syllabus:'factor of safety; apply mathematical methods to solve problems related to materials used in civil structures',
        intuition:'<p>Real loads, materials and workmanship vary, so we never design right up to failure. The <b>factor of safety</b> sets a working (allowable) stress well below the yield stress (or UTS for brittle materials). Higher uncertainty or consequences of failure \u2192 higher FoS.</p>',
        visual:{ init:function(root,H){
          var s = H.svg(root,720,280), g = H.svgEl(s,'g'), c = H.controls(root), ro = H.readout(root);
          var Fy = H.slider(c,{label:'<span class="v5">Yield stress</span>',min:150,max:500,step:10,value:250,unit:'MPa',onInput:draw});
          var P = H.slider(c,{label:'Working load <span class="v2">F</span>',min:10,max:200,step:5,value:60,unit:'kN',color:H.colors.c2,onInput:draw});
          var d = H.slider(c,{label:'Cable/rod diameter',min:10,max:50,step:1,value:28,unit:'mm',onInput:draw});
          function draw(){
            H.clear(g); var A=Math.PI*d.value*d.value/4, sw=P.value*1000/A, fos=Fy.value/sw;
            var X0=80, sc=600/550; for (var t=0;t<=550;t+=50){ H.svgEl(g,'line',{x1:X0+t*sc,y1:80,x2:X0+t*sc,y2:150,stroke:H.colors.grid}); txt(H,g,X0+t*sc,170,String(t),{size:10,fill:H.colors.muted}); }
            txt(H,g,380,190,'Stress (MPa)',{fill:H.colors.muted,size:11});
            var col = fos>=2.5?H.colors.good:(fos>=1.5?H.colors.warn:H.colors.bad);
            H.svgEl(g,'rect',{x:X0,y:95,width:Math.min(550,sw)*sc,height:40,fill:col,opacity:0.6,rx:3});
            H.svgEl(g,'line',{x1:X0+Fy.value*sc,y1:70,x2:X0+Fy.value*sc,y2:160,stroke:H.colors.c5,'stroke-width':3});
            txt(H,g,X0+Fy.value*sc,62,'\u03c3\u1d67 = '+Fy.value+' MPa',{fill:H.colors.c5,bold:true});
            txt(H,g,X0+Math.min(550,sw)*sc/2,120,'\u03c3w = '+f1(sw)+' MPa',{fill:H.colors.fg,bold:true});
            txt(H,g,360,240,'FoS = '+f2(fos),{fill:col,size:22,bold:true});
            txt(H,g,360,266,fos>=2.5?'Acceptable for typical structural steelwork':(fos>=1?'Low margin \u2014 increase section size':'FAILS \u2014 working stress exceeds yield'),{fill:col,size:12});
            var Areq = P.value*1000/(Fy.value/2.5), dreq = Math.sqrt(4*Areq/Math.PI);
            ro.innerHTML = '\u03c3<sub>w</sub> = F/A = '+(P.value*1000)+'/'+f1(A)+' = '+f1(sw)+' MPa; FoS = <span class="v5">\u03c3<sub>y</sub></span>/\u03c3<sub>w</sub> = '+f2(fos)+'<br>For FoS = 2.5: allowable stress = '+f1(Fy.value/2.5)+' MPa \u21d2 A<sub>req</sub> = '+f1(Areq)+' mm\u00b2 \u21d2 d<sub>min</sub> = <b>'+f1(dreq)+' mm</b>';
          }
          draw();
        } },
        formula:'<div class="eq"><span class="e">FoS = <span class="frac"><span><span class="v5">yield stress</span> (or UTS)</span><span><span class="v2">working stress</span></span></span></span><span class="e"><span class="v2">\u03c3<sub>allowable</sub></span> = <span class="frac"><span><span class="v5">\u03c3<sub>y</sub></span></span><span>FoS</span></span></span></div><ul class="vars"><li><b class="v5">\u03c3<sub>y</sub></b> yield stress for ductile materials; UTS for brittle materials, MPa</li><li><b class="v2">\u03c3<sub>w</sub></b> working (allowable) stress = F/A, MPa</li><li><b>FoS</b> dimensionless, &gt; 1</li></ul>',
        trap:'<b>Trap:</b> FoS is <i>failure \u00f7 working</i>, never the other way (a FoS below 1 means failure). State which failure stress you used: yield for ductile metals, UTS for brittle materials like cast iron or concrete in tension.',
        check:{ q:'A steel suspension hanger with yield stress 250 MPa must carry 60 kN with a factor of safety of 2.5. Calculate the working stress and the minimum diameter of the hanger. <i>(4 marks)</i>', marks:4,
          steps:['\u03c3<sub>w</sub> = \u03c3<sub>y</sub>/FoS = 250/2.5 = <b>100 MPa</b>.','A = F/\u03c3<sub>w</sub> = 60 000 / 100 = <b>600 mm\u00b2</b>.','d = \u221a(4A/\u03c0) = \u221a(4\u00d7600/\u03c0) = <b>27.6 mm</b>.','Select the next standard size up (e.g. 28 mm or 30 mm) so the stress stays below allowable.'],
          criteria:[['Correct working stress',1],['Correct required area',1],['Correct minimum diameter',1],['Rounds up / justifies a practical size',1]] } }
      ] }
    ]
  });
})();
;
(function(){
  /* ---------- shared helpers for e1b ---------- */
  var BG = '#0f141d';
  function C(){ return HSC.H.colors; }
  function T(g,x,y,s,o){ o=o||{}; return HSC.H.svgEl(g,'text',{x:x,y:y,fill:o.c||C().fg2,'font-size':o.s||12,'text-anchor':o.a||'start','font-weight':o.w||null,'font-style':o.i?'italic':null},s); }
  function R(g,x,y,w,h,o){ o=o||{}; return HSC.H.svgEl(g,'rect',{x:x,y:y,width:Math.max(0,w),height:Math.max(0,h),fill:o.f||'none',stroke:o.s||null,'stroke-width':o.w||1,rx:o.r||0,opacity:o.o==null?null:o.o,'stroke-dasharray':o.d||null}); }
  function L(g,x1,y1,x2,y2,c,w,d){ return HSC.H.svgEl(g,'line',{x1:x1,y1:y1,x2:x2,y2:y2,stroke:c||C().fg2,'stroke-width':w||1.5,'stroke-dasharray':d||null,'stroke-linecap':'round'}); }
  function P(g,d,f,s,w,o){ o=o||{}; return HSC.H.svgEl(g,'path',{d:d,fill:f||'none',stroke:s||null,'stroke-width':w||1.5,'stroke-dasharray':o.d||null,opacity:o.o==null?null:o.o,'stroke-linejoin':'round'}); }
  function Ci(g,x,y,r,f,s,w,o){ o=o||{}; return HSC.H.svgEl(g,'circle',{cx:x,cy:y,r:r,fill:f||'none',stroke:s||null,'stroke-width':w||1.5,'stroke-dasharray':o.d||null,opacity:o.o==null?null:o.o}); }
  function stage(root,H,w,h){ var s = H.svg(root,w,h); R(s,0,0,w,h,{f:BG}); var g = H.svgEl(s,'g'); return {s:s,g:g}; }
  function hatch(g,x,y,w,h,col,step){ step=step||8; for (var i=-h;i<w;i+=step){ var x1=x+Math.max(i,0), y1=y+Math.max(0,-i), x2=x+Math.min(i+h,w), y2=y+Math.min(h,w-i); L(g,x1,y1+0,x2,y2,col,0.8); } }
  function bar(g,x,y,w,h,frac,col,label){ R(g,x,y,w,h,{s:C().line2,f:'#121a27'}); R(g,x,y,w*HSC.H.clamp(frac,0,1),h,{f:col}); if(label) T(g,x,y-5,label,{s:11,c:C().muted}); }
  var D2R = Math.PI/180;

  HSC.registerModule({
    subject:'engineering', id:'e1', title:'Civil Structures', order:1, part:2,
    topics:[
    /* =================== TOPIC 1: testing & cracking =================== */
    { id:'e1b-t1', title:'Testing & Crack Theory',
      iq:'Focus: How are civil-structure materials tested, and how do cracks form, grow and get repaired?',
      points:[
      { id:'e1b-t1-1', title:'Basic & specialised testing (incl. X-ray)',
        syllabus:'testing of materials; specialised testing of engineering materials and systems; X-ray — describe basic and specialised testing conducted on materials used in civil structures',
        intuition:'<p>Basic (destructive) tests — tensile, compression, hardness, impact — break a sample to measure properties. Specialised <b>non-destructive tests (NDT)</b> look <i>inside</i> a real member without damaging it: X-rays pass more easily through voids (darker film), and ultrasound echoes back off any internal interface.</p>',
        visual:{ init:function(root,H){
          var st = stage(root,H,720,340), g = st.g; var c = H.controls(root);
          var mode = H.toggle(c,{label:'NDT method',options:[{value:'x',label:'X-ray'},{value:'u',label:'Ultrasonic'},{value:'d',label:'Dye penetrant'},{value:'m',label:'Magnetic particle'}],value:'x',onChange:draw});
          var dep = H.slider(c,{label:'Defect depth <span class="v2">d</span>',min:3,max:27,step:0.5,value:15,unit:'mm',color:H.colors.c2,onInput:draw});
          var sz = H.slider(c,{label:'Defect size',min:1,max:8,step:0.5,value:4,unit:'mm',onInput:draw});
          var ro = H.readout(root);
          function draw(){
            H.clear(g); var m = mode.value, d = dep.value, s = sz.value;
            var px = 120, py = 110, pw = 340, ph = 150, k = ph/30; // 30 mm plate
            var surf = (m==='d'||m==='m');
            var dy = surf ? 0 : d; // surface-breaking for d/m
            R(g,px,py,pw,ph,{f:'#2a3446',s:H.colors.line2});
            T(g,px+4,py+ph+16,'30 mm steel plate (weld zone)',{s:11,c:H.colors.muted});
            var cx = px+pw/2, cy = py+dy*k;
            if (surf){ P(g,'M'+(cx-2)+','+py+' L'+cx+','+(py+s*k*1.6)+' L'+(cx+2)+','+py,'#0f141d',H.colors.c4,1.5); }
            else HSC.H.svgEl(g,'ellipse',{cx:cx,cy:cy,rx:s*k*0.9,ry:s*k*0.45,fill:'#0f141d',stroke:H.colors.c4,'stroke-width':1.5});
            var txt = '';
            if (m==='x'){
              Ci(g,cx,40,10,H.colors.c5,null); T(g,cx+16,44,'X-ray source',{c:H.colors.c5});
              for (var i=-6;i<=6;i++){ var xe = cx+i*26; L(g,cx,48,xe,py+ph+30,H.colors.c5,0.8,'3 3'); }
              var fy = py+ph+30; R(g,px-20,fy,pw+40,14,{f:'#d9dde6'});
              T(g,px+pw+28,fy+11,'film',{c:H.colors.fg2});
              var spread = (fy-48)/(cy-48); var wspot = s*k*0.9*2*spread;
              R(g,cx-wspot/2,fy,wspot,14,{f:'#1b2230'});
              // intensity profile
              var ox = 520, oy = 120; T(g,ox,oy-16,'Film exposure profile',{c:H.colors.fg});
              var mu = 0.1, I0 = Math.exp(-mu*30), Iv = Math.exp(-mu*(30-s*0.45*2/1.0));
              var pts = []; for (var xx=0; xx<=180; xx+=3){ var inside = Math.abs(xx-90) < wspot/2*0.9; var I = inside?Iv:I0; pts.push((ox+xx)+','+(oy+110-I/Iv*90)); }
              P(g,'M'+pts.join(' L'),null,H.colors.c5,2); L(g,ox,oy+110,ox+180,oy+110,H.colors.line2,1);
              T(g,ox,oy+128,'more radiation through void → darker spot',{s:11,c:H.colors.muted});
              txt = 'I/I₀ (sound metal) = e<sup>−μx</sup> = '+H.fmt(I0)+' · through void = '+H.fmt(Iv)+' (μ ≈ 0.1 mm⁻¹ illustrative) — volumetric defects show; planar cracks only if aligned with the beam.';
            } else if (m==='u'){
              R(g,cx-18,py-22,36,22,{f:H.colors.c1}); T(g,cx+24,py-8,'probe (5 MHz)',{c:H.colors.c1});
              L(g,cx,py,cx,cy-s*k*0.45,H.colors.c1,2,'5 4'); L(g,cx+8,py,cx+8,py+ph,H.colors.c1,1,'2 4');
              var v = 5900, t1 = 2*d/1000/v*1e6, t2 = 2*0.03/v*1e6;
              var ox2 = 500, oy2 = 250, sc = 190/12; L(g,ox2,oy2,ox2+200,oy2,H.colors.line2,1); T(g,ox2,96,'A-scan (echo amplitude vs time)',{c:H.colors.fg});
              T(g,ox2+170,oy2+16,'t (μs)',{s:11,c:H.colors.muted});
              function spike(t,a,col){ var x = ox2+t*sc; P(g,'M'+(x-4)+','+oy2+' L'+x+','+(oy2-a)+' L'+(x+4)+','+oy2,null,col,2); }
              spike(0.2,120,H.colors.fg2); spike(t1,60+s*8,H.colors.c2); spike(t2,Math.max(20,110-s*10),H.colors.c1);
              T(g,ox2+t1*sc-10,oy2-70-s*8,'defect',{s:11,c:H.colors.c2}); T(g,ox2+t2*sc-20,oy2-Math.max(20,110-s*10)-8,'back wall',{s:11,c:H.colors.c1});
              txt = 'Echo time <span class="v3">t</span> = 2<span class="v2">d</span>/<span class="v1">v</span> = 2×'+d+' mm / 5900 m/s = <b>'+H.fmt(t1)+' μs</b>; back wall at '+H.fmt(t2)+' μs. Finds internal planar cracks that X-ray can miss.';
            } else if (m==='d'){
              R(g,cx-60,py-8,120,8,{f:'#e0504a',o:0.8}); T(g,cx+70,py-12,'red dye → wipe → white developer',{s:11,c:H.colors.c4});
              txt = 'Dye penetrant: capillary action draws dye into <b>surface-breaking</b> cracks only; cheap, any non-porous material (incl. non-ferrous). Internal defect at '+d+' mm would NOT be found.';
            } else {
              for (var j=0;j<6;j++){ var yy = py+20+j*20; P(g,'M'+px+','+yy+' L'+(cx-14)+','+yy+' Q'+cx+','+(yy-24-(5-j)*4)+' '+(cx+14)+','+yy+' L'+(px+pw)+','+yy,null,H.colors.c6,1); }
              for (var q=0;q<10;q++) Ci(g,cx-10+q*2.2,py-4-(q%3)*2,1.5,H.colors.fg);
              txt = 'Magnetic particle: flux leaks out at surface/near-surface cracks and attracts iron powder. <b>Ferromagnetic</b> steels only.';
            }
            ro.innerHTML = txt;
          }
          draw();
        }},
        formula:'<div class="eq"><span class="e"><span class="v3">t</span> = <span class="frac"><span>2<span class="v2">d</span></span><span><span class="v1">v</span></span></span></span><span class="e"><span class="v5">I</span> = I<sub>0</sub>e<sup>−μx</sup></span></div><ul class="vars"><li><b class="v2">d</b> depth of reflector (m)</li><li><b class="v1">v</b> speed of sound in material (steel ≈ 5900 m/s)</li><li><b class="v3">t</b> echo time (s)</li><li><b class="v5">I</b> transmitted X-ray intensity</li></ul><table class="crit"><tr><th>Test</th><th>Type</th><th>Finds / measures</th></tr><tr><td>Tensile, compression, hardness, impact (Charpy)</td><td>Destructive</td><td>UTS, yield, E, hardness, toughness</td></tr><tr><td>X-ray / γ-ray radiography</td><td>NDT</td><td>Internal voids, porosity, slag in welds/castings</td></tr><tr><td>Ultrasonic</td><td>NDT</td><td>Internal cracks, laminations, thickness</td></tr><tr><td>Dye penetrant / magnetic particle</td><td>NDT</td><td>Surface (near-surface) cracks</td></tr></table>',
        trap:'<b>Trap:</b> X-ray detects defects that change the <i>thickness</i> the beam travels through. A thin planar crack lying perpendicular to the beam barely shows — that is why welds are often also checked ultrasonically. Also: hardness ≠ toughness.',
        check:{ q:'An ultrasonic probe (v = 5900 m/s in steel) is placed on a 30 mm thick steel bridge plate. An echo is received 6.8 μs after the pulse, before the back-wall echo.<br>(a) Calculate the depth of the defect. (2 marks)<br>(b) Explain why X-ray radiography may fail to detect this defect if it is a thin crack parallel to the plate surface. (2 marks)',
          marks:4,
          steps:['The pulse travels down and back, so d = vt/2.','d = 5900 × 6.8×10⁻⁶ / 2 = 0.020 06 m ≈ <b>20 mm</b> below the surface (back wall would echo at 2×0.030/5900 = 10.2 μs).','(b) Radiography records differences in absorbed thickness along the beam. A crack parallel to the surface (perpendicular to the beam) adds almost no change in thickness, so film contrast is negligible.','Ultrasound reflects strongly off that interface, so it is the better test for planar defects.'],
          criteria:[['Uses d = vt/2 (accounts for round trip)',1],['Correct depth ≈ 20 mm with unit',1],['Explains radiography depends on thickness change along beam',1],['Links crack orientation to low contrast / non-detection',1]] } },

      { id:'e1b-t1-2', title:'Testing of concrete: slump & compression',
        syllabus:'testing of concrete — describe basic and specialised testing; examine the properties, uses and appropriateness of materials used in civil structures',
        intuition:'<p>Fresh concrete is tested for <b>workability</b> with the slump cone: more water = bigger slump. Hardened concrete is tested by crushing 100 × 200 mm cylinders, usually at 7 and 28 days. Extra water makes pouring easier but leaves pores when it evaporates, so strength drops.</p>',
        visual:{ init:function(root,H){
          var st = stage(root,H,720,330), g = st.g; var c = H.controls(root);
          var wc = H.slider(c,{label:'Water/cement ratio <span class="v1">w/c</span>',min:0.35,max:0.7,step:0.01,value:0.5,color:H.colors.c1,onInput:draw});
          var ro = H.readout(root);
          function fc(x){ return 96.5/Math.pow(7,x); }
          function draw(){
            H.clear(g); var w = wc.value, slump = H.clamp((w-0.35)*480,5,170), f = fc(w);
            // slump cone
            T(g,30,24,'Slump test (300 mm cone)',{c:H.colors.fg});
            var bx = 110, by = 290; P(g,'M'+(bx-50)+','+by+' L'+(bx-25)+','+(by-150)+' L'+(bx+25)+','+(by-150)+' L'+(bx+50)+','+by,null,H.colors.muted,1.2,{d:'5 4'});
            var hh = 150*(300-slump)/300, spread = 50+slump*0.35;
            P(g,'M'+(bx-spread)+','+by+' Q'+(bx-spread*0.7)+','+(by-hh)+' '+bx+','+(by-hh)+' Q'+(bx+spread*0.7)+','+(by-hh)+' '+(bx+spread)+','+by+' Z','#7d8794',H.colors.fg2,1);
            L(g,bx+70,by-150,bx+70,by-hh,H.colors.c2,2); T(g,bx+76,by-150+(150-hh)/2+4,'slump '+Math.round(slump)+' mm',{c:H.colors.c2});
            L(g,20,by,220,by,H.colors.line2,2);
            // cylinder in press
            T(g,280,24,'Compression test',{c:H.colors.fg});
            var cx = 340; R(g,cx-40,70,80,14,{f:'#3a4558'}); R(g,cx-40,256,80,14,{f:'#3a4558'});
            R(g,cx-25,84,50,172,{f:'#8b939e',s:H.colors.fg2});
            H.arrow(g,cx,30,cx,68,H.colors.compression,3); H.arrow(g,cx,310,cx,272,H.colors.compression,3);
            T(g,cx+10,46,'F = '+H.fmt(f*Math.PI*0.05*0.05*1000)+' kN',{c:H.colors.compression});
            T(g,cx-20,175,'Ø100',{s:11,c:'#1b2230',w:700});
            // curve
            var ox = 470, oy = 290, W = 220, Hh = 230;
            T(g,ox,24,'Strength vs w/c (28 days)',{c:H.colors.fg});
            L(g,ox,oy,ox+W,oy,H.colors.line2); L(g,ox,oy,ox,oy-Hh,H.colors.line2);
            var X = function(x){ return ox+(x-0.3)/(0.45)*W; }, Y = function(y){ return oy-y/60*Hh; };
            var pts=[]; for (var x=0.3;x<=0.75;x+=0.01) pts.push(X(x)+','+Y(fc(x)));
            P(g,'M'+pts.join(' L'),null,H.colors.c3,2);
            [0,20,40,60].forEach(function(v){ T(g,ox-6,Y(v)+4,v,{a:'end',s:10,c:H.colors.muted}); });
            [0.3,0.45,0.6,0.75].forEach(function(v){ T(g,X(v),oy+14,v,{a:'middle',s:10,c:H.colors.muted}); });
            T(g,ox+W/2,oy+30,'w/c',{a:'middle',s:11,c:H.colors.c1}); T(g,ox-36,oy-Hh-6,'f′c (MPa)',{s:11,c:H.colors.c3});
            Ci(g,X(w),Y(f),6,H.colors.c5);
            ro.innerHTML = 'w/c = '+w.toFixed(2)+' → slump ≈ '+Math.round(slump)+' mm, f′c ≈ <b>'+H.fmt(f)+' MPa</b>. σ = F/A with A = π(0.05)² = 7.85×10⁻³ m².';
          }
          draw();
        }},
        formula:'<div class="eq"><span class="e"><span class="v3">σ</span> = <span class="frac"><span><span class="v2">F</span></span><span><span class="v4">A</span></span></span></span><span class="e"><span class="v4">A</span> = πr²</span></div><ul class="vars"><li><b class="v3">σ</b> compressive strength f′c (MPa)</li><li><b class="v2">F</b> failure load (N)</li><li><b class="v4">A</b> cylinder cross-section (m²)</li><li><b class="v1">w/c</b> water-cement ratio (↑ → workability ↑, strength ↓)</li></ul>',
        trap:'<b>Trap:</b> slump measures <i>workability</i> of fresh concrete, not strength. And quote 28-day strength: 7-day results are only ~65–70 % of f′c.',
        check:{ q:'A 100 mm diameter × 200 mm concrete test cylinder fails at a load of 314 kN at 28 days.<br>(a) Calculate the compressive strength in MPa. (2 marks)<br>(b) The batch had a high slump. Explain how this would have affected the result. (2 marks)',
          marks:4,
          steps:['A = π × 0.050² = 7.854×10⁻³ m²','σ = F/A = 314×10³ / 7.854×10⁻³ = 4.0×10⁷ Pa = <b>40 MPa</b>','High slump usually means a high w/c ratio (more water than needed for hydration).','Excess water evaporates leaving capillary pores → lower density and lower compressive strength (and durability).'],
          criteria:[['Correct area in m²',1],['Strength 40 MPa with unit',1],['Links high slump to high w/c ratio',1],['Explains porosity reduces strength',1]] } },

      { id:'e1b-t1-3', title:'Crack formation, growth & stress concentration',
        syllabus:'crack theory; crack formation and growth; failure due to cracking',
        intuition:'<p>Stress has to "flow" around a crack, so the lines of force crowd together at the tip — the local stress can be many times the average. If the crack grows (fatigue, corrosion) the tip intensity rises until it reaches the material’s <b>fracture toughness</b>, then the crack runs fast and the member fails suddenly.</p>',
        visual:{ init:function(root,H){
          var st = stage(root,H,720,360), g = st.g; var c = H.controls(root);
          var a = H.slider(c,{label:'Crack length <span class="v2">a</span>',min:1,max:60,step:1,value:10,unit:'mm',color:H.colors.c2,onInput:draw});
          var s = H.slider(c,{label:'Applied stress <span class="v1">σ</span>',min:20,max:300,step:5,value:150,unit:'MPa',color:H.colors.c1,onInput:draw});
          var mat = H.toggle(c,{label:'Material (K<sub>IC</sub>)',options:[{value:50,label:'Steel 50'},{value:25,label:'Al alloy 25'},{value:0.8,label:'Glass 0.8'}],value:50,onChange:draw});
          var ro = H.readout(root);
          function draw(){
            H.clear(g); var av = a.value, sv = s.value, kic = mat.value;
            var K = sv*Math.sqrt(Math.PI*av/1000), ac = Math.pow(kic/sv,2)/Math.PI*1000;
            var px = 40, py = 50, pw = 330, ph = 260, cy = py+ph/2, tip = px+av*4;
            R(g,px,py,pw,ph,{f:'#1c2433',s:H.colors.line2});
            for (var i=0;i<16;i++){ var xi = px+12+i*20; if (xi < tip+6){ var dx = (tip+8)+(tip-xi)*0.06; P(g,'M'+xi+','+py+' C'+xi+','+(cy-50)+' '+dx+','+(cy-40)+' '+dx+','+cy+' C'+dx+','+(cy+40)+' '+xi+','+(cy+50)+' '+xi+','+(py+ph),null,H.colors.c1,1,{o:0.7}); } else { var bend = Math.max(0,1-(xi-tip)/60)*6; P(g,'M'+xi+','+py+' Q'+(xi-bend)+','+cy+' '+xi+','+(py+ph),null,H.colors.c1,1,{o:0.7}); } }
            P(g,'M'+px+','+(cy-3)+' L'+tip+','+cy+' L'+px+','+(cy+3)+' Z','#0f141d',H.colors.c2,1.5);
            Ci(g,tip,cy,10+Math.min(K/kic,1.5)*14,H.colors.compression,null,1,{o:0.35});
            for (var j=0;j<5;j++){ H.arrow(g,px+30+j*65,py-2,px+30+j*65,py-34,H.colors.tension,2); H.arrow(g,px+30+j*65,py+ph+2,px+30+j*65,py+ph+34,H.colors.tension,2); }
            T(g,px+pw+8,py-14,'σ',{c:H.colors.c1,s:15,w:700});
            H.dimension(g,px,cy+24,tip,cy+24,'a = '+av+' mm',10);
            // K bar
            var ox = 420; T(g,ox,70,'Stress intensity at tip',{c:H.colors.fg,s:13});
            var fr = K/kic; bar(g,ox,100,260,22,fr/1.5,fr>=1?H.colors.bad:H.colors.c5,'K / K_IC');
            L(g,ox+260/1.5,94,ox+260/1.5,128,H.colors.fg,2,'4 3'); T(g,ox+260/1.5-12,142,'fracture',{s:11,c:H.colors.fg2});
            T(g,ox,180,'K = '+H.fmt(K)+' MPa√m',{c:H.colors.c5,s:15,w:600});
            T(g,ox,206,'K_IC = '+kic+' MPa√m',{c:H.colors.fg2,s:13});
            T(g,ox,232,'Critical crack a_c = '+H.fmt(ac)+' mm',{c:H.colors.c2,s:13});
            T(g,ox,270,fr>=1?'FAST FRACTURE — crack runs unstably':'Stable — crack grows only by fatigue/SCC',{c:fr>=1?H.colors.bad:H.colors.good,s:13,w:600});
            ro.innerHTML = 'K = <span class="v1">σ</span>√(π<span class="v2">a</span>) = '+sv+'×√(π×'+(av/1000)+') = <b>'+H.fmt(K)+' MPa√m</b>; failure when K ≥ K<sub>IC</sub>.';
          }
          draw();
        }},
        formula:'<div class="eq"><span class="e"><span class="v5">K</span> = <span class="v1">σ</span><span class="sqrt"><span>π<span class="v2">a</span></span></span></span><span class="e"><span class="v4">K<sub>t</sub></span> = 1 + 2<span class="sqrt"><span class="frac"><span><span class="v2">a</span></span><span><span class="v3">r</span></span></span></span></span><span class="e">σ<sub>max</sub> = <span class="v4">K<sub>t</sub></span><span class="v1">σ</span></span></div><ul class="vars"><li><b class="v5">K</b> stress intensity factor (MPa√m); fracture when K ≥ K<sub>IC</sub></li><li><b class="v1">σ</b> nominal applied (tensile) stress</li><li><b class="v2">a</b> crack length (m)</li><li><b class="v3">r</b> crack-tip radius</li><li><b class="v4">K<sub>t</sub></b> stress concentration factor (Inglis)</li></ul>',
        trap:'<b>Trap:</b> cracks grow under <i>tension</i>, not compression — that is why prestressing and compressive surface layers stop them. Sharp tips (small r) and long cracks both raise local stress; stress concentrations also form at holes, notches, re-entrant corners and weld toes.',
        check:{ q:'A steel bridge plate (K<sub>IC</sub> = 50 MPa√m) carries a nominal tensile stress of 150 MPa. An inspection finds an edge crack 4.0 mm long.<br>(a) Calculate the stress intensity factor. (2 marks)<br>(b) Determine the critical crack length at which fast fracture would occur. (2 marks)',
          marks:4,
          steps:['K = σ√(πa) = 150 × √(π × 0.004) = 150 × 0.1121 = <b>16.8 MPa√m</b> (&lt; 50, safe for now)','At failure K = K<sub>IC</sub>: a<sub>c</sub> = (K<sub>IC</sub>/σ)² / π','a<sub>c</sub> = (50/150)² / π = 0.1111/π = 0.0354 m','a<sub>c</sub> ≈ <b>35 mm</b> — the crack can be monitored and repaired before reaching this.'],
          criteria:[['Substitutes into K = σ√(πa) with a in metres',1],['K ≈ 16.8 MPa√m',1],['Rearranges for critical length',1],['a_c ≈ 35 mm with unit',1]] } },

      { id:'e1b-t1-4', title:'Repairing or eliminating crack failure',
        syllabus:'repair and/or elimination of failure due to cracking — examine how failure due to cracking can be repaired or eliminated',
        intuition:'<p>You beat a crack by either blunting its tip (bigger r), keeping it in compression, or bridging it so load bypasses it. Drilling a stop hole turns a razor-sharp tip into a round one; prestress squeezes cracks shut; epoxy injection and fibre wraps bond the faces back together.</p>',
        visual:{ init:function(root,H){
          var st = stage(root,H,720,330), g = st.g; var c = H.controls(root);
          var m = H.toggle(c,{label:'Repair method',options:[{value:'none',label:'None'},{value:'hole',label:'Stop hole'},{value:'patch',label:'Bolted patch'},{value:'pre',label:'Compressive prestress'}],value:'none',onChange:draw});
          var r = H.slider(c,{label:'Stop-hole radius <span class="v3">r</span>',min:1,max:8,step:0.5,value:5,unit:'mm',color:H.colors.c3,onInput:draw});
          var ro = H.readout(root);
          function draw(){
            H.clear(g); var mode = m.value, a = 10, sig = 40, rr = mode==='hole'? r.value : 0.1;
            var Kt = 1+2*Math.sqrt(a/rr), net = sig; if (mode==='patch') net = sig*0.45; if (mode==='pre') net = sig-35;
            var smax = net>0 ? Kt*net : net;
            var px = 40, py = 60, pw = 360, ph = 220, cy = py+ph/2, tip = px+200;
            R(g,px,py,pw,ph,{f:'#1c2433',s:H.colors.line2});
            P(g,'M'+px+','+(cy-4)+' L'+tip+','+cy+' L'+px+','+(cy+4)+' Z','#0f141d',H.colors.c2,1.5);
            if (mode==='hole'){ Ci(g,tip,cy,rr*4,'#0f141d',H.colors.c3,2); T(g,tip+rr*4+6,cy-rr*4,'r = '+rr+' mm',{c:H.colors.c3}); }
            else Ci(g,tip,cy,16,H.colors.compression,null,1,{o:0.4});
            if (mode==='patch'){ R(g,tip-90,cy-50,140,100,{f:H.colors.c1,o:0.25,s:H.colors.c1,w:1.5}); for (var i=0;i<4;i++){ Ci(g,tip-75+i*40,cy-35,4,H.colors.fg2); Ci(g,tip-75+i*40,cy+35,4,H.colors.fg2); } T(g,tip-88,cy-58,'patch plate carries load across crack',{s:11,c:H.colors.c1}); }
            if (mode==='pre'){ H.arrow(g,px-2,cy,px+40,cy,H.colors.compression,3); H.arrow(g,px+pw+40,cy,px+pw+2,cy,H.colors.compression,3); T(g,px+pw-120,cy+40,'prestress closes crack',{c:H.colors.compression}); }
            for (var j=0;j<5;j++){ H.arrow(g,px+30+j*75,py-2,px+30+j*75,py-36,H.colors.tension,2); H.arrow(g,px+30+j*75,py+ph+2,px+30+j*75,py+ph+36,H.colors.tension,2); }
            T(g,px,py-42,'σ = 40 MPa, crack a = 10 mm',{c:H.colors.c1});
            var ox = 450; T(g,ox,70,'Peak stress at crack tip',{c:H.colors.fg,s:13});
            bar(g,ox,96,240,22,Math.max(0,smax)/900,smax>250?H.colors.bad:H.colors.good,'σ_max (yield ≈ 250 MPa)');
            L(g,ox+240*250/900,90,ox+240*250/900,124,H.colors.fg,1.5,'4 3');
            T(g,ox,160,'K_t = '+(mode==='pre'||mode==='patch'?H.fmt(1+2*Math.sqrt(a/0.1)):H.fmt(Kt)),{c:H.colors.c4,s:14});
            T(g,ox,186,'σ_max = '+(smax<=0?'compressive — no growth':H.fmt(smax)+' MPa'),{c:H.colors.c5,s:14});
            var tips = {none:'Sharp tip (r ≈ 0.1 mm) → crack keeps growing',hole:'Blunted tip lowers K_t — temporary fix, inspect',patch:'Load shared by patch → lower net stress',pre:'Net tip stress compressive → crack cannot open'};
            T(g,ox,220,tips[mode],{s:12,c:H.colors.fg2});
            T(g,ox,260,'Concrete: epoxy injection, CFRP wrap,',{s:11,c:H.colors.muted}); T(g,ox,276,'control joints, reduce w/c, cure properly',{s:11,c:H.colors.muted});
            ro.innerHTML = 'K<sub>t</sub> = 1 + 2√(a/r) ; σ<sub>max</sub> = K<sub>t</sub>σ<sub>net</sub> → '+(smax<=0?'tip in compression':'<b>'+H.fmt(smax)+' MPa</b>');
          }
          draw();
        }},
        formula:'<div class="eq"><span class="e">σ<sub>max</sub> = σ<span class="v4">K<sub>t</sub></span> = σ(1 + 2<span class="sqrt"><span class="frac"><span><span class="v2">a</span></span><span><span class="v3">r</span></span></span></span>)</span></div><table class="crit"><tr><th>Method</th><th>How it works</th></tr><tr><td>Stop (crack-arrest) hole</td><td>increases tip radius r → K<sub>t</sub> ↓</td></tr><tr><td>Patch plate / CFRP wrap / epoxy injection</td><td>bridges crack, restores load path, seals moisture out</td></tr><tr><td>Prestressing, shot peening, toughened glass</td><td>surface in compression — cracks cannot open</td></tr><tr><td>Design out: fillets, reinforcement, control joints, low w/c</td><td>eliminate stress raisers, control shrinkage cracking</td></tr></table>',
        trap:'<b>Trap:</b> a stop hole does not "remove" the crack; it only reduces the stress concentration. Say the crack must still be monitored (or welded/patched). In concrete, cracking is normal — steel reinforcement controls crack <i>width</i>, it does not prevent cracking.',
        check:{ q:'A 10 mm crack with tip radius 0.10 mm is found in a steel gusset plate under a nominal tensile stress of 40 MPa (yield 250 MPa). A 10 mm diameter stop hole is drilled at the tip.<br>Calculate the peak stress before and after repair and evaluate the effectiveness of the repair. (4 marks)',
          marks:4,
          steps:['Before: K<sub>t</sub> = 1 + 2√(10/0.1) = 1 + 2×10 = 21 → σ<sub>max</sub> = 21 × 40 = <b>840 MPa</b> (&gt; yield — crack grows)','After: r = 5 mm → K<sub>t</sub> = 1 + 2√(10/5) = 1 + 2.83 = 3.83','σ<sub>max</sub> = 3.83 × 40 = <b>153 MPa</b> (&lt; 250 MPa yield)','Effective: peak stress reduced ~5.5×, below yield, so growth is arrested — but plate is weakened by the hole and must be inspected or patched later.'],
          criteria:[['Correct K_t and peak stress before repair',1],['Uses r = 5 mm (radius, not diameter)',1],['Correct peak stress after (≈153 MPa)',1],['Evaluates with judgement (compares with yield, notes limitation)',1]] } }
      ]},

    /* =================== TOPIC 2: ceramics & composites =================== */
    { id:'e1b-t2', title:'Ceramics & Composites',
      iq:'Focus: How does the structure of ceramics and composites determine their properties and their use in civil structures?',
      points:[
      { id:'e1b-t2-1', title:'Ceramic structure → brittle, strong in compression',
        syllabus:'ceramics — structure/property relationships and their application to civil structures; investigate the relationship of structure to properties',
        intuition:'<p>Ceramics are held together by strong <b>ionic and covalent</b> bonds, so they are hard, stiff, heat-resistant and chemically stable. But the bonds are directional or charged, so planes of atoms cannot slip past each other (no dislocation movement) — instead of yielding, a crack just runs. Great in compression, poor in tension.</p>',
        visual:{ init:function(root,H){
          var st = stage(root,H,720,330), g = st.g; var c = H.controls(root);
          var typ = H.toggle(c,{label:'Structure',options:[{value:'ion',label:'Ionic (e.g. MgO)'},{value:'cov',label:'Covalent network (SiC)'},{value:'amo',label:'Amorphous (glass)'}],value:'ion',onChange:draw});
          var sh = H.slider(c,{label:'Shear slip of top half',min:0,max:1,step:0.02,value:0,unit:'× spacing',color:H.colors.c4,onInput:draw});
          var ro = H.readout(root);
          function draw(){
            H.clear(g); var t = typ.value, s = sh.value, sp = 44, x0 = 70, y0 = 60;
            var rnd = function(i){ var x = Math.sin(i*12.9898)*43758.5453; return x-Math.floor(x); };
            var rows = 6, cols = 9, pts = [];
            for (var r=0;r<rows;r++) for (var q=0;q<cols;q++){
              var top = r<3, x = x0+q*sp+(top?s*sp:0), y = y0+r*sp;
              if (t==='amo'){ x += (rnd(r*20+q)-0.5)*22; y += (rnd(r*31+q*7)-0.5)*18; }
              pts.push({x:x,y:y,r:r,q:q,pos:((r+q)%2===0)});
            }
            // bonds
            pts.forEach(function(p){ pts.forEach(function(o){ if (o===p) return; var d = Math.hypot(o.x-p.x,o.y-p.y); if (d<sp*1.15 && (o.r>p.r || (o.r===p.r && o.q>p.q))){ var across = (p.r===2&&o.r===3); var col = H.colors.line2;
              if (t==='ion' && across && p.pos===o.pos && Math.abs(o.x-p.x)<sp*0.4) col = H.colors.bad;
              if (t!=='ion' && across && s>0.15 && s<0.85) return;
              L(g,p.x,p.y,o.x,o.y,col,t==='cov'?2.5:1.2); } }); });
            pts.forEach(function(p){
              if (t==='ion'){ Ci(g,p.x,p.y,p.pos?9:13,p.pos?H.colors.c2:H.colors.c1); T(g,p.x,p.y+4,p.pos?'+':'−',{a:'middle',c:'#0f141d',w:700,s:13}); }
              else if (t==='cov'){ Ci(g,p.x,p.y,p.pos?10:7,p.pos?H.colors.c6:H.colors.c3); }
              else { Ci(g,p.x,p.y,p.pos?7:10,p.pos?H.colors.c5:H.colors.c4,null,1,{o:0.9}); }
            });
            L(g,40,y0+2.5*sp,x0+cols*sp+40,y0+2.5*sp,H.colors.c4,1,'6 4'); T(g,x0+cols*sp+44,y0+2.5*sp+4,'slip plane',{s:11,c:H.colors.c4});
            var ox = 520, msg;
            var props = {ion:['Ionic: like charges meet on slip','→ strong repulsion → cleavage'],cov:['Covalent: directional bonds','must break to slip → brittle'],amo:['Glass: no long-range order,','no slip planes → brittle, transparent']};
            T(g,ox,70,props[t][0],{c:H.colors.fg,s:13}); T(g,ox,90,props[t][1],{c:H.colors.fg2,s:12});
            var bad = (t==='ion' && s>0.35 && s<0.65) || (t!=='ion' && s>0.15 && s<0.85);
            msg = s===0?'Unloaded lattice':(bad?'FRACTURE — no plastic slip':'Elastic distortion');
            T(g,ox,140,msg,{c:bad?H.colors.bad:H.colors.good,s:14,w:700});
            ['Compressive strength: very high','Tensile strength: low (flaw-sensitive)','Hardness & wear: high','Melting point: high; fire-resistant','Ductility/toughness: very low'].forEach(function(l,i){ T(g,ox,180+i*22,'• '+l,{s:12,c:H.colors.fg2}); });
            ro.innerHTML = 'Bond type → no dislocation motion → no yield → brittle fracture. Use ceramics in <b>compression</b> (bricks, cement, tiles) or with a compressive surface (toughened glass).';
          }
          draw();
        }},
        formula:'<div class="eq"><span class="e">strong <span class="v1">ionic</span>/<span class="v6">covalent</span> bonds → high <span class="v2">E</span>, hardness, T<sub>m</sub></span><span class="e">no slip systems → low <span class="v4">toughness</span></span></div><table class="crit"><tr><th>Ceramic</th><th>Structure</th><th>Civil use</th></tr><tr><td>Glass</td><td>amorphous SiO₂ network + Na₂O, CaO modifiers</td><td>glazing, façades, fibre reinforcement</td></tr><tr><td>Cement</td><td>calcium silicates (C₃S, C₂S) → hydrate to C–S–H gel</td><td>binder in concrete, mortar</td></tr><tr><td>Bricks / tiles</td><td>fired clay: crystalline phases in glassy matrix, porous</td><td>load-bearing walls, paving</td></tr></table>',
        trap:'<b>Trap:</b> do not say ceramics are "weak". They are very <i>strong in compression</i> and stiff; they are <i>brittle</i> (low toughness) and weak in tension because flaws act as crack starters. Always link the property to the bonding (microstructure).',
        check:{ q:'Explain, with reference to atomic structure, why ceramic bricks are suitable for a load-bearing wall but not for a beam spanning a doorway. (4 marks)',
          marks:4,
          steps:['Bricks are ceramics with strong ionic/covalent bonding: dense, stiff, hard, very high compressive strength.','A load-bearing wall places bricks in compression, where flaws close and are not harmful — suitable.','Bonds are directional/charged, so dislocations cannot move; there is no plastic yielding and pores/flaws act as stress concentrators.','A beam has tensile stress on its bottom face; cracks open and propagate in brittle fracture → unsuitable unless reinforced (e.g. steel lintel).'],
          criteria:[['Links bonding type to high compressive strength/stiffness',1],['Relates wall to compressive loading',1],['Explains lack of slip → brittleness / flaw sensitivity',1],['Relates beam bending tension to brittle failure',1]] } },

      { id:'e1b-t2-2', title:'Glass, cement & bricks in structures',
        syllabus:'glass; cement; bricks — make appropriate choices of materials and processes for use in civil structures',
        intuition:'<p>Glass is processed to change its stress state: <b>toughened</b> glass is quenched so its surface is locked in compression; <b>laminated</b> glass holds fragments on a PVB interlayer. Cement gains strength by <b>hydration</b>, not drying. Bricks are clay <b>fired</b> so particles fuse (vitrify) — hotter firing gives denser, stronger, less porous bricks.</p>',
        visual:{ init:function(root,H){
          var st = stage(root,H,720,330), g = st.g; var c = H.controls(root);
          var mat = H.toggle(c,{label:'Material',options:[{value:'g',label:'Glass'},{value:'c',label:'Cement'},{value:'b',label:'Bricks'}],value:'g',onChange:build});
          var box = H.el('div',{'class':'controls'},root); var ro = H.readout(root); var sl, gt;
          function build(){ H.clear(box);
            if (mat.value==='g'){ gt = H.toggle(box,{label:'Glass type',options:[{value:'an',label:'Annealed'},{value:'to',label:'Toughened'},{value:'la',label:'Laminated'}],value:'to',onChange:draw}); sl = H.slider(box,{label:'Bending stress at surface',min:0,max:150,step:5,value:80,unit:'MPa',color:H.colors.c1,onInput:draw}); }
            else if (mat.value==='c'){ gt = null; sl = H.slider(box,{label:'Curing age',min:1,max:56,step:1,value:7,unit:'days',color:H.colors.c3,onInput:draw}); }
            else { gt = null; sl = H.slider(box,{label:'Firing temperature',min:900,max:1250,step:10,value:1050,unit:'°C',color:H.colors.c2,onInput:draw}); }
            draw(); }
          function draw(){
            H.clear(g); var v = sl.value;
            if (mat.value==='g'){
              var type = gt.value, res = type==='to'?100:0, tens = 50, gx = 60, gy = 70, gh = 200;
              T(g,gx,40,'Stress through thickness (tension +)',{c:H.colors.fg});
              R(g,gx+170,gy,30,gh,{f:'#9fd8e6',o:0.25,s:'#9fd8e6'});
              if (type==='la'){ R(g,gx+170,gy+gh/2-6,30,12,{f:H.colors.c6,o:0.7}); T(g,gx+206,gy+gh/2+4,'PVB interlayer',{s:11,c:H.colors.c6}); }
              var cxp = gx+80; L(g,cxp,gy,cxp,gy+gh,H.colors.line2,1);
              var sc = 0.55; var pts = [];
              for (var i=0;i<=20;i++){ var z = i/20, zz = (z-0.5)*2; var resid = type==='to'? res*(1.5*zz*zz-0.5)*-1 : 0; var bend = v*zz; if (type==='la'){ var zl = (z<0.5? (z-0.25)*4 : (z-0.75)*4); bend = v*zl; } pts.push({x:cxp+(resid*-1+bend)*sc*-1, y:gy+gh-z*gh, s:-(resid*-1+bend)*-1}); }
              // total stress = bending (top compression, bottom tension) + residual (surface compression)
              var tot = []; for (var k=0;k<=20;k++){ var z2 = k/20, zz2 = (z2-0.5)*2; var r2 = type==='to'? -res*(1.5*zz2*zz2-0.5)/1.0 : 0; var b2 = -v*zz2; if (type==='la'){ b2 = -v*(z2<0.5?(z2-0.25)*4:(z2-0.75)*4); } tot.push({z:z2,s:r2+b2}); }
              P(g,'M'+tot.map(function(p){ return (cxp+p.s*sc)+','+(gy+gh-p.z*gh); }).join(' L'),null,H.colors.c5,2.2);
              if (type==='to') P(g,'M'+tot.map(function(p){ var zz3=(p.z-0.5)*2; return (cxp-res*(1.5*zz3*zz3-0.5)*sc)+','+(gy+gh-p.z*gh); }).join(' L'),null,H.colors.muted,1,{d:'4 3'});
              var mx = Math.max.apply(null,tot.map(function(p){return p.s;}));
              L(g,cxp+tens*sc,gy-10,cxp+tens*sc,gy+gh+10,H.colors.bad,1,'3 3'); T(g,cxp+tens*sc+4,gy+gh+22,'tensile strength 50 MPa',{s:11,c:H.colors.bad});
              T(g,cxp-60,gy-6,'← compression',{s:11,c:H.colors.compression}); T(g,cxp+10,gy-6,'tension →',{s:11,c:H.colors.tension});
              var fail = mx>tens; var ox = 420;
              T(g,ox,90,{an:'Annealed: no residual stress',to:'Toughened: surface compression ≈ 100 MPa',la:'Laminated: 2 plies + PVB'}[type],{c:H.colors.fg,s:13});
              T(g,ox,120,'Peak tension = '+H.fmt(mx)+' MPa',{c:H.colors.c5,s:14});
              T(g,ox,150,fail?(type==='to'?'Breaks into small blunt dice':type==='la'?'Cracks, fragments held by PVB':'Breaks into sharp shards'):'Survives',{c:fail?H.colors.bad:H.colors.good,s:14,w:700});
              T(g,ox,190,'Uses: toughened → doors, balustrades',{s:12,c:H.colors.fg2}); T(g,ox,210,'laminated → overhead glazing, façades',{s:12,c:H.colors.fg2});
              ro.innerHTML = 'Net surface stress = applied bending + residual. Glass fails from surface flaws in <b>tension</b>; compressive surface must be overcome first.';
            } else if (mat.value==='c'){
              var ox2 = 70, oy2 = 280, W = 360, Hh = 210; T(g,ox2,36,'Concrete strength gain by hydration',{c:H.colors.fg});
              L(g,ox2,oy2,ox2+W,oy2,H.colors.line2); L(g,ox2,oy2,ox2,oy2-Hh,H.colors.line2);
              var f = function(d){ return 100*d/(4+0.85*d); }; var X = function(d){ return ox2+d/56*W; }, Y = function(p){ return oy2-p/120*Hh; };
              var pts2=[]; for (var d=0; d<=56; d+=1) pts2.push(X(d)+','+Y(f(d))); P(g,'M'+pts2.join(' L'),null,H.colors.c3,2.2);
              [7,28,56].forEach(function(d){ L(g,X(d),oy2,X(d),oy2+5,H.colors.muted); T(g,X(d),oy2+18,d+' d',{a:'middle',s:10,c:H.colors.muted}); });
              [0,50,100].forEach(function(p){ T(g,ox2-6,Y(p)+4,p+'%',{a:'end',s:10,c:H.colors.muted}); });
              Ci(g,X(v),Y(f(v)),6,H.colors.c5); T(g,X(v)+8,Y(f(v))-8,H.fmt(f(v))+'% of f′c(28)',{c:H.colors.c5});
              var ox = 470; T(g,ox,70,'Hydration (exothermic):',{c:H.colors.fg,s:13});
              T(g,ox,94,'C₃S + H₂O → C–S–H gel + Ca(OH)₂',{c:H.colors.c1,s:12});
              T(g,ox,124,'• C–S–H gel interlocks → strength',{s:12,c:H.colors.fg2}); T(g,ox,146,'• keep moist (curing) — not drying',{s:12,c:H.colors.fg2}); T(g,ox,168,'• Ca(OH)₂ → high pH protects rebar',{s:12,c:H.colors.fg2}); T(g,ox,190,'• Portland cement: limestone + clay',{s:12,c:H.colors.fg2}); T(g,ox,206,'  fired ≈ 1450 °C → clinker + gypsum',{s:12,c:H.colors.fg2});
              ro.innerHTML = 'At '+v+' days ≈ <b>'+H.fmt(f(v))+' %</b> of 28-day strength (illustrative curve; 7 days ≈ 65 %).';
            } else {
              var por = H.clamp(30-(v-900)*0.06,6,30), str = 10+(v-900)*0.15;
              T(g,60,36,'Fired clay microstructure',{c:H.colors.fg});
              R(g,60,50,300,240,{f:'#8a4b32',o:0.5,s:H.colors.line2});
              var rnd = function(i){ var x = Math.sin(i*78.233)*43758.5453; return x-Math.floor(x); };
              for (var i2=0;i2<60;i2++){ var x = 70+rnd(i2)*280, y = 60+rnd(i2+100)*220; Ci(g,x,y,6+rnd(i2+7)*5,'#c4835e',null,1,{o:0.9}); }
              var np = Math.round(por*1.6); for (var j=0;j<np;j++){ Ci(g,70+rnd(j+300)*280,60+rnd(j+500)*220,2+rnd(j+9)*4,'#0f141d'); }
              T(g,60,306,'grains + glassy (vitrified) bond + pores',{s:11,c:H.colors.muted});
              var ox3 = 420; T(g,ox3,70,'Firing at '+v+' °C',{c:H.colors.c2,s:14});
              bar(g,ox3,110,240,18,por/30,H.colors.c1,'Porosity ≈ '+H.fmt(por)+' %');
              bar(g,ox3,160,240,18,str/65,H.colors.c3,'Compressive strength ≈ '+H.fmt(str)+' MPa');
              T(g,ox3,210,'Higher firing → more glassy phase,',{s:12,c:H.colors.fg2}); T(g,ox3,228,'lower porosity, less water absorption,',{s:12,c:H.colors.fg2}); T(g,ox3,246,'better durability (salt attack, frost).',{s:12,c:H.colors.fg2});
              ro.innerHTML = 'Bricks: excellent compression, fire resistance, thermal mass; brittle, weak in tension → used in walls/arches, not beams.';
            }
          }
          build();
        }},
        formula:'<div class="eq"><span class="e">σ<sub>surface</sub> = <span class="v1">σ<sub>bending</sub></span> − <span class="v5">σ<sub>residual comp.</sub></span></span><span class="e">C₃S + H₂O → <span class="v3">C–S–H</span> + Ca(OH)₂</span></div><ul class="vars"><li><b class="v1">σ<sub>b</sub></b> applied tensile bending stress at surface</li><li><b class="v5">σ<sub>r</sub></b> residual surface compression from toughening (quench)</li><li><b class="v3">C–S–H</b> calcium silicate hydrate gel = the "glue" of concrete</li></ul>',
        trap:'<b>Trap:</b> cement does not "dry" to harden — it <i>hydrates</i> (chemical reaction with water). Letting it dry out early stops strength gain. And toughened glass cannot be cut or drilled after toughening.',
        check:{ q:'Annealed glass has a tensile strength of 50 MPa. Toughened glass of the same composition has a residual surface compression of 100 MPa. A wind load produces a surface bending stress of 120 MPa.<br>Determine whether each glass would fail, and explain the processing that produces toughened glass. (4 marks)',
          marks:4,
          steps:['Annealed: surface tension = 120 MPa &gt; 50 MPa → <b>fails</b>.','Toughened: net surface stress = 120 − 100 = 20 MPa tension &lt; 50 MPa → <b>survives</b>.','Processing: glass heated to ~620 °C then surfaces quenched with air jets; surfaces solidify first, the core cools and contracts later, pulling the surface into compression (core in tension).','So any surface flaw is held closed until the compressive layer is overcome.'],
          criteria:[['Correct conclusion for annealed glass',1],['Calculates net 20 MPa and correct conclusion for toughened',1],['Describes heat and rapid surface quench',1],['Explains residual compression in surface / tension in core',1]] } },

      { id:'e1b-t2-3', title:'Timber: a natural composite (anisotropy)',
        syllabus:'composites — timber; explain the special properties produced by composite materials',
        intuition:'<p>Timber is a natural fibre composite: long cellulose fibres (tube-like cells) bonded by a lignin matrix, all running along the trunk. Like a bundle of straws glued together, it is strong and stiff <b>along the grain</b> but weak across it, where you are only pulling the glue apart.</p>',
        visual:{ init:function(root,H){
          var st = stage(root,H,720,340), g = st.g; var c = H.controls(root);
          var th = H.slider(c,{label:'Load angle to grain <span class="v4">θ</span>',min:0,max:90,step:1,value:30,unit:'°',color:H.colors.c4,onInput:draw});
          var ro = H.readout(root); var s0 = 40, s90 = 4;
          function hk(t){ var s = Math.sin(t*D2R), c2 = Math.cos(t*D2R); return s0*s90/(s0*s*s+s90*c2*c2); }
          function draw(){
            H.clear(g); var t = th.value, sv = hk(t);
            // block with grain
            var cx = 150, cy = 170; var gb = H.svgEl(g,'g',{transform:'rotate('+(-t)+' '+cx+' '+cy+')'});
            R(gb,cx-110,cy-60,220,120,{f:'#7a5532',s:'#b08050',w:1.5});
            for (var i=0;i<12;i++){ var y = cy-55+i*10; P(gb,'M'+(cx-110)+','+y+' C'+(cx-40)+','+(y+4)+' '+(cx+40)+','+(y-4)+' '+(cx+110)+','+y,null,'#c9965f',1); }
            T(gb,cx-30,cy-66,'grain direction',{s:11,c:'#c9965f'});
            H.arrow(g,cx-180,cy,cx-128,cy,H.colors.tension,3); H.arrow(g,cx+128,cy,cx+180,cy,H.colors.tension,3);
            T(g,cx-180,cy-12,'F',{c:H.colors.tension,w:700}); T(g,cx+20,cy+100,'θ = '+t+'°',{c:H.colors.c4,s:14,a:'middle'});
            // cell inset
            var ix = 40, iy = 270; T(g,ix,iy-6,'cell structure (end grain):',{s:11,c:H.colors.muted});
            for (var q=0;q<10;q++) for (var r=0;r<2;r++){ var hx = ix+q*17+(r%2)*8, hy = iy+10+r*14; P(g,'M'+(hx-7)+','+hy+' l3.5,-6 l7,0 l3.5,6 l-3.5,6 l-7,0 z',null,'#c9965f',1); }
            // Hankinson plot
            var ox = 400, oy = 290, W = 280, Hh = 220; L(g,ox,oy,ox+W,oy,H.colors.line2); L(g,ox,oy,ox,oy-Hh,H.colors.line2);
            T(g,ox,40,'Strength vs grain angle (Hankinson)',{c:H.colors.fg});
            var X = function(a){ return ox+a/90*W; }, Y = function(s){ return oy-s/45*Hh; };
            var pts = []; for (var a=0;a<=90;a+=1) pts.push(X(a)+','+Y(hk(a))); P(g,'M'+pts.join(' L'),null,H.colors.c3,2.2);
            [0,30,60,90].forEach(function(a){ T(g,X(a),oy+15,a+'°',{a:'middle',s:10,c:H.colors.muted}); }); [0,20,40].forEach(function(s){ T(g,ox-6,Y(s)+4,s,{a:'end',s:10,c:H.colors.muted}); });
            T(g,ox-34,oy-Hh-6,'σ_θ (MPa)',{s:11,c:H.colors.c3});
            Ci(g,X(t),Y(sv),6,H.colors.c5); T(g,X(t)+8,Y(sv)-8,H.fmt(sv)+' MPa',{c:H.colors.c5});
            ro.innerHTML = 'σ<sub>θ</sub> = σ<sub>0</sub>σ<sub>90</sub>/(σ<sub>0</sub>sin²θ + σ<sub>90</sub>cos²θ) = <b>'+H.fmt(sv)+' MPa</b> (σ<sub>0</sub> = 40, σ<sub>90</sub> = 4 MPa). Engineered timber (glulam, LVL, plywood, CLT) cross-laminates layers to reduce anisotropy and defects.';
          }
          draw();
        }},
        formula:'<div class="eq"><span class="e"><span class="v3">σ<sub>θ</sub></span> = <span class="frac"><span>σ<sub>0</sub>σ<sub>90</sub></span><span>σ<sub>0</sub>sin²<span class="v4">θ</span> + σ<sub>90</sub>cos²<span class="v4">θ</span></span></span></span></div><ul class="vars"><li><b class="v3">σ<sub>θ</sub></b> strength at angle θ to grain (MPa)</li><li><b>σ<sub>0</sub></b> strength parallel to grain</li><li><b>σ<sub>90</sub></b> strength perpendicular to grain</li><li><b class="v4">θ</b> angle between load and grain</li></ul>',
        trap:'<b>Trap:</b> say timber is <i>anisotropic</i> because of its aligned cellulose fibres in a lignin matrix — not just "it has grain". Seasoning (lowering moisture content) increases strength and stiffness and reduces shrinkage/warping in service.',
        check:{ q:'A hardwood has a tensile strength of 40 MPa parallel to the grain and 4 MPa perpendicular to the grain. A joint loads the timber at 30° to the grain.<br>(a) Calculate the strength at 30° using Hankinson’s formula. (2 marks)<br>(b) Explain how glued-laminated (glulam) timber improves on solid timber for a long-span beam. (2 marks)',
          marks:4,
          steps:['sin²30° = 0.25, cos²30° = 0.75','σ<sub>30</sub> = (40×4)/(40×0.25 + 4×0.75) = 160/13 = <b>12.3 MPa</b> (less than a third of σ<sub>0</sub>)','Glulam: dried, graded laminates glued with grain along the beam, so defects (knots) are dispersed and the highest-grade laminates can be placed in the high-stress outer fibres.','Result: larger, longer, more uniform and dimensionally stable members than solid sawn timber.'],
          criteria:[['Correct substitution of trig values',1],['σ ≈ 12.3 MPa with unit',1],['Describes glulam structure (laminates glued, grain aligned)',1],['Explains improved properties (defects dispersed, size, stability)',1]] } },

      { id:'e1b-t2-4', title:'Reinforced, pre- & post-tensioned concrete',
        syllabus:'concrete (reinforced, pre- and post-tensioned) — compare simple reinforced, pre-tensioned and post-tensioned structures',
        intuition:'<p>Concrete is great in compression, terrible in tension. <b>Reinforced</b> concrete puts passive steel where tension will be and lets the concrete crack. <b>Prestressed</b> concrete squeezes the beam first (with tensioned tendons) so that under load the bottom only loses some of its compression instead of going into tension.</p>',
        visual:{ init:function(root,H){
          var st = stage(root,H,720,360), g = st.g; var c = H.controls(root);
          var typ = H.toggle(c,{label:'Beam type',options:[{value:'rc',label:'Reinforced'},{value:'pre',label:'Pre-tensioned'},{value:'post',label:'Post-tensioned'}],value:'pre',onChange:draw});
          var M = H.slider(c,{label:'Applied moment <span class="v2">M</span>',min:0,max:400,step:10,value:270,unit:'kNm',color:H.colors.c2,onInput:draw});
          var ro = H.readout(root); var A = 0.18, Z = 0.018, Pf = 1800;
          function draw(){
            H.clear(g); var t = typ.value, m = M.value, e = t==='pre'?0.1:(t==='post'?0.12:0), Pp = t==='rc'?0:Pf;
            var bx = 40, by = 90, bw = 380, bh = 70;
            R(g,bx,by,bw,bh,{f:'#5c6573',s:H.colors.fg2});
            for (var i=0;i<13;i++) H.arrow(g,bx+10+i*30,by-34,bx+10+i*30,by-3,H.colors.c2,1.5);
            L(g,bx,by-34,bx+bw,by-34,H.colors.c2,1.5); T(g,bx+bw-50,by-40,'load',{c:H.colors.c2,s:11});
            H.pinSupport(g,bx+10,by+bh); H.rollerSupport(g,bx+bw-10,by+bh);
            var ty = by+bh/2+e/0.3*bh;
            if (t==='rc'){ L(g,bx+4,by+bh-10,bx+bw-4,by+bh-10,H.colors.tension,4); for (var k=0;k<9;k++){ var cxk = bx+120+k*16; if (m>60) L(g,cxk,by+bh,cxk,by+bh-Math.min(48,m/7),H.colors.bad,1.2); } T(g,bx,by+bh+46,'steel bars passive; concrete cracks in tension zone',{s:11,c:H.colors.muted}); }
            else if (t==='pre'){ L(g,bx,ty,bx+bw,ty,H.colors.tension,3); H.arrow(g,bx+40,by+bh+30,bx+4,by+bh+30,H.colors.tension,2); T(g,bx+44,by+bh+34,'strands tensioned in bed BEFORE casting, released → bond transfers P',{s:11,c:H.colors.fg2}); }
            else { P(g,'M'+(bx+4)+','+(by+bh/2)+' Q'+(bx+bw/2)+','+(by+bh+0.24/0.3*bh*1.0)+' '+(bx+bw-4)+','+(by+bh/2),null,H.colors.tension,3); P(g,'M'+(bx+4)+','+(by+bh/2-4)+' Q'+(bx+bw/2)+','+(by+bh+0.24/0.3*bh-4)+' '+(bx+bw-4)+','+(by+bh/2-4),null,H.colors.muted,1,{d:'3 3'}); R(g,bx-8,by+bh/2-10,8,20,{f:H.colors.fg2}); R(g,bx+bw,by+bh/2-10,8,20,{f:H.colors.fg2}); T(g,bx+30,by+bh+46,'tendon in draped duct, jacked AFTER concrete hardens, anchored at ends',{s:11,c:H.colors.fg2}); }
            // stresses (MPa) tension +
            var pa = -Pp/A/1000, pe = Pp*e/Z/1000, mz = m/Z/1000;
            var top = pa + pe - mz, bot = pa - pe + mz;
            var sx = 520, sy = 70, sh = 180, sc = 3.2;
            T(g,sx-60,48,'Midspan stress (MPa)',{c:H.colors.fg});
            L(g,sx,sy,sx,sy+sh,H.colors.line2,1); R(g,sx-90,sy,30,sh,{f:'#5c6573'}); T(g,sx-98,sy+sh+18,'section',{s:10,c:H.colors.muted});
            var tp = sx+top*sc, bp = sx+bot*sc;
            if (t==='rc'){ var topc = -m/Z/1000*1.5; var na = sy+sh*0.35; P(g,'M'+sx+','+sy+' L'+(sx+topc*sc*0.9)+','+sy+' L'+sx+','+na+' Z',H.colors.compression,H.colors.compression,1,{o:0.6}); H.arrow(g,sx,sy+sh-14,sx+Math.min(150,m/2.2),sy+sh-14,H.colors.tension,3); T(g,sx+6,sy+sh+18,'T = M/(0.9d) = '+H.fmt(m/0.495)+' kN',{s:11,c:H.colors.tension}); T(g,sx+6,na+14,'cracked (concrete ignored)',{s:10,c:H.colors.muted}); top = topc; bot = NaN; }
            else { P(g,'M'+sx+','+sy+' L'+tp+','+sy+' L'+bp+','+(sy+sh)+' L'+sx+','+(sy+sh)+' Z',(top+bot)/2<0?H.colors.compression:H.colors.tension,null,1,{o:0.5}); P(g,'M'+tp+','+sy+' L'+bp+','+(sy+sh),null,H.colors.fg,1.5); T(g,tp+(top<0?-6:6),sy-6,H.fmt(top),{a:top<0?'end':'start',c:top<0?H.colors.compression:H.colors.tension,s:12,w:600}); T(g,bp+(bot<0?-6:6),sy+sh+16,H.fmt(bot),{a:bot<0?'end':'start',c:bot<0?H.colors.compression:H.colors.tension,s:12,w:600}); }
            T(g,sx-60,sy+sh+48,'red = compression, blue = tension',{s:11,c:H.colors.muted});
            var rows = {rc:'RC: tension carried by steel after concrete cracks; cheap, cast in situ, heavier/shallower spans.',pre:'Pre-tensioned: factory precast (bridge planks, hollow-core); straight strands, bond transfer, mass production.',post:'Post-tensioned: on site, draped tendons in ducts, grouted; long spans, slabs, segmental bridges.'};
            ro.innerHTML = (t==='rc'?'':'σ = −P/A ± Pe/Z ∓ M/Z : top = <b>'+H.fmt(top)+'</b>, bottom = <b>'+H.fmt(bot)+' MPa</b> (+ tension). ')+rows[t];
          }
          draw();
        }},
        formula:'<div class="eq"><span class="e">σ = −<span class="frac"><span><span class="v1">P</span></span><span>A</span></span> ± <span class="frac"><span><span class="v1">P</span><span class="v3">e</span></span><span>Z</span></span> ∓ <span class="frac"><span><span class="v2">M</span></span><span>Z</span></span></span><span class="e">σ = <span class="frac"><span><span class="v2">M</span>y</span><span>I</span></span>, Z = <span class="frac"><span>I</span><span>y</span></span></span></div><ul class="vars"><li><b class="v1">P</b> prestress force (kN)</li><li><b class="v3">e</b> tendon eccentricity below centroid (m)</li><li><b class="v2">M</b> applied bending moment (kNm)</li><li><b>Z</b> section modulus (m³), A area (m²)</li></ul><table class="crit"><tr><th></th><th>Reinforced</th><th>Pre-tensioned</th><th>Post-tensioned</th></tr><tr><td>Steel stressed?</td><td>No (passive)</td><td>Yes, before casting</td><td>Yes, after hardening</td></tr><tr><td>Force transfer</td><td>bond</td><td>bond</td><td>end anchorages (+ grout)</td></tr><tr><td>Tendon profile</td><td>—</td><td>straight</td><td>curved/draped</td></tr><tr><td>Cracking in service</td><td>yes (controlled)</td><td>little/none</td><td>little/none</td></tr></table>',
        trap:'<b>Trap:</b> in RC the steel does nothing until the concrete cracks and strains; in prestressed the steel is <i>actively</i> stretched. Pre- vs post- is about <i>when</i> the tendon is tensioned relative to casting — not where the beam is used.',
        check:{ q:'A pre-tensioned beam has a 300 mm × 600 mm rectangular section (A = 0.18 m², Z = 0.018 m³). The prestress force is 1800 kN at an eccentricity of 100 mm below the centroid. The midspan service moment is 270 kNm.<br>Calculate the top and bottom fibre stresses at midspan and comment on cracking. (5 marks)',
          marks:5,
          steps:['P/A = 1800/0.18 = 10 000 kPa = 10 MPa (compression)','Pe/Z = 1800 × 0.1 / 0.018 = 10 MPa; M/Z = 270/0.018 = 15 MPa','Top: −10 + 10 − 15 = <b>−15 MPa</b> (15 MPa compression)','Bottom: −10 − 10 + 15 = <b>−5 MPa</b> (5 MPa compression)','Whole section stays in compression → no tensile cracking; an equivalent RC beam would crack on its bottom face.'],
          criteria:[['Correct P/A',1],['Correct Pe/Z and M/Z',1],['Correct top fibre stress with sense',1],['Correct bottom fibre stress with sense',1],['Valid comment on cracking',1]],
          visual:{ init:function(root,H){ var s = H.svg(root,560,170); R(s,0,0,560,170,{f:BG}); var g = H.svgEl(s,'g'); var x = 60; T(g,20,22,'Superposition (MPa, compression = red)',{c:H.colors.fg});
            [['P/A',[-10,-10]],['Pe/Z',[10,-10]],['M/Z',[-15,15]],['Total',[-15,-5]]].forEach(function(d,i){ var cx = x+i*130, y0 = 40, h = 100, sc = 3; L(g,cx,y0,cx,y0+h,H.colors.line2,1); var a = d[1][0], b = d[1][1]; P(g,'M'+cx+','+y0+' L'+(cx+a*sc)+','+y0+' L'+(cx+b*sc)+','+(y0+h)+' L'+cx+','+(y0+h)+' Z',H.colors.compression,null,1,{o:0.45}); T(g,cx+a*sc,y0-4,a,{a:'middle',s:11,c:a<0?H.colors.compression:H.colors.tension}); T(g,cx+b*sc,y0+h+14,b,{a:'middle',s:11,c:b<0?H.colors.compression:H.colors.tension}); T(g,cx-10,y0+h+30,d[0],{s:12,c:H.colors.fg2}); if (i<3) T(g,cx+62,y0+h/2,i<2?'+':'=',{s:18,c:H.colors.fg}); }); } } } },

      { id:'e1b-t2-5', title:'Asphalt, laminates & geotextiles',
        syllabus:'asphalt paved surface; laminates; geotextiles — explain the special properties produced by composite materials',
        intuition:'<p>A composite combines a <b>reinforcement</b> (fibres, particles, aggregate) with a <b>matrix</b> (resin, bitumen) so the result has properties neither has alone. Asphalt is stone aggregate glued by bitumen; laminates stack fibre plies in chosen directions; geotextiles are polymer fabrics that separate, filter, drain and reinforce soil.</p>',
        visual:{ init:function(root,H){
          var st = stage(root,H,720,330), g = st.g; var c = H.controls(root);
          var typ = H.toggle(c,{label:'Composite',options:[{value:'as',label:'Asphalt pavement'},{value:'la',label:'Laminate (FRP)'},{value:'ge',label:'Geotextile'}],value:'la',onChange:build});
          var box = H.el('div',{'class':'controls'},root); var ro = H.readout(root); var sl;
          function build(){ H.clear(box); var t = typ.value;
            if (t==='la') sl = H.slider(box,{label:'Fibre volume fraction <span class="v1">V<sub>f</sub></span>',min:0.2,max:0.7,step:0.01,value:0.6,color:H.colors.c1,onInput:draw});
            else if (t==='as') sl = H.slider(box,{label:'Bitumen content',min:3.5,max:7.5,step:0.1,value:5.2,unit:'%',color:H.colors.c5,onInput:draw});
            else sl = H.slider(box,{label:'Wheel load',min:10,max:100,step:5,value:60,unit:'kN',color:H.colors.c2,onInput:draw});
            draw(); }
          function draw(){ H.clear(g); var t = typ.value, v = sl.value;
            if (t==='la'){
              var Ef = 230, Em = 3.5, Ec = v*Ef+(1-v)*Em, Et = 1/(v/Ef+(1-v)/Em);
              T(g,40,34,'Carbon-fibre / epoxy laminate (plies 0°/90°/±45°)',{c:H.colors.fg});
              var angles = [0,90,45,-45,0];
              angles.forEach(function(a,i){ var y = 60+i*42, gg = H.svgEl(g,'g'); R(gg,60,y,300,32,{f:'#2a3446',s:H.colors.line2}); var cp = H.svgEl(gg,'clipPath',{id:'e1bclip'+i}); R(cp,60,y,300,32); var lines = H.svgEl(gg,'g',{'clip-path':'url(#e1bclip'+i+')'}); var n = Math.round(10+v*30);
                for (var k=-20;k<n+20;k++){ var x = 60+k*300/n; if (a===0) L(lines,60,y+3+(k%8)*3.6,360,y+3+(k%8)*3.6,H.colors.c1,1.4); else if (a===90) L(lines,x,y,x,y+32,H.colors.c1,1.4); else L(lines,x,y,x+(a>0?32:-32),y+32,H.colors.c1,1.4); }
                T(g,370,y+21,a+'°',{c:H.colors.c1}); });
              var ox = 430; T(g,ox,80,'Rule of mixtures',{c:H.colors.fg,s:13});
              bar(g,ox,110,240,18,Ec/170,H.colors.c1,'E along fibres ≈ '+H.fmt(Ec)+' GPa');
              bar(g,ox,160,240,18,Et/170,H.colors.c4,'E across fibres ≈ '+H.fmt(Et)+' GPa');
              T(g,ox,210,'Uses: FRP bridge decks, strengthening',{s:12,c:H.colors.fg2}); T(g,ox,228,'wraps for columns/beams; plywood &',{s:12,c:H.colors.fg2}); T(g,ox,246,'CLT are timber laminates.',{s:12,c:H.colors.fg2});
              ro.innerHTML = 'E<sub>c</sub> = <span class="v1">V<sub>f</sub></span>E<sub>f</sub> + (1−<span class="v1">V<sub>f</sub></span>)E<sub>m</sub> = '+v.toFixed(2)+'×230 + '+(1-v).toFixed(2)+'×3.5 = <b>'+H.fmt(Ec)+' GPa</b>. Stacking plies at different angles makes the laminate quasi-isotropic.';
            } else if (t==='as'){
              var layers = [['Asphalt wearing course (aggregate + bitumen)',40,'#2b2b2b'],['Asphalt base',50,'#3a3a3a'],['Crushed rock base course',70,'#7d7363'],['Sub-base',50,'#8f8068'],['Subgrade (natural soil)',60,'#6b553b']];
              var y = 60; layers.forEach(function(l,i){ R(g,40,y,360,l[1],{f:l[2],s:H.colors.line2}); T(g,410,y+l[1]/2+4,l[0],{s:11,c:H.colors.fg2}); y += l[1]; });
              var rnd = function(i){ var x = Math.sin(i*45.164)*43758.5453; return x-Math.floor(x); };
              for (var k=0;k<70;k++) Ci(g,46+rnd(k)*348,64+rnd(k+90)*84,2+rnd(k+4)*4,'#9aa0a8',null,1,{o:0.8});
              P(g,'M220,60 L140,330 M220,60 L300,330',null,H.colors.c2,1.2,{d:'5 4'}); H.arrow(g,220,20,220,57,H.colors.c2,3); T(g,228,34,'wheel load spreads',{c:H.colors.c2,s:11});
              var opt = 5.2, dev = Math.abs(v-opt), qual = v<opt-0.8?'Too lean: dry, ravels, cracks (brittle)':v>opt+0.8?'Too rich: bleeds, ruts in heat (soft)':'Near optimum: durable, flexible';
              T(g,410,46,'Bitumen '+v.toFixed(1)+'% — '+qual,{s:12,c:dev>0.8?H.colors.bad:H.colors.good,w:600});
              ro.innerHTML = 'Asphalt = particulate composite: graded aggregate carries load in compression (interlock), bitumen binds and waterproofs. Visco-elastic: flexible, quiet, recyclable (RAP), but softens when hot. Optimum binder ≈ 5 % here.';
            } else {
              R(g,40,60,640,60,{f:'#7d7363'}); T(g,50,80,'Aggregate / road base',{s:11,c:'#fff'});
              R(g,40,120,640,6,{f:H.colors.c3}); T(g,50,140,'Geotextile (woven/non-woven polypropylene or polyester)',{s:11,c:H.colors.c3});
              R(g,40,126,640,150,{f:'#6b553b'}); T(g,50,268,'Soft clay subgrade',{s:11,c:'#ddd'});
              var spread = 60+v*0.6, def = v*0.25;
              P(g,'M360,60 L'+(360-spread)+',123 M360,60 L'+(360+spread)+',123',null,H.colors.c2,1.2,{d:'5 4'});
              P(g,'M'+(360-spread*1.6)+',123 Q360,'+(123+def*2)+' '+(360+spread*1.6)+',123',null,H.colors.tension,3);
              H.arrow(g,360,18,360,57,H.colors.c2,3); T(g,368,32,v+' kN',{c:H.colors.c2});
              H.arrow(g,360-spread*1.2,128+def,360-spread*1.6-30,124,H.colors.tension,2); H.arrow(g,360+spread*1.2,128+def,360+spread*1.6+30,124,H.colors.tension,2);
              T(g,470,190,'membrane tension (blue)',{s:11,c:H.colors.tension});
              ro.innerHTML = 'Geotextile functions: <b>separation</b> (stops aggregate punching into clay), <b>filtration</b>, <b>drainage</b>, <b>reinforcement</b> (membrane tension spreads load). Used in roads, embankments, retaining walls, erosion control.';
            }
          }
          build();
        }},
        formula:'<div class="eq"><span class="e">E<sub>c</sub> = <span class="v1">V<sub>f</sub></span>E<sub>f</sub> + (1 − <span class="v1">V<sub>f</sub></span>)E<sub>m</sub></span></div><ul class="vars"><li><b class="v1">V<sub>f</sub></b> fibre volume fraction</li><li><b>E<sub>f</sub>, E<sub>m</sub></b> modulus of fibre, matrix</li></ul><table class="crit"><tr><th>Composite</th><th>Reinforcement + matrix</th><th>Special property</th></tr><tr><td>Asphalt</td><td>aggregate + bitumen</td><td>flexible, waterproof, skid-resistant, recyclable</td></tr><tr><td>Laminates (FRP, plywood)</td><td>fibre/veneer plies + resin</td><td>high specific strength, tailored directional stiffness</td></tr><tr><td>Geotextiles</td><td>polymer fabric in soil</td><td>separation, filtration, drainage, tensile reinforcement</td></tr></table>',
        trap:'<b>Trap:</b> name <i>both</i> phases and the property they create together. A laminate is strong along its fibres only — the rule of mixtures gives the <i>longitudinal</i> modulus, not the transverse one.',
        check:{ q:'A CFRP strip used to strengthen a concrete beam has 60 % carbon fibre (E = 230 GPa) in epoxy (E = 3.5 GPa).<br>(a) Calculate the longitudinal modulus of the strip. (2 marks)<br>(b) Explain why a geotextile is placed between a soft clay subgrade and a crushed-rock base. (2 marks)',
          marks:4,
          steps:['E<sub>c</sub> = 0.6 × 230 + 0.4 × 3.5 = 138 + 1.4','E<sub>c</sub> ≈ <b>139 GPa</b> (along the fibres)','Separation: stops the rock base punching into the clay and clay fines pumping up into the base, preserving base thickness/strength.','Reinforcement/filtration: fabric in tension spreads wheel loads and lets water drain while retaining soil — reducing rutting.'],
          criteria:[['Correct substitution in rule of mixtures',1],['Correct answer ≈ 139 GPa',1],['States separation function',1],['States a second function (reinforcement/filtration/drainage) with effect',1]] } }
      ]},

    /* =================== TOPIC 3: corrosion & recycling =================== */
    { id:'e1b-t3', title:'Corrosion & Recyclability',
      iq:'Focus: How significant is corrosion in civil structures, how are they protected, and how are materials recycled?',
      points:[
      { id:'e1b-t3-1', title:'Corrosive environments: dry, wet & stress corrosion',
        syllabus:'corrosion; corrosive environments; dry corrosion, wet corrosion, stress corrosion — evaluate the significance of corrosion problems in civil structures',
        intuition:'<p>Corrosion is metal returning to its oxide. <b>Dry</b> corrosion is direct oxidation at high temperature. <b>Wet</b> corrosion needs an electrolyte: part of the surface becomes an anode (metal dissolves) and part a cathode (oxygen is reduced). <b>Stress</b> corrosion is tensile stress + corrosive environment together causing sudden cracking.</p>',
        visual:{ init:function(root,H){
          var st = stage(root,H,720,330), g = st.g; var c = H.controls(root);
          var typ = H.toggle(c,{label:'Type',options:[{value:'w',label:'Wet (droplet cell)'},{value:'d',label:'Dry oxidation'},{value:'s',label:'Stress corrosion'}],value:'w',onChange:draw});
          var sl = H.slider(c,{label:'Severity (Cl⁻ / temperature / stress)',min:0,max:1,step:0.01,value:0.5,color:H.colors.c2,onInput:draw});
          var ro = H.readout(root); var ions = []; for (var i=0;i<14;i++) ions.push({p:Math.random(),side:i%2});
          var tt = 0;
          function draw(){
            H.clear(g); var t = typ.value, v = sl.value;
            if (t==='w'){
              R(g,40,220,640,60,{f:'#6b7380'}); T(g,50,300,'steel',{c:H.colors.fg2});
              P(g,'M140,220 Q140,90 360,90 Q580,90 580,220 Z','#2c5f8a',null,1,{o:0.55}); T(g,300,110,'water droplet (electrolyte)',{s:11,c:'#cde'});
              R(g,300,214,120,10,{f:'#b5541e'}); T(g,320,250,'ANODE (low O₂)',{c:H.colors.c2,s:12,w:700}); T(g,300,268,'Fe → Fe²⁺ + 2e⁻',{c:H.colors.c2,s:12});
              T(g,150,250,'CATHODE (O₂-rich rim)',{c:H.colors.c1,s:12,w:700}); T(g,150,268,'O₂ + 2H₂O + 4e⁻ → 4OH⁻',{c:H.colors.c1,s:12});
              T(g,470,250,'CATHODE',{c:H.colors.c1,s:12,w:700});
              for (var k=0;k<3;k++){ var ex = 300-((tt*60+k*40)%120); H.arrow(g,ex+10,236,ex-8,236,H.colors.c5,1.5); var ex2 = 420+((tt*60+k*40)%120); H.arrow(g,ex2-10,236,ex2+8,236,H.colors.c5,1.5); }
              T(g,250,290,'e⁻ flow through metal',{s:11,c:H.colors.c5});
              ions.forEach(function(o,i){ var p = (o.p+tt*0.15*(0.5+v))%1; var x = o.side? 360-p*170 : 360+p*170, y = 205-Math.sin(p*Math.PI)*70; Ci(g,x,y,4,o.side?H.colors.c2:H.colors.c1); });
              T(g,190,150,'OH⁻',{c:H.colors.c1,s:11}); T(g,350,180,'Fe²⁺',{c:H.colors.c2,s:11}); T(g,250,180,'→ Fe(OH)₂ → rust',{c:'#d27a3e',s:11});
              ro.innerHTML = 'Differential aeration cell. Rate ↑ with chloride (sea spray, de-icing salts), wetting/drying, acidity, temperature. Severity '+Math.round(v*100)+'%: section loss ≈ '+H.fmt(0.02+v*0.3)+' mm/yr (illustrative).';
            } else if (t==='d'){
              var T0 = 200+v*800, kp = Math.exp(-6000/(T0+273))*4000, x = Math.sqrt(kp*10);
              R(g,60,180,300,100,{f:'#6b7380'}); R(g,60,180-Math.min(90,x*8),300,Math.min(90,x*8),{f:'#3b2b26',s:'#b5541e'});
              T(g,70,170-Math.min(90,x*8),'oxide scale (FeO/Fe₃O₄/Fe₂O₃)',{s:11,c:'#e0a070'});
              H.arrow(g,200,40,200,80,H.colors.c1,2); T(g,208,58,'O₂ (gas, no electrolyte)',{c:H.colors.c1,s:11});
              var ox = 420, oy = 280, W = 260, Hh = 200; L(g,ox,oy,ox+W,oy,H.colors.line2); L(g,ox,oy,ox,oy-Hh,H.colors.line2); T(g,ox,60,'Scale thickness vs time (parabolic)',{c:H.colors.fg});
              var pts=[]; for (var tm=0; tm<=10; tm+=0.2) pts.push((ox+tm/10*W)+','+(oy-Math.min(Hh,Math.sqrt(kp*tm)*20))); P(g,'M'+pts.join(' L'),null,H.colors.c2,2);
              T(g,ox+W-30,oy+16,'time',{s:11,c:H.colors.muted}); T(g,ox+6,oy-Hh+12,'x',{s:12,c:H.colors.c2});
              ro.innerHTML = 'Dry corrosion at '+Math.round(T0)+' °C: x² = kt (protective scale slows further attack). Relevant to fire-exposed steel, furnaces, hot exhausts — minor for most civil structures at ambient temperature.';
            } else {
              R(g,60,120,420,80,{f:'#6b7380',s:H.colors.fg2});
              for (var j=0;j<5;j++){ H.arrow(g,58,140+j*15,20,140+j*15,H.colors.tension,2); H.arrow(g,482,140+j*15,520,140+j*15,H.colors.tension,2); }
              var n = Math.round(1+v*6);
              for (var q=0;q<n;q++){ var x0 = 120+q*55, d = 20+v*50*((q%3)+1)/3; P(g,'M'+x0+',120 l4,'+d*0.4+' l-6,'+d*0.3+' l5,'+d*0.3+' M'+(x0+4)+','+(120+d*0.4)+' l10,'+d*0.25,null,H.colors.bad,1.5); }
              T(g,60,110,'surface in Cl⁻ / moist environment',{s:11,c:H.colors.c1});
              T(g,60,230,'Branching intergranular/transgranular cracks perpendicular to tensile stress',{s:12,c:H.colors.fg2});
              T(g,60,256,'Examples: prestressing tendons, high-strength bolts, stainless steel in pools,',{s:11,c:H.colors.muted}); T(g,60,272,'cables of suspension bridges.',{s:11,c:H.colors.muted});
              ro.innerHTML = 'SCC needs all three: <b>susceptible material + sustained tensile stress + specific environment</b>. Little visible rust → sudden brittle failure. Stress level '+Math.round(v*100)+'% of yield.';
            }
          }
          draw(); H.loop(root,function(t2,dt){ if (typ.value==='w'){ tt += dt; draw(); } });
        }},
        formula:'<div class="eq"><span class="e"><span class="v2">anode:</span> Fe → Fe²⁺ + 2e⁻</span><span class="e"><span class="v1">cathode:</span> O₂ + 2H₂O + 4e⁻ → 4OH⁻</span><span class="e">Fe²⁺ + 2OH⁻ → Fe(OH)₂ → Fe₂O₃·xH₂O</span></div><ul class="vars"><li><b class="v2">anode</b> metal is oxidised (lost)</li><li><b class="v1">cathode</b> oxygen reduced; metal protected</li><li><b class="v5">e⁻</b> electrons travel through the metal</li><li><b>electrolyte</b> water/salt carries ions</li></ul>',
        trap:'<b>Trap:</b> in a water droplet the metal corrodes at the <i>centre</i> (low oxygen = anode), not at the edge where rust appears. Rust (iron oxide) also occupies ~2–6× the volume of steel — that is what spalls concrete cover off rebar.',
        check:{ q:'Steel reinforcement in a seaside concrete car park is corroding and the concrete is spalling.<br>(a) Write the anode and cathode half-equations for this wet corrosion. (2 marks)<br>(b) Explain why corrosion of the reinforcement causes the concrete to crack, and evaluate the significance for the structure. (2 marks)',
          marks:4,
          steps:['Anode: Fe → Fe²⁺ + 2e⁻','Cathode: O₂ + 2H₂O + 4e⁻ → 4OH⁻ (chlorides from sea spray break down the passive film)','Rust products have a much larger volume than the steel consumed → internal expansive pressure → tensile cracking and spalling of the cover.','Significance: loss of bar area and bond reduces load capacity; cracks admit more water and chloride, accelerating damage → safety risk and costly repair.'],
          criteria:[['Correct anode equation',1],['Correct cathode equation',1],['Explains expansive rust → tensile cracking',1],['Evaluates structural significance',1]] } },

      { id:'e1b-t3-2', title:'Galvanic corrosion: dissimilar metals',
        syllabus:'galvanic corrosion — evaluate the significance of corrosion problems in civil structures',
        intuition:'<p>When two different metals touch in an electrolyte they form a battery. The more <b>active</b> (anodic) metal in the galvanic series corrodes faster to protect the more <b>noble</b> (cathodic) one. The bigger the potential gap — and the smaller the anode compared with the cathode — the faster the attack.</p>',
        visual:{ init:function(root,H){
          var st = stage(root,H,720,340), g = st.g; var c = H.controls(root);
          var series = [['Magnesium',-1.60],['Zinc',-1.03],['Aluminium',-0.87],['Mild steel',-0.61],['Lead',-0.50],['Brass',-0.36],['Copper',-0.34],['Stainless (passive)',-0.08]];
          var shortN = ['Mg','Zn','Al','Steel','Pb','Brass','Cu','Stainless']; var opts = series.map(function(s,i){ return {value:i,label:shortN[i]}; });
          var mA = H.toggle(c,{label:'Metal A',options:opts,value:3,onChange:draw});
          var mB = H.toggle(c,{label:'Metal B',options:opts,value:6,onChange:draw});
          var ar = H.slider(c,{label:'Cathode : anode area ratio',min:0.1,max:20,step:0.1,value:5,color:H.colors.c6,onInput:draw});
          var ro = H.readout(root);
          function draw(){
            H.clear(g); var a = series[mA.value], b = series[mB.value]; var dE = Math.abs(a[1]-b[1]);
            var anode = a[1]<b[1]?a:b, cath = a[1]<b[1]?b:a;
            // series scale
            var sx = 40, sw = 640, sy = 40; L(g,sx,sy+20,sx+sw,sy+20,H.colors.line2,2); T(g,sx,sy+4,'← active (anodic)',{s:11,c:H.colors.c2}); T(g,sx+sw,sy+4,'noble (cathodic) →',{s:11,c:H.colors.c1,a:'end'});
            var X = function(E){ return sx+(E+1.7)/1.7*sw; };
            series.forEach(function(s,i){ var x = X(s[1]); var hl = (s===a||s===b); Ci(g,x,sy+20,hl?7:4,hl?(s===anode?H.colors.c2:H.colors.c1):H.colors.muted); T(g,x,sy+40+(i%2)*14,s[0].split(' ')[0],{a:'middle',s:10,c:hl?H.colors.fg:H.colors.muted}); });
            T(g,sx,sy+84,'Galvanic series in seawater (V vs SCE, approx.)',{s:10,c:H.colors.muted});
            // cell
            var by = 150; R(g,120,by,480,150,{f:'#2c5f8a',o:0.3,s:H.colors.line2}); T(g,130,by+140,'electrolyte (seawater / damp)',{s:11,c:'#9cc'});
            var aw = 220/(1+ar.value)*1+20, cw = 240-aw+200; if (dE===0){ aw = 200; cw = 200; }
            var ax = 160, cxp = ax+aw+10;
            R(g,ax,by+20,aw,60,{f:dE===0?'#6b7380':'#b5541e',s:H.colors.c2,w:2}); T(g,ax+4,by+16,(dE===0?a[0]:anode[0])+(dE===0?'':' (ANODE)'),{s:12,c:H.colors.c2,w:700});
            R(g,cxp,by+20,580-cxp,60,{f:'#8b939e',s:H.colors.c1,w:2}); T(g,580,by+100,(dE===0?b[0]:cath[0])+(dE===0?'':' (CATHODE)'),{s:12,c:H.colors.c1,w:700,a:'end'});
            if (dE>0){ H.arrow(g,ax+aw/2,by+120,cxp+40,by+120,H.colors.c5,2,{label:'e⁻ (through metal)'}); for (var k=0;k<Math.min(10,Math.round(dE*12)+1);k++) Ci(g,ax+10+k*(aw-20)/10,by+92+((k%2)*8),3,H.colors.c2); }
            var rate = dE*ar.value;
            T(g,680,by-10,'ΔE = '+dE.toFixed(2)+' V',{a:'end',s:14,c:H.colors.c5,w:600});
            ro.innerHTML = dE===0?'Same metal — no galvanic couple.':'<b>'+anode[0]+'</b> corrodes, '+cath[0]+' protected. ΔE = '+dE.toFixed(2)+' V; relative attack ∝ ΔE × (A<sub>c</sub>/A<sub>a</sub>) ≈ <b>'+H.fmt(rate)+'</b>'+(ar.value>3?' — small anode / large cathode: severe!':'')+'. Prevent: avoid dissimilar pairs, insulating washers/gaskets, keep dry, coat the cathode.';
          }
          draw();
        }},
        formula:'<div class="eq"><span class="e">rate ∝ <span class="v5">ΔE</span> × <span class="frac"><span><span class="v1">A<sub>cathode</sub></span></span><span><span class="v2">A<sub>anode</sub></span></span></span></span></div><ul class="vars"><li><b class="v5">ΔE</b> potential difference between metals in the galvanic series (V)</li><li><b class="v1">A<sub>c</sub></b> area of noble (cathodic) metal</li><li><b class="v2">A<sub>a</sub></b> area of active (anodic) metal — it corrodes</li></ul>',
        trap:'<b>Trap:</b> steel bolts in a copper/stainless sheet = small anode, large cathode = rapid bolt failure. The reverse (copper rivets in steel plate) is far less serious. Always state <i>which</i> metal corrodes and why.',
        check:{ q:'A designer proposes mild steel bolts to fix copper flashing on a coastal building.<br>Using the galvanic series (mild steel −0.61 V, copper −0.34 V), evaluate this proposal and recommend a solution. (4 marks)',
          marks:4,
          steps:['Steel is more active (more negative) → steel bolts are the <b>anode</b> and corrode; copper is the cathode. ΔE = 0.27 V.','Coastal salt spray provides a strong electrolyte.','Bolts have small area vs large copper sheet → high current density on the bolts → rapid loss of section and fixing failure.','Recommend copper/bronze fixings (same/near metal), or insulate with nylon washers/sleeves and seal joints; the proposal is unsuitable as given.'],
          criteria:[['Identifies steel as anode with reason',1],['Recognises electrolyte/environment',1],['Explains area ratio effect',1],['Gives appropriate recommendation with judgement',1]] } },

      { id:'e1b-t3-3', title:'Protecting structures against corrosion',
        syllabus:'describe methods used to protect civil structures against corrosion',
        intuition:'<p>Protection works by breaking the corrosion cell: <b>barriers</b> (paint, concrete cover) keep water and oxygen out; <b>sacrificial</b> metals (zinc galvanising, anodes) corrode instead of the steel; <b>impressed current</b> pushes electrons into the steel so it becomes the cathode; and <b>material choice</b> (weathering or stainless steel) builds in resistance.</p>',
        visual:{ init:function(root,H){
          var st = stage(root,H,720,340), g = st.g; var c = H.controls(root);
          var m = H.toggle(c,{label:'Protection',options:[{value:'none',label:'None'},{value:'paint',label:'Paint barrier'},{value:'galv',label:'Hot-dip galvanised'},{value:'sac',label:'Sacrificial anode'},{value:'icc',label:'Impressed current'}],value:'galv',onChange:draw});
          var sc = H.slider(c,{label:'Scratch / coating damage',min:0,max:40,step:1,value:20,unit:'mm',color:H.colors.c4,onInput:draw});
          var ro = H.readout(root);
          function draw(){
            H.clear(g); var mode = m.value, s = sc.value;
            R(g,0,140,720,200,{f:'#1f4a6e',o:0.45}); T(g,10,160,'seawater',{s:11,c:'#9cc'});
            var px = 300, pw = 60, top = 40, bot = 320;
            R(g,px,top,pw,bot-top,{f:'#7b8390',s:H.colors.fg2});
            var coat = mode==='paint'?H.colors.c3:mode==='galv'?'#b8c4cf':null;
            if (coat){ R(g,px-5,top,5,bot-top,{f:coat}); R(g,px+pw,top,5,bot-top,{f:coat}); }
            var sy = 200;
            if (s>0 && coat){ R(g,px+pw,sy,6,s*2,{f:'#1f4a6e'}); }
            var corrodes = mode==='none' || (mode==='paint' && s>0);
            if (corrodes){ var y0 = mode==='none'?150:sy; var h = mode==='none'?160:s*2; for (var i=0;i<Math.round(h/8);i++) Ci(g,px+pw+3,y0+i*8+4,3,'#b5541e'); T(g,px+pw+16,y0+14,mode==='paint'?'rust creeps under paint at scratch':'general corrosion',{s:11,c:'#e0a070'}); }
            if (mode==='galv'){ T(g,px+pw+16,sy+10,s>0?'zinc nearby corrodes instead (sacrificial) — steel still protected':'zinc barrier + sacrificial',{s:11,c:'#cfd8e0'}); }
            if (mode==='sac'){ R(g,px+pw+80,230,30,60,{f:'#b8c4cf',s:H.colors.c2,w:2}); T(g,px+pw+116,262,'Zn/Al/Mg anode (consumed)',{s:11,c:H.colors.c2}); L(g,px+pw,240,px+pw+80,240,H.colors.c5,2); H.arrow(g,px+pw+75,250,px+pw+8,250,H.colors.c5,1.5,{label:'e⁻',dy:14}); }
            if (mode==='icc'){ R(g,500,50,70,40,{f:'#2a3446',s:H.colors.c5}); T(g,508,75,'DC +  −',{s:12,c:H.colors.c5}); P(g,'M570,70 L620,70 L620,260',null,H.colors.c5,2); R(g,610,260,20,50,{f:'#556',s:H.colors.c5}); T(g,560,330,'inert anode',{s:11,c:H.colors.c5}); P(g,'M500,70 L'+(px+pw)+',70 L'+(px+pw)+',90',null,H.colors.c5,2); H.arrow(g,450,60,380,60,H.colors.c5,1.5,{label:'e⁻ into steel'}); }
            T(g,px-10,top-10,'steel pile',{a:'end',s:12,c:H.colors.fg2});
            var ok = !corrodes; T(g,40,60,ok?'Steel protected':'Steel corroding',{s:16,w:700,c:ok?H.colors.good:H.colors.bad});
            var notes = {none:'Bare steel in splash/tidal zone corrodes fastest.',paint:'Barrier only: any break exposes steel (and can undercut paint).',galv:'Zinc coating = barrier + sacrificial; protects small scratches.',sac:'Steel made cathode by attached active metal; anodes replaced periodically.',icc:'External DC supply makes steel cathodic; long-life anodes; for large wharves, bridges, rebar.'};
            ro.innerHTML = notes[mode]+' Also: adequate concrete cover & low w/c (alkaline passivation), weathering steel patina, stainless steel, epoxy-coated rebar, design to shed water.';
          }
          draw();
        }},
        formula:'<div class="eq"><span class="e">Zn → Zn²⁺ + 2e⁻ <span class="v2">(sacrificial anode)</span></span><span class="e">steel = <span class="v1">cathode</span> → no Fe loss</span></div><table class="crit"><tr><th>Method</th><th>Principle</th><th>Example</th></tr><tr><td>Paint / epoxy / wrap</td><td>barrier</td><td>Sydney Harbour Bridge paint system</td></tr><tr><td>Galvanising</td><td>barrier + sacrificial zinc</td><td>guard rails, light poles</td></tr><tr><td>Sacrificial anodes</td><td>cathodic protection</td><td>wharf piles, pipelines</td></tr><tr><td>Impressed current</td><td>cathodic protection (DC)</td><td>bridge decks, marine rebar</td></tr><tr><td>Concrete cover, low w/c</td><td>alkaline passive film + barrier</td><td>all RC members</td></tr></table>',
        trap:'<b>Trap:</b> galvanising is NOT just a paint layer — its key advantage is that zinc is anodic to steel, so it still protects where scratched. Paint only protects while intact.',
        check:{ q:'Compare the protection given by painting and by hot-dip galvanising to a steel handrail on a coastal pedestrian bridge, with reference to what happens when the coating is scratched. (4 marks)',
          marks:4,
          steps:['Paint protects by forming a barrier to water and oxygen (no electrochemical action).','When scratched, bare steel is exposed; an anode forms at the scratch and rust can spread under the paint film.','Galvanising forms a zinc barrier and zinc is more active than steel in the galvanic series.','At a scratch zinc corrodes sacrificially, the steel acts as cathode and stays protected → galvanising is more suitable (lower maintenance) in a marine environment.'],
          criteria:[['Describes paint as a barrier',1],['Explains consequence of scratch for paint',1],['Describes galvanising as barrier + sacrificial (zinc more active)',1],['Compares/judges with reference to scratch and environment',1]] } },

      { id:'e1b-t3-4', title:'Recycling materials from replaced structures',
        syllabus:'recyclability of materials — describe methods used for recycling materials when civil structures are replaced',
        intuition:'<p>When a structure is replaced, careful <b>deconstruction</b> (taking it apart in order) keeps materials clean and separated, so they can be recycled at high value. Steel can be remelted indefinitely; concrete and asphalt are crushed back into aggregate; timber and bricks can often be reused directly.</p>',
        visual:{ init:function(root,H){
          var st = stage(root,H,720,330), g = st.g; var c = H.controls(root);
          var mats = {st:['Structural steel',['Cut & sort (magnets)','Electric arc furnace remelt','New sections / rebar'],0.95,'~75% energy saved vs ore'],co:['Concrete',['Crush & remove rebar','Screen to sizes','Recycled aggregate, road base'],0.8,'Saves quarrying & landfill'],as:['Asphalt',['Mill / rip up surface','Heat & add fresh binder','RAP in new asphalt'],0.9,'Binder & aggregate reused'],ti:['Timber',['De-nail, grade','Re-saw / glulam / mulch','Reused beams, panels, biomass'],0.6,'Stores carbon'],br:['Bricks & glass',['Clean mortar / sort','Crush (glass cullet, brick fines)','Reuse bricks, glass sand, fill'],0.65,'Lime mortar easier to clean']};
          var mt = H.toggle(c,{label:'Material',options:Object.keys(mats).map(function(k){ return {value:k,label:mats[k][0]}; }),value:'co',onChange:draw});
          var dc = H.slider(c,{label:'Deconstruction (vs bulk demolition)',min:0,max:100,step:1,value:60,unit:'%',color:H.colors.c3,onInput:draw});
          var ro = H.readout(root);
          function draw(){
            H.clear(g); var m = mats[mt.value], d = dc.value/100;
            T(g,30,34,m[0]+' — recycling route',{c:H.colors.fg,s:14});
            var steps = m[1]; for (var i=0;i<3;i++){ var x = 40+i*225; R(g,x,60,190,60,{f:'#16202e',s:[H.colors.c2,H.colors.c5,H.colors.c3][i],w:2,r:8}); T(g,x+95,95,steps[i],{a:'middle',s:12,c:H.colors.fg}); if (i<2) H.arrow(g,x+192,90,x+222,90,H.colors.fg2,2); }
            var rec = m[2]*(0.45+0.55*d);
            var ox = 60; T(g,ox,170,'Outcome for this project',{c:H.colors.fg,s:13});
            bar(g,ox,200,560,22,rec,H.colors.c3,'Recovered for recycling/reuse ≈ '+Math.round(rec*100)+'%');
            bar(g,ox,250,560,22,1-rec,H.colors.bad,'Landfill ≈ '+Math.round((1-rec)*100)+'%');
            T(g,ox,300,m[3]+' · contamination (mixed waste, paint, asbestos) lowers recovered value',{s:12,c:H.colors.fg2});
            ro.innerHTML = 'More deconstruction → cleaner separated streams → higher recovery. Plan for "design for disassembly": bolted connections, standard sections, separable layers.';
          }
          draw();
        }},
        formula:'<div class="eq"><span class="e">recovery % = <span class="frac"><span><span class="v3">mass recycled + reused</span></span><span>total demolition mass</span></span> × 100</span></div><table class="crit"><tr><th>Material</th><th>Recycling method</th></tr><tr><td>Steel</td><td>magnetic separation → EAF remelting → new sections/rebar</td></tr><tr><td>Concrete</td><td>crushing, rebar removal, screening → recycled concrete aggregate, road base</td></tr><tr><td>Asphalt</td><td>cold milling → reclaimed asphalt pavement (RAP) in new mixes</td></tr><tr><td>Timber, bricks, glass</td><td>reuse, re-machining; crushing to fill, glass cullet/sand</td></tr></table>',
        trap:'<b>Trap:</b> "recycle" and "reuse" are different — reuse keeps the component (e.g. a steel beam, bricks) with minimal processing; recycling reprocesses the material. Name the actual process (crushing, magnetic separation, remelting), not just "it is recycled".',
        check:{ q:'An old reinforced-concrete road bridge with an asphalt deck and steel handrails is to be replaced. Describe methods used to recycle THREE of its materials. (3 marks)',
          marks:3,
          steps:['Asphalt: cold-milled from the deck, stockpiled as RAP and mixed with fresh bitumen into new asphalt.','Concrete: broken up and crushed; reinforcing steel removed by magnets; screened into recycled aggregate for road base or new concrete.','Steel (rebar, handrails): sorted magnetically, sent to an electric arc furnace and remelted into new steel products.'],
          criteria:[['Correct method for first material',1],['Correct method for second material',1],['Correct method for third material',1]] } }
      ]},

    /* =================== TOPIC 4: communication =================== */
    { id:'e1b-t4', title:'Communication',
      iq:'Focus: How do engineers communicate and solve civil-structure problems using drawings, graphical methods, CAD and reports?',
      points:[
      { id:'e1b-t4-1', title:'AS 1100 orthogonal dimensioned drawings',
        syllabus:'Australian Standard (AS 1100); orthogonal assembly dimensioned drawings — produce orthogonal assembly dimensioned drawings applying AS 1100',
        intuition:'<p>Orthogonal (orthographic) projection shows a 3D part as flat views looking straight at each face. AS 1100 uses <b>third-angle</b> projection: the top view goes <i>above</i> the front view and the right view to the <i>right</i>. Hidden edges are dashed, centre lines are chain lines, and every feature is dimensioned once in mm.</p>',
        visual:{ init:function(root,H){
          var st = stage(root,H,720,400), g = st.g; var c = H.controls(root);
          var pr = H.toggle(c,{label:'Projection',options:[{value:3,label:'Third angle (AS 1100)'},{value:1,label:'First angle'}],value:3,onChange:draw});
          var hid = H.toggle(c,{label:'Hidden lines',options:[{value:1,label:'Show'},{value:0,label:'Hide'}],value:1,onChange:draw});
          var dm = H.toggle(c,{label:'Dimensions',options:[{value:1,label:'On'},{value:0,label:'Off'}],value:1,onChange:draw});
          var ho = H.slider(c,{label:'Hole Ø',min:8,max:24,step:2,value:16,unit:'mm',color:H.colors.c4,onInput:draw});
          var ro = H.readout(root);
          function draw(){
            H.clear(g); var k = 1.6, Lx = 80, Dy = 40, Hz = 50, t = 10, hx = 50, hy = 20, hr = ho.value/2, third = pr.value===3;
            var fx = third?150:330, fy = third?320:190; // front view origin (bottom-left)
            var tx = fx, ty = third? fy-Hz*k-30 : fy+30+Dy*k; // top view: top-left y at ty - Dy*k
            var sx = third? fx+Lx*k+40 : fx-40-Dy*k, sy = fy;
            var vis = H.colors.fg, hidc = H.colors.c6, cen = H.colors.c3;
            // FRONT
            P(g,'M'+fx+','+fy+' l'+(Lx*k)+',0 l0,'+(-t*k)+' l'+(-(Lx-t)*k)+',0 l0,'+(-(Hz-t)*k)+' l'+(-t*k)+',0 Z',null,vis,2);
            if (hid.value){ L(g,fx+(hx-hr)*k,fy,fx+(hx-hr)*k,fy-t*k,hidc,1.3,'5 3'); L(g,fx+(hx+hr)*k,fy,fx+(hx+hr)*k,fy-t*k,hidc,1.3,'5 3'); }
            L(g,fx+hx*k,fy+8,fx+hx*k,fy-t*k-8,cen,1,'12 3 2 3');
            T(g,fx,fy+(third?40:40),'FRONT VIEW',{s:11,c:H.colors.muted});
            // TOP: looking down; x right, y (depth) — in third angle depth goes up away from front
            var ty0 = third? ty : ty; // top-left y of top view rectangle
            var tTop = third? ty-Dy*k : ty;
            R(g,tx,tTop,Lx*k,Dy*k,{s:vis,w:2}); L(g,tx+t*k,tTop,tx+t*k,tTop+Dy*k,vis,2);
            var hcY = third? tTop+(Dy-hy)*k : tTop+hy*k;
            Ci(g,tx+hx*k,hcY,hr*k,null,vis,2); L(g,tx+(hx-hr)*k-8,hcY,tx+(hx+hr)*k+8,hcY,cen,1,'12 3 2 3'); L(g,tx+hx*k,hcY-hr*k-8,tx+hx*k,hcY+hr*k+8,cen,1,'12 3 2 3');
            T(g,tx,third?tTop-8:tTop+Dy*k+18,'TOP VIEW',{s:11,c:H.colors.muted});
            // SIDE (right view): width = depth, height = Hz. In third angle (seen from right): front face at left
            R(g,sx,sy-Hz*k,Dy*k,Hz*k,{s:vis,w:2}); L(g,sx,sy-t*k,sx+Dy*k,sy-t*k,vis,2);
            var syc = third? sx+hy*k : sx+(Dy-hy)*k;
            if (hid.value){ L(g,syc-hr*k,sy,syc-hr*k,sy-t*k,hidc,1.3,'5 3'); L(g,syc+hr*k,sy,syc+hr*k,sy-t*k,hidc,1.3,'5 3'); }
            L(g,syc,sy+8,syc,sy-t*k-8,cen,1,'12 3 2 3');
            T(g,sx,sy+40,'RIGHT VIEW',{s:11,c:H.colors.muted});
            // projection lines faint
            L(g,fx+Lx*k,fy-t*k,sx-4,sy-t*k,H.colors.line2,0.8,'2 4'); L(g,fx+hx*k,fy-Hz*k-10,fx+hx*k,third?tTop+Dy*k+4:tTop-4,H.colors.line2,0.8,'2 4');
            if (dm.value){
              H.dimension(g,fx,fy,fx+Lx*k,fy,'80',22);
              H.dimension(g,fx,fy,fx,fy-Hz*k,'',-24); T(g,fx-46,fy-Hz*k/2+4,'50',{s:12,c:H.colors.fg2});
              H.dimension(g,fx+Lx*k,fy,fx+Lx*k,fy-t*k,'10',14);
              H.dimension(g,sx,sy,sx+Dy*k,sy,'40',22);
              T(g,tx+(hx+hr)*k+6,hcY-hr*k-6,'Ø'+ho.value,{s:12,c:H.colors.c4,w:600}); L(g,tx+hx*k+hr*k*0.7,hcY-hr*k*0.7,tx+(hx+hr)*k+6,hcY-hr*k-6,H.colors.c4,1);
            }
            // projection symbol
            var px = 620, py = 40; var sym = H.svgEl(g,'g');
            var cone = function(x){ P(sym,'M'+x+','+(py+6)+' L'+(x+30)+','+py+' L'+(x+30)+','+(py+24)+' L'+x+','+(py+18)+' Z',null,H.colors.fg2,1.3); };
            var circ = function(x){ Ci(sym,x,py+12,12,null,H.colors.fg2,1.3); Ci(sym,x,py+12,6,null,H.colors.fg2,1.3); };
            if (third){ cone(590); circ(650); } else { circ(600); cone(625); }
            T(g,px+20,py+46,third?'3rd angle symbol':'1st angle symbol',{a:'middle',s:10,c:H.colors.muted});
            ro.innerHTML = third?'Third angle: top view <b>above</b> front, right view on the <b>right</b> (what you see is drawn on the side you look from). Required by AS 1100 for this course.':'First angle: top view <b>below</b> front, right view on the <b>left</b> — common in Europe; must be labelled with its symbol.';
          }
          draw();
        }},
        formula:'<div class="eq"><span class="e"><span class="v1">visible outline</span> — continuous thick</span><span class="e"><span class="v6">hidden</span> - - - dashed thin</span><span class="e"><span class="v3">centre line</span> — · — chain thin</span></div><ul class="vars"><li><b>Units</b> all dimensions in mm, no unit symbol on drawing</li><li><b>Dimensions</b> placed outside views, not duplicated, read from bottom/right</li><li><b>Title block</b> name, scale (e.g. 1:2), projection symbol, drawing no.</li><li><b>Assembly</b> parts list + balloons; sectional views hatched at 45°</li></ul>',
        trap:'<b>Trap:</b> mixing projections — placing the top view below the front in a third-angle drawing, or forgetting the projection symbol. Also: never dimension to hidden lines and never repeat a dimension in two views.',
        check:{ q:'The L-shaped bracket in the visual is 80 mm long, 40 mm deep and 50 mm high with a 10 mm thick base and upright, and a Ø16 hole through the base.<br>(a) State the position of the top and right views relative to the front view in third-angle projection. (1 mark)<br>(b) Describe how the Ø16 hole appears in each of the three views, naming the AS 1100 line types used. (3 marks)',
          marks:4,
          steps:['(a) Top view directly above the front view; right view directly to the right of the front view.','Top view: a visible circle Ø16 (thick continuous) with two crossing centre lines (thin chain).','Front view: two vertical hidden lines (thin dashed) 16 mm apart through the 10 mm base thickness, with a vertical centre line.','Right view: likewise two hidden lines through the base with a centre line.'],
          criteria:[['Correct third-angle positions',1],['Correct appearance in top view with line type',1],['Correct appearance in front view (hidden lines + centre line)',1],['Correct appearance in right view',1]] } },

      { id:'e1b-t4-2', title:'Freehand pictorial drawing',
        syllabus:'freehand pictorial drawings — produce freehand pictorial drawings',
        intuition:'<p>Pictorial drawings show three faces at once so anyone can understand the shape. Freehand, you start with a light <b>crating box</b> on the right axes, then carve the shape out of it. Isometric uses axes at 30° to horizontal with true lengths; oblique keeps the front face true shape and recedes at 45°.</p>',
        visual:{ init:function(root,H){
          var st = stage(root,H,720,340), g = st.g; var c = H.controls(root);
          var mode = H.toggle(c,{label:'Pictorial',options:[{value:'iso',label:'Isometric'},{value:'cab',label:'Oblique cabinet (½ depth)'},{value:'cav',label:'Oblique cavalier (full depth)'}],value:'iso',onChange:draw});
          var crate = H.toggle(c,{label:'Crating box',options:[{value:1,label:'Show'},{value:0,label:'Hide'}],value:1,onChange:draw});
          var dep = H.slider(c,{label:'Depth',min:20,max:80,step:5,value:40,unit:'mm',color:H.colors.c2,onInput:draw});
          var ro = H.readout(root);
          function draw(){
            H.clear(g); var m = mode.value, W = 90, Hh = 60, D = dep.value, k = 2.2, ox = 240, oy = 290;
            function pt(x,y,z){ if (m==='iso'){ return [ox+(x-y)*Math.cos(30*D2R)*k, oy-(z+(x+y)*0.5)*k]; } var f = m==='cab'?0.5:1; return [ox-100+x*k+y*f*Math.cos(45*D2R)*k, oy-z*k-y*f*Math.sin(45*D2R)*k]; }
            function poly(pts,stroke,w,fill,dash){ P(g,'M'+pts.map(function(p){ var q = pt(p[0],p[1],p[2]); return q[0]+','+q[1]; }).join(' L')+' Z',fill||null,stroke,w,{d:dash}); }
            if (crate.value){ [[[0,0,0],[W,0,0],[W,D,0],[0,D,0]],[[0,0,Hh],[W,0,Hh],[W,D,Hh],[0,D,Hh]],[[0,0,0],[0,0,Hh],[0,D,Hh],[0,D,0]],[[W,0,0],[W,0,Hh],[W,D,Hh],[W,D,0]]].forEach(function(f){ poly(f,H.colors.muted,1,null,'4 4'); }); }
            // stepped block: base full W x D x 25, upper block x 0..50 x D x 60, with a vee? keep step
            var h1 = 25, w2 = 50;
            var faces = [
              [[0,0,0],[W,0,0],[W,0,h1],[w2,0,h1],[w2,0,Hh],[0,0,Hh]], // front
              [[W,0,0],[W,D,0],[W,D,h1],[W,0,h1]], // right of base
              [[w2,0,h1],[W,0,h1],[W,D,h1],[w2,D,h1]], // top of base
              [[w2,0,h1],[w2,D,h1],[w2,D,Hh],[w2,0,Hh]], // step riser
              [[0,0,Hh],[w2,0,Hh],[w2,D,Hh],[0,D,Hh]] // top
            ];
            var fills = ['#2a3a52','#1e2b3d','#344863','#1e2b3d','#344863'];
            if (m==='iso') faces.forEach(function(f,i){ poly(f,H.colors.fg,2,fills[i]); });
            else { [4,2,1,3,0].forEach(function(i){ poly(faces[i],H.colors.fg,2,fills[i]); }); }
            // axes indicator
            var a0 = pt(0,0,0); if (m==='iso'){ var ax = pt(30,0,0), ay = pt(0,30,0); H.arrow(g,a0[0],a0[1],ax[0],ax[1],H.colors.c1,1.5); H.arrow(g,a0[0],a0[1],ay[0],ay[1],H.colors.c1,1.5); T(g,a0[0]+60,a0[1]+18,'30°',{c:H.colors.c1}); T(g,a0[0]-80,a0[1]+18,'30°',{c:H.colors.c1}); L(g,a0[0]-120,a0[1],a0[0]+120,a0[1],H.colors.line2,1,'3 3'); }
            else { var az = pt(0,30,0); H.arrow(g,a0[0],a0[1],az[0],az[1],H.colors.c2,1.5); T(g,a0[0]+24,a0[1]-4,'45°',{c:H.colors.c2}); L(g,a0[0],a0[1],a0[0]+260,a0[1],H.colors.line2,1,'3 3'); }
            var dd = m==='cab'?D/2:D; var p1 = pt(W,0,0), p2 = pt(W,D,0); T(g,(p1[0]+p2[0])/2+8,(p1[1]+p2[1])/2+14,'depth drawn '+dd+' mm',{s:12,c:H.colors.c2});
            var info = {iso:['Isometric: 3 axes 120° apart (receding at 30°).','All lengths along axes drawn true; circles → ellipses.'],cab:['Cabinet oblique: front face true shape.','Receding at 45°, depth HALVED → looks realistic.'],cav:['Cavalier oblique: front face true shape.','Receding at 45° at FULL depth → looks too deep.']}[m];
            T(g,470,60,info[0],{s:12,c:H.colors.fg}); T(g,470,80,info[1],{s:12,c:H.colors.fg2});
            ['Freehand steps:','1 Light crating box on axes','2 Mark key sizes (proportion)','3 Block in features, arcs','4 Darken visible outlines','No hidden lines in pictorials'].forEach(function(s2,i){ T(g,470,120+i*20,s2,{s:12,c:i?H.colors.fg2:H.colors.fg,w:i?null:600}); });
            ro.innerHTML = 'Block 90 × '+D+' × 60 mm with a step. Pictorials communicate form to clients/teams; orthogonal views carry the exact dimensions.';
          }
          draw();
        }},
        formula:'<div class="eq"><span class="e">isometric axes: <span class="v1">30°</span>, <span class="v1">30°</span>, vertical</span><span class="e">cabinet: <span class="v2">depth × ½</span> at 45°</span><span class="e">cavalier: <span class="v2">depth × 1</span> at 45°</span></div><ul class="vars"><li><b class="v1">isometric</b> true lengths along all three axes</li><li><b class="v2">oblique</b> true-shape front face; put circles/complex face at the front</li><li><b>crating</b> draw enclosing box lightly first, then remove material</li></ul>',
        trap:'<b>Trap:</b> in an isometric drawing, lines not parallel to an isometric axis (sloping edges) are NOT true length — locate their end points first, then join. Don’t draw hidden lines on a pictorial.',
        check:{ q:'A concrete block is 120 mm long, 60 mm deep and 40 mm high.<br>(a) State the length of the receding (depth) lines and their angle when drawn in cabinet oblique. (2 marks)<br>(b) Explain why the 120 mm face containing a circular duct opening should be drawn as the front face in oblique, and describe the first freehand step. (2 marks)',
          marks:4,
          steps:['Cabinet oblique draws depth at half scale: 60 × ½ = <b>30 mm</b>','Receding lines at <b>45°</b> to the horizontal.','In oblique the front face is drawn true shape, so the circle stays a true circle (easy to draw freehand); on a receding face it would become an ellipse.','First step: lightly sketch the crating box 120 × 30 (receding) × 40 on the oblique axes, then build features within it.'],
          criteria:[['30 mm receding length',1],['45° angle',1],['Explains true shape of front face (circle not ellipse)',1],['Describes crating as first step',1]] } },

      { id:'e1b-t4-3', title:'Graphical mechanics: vector polygons',
        syllabus:'graphical mechanics; graphical solutions to engineering problems — apply graphical methods to the solutions of relevant problems',
        intuition:'<p>Forces are vectors, so you can add them by drawing: place them <b>tip-to-tail</b> to scale. The line from the start to the end is the resultant; the force needed to close the polygon is the <b>equilibrant</b>. If the polygon closes by itself, the system is in equilibrium.</p>',
        visual:{ init:function(root,H){
          var st = stage(root,H,720,360), g = st.g; var c = H.controls(root);
          var f1 = H.slider(c,{label:'<span class="v1">F₁</span>',min:1,max:10,step:0.5,value:5,unit:'kN',color:H.colors.c1,onInput:draw});
          var a1 = H.slider(c,{label:'θ₁',min:0,max:360,step:5,value:0,unit:'°',color:H.colors.c1,onInput:draw});
          var f2 = H.slider(c,{label:'<span class="v2">F₂</span>',min:1,max:10,step:0.5,value:8,unit:'kN',color:H.colors.c2,onInput:draw});
          var a2 = H.slider(c,{label:'θ₂',min:0,max:360,step:5,value:120,unit:'°',color:H.colors.c2,onInput:draw});
          var ro = H.readout(root);
          function draw(){
            H.clear(g); var F1 = f1.value, F2 = f2.value, t1 = a1.value*D2R, t2 = a2.value*D2R;
            var rx = F1*Math.cos(t1)+F2*Math.cos(t2), ry = F1*Math.sin(t1)+F2*Math.sin(t2), R0 = Math.hypot(rx,ry), ang = (Math.atan2(ry,rx)/D2R+360)%360;
            // space diagram
            T(g,30,30,'Space diagram',{c:H.colors.fg}); var cx = 170, cy = 190, k = 12;
            Ci(g,cx,cy,5,H.colors.fg);
            H.arrow(g,cx,cy,cx+F1*k*Math.cos(t1),cy-F1*k*Math.sin(t1),H.colors.c1,3,{label:'F₁'});
            H.arrow(g,cx,cy,cx+F2*k*Math.cos(t2),cy-F2*k*Math.sin(t2),H.colors.c2,3,{label:'F₂'});
            if (R0>0.05) H.arrow(g,cx,cy,cx-rx*k,cy+ry*k,H.colors.c3,3,{label:'E',dash:'6 4'});
            L(g,cx-140,cy,cx+140,cy,H.colors.line2,0.8,'3 3');
            // force polygon
            T(g,380,30,'Force polygon (1 kN = 14 px)',{c:H.colors.fg}); var s = 14;
            var x0 = 540-(rx*s)/2, y0 = 190+(ry*s)/2;
            var x1 = x0+F1*s*Math.cos(t1), y1 = y0-F1*s*Math.sin(t1), x2 = x1+F2*s*Math.cos(t2), y2 = y1-F2*s*Math.sin(t2);
            H.arrow(g,x0,y0,x1,y1,H.colors.c1,3,{label:'F₁'}); H.arrow(g,x1,y1,x2,y2,H.colors.c2,3,{label:'F₂'});
            if (R0>0.05){ H.arrow(g,x0,y0,x2,y2,H.colors.c5,2,{label:'R',dash:'4 3'}); H.arrow(g,x2,y2,x0,y0,H.colors.c3,3,{label:'E'}); }
            Ci(g,x0,y0,4,H.colors.fg);
            ro.innerHTML = 'Resultant <span class="v5">R</span> = <b>'+H.fmt(R0)+' kN</b> at '+H.fmt(ang)+'° · Equilibrant <span class="v3">E</span> = '+H.fmt(R0)+' kN at '+H.fmt((ang+180)%360)+'° (closes the polygon). Check: ΣF<sub>x</sub> = '+H.fmt(rx)+', ΣF<sub>y</sub> = '+H.fmt(ry)+' kN.';
          }
          draw();
        }},
        formula:'<div class="eq"><span class="e"><span class="v5">R</span> = <span class="sqrt"><span>(ΣF<sub>x</sub>)² + (ΣF<sub>y</sub>)²</span></span></span><span class="e">θ = tan<sup>−1</sup><span class="frac"><span>ΣF<sub>y</sub></span><span>ΣF<sub>x</sub></span></span></span><span class="e"><span class="v3">E</span> = −<span class="v5">R</span></span></div><ul class="vars"><li><b class="v1">F₁</b>, <b class="v2">F₂</b> applied forces drawn tip-to-tail to scale</li><li><b class="v5">R</b> resultant: start of first → tip of last</li><li><b class="v3">E</b> equilibrant: equal magnitude, opposite sense to R</li></ul>',
        trap:'<b>Trap:</b> always state your scale (e.g. 1 mm = 0.1 kN) and give the direction with a reference (angle from +x, or bearing) and sense. The equilibrant and resultant have the same line of action but opposite sense — markers penalise confusing them.',
        check:{ q:'Two cables pull on a concurrent joint: 5.0 kN at 0° and 8.0 kN at 120° (measured anticlockwise from the positive x-axis).<br>Using a graphical or analytical method, determine the magnitude and direction of the equilibrant. (4 marks)',
          marks:4,
          steps:['ΣF<sub>x</sub> = 5.0 + 8.0 cos120° = 5.0 − 4.0 = 1.0 kN','ΣF<sub>y</sub> = 8.0 sin120° = 6.93 kN','R = √(1.0² + 6.93²) = √49 = 7.0 kN at tan⁻¹(6.93/1.0) = 81.8° from +x','Equilibrant E = <b>7.0 kN at 261.8°</b> (i.e. 81.8° below the −x axis… pointing down and slightly left) — closes the force polygon.'],
          criteria:[['Correct components / polygon drawn to scale',1],['Correct resultant magnitude 7.0 kN',1],['Correct direction of resultant',1],['Equilibrant stated with opposite sense',1]],
          visual:{ init:function(root,H){ var s = H.svg(root,520,220); R(s,0,0,520,220,{f:BG}); var g = H.svgEl(s,'g'); var k = 18, x0 = 200, y0 = 180;
            var x1 = x0+5*k, y1 = y0, x2 = x1+8*k*Math.cos(120*D2R), y2 = y1-8*k*Math.sin(120*D2R);
            H.arrow(g,x0,y0,x1,y1,H.colors.c1,3,{label:'5 kN'}); H.arrow(g,x1,y1,x2,y2,H.colors.c2,3,{label:'8 kN'}); H.arrow(g,x2,y2,x0,y0,H.colors.c3,3,{label:'E = 7.0 kN',dx:-90,dy:30});
            T(g,20,24,'Force polygon (1 kN = 18 px) — E closes it',{c:H.colors.fg}); } } } },

      { id:'e1b-t4-4', title:'CAD & software for solving problems',
        syllabus:'computer graphics; Computer Aided Drawing (CAD); applications for solving problems — describe and/or use software to solve problems',
        intuition:'<p>CAD builds an accurate 3D model once, then automatically generates AS 1100 views, parts lists and renders. Analysis software (FEA) slices the model into a mesh of small elements and solves the stresses in each, showing hot spots as colour — so engineers can test "what if" before building anything.</p>',
        visual:{ init:function(root,H){
          var cv = H.canvas(root,720,330), ctx = cv.ctx; var c = H.controls(root);
          var view = H.toggle(c,{label:'Display',options:[{value:'w',label:'Wireframe mesh'},{value:'s',label:'Stress contour'},{value:'d',label:'Deformed shape'}],value:'s',onChange:draw});
          var load = H.slider(c,{label:'Tip load <span class="v2">P</span>',min:1,max:20,step:0.5,value:10,unit:'kN',color:H.colors.c2,onInput:draw});
          var mesh = H.slider(c,{label:'Mesh density',min:4,max:30,step:1,value:16,onInput:draw});
          var ro = H.readout(root);
          function col(f){ f = H.clamp(f,-1,1); var r,g2,b; if (f>=0){ r = 60+195*f; g2 = 120-60*f; b = 220-200*f; } else { r = 60; g2 = 120-40*f; b = 220+35*f; } return 'rgb('+Math.round(r)+','+Math.round(g2)+','+Math.round(b)+')'; }
          function draw(){
            cv.clear(); var P0 = load.value, n = mesh.value, rows = Math.max(2,Math.round(n/4)), L0 = 2, b = 0.1, d = 0.2, I = b*d*d*d/12, y = d/2, x0 = 70, y0 = 120, W = 500, Hh = 80;
            var smax = P0*L0*y/I/1000; // MPa (kN·m → kNm, /I m^4 → kPa →/1000 MPa)
            var E = 200e6, defl = P0*Math.pow(L0,3)/(3*E*I); // m (kN, kPa)
            var dsc = view.value==='d' ? 60/0.02 : 0;
            function node(i,j){ var xr = i/n, xx = xr*L0; var v = P0*xx*xx*(3*L0-xx)/(6*E*I); return [x0+xr*W, y0+j/rows*Hh + v*dsc]; }
            ctx.fillStyle = '#3a4558'; ctx.fillRect(x0-30,y0-40,30,Hh+80); ctx.strokeStyle = H.colors.fg2; ctx.strokeRect(x0-30,y0-40,30,Hh+80);
            for (var i=0;i<n;i++) for (var j=0;j<rows;j++){
              var a = node(i,j), bb = node(i+1,j), cc = node(i+1,j+1), dd = node(i,j+1);
              var xm = (i+0.5)/n*L0, ym = ((j+0.5)/rows-0.5)*d; var sg = P0*(L0-xm)*(-ym)/I/1000; // tension top (hogging)
              ctx.beginPath(); ctx.moveTo(a[0],a[1]); ctx.lineTo(bb[0],bb[1]); ctx.lineTo(cc[0],cc[1]); ctx.lineTo(dd[0],dd[1]); ctx.closePath();
              if (view.value==='s'){ ctx.fillStyle = col(sg/ (smax||1)); ctx.fill(); }
              else if (view.value==='d'){ ctx.fillStyle = '#2a3a52'; ctx.fill(); }
              ctx.strokeStyle = view.value==='s'?'rgba(15,20,29,0.5)':H.colors.c1; ctx.lineWidth = 0.8; ctx.stroke();
            }
            if (view.value==='d'){ ctx.setLineDash([5,4]); ctx.strokeStyle = H.colors.muted; ctx.strokeRect(x0,y0,W,Hh); ctx.setLineDash([]); }
            var tip = node(n,0); H.ctxArrow(ctx,tip[0],tip[1]-70,tip[0],tip[1]-4,H.colors.c2,3);
            ctx.fillStyle = H.colors.c2; ctx.font = '13px system-ui'; ctx.fillText('P = '+P0+' kN',tip[0]+8,tip[1]-50);
            ctx.fillStyle = H.colors.fg2; ctx.fillText('Cantilever 2 m, 100 × 200 mm steel section, '+(n*rows)+' elements',x0,40);
            if (view.value==='s'){ for (var k=0;k<=100;k++){ ctx.fillStyle = col(k/50-1); ctx.fillRect(600+k,280,1,14); } ctx.fillStyle = H.colors.fg2; ctx.font='11px system-ui'; ctx.fillText('−'+H.fmt(smax),590,308); ctx.fillText('+'+H.fmt(smax)+' MPa',670,308); ctx.fillText('compression',590,276); ctx.fillText('tension',670,276); }
            ro.innerHTML = 'Peak bending stress at fixed end σ = My/I = '+P0+'×2×0.1/'+H.fmt(I)+' = <b>'+H.fmt(smax)+' MPa</b>; tip deflection PL³/3EI = <b>'+H.fmt(defl*1000)+' mm</b>. Finer mesh → more accurate stress near supports (but longer solve time).';
          }
          draw();
        }},
        formula:'<div class="eq"><span class="e">σ = <span class="frac"><span><span class="v2">M</span>y</span><span>I</span></span></span><span class="e">I = <span class="frac"><span>bd³</span><span>12</span></span></span></div><table class="crit"><tr><th>Software</th><th>Problem solved</th></tr><tr><td>2D/3D CAD (e.g. AutoCAD, Inventor, SolidWorks, Revit/BIM)</td><td>accurate drawings, auto-generated AS 1100 views, clash detection, parts lists</td></tr><tr><td>FEA (finite element analysis)</td><td>stress, deflection, buckling, thermal analysis before building</td></tr><tr><td>Truss/frame analysis, spreadsheets</td><td>member forces, iteration of sizes, cost</td></tr><tr><td>Rendering, simulation</td><td>communicating design to clients, community</td></tr></table>',
        trap:'<b>Trap:</b> software output is only as good as its inputs (garbage in, garbage out) — engineers still check results by hand calculation. Describe <i>what the software does to solve the problem</i>, not just name a program.',
        check:{ q:'A design team is developing a steel footbridge. Describe how CAD and FEA software would be used to solve problems during the design, and identify one limitation. (4 marks)',
          marks:4,
          steps:['CAD: build a parametric 3D model; generate dimensioned AS 1100 orthogonal and assembly drawings automatically; changes update all views; check for clashes between members/services.','FEA: mesh the model, apply loads (pedestrians, wind) and supports; solve to identify peak stresses, deflections and natural frequency; iterate member sizes for safety and economy.','Benefit: many design options tested quickly and cheaply before fabrication; files shared with the team/fabricator (CNC).','Limitation: results depend on correct loads, boundary conditions and mesh; must be validated by hand calculations/testing; software cost and training.'],
          criteria:[['Describes a CAD use in this context',1],['Describes an FEA use (loads → stresses/deflections)',1],['Links software use to solving a design problem',1],['Identifies a valid limitation',1]] } },

      { id:'e1b-t4-5', title:'Teamwork & the Engineering Report',
        syllabus:'collaborative work practices; Engineering Report writing — work with others and identify the benefits of working as a team; complete an Engineering Report on an aspect of civil structures using computer software',
        intuition:'<p>Real civil projects are too big for one person, so teams split the work by expertise and meet to integrate it. The Engineering Report is the team’s formal product: it states a problem, analyses it (history, materials, mechanics, drawings) and justifies a recommendation, in a standard, logically ordered structure.</p>',
        visual:{ init:function(root,H){
          var st = stage(root,H,720,340), g = st.g; var c = H.controls(root);
          var sec = H.toggle(c,{label:'View',options:[{value:'rep',label:'Report structure'},{value:'team',label:'Team plan (Gantt)'}],value:'rep',onChange:draw});
          var tm = H.slider(c,{label:'Team size',min:1,max:5,step:1,value:3,color:H.colors.c3,onInput:draw});
          var ro = H.readout(root);
          var parts = [['Title page & Abstract','aim, scope, key findings in brief',H.colors.c6],['Introduction','the civil structure chosen and purpose of report',H.colors.c1],['Historical & societal','history, materials over time, environmental impact',H.colors.c5],['Engineering mechanics','FBDs, truss forces, BM/SF, stress/strain calcs',H.colors.c2],['Engineering materials','properties, testing, corrosion, selection',H.colors.c3],['Communication','AS 1100 drawings, CAD, graphical solutions',H.colors.c4],['Conclusion & recommendations','justified answer to the problem',H.colors.c1],['References & appendices','sources (cited), data, calcs',H.colors.muted]];
          function draw(){
            H.clear(g); var n = tm.value;
            if (sec.value==='rep'){
              parts.forEach(function(p,i){ var y = 20+i*38; R(g,40,y,250,30,{f:'#16202e',s:p[2],w:2,r:6}); T(g,52,y+20,(i+1)+'. '+p[0],{s:12,c:H.colors.fg}); T(g,305,y+20,p[1],{s:12,c:H.colors.fg2}); });
              ro.innerHTML = 'Write in third person, past tense; numbered headings; label every figure/table; units on all calculations; software: word processor, spreadsheet, CAD.';
            } else {
              var tasks = [['Research & history',0,3,0],['Materials analysis',1,4,1],['Mechanics calcs',1,5,2],['CAD drawings',2,4,3],['Write & edit report',6,3,4],['Review & submit',9,1,0]];
              var people = ['A','B','C','D','E'], cols = [H.colors.c1,H.colors.c2,H.colors.c3,H.colors.c4,H.colors.c5];
              var ox = 190, scale = 460/20, free = [0,0,0,0,0], end = 0;
              tasks.forEach(function(t,i){ var who = t[3]%n; var start = Math.max(free[who], i===tasks.length-1?end:(i===4?Math.max(free[who],tasks.slice(1,4).reduce(function(m,u,k){ return m; },0)):t[1])); if (i===4){ start = Math.max(start, end); } var dur = t[2]*(n>1&&(i===4||i===5)?1.15:1); free[who] = start+dur; end = Math.max(end, start+dur);
                var y = 40+i*40; T(g,20,y+18,t[0],{s:12,c:H.colors.fg2}); R(g,ox+start*scale,y,dur*scale,26,{f:cols[who],o:0.85,r:4}); T(g,ox+start*scale+6,y+18,people[who],{s:11,c:'#0f141d',w:700}); });
              L(g,ox,290,ox+460,290,H.colors.line2); for (var wq=0; wq<=20; wq+=5){ T(g,ox+wq*scale,306,wq+' wk',{a:'middle',s:10,c:H.colors.muted}); }
              T(g,ox,330,'Project duration ≈ '+H.fmt(end,2)+' weeks with '+n+' member'+(n>1?'s':'')+(n>1?' (incl. coordination time)':''),{s:12,c:H.colors.c3});
              ro.innerHTML = 'Benefits of teams: parallel work (faster), shared expertise, peer checking reduces errors, diverse ideas. Needs: clear roles, shared files/cloud CAD, meeting minutes, agreed deadlines. Too many members → more coordination overhead.';
            }
          }
          draw();
        }},
        formula:'<div class="eq"><span class="e"><span class="v1">Problem</span> → <span class="v2">Analysis</span> → <span class="v3">Synthesis</span> → <span class="v4">Recommendation</span></span></div><ul class="vars"><li><b class="v1">Problem</b> clear aim / scope of the report</li><li><b class="v2">Analysis</b> break the structure into history, mechanics, materials, graphics</li><li><b class="v3">Synthesis</b> combine findings to evaluate the design</li><li><b class="v4">Recommendation</b> justified with evidence and calculations</li></ul>',
        trap:'<b>Trap:</b> an Engineering Report is not an essay — it needs headings, an abstract/summary, labelled diagrams, calculations with units, conclusions and references. In exam questions on teamwork, give <i>specific</i> benefits (parallel tasks, diverse expertise, error checking), not "teamwork is good".',
        check:{ q:'A group of students is to produce an Engineering Report analysing a local pedestrian bridge.<br>(a) Outline the main sections of the report. (2 marks)<br>(b) Identify two benefits of completing the report as a team, and one strategy for managing the collaboration. (2 marks)',
          marks:4,
          steps:['Sections: title page, abstract/executive summary, introduction (aim/scope), body — history/societal impact, mechanics analysis (FBD, truss/beam calcs), materials analysis, AS 1100 drawings/CAD — conclusion & recommendations, references, appendices.','Use clear numbered headings and labelled figures; software for word processing, spreadsheets and CAD.','Benefits: tasks done in parallel (faster); members contribute different expertise (e.g. CAD, calculations); peer review catches errors.','Strategy: assign roles with a Gantt chart and deadlines, use shared cloud documents and regular minuted meetings.'],
          criteria:[['Lists most of the standard sections in logical order',2],['Identifies two specific benefits of teamwork',1],['Gives a valid collaboration strategy',1]] } }
      ]}
    ]
  });
})();
