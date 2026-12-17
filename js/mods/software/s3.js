(function(){
  var PRE = '<pre class="code" style="background:#0f141d;border:1px solid #263247;border-radius:8px;padding:10px 12px;margin:6px 0 10px;overflow-x:auto;font:12.5px/1.55 ui-monospace,Menlo,Consolas,monospace;color:#cfd8e6">';
  function T(g, x, y, s, col, size, anchor, weight){ return HSC.H.svgEl(g,'text',{x:x,y:y,fill:col||HSC.H.colors.fg2,'font-size':size||13,'text-anchor':anchor||'start','font-weight':weight||400}, s); }
  function R(g, x, y, w, h, fill, stroke, rx, sw){ return HSC.H.svgEl(g,'rect',{x:x,y:y,width:w,height:h,fill:fill||'none',stroke:stroke||'none','stroke-width':sw||1.5,rx:rx||0}); }
  function L(g, x1, y1, x2, y2, col, w, dash){ return HSC.H.svgEl(g,'line',{x1:x1,y1:y1,x2:x2,y2:y2,stroke:col,'stroke-width':w||1.5,'stroke-dasharray':dash||null}); }
  function Ci(g, x, y, r, fill, stroke, sw){ return HSC.H.svgEl(g,'circle',{cx:x,cy:y,r:r,fill:fill||'none',stroke:stroke||'none','stroke-width':sw||1.5}); }
  function mkSvg(root, H, w, h){ var s = H.svg(root, w, h); R(s,0,0,w,h,'#0f141d'); return s; }
  function rng(seed){ return function(){ seed = (seed*16807) % 2147483647; return (seed-1)/2147483646; }; }
  function gauss(r){ var u = Math.max(1e-9, r()), v = r(); return Math.sqrt(-2*Math.log(u))*Math.cos(2*Math.PI*v); }
  function sig(z){ return 1/(1+Math.exp(-z)); }
  function erf(x){ var s = x<0?-1:1; x = Math.abs(x); var t = 1/(1+0.3275911*x); var y = 1-(((((1.061405429*t-1.453152027)*t)+1.421413741)*t-0.284496736)*t+0.254829592)*t*Math.exp(-x*x); return s*y; }
  function Phi(z){ return 0.5*(1+erf(z/Math.SQRT2)); }
  function sub(root, H){ return H.el('div',null,root); }

  /* ---------------------------------------------------------------- 1 ML supports automation */
  function vAutomation(root, H){
    var SC = {
      devops: {n:'DevOps', st:['Code commit','ML failure predictor','Auto-deploy','Engineer review'], item:'builds'},
      rpa: {n:'RPA', st:['Invoice email','ML reads fields (OCR)','Bot keys into ERP','Staff exception queue'], item:'invoices'},
      bpa: {n:'BPA', st:['Loan application','ML risk score','Auto-approve','Officer review'], item:'applications'}
    };
    var conf = [], i; for (i=0;i<24;i++) conf.push(Math.round((0.45 + ((i*37)%55)/100)*100)/100);
    function wrong(i){ var c = conf[i]; return (c < 0.75 && i%2===0) || c < 0.6; }
    var svg = mkSvg(root, H, 720, 300), g = H.svgEl(svg,'g');
    var cur = 'devops', thr = 0.8;
    var ctl = H.controls(root), ro = H.readout(root);
    H.toggle(ctl, {label:'Automation type', value:'devops', options:[{value:'devops',label:'DevOps'},{value:'rpa',label:'RPA'},{value:'bpa',label:'BPA'}], onChange:function(v){ cur=v; draw(); }});
    H.slider(ctl, {label:'ML confidence threshold <span class="v2">θ</span>', min:0.5, max:0.99, step:0.01, value:0.8, onInput:function(v){ thr=v; draw(); }});
    function draw(){
      H.clear(g); var sc = SC[cur], c = H.colors, k;
      var xs = [20, 200, 380, 560];
      for (k=0;k<4;k++){
        var col = k===1 ? c.c1 : k===2 ? c.c3 : k===3 ? c.c2 : c.fg2;
        R(g, xs[k], 18, 140, 52, '#162033', col, 8, 2);
        T(g, xs[k]+70, 49, sc.st[k], col, 12.5, 'middle', 600);
        if (k<3) H.arrow(g, xs[k]+142, 44, xs[k+1]-2, 44, c.muted, 2);
      }
      T(g, 20, 100, sc.n+' pipeline: each '+sc.item.slice(0,-1)+' gets an ML confidence score; ≥ θ is automated, otherwise a human checks it', c.fg2, 12.5);
      var auto = 0, err = 0, hum = 0;
      for (i=0;i<24;i++){
        var x = 20 + (i%12)*57, y = 120 + Math.floor(i/12)*74, a = conf[i] >= thr, w = wrong(i);
        var col2 = !a ? c.c1 : (w ? c.bad : c.c3);
        R(g, x, y, 50, 62, '#162033', col2, 6, 2);
        T(g, x+25, y+22, conf[i].toFixed(2), c.fg, 13, 'middle', 600);
        T(g, x+25, y+42, !a ? 'human' : (w ? 'ERROR' : 'auto ✓'), col2, 11, 'middle', 600);
        if (a){ auto++; if (w) err++; } else hum++;
      }
      T(g, 20, 280, 'Lower θ → more automation but more errors; higher θ → safer but more manual work.', c.muted, 12);
      ro.innerHTML = 'automated <b class="v3">'+auto+'/24</b> ('+Math.round(auto/24*100)+'%) · automated errors <b style="color:'+c.bad+'">'+err+'</b> · sent to humans <b class="v1">'+hum+'</b>';
    }
    draw();
  }

  /* ---------------------------------------------------------------- 2 AI vs ML */
  function vAIML(root, H){
    var EX = [
      {v:'rules', l:'Chess rules engine', ring:0, why:'Hand-coded search and evaluation rules: intelligent behaviour, but nothing is learned from data.'},
      {v:'expert', l:'Expert system', ring:0, why:'If-then knowledge written by doctors: AI, but not ML because the rules are not learned.'},
      {v:'spam', l:'Spam filter', ring:1, why:'Learns word patterns from labelled emails: ML (a classic statistical model, not deep).'},
      {v:'cnn', l:'Photo tagger', ring:2, why:'A deep neural network trained on millions of images: deep learning, a subset of ML.'},
      {v:'thermo', l:'Thermostat if/else', ring:-1, why:'Fixed threshold logic. Automated, but neither AI nor ML.'}
    ];
    var svg = mkSvg(root, H, 720, 300), g = H.svgEl(svg,'g'), cur = 'rules';
    var ctl = H.controls(root), ro = H.readout(root);
    H.toggle(ctl, {label:'Example system', value:'rules', options:EX.map(function(e){return {value:e.v,label:e.l};}), onChange:function(v){ cur=v; draw(); }});
    function draw(){
      H.clear(g); var c = H.colors, e = EX.filter(function(x){return x.v===cur;})[0];
      var cols = [c.c1, c.c3, c.c4], names = ['Artificial intelligence (AI)','Machine learning (ML)','Deep learning (neural nets)'];
      var boxes = [[20,20,470,260],[60,60,390,180],[100,100,310,100]];
      for (var k=0;k<3;k++){
        R(g, boxes[k][0], boxes[k][1], boxes[k][2], boxes[k][3], e.ring>=k ? 'rgba(255,255,255,0.05)' : 'none', cols[k], 16, e.ring>=k ? 3 : 1.5);
        T(g, boxes[k][0]+14, boxes[k][1]+22, names[k], cols[k], 13, 'start', 700);
      }
      var px = e.ring===0 ? 120 : e.ring===1 ? 160 : e.ring===2 ? 255 : 530, py = e.ring===0 ? 255 : e.ring===1 ? 218 : e.ring===2 ? 160 : 255;
      Ci(g, px, py, 9, c.c5, '#0f141d', 2); T(g, px+14, py+4, e.l, c.c5, 13, 'start', 700);
      T(g, 510, 60, 'Key idea', c.fg, 13, 'start', 700);
      var words = e.why.split(' '), line = '', y = 82;
      words.forEach(function(w){ if ((line+w).length > 30){ T(g, 510, y, line, c.fg2, 12.5); y += 18; line = ''; } line += w+' '; });
      T(g, 510, y, line, c.fg2, 12.5);
      ro.innerHTML = '<b class="v5">'+e.l+'</b> sits in: <b>' + (e.ring<0 ? 'outside AI (plain automation)' : names[e.ring]) + '</b>';
    }
    draw();
  }

  /* ---------------------------------------------------------------- 3 training models */
  function vTraining(root, H){
    var svg = mkSvg(root, H, 720, 320), g = H.svgEl(svg,'g');
    var ctl = H.controls(root), opts = H.el('div',{'class':'controls'}, root), ro = H.readout(root);
    var mode = 'sup', r = rng(11), pts = [], i;
    for (i=0;i<30;i++){ var cl = i%2; pts.push({x:(cl?5.2:2.6)+gauss(r)*0.75, y:(cl?4.6:2.8)+gauss(r)*0.75, c:cl}); }
    var p3 = [], cen = [[2,2],[6,2.5],[4,5]]; for (i=0;i<36;i++){ var cc = cen[i%3]; p3.push({x:cc[0]+gauss(r)*0.55, y:cc[1]+gauss(r)*0.55}); }
    var X = function(x){ return 40 + x*70; }, Y = function(y){ return 290 - y*50; };
    var q = {e:[], eps:0.3, pos:0, Q:[], ep:0, steps:0, rnd:rng(5)};
    function resetQ(){ q.Q = []; for (var s=0;s<7;s++) q.Q.push([0,0]); q.ep = 0; q.steps = 0; q.last = 0; }
    resetQ();
    var qs = 3, nl = 4, kk = 3;
    function setOpts(){
      H.clear(opts);
      if (mode==='sup') H.slider(opts, {label:'New point x', min:0.5, max:7, step:0.1, value:qs, onInput:function(v){ qs=v; draw(); }});
      if (mode==='unsup') H.slider(opts, {label:'Number of clusters <span class="v2">k</span>', min:1, max:5, step:1, value:kk, onInput:function(v){ kk=v; draw(); }});
      if (mode==='semi') H.slider(opts, {label:'Labelled points', min:2, max:20, step:2, value:nl, onInput:function(v){ nl=v; draw(); }});
      if (mode==='rl'){
        H.slider(opts, {label:'Exploration <span class="v2">ε</span>', min:0, max:1, step:0.05, value:q.eps, onInput:function(v){ q.eps=v; }});
        H.button(opts, 'Run 1 episode', function(){ episode(); draw(); });
        H.button(opts, 'Run 30 episodes', function(){ for (var k=0;k<30;k++) episode(); draw(); });
        H.button(opts, 'Reset agent', function(){ resetQ(); draw(); });
      }
    }
    H.toggle(ctl, {label:'Training model', value:'sup', options:[{value:'sup',label:'Supervised'},{value:'unsup',label:'Unsupervised'},{value:'semi',label:'Semi-supervised'},{value:'rl',label:'Reinforcement'}], onChange:function(v){ mode=v; setOpts(); draw(); }});
    function episode(){
      var s = 0, n = 0;
      while (s < 6 && n < 60){
        var a = (q.rnd() < q.eps) ? (q.rnd()<0.5?0:1) : (q.Q[s][1] > q.Q[s][0] ? 1 : (q.Q[s][1] < q.Q[s][0] ? 0 : (q.rnd()<0.5?0:1)));
        var s2 = H.clamp(s + (a===1?1:-1), 0, 6), rew = s2===6 ? 10 : -1;
        var mx = s2===6 ? 0 : Math.max(q.Q[s2][0], q.Q[s2][1]);
        q.Q[s][a] += 0.5*(rew + 0.9*mx - q.Q[s][a]); s = s2; n++;
      }
      q.ep++; q.last = n;
    }
    function dots(f){ pts.forEach(function(p){ f(p); }); }
    function draw(){
      H.clear(g); var c = H.colors, k;
      if (mode!=='rl'){
        L(g, 40, 290, 700, 290, c.line2, 1.5); L(g, 40, 20, 40, 290, c.line2, 1.5);
        T(g, 700, 308, 'feature 1', c.muted, 11, 'end'); T(g, 12, 30, 'f2', c.muted, 11);
      }
      if (mode==='sup'){
        var m0 = [0,0], m1 = [0,0], n0=0, n1=0;
        dots(function(p){ if (p.c){ m1[0]+=p.x; m1[1]+=p.y; n1++; } else { m0[0]+=p.x; m0[1]+=p.y; n0++; } });
        m0 = [m0[0]/n0, m0[1]/n0]; m1 = [m1[0]/n1, m1[1]/n1];
        var mid = [(m0[0]+m1[0])/2, (m0[1]+m1[1])/2], d = [m1[0]-m0[0], m1[1]-m0[1]];
        var f = function(x,y){ return (x-mid[0])*d[0] + (y-mid[1])*d[1]; };
        var xa = 0, xb = 8, ya = mid[1] - d[0]/d[1]*(xa-mid[0]), yb = mid[1] - d[0]/d[1]*(xb-mid[0]);
        L(g, X(xa), Y(ya), X(xb), Y(yb), c.c5, 2, '6 4'); T(g, X(7.4), Y(yb)-8, 'learned boundary', c.c5, 11.5, 'end');
        dots(function(p){ Ci(g, X(p.x), Y(p.y), 6, p.c?c.c2:c.c1, '#0f141d', 1.5); });
        var qy = mid[1] - d[0]/d[1]*(qs-mid[0]) + 0.6, lab = f(qs,qy) > 0 ? 1 : 0;
        Ci(g, X(qs), Y(qy), 9, '#0f141d', lab?c.c2:c.c1, 3); T(g, X(qs), Y(qy)+4, '?', c.fg, 12, 'middle', 700);
        T(g, 60, 36, 'Labelled data (blue = class 0, orange = class 1) → model learns a boundary → predicts new point: class '+lab, c.fg2, 12.5);
        ro.innerHTML = 'Every training example has a <b class="v1">label</b> (the correct answer). Prediction for “?”: <b class="v2">class '+lab+'</b>';
      } else if (mode==='unsup'){
        var cs = [], a2;
        for (k=0;k<kk;k++) cs.push({x:p3[k*7%36].x, y:p3[k*7%36].y});
        var asg = [];
        for (var it=0; it<12; it++){
          asg = p3.map(function(p){ var b=0, bd=1e9; cs.forEach(function(cn,j){ var dd=(p.x-cn.x)*(p.x-cn.x)+(p.y-cn.y)*(p.y-cn.y); if (dd<bd){bd=dd;b=j;} }); return b; });
          for (k=0;k<kk;k++){ var sx=0,sy=0,n=0; p3.forEach(function(p,j){ if (asg[j]===k){ sx+=p.x; sy+=p.y; n++; } }); if (n){ cs[k].x=sx/n; cs[k].y=sy/n; } }
        }
        var pal = [c.c1,c.c2,c.c3,c.c4,c.c6], wss = 0;
        p3.forEach(function(p,j){ Ci(g, X(p.x), Y(p.y), 5.5, pal[asg[j]], '#0f141d', 1.2); wss += Math.pow(p.x-cs[asg[j]].x,2)+Math.pow(p.y-cs[asg[j]].y,2); });
        cs.forEach(function(cn,j){ R(g, X(cn.x)-7, Y(cn.y)-7, 14, 14, '#0f141d', pal[j], 2, 3); });
        T(g, 60, 36, 'No labels: the algorithm groups similar points itself (k-means). Squares = cluster centres.', c.fg2, 12.5);
        ro.innerHTML = 'k = <b class="v2">'+kk+'</b> clusters found · within-cluster spread = <b>'+H.fmt(wss,3)+'</b> (true structure has 3 groups)';
      } else if (mode==='semi'){
        var lab2 = pts.slice(0, nl), ok = 0;
        pts.forEach(function(p,j){
          var b = null, bd = 1e9;
          lab2.forEach(function(l){ var dd=(p.x-l.x)*(p.x-l.x)+(p.y-l.y)*(p.y-l.y); if (dd<bd){bd=dd;b=l;} });
          var predc = b.c, isL = j < nl; if (predc===p.c) ok++;
          if (isL) Ci(g, X(p.x), Y(p.y), 7, p.c?c.c2:c.c1, c.fg, 2.5);
          else Ci(g, X(p.x), Y(p.y), 5.5, predc?c.c2:c.c1, predc===p.c ? '#0f141d' : c.bad, predc===p.c ? 1 : 2.5);
        });
        T(g, 60, 36, 'Ringed = labelled (expensive). Others get pseudo-labels from their nearest labelled point; red outline = wrong guess.', c.fg2, 12.5);
        ro.innerHTML = 'only <b class="v1">'+nl+'</b> labels used · pseudo-label accuracy on the other points = <b class="v3">'+Math.round(ok/30*100)+'%</b>';
      } else {
        var cw = 90;
        for (k=0;k<7;k++){
          var x0 = 40 + k*cw;
          R(g, x0, 110, cw-6, 84, k===6 ? 'rgba(80,200,120,0.18)' : '#162033', k===6 ? c.c3 : c.line2, 8, 1.8);
          T(g, x0+(cw-6)/2, 205+14, k===6 ? 'GOAL +10' : 's'+k, k===6?c.c3:c.muted, 11.5, 'middle', 600);
          if (k<6){
            var qr = q.Q[k][1], ql = q.Q[k][0], best = qr>=ql ? 1 : 0;
            T(g, x0+(cw-6)/2, 140, 'Q→ '+H.fmt(qr,2), best===1 ? c.c3 : c.muted, 11.5, 'middle', 600);
            T(g, x0+(cw-6)/2, 160, 'Q← '+H.fmt(ql,2), best===0 ? c.c3 : c.muted, 11.5, 'middle', 600);
            if (qr!==ql) H.arrow(g, x0+(cw-6)/2-14*(best?1:-1), 180, x0+(cw-6)/2+14*(best?1:-1), 180, c.c5, 2.4);
          }
        }
        T(g, 60, 60, 'Agent starts at s0, earns −1 per step and +10 at the goal. It learns which action is best from reward alone.', c.fg2, 12.5);
        T(g, 60, 80, 'Q(s,a) ← Q(s,a) + α [ r + γ·maxQ(s′) − Q(s,a) ]', c.c2, 12.5, 'start', 600);
        ro.innerHTML = 'episodes <b class="v1">'+q.ep+'</b> · steps in last episode <b class="v2">'+(q.last||'—')+'</b> (fewer = smarter; minimum 6) · ε = <b>'+q.eps.toFixed(2)+'</b>';
      }
    }
    setOpts(); draw();
  }

  /* ---------------------------------------------------------------- 4 applications */
  function vApps(root, H){
    var svg = mkSvg(root, H, 720, 320), g = H.svgEl(svg,'g');
    var ctl = H.controls(root), opts = H.el('div',{'class':'controls'}, root), ro = H.readout(root);
    var mode = 'fc', hor = 6, noise = 3, thr = 0.4, utt = 0, cells = [], i;
    for (i=0;i<25;i++) cells.push(0);
    var TPL = {X:[1,0,0,0,1, 0,1,0,1,0, 0,0,1,0,0, 0,1,0,1,0, 1,0,0,0,1], O:[0,1,1,1,0, 1,0,0,0,1, 1,0,0,0,1, 1,0,0,0,1, 0,1,1,1,0], '+':[0,0,1,0,0, 0,0,1,0,0, 1,1,1,1,1, 0,0,1,0,0, 0,0,1,0,0]};
    var UT = ['Wake me at 7 tomorrow', 'Will it rain in Sydney today', 'Play some chill music', 'Ring Mum', 'Blue banana opera'];
    var INT = {alarm:['wake','alarm','remind','tomorrow','7'], weather:['rain','weather','sydney','today','temperature'], music:['play','music','song','chill'], call:['ring','call','phone','mum']};
    function setOpts(){
      H.clear(opts);
      if (mode==='fc'){
        H.slider(opts, {label:'Forecast horizon <span class="v2">h</span>', min:1, max:12, step:1, value:hor, unit:'months', onInput:function(v){ hor=v; draw(); }});
        H.slider(opts, {label:'Data noise', min:0, max:8, step:0.5, value:noise, onInput:function(v){ noise=v; draw(); }});
      } else if (mode==='va'){
        H.slider(opts, {label:'Confidence needed', min:0.1, max:0.9, step:0.05, value:thr, onInput:function(v){ thr=v; draw(); }});
        UT.forEach(function(u,k){ H.button(opts, '“'+u+'”', function(){ utt=k; draw(); }); });
      } else {
        H.slider(opts, {label:'Min. similarity to accept', min:0.5, max:1, step:0.02, value:0.8, onInput:function(v){ thr=v; draw(); }});
        H.button(opts, 'Clear grid', function(){ cells = cells.map(function(){return 0;}); draw(); });
        H.button(opts, 'Draw an X', function(){ cells = TPL.X.slice(); draw(); });
        H.button(opts, 'Messy O', function(){ cells = TPL.O.slice(); cells[0]=1; cells[12]=1; cells[24]=1; draw(); });
      }
    }
    H.toggle(ctl, {label:'Application', value:'fc', options:[{value:'fc',label:'Data analysis &amp; forecasting'},{value:'va',label:'Virtual assistant'},{value:'img',label:'Image recognition'}], onChange:function(v){ mode=v; if (v==='img') thr=0.8; if (v==='va') thr=0.4; setOpts(); draw(); }});
    function draw(){
      H.clear(g); var c = H.colors, k;
      if (mode==='fc'){
        var rr = rng(9), ys = [], n = 24, t;
        for (t=0;t<n;t++) ys.push(50 + 2*t + 6*Math.sin(2*Math.PI*t/12) + gauss(rr)*noise);
        var sx=0, sy=0, sxx=0, sxy=0; for (t=0;t<n;t++){ sx+=t; sy+=ys[t]; sxx+=t*t; sxy+=t*ys[t]; }
        var m = (n*sxy - sx*sy)/(n*sxx - sx*sx), b = (sy - m*sx)/n;
        var X = function(t){ return 50 + t*(640/(n+12)); }, Y = function(v){ return 290 - (v-30)*2.05; };
        L(g, 50, 290, 700, 290, c.line2, 1.5); L(g, 50, 30, 50, 290, c.line2, 1.5);
        for (t=0;t<n;t++) Ci(g, X(t), Y(ys[t]), 4.5, c.c1);
        L(g, X(0), Y(b), X(n-1+hor), Y(b+m*(n-1+hor)), c.c2, 2.4);
        Ci(g, X(n-1+hor), Y(b+m*(n-1+hor)), 7, c.c5, '#0f141d', 2);
        L(g, X(n-1), 30, X(n-1), 290, c.muted, 1, '4 4'); T(g, X(n-1)+6, 44, 'now', c.muted, 11.5);
        T(g, X(n-1+hor)-8, Y(b+m*(n-1+hor))-14, 'forecast', c.c5, 12, 'end', 700);
        T(g, 60, 22, 'Monthly sales (24 months of history) with a linear-regression forecast', c.fg2, 12.5);
        T(g, 700, 308, 'time (months)', c.muted, 11, 'end');
        ro.innerHTML = 'model ŷ = <b class="v2">'+m.toFixed(2)+'</b>·t + <b class="v1">'+b.toFixed(1)+'</b> · forecast for month '+(n-1+hor)+' = <b class="v5">'+(b+m*(n-1+hor)).toFixed(1)+'</b> (seasonal wiggle is not captured: a linear model is only one tool)';
      } else if (mode==='va'){
        var words = UT[utt].toLowerCase().split(/\s+/), sc = {}, tot = 0, names = Object.keys(INT);
        names.forEach(function(nm){ sc[nm] = 0; words.forEach(function(w){ if (INT[nm].indexOf(w)>=0) sc[nm]++; }); tot += sc[nm]; });
        T(g, 40, 40, 'Heard: “'+UT[utt]+'”', c.fg, 15, 'start', 700);
        T(g, 40, 64, 'Tokens: '+words.join(' · '), c.muted, 12.5);
        var best = names[0]; names.forEach(function(nm){ if (sc[nm]>sc[best]) best = nm; });
        var cf = tot ? sc[best]/tot*Math.min(1, sc[best]/2) : 0;
        names.forEach(function(nm,j){
          var y = 100 + j*40, p = tot ? sc[nm]/tot : 0;
          T(g, 40, y+16, nm, nm===best && tot ? c.c3 : c.fg2, 13, 'start', 600);
          R(g, 120, y, 400, 24, '#162033', c.line2, 4); R(g, 120, y, 400*p, 24, nm===best ? c.c3 : c.c1, 'none', 4);
          T(g, 530, y+17, sc[nm]+' keyword hit'+(sc[nm]===1?'':'s')+'  ('+Math.round(p*100)+'%)', c.fg2, 12.5);
        });
        var ok = cf >= thr;
        T(g, 40, 285, ok ? '→ Intent “'+best+'” (confidence '+cf.toFixed(2)+') → action executed' : '→ Confidence '+cf.toFixed(2)+' &lt; '+thr.toFixed(2)+': “Sorry, I didn’t catch that”'.replace('&lt;','<'), ok ? c.c3 : c.bad, 14, 'start', 700);
        ro.innerHTML = 'Natural language → <b class="v1">tokens</b> → intent classifier → <b class="v3">action</b>. Real assistants use learned models, not keyword lists; the pipeline is the same.';
      } else {
        var gx = 60, gy = 40, cs = 46;
        for (k=0;k<25;k++){
          (function(k){
            var rc = R(g, gx + (k%5)*cs, gy + Math.floor(k/5)*cs, cs-3, cs-3, cells[k]?c.c1:'#162033', c.line2, 4, 1.5);
            rc.style.cursor = 'pointer'; rc.addEventListener('click', function(){ cells[k] = cells[k]?0:1; draw(); });
          })(k);
        }
        T(g, gx, gy+5*cs+16, 'Click cells to draw a 5×5 image', c.muted, 12);
        var best2 = null, bs = -1, x = 360;
        T(g, x, 36, 'Similarity to learned templates', c.fg, 13, 'start', 700);
        Object.keys(TPL).forEach(function(nm,j){
          var same = 0; for (k=0;k<25;k++) if (TPL[nm][k]===cells[k]) same++;
          var s = same/25; if (s > bs){ bs = s; best2 = nm; }
          var y = 56 + j*52;
          T(g, x, y+20, nm, c.fg2, 16, 'start', 700);
          R(g, x+40, y, 260, 28, '#162033', c.line2, 4); R(g, x+40, y, 260*s, 28, c.c3, 'none', 4);
          T(g, x+310, y+19, Math.round(s*100)+'%', c.fg2, 13);
        });
        var acc = bs >= thr;
        T(g, x, 250, acc ? 'Prediction: “'+best2+'”' : 'Prediction: unknown (best '+Math.round(bs*100)+'% &lt; '+Math.round(thr*100)+'%)'.replace('&lt;','<'), acc ? c.c3 : c.bad, 15, 'start', 700);
        ro.innerHTML = 'Pixels → <b class="v1">features</b> → compare with learned patterns → <b class="v3">label</b>. Real systems learn the templates (convolution filters) from labelled images.';
      }
    }
    setOpts(); draw();
  }

  /* ---------------------------------------------------------------- 5 decision trees & neural nets */
  function vTreeNN(root, H){
    var svg = mkSvg(root, H, 720, 330), g = H.svgEl(svg,'g');
    var ctl = H.controls(root), opts = H.el('div',{'class':'controls'}, root), ro = H.readout(root);
    var mode = 'tree', tc = 650, ti = 60, r = rng(21), data = [], i;
    for (i=0;i<36;i++){ var cr = 450 + r()*400, inc = 20 + r()*100, ok = (cr>=660 && inc>=55) ? 1 : 0; if (r()<0.08) ok = 1-ok; data.push({cr:cr, inc:inc, ok:ok}); }
    var wA = 2.5, wB = 1.0, wC = 3, x1 = 0.8, x2 = 0.3;
    function setOpts(){
      H.clear(opts);
      if (mode==='tree'){
        H.slider(opts, {label:'Split 1: credit score ≥ <span class="v1">t₁</span>', min:450, max:850, step:10, value:tc, onInput:function(v){ tc=v; draw(); }});
        H.slider(opts, {label:'Split 2: income ≥ <span class="v2">t₂</span>', min:20, max:120, step:5, value:ti, unit:'$k', onInput:function(v){ ti=v; draw(); }});
      } else {
        H.slider(opts, {label:'Input x₁', min:0, max:1, step:0.05, value:x1, onInput:function(v){ x1=v; draw(); }});
        H.slider(opts, {label:'Input x₂', min:0, max:1, step:0.05, value:x2, onInput:function(v){ x2=v; draw(); }});
        H.slider(opts, {label:'Weight <span class="v1">w₁</span> (strong link)', min:-4, max:4, step:0.25, value:wA, onInput:function(v){ wA=v; draw(); }});
        H.slider(opts, {label:'Weight <span class="v4">w₂</span> (weak link)', min:-4, max:4, step:0.25, value:wB, onInput:function(v){ wB=v; draw(); }});
        H.slider(opts, {label:'Output weight <span class="v2">w₃</span>', min:-4, max:4, step:0.25, value:wC, onInput:function(v){ wC=v; draw(); }});
      }
    }
    H.toggle(ctl, {label:'Model', value:'tree', options:[{value:'tree',label:'Decision tree'},{value:'nn',label:'Neural network'}], onChange:function(v){ mode=v; setOpts(); draw(); }});
    function draw(){
      H.clear(g); var c = H.colors;
      if (mode==='tree'){
        var X = function(v){ return 50 + (v-450)/400*330; }, Y = function(v){ return 290 - (v-20)/100*250; };
        L(g, 50, 290, 380, 290, c.line2, 1.5); L(g, 50, 40, 50, 290, c.line2, 1.5);
        T(g, 380, 312, 'credit score', c.muted, 11, 'end'); T(g, 56, 34, 'income $k', c.muted, 11);
        R(g, X(tc), Y(120), X(850)-X(tc), Y(ti)-Y(120), 'rgba(80,200,120,0.15)', c.c3, 2, 1.5);
        var cor = 0;
        data.forEach(function(d){ var pr = (d.cr>=tc && d.inc>=ti)?1:0; if (pr===d.ok) cor++; Ci(g, X(d.cr), Y(d.inc), 5.5, d.ok?c.c3:c.c4, pr===d.ok?'#0f141d':c.fg, pr===d.ok?1:2.2); });
        var bx = 430;
        R(g, bx+60, 40, 170, 40, '#162033', c.c1, 8, 2); T(g, bx+145, 65, 'credit ≥ '+tc+' ?', c.c1, 13, 'middle', 700);
        L(g, bx+100, 80, bx+50, 130, c.muted, 1.8); L(g, bx+190, 80, bx+235, 130, c.muted, 1.8);
        T(g, bx+60, 112, 'yes', c.muted, 11.5); T(g, bx+215, 112, 'no', c.muted, 11.5);
        R(g, bx-30, 130, 150, 40, '#162033', c.c2, 8, 2); T(g, bx+45, 155, 'income ≥ '+String.fromCharCode(36)+ti+'k ?', c.c2, 13, 'middle', 700);
        R(g, bx+160, 130, 110, 40, '#162033', c.c4, 8, 2); T(g, bx+215, 155, 'REJECT', c.c4, 13, 'middle', 700);
        L(g, bx+15, 170, bx-15, 215, c.muted, 1.8); L(g, bx+75, 170, bx+105, 215, c.muted, 1.8);
        R(g, bx-70, 215, 100, 38, '#162033', c.c3, 8, 2); T(g, bx-20, 239, 'APPROVE', c.c3, 13, 'middle', 700);
        R(g, bx+70, 215, 100, 38, '#162033', c.c4, 8, 2); T(g, bx+120, 239, 'REJECT', c.c4, 13, 'middle', 700);
        T(g, bx-70, 280, 'Green dots = approved in history, pink = rejected.', c.muted, 11.5);
        T(g, bx-70, 298, 'White outline = misclassified by the tree.', c.muted, 11.5);
        ro.innerHTML = 'tree accuracy on 36 past applicants: <b class="v3">'+cor+'/36 ('+Math.round(cor/36*100)+'%)</b> · each split is a readable <b>if / else</b> test, so the decision can be explained';
      } else {
        var h1 = sig(wA*x1 + wB*x2 - 1.5), h2 = sig(wB*x1 + wA*x2 - 1.5), out = sig(wC*(h1+h2) - wC);
        var nodes = {i1:[110,100], i2:[110,230], h1:[330,100], h2:[330,230], o:[560,165]};
        function link(a,b,w,col){ L(g, nodes[a][0], nodes[a][1], nodes[b][0], nodes[b][1], w>=0?col:c.bad, 1 + Math.abs(w)*1.3); }
        link('i1','h1',wA,c.c1); link('i2','h1',wB,c.c4); link('i1','h2',wB,c.c4); link('i2','h2',wA,c.c1); link('h1','o',wC,c.c2); link('h2','o',wC,c.c2);
        function node(k, v, lab){ var p = nodes[k]; Ci(g, p[0], p[1], 30, 'rgba(255,200,80,'+(0.12+0.88*v)+')', c.fg2, 2); T(g, p[0], p[1]+5, v.toFixed(2), '#0f141d', 14, 'middle', 800); T(g, p[0], p[1]-40, lab, c.fg2, 12, 'middle', 600); }
        node('i1', x1, 'input x₁'); node('i2', x2, 'input x₂'); node('h1', h1, 'hidden h₁'); node('h2', h2, 'hidden h₂'); node('o', out, 'output');
        T(g, 220, 70, 'w₁ (thick) / w₂', c.muted, 11.5, 'middle'); T(g, 445, 100, 'w₃', c.c2, 13, 'middle', 700);
        T(g, 40, 312, 'Each node: activation = σ(Σ weight × input + bias). Red lines = negative weights; thicker = stronger.', c.muted, 12);
        ro.innerHTML = 'h₁ = σ(w₁x₁ + w₂x₂ − 1.5) = <b class="v5">'+h1.toFixed(2)+'</b> · h₂ = <b class="v5">'+h2.toFixed(2)+'</b> · output = σ(w₃(h₁+h₂) − w₃) = <b class="v2">'+out.toFixed(2)+'</b> → predicts <b>'+(out>=0.5?'YES':'NO')+'</b>';
      }
    }
    setOpts(); draw();
  }

  /* ---------------------------------------------------------------- 6 linear / logistic / KNN */
  function vAlgos(root, H){
    var ctl = H.controls(root), opts = H.el('div',{'class':'controls'}, root), cv = H.canvas(root, 720, 330), ro = H.readout(root);
    var mode = 'lin', m = 3, b = 10, w = 1, b0 = 5, k = 3, qx = 4, qy = 4, r = rng(33), i;
    var lin = [], logi = [], kn = [];
    for (i=0;i<14;i++){ var xx = 0.5 + i*0.65 + r()*0.3; lin.push({x:xx, y:12 + 6.5*xx + gauss(r)*5}); }
    for (i=0;i<16;i++){ var hx = 1 + i*0.55 + r()*0.2; logi.push({x:hx, y: (hx + gauss(r)*0.9 > 5) ? 1 : 0}); }
    for (i=0;i<20;i++){ var cc = i%2; kn.push({x:(cc?5.4:2.8)+gauss(r)*1.1, y:(cc?5.2:3.4)+gauss(r)*1.1, c:cc}); }
    function setOpts(){
      H.clear(opts);
      if (mode==='lin'){
        H.slider(opts, {label:'Slope <span class="v1">m</span>', min:0, max:12, step:0.1, value:m, onInput:function(v){ m=v; draw(); }});
        H.slider(opts, {label:'Intercept <span class="v2">c</span>', min:-10, max:40, step:0.5, value:b, onInput:function(v){ b=v; draw(); }});
        H.button(opts, 'Least-squares best fit', function(){ var n=lin.length, sx=0, sy=0, sxx=0, sxy=0; lin.forEach(function(p){ sx+=p.x; sy+=p.y; sxx+=p.x*p.x; sxy+=p.x*p.y; }); m = (n*sxy-sx*sy)/(n*sxx-sx*sx); b = (sy-m*sx)/n; setOpts(); draw(); });
      } else if (mode==='log'){
        H.slider(opts, {label:'Steepness <span class="v1">w</span>', min:0, max:6, step:0.1, value:w, onInput:function(v){ w=v; draw(); }});
        H.slider(opts, {label:'Midpoint <span class="v2">x₀</span> (p = 0.5)', min:1, max:9, step:0.1, value:b0, onInput:function(v){ b0=v; draw(); }});
      } else {
        H.slider(opts, {label:'Neighbours <span class="v1">K</span>', min:1, max:9, step:2, value:k, onInput:function(v){ k=v; draw(); }});
        H.slider(opts, {label:'New point x', min:0, max:8, step:0.1, value:qx, onInput:function(v){ qx=v; draw(); }});
        H.slider(opts, {label:'New point y', min:0, max:8, step:0.1, value:qy, onInput:function(v){ qy=v; draw(); }});
      }
    }
    H.toggle(ctl, {label:'Algorithm', value:'lin', options:[{value:'lin',label:'Linear regression'},{value:'log',label:'Logistic regression'},{value:'knn',label:'K-nearest neighbour'}], onChange:function(v){ mode=v; setOpts(); draw(); }});
    function draw(){
      cv.clear(); var ctx = cv.ctx, c = H.colors, a;
      if (mode==='lin'){
        a = H.axes(cv, {x0:0, x1:10, y0:0, y1:100, xlabel:'hours studied (x)', ylabel:'mark (y)'});
        var se = 0; lin.forEach(function(p){ var yh = m*p.x+b; se += (p.y-yh)*(p.y-yh); L2(ctx, a.X(p.x), a.Y(p.y), a.X(p.x), a.Y(yh), c.c4); });
        a.plot(function(x){ return m*x+b; }, c.c2, 2.6);
        lin.forEach(function(p){ ctx.fillStyle = c.c1; ctx.beginPath(); ctx.arc(a.X(p.x), a.Y(p.y), 5, 0, 7); ctx.fill(); });
        ro.innerHTML = 'ŷ = <b class="v1">'+m.toFixed(1)+'</b>x + <b class="v2">'+b.toFixed(1)+'</b> · mean squared error = <b class="v4">'+(se/lin.length).toFixed(1)+'</b> (pink lines = residuals; best fit minimises this) · predicts a number';
      } else if (mode==='log'){
        a = H.axes(cv, {x0:0, x1:10, y0:0, y1:1, xlabel:'hours studied (x)', ylabel:'P(pass)'});
        a.plot(function(x){ return sig(w*(x-b0)); }, c.c2, 2.8);
        L2(ctx, a.X(0), a.Y(0.5), a.X(10), a.Y(0.5), c.muted, true); L2(ctx, a.X(b0), a.Y(0), a.X(b0), a.Y(1), c.muted, true);
        var cor = 0, ll = 0;
        logi.forEach(function(p){ var pr = sig(w*(p.x-b0)); if ((pr>=0.5?1:0)===p.y) cor++; ll += -(p.y*Math.log(Math.max(pr,1e-6)) + (1-p.y)*Math.log(Math.max(1-pr,1e-6))); ctx.fillStyle = p.y?c.c3:c.c4; ctx.beginPath(); ctx.arc(a.X(p.x), a.Y(p.y), 5.5, 0, 7); ctx.fill(); });
        ro.innerHTML = 'p = 1/(1 + e<sup>−<span class="v1">w</span>(x − <span class="v2">x₀</span>)</sup>) · accuracy at 0.5 cut-off <b class="v3">'+cor+'/'+logi.length+'</b> · log-loss <b class="v4">'+(ll/logi.length).toFixed(2)+'</b> · predicts a category (probability)';
      } else {
        a = H.axes(cv, {x0:0, x1:8, y0:0, y1:8, xlabel:'feature 1', ylabel:'feature 2'});
        var ds = kn.map(function(p){ return {p:p, d:Math.hypot(p.x-qx, p.y-qy)}; }).sort(function(u,v){ return u.d-v.d; }), nb = ds.slice(0,k), v1 = 0;
        nb.forEach(function(o){ v1 += o.p.c; L2(ctx, a.X(qx), a.Y(qy), a.X(o.p.x), a.Y(o.p.y), c.c5); });
        kn.forEach(function(p){ ctx.fillStyle = p.c?c.c2:c.c1; ctx.beginPath(); ctx.arc(a.X(p.x), a.Y(p.y), 5.5, 0, 7); ctx.fill(); });
        var pred = v1*2 > k ? 1 : 0;
        ctx.lineWidth = 3; ctx.strokeStyle = pred?c.c2:c.c1; ctx.fillStyle = '#0f141d'; ctx.beginPath(); ctx.arc(a.X(qx), a.Y(qy), 9, 0, 7); ctx.fill(); ctx.stroke();
        ro.innerHTML = 'K = <b class="v1">'+k+'</b> nearest: <b class="v2">'+v1+' orange</b>, <b class="v1">'+(k-v1)+' blue</b> → majority vote → <b>'+(pred?'orange':'blue')+'</b> · no training step, it just stores the data';
      }
    }
    function L2(ctx, x1, y1, x2, y2, col, dash){ ctx.save(); ctx.strokeStyle = col; ctx.lineWidth = 1.8; if (dash) ctx.setLineDash([5,4]); ctx.beginPath(); ctx.moveTo(x1,y1); ctx.lineTo(x2,y2); ctx.stroke(); ctx.restore(); }
    setOpts(); draw();
  }

  /* ---------------------------------------------------------------- 7 OOP regression */
  function solve(A, bv){
    var n = bv.length, i, j, k;
    for (i=0;i<n;i++){
      var p = i; for (j=i+1;j<n;j++) if (Math.abs(A[j][i])>Math.abs(A[p][i])) p = j;
      var t = A[i]; A[i] = A[p]; A[p] = t; var tb = bv[i]; bv[i] = bv[p]; bv[p] = tb;
      for (j=i+1;j<n;j++){ var f = A[j][i]/A[i][i]; for (k=i;k<n;k++) A[j][k] -= f*A[i][k]; bv[j] -= f*bv[i]; }
    }
    var x = new Array(n);
    for (i=n-1;i>=0;i--){ var s = bv[i]; for (j=i+1;j<n;j++) s -= A[i][j]*x[j]; x[i] = s/A[i][i]; }
    return x;
  }
  function PolyReg(deg){ this.deg = deg; this.coef = []; }
  PolyReg.prototype.fit = function(xs, ys){
    var d = this.deg, n = d+1, A = [], bv = [], i, j, k;
    for (i=0;i<n;i++){ A.push(new Array(n).fill(0)); bv.push(0); }
    for (k=0;k<xs.length;k++){ for (i=0;i<n;i++){ bv[i] += Math.pow(xs[k],i)*ys[k]; for (j=0;j<n;j++) A[i][j] += Math.pow(xs[k], i+j); } }
    for (i=0;i<n;i++) A[i][i] += 1e-9;
    this.coef = solve(A, bv); return this;
  };
  PolyReg.prototype.predict = function(x){ var s = 0; for (var i=0;i<this.coef.length;i++) s += this.coef[i]*Math.pow(x,i); return s; };
  function LogReg(lr){ this.w = 0; this.b = 0; this.lr = lr; }
  LogReg.prototype.step = function(xs, ys){ var gw = 0, gb = 0, n = xs.length; for (var i=0;i<n;i++){ var e = sig(this.w*xs[i]+this.b) - ys[i]; gw += e*xs[i]; gb += e; } this.w -= this.lr*gw/n; this.b -= this.lr*gb/n; };
  LogReg.prototype.loss = function(xs, ys){ var s = 0; for (var i=0;i<xs.length;i++){ var p = sig(this.w*xs[i]+this.b); s += -(ys[i]*Math.log(Math.max(p,1e-9)) + (1-ys[i])*Math.log(Math.max(1-p,1e-9))); } return s/xs.length; };

  function vRegOOP(root, H){
    var ctl = H.controls(root), opts = H.el('div',{'class':'controls'}, root), cv = H.canvas(root, 720, 330), ro = H.readout(root);
    var mode = 'poly', deg = 2, i;
    var xs = [], ys = [], tx = [], ty = [];
    for (i=0;i<18;i++){ var x = i*10/17, y = 3 + 0.9*x - 0.09*x*x + 1.3*Math.sin(7.3*i+1); if (i%3===1){ tx.push((x-5)/5); ty.push(y); } else { xs.push((x-5)/5); ys.push(y); } }
    var lx = [1,2,2.5,3,4,4.5,5,6,6.5,7,8,9], ly = lx.map(function(v,j){ return v + (j%3===0?0.8:-0.5) > 5 ? 1 : 0; });
    var lr = 0.5, model = new LogReg(lr), epochs = 0, lossHist = [];
    function setOpts(){
      H.clear(opts);
      if (mode==='poly') H.slider(opts, {label:'Polynomial degree <span class="v1">d</span>', min:1, max:8, step:1, value:deg, onInput:function(v){ deg=v; draw(); }});
      else {
        H.slider(opts, {label:'Learning rate <span class="v2">α</span>', min:0.05, max:2, step:0.05, value:lr, onInput:function(v){ lr=v; model.lr=v; }});
        H.button(opts, 'Train 10 epochs', function(){ train(10); });
        H.button(opts, 'Train 100 epochs', function(){ train(100); });
        H.button(opts, 'Reset model', function(){ model = new LogReg(lr); epochs = 0; lossHist = []; draw(); });
      }
    }
    function train(n){ for (var k=0;k<n;k++){ model.step(lx, ly); epochs++; if (epochs%2===0 || n===10) lossHist.push(model.loss(lx, ly)); } draw(); }
    H.toggle(ctl, {label:'Model class', value:'poly', options:[{value:'poly',label:'Linear / polynomial'},{value:'log',label:'Logistic'}], onChange:function(v){ mode=v; setOpts(); draw(); }});
    function draw(){
      cv.clear(); var ctx = cv.ctx, c = H.colors, a;
      if (mode==='poly'){
        a = H.axes(cv, {x0:-1, x1:1, y0:-2, y1:10, xlabel:'x (scaled)', ylabel:'y', xticks:4, yticks:6});
        var mdl = new PolyReg(deg).fit(xs, ys);
        a.plot(function(x){ return mdl.predict(x); }, c.c2, 2.8, -1, 1, 200);
        xs.forEach(function(x,j){ ctx.fillStyle = c.c1; ctx.beginPath(); ctx.arc(a.X(x), a.Y(ys[j]), 5.5, 0, 7); ctx.fill(); });
        tx.forEach(function(x,j){ ctx.strokeStyle = c.c3; ctx.lineWidth = 2.4; ctx.beginPath(); ctx.arc(a.X(x), a.Y(ty[j]), 6, 0, 7); ctx.stroke(); });
        var mse = function(X,Y){ var s=0; X.forEach(function(x,j){ s += Math.pow(mdl.predict(x)-Y[j],2); }); return s/X.length; };
        var etr = mse(xs,ys), ete = mse(tx,ty);
        ctx.fillStyle = c.c1; ctx.fillText('● training data (fit)', 70, 24); ctx.strokeStyle = c.c3; ctx.fillStyle = c.c3; ctx.fillText('○ test data (unseen)', 200, 24);
        ro.innerHTML = 'degree <b class="v1">'+deg+'</b> · training MSE <b class="v1">'+H.fmt(etr,2)+'</b> · test MSE <b class="v3">'+H.fmt(ete,2)+'</b> · '+(ete > 3*etr + 1 ? '<b style="color:'+c.bad+'">overfitting: low train error, high test error</b>' : (deg===1 ? 'may underfit (too simple)' : 'good balance'));
      } else {
        a = H.axes(cv, {x0:0, x1:10, y0:0, y1:1, xlabel:'hours studied (x)', ylabel:'P(pass)'});
        a.plot(function(x){ return sig(model.w*x + model.b); }, c.c2, 2.8);
        lx.forEach(function(x,j){ ctx.fillStyle = ly[j]?c.c3:c.c4; ctx.beginPath(); ctx.arc(a.X(x), a.Y(ly[j]), 5.5, 0, 7); ctx.fill(); });
        if (lossHist.length > 1){ ctx.strokeStyle = c.c5; ctx.lineWidth = 1.6; ctx.beginPath(); var mx = Math.max.apply(null, lossHist); lossHist.forEach(function(v,j){ var px = a.X(0.3 + 3*j/(lossHist.length-1)), py = a.Y(0.55 + 0.4*(1 - v/mx)); if (j) ctx.lineTo(px,py); else ctx.moveTo(px,py); }); ctx.stroke(); ctx.fillStyle = c.c5; ctx.fillText('loss falls as it trains', a.X(0.3), a.Y(0.99)); }
        ro.innerHTML = 'epochs <b>'+epochs+'</b> · w = <b class="v1">'+model.w.toFixed(2)+'</b>, b = <b class="v2">'+model.b.toFixed(2)+'</b> · log-loss <b class="v4">'+model.loss(lx,ly).toFixed(3)+'</b> · P(pass | 7 h) = <b class="v3">'+sig(model.w*7+model.b).toFixed(2)+'</b>';
      }
    }
    setOpts(); draw();
  }

  /* ---------------------------------------------------------------- 8 neural network OOP */
  function NeuralNet(nIn, nHid, seed){
    var r = rng(seed); this.nHid = nHid; this.lr = 0.5;
    this.W1 = []; this.b1 = []; this.W2 = []; this.b2 = 0; var i, j;
    for (i=0;i<nHid;i++){ this.W1.push([ (r()-0.5)*3, (r()-0.5)*3 ]); this.b1.push((r()-0.5)); this.W2.push((r()-0.5)*3); }
  }
  NeuralNet.prototype.forward = function(x){
    var h = [], z = this.b2, i; for (i=0;i<this.nHid;i++){ var a = Math.tanh(this.W1[i][0]*x[0] + this.W1[i][1]*x[1] + this.b1[i]); h.push(a); z += this.W2[i]*a; }
    return {h:h, y:sig(z)};
  };
  NeuralNet.prototype.train = function(X, Y){
    var gW1 = [], gb1 = [], gW2 = [], gb2 = 0, i, k, loss = 0;
    for (i=0;i<this.nHid;i++){ gW1.push([0,0]); gb1.push(0); gW2.push(0); }
    for (k=0;k<X.length;k++){
      var f = this.forward(X[k]), d = f.y - Y[k]; loss += -(Y[k]*Math.log(Math.max(f.y,1e-9)) + (1-Y[k])*Math.log(Math.max(1-f.y,1e-9)));
      gb2 += d;
      for (i=0;i<this.nHid;i++){ gW2[i] += d*f.h[i]; var dh = d*this.W2[i]*(1 - f.h[i]*f.h[i]); gW1[i][0] += dh*X[k][0]; gW1[i][1] += dh*X[k][1]; gb1[i] += dh; }
    }
    var n = X.length;
    for (i=0;i<this.nHid;i++){ this.W1[i][0] -= this.lr*gW1[i][0]/n; this.W1[i][1] -= this.lr*gW1[i][1]/n; this.b1[i] -= this.lr*gb1[i]/n; this.W2[i] -= this.lr*gW2[i]/n; }
    this.b2 -= this.lr*gb2/n; return loss/n;
  };
  function vNNOOP(root, H){
    var ctl = H.controls(root), cv = H.canvas(root, 720, 340), ro = H.readout(root);
    var X = [[0,0],[0,1],[1,0],[1,1]], Y = [0,1,1,0], nh = 4, net, lossHist, epoch, running = false, lr = 0.8;
    function reset(){ net = new NeuralNet(2, nh, 7+nh); net.lr = lr; lossHist = []; epoch = 0; running = false; draw(); }
    H.slider(ctl, {label:'Hidden neurons', min:1, max:6, step:1, value:nh, onInput:function(v){ nh=v; reset(); }});
    H.slider(ctl, {label:'Learning rate <span class="v2">α</span>', min:0.05, max:2, step:0.05, value:lr, onInput:function(v){ lr=v; net.lr=v; }});
    H.button(ctl, 'Train / pause', function(){ running = !running; });
    H.button(ctl, 'Reset', reset);
    function step(n){ var l = 0; for (var k=0;k<n;k++){ l = net.train(X, Y); epoch++; } if (epoch%2===0) lossHist.push(l); if (lossHist.length>300) lossHist = lossHist.filter(function(v,j){ return j%2===0; }); return l; }
    function draw(){
      cv.clear(); var ctx = cv.ctx, c = H.colors, g = 14, i, j;
      for (i=0;i<30;i++) for (j=0;j<30;j++){
        var o = net.forward([(i+0.5)/30, 1-(j+0.5)/30]).y;
        ctx.fillStyle = 'rgba('+Math.round(40+215*o)+','+Math.round(120+40*(1-o))+','+Math.round(255-215*o)+','+(0.25+0.5*Math.abs(o-0.5)*2)+')'; ctx.fillRect(30+i*g/1.4*1.4*0.0+i*10, 20+j*10, 10, 10);
      }
      ctx.strokeStyle = c.line2; ctx.strokeRect(30, 20, 300, 300);
      X.forEach(function(p,k){ ctx.fillStyle = Y[k]?c.c2:c.c1; ctx.strokeStyle = '#0f141d'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(30+p[0]*300*0.92+12, 20+(1-p[1])*300*0.92+12, 9, 0, 7); ctx.fill(); ctx.stroke(); });
      ctx.fillStyle = c.muted; ctx.font = '11px system-ui'; ctx.fillText('inputs (x₁ →, x₂ ↑): XOR', 30, 336);
      ctx.fillStyle = c.fg2; ctx.font = '12px system-ui'; ctx.fillText('Training loss', 380, 36);
      var lx0 = 380, ly0 = 50, lw = 320, lh = 130;
      ctx.strokeStyle = c.line2; ctx.strokeRect(lx0, ly0, lw, lh);
      if (lossHist.length > 1){ ctx.strokeStyle = c.c5; ctx.lineWidth = 2; ctx.beginPath(); var mx = Math.max(0.8, lossHist[0]); lossHist.forEach(function(v,k2){ var px = lx0 + lw*k2/(lossHist.length-1), py = ly0 + lh*(1 - v/mx); if (k2) ctx.lineTo(px,py); else ctx.moveTo(px,py); }); ctx.stroke(); }
      ctx.fillStyle = c.fg2; ctx.fillText('Predictions', 380, 215);
      X.forEach(function(p,k){ var o = net.forward(p).y; var ok = (o>=0.5?1:0)===Y[k]; ctx.fillStyle = ok?c.c3:c.bad; ctx.fillText('('+p[0]+', '+p[1]+') → '+o.toFixed(2)+'  target '+Y[k]+(ok?'  ✓':'  ✗'), 380, 238+k*20); });
    }
    function status(){ var cor = 0; X.forEach(function(p,k){ if ((net.forward(p).y>=0.5?1:0)===Y[k]) cor++; }); ro.innerHTML = 'epoch <b>'+epoch+'</b> · '+nh+' hidden neuron'+(nh>1?'s':'')+' · correct <b class="v3">'+cor+'/4</b> · XOR is not linearly separable, so one neuron can never solve it'; }
    reset(); status();
    H.loop(root, function(){ if (running){ step(30); draw(); status(); } });
  }

  /* ---------------------------------------------------------------- 9 impact of automation */
  function vImpact(root, H){
    var svg = mkSvg(root, H, 720, 330), g = H.svgEl(svg,'g');
    var ctl = H.controls(root), ro = H.readout(root);
    var lvl = 50, pol = false;
    H.slider(ctl, {label:'Level of automation', min:0, max:100, step:5, value:50, unit:'%', onInput:function(v){ lvl=v; draw(); }});
    H.toggle(ctl, {label:'Support policies', value:'off', options:[{value:'off',label:'None'},{value:'on',label:'Retraining + inclusive design'}], onChange:function(v){ pol = v==='on'; draw(); }});
    var rows = [
      ['Worker safety (fewer injuries)', function(a){ return 100*(1 - 0.7*a) ; }, 'individual', 'robots take dangerous tasks', 1],
      ['Access for people with disability', function(a,p){ return 50 + 35*a*(p?1.2:0.5) - (p?0:15*a); }, 'individual', 'voice control &amp; assistive tech, if designed inclusively', 1],
      ['Routine jobs remaining', function(a,p){ return 100*(1 - a*(p?0.45:0.8)); }, 'society', 'roles shift toward data, maintenance, oversight', 1],
      ['Production efficiency', function(a){ return 40 + 55*a; }, 'economy', 'faster, 24/7 output', 1],
      ['Waste &amp; emissions per unit', function(a,p){ return 100 - 60*a; }, 'environment', 'precision cuts scrap; data centres add energy use', 1],
      ['Share of wealth going to workers', function(a,p){ return 100*(1 - 0.5*a*(p?0.5:1)); }, 'economy', 'owners of automation capture gains unless redistributed', 1]
    ];
    function draw(){
      H.clear(g); var c = H.colors, a = lvl/100;
      T(g, 20, 26, 'Indicator (higher bar = better outcome)', c.fg2, 12.5, 'start', 700);
      rows.forEach(function(r, i){
        var y = 44 + i*46, v = H.clamp(r[1](a, pol), 0, 100), base = H.clamp(r[1](0, pol), 0, 100), good = v >= base;
        T(g, 20, y+14, r[0].replace('&amp;','&'), c.fg, 13, 'start', 600);
        T(g, 20, y+31, r[2]+' · '+r[3].replace('&amp;','&'), c.muted, 11.5);
        R(g, 360, y+2, 300, 24, '#162033', c.line2, 4);
        R(g, 360, y+2, 300*v/100, 24, good ? c.c3 : c.c4, 'none', 4);
        L(g, 360+300*base/100, y-2, 360+300*base/100, y+30, c.fg2, 1.5, '3 3');
        T(g, 672, y+20, Math.round(v)+'', good ? c.c3 : c.c4, 13, 'start', 700);
      });
      T(g, 360, 322, 'dashed line = value with no automation', c.muted, 11.5);
      ro.innerHTML = 'At <b class="v2">'+lvl+'%</b> automation '+(pol ? 'with <b class="v3">retraining and inclusive design</b>' : 'with <b style="color:'+c.bad+'">no support policies</b>')+': benefits (safety, efficiency, waste) rise, while jobs, access and wealth share depend on policy choices';
    }
    draw();
  }

  /* ---------------------------------------------------------------- 10 human behaviour */
  function vHuman(root, H){
    var svg = mkSvg(root, H, 720, 320), g = H.svgEl(svg,'g');
    var ctl = H.controls(root), opts = H.el('div',{'class':'controls'}, root), ro = H.readout(root);
    var mode = 'stress', stress = 20, size = 22, nopt = 8, loc = 'au', diet = 'none';
    var r = rng(77), sh = []; for (var i=0;i<40;i++) sh.push([gauss(r), gauss(r)]);
    var LOC = {
      au:{n:'Australia', date:'03/04/2026 = 3 April', week:'Monday', dir:'Left → right', col:'Red = stop / danger', name:'Given name, Family name'},
      us:{n:'USA', date:'03/04/2026 = March 4', week:'Sunday', dir:'Left → right', col:'Red = stop / danger', name:'Given name, Family name'},
      jp:{n:'Japan', date:'2026/04/03 (year first)', week:'Sunday / Monday', dir:'Left → right (or top-down)', col:'Red = luck, white = mourning', name:'Family name first'},
      sa:{n:'Saudi Arabia', date:'03/04/2026 (+ Hijri calendar)', week:'Sunday (Fri–Sat weekend)', dir:'Right → left (mirror the UI)', col:'Green = Islam, avoid cross symbols', name:'Often multi-part names'}
    };
    var MENU = [['Beef burger',{halal:0,veg:0,alc:0}],['Lamb kofta (halal)',{halal:1,veg:0,alc:0}],['Falafel wrap',{halal:1,veg:1,alc:0}],['Pork ribs',{halal:0,veg:0,alc:0}],['Wine-braised chicken',{halal:0,veg:0,alc:1}],['Garden salad',{halal:1,veg:1,alc:0}]];
    function setOpts(){
      H.clear(opts);
      if (mode==='stress'){
        H.slider(opts, {label:'Stress level', min:0, max:100, step:5, value:stress, unit:'%', onInput:function(v){ stress=v; draw(); }});
        H.slider(opts, {label:'Button size', min:12, max:60, step:2, value:size, unit:'px', onInput:function(v){ size=v; draw(); }});
        H.slider(opts, {label:'Menu options on screen', min:2, max:12, step:1, value:nopt, onInput:function(v){ nopt=v; draw(); }});
      } else if (mode==='culture') H.toggle(opts, {label:'User locale', value:loc, options:Object.keys(LOC).map(function(k){ return {value:k,label:LOC[k].n}; }), onChange:function(v){ loc=v; draw(); }});
      else H.toggle(opts, {label:'User belief / dietary requirement', value:diet, options:[{value:'none',label:'None'},{value:'halal',label:'Halal'},{value:'veg',label:'Vegetarian'},{value:'alc',label:'No alcohol'}], onChange:function(v){ diet=v; draw(); }});
    }
    H.toggle(ctl, {label:'Pattern', value:'stress', options:[{value:'stress',label:'Acute stress response'},{value:'culture',label:'Cultural protocols'},{value:'belief',label:'Belief systems'}], onChange:function(v){ mode=v; setOpts(); draw(); }});
    function draw(){
      H.clear(g); var c = H.colors, k;
      if (mode==='stress'){
        var sigma = 5 + stress*0.9, cx = 200, cy = 170, hits = 0;
        Ci(g, cx, cy, size, 'rgba(110,170,255,0.18)', c.c1, 2.5); T(g, cx, cy+4, 'TAP', c.c1, 11, 'middle', 700);
        sh.forEach(function(s){ var px = cx + s[0]*sigma, py = cy + s[1]*sigma, hit = Math.hypot(px-cx, py-cy) <= size; if (hit) hits++; Ci(g, px, py, 3.2, hit?c.c3:c.bad); });
        T(g, 200, 40, 'Where 40 taps land at this stress level', c.fg2, 12.5, 'middle', 600);
        var rt = (0.3 + 0.35*Math.log2(nopt+1)) * (1 + stress/60);
        T(g, 420, 70, 'Decision time (Hick–Hyman idea)', c.fg2, 12.5, 'start', 600);
        R(g, 420, 84, 260, 26, '#162033', c.line2, 4); R(g, 420, 84, H.clamp(260*rt/6,0,260), 26, rt>3?c.c4:c.c2, 'none', 4);
        T(g, 420, 134, rt.toFixed(1)+' s to choose among '+nopt+' options', c.fg, 13, 'start', 700);
        T(g, 420, 170, 'Stress narrows attention, weakens fine motor control and', c.muted, 12);
        T(g, 420, 188, 'slows choice. Design for it: big targets, few options,', c.muted, 12);
        T(g, 420, 206, 'one clear action, no memory demands, confirm to undo.', c.muted, 12);
        ro.innerHTML = 'hit rate <b class="'+(hits>=32?'v3':'v4')+'">'+Math.round(hits/40*100)+'%</b> · scatter σ = <b class="v2">'+sigma.toFixed(0)+' px</b> vs target radius <b class="v1">'+size+' px</b>';
      } else if (mode==='culture'){
        var L0 = LOC[loc], labs = [['Date format',L0.date],['Week starts',L0.week],['Reading direction',L0.dir],['Colour meaning',L0.col],['Name order',L0.name]];
        T(g, 30, 36, 'Interface conventions for a user in '+L0.n, c.fg, 15, 'start', 700);
        labs.forEach(function(row, j){ var y = 56 + j*46; R(g, 30, y, 660, 38, '#162033', c.line2, 6); T(g, 44, y+24, row[0], c.c1, 13, 'start', 700); T(g, 220, y+24, row[1], c.fg, 13.5); });
        T(g, 30, 310, 'Localise formats, direction, symbols and imagery; do not assume the developer’s culture is the default.', c.muted, 12);
        ro.innerHTML = 'Selected locale: <b class="v1">'+L0.n+'</b> · cultural protocols change layout, language, colour, imagery and etiquette, so they must be gathered from real users';
      } else {
        T(g, 30, 34, 'Recommendation feed (filters applied only if the user’s belief is respected)', c.fg2, 13, 'start', 700);
        var shown = 0;
        MENU.forEach(function(it, j){
          var okf = diet==='none' || (diet==='halal' && it[1].halal && !it[1].alc) || (diet==='veg' && it[1].veg) || (diet==='alc' && !it[1].alc);
          if (okf) shown++;
          var y = 54 + j*40; R(g, 30, y, 420, 32, '#162033', okf?c.c3:c.line2, 6, okf?2:1);
          T(g, 46, y+21, it[0], okf?c.fg:c.muted, 13.5, 'start', okf?700:400);
          T(g, 440, y+21, okf?'✓ shown':'hidden', okf?c.c3:c.muted, 12, 'end', 600);
        });
        T(g, 480, 80, 'Design choices', c.c2, 13, 'start', 700);
        ['Ask preference (opt-in), never infer', 'Store it as sensitive data', 'Let users change or delete it', 'Test with the communities affected'].forEach(function(s2, j){ T(g, 480, 104+j*22, '• '+s2, c.fg2, 12.5); });
        ro.innerHTML = 'Showing <b class="v3">'+shown+'/6</b> items for <b class="v2">'+(diet==='none'?'no stated requirement':diet)+'</b> · beliefs shape what users trust, accept and need from software';
      }
    }
    setOpts(); draw();
  }

  /* ---------------------------------------------------------------- 11 bias */
  function vBias(root, H){
    var ctl = H.controls(root), cv = H.canvas(root, 720, 320), ro = H.readout(root);
    var share = 10, flip = 0;
    H.slider(ctl, {label:'Group B share of training data', min:5, max:50, step:5, value:10, unit:'%', onInput:function(v){ share=v; draw(); }});
    H.slider(ctl, {label:'Human labeller bias (B positives mislabelled)', min:0, max:40, step:5, value:0, unit:'%', onInput:function(v){ flip=v; draw(); }});
    var muA = [0, 2.4], muB = [1.0, 3.4];
    function acc(t, mu){ return 0.5*Phi(t-mu[0]) + 0.5*(1-Phi(t-mu[1])); }
    function pdf(x, m){ return Math.exp(-0.5*(x-m)*(x-m))/Math.sqrt(2*Math.PI); }
    function draw(){
      cv.clear(); var ctx = cv.ctx, c = H.colors, s = share/100, f = flip/100, bt = -1, be = 9, t;
      for (t=-1; t<=5; t+=0.01){
        var eA = 0.5*(1-Phi(t-muA[0])) + 0.5*Phi(t-muA[1]);
        var eB = 0.5*(1-Phi(t-muB[0])) + 0.5*(1-f)*Phi(t-muB[1]) + 0.5*f*(1-Phi(t-muB[1]));
        var e = (1-s)*eA + s*eB; if (e < be){ be = e; bt = t; }
      }
      var a = H.axes(cv, {x0:-3, x1:6, y0:0, y1:0.45, xlabel:'model input score', ylabel:'density', pad:{l:52,r:230,t:14,b:38}, yticks:3});
      [[muA[0],c.c1,false],[muA[1],c.c1,true],[muB[0],c.c2,false],[muB[1],c.c2,true]].forEach(function(o){ a.plot(function(x){ return pdf(x,o[0]); }, o[1], o[2]?3:1.6, -3, 6, 160); });
      ctx.strokeStyle = c.c5; ctx.lineWidth = 2.4; ctx.beginPath(); ctx.moveTo(a.X(bt), a.Y(0.45)); ctx.lineTo(a.X(bt), a.Y(0)); ctx.stroke();
      ctx.fillStyle = c.c5; ctx.font = '12px system-ui'; ctx.fillText('learned cut-off', a.X(bt)+6, a.Y(0.43));
      var aA = acc(bt, muA), aB = acc(bt, muB), bx = 520;
      ctx.fillStyle = c.fg2; ctx.font = '600 12.5px system-ui'; ctx.fillText('Accuracy on unseen people', bx, 36);
      [['Group A', aA, c.c1], ['Group B', aB, c.c2]].forEach(function(o, j){ var y = 56 + j*52; ctx.fillStyle = '#162033'; ctx.fillRect(bx, y, 180, 26); ctx.fillStyle = o[2]; ctx.fillRect(bx, y, 180*o[1], 26); ctx.fillStyle = c.fg; ctx.font = '700 13px system-ui'; ctx.fillText(o[0]+'  '+Math.round(o[1]*100)+'%', bx+6, y+18); });
      ctx.fillStyle = c.muted; ctx.font = '12px system-ui'; ctx.fillText('Thick = positive class, thin = negative.', 70, 308);
      ctx.fillStyle = Math.abs(aA-aB) > 0.08 ? c.bad : c.c3; ctx.font = '700 13px system-ui'; ctx.fillText('Gap: '+Math.round(Math.abs(aA-aB)*100)+' points', bx, 180);
      ro.innerHTML = 'overall (weighted by training mix) = <b>'+Math.round(((1-s)*aA+s*aB)*100)+'%</b> hides a <b style="color:'+(Math.abs(aA-aB)>0.08?c.bad:c.c3)+'">'+Math.round(Math.abs(aA-aB)*100)+'-point</b> gap between groups';
    }
    draw();
  }

  /* ================================================================ module */
  HSC.registerModule({
    subject: 'software',
    id: 's3',
    title: 'Software automation',
    order: 3,
    part: 1,
    topics: [
      {
        id: 's3a-t1', title: 'Algorithms in machine learning',
        iq: 'How do software engineers use machine learning algorithms to automate decisions and predictions?',
        points: [
          {
            id: 's3a-t1-1', title: 'ML supporting DevOps, RPA and BPA',
            syllabus: 'Investigate how machine learning (ML) supports automation through the use of DevOps, robotic process automation (RPA) and business process automation (BPA).',
            intuition: '<p>Automation without ML follows fixed rules: do exactly what the script says. ML adds a learned judgement step, so the system can score an invoice, a code change or a loan application and decide whether it is safe to proceed automatically or needs a human.</p>',
            visual: { init: vAutomation },
            formula: '<div class="eq"><span class="e">automation rate = <span class="v3">auto-processed</span> ÷ <span class="v5">total</span></span><span class="e">process if <span class="v1">confidence</span> ≥ <span class="v2">θ</span>, else <span class="v1">human review</span></span></div><ul class="vars"><li><b class="v3">DevOps</b> ML predicts failing builds, flags risky commits, tunes CI/CD pipelines</li><li><b class="v2">RPA</b> software bots mimic clicks and keystrokes; ML reads unstructured input</li><li><b class="v1">BPA</b> end-to-end workflows (approvals, onboarding) with ML decision points</li></ul>',
            trap: '<b>Trap:</b> RPA on its own is rule-based, not ML. Say that ML is what lets automation handle variation (messy invoices, unusual data) and that a confidence threshold keeps humans in the loop.',
            check: {
              q: 'A company uses an RPA bot to process 400 supplier invoices each day. An ML model auto-processes the invoices it scores at 0.85 confidence or higher, which is 70% of invoices. The rest go to staff. Of the auto-processed invoices, 3% contain an error. (a) Calculate how many invoices go to staff and how many auto-processed errors occur per day. (b) Outline how adding ML changes what an RPA bot can do.',
              marks: 4,
              steps: ['Auto-processed = 0.70 × 400 = <b>280</b> invoices.', 'Sent to staff = 400 − 280 = <b>120</b> invoices per day.', 'Errors = 0.03 × 280 = <b>8.4 ≈ 8</b> invoices per day.', 'A plain RPA bot only repeats fixed rules on structured input. With ML it can read varied or unstructured invoices (for example extract fields from different layouts) and decide, with a confidence score, which ones to process or send to a person.'],
              criteria: [['Calculates 120 invoices sent to staff', 1], ['Calculates 8 (8.4) auto-processed errors', 1], ['States RPA alone is fixed-rule / structured-input only', 1], ['Outlines ML handling variation or giving a confidence-based decision', 1]]
            }
          },
          {
            id: 's3a-t1-2', title: 'Artificial intelligence vs machine learning',
            syllabus: 'Distinguish between artificial intelligence (AI) and ML.',
            intuition: '<p>AI is the big goal: machines doing things that look intelligent. ML is one way to get there, where the program learns patterns from data instead of being given every rule. Deep learning is a further subset using many-layered neural networks.</p>',
            visual: { init: vAIML },
            formula: PRE+'<span style="color:#7cc4ff">AI</span>  ⊃  <span style="color:#6fdc8c">ML</span>  ⊃  <span style="color:#ff8fb8">Deep learning</span>\n\n<span style="color:#7cc4ff">AI</span>: any technique giving machine "intelligent" behaviour\n    (rules, search, expert systems, ML)\n<span style="color:#6fdc8c">ML</span>: behaviour learned from data, improves with experience\nrules written by humans   → AI but NOT ML\nweights learned from data → ML</pre>',
            trap: '<b>Trap:</b> “AI and ML are the same” loses the mark. Every ML system is AI, but not every AI system is ML: a hand-coded rule engine is AI without learning.',
            check: {
              q: 'A bank has two fraud systems. System A contains 200 if-then rules written by analysts. System B is a model trained on 5 million past transactions labelled fraud / not fraud. Distinguish between AI and ML using these two systems.',
              marks: 3,
              steps: ['AI is the broad field of making machines behave intelligently, so <b>both</b> systems are AI.', 'ML is the subset where the program <b>learns patterns from data</b>; System B is ML because its decision rule is learned from labelled transactions.', 'System A is AI but not ML because its rules are fixed by humans and do not change from experience.'],
              criteria: [['Defines AI as broad / intelligent behaviour (both systems qualify)', 1], ['Defines ML as learning from data, linked to System B', 1], ['Explains System A is not ML because rules are hand-written / fixed', 1]]
            }
          },
          {
            id: 's3a-t1-3', title: 'Models of training ML',
            syllabus: 'Explore models of training ML: supervised learning, unsupervised learning, semi-supervised learning, reinforcement learning.',
            intuition: '<p>The four models differ in what feedback the learner gets. Supervised has a teacher with answers, unsupervised has none, semi-supervised has a few answers, and reinforcement learning only receives rewards for actions it tries.</p>',
            visual: { init: vTraining },
            formula: '<div class="eq"><span class="e"><span class="v1">Supervised</span>: (x, <span class="v1">label</span>) → f(x)</span><span class="e"><span class="v3">Unsupervised</span>: x → groups</span></div><div class="eq"><span class="e"><span class="v4">Semi</span>: few labels + many unlabelled</span><span class="e"><span class="v2">RL</span>: Q ← Q + α[r + γ·max Q′ − Q]</span></div><ul class="vars"><li><b class="v1">Supervised</b> spam filter, price prediction</li><li><b class="v3">Unsupervised</b> customer segmentation</li><li><b class="v4">Semi-supervised</b> labelling a few medical scans</li><li><b class="v2">Reinforcement</b> game AI, robot control</li></ul>',
            trap: '<b>Trap:</b> do not describe clustering as supervised just because the output has groups. If the training data has no labels, it is unsupervised. Reinforcement learning learns from reward, not from labelled examples.',
            check: {
              q: '(a) Identify the type of ML training used in each case: (i) emails already tagged “spam” or “not spam” train a filter; (ii) a shop groups customers by buying habits with no predefined groups; (iii) a delivery robot gains points for fast deliveries and loses points for collisions. (b) Explain why a hospital might choose semi-supervised learning to classify scans.',
              marks: 4,
              steps: ['(i) <b>Supervised</b> (labelled data).', '(ii) <b>Unsupervised</b> (no labels, finds structure itself).', '(iii) <b>Reinforcement</b> learning (learns from rewards and penalties).', '(b) Labelling scans needs expensive specialists, so only a small set is labelled; semi-supervised learning uses those few labels plus many unlabelled scans to train an accurate model at lower cost.'],
              criteria: [['Identifies supervised for (i)', 1], ['Identifies unsupervised for (ii)', 1], ['Identifies reinforcement for (iii)', 1], ['Explains few labels + many unlabelled scans reduces labelling cost', 1]]
            }
          },
          {
            id: 's3a-t1-4', title: 'Applications: forecasting, assistants, image recognition',
            syllabus: 'Investigate common applications of key ML algorithms: data analysis and forecasting, virtual personal assistants, image recognition.',
            intuition: '<p>Forecasting fits a model to past numbers to predict future ones. A virtual assistant turns messy speech into an intent it can act on. Image recognition turns pixels into features, then into a label.</p>',
            visual: { init: vApps },
            formula: '<div class="eq"><span class="e"><span class="v2">forecast</span> ŷ = <span class="v1">m</span>·t + <span class="v5">c</span></span></div><div class="eq"><span class="e">speech → <span class="v1">tokens</span> → <span class="v2">intent</span> → <span class="v3">action</span></span><span class="e">pixels → <span class="v1">features</span> → <span class="v3">label</span></span></div><ul class="vars"><li><b class="v2">Forecasting</b> regression, time series (sales, demand)</li><li><b class="v1">Assistants</b> speech recognition + NLP intent classification</li><li><b class="v3">Image recognition</b> convolutional neural networks</li></ul>',
            trap: '<b>Trap:</b> name the algorithm family as well as the application. “Forecasting uses regression to predict a numeric value” scores; “it predicts the future” does not.',
            check: {
              q: 'Explain why a virtual personal assistant needs ML to treat “Play some chill music” and “Put on relaxing songs” as the same request.',
              marks: 3,
              steps: ['A fixed rule or keyword list would only match the exact words it was given, so different wording fails.', 'An ML language model is trained on many example phrases labelled with intents, so it learns that different words with similar meaning map to the same intent (play music).', 'It then assigns a confidence to the intent and acts on it, handling new phrasings it has never seen.'],
              criteria: [['Identifies rule or keyword matching cannot cope with varied wording', 1], ['Explains ML learns the mapping from many labelled examples', 1], ['Links to classifying intent with confidence / generalising to new phrases', 1]]
            }
          },
          {
            id: 's3a-t1-5', title: 'Decision trees and neural networks',
            syllabus: 'Research models used by software engineers to design and analyse ML: decision trees, neural networks.',
            intuition: '<p>A decision tree asks a chain of yes/no questions, so you can read exactly why it decided. A neural network passes numbers through layers of weighted connections; it is more powerful on complex patterns but much harder to explain.</p>',
            visual: { init: vTreeNN },
            formula: '<div class="eq"><span class="e"><span class="v1">tree</span>: if feature ≥ <span class="v2">threshold</span> → branch</span></div><div class="eq"><span class="e"><span class="v5">a</span> = σ( Σ <span class="v1">w</span><sub>i</sub><span class="v3">x</span><sub>i</sub> + <span class="v2">b</span> )</span><span class="e">σ(z) = 1 ÷ (1 + e<sup>−z</sup>)</span></div><ul class="vars"><li><b class="v1">w</b> weight (learned)</li><li><b class="v3">x</b> input value</li><li><b class="v2">b</b> bias / threshold</li><li><b class="v5">a</b> neuron activation</li></ul>',
            trap: '<b>Trap:</b> compare models in context. Trees are <i>interpretable</i> and fast to train; neural networks suit images and speech but are a “black box” needing more data.',
            check: {
              q: 'A loan tree is: credit score ≥ 650? If yes, income ≥ $60k? (yes: APPROVE, no: REVIEW). If credit score is below 650: REJECT. (a) Classify an applicant with credit score 700 and income $55k, and one with credit score 620 and income $90k. (b) Explain one advantage of a decision tree over a neural network for this bank.',
              marks: 4,
              steps: ['Applicant 1: 700 ≥ 650 → yes; income 55 &lt; 60 → <b>REVIEW</b>.', 'Applicant 2: 620 &lt; 650 → <b>REJECT</b> (income is never checked).', 'Advantage: the tree is interpretable, so the bank can show a customer exactly which rule led to the decision, which supports fairness and regulatory explanation; a neural network cannot easily be explained.'],
              criteria: [['Correctly classifies applicant 1 as REVIEW', 1], ['Correctly classifies applicant 2 as REJECT', 1], ['States interpretability / explainability as the advantage', 1], ['Links explanation to the loan context (justifying decisions)', 1]]
            }
          },
          {
            id: 's3a-t1-6', title: 'Linear, logistic regression and K-nearest neighbour',
            syllabus: 'Describe types of algorithms associated with ML: linear regression, logistic regression, K-nearest neighbour.',
            intuition: '<p>Linear regression draws the line that best fits the data to predict a number. Logistic regression squashes a line through an S-curve to output a probability for a yes/no class. K-nearest neighbour does no learning up front: it finds the K closest examples and lets them vote.</p>',
            visual: { init: vAlgos },
            formula: '<div class="eq"><span class="e"><span class="v2">linear</span>: ŷ = <span class="v1">m</span>x + c</span><span class="e"><span class="v2">logistic</span>: p = <span class="frac"><span>1</span><span>1 + e<sup>−z</sup></span></span>, z = <span class="v1">w</span>(x − <span class="v2">x₀</span>)</span></div><div class="eq"><span class="e"><span class="v1">KNN</span>: distance d = √((x₁−x₂)² + (y₁−y₂)²), majority vote of K</span></div><ul class="vars"><li><b class="v4">MSE</b> mean of (y − ŷ)² for regression</li><li><b class="v1">K</b> neighbours: small = noisy, large = blurry</li></ul>',
            trap: '<b>Trap:</b> logistic <i>regression</i> is a <b>classification</b> algorithm (it outputs a probability for a category). Only linear regression predicts a continuous numeric value.',
            check: {
              q: 'A model for exam marks is ŷ = 12 + 6.5x where x is hours studied. (a) Predict the mark for 4.5 hours. (b) A logistic model has z = 1.2 for a student. Calculate p = 1 ÷ (1 + e<sup>−z</sup>). (c) A K-nearest-neighbour model with K = 3 finds neighbours of classes A, B, B. State the predicted class.',
              marks: 4,
              steps: ['(a) ŷ = 12 + 6.5 × 4.5 = 12 + 29.25 = <b>41.25 (≈ 41 marks)</b>.', '(b) e<sup>−1.2</sup> = 0.301, so p = 1 ÷ 1.301 = <b>0.77</b>.', '(c) Majority of 3 neighbours is B (2 votes to 1) → <b>class B</b>.'],
              criteria: [['Correct linear prediction 41.25', 1], ['Correct substitution into the logistic formula', 1], ['Correct probability ≈ 0.77', 1], ['Majority vote gives class B', 1]]
            }
          }
        ]
      },
      {
        id: 's3a-t2', title: 'Programming for automation',
        iq: 'How can object-oriented programs implement regression and neural network models to make predictions?',
        points: [
          {
            id: 's3a-t2-1', title: 'OOP regression models: linear, polynomial, logistic',
            syllabus: 'Design, develop and apply ML regression models using an OOP to predict numeric values: linear regression, polynomial regression, logistic regression.',
            intuition: '<p>Each model is a class: its attributes hold the learned parameters, fit() learns them from training data, and predict() uses them on new inputs. Raising the polynomial degree adds flexibility, but too much flexibility just memorises noise.</p>',
            visual: { init: vRegOOP },
            formula: PRE+'<span style="color:#7cc4ff">class</span> PolynomialRegression:\n    <span style="color:#7cc4ff">def</span> __init__(self, <span style="color:#ffb86b">degree</span>):\n        self.degree = degree      <span style="color:#7d8aa3"># hyper-parameter</span>\n        self.<span style="color:#6fdc8c">coef</span> = []         <span style="color:#7d8aa3"># learned parameters</span>\n    <span style="color:#7cc4ff">def</span> fit(self, xs, ys):\n        self.<span style="color:#6fdc8c">coef</span> = least_squares(xs, ys, self.degree)\n    <span style="color:#7cc4ff">def</span> predict(self, x):\n        <span style="color:#7cc4ff">return</span> sum(c * x**i <span style="color:#7cc4ff">for</span> i, c <span style="color:#7cc4ff">in</span> enumerate(self.<span style="color:#6fdc8c">coef</span>))</pre><div class="eq"><span class="e">MSE = (1/n) Σ (<span class="v1">y</span> − <span class="v2">ŷ</span>)²</span></div>',
            trap: '<b>Trap:</b> always evaluate on <i>test</i> data. A low training error with a high test error means overfitting, not a good model. Match the model to the task: numeric target → linear/polynomial; yes/no probability → logistic.',
            check: {
              q: 'A LinearRegression class has attributes <code>slope</code> and <code>intercept</code> set by fit(). (a) Write the predict(self, x) method. (b) A degree-8 polynomial has training MSE 0.1 but test MSE 9.6. Identify the problem, explain why it happens and suggest one fix.',
              marks: 5,
              steps: ['(a) <code>def predict(self, x):</code> <code>&nbsp;&nbsp;&nbsp;return self.slope * x + self.intercept</code> (uses stored attributes, returns the value).', '(b) The model is <b>overfitting</b>.', 'The high-degree curve has so much flexibility that it memorised noise in the training points, so it fails on unseen data (test MSE ≫ training MSE).', 'Fix: lower the degree, add more training data, or use regularisation / cross-validation.'],
              criteria: [['Method defined with self and x parameters', 1], ['Returns slope × x + intercept using the attributes', 1], ['Identifies overfitting', 1], ['Explains it memorised noise / poor generalisation', 1], ['Suggests a valid fix', 1]]
            }
          },
          {
            id: 's3a-t2-2', title: 'OOP neural network models',
            syllabus: 'Apply neural network models using an OOP to make predictions.',
            intuition: '<p>A neural network class stores weights and biases, runs inputs forward through the layers to make a prediction, then uses backpropagation to nudge every weight so the error shrinks. Repeating this over many epochs is training.</p>',
            visual: { init: vNNOOP },
            formula: PRE+'<span style="color:#7cc4ff">class</span> NeuralNet:\n    <span style="color:#7cc4ff">def</span> __init__(self, n_hidden):\n        self.<span style="color:#7cc4ff">W1</span>, self.<span style="color:#7cc4ff">W2</span> = random_weights(n_hidden)\n    <span style="color:#7cc4ff">def</span> forward(self, x):          <span style="color:#7d8aa3"># predict</span>\n        h = tanh(self.W1 @ x + self.b1)\n        <span style="color:#7cc4ff">return</span> sigmoid(self.W2 @ h + self.b2)\n    <span style="color:#7cc4ff">def</span> train(self, X, Y, <span style="color:#ffb86b">lr</span>):    <span style="color:#7d8aa3"># backpropagation</span>\n        <span style="color:#7cc4ff">for</span> w <span style="color:#7cc4ff">in</span> weights: w -= <span style="color:#ffb86b">lr</span> * gradient(w)</pre><div class="eq"><span class="e"><span class="v1">w</span> ← <span class="v1">w</span> − <span class="v2">α</span> · ∂Loss/∂<span class="v1">w</span></span></div>',
            trap: '<b>Trap:</b> separate <i>training</i> (weights change, uses labelled data) from <i>prediction</i> (forward pass only, weights fixed). Learning rate too high overshoots; too low barely learns.',
            check: {
              q: 'A neuron has inputs x = (0.5, 1.0), weights w = (0.8, −0.4) and bias b = 0.1, with a ReLU activation, ReLU(z) = max(0, z). (a) Calculate its output. (b) Explain the role of the learning rate when the network is trained.',
              marks: 4,
              steps: ['Weighted sum: 0.5 × 0.8 = 0.4 and 1.0 × (−0.4) = −0.4, total 0.0.', 'Add bias: z = 0.0 + 0.1 = <b>0.1</b>.', 'ReLU(0.1) = <b>0.1</b>.', 'The learning rate sets how big each weight update is: too large makes training overshoot and become unstable; too small makes learning very slow.'],
              criteria: [['Correct weighted sum 0.0', 1], ['Adds bias to get z = 0.1', 1], ['Applies ReLU to give output 0.1', 1], ['Explains learning rate controls step size of weight updates (overshoot vs slow)', 1]]
            }
          }
        ]
      },
      {
        id: 's3a-t3', title: 'Significance and impact of ML and AI',
        iq: 'How do automation, human behaviour and data bias shape the impact of ML and AI solutions?',
        points: [
          {
            id: 's3a-t3-1', title: 'Impact of automation on people, society and environment',
            syllabus: 'Assess the impact of automation on the individual, society and the environment: safety of workers, people with disability, nature and skills required for employment, production efficiency, waste and the environment, the economy and distribution of wealth.',
            intuition: '<p>Automation moves risk and effort from people to machines. That can make work safer, products cheaper and waste lower, but it also changes which jobs exist and who captures the savings, so the outcome depends on the policies and design choices around it.</p>',
            visual: { init: vImpact },
            formula: '<div class="eq"><span class="e"><span class="v3">Individual</span>: safety, access, skills</span><span class="e"><span class="v1">Society</span>: jobs, inequality</span><span class="e"><span class="v5">Environment</span>: waste, energy</span></div><ul class="vars"><li><b class="v3">+</b> dangerous tasks removed, assistive tech, 24/7 efficiency, less scrap</li><li><b class="v4">−</b> routine job loss, deskilling, energy use, wealth concentrated in owners</li><li><b class="v2">Assess</b> = weigh both sides, then make a judgement</li></ul>',
            trap: '<b>Trap:</b> “Assess” demands a judgement. Give a benefit and a cost for the specific group in the scenario, then conclude which outweighs which and under what conditions.',
            check: {
              q: 'A warehouse replaces manual pickers with autonomous robots. Assess the impact of this automation on the workers and the environment.',
              marks: 5,
              steps: ['Safety: robots take over heavy lifting and forklift traffic, so injury rates fall for the remaining staff.', 'Employment: routine picking jobs fall, while new roles in robot maintenance, data and supervision need new skills; displaced workers need retraining.', 'Environment: optimised routes and precise picking cut errors, returns and wasted packaging, but robots and servers use extra electricity.', 'Judgement: benefits for safety and waste are large, but the overall impact is positive only if affected workers are retrained and energy comes from low-emission sources.'],
              criteria: [['Identifies a safety benefit linked to the warehouse', 1], ['Identifies job loss or changed skills for workers', 1], ['Identifies an environmental effect (waste or energy)', 1], ['Gives a balanced consideration of both positive and negative', 1], ['Makes a clear judgement with a condition', 1]]
            }
          },
          {
            id: 's3a-t3-2', title: 'Human behaviour patterns in ML/AI development',
            syllabus: 'Explore by implementation how patterns in human behaviour influence ML and AI software development: psychological responses, patterns related to acute stress response, cultural protocols, belief systems.',
            intuition: '<p>Software is used by people, and people behave in patterns. Under acute stress they tap less accurately, choose slower and miss details; in different cultures dates, colours and etiquette differ; and beliefs decide what users accept. Good ML and AI design builds those patterns in.</p>',
            visual: { init: vHuman },
            formula: '<div class="eq"><span class="e"><span class="v2">stress</span> ↑ → <span class="v4">accuracy</span> ↓, <span class="v1">decision time</span> ↑</span></div><div class="eq"><span class="e">time ≈ a + b · log₂(<span class="v3">options</span> + 1) × (1 + <span class="v2">stress</span>)</span></div><ul class="vars"><li><b class="v2">Acute stress</b> large targets, one action, plain language</li><li><b class="v1">Culture</b> locale formats, reading direction, symbols</li><li><b class="v3">Belief</b> dietary, religious, privacy expectations</li></ul>',
            trap: '<b>Trap:</b> tie the behaviour to a concrete design decision (for example “larger confirm buttons because stress reduces fine motor control”). Naming the pattern alone earns little.',
            check: {
              q: 'A bushfire-warning app uses ML to send alerts and ask residents to choose an evacuation route. Explain how the design should respond to acute stress response and to one cultural protocol.',
              marks: 4,
              steps: ['Acute stress narrows attention, weakens fine motor control and slows decisions, so show only 2-3 route options, use large buttons and one clear instruction per screen.', 'Avoid asking users to remember or type information; pre-fill location and use sound and colour with icons.', 'Cultural protocol: provide alerts in the languages of the local communities and respect conventions such as right-to-left layouts and culturally appropriate imagery so every resident can act on the message.'],
              criteria: [['Describes an effect of acute stress (reduced attention, motor control or slower decisions)', 1], ['Gives a design response linked to that effect (few options, large buttons)', 1], ['Identifies a relevant cultural protocol (language, layout, imagery)', 1], ['Applies it to the bushfire / evacuation context', 1]]
            }
          },
          {
            id: 's3a-t3-3', title: 'Human and dataset bias',
            syllabus: 'Investigate the effect of human and dataset source bias in the development of ML and AI solutions.',
            intuition: '<p>A model only knows the data it was shown. If one group dominates the dataset, the model optimises for them. If human labellers carried prejudices into the labels, the model learns and repeats them, and then makes the biased decision at scale.</p>',
            visual: { init: vBias },
            formula: '<div class="eq"><span class="e">overall = (1 − <span class="v2">s</span>) · acc<sub>A</sub> + <span class="v2">s</span> · acc<sub>B</sub></span><span class="e">gap = |acc<sub>A</sub> − acc<sub>B</sub>|</span></div><ul class="vars"><li><b class="v2">s</b> share of group B in the data</li><li><b class="v1">Dataset bias</b> unrepresentative or skewed sample</li><li><b class="v4">Human bias</b> prejudiced labelling or design choices</li></ul>',
            trap: '<b>Trap:</b> a high overall accuracy can hide poor performance on a minority group. Check accuracy <i>per group</i>, and name the source of bias (sampling, labelling or design).',
            check: {
              q: 'A face-recognition system is trained with 90% images of Group A and 10% of Group B. It is 96% accurate on Group A and 78% on Group B. (a) Calculate the overall accuracy for a test set with the same 90:10 mix. (b) Identify the source of bias. (c) Explain why the overall figure is misleading and suggest one fix.',
              marks: 5,
              steps: ['(a) 0.9 × 96 + 0.1 × 78 = 86.4 + 7.8 = <b>94.2%</b>.', '(b) <b>Dataset (sampling) bias</b>: Group B is under-represented in the training data.', '(c) The high overall figure is dominated by Group A, hiding an 18-point accuracy gap, so Group B users face many more errors.', 'Fix: collect a balanced, representative dataset or re-weight, and report accuracy for each group.'],
              criteria: [['Correct substitution into weighted average', 1], ['Correct answer 94.2%', 1], ['Identifies dataset / sampling bias', 1], ['Explains overall accuracy hides the group gap', 1], ['Suggests a valid fix (balanced data, per-group testing)', 1]]
            }
          }
        ]
      }
    ]
  });
})();
