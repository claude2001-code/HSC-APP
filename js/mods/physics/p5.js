(function(){
  var G = 9.8, D2R = Math.PI/180;
  // throttled loop (~30 fps) to keep many animated cards light
  function loop(H, root, fn){ var acc = 0; return H.loop(root, function(t, dt){ acc += dt; if (acc < 0.033 && dt > 0) return; var d = acc; acc = 0; fn(t, d); }); }
  function f(v, d){ return (Math.round(v*Math.pow(10,d))/Math.pow(10,d)).toFixed(d); }
  function txt(ctx, s, x, y, col, size, align){ ctx.save(); ctx.fillStyle = col; ctx.font = (size||12)+'px system-ui,sans-serif'; ctx.textAlign = align||'left'; ctx.fillText(s, x, y); ctx.restore(); }
  function stxt(g, H, x, y, s, col, size, anchor, weight){ return H.svgEl(g,'text',{x:x,y:y,fill:col||H.colors.fg2,'font-size':size||13,'text-anchor':anchor||'start','font-weight':weight||400}, s); }
  function bg(svg, H, w, h){ H.svgEl(svg,'rect',{x:0,y:0,width:w,height:h,fill:'#0f141d',rx:8}); }
  // projectile solver: u, theta(deg), h0 launch height -> object
  function proj(u, th, h0){
    var ux = u*Math.cos(th*D2R), uy = u*Math.sin(th*D2R);
    var tf = (uy + Math.sqrt(uy*uy + 2*G*h0))/G;
    var tTop = Math.max(0, uy/G), Hm = h0 + uy*uy/(2*G)*(uy>0?1:0);
    var vyf = uy - G*tf;
    return {ux:ux, uy:uy, tf:tf, tTop:tTop, Hm:Hm, R:ux*tf, vyf:vyf, vf:Math.sqrt(ux*ux+vyf*vyf), angf:Math.atan2(-vyf, ux)/D2R,
      x:function(t){ return ux*t; }, y:function(t){ return h0 + uy*t - 0.5*G*t*t; }};
  }

  HSC.registerModule({
    subject:'physics', id:'p5', title:'Module 5: Advanced Mechanics', order:5, part:1,
    topics:[
    { id:'p5a-t1', title:'Projectile Motion',
      iq:'Inquiry question: How can models that are used to explain projectile motion be used to analyse and make predictions?',
      points:[
      { id:'p5a-t1-1', title:'Resolving projectile motion into components',
        syllabus:'analyse the motion of projectiles by resolving the motion into horizontal and vertical components, making the following assumptions: a constant vertical acceleration due to gravity; zero air resistance',
        intuition:'<p>A projectile is really two independent motions running on the same clock. Sideways, nothing pushes it, so the horizontal velocity never changes. Vertically, gravity pulls it down at a constant 9.8 m s<sup>−2</sup>, exactly like a ball dropped straight down.</p>',
        visual:{ init:function(root,H){
          var cv = H.canvas(root, 720, 360), ctx = cv.ctx; var c = H.controls(root);
          var su = H.slider(c,{label:'Launch speed <span class="v1">u</span>',min:5,max:25,step:0.5,value:18,unit:'m/s',onInput:reset});
          var sth = H.slider(c,{label:'Launch angle <span class="v4">θ</span>',min:5,max:85,step:1,value:50,unit:'°',onInput:reset});
          var tg = H.toggle(c,{label:'Show',options:[{value:1,label:'Equal-time ghosts'},{value:0,label:'Ball only'}],value:1});
          var ro = H.readout(root);
          H.caption(root,'Ghost dots are 0.2 s apart: equal horizontal spacing (constant v<sub>x</sub>) but shrinking then growing vertical spacing (constant downward a).');
          var t0 = 0, tt = 0;
          function reset(){ tt = 0; }
          loop(H, root, function(t, dt){
            var P = proj(su.value, sth.value, 0);
            tt += dt; if (tt > P.tf + 0.8) tt = 0;
            var tc = Math.min(tt, P.tf);
            var sc = Math.min(620/Math.max(P.R, 1), 260/Math.max(P.Hm, 1), 20);
            var ox = 60, oy = 320; function X(x){ return ox + x*sc; } function Y(y){ return oy - y*sc; }
            cv.clear();
            ctx.strokeStyle = H.colors.line2; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(30, oy); ctx.lineTo(700, oy); ctx.stroke();
            ctx.strokeStyle = 'rgba(200,210,230,0.25)'; ctx.setLineDash([4,4]); ctx.beginPath();
            for (var i=0;i<=60;i++){ var ti = P.tf*i/60; if (i===0) ctx.moveTo(X(P.x(ti)),Y(P.y(ti))); else ctx.lineTo(X(P.x(ti)),Y(P.y(ti))); } ctx.stroke(); ctx.setLineDash([]);
            if (tg.value){
              for (var k=0; k*0.2 <= tc; k++){ var tk = k*0.2; var gx = X(P.x(tk)), gy = Y(P.y(tk));
                ctx.fillStyle = 'rgba(180,200,230,0.35)'; ctx.beginPath(); ctx.arc(gx, gy, 3.5, 0, 7); ctx.fill();
                ctx.fillStyle = H.colors.c1; ctx.fillRect(gx-1.5, oy+6, 3, 6);
                ctx.fillStyle = H.colors.c2; ctx.fillRect(18, gy-1.5, 6, 3);
              }
              txt(ctx,'x-positions',X(0),oy+26,H.colors.c1,11); txt(ctx,'y',10,40,H.colors.c2,11);
            }
            var bx = X(P.x(tc)), by = Y(P.y(tc)), vy = P.uy - G*tc, k2 = 4.2;
            H.ctxArrow(ctx, bx, by, bx + P.ux*k2, by, H.colors.c1, 2.6);
            H.ctxArrow(ctx, bx, by, bx, by - vy*k2, H.colors.c2, 2.6);
            H.ctxArrow(ctx, bx, by, bx + P.ux*k2, by - vy*k2, H.colors.fg, 1.6);
            H.ctxArrow(ctx, bx+18, by+8, bx+18, by+38, H.colors.c3, 2);
            txt(ctx,'v\u2093',bx+P.ux*k2+6,by+4,H.colors.c1,13); txt(ctx,'v\u1d67',bx+6,by-vy*k2+(vy>0?-4:14),H.colors.c2,13); txt(ctx,'g',bx+24,by+36,H.colors.c3,12);
            ctx.fillStyle = H.colors.fg; ctx.beginPath(); ctx.arc(bx, by, 6, 0, 7); ctx.fill();
            ctx.strokeStyle = H.colors.c4; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(X(0), oy, 30, -sth.value*D2R, 0); ctx.stroke();
            txt(ctx,'θ',X(0)+34,oy-6,H.colors.c4,13);
            ro.innerHTML = 't = <b>'+f(tc,2)+' s</b>   u<sub>x</sub> = u cos θ = <b>'+f(P.ux,2)+' m/s</b> (constant)   u<sub>y</sub> = u sin θ = <b>'+f(P.uy,2)+' m/s</b>\nv<sub>x</sub> = <b>'+f(P.ux,2)+' m/s</b>   v<sub>y</sub> = u<sub>y</sub> − gt = <b>'+f(vy,2)+' m/s</b>   a<sub>x</sub> = 0   a<sub>y</sub> = −9.8 m/s²';
          });
        }},
        formula:'<div class="eq"><span class="e"><span class="v1">u<sub>x</sub></span> = <span class="v5">u</span> cos <span class="v4">θ</span></span><span class="e"><span class="v2">u<sub>y</sub></span> = <span class="v5">u</span> sin <span class="v4">θ</span></span><span class="e"><span class="v1">v<sub>x</sub></span> = <span class="v1">u<sub>x</sub></span> (a<sub>x</sub> = 0)</span><span class="e"><span class="v2">v<sub>y</sub></span> = <span class="v2">u<sub>y</sub></span> + <span class="v3">a</span>t, &nbsp;<span class="v3">a</span> = −9.8 m s<sup>−2</sup></span></div><ul class="vars"><li><b class="v5">u</b> launch speed (m s<sup>−1</sup>)</li><li><b class="v4">θ</b> launch angle above horizontal</li><li><b class="v1">u<sub>x</sub>, v<sub>x</sub></b> horizontal velocity (constant)</li><li><b class="v2">u<sub>y</sub>, v<sub>y</sub></b> vertical velocity (changes)</li><li><b class="v3">a</b> = g, vertical acceleration only</li></ul>',
        trap:'<b>Trap:</b> At the top of the flight the <i>vertical</i> velocity is zero, not the velocity. The speed at the peak is u<sub>x</sub> = u cos θ, and the acceleration is still 9.8 m s<sup>−2</sup> down the whole time. Always state both assumptions (constant g, no air resistance) when asked to justify the model.',
        check:{ q:'A soccer ball is kicked from level ground at 18 m s<sup>−1</sup> at 35° above the horizontal. Assuming no air resistance, calculate (a) the horizontal and vertical components of the initial velocity, (b) the time of flight, and (c) the horizontal range. <i>(4 marks)</i>', marks:4,
          steps:['u<sub>x</sub> = 18 cos 35° = 14.7 m s<sup>−1</sup>; &nbsp;u<sub>y</sub> = 18 sin 35° = 10.3 m s<sup>−1</sup>.',
            'Vertically, lands at s<sub>y</sub> = 0: 0 = u<sub>y</sub>t − ½(9.8)t² ⇒ t = 2u<sub>y</sub>/g = 2(10.32)/9.8 = <b>2.1 s</b> (2.11 s).',
            'Horizontally, a<sub>x</sub> = 0: R = u<sub>x</sub>t = 14.75 × 2.107 = <b>31 m</b>.'],
          criteria:[['Correctly resolves both velocity components',1],['Correctly calculates time of flight using vertical motion',2],['Correctly calculates range using constant horizontal velocity',1]] }
      },
      { id:'p5a-t1-2', title:'Deriving max height, time of flight, range & final velocity',
        syllabus:'apply the modelling of projectile motion to quantitatively derive the relationships between initial velocity, launch angle, maximum height, time of flight, final velocity, launch height and horizontal range of the projectile (ACSPH099)',
        intuition:'<p>Every quantity falls out of the two component equations. Maximum height is where v<sub>y</sub> becomes zero; time of flight is where the vertical displacement brings the object back down to the ground; range is just u<sub>x</sub> × time of flight. Launching from a height adds extra fall time, so the best angle drops below 45°.</p>',
        visual:{ init:function(root,H){
          var cv = H.canvas(root, 720, 370), ctx = cv.ctx; var c = H.controls(root);
          var su = H.slider(c,{label:'<span class="v5">u</span>',min:5,max:30,step:0.5,value:20,unit:'m/s',onInput:draw});
          var sth = H.slider(c,{label:'<span class="v4">θ</span>',min:0,max:85,step:1,value:40,unit:'°',onInput:draw});
          var sh = H.slider(c,{label:'Launch height <span class="v6">h</span>',min:0,max:40,step:1,value:10,unit:'m',onInput:draw});
          var tg = H.toggle(c,{label:'Compare',options:[{value:1,label:'Complementary angle'},{value:0,label:'Off'}],value:1,onChange:draw});
          var ro = H.readout(root);
          function draw(){
            var P = proj(su.value, sth.value, sh.value), Q = proj(su.value, 90-sth.value, sh.value);
            var maxR = Math.max(P.R, tg.value?Q.R:0, 1), maxH = Math.max(P.Hm, tg.value?Q.Hm:0, 1);
            var sc = Math.min(600/maxR, 290/maxH);
            var ox = 70, oy = 335; function X(x){ return ox + x*sc; } function Y(y){ return oy - y*sc; }
            cv.clear();
            ctx.strokeStyle = H.colors.line2; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(20, oy); ctx.lineTo(710, oy); ctx.stroke();
            ctx.fillStyle = '#1b2433'; ctx.fillRect(ox-30, Y(sh.value), 30, sh.value*sc);
            if (sh.value>0){ txt(ctx,'h = '+sh.value+' m',ox-34,Y(sh.value/2)+4,H.colors.c6,12,'right'); }
            function path(Pp, col, w, dash){ ctx.strokeStyle = col; ctx.lineWidth = w; ctx.setLineDash(dash||[]); ctx.beginPath(); for (var i=0;i<=80;i++){ var ti = Pp.tf*i/80; if(i===0) ctx.moveTo(X(Pp.x(ti)),Y(Pp.y(ti))); else ctx.lineTo(X(Pp.x(ti)),Y(Pp.y(ti))); } ctx.stroke(); ctx.setLineDash([]); }
            if (tg.value) { path(Q, 'rgba(180,190,210,0.45)', 1.5, [5,4]); txt(ctx,(90-sth.value)+'°',X(Q.x(Q.tTop)),Y(Q.Hm)-8,H.colors.muted,11,'center'); }
            path(P, H.colors.fg, 2.4);
            // max height
            var tx = X(P.x(P.tTop)), ty = Y(P.Hm);
            ctx.strokeStyle = H.colors.c2; ctx.setLineDash([3,3]); ctx.beginPath(); ctx.moveTo(tx, ty); ctx.lineTo(tx, oy); ctx.stroke(); ctx.setLineDash([]);
            txt(ctx,'H = '+f(P.Hm,1)+' m',tx+6,ty-8,H.colors.c2,12);
            // range
            ctx.strokeStyle = H.colors.c3; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(X(0), oy+14); ctx.lineTo(X(P.R), oy+14); ctx.stroke();
            txt(ctx,'R = '+f(P.R,1)+' m',(X(0)+X(P.R))/2,oy+30,H.colors.c3,12,'center');
            // initial and final velocity
            var k = 3; H.ctxArrow(ctx, X(0), Y(sh.value), X(0)+P.ux*k, Y(sh.value)-P.uy*k, H.colors.c5, 2.4);
            txt(ctx,'u',X(0)+P.ux*k+4,Y(sh.value)-P.uy*k,H.colors.c5,13);
            var fx = X(P.R), fy = oy; H.ctxArrow(ctx, fx, fy, fx+P.ux*k, fy-P.vyf*k, H.colors.c4, 2.4);
            txt(ctx,'v (final)',fx+P.ux*k+4, Math.min(fy-P.vyf*k, 355),H.colors.c4,12);
            ctx.fillStyle = H.colors.c1; ctx.beginPath(); ctx.arc(tx, ty, 4, 0, 7); ctx.fill();
            ro.innerHTML = 'u<sub>x</sub> = '+f(P.ux,2)+' m/s   u<sub>y</sub> = '+f(P.uy,2)+' m/s\nTime to max height t = u<sub>y</sub>/g = <b>'+f(P.tTop,2)+' s</b>   Max height H = h + u<sub>y</sub>²/2g = <b>'+f(P.Hm,2)+' m</b>\nTime of flight (solve −h = u<sub>y</sub>t − ½gt²) = <b>'+f(P.tf,2)+' s</b>   Range R = u<sub>x</sub>t = <b>'+f(P.R,2)+' m</b>\nFinal velocity v = √(v<sub>x</sub>² + v<sub>y</sub>²) = <b>'+f(P.vf,2)+' m/s</b> at <b>'+f(P.angf,1)+'°</b> below horizontal'+(tg.value?'\nComplementary '+(90-sth.value)+'°: R = '+f(Q.R,2)+' m '+(sh.value===0?'(same range when h = 0)':'(not equal once h > 0)'):'');
          }
          draw();
        }},
        formula:'<div class="eq"><span class="e">t<sub>top</sub> = <span class="frac"><span><span class="v5">u</span> sin <span class="v4">θ</span></span><span>g</span></span></span><span class="e"><span class="v2">H</span> = <span class="v6">h</span> + <span class="frac"><span><span class="v5">u</span>² sin²<span class="v4">θ</span></span><span>2g</span></span></span><span class="e"><span class="v3">R</span> = <span class="frac"><span><span class="v5">u</span>² sin 2<span class="v4">θ</span></span><span>g</span></span> &nbsp;(h = 0)</span><span class="e">t<sub>flight</sub> = <span class="frac"><span>2<span class="v5">u</span> sin <span class="v4">θ</span></span><span>g</span></span> &nbsp;(h = 0)</span><span class="e"><span class="v4">v</span> = <span class="sqrt"><span>v<sub>x</sub>² + v<sub>y</sub>²</span></span></span></div><div class="eq"><span class="e">From the sheet: s = ut + ½at² &nbsp; v = u + at &nbsp; v² = u² + 2as</span></div><ul class="vars"><li><b class="v5">u</b> initial speed</li><li><b class="v4">θ</b> launch angle</li><li><b class="v2">H</b> maximum height</li><li><b class="v3">R</b> horizontal range</li><li><b class="v6">h</b> launch height</li><li><b class="v4">v</b> final velocity (magnitude + direction)</li></ul>',
        trap:'<b>Trap:</b> R = u² sin 2θ / g and t = 2u sin θ / g only work when launch and landing heights are equal. From a cliff, solve the vertical quadratic for t, and give the final velocity as a magnitude <i>and</i> direction (angle below the horizontal), or you lose a mark.',
        check:{ q:'A stone is thrown from the top of a 25 m cliff at 12 m s<sup>−1</sup>, 30° above the horizontal, and lands on flat ground below. Calculate (a) the time of flight, (b) the horizontal range, and (c) the velocity of the stone just before it hits the ground. <i>(5 marks)</i>', marks:5,
          steps:['u<sub>x</sub> = 12 cos 30° = 10.39 m s<sup>−1</sup>; u<sub>y</sub> = 12 sin 30° = 6.0 m s<sup>−1</sup> (up +).',
            'Vertical: −25 = 6.0t − 4.9t² ⇒ 4.9t² − 6.0t − 25 = 0 ⇒ t = [6.0 + √(36 + 490)]/9.8 = <b>2.95 s</b>.',
            'Range R = u<sub>x</sub>t = 10.39 × 2.953 = <b>30.7 m</b>.',
            'v<sub>y</sub> = u<sub>y</sub> + at = 6.0 − 9.8(2.953) = −22.9 m s<sup>−1</sup>; v<sub>x</sub> = 10.39 m s<sup>−1</sup>.',
            'v = √(10.39² + 22.9²) = <b>25.2 m s<sup>−1</sup></b> at tan<sup>−1</sup>(22.9/10.39) = <b>65.6° below the horizontal</b>.'],
          criteria:[['Resolves initial velocity and sets up vertical displacement equation with correct signs',1],['Correctly solves for time of flight',1],['Correctly calculates range',1],['Correctly calculates final velocity magnitude AND direction',2]] }
      },
      { id:'p5a-t1-3', title:'Investigation: validating projectile relationships',
        syllabus:'conduct a practical investigation to collect primary data in order to validate the relationships derived above',
        intuition:'<p>To validate R = u² sin 2θ / g, launch a ball at several angles with the same speed, measure each range several times, then plot R against sin 2θ. If the model holds, you get a straight line through the origin with gradient u²/g. Scatter comes from random error; a systematic drop-off hints at air resistance or an inconsistent launch speed.</p>',
        visual:{ init:function(root,H){
          var cv = H.canvas(root, 720, 340), ctx = cv.ctx; var c = H.controls(root);
          var su = H.slider(c,{label:'Launcher speed <span class="v5">u</span>',min:3,max:8,step:0.1,value:6,unit:'m/s',onInput:function(){ data=[]; draw(); }});
          var sth = H.slider(c,{label:'Angle <span class="v4">θ</span>',min:10,max:80,step:5,value:45,unit:'°'});
          var sn = H.slider(c,{label:'Random error',min:0,max:10,step:1,value:4,unit:'%',onInput:draw});
          var mode = H.toggle(c,{label:'Plot',options:[{value:'th',label:'R vs θ'},{value:'s2',label:'R vs sin 2θ'}],value:'s2',onChange:draw});
          var data = [];
          var seed = 7; function rnd(){ seed = (seed*16807) % 2147483647; return (seed-1)/2147483646; }
          function gauss(){ return (rnd()+rnd()+rnd()-1.5)/0.5*0.5; }
          var b1 = H.el('div',{'class':'ctl',style:{flex:'0 1 auto'}},c);
          H.button(b1,'Fire 3 trials',function(){ for (var i=0;i<3;i++){ var th = sth.value; var R = su.value*su.value*Math.sin(2*th*D2R)/G*(1+gauss()*sn.value/100); data.push([th, R]); } draw(); });
          H.button(b1,'Auto sweep',function(){ for (var th=10; th<=80; th+=10) for (var i=0;i<3;i++){ data.push([th, su.value*su.value*Math.sin(2*th*D2R)/G*(1+gauss()*sn.value/100)]); } draw(); });
          H.button(b1,'Clear',function(){ data=[]; draw(); });
          var ro = H.readout(root);
          function draw(){
            cv.clear();
            var u = su.value, Rmax = u*u/G*1.2;
            var s2 = mode.value==='s2';
            var A = H.axes(cv,{x0:0,x1:s2?1:90,y0:0,y1:Rmax,xlabel:s2?'sin 2θ':'θ (°)',ylabel:'Range R (m)',pad:{l:56,r:20,t:16,b:40}});
            ctx.strokeStyle = H.colors.c3; ctx.lineWidth = 2; ctx.beginPath();
            for (var i=0;i<=90;i++){ var xv = s2? i/90 : i; var R = s2? u*u*xv/G : u*u*Math.sin(2*i*D2R)/G; if(i===0) ctx.moveTo(A.X(xv),A.Y(R)); else ctx.lineTo(A.X(xv),A.Y(R)); } ctx.stroke();
            var sxy=0, sxx=0;
            data.forEach(function(d){ var xv = s2? Math.sin(2*d[0]*D2R) : d[0]; sxy += xv*d[1]; sxx += xv*xv;
              ctx.fillStyle = H.colors.c2; ctx.beginPath(); ctx.arc(A.X(xv), A.Y(d[1]), 4, 0, 7); ctx.fill(); });
            var grad = sxx? sxy/sxx : 0;
            if (s2 && data.length){ ctx.strokeStyle = H.colors.c2; ctx.setLineDash([5,4]); ctx.beginPath(); ctx.moveTo(A.X(0),A.Y(0)); ctx.lineTo(A.X(1),A.Y(grad)); ctx.stroke(); ctx.setLineDash([]); }
            txt(ctx,'— theory u²sin2θ/g',480,30,H.colors.c3,12); txt(ctx,'● measured (trials)',480,48,H.colors.c2,12);
            ro.innerHTML = 'Trials recorded: <b>'+data.length+'</b>   Theory gradient u²/g = <b>'+f(u*u/G,3)+' m</b>'+(s2&&data.length? '\nLine of best fit through origin (R vs sin 2θ): gradient = <b>'+f(grad,3)+' m</b>  ⇒ u = √(g × gradient) = <b>'+f(Math.sqrt(G*grad),2)+' m/s</b>  ('+f(Math.abs(Math.sqrt(G*grad)-u)/u*100,1)+'% from true u)':'\nFire trials at several angles, then plot R vs sin 2θ to linearise.');
          }
          draw();
        }},
        formula:'<div class="eq"><span class="e"><span class="v3">R</span> = <span class="frac"><span><span class="v5">u</span>²</span><span>g</span></span> × sin 2<span class="v4">θ</span></span><span class="e">y = m x &nbsp;⇒&nbsp; gradient = <span class="frac"><span><span class="v5">u</span>²</span><span>g</span></span></span></div><ul class="vars"><li><b class="v3">R</b> range (dependent variable)</li><li><b class="v4">θ</b> launch angle (independent variable)</li><li><b class="v5">u</b> launch speed (controlled)</li><li><b>Controlled</b>: launch height, ball, launcher setting</li><li><b>Reliability</b>: repeat trials, average</li><li><b>Validity</b>: linear graph through origin</li></ul>',
        trap:'<b>Trap:</b> Repeating trials improves <i>reliability</i>, not accuracy or validity. Validity needs one variable changed, others controlled, and a method that actually tests the relationship (e.g. same launch and landing height so R = u² sin 2θ / g applies). Video analysis or a photogate for u reduces random error in timing.',
        check:{ q:'A student uses a spring launcher at a fixed setting to fire a ball from floor level at angles from 15° to 75°. A graph of range R against sin 2θ produces a straight line through the origin with gradient 4.1 m. (a) Explain how this graph validates the projectile motion model. (b) Determine the launch speed. (c) Identify one improvement to the validity of the method. <i>(4 marks)</i>', marks:4,
          steps:['Model: R = (u²/g) sin 2θ, so R ∝ sin 2θ; a straight line through the origin confirms this relationship.',
            'Gradient = u²/g ⇒ u = √(4.1 × 9.8) = √40.2 = <b>6.3 m s<sup>−1</sup></b>.',
            'Improvement: ensure the launch point and landing surface are at the same height and the launcher speed is constant (e.g. check u with a light gate), so only θ varies.'],
          criteria:[['Links linear graph through origin to R ∝ sin 2θ predicted by the model',1],['Relates gradient to u²/g',1],['Correctly calculates u with units',1],['Identifies a valid improvement to validity (controlled variable)',1]] }
      },
      { id:'p5a-t1-4', title:'Equations of motion: uniform acceleration problems',
        syllabus:'solve problems, create models and make quantitative predictions by applying the equations of motion relationships for uniformly accelerated and constant rectilinear motion',
        intuition:'<p>When acceleration is constant, velocity changes linearly with time, so a v–t graph is a straight line and the area under it is the displacement. The three equations of motion are just shortcuts for reading that graph. Constant velocity is the special case a = 0.</p>',
        visual:{ init:function(root,H){
          var cv = H.canvas(root, 720, 360), ctx = cv.ctx; var c = H.controls(root);
          var su = H.slider(c,{label:'Initial velocity <span class="v1">u</span>',min:-10,max:20,step:0.5,value:4,unit:'m/s',onInput:draw});
          var sa = H.slider(c,{label:'Acceleration <span class="v3">a</span>',min:-5,max:5,step:0.1,value:1.5,unit:'m/s²',onInput:draw});
          var st = H.slider(c,{label:'Time <span class="v6">t</span>',min:0,max:10,step:0.1,value:6,unit:'s',onInput:draw});
          var ro = H.readout(root);
          function draw(){
            var u = su.value, a = sa.value, T = st.value; cv.clear();
            var A = H.axes(cv,{x0:0,x1:10,y0:-40,y1:70,xlabel:'t (s)',ylabel:'v (m/s)',pad:{l:56,r:20,t:60,b:40}});
            // area
            ctx.fillStyle = 'rgba(99,230,190,0.22)'; ctx.beginPath(); ctx.moveTo(A.X(0),A.Y(0)); for (var i=0;i<=50;i++){ var ti=T*i/50; ctx.lineTo(A.X(ti),A.Y(u+a*ti)); } ctx.lineTo(A.X(T),A.Y(0)); ctx.closePath(); ctx.fill();
            ctx.strokeStyle = H.colors.fg; ctx.lineWidth = 2.4; ctx.beginPath(); ctx.moveTo(A.X(0),A.Y(u)); ctx.lineTo(A.X(10),A.Y(u+a*10)); ctx.stroke();
            ctx.strokeStyle = H.colors.muted; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(A.X(0),A.Y(0)); ctx.lineTo(A.X(10),A.Y(0)); ctx.stroke();
            var v = u + a*T, s = u*T + 0.5*a*T*T;
            ctx.fillStyle = H.colors.c1; ctx.beginPath(); ctx.arc(A.X(0),A.Y(u),5,0,7); ctx.fill(); txt(ctx,'u',A.X(0)+8,A.Y(u)-6,H.colors.c1,13);
            ctx.fillStyle = H.colors.c2; ctx.beginPath(); ctx.arc(A.X(T),A.Y(v),5,0,7); ctx.fill(); txt(ctx,'v',A.X(T)+8,A.Y(v)-6,H.colors.c2,13);
            txt(ctx,'gradient = a',A.X(8),A.Y(u+a*8)-10,H.colors.c3,12,'center'); txt(ctx,'area = s',A.X(T/2),A.Y((u+v)/4)+4,H.colors.c3,12,'center');
            // track with car
            var y0 = 26; ctx.strokeStyle = H.colors.line2; ctx.beginPath(); ctx.moveTo(60,y0+10); ctx.lineTo(700,y0+10); ctx.stroke();
            var px = 330 + H.clamp(s,-120,200)*1.5;
            ctx.fillStyle = H.colors.c5; ctx.fillRect(px-12, y0-4, 24, 12); txt(ctx,'s = '+f(s,1)+' m',px,y0-8,H.colors.c5,11,'center');
            ctx.fillStyle = H.colors.muted; ctx.fillRect(329, y0+4, 2, 12); txt(ctx,'start',330,y0+26,H.colors.muted,10,'center');
            ro.innerHTML = 'v = u + at = '+f(u,1)+' + ('+f(a,1)+')('+f(T,1)+') = <b>'+f(v,2)+' m/s</b>\ns = ut + ½at² = <b>'+f(s,2)+' m</b>\nCheck: v² = u² + 2as → '+f(v*v,2)+' = '+f(u*u+2*a*s,2)+(a===0?'\n(a = 0: constant velocity, s = ut)':'');
          }
          draw();
        }},
        formula:'<div class="eq"><span class="e"><span class="v2">v</span> = <span class="v1">u</span> + <span class="v3">a</span><span class="v6">t</span></span><span class="e"><span class="v5">s</span> = <span class="v1">u</span><span class="v6">t</span> + ½<span class="v3">a</span><span class="v6">t</span>²</span><span class="e"><span class="v2">v</span>² = <span class="v1">u</span>² + 2<span class="v3">a</span><span class="v5">s</span></span></div><ul class="vars"><li><b class="v1">u</b> initial velocity</li><li><b class="v2">v</b> final velocity</li><li><b class="v3">a</b> constant acceleration (gradient of v–t)</li><li><b class="v5">s</b> displacement (area under v–t)</li><li><b class="v6">t</b> time</li></ul>',
        trap:'<b>Trap:</b> These equations only hold for <i>constant</i> acceleration, and they are vector equations: choose a positive direction first and keep signs consistent (g = −9.8 m s<sup>−2</sup> if up is positive). Displacement is not distance when the object reverses.',
        check:{ q:'A car travelling at 12 m s<sup>−1</sup> accelerates uniformly at 2.5 m s<sup>−2</sup> for 6.0 s, then continues at constant velocity for a further 10 s. Calculate the total displacement of the car. <i>(3 marks)</i>', marks:3,
          steps:['Stage 1: s<sub>1</sub> = ut + ½at² = 12(6.0) + ½(2.5)(6.0)² = 72 + 45 = 117 m.',
            'Velocity at end of stage 1: v = u + at = 12 + 2.5(6.0) = 27 m s<sup>−1</sup>.',
            'Stage 2 (a = 0): s<sub>2</sub> = vt = 27 × 10 = 270 m. Total s = 117 + 270 = <b>387 m ≈ 3.9 × 10² m</b> in the direction of motion.'],
          criteria:[['Correct displacement during acceleration',1],['Correct velocity after acceleration',1],['Correct total displacement with units',1]] }
      }
      ]
    },
    { id:'p5a-t2', title:'Circular Motion',
      iq:'Inquiry question: Why do objects move in circles?',
      points:[
      { id:'p5a-t2-1', title:'Investigating Fc, mass, speed and radius',
        syllabus:'conduct investigations to explain and evaluate, for objects executing uniform circular motion, the relationships that exist between centripetal force, mass, speed and radius',
        intuition:'<p>An object only moves in a circle if something keeps pulling it toward the centre; let go and it flies off along the tangent. Faster or heavier objects need a bigger pull, and a tighter circle needs more pull too. Speed matters most: double v and you need four times the force.</p>',
        visual:{ init:function(root,H){
          var s = H.svg(root, 720, 360); bg(s,H,720,360); var g = H.svgEl(s,'g'), gg = H.svgEl(s,'g');
          var c = H.controls(root);
          var sm = H.slider(c,{label:'Mass <span class="v6">m</span>',min:0.01,max:0.1,step:0.005,value:0.03,unit:'kg',onInput:plot});
          var sv = H.slider(c,{label:'Speed <span class="v1">v</span>',min:1,max:8,step:0.1,value:4,unit:'m/s',onInput:plot});
          var sr = H.slider(c,{label:'Radius <span class="v3">r</span>',min:0.3,max:1.2,step:0.05,value:0.8,unit:'m',onInput:plot});
          var xm = H.toggle(c,{label:'Graph F<sub>c</sub> against',options:[{value:'v',label:'v'},{value:'v2',label:'v²'},{value:'r',label:'r'},{value:'ir',label:'1/r'},{value:'m',label:'m'}],value:'v2',onChange:plot});
          var ro = H.readout(root);
          var ang = 0;
          function Fc(m,v,r){ return m*v*v/r; }
          function plot(){
            H.clear(gg); var m = sm.value, v = sv.value, r = sr.value;
            var x0=400,y0=320,W=290,Hh=270; H.svgEl(gg,'line',{x1:x0,y1:y0,x2:x0+W,y2:y0,stroke:H.colors.line2}); H.svgEl(gg,'line',{x1:x0,y1:y0,x2:x0,y2:y0-Hh,stroke:H.colors.line2});
            var mode = xm.value, xs, fn, xmax, cur, lab;
            if (mode==='v'){ xmax=8; fn=function(x){return Fc(m,x,r);}; cur=v; lab='v (m/s)'; }
            else if (mode==='v2'){ xmax=64; fn=function(x){return Fc(m,Math.sqrt(x),r);}; cur=v*v; lab='v² (m²/s²)'; }
            else if (mode==='r'){ xmax=1.2; fn=function(x){return x<0.25?NaN:Fc(m,v,x);}; cur=r; lab='r (m)'; }
            else if (mode==='ir'){ xmax=4; fn=function(x){return Fc(m,v,1/Math.max(x,1e-3));}; cur=1/r; lab='1/r (m⁻¹)'; }
            else { xmax=0.1; fn=function(x){return Fc(x,v,r);}; cur=m; lab='m (kg)'; }
            var ymax = 0; for (var i=1;i<=60;i++){ var yv = fn(xmax*i/60); if (isFinite(yv)) ymax = Math.max(ymax, yv); } ymax = Math.max(ymax, Fc(m,v,r), 0.1)*1.05;
            var d=''; for (i=0;i<=60;i++){ var xv = xmax*i/60, yv2 = fn(xv); if (!isFinite(yv2)) continue; var px = x0+W*xv/xmax, py = y0-Hh*Math.min(yv2/ymax,1.05); d += (d?'L':'M')+px.toFixed(1)+','+py.toFixed(1); }
            H.svgEl(gg,'path',{d:d,fill:'none',stroke:H.colors.c2,'stroke-width':2.4});
            H.svgEl(gg,'circle',{cx:x0+W*cur/xmax,cy:y0-Hh*Fc(m,v,r)/ymax,r:6,fill:H.colors.c2});
            stxt(gg,H,x0+W/2,y0+30,lab,H.colors.fg2,12,'middle'); stxt(gg,H,x0-8,y0-Hh-8,'F_c (N)',H.colors.c2,12,'start');
            stxt(gg,H,x0+W,y0+16,f(xmax,mode==='m'?2:(mode==='r'?1:0)),H.colors.muted,11,'end'); stxt(gg,H,x0-6,y0-Hh+10,f(ymax,2),H.colors.muted,11,'end');
            var shape = {v:'parabola: F ∝ v²',v2:'straight line: F ∝ v²',r:'hyperbola: F ∝ 1/r',ir:'straight line: F ∝ 1/r',m:'straight line: F ∝ m'}[mode];
            stxt(gg,H,x0+10,y0-Hh+14,shape,H.colors.fg,12);
            ro.innerHTML = 'F<sub>c</sub> = mv²/r = '+f(m,3)+' × '+f(v,1)+'² / '+f(r,2)+' = <b>'+f(Fc(m,v,r),3)+' N</b>   a<sub>c</sub> = v²/r = <b>'+f(v*v/r,2)+' m/s²</b>\nPeriod T = 2πr/v = <b>'+f(2*Math.PI*r/v,3)+' s</b>   Hanging mass needed to supply F<sub>c</sub>: <b>'+f(Fc(m,v,r)/G*1000,0)+' g</b>';
          }
          loop(H, root, function(t, dt){
            var m = sm.value, v = sv.value, r = sr.value; ang += v/r*dt;
            H.clear(g); var cx = 190, cy = 180, R = r*130;
            H.svgEl(g,'circle',{cx:cx,cy:cy,r:R,fill:'none',stroke:H.colors.line2,'stroke-dasharray':'4 4'});
            var bx = cx + R*Math.cos(ang), by = cy - R*Math.sin(ang);
            H.svgEl(g,'line',{x1:cx,y1:cy,x2:bx,y2:by,stroke:H.colors.c3,'stroke-width':1.5});
            var Fl = H.clamp(12 + Fc(m,v,r)*14, 14, R-6);
            H.arrow(g, bx, by, bx - Fl*Math.cos(ang), by + Fl*Math.sin(ang), H.colors.c2, 3);
            var vl = 10 + v*9; H.arrow(g, bx, by, bx - vl*Math.sin(ang), by - vl*Math.cos(ang), H.colors.c1, 3);
            H.svgEl(g,'circle',{cx:bx,cy:by,r:6+m*80,fill:H.colors.c6});
            H.svgEl(g,'circle',{cx:cx,cy:cy,r:4,fill:H.colors.fg2});
            stxt(g,H,20,28,'Top view: whirling bung',H.colors.fg2,13,'start',600);
            stxt(g,H,20,345,'→ v (tangent)',H.colors.c1,12); stxt(g,H,130,345,'→ F_c (to centre)',H.colors.c2,12); stxt(g,H,270,345,'— r',H.colors.c3,12);
          });
          plot();
        }},
        formula:'<div class="eq"><span class="e"><span class="v2">F<sub>c</sub></span> = <span class="frac"><span><span class="v6">m</span><span class="v1">v</span>²</span><span><span class="v3">r</span></span></span></span><span class="e">F<sub>c</sub> ∝ m &nbsp; F<sub>c</sub> ∝ v² &nbsp; F<sub>c</sub> ∝ <span class="frac"><span>1</span><span>r</span></span></span></div><ul class="vars"><li><b class="v2">F<sub>c</sub></b> centripetal (net) force, N, toward centre</li><li><b class="v6">m</b> mass, kg</li><li><b class="v1">v</b> orbital speed, m s<sup>−1</sup></li><li><b class="v3">r</b> radius of circle, m</li></ul>',
        trap:'<b>Trap:</b> Centripetal force is not an extra force on an FBD: it is the <i>net</i> force supplied by tension, friction, gravity or a normal force. "F<sub>c</sub> ∝ 1/r" only holds at constant speed; at constant period F<sub>c</sub> ∝ r. To linearise, plot F against v² (or 1/r) and state that the line passes through the origin.',
        check:{ q:'In a whirling-bung experiment a 15 g rubber stopper moves in a horizontal circle of radius 0.80 m. The string passes through a tube and supports a hanging mass of 0.20 kg, which provides the tension. Assuming the string is horizontal, (a) calculate the speed of the stopper, (b) calculate its period, and (c) predict the effect on the speed of doubling the radius with the same hanging mass. <i>(4 marks)</i>', marks:4,
          steps:['Tension = weight of hanging mass = 0.20 × 9.8 = 1.96 N = F<sub>c</sub>.',
            'F<sub>c</sub> = mv²/r ⇒ v = √(F<sub>c</sub>r/m) = √(1.96 × 0.80 / 0.015) = √104.5 = <b>10 m s<sup>−1</sup></b> (10.2).',
            'T = 2πr/v = 2π(0.80)/10.22 = <b>0.49 s</b>.',
            'With F<sub>c</sub> and m constant, v ∝ √r, so doubling r increases v by a factor of √2 (to about 14 m s<sup>−1</sup>).'],
          criteria:[['Identifies tension = weight of hanging mass as F<sub>c</sub>',1],['Correctly calculates speed',1],['Correctly calculates period',1],['Correct prediction v ∝ √r with reasoning',1]] }
      },
      { id:'p5a-t2-2', title:'Forces in circular motion: bends, strings, banked tracks',
        syllabus:'analyse the forces acting on an object executing uniform circular motion in a variety of situations, for example: cars moving around horizontal circular bends; a mass on a string; objects on banked tracks (ACSPH100)',
        intuition:'<p>Ask "what real force points to the centre?" On a flat road it is sideways friction on the tyres; for a mass on a string it is the horizontal part of the tension; on a banked track the tilted normal force leans inward and supplies some or all of it. Whatever it is, the vector sum of the real forces must equal mv²/r toward the centre.</p>',
        visual:{ init:function(root,H){
          var s = H.svg(root, 720, 380); bg(s,H,720,380); var g = H.svgEl(s,'g');
          var c = H.controls(root);
          var sc = H.toggle(c,{label:'Situation',options:[{value:'flat',label:'Flat bend'},{value:'string',label:'Mass on string (conical)'},{value:'bank',label:'Banked track'}],value:'bank',onChange:draw});
          var sv = H.slider(c,{label:'Speed <span class="v1">v</span>',min:2,max:30,step:0.5,value:14,unit:'m/s',onInput:draw});
          var sr = H.slider(c,{label:'Radius <span class="v3">r</span>',min:5,max:100,step:1,value:60,unit:'m',onInput:draw});
          var sb = H.slider(c,{label:'Bank angle <span class="v4">θ</span>',min:0,max:40,step:1,value:18,unit:'°',onInput:draw});
          var ro = H.readout(root);
          var m = 1000;
          function draw(){
            H.clear(g); var mode = sc.value, v = sv.value, r = sr.value, th = sb.value*D2R;
            var Fc = m*v*v/r, W = m*G, k = 90/(m*G);
            if (mode==='flat'){
              stxt(g,H,20,28,'Car on a flat bend (rear view; centre of bend to the left)',H.colors.fg2,13,'start',600);
              H.svgEl(g,'line',{x1:60,y1:280,x2:420,y2:280,stroke:H.colors.line2,'stroke-width':3});
              H.svgEl(g,'rect',{x:180,y:210,width:120,height:60,rx:10,fill:'#2a3550',stroke:H.colors.fg2});
              H.svgEl(g,'circle',{cx:200,cy:275,r:9,fill:'#111'}); H.svgEl(g,'circle',{cx:280,cy:275,r:9,fill:'#111'});
              var cx=240, cy=240;
              H.arrow(g,cx,cy,cx,cy+W*k,H.colors.c5,3,{label:'mg'}); H.arrow(g,cx,280,cx,280-W*k,H.colors.c6,3,{label:'N',dx:6,dy:-2});
              var fl = Math.min(Fc*k, 200); H.arrow(g,cx,282,cx-fl,282,H.colors.c2,3,{label:'f (friction) = F_c',dx:-60,dy:18});
              stxt(g,H,60,320,'← centre',H.colors.muted,12);
              var mu = Fc/W;
              ro.innerHTML = 'Vertical: N = mg = <b>'+f(W,0)+' N</b>   Horizontal: friction supplies F<sub>c</sub> = mv²/r = <b>'+f(Fc,0)+' N</b>\nMinimum coefficient of friction needed μ = v²/rg = <b>'+f(mu,2)+'</b>'+(mu>0.8?'  → exceeds typical dry-road μ ≈ 0.8: car skids outward along tangent':'')+'\n(m = 1000 kg car)';
            } else if (mode==='string'){
              stxt(g,H,20,28,'Conical pendulum: mass on a string (side view)',H.colors.fg2,13,'start',600);
              var L = 1.0, rr = Math.min(r/100, 0.95); // radius in m (scaled)
              var w = Math.sqrt(G/(L*Math.sqrt(1-rr*rr)));
              var ang = Math.asin(rr), px=240, py=60, Ls=200, bx = px+Ls*Math.sin(ang), by = py+Ls*Math.cos(ang);
              H.svgEl(g,'line',{x1:px-60,y1:py,x2:px+60,y2:py,stroke:H.colors.fg2,'stroke-width':3});
              H.svgEl(g,'line',{x1:px,y1:py,x2:px,y2:by,stroke:H.colors.muted,'stroke-dasharray':'4 4'});
              H.svgEl(g,'ellipse',{cx:px,cy:by,rx:Ls*Math.sin(ang),ry:16,fill:'none',stroke:H.colors.line2,'stroke-dasharray':'4 4'});
              H.svgEl(g,'line',{x1:px,y1:py,x2:bx,y2:by,stroke:H.colors.fg,'stroke-width':1.5});
              var Tn = 0.5*G/Math.cos(ang), kk = 80/(0.5*G);
              H.arrow(g,bx,by,bx-Tn*Math.sin(ang)*kk,by-Tn*Math.cos(ang)*kk,H.colors.c4,3,{label:'T',dx:-18,dy:0});
              H.arrow(g,bx,by,bx,by+0.5*G*kk,H.colors.c5,3,{label:'mg'});
              H.arrow(g,bx,by+4,bx-Tn*Math.sin(ang)*kk,by+4,H.colors.c2,2.4,{label:'T sin θ = F_c',dx:-40,dy:20});
              H.svgEl(g,'circle',{cx:bx,cy:by,r:9,fill:H.colors.c6});
              stxt(g,H,px+8,py+40,'θ',H.colors.c4,14);
              var vv = w*rr;
              ro.innerHTML = '0.50 kg mass, string length 1.0 m, radius r = <b>'+f(rr,2)+' m</b> (radius slider scaled ÷100), θ = <b>'+f(ang/D2R,1)+'°</b>\nVertical: T cos θ = mg → T = <b>'+f(Tn,2)+' N</b>   Horizontal: T sin θ = mv²/r = <b>'+f(Tn*Math.sin(ang),2)+' N</b>\nRequired speed v = √(rg tan θ) = <b>'+f(vv,2)+' m/s</b>  (speed is set by the geometry here; the speed slider is not used)';
            } else {
              stxt(g,H,20,28,'Banked track (rear view; centre of bend to the left)',H.colors.fg2,13,'start',600);
              var bx0 = 330, by0 = 300;
              H.svgEl(g,'line',{x1:bx0-220*Math.cos(th),y1:by0+220*Math.sin(th),x2:bx0+200*Math.cos(th),y2:by0-200*Math.sin(th),stroke:H.colors.line2,'stroke-width':4});
              H.svgEl(g,'line',{x1:bx0-220,y1:by0+220*Math.sin(th),x2:bx0+220,y2:by0+220*Math.sin(th),stroke:H.colors.muted,'stroke-dasharray':'3 4'});
              var cx2 = bx0 - 20*Math.sin(th), cy2 = by0 - 20*Math.cos(th);
              var gcar = H.svgEl(g,'g',{transform:'rotate('+(-sb.value)+' '+bx0+' '+by0+')'});
              H.svgEl(gcar,'rect',{x:bx0-45,y:by0-44,width:90,height:40,rx:8,fill:'#2a3550',stroke:H.colors.fg2});
              var vd = Math.sqrt(r*G*Math.tan(th));
              // forces: N and friction solve: N cos - f sin = mg ; N sin + f cos = Fc (f positive down-slope toward centre)
              var Nn = W*Math.cos(th) + Fc*Math.sin(th), fr = Fc*Math.cos(th) - W*Math.sin(th);
              var ox = bx0, oy = by0 - 2;
              H.arrow(g,cx2,cy2,cx2,cy2+W*k,H.colors.c5,3,{label:'mg'});
              H.arrow(g,ox,oy,ox-Nn*k*Math.sin(th),oy-Nn*k*Math.cos(th),H.colors.c6,3,{label:'N',dx:-20,dy:-4});
              if (Math.abs(fr) > 1) H.arrow(g,ox,oy+4,ox-fr*k*Math.cos(th),oy+4+fr*k*Math.sin(th),H.colors.c4,3,{label:fr>0?'f (down slope)':'f (up slope)',dx:fr>0?-110:6,dy:30});
              H.arrow(g,bx0-120,90,bx0-120-Math.min(Fc*k,220),90,H.colors.c2,3.4,{label:'F_c = N + f + mg (net, horizontal, to centre)',dx:-10,dy:-12});
              H.svgEl(g,'path',{d:'M'+(bx0+70)+','+(by0+220*Math.sin(th)*0+0)+' ',fill:'none'});
              stxt(g,H,bx0+150,by0-10,'θ = '+sb.value+'°',H.colors.c4,13);
              ro.innerHTML = 'F<sub>c</sub> = mv²/r = <b>'+f(Fc,0)+' N</b>   Design speed (no friction) v = √(rg tan θ) = <b>'+f(vd,2)+' m/s</b>\nN = <b>'+f(Nn,0)+' N</b>   Friction needed = <b>'+f(Math.abs(fr),0)+' N '+(Math.abs(fr)<1?'(none: at design speed N sin θ alone = F<sub>c</sub>)':(fr>0?'down the slope (v &gt; design speed)':'up the slope (v &lt; design speed)'))+'</b>\n(m = 1000 kg car)';
            }
          }
          draw();
        }},
        formula:'<div class="eq"><span class="e">Flat: <span class="v2">F<sub>c</sub></span> = <span class="v4">f</span> = <span class="frac"><span>m<span class="v1">v</span>²</span><span><span class="v3">r</span></span></span></span><span class="e">String: T cos θ = mg, &nbsp;T sin θ = <span class="frac"><span>m<span class="v1">v</span>²</span><span><span class="v3">r</span></span></span></span><span class="e">Banked (no friction): <span class="v6">N</span> sin <span class="v4">θ</span> = <span class="frac"><span>m<span class="v1">v</span>²</span><span><span class="v3">r</span></span></span>, &nbsp;<span class="v6">N</span> cos <span class="v4">θ</span> = mg &nbsp;⇒&nbsp; tan <span class="v4">θ</span> = <span class="frac"><span><span class="v1">v</span>²</span><span><span class="v3">r</span>g</span></span></span></div><ul class="vars"><li><b class="v2">F<sub>c</sub></b> net force toward centre</li><li><b class="v6">N</b> normal force (⊥ to surface)</li><li><b class="v4">θ</b> bank / string angle</li><li><b class="v4">f</b> friction (sideways)</li><li><b class="v1">v</b> speed &nbsp;<b class="v3">r</b> radius</li></ul>',
        trap:'<b>Trap:</b> On a banked track, resolve horizontally and vertically (toward the centre), <i>not</i> along the slope, because the acceleration is horizontal. Never draw "F<sub>c</sub>" or "centrifugal force" as an extra arrow on the FBD; and the object leaving the circle moves along the tangent, not radially outward.',
        check:{ q:'A 1200 kg car travels around a curve of radius 80 m banked at 12°. (a) Draw/describe the forces acting and derive an expression for the speed at which no friction is needed. (b) Calculate this speed and the centripetal force on the car. <i>(4 marks)</i>', marks:4,
          steps:['Forces: weight mg (down) and normal force N (perpendicular to road). The horizontal component of N points to the centre.',
            'Vertical: N cos θ = mg; horizontal: N sin θ = mv²/r. Dividing: tan θ = v²/rg ⇒ v = √(rg tan θ).',
            'v = √(80 × 9.8 × tan 12°) = √(166.6) = <b>12.9 m s<sup>−1</sup></b>.',
            'F<sub>c</sub> = mv²/r = 1200 × 166.6 / 80 = <b>2.5 × 10³ N</b> toward the centre.'],
          criteria:[['Identifies weight and normal force, with horizontal component of N as centripetal force',1],['Derives v = √(rg tan θ)',1],['Correctly calculates speed',1],['Correctly calculates centripetal force',1]] }
      },
      { id:'p5a-t2-3', title:'Solving problems: ac, v = 2πr/T, Fc, ω',
        syllabus:'solve problems, model and make quantitative predictions about objects executing uniform circular motion in a variety of situations, using a<sub>c</sub> = v²/r, v = 2πr/T, F<sub>c</sub> = mv²/r, ω = Δθ/t',
        intuition:'<p>In uniform circular motion the speed is constant but the direction keeps turning, so there is always an acceleration toward the centre. One lap is a distance 2πr in one period T, which gives the speed; angular velocity ω is how many radians are swept each second.</p>',
        visual:{ init:function(root,H){
          var s = H.svg(root, 720, 360); bg(s,H,720,360); var g = H.svgEl(s,'g');
          var c = H.controls(root);
          var sr = H.slider(c,{label:'Radius <span class="v3">r</span>',min:1,max:10,step:0.5,value:6,unit:'m'});
          var sT = H.slider(c,{label:'Period <span class="v5">T</span>',min:1,max:12,step:0.5,value:5,unit:'s'});
          var sm = H.slider(c,{label:'Mass <span class="v6">m</span>',min:20,max:100,step:1,value:55,unit:'kg'});
          var ro = H.readout(root); var tt = 0;
          H.button(c,'Reset Δθ',function(){ tt = 0; });
          loop(H, root, function(t, dt){
            tt += dt; var r = sr.value, T = sT.value, m = sm.value;
            var v = 2*Math.PI*r/T, w = 2*Math.PI/T, ac = v*v/r, Fc = m*ac;
            var th = (w*tt) % (2*Math.PI), cx = 200, cy = 185, R = 14*r;
            H.clear(g);
            H.svgEl(g,'circle',{cx:cx,cy:cy,r:R,fill:'none',stroke:H.colors.line2,'stroke-dasharray':'4 4'});
            var x2 = cx + R*Math.cos(th), y2 = cy - R*Math.sin(th);
            var large = th > Math.PI ? 1 : 0;
            H.svgEl(g,'path',{d:'M'+cx+','+cy+' L'+(cx+R)+','+cy+' A'+R+','+R+' 0 '+large+' 0 '+x2.toFixed(1)+','+y2.toFixed(1)+' Z',fill:'rgba(177,151,252,0.15)',stroke:'none'});
            H.svgEl(g,'line',{x1:cx,y1:cy,x2:x2,y2:y2,stroke:H.colors.c3,'stroke-width':1.5});
            H.svgEl(g,'line',{x1:cx,y1:cy,x2:cx+R,y2:cy,stroke:H.colors.muted,'stroke-width':1});
            H.arrow(g,x2,y2,x2-(20+v*4)*Math.sin(th),y2-(20+v*4)*Math.cos(th),H.colors.c1,3,{label:'v'});
            var al = H.clamp(10+ac*4, 12, R-4); H.arrow(g,x2,y2,x2-al*Math.cos(th),y2+al*Math.sin(th),H.colors.c2,3);
            H.svgEl(g,'circle',{cx:x2,cy:y2,r:7,fill:H.colors.c6});
            stxt(g,H,cx+R*0.35*Math.cos(th/2)+4,cy-R*0.35*Math.sin(th/2),'Δθ',H.colors.c6,13);
            stxt(g,H,420,60,'→ v tangent: constant magnitude',H.colors.c1,13);
            stxt(g,H,420,84,'→ a_c, F_c: toward centre',H.colors.c2,13);
            stxt(g,H,420,108,'— r radius',H.colors.c3,13);
            stxt(g,H,420,150,'Δθ = '+f(th,2)+' rad ('+f(th/D2R,0)+'°)',H.colors.c6,14);
            stxt(g,H,420,174,'t = '+f(tt % T,2)+' s of T = '+f(T,1)+' s',H.colors.fg2,13);
            ro.innerHTML = 'v = 2πr/T = <b>'+f(v,2)+' m/s</b>   ω = Δθ/t = 2π/T = <b>'+f(w,3)+' rad/s</b>   (v = ωr = '+f(w*r,2)+')\na<sub>c</sub> = v²/r = <b>'+f(ac,2)+' m/s²</b>   F<sub>c</sub> = mv²/r = <b>'+f(Fc,0)+' N</b>   Frequency f = 1/T = '+f(1/T,3)+' Hz';
          });
        }},
        formula:'<div class="eq"><span class="e"><span class="v2">a<sub>c</sub></span> = <span class="frac"><span><span class="v1">v</span>²</span><span><span class="v3">r</span></span></span></span><span class="e"><span class="v1">v</span> = <span class="frac"><span>2π<span class="v3">r</span></span><span><span class="v5">T</span></span></span></span><span class="e"><span class="v2">F<sub>c</sub></span> = <span class="frac"><span><span class="v6">m</span><span class="v1">v</span>²</span><span><span class="v3">r</span></span></span></span><span class="e">ω = <span class="frac"><span><span class="v6">Δθ</span></span><span>t</span></span></span></div><ul class="vars"><li><b class="v2">a<sub>c</sub>, F<sub>c</sub></b> centripetal accel. / force</li><li><b class="v1">v</b> linear (tangential) speed</li><li><b class="v3">r</b> radius</li><li><b class="v5">T</b> period (s per revolution)</li><li><b class="v6">Δθ</b> angle swept (radians)</li><li><b>ω</b> angular velocity, rad s<sup>−1</sup></li></ul>',
        trap:'<b>Trap:</b> ω must be in <i>radians</i> per second (one revolution = 2π rad), and T is the time for <i>one</i> revolution: "12 revolutions in 60 s" means T = 5.0 s, not 60 s. Uniform circular motion has constant speed but changing velocity, so the object is accelerating.',
        check:{ q:'A fairground ride carries a 55 kg rider in a horizontal circle of radius 6.0 m, completing 12 revolutions in 60 s. Calculate (a) the rider’s speed, (b) the angular velocity, and (c) the magnitude of the centripetal force on the rider. <i>(4 marks)</i>', marks:4,
          steps:['T = 60 / 12 = 5.0 s.',
            'v = 2πr/T = 2π(6.0)/5.0 = <b>7.5 m s<sup>−1</sup></b> (7.54).',
            'ω = Δθ/t = (12 × 2π)/60 = <b>1.3 rad s<sup>−1</sup></b> (1.26).',
            'F<sub>c</sub> = mv²/r = 55 × 7.54² / 6.0 = 55 × 9.47 = <b>5.2 × 10² N</b> toward the centre.'],
          criteria:[['Correctly determines period',1],['Correctly calculates speed',1],['Correctly calculates angular velocity in rad s<sup>−1</sup>',1],['Correctly calculates centripetal force',1]] }
      },
      { id:'p5a-t2-4', title:'Work and energy in uniform circular motion',
        syllabus:'investigate the relationship between the total energy and work done on an object executing uniform circular motion',
        intuition:'<p>The centripetal force always acts at 90° to the direction of motion, so it changes the direction of the velocity but never its size. A force perpendicular to displacement does no work, so the kinetic energy (and total energy) of an object in uniform circular motion stays constant. Only a tangential force component can speed it up or slow it down.</p>',
        visual:{ init:function(root,H){
          var s = H.svg(root, 720, 360); bg(s,H,720,360); var g = H.svgEl(s,'g');
          var c = H.controls(root);
          var sft = H.slider(c,{label:'Tangential force <span class="v5">F<sub>∥</sub></span>',min:-4,max:4,step:0.5,value:0,unit:'N'});
          var tg = H.toggle(c,{label:'Motion',options:[{value:'u',label:'Uniform (F ⊥ v)'},{value:'n',label:'Use tangential force'}],value:'u'});
          var ro = H.readout(root);
          var m = 0.5, r = 1.2, v = 3, ang = 0, W = 0;
          H.button(c,'Reset',function(){ v = 3; W = 0; ang = 0; });
          loop(H, root, function(t, dt){
            var Ft = tg.value==='n' ? sft.value : 0;
            var ds = v*dt; var vNew = Math.sqrt(Math.max(0.25, v*v + 2*Ft*ds/m));
            if (vNew > 7) vNew = 7; W += 0.5*m*(vNew*vNew - v*v); v = vNew; ang += v/r*dt;
            var K = 0.5*m*v*v, Fc = m*v*v/r;
            H.clear(g); var cx = 200, cy = 185, R = 120;
            H.svgEl(g,'circle',{cx:cx,cy:cy,r:R,fill:'none',stroke:H.colors.line2,'stroke-dasharray':'4 4'});
            var bx = cx + R*Math.cos(ang), by = cy - R*Math.sin(ang), tx = -Math.sin(ang), ty = -Math.cos(ang);
            H.svgEl(g,'line',{x1:cx,y1:cy,x2:bx,y2:by,stroke:H.colors.muted});
            H.arrow(g,bx,by,bx+tx*(20+v*10),by+ty*(20+v*10),H.colors.c1,3,{label:'v, s'});
            var fl = H.clamp(15+Fc*2.5,15,R-10); H.arrow(g,bx,by,bx-fl*Math.cos(ang),by+fl*Math.sin(ang),H.colors.c2,3,{label:'F_c'});
            if (Ft) H.arrow(g,bx,by,bx+tx*Ft*14,by+ty*Ft*14,H.colors.c5,3,{label:'F∥',dx:-24,dy:18});
            // right angle marker
            var q = 10, ux = -Math.cos(ang), uy = Math.sin(ang);
            H.svgEl(g,'path',{d:'M'+(bx+ux*q)+','+(by+uy*q)+' L'+(bx+ux*q+tx*q)+','+(by+uy*q+ty*q)+' L'+(bx+tx*q)+','+(by+ty*q),fill:'none',stroke:H.colors.c4,'stroke-width':1.5});
            H.svgEl(g,'circle',{cx:bx,cy:by,r:8,fill:H.colors.c6});
            // energy bar
            var x0 = 450, y0 = 320; stxt(g,H,x0,40,'Kinetic energy K = ½mv²',H.colors.fg2,13,'start',600);
            H.svgEl(g,'line',{x1:x0,y1:y0,x2:x0+220,y2:y0,stroke:H.colors.line2});
            var hK = K*18; H.svgEl(g,'rect',{x:x0+30,y:y0-hK,width:60,height:hK,fill:H.colors.c3,opacity:0.85});
            var hW = Math.abs(W)*18; H.svgEl(g,'rect',{x:x0+130,y:W>=0?y0-hW:y0,width:60,height:Math.min(hW,40),fill:H.colors.c5,opacity:0.85});
            stxt(g,H,x0+60,y0+18,'K = '+f(K,2)+' J',H.colors.c3,12,'middle'); stxt(g,H,x0+160,y0+18,'W = '+f(W,2)+' J',H.colors.c5,12,'middle');
            ro.innerHTML = 'Angle between F<sub>c</sub> and displacement = <b>90°</b> ⇒ W = Fs cos 90° = <b>0 J</b> by the centripetal force\nv = <b>'+f(v,2)+' m/s</b>   K = ½mv² = <b>'+f(K,2)+' J</b>   Net work by tangential force so far = <b>'+f(W,2)+' J</b> = ΔK\n(m = 0.50 kg, r = 1.2 m)'+(tg.value==='u'?'  Uniform: K constant, total energy constant.':'  Non-uniform: F∥ does work, speed changes.');
          });
        }},
        formula:'<div class="eq"><span class="e">W = <span class="v2">F</span><span class="v1">s</span> cos <span class="v4">θ</span></span><span class="e"><span class="v4">θ</span> = 90° ⇒ W = 0</span><span class="e"><span class="v3">K</span> = ½m<span class="v1">v</span>² = constant</span><span class="e">P = <span class="v2">F</span><span class="v1">v</span> cos <span class="v4">θ</span> = 0</span></div><ul class="vars"><li><b class="v2">F</b> centripetal force (toward centre)</li><li><b class="v1">s, v</b> displacement / velocity (tangent)</li><li><b class="v4">θ</b> angle between F and s: 90°</li><li><b class="v3">K</b> kinetic energy, J</li><li><b class="v5">F<sub>∥</sub></b> tangential force: only this does work</li></ul>',
        trap:'<b>Trap:</b> "The centripetal force does work because the object is moving" is wrong: work needs a force component <i>along</i> the displacement. Don&apos;t confuse this with a vertical circle, where gravity does work and the speed is not constant (so that motion is not uniform).',
        check:{ q:'A 0.50 kg mass on a string moves in a horizontal circle of radius 1.2 m at a constant 3.0 m s<sup>−1</sup>. (a) Explain why the tension does no work on the mass. (b) Calculate the work that must be done on the mass to increase its speed to 4.0 m s<sup>−1</sup>. <i>(3 marks)</i>', marks:3,
          steps:['The tension acts toward the centre, perpendicular to the instantaneous displacement (tangent), so W = Fs cos 90° = 0; K and speed stay constant.',
            'Work–energy: W = ΔK = ½m(v² − u²) = ½(0.50)(4.0² − 3.0²) = 0.25 × 7.0 = <b>1.75 J ≈ 1.8 J</b>.',
            'This work must be done by a tangential component of force; the centripetal force alone cannot change K.'],
          criteria:[['Explains force is perpendicular to displacement so W = Fs cos 90° = 0',1],['Uses W = ΔK',1],['Correct answer with units',1]] }
      },
      { id:'p5a-t2-5', title:'Torque and rotation of mechanical systems',
        syllabus:'investigate the relationship between the rotation of mechanical systems and the applied torque: τ = r⊥F = rF sin θ',
        intuition:'<p>Torque is the turning effect of a force. It gets bigger if you push harder, push further from the pivot, or push more nearly at right angles to the lever arm. Only the perpendicular component of the force (or equivalently the perpendicular distance r<sub>⊥</sub>) causes rotation; a larger net torque gives a faster change in rotation.</p>',
        visual:{ init:function(root,H){
          var s = H.svg(root, 720, 360); bg(s,H,720,360); var g = H.svgEl(s,'g');
          var c = H.controls(root);
          var sF = H.slider(c,{label:'Force <span class="v2">F</span>',min:0,max:100,step:1,value:80,unit:'N'});
          var sr = H.slider(c,{label:'Distance <span class="v1">r</span>',min:0.05,max:0.4,step:0.01,value:0.3,unit:'m'});
          var sth = H.slider(c,{label:'Angle <span class="v4">θ</span>',min:0,max:180,step:1,value:60,unit:'°'});
          var ro = H.readout(root); var phi = 0;
          loop(H, root, function(t, dt){
            var F = sF.value, r = sr.value, th = sth.value*D2R, tau = r*F*Math.sin(th);
            var wspd = tau*0.04; phi += wspd*dt;
            H.clear(g);
            var px = 170, py = 200, L = r*800;
            // wheel being driven
            var wx = 560, wy = 180, WR = 90;
            H.svgEl(g,'circle',{cx:wx,cy:wy,r:WR,fill:'none',stroke:H.colors.line2,'stroke-width':3});
            for (var i=0;i<6;i++){ var a = phi + i*Math.PI/3; H.svgEl(g,'line',{x1:wx,y1:wy,x2:wx+WR*Math.cos(a),y2:wy-WR*Math.sin(a),stroke:H.colors.muted,'stroke-width':2}); }
            H.svgEl(g,'circle',{cx:wx+WR*Math.cos(phi),cy:wy-WR*Math.sin(phi),r:7,fill:H.colors.c5});
            stxt(g,H,wx,wy+WR+28,'Rotation rate ∝ τ (shaft turned by spanner)',H.colors.muted,11,'middle');
            // spanner
            H.svgEl(g,'circle',{cx:px,cy:py,r:14,fill:'none',stroke:H.colors.fg2,'stroke-width':3});
            H.svgEl(g,'rect',{x:px,y:py-7,width:L,height:14,rx:6,fill:'#2a3550',stroke:H.colors.fg2});
            stxt(g,H,px,py-22,'pivot',H.colors.muted,11,'middle');
            var ex = px + L, ey = py;
            H.dimension(g, px, py+20, ex, py+20, 'r = '+f(r,2)+' m', 14);
            var fl = 40 + F*1.1, fx = Math.cos(th), fy = -Math.sin(th);
            // force drawn at the end, direction at angle th from lever arm (rotating anticlockwise => upward component)
            H.arrow(g, ex, ey, ex+fx*fl, ey+fy*fl, H.colors.c2, 3.2, {label:'F'});
            // perpendicular component
            H.arrow(g, ex, ey, ex, ey+fy*fl, H.colors.c5, 2, {label:'F sin θ', dx:6, dy:10, dash:'5 4'});
            // line of action and r_perp
            var lx1 = ex - fx*600, ly1 = ey - fy*600, lx2 = ex + fx*600, ly2 = ey + fy*600;
            H.svgEl(g,'line',{x1:lx1,y1:ly1,x2:lx2,y2:ly2,stroke:H.colors.c2,'stroke-dasharray':'2 5',opacity:0.5});
            var dpx = px - ex, dpy = py - ey, tproj = dpx*fx + dpy*fy, footx = ex + fx*tproj, footy = ey + fy*tproj;
            if (Math.abs(Math.sin(th))>0.02){ H.svgEl(g,'line',{x1:px,y1:py,x2:footx,y2:footy,stroke:H.colors.c1,'stroke-width':2.4}); stxt(g,H,(px+footx)/2-28,(py+footy)/2,'r⊥',H.colors.c1,13,'start',600); }
            H.svgEl(g,'path',{d:'M'+(ex+28)+','+ey+' A28,28 0 0 0 '+(ex+28*fx).toFixed(1)+','+(ey+28*fy).toFixed(1),fill:'none',stroke:H.colors.c4,'stroke-width':1.6});
            stxt(g,H,ex+34,ey-8,'θ',H.colors.c4,14);
            ro.innerHTML = 'r<sub>⊥</sub> = r sin θ = <b>'+f(r*Math.sin(th),3)+' m</b>   F sin θ = <b>'+f(F*Math.sin(th),1)+' N</b>\nτ = r<sub>⊥</sub>F = rF sin θ = <b>'+f(tau,2)+' N m</b>   (max at θ = 90°: '+f(r*F,2)+' N m; zero at 0° or 180°)';
          });
        }},
        formula:'<div class="eq"><span class="e">τ = <span class="v1">r<sub>⊥</sub></span><span class="v2">F</span> = <span class="v1">r</span><span class="v2">F</span> sin <span class="v4">θ</span></span></div><ul class="vars"><li><b>τ</b> torque, N m</li><li><b class="v1">r</b> distance from pivot to point where force acts, m</li><li><b class="v1">r<sub>⊥</sub></b> perpendicular distance from pivot to line of action</li><li><b class="v2">F</b> applied force, N</li><li><b class="v4">θ</b> angle between r and F</li></ul>',
        trap:'<b>Trap:</b> θ is the angle between the lever arm (r) and the force, not between the force and the horizontal/vertical. Units are N m (never "J", even though dimensionally equal). A force whose line of action passes through the pivot gives zero torque however large it is.',
        check:{ q:'A mechanic applies an 80 N force to the end of a 0.30 m spanner, at an angle of 60° to the spanner handle. (a) Calculate the torque applied. (b) Calculate the minimum force needed to produce the same torque, and explain how it is applied. <i>(3 marks)</i>', marks:3,
          steps:['τ = rF sin θ = 0.30 × 80 × sin 60° = <b>20.8 N m</b> (≈ 21 N m).',
            'Minimum force occurs at θ = 90° (sin θ = 1, largest r<sub>⊥</sub>): F = τ/r = 20.8 / 0.30 = <b>69 N</b>.',
            'Applied perpendicular to the handle at its end, so all of the force contributes to turning.'],
          criteria:[['Correctly calculates torque using τ = rF sin θ with units',1],['Correctly calculates minimum force',1],['Explains force must be perpendicular at maximum r',1]] }
      }
      ]
    }
    ]
  });
})();
;
(function(){
  var G = 6.67e-11, ME = 6.0e24, RE = 6.371e6, PI = Math.PI;
  function C(){ return HSC.H.colors; }
  function txt(ctx, s, x, y, col, size, align, bold){ ctx.save(); ctx.fillStyle = col; ctx.font = (bold?'600 ':'')+(size||12)+'px system-ui,sans-serif'; ctx.textAlign = align||'left'; ctx.fillText(s, x, y); ctx.restore(); }
  function stars(ctx, w, h, n){ var s = 7; ctx.save(); ctx.fillStyle = 'rgba(200,215,240,0.35)'; for (var i=0;i<(n||60);i++){ s = (s*9301+49297)%233280; var x = s/233280*w; s = (s*9301+49297)%233280; var y = s/233280*h; ctx.fillRect(x,y,1.2,1.2); } ctx.restore(); }
  function planet(ctx, x, y, r, col){ ctx.save(); var g = ctx.createRadialGradient(x-r*0.35,y-r*0.35,r*0.1,x,y,r); g.addColorStop(0,'#ffffff'); g.addColorStop(0.25,col); g.addColorStop(1,'#0b1220'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x,y,Math.max(2,r),0,2*PI); ctx.fill(); ctx.restore(); }
  function dot(ctx, x, y, r, col){ ctx.save(); ctx.fillStyle = col; ctx.beginPath(); ctx.arc(x,y,r,0,2*PI); ctx.fill(); ctx.restore(); }
  function ring(ctx, x, y, r, col, dash, w){ ctx.save(); ctx.strokeStyle = col; ctx.lineWidth = w||1.3; if (dash) ctx.setLineDash(dash); ctx.beginPath(); ctx.arc(x,y,r,0,2*PI); ctx.stroke(); ctx.restore(); }
  function sci(v, sig){ return HSC.H.fmt(v, sig||3); }
  /* energy bar chart: items [{label,value,color}], zero line at y0, scale px per unit */
  function bars(ctx, x, y0, items, scale, bw){
    bw = bw||38;
    ctx.save(); ctx.strokeStyle = C().line2; ctx.beginPath(); ctx.moveTo(x-8, y0); ctx.lineTo(x+items.length*(bw+18), y0); ctx.stroke(); ctx.restore();
    items.forEach(function(it, i){ var bx = x + i*(bw+18), hgt = -it.value*scale; ctx.save(); ctx.fillStyle = it.color; ctx.globalAlpha = 0.85; ctx.fillRect(bx, Math.min(y0, y0+hgt), bw, Math.abs(hgt)); ctx.restore();
      txt(ctx, it.label, bx+bw/2, it.value>=0? y0+16 : y0-6, it.color, 13, 'center', true);
      txt(ctx, it.text || '', bx+bw/2, it.value>=0? y0+hgt-6 : y0+hgt+15, C().fg2, 11, 'center'); });
  }
  function keplerE(Mn, e){ var E = Mn; for (var k=0;k<8;k++) E = E - (E - e*Math.sin(E) - Mn)/(1 - e*Math.cos(E)); return E; }

  HSC.registerModule({
    subject: 'physics', id: 'p5', title: 'Module 5: Advanced Mechanics', order: 5, part: 2,
    topics: [{
      id: 'p5b-t1', title: 'Motion in Gravitational Fields',
      iq: 'Inquiry question: How does the force of gravity determine the motion of planets and satellites?',
      points: [
      /* ---------------- 1. Newton's law of universal gravitation ---------------- */
      {
        id: 'p5b-t1-1', title: 'Newton&apos;s Law of Universal Gravitation',
        syllabus: 'apply qualitatively and quantitatively Newton’s Law of Universal Gravitation to determine the force of gravity between two objects F = GMm/r²',
        intuition: '<p>Every mass pulls on every other mass. The pull grows with both masses and falls off with the <i>square</i> of the centre-to-centre distance, so doubling the separation quarters the force. The two forces form a Newton&apos;s third-law pair: equal in size, opposite in direction, even if one mass is a planet and the other a satellite.</p>',
        visual: { init: function(root, H){
          var s = H.svg(root, 720, 300); var g = H.svgEl(s, 'g'); var c = H.controls(root);
          var sM = H.slider(c, {label:'<span class="v1">M</span> (×10²⁴ kg)', min:1, max:20, step:0.5, value:6, color:H.colors.c1, onInput:draw});
          var sm = H.slider(c, {label:'<span class="v2">m</span> (kg)', min:100, max:5000, step:100, value:1200, color:H.colors.c2, onInput:draw});
          var sr = H.slider(c, {label:'<span class="v3">r</span> (×10⁶ m)', min:6.4, max:40, step:0.1, value:8.4, color:H.colors.c3, onInput:draw});
          var ro = H.readout(root);
          function draw(){
            H.clear(g); var M = sM.value*1e24, m = sm.value, r = sr.value*1e6;
            var F = G*M*m/(r*r), F0 = G*M*m/Math.pow(8.4e6,2);
            var x1 = 120, x2 = 120 + (sr.value-6.4)/(40-6.4)*440 + 60, y = 150;
            var R1 = 22 + Math.sqrt(sM.value)*6, R2 = 6 + Math.sqrt(sm.value/5000)*10;
            H.svgEl(g,'circle',{cx:x1,cy:y,r:R1,fill:H.colors.c1,opacity:0.85});
            H.svgEl(g,'circle',{cx:x2,cy:y,r:R2,fill:H.colors.c2});
            H.svgEl(g,'text',{x:x1,y:y+R1+20,fill:H.colors.c1,'font-size':14,'font-weight':700,'text-anchor':'middle'},'M');
            H.svgEl(g,'text',{x:x2,y:y+R2+20,fill:H.colors.c2,'font-size':14,'font-weight':700,'text-anchor':'middle'},'m');
            H.arrow(g, x1, 245, x2, 245, H.colors.c3, 1.6, {double:true});
            H.svgEl(g,'text',{x:(x1+x2)/2,y:265,fill:H.colors.c3,'font-size':13,'font-weight':700,'text-anchor':'middle'},'r = '+sci(r)+' m (centre to centre)');
            var L = H.clamp(12 + 70*Math.sqrt(F/F0), 12, 150);
            H.arrow(g, x2-R2-2, y-34, x2-R2-2-L, y-34, H.colors.c4, 3.2, {label:'F on m', dx:-40, dy:-10});
            H.arrow(g, x1+R1+2, y-34, x1+R1+2+L, y-34, H.colors.c4, 3.2, {label:'F on M', dx:-30, dy:-10});
            H.svgEl(g,'text',{x:360,y:30,fill:H.colors.fg2,'font-size':13,'text-anchor':'middle'},'Equal and opposite (third-law pair) — arrow length ∝ √F for visibility');
            ro.innerHTML = '<span class="v4">F</span> = G<span class="v1">M</span><span class="v2">m</span>/<span class="v3">r</span>² = <b>'+sci(F)+' N</b> &nbsp;·&nbsp; F relative to r = 8.4×10⁶ m: ×'+H.fmt(F/F0)+' &nbsp;·&nbsp; (r doubles → F × ¼)';
          }
          draw();
        }},
        formula: '<div class="eq"><span class="e"><span class="v4">F</span> = <span class="frac"><span>G<span class="v1">M</span><span class="v2">m</span></span><span><span class="v3">r</span><sup>2</sup></span></span></span></div><ul class="vars"><li><b class="v4">F</b> gravitational force on each mass (N)</li><li><b>G</b> 6.67×10⁻¹¹ N m² kg⁻²</li><li><b class="v1">M</b>, <b class="v2">m</b> the two masses (kg)</li><li><b class="v3">r</b> centre-to-centre distance (m)</li></ul>',
        trap: '<b>Trap:</b> <i>r</i> is measured from the <b>centre</b> of the planet, not the surface. For a satellite at altitude <i>h</i>, use <i>r</i> = r<sub>E</sub> + <i>h</i> — forgetting to add the Earth&apos;s radius is the single most common lost mark.',
        check: {
          q: 'A 1200 kg satellite orbits at an altitude of 2.0×10⁶ m above Earth&apos;s surface (M<sub>E</sub> = 6.0×10²⁴ kg, r<sub>E</sub> = 6.371×10⁶ m).<br>(a) Calculate the gravitational force on the satellite. (b) Explain how the force would change if the satellite&apos;s distance from Earth&apos;s <i>centre</i> were tripled.',
          marks: 4,
          steps: ['r = r<sub>E</sub> + h = 6.371×10⁶ + 2.0×10⁶ = 8.371×10⁶ m', 'F = GMm/r² = (6.67×10⁻¹¹)(6.0×10²⁴)(1200)/(8.371×10⁶)²', 'F ≈ 6.9×10³ N, directed towards Earth&apos;s centre', '(b) F ∝ 1/r², so tripling r makes F = (1/3)² = 1/9 of its value ≈ 7.6×10² N. The force on Earth from the satellite changes identically (third-law pair).'],
          criteria: [['Uses r = r<sub>E</sub> + h', 1], ['Correct substitution and answer ≈ 6.9×10³ N', 1], ['Identifies inverse-square relationship', 1], ['States force becomes 1/9 (≈ 7.6×10² N)', 1]]
        }
      },
      /* ---------------- 2. field strength ---------------- */
      {
        id: 'p5b-t1-2', title: 'Gravitational field strength g = GM/r²',
        syllabus: 'investigate the factors that affect the gravitational field strength g = GM/r², and predict the gravitational field strength at any point in a gravitational field, including at the surface of a planet',
        intuition: '<p>Field strength is the force per kilogram a test mass would feel at that point — it belongs to the planet, not the object placed there. It depends only on the planet&apos;s mass and how far you are from its centre, so it is largest at the surface and fades as 1/r² outward. Twice as far from the centre means one quarter the field.</p>',
        visual: { init: function(root, H){
          var cv = H.canvas(root, 720, 340); var c = H.controls(root);
          var sM = H.slider(c, {label:'<span class="v1">M</span> (×10²⁴ kg)', min:0.5, max:12, step:0.1, value:6, color:H.colors.c1, onInput:draw});
          var sR = H.slider(c, {label:'R<sub>planet</sub> (×10⁶ m)', min:3, max:12, step:0.1, value:6.4, onInput:draw});
          var sx = H.slider(c, {label:'probe <span class="v3">r</span> (×10⁶ m)', min:3, max:40, step:0.1, value:12.8, color:H.colors.c3, onInput:draw});
          var ro = H.readout(root);
          function draw(){
            cv.clear(); var M = sM.value*1e24, R = sR.value*1e6, ctx = cv.ctx;
            var gs = G*M/(R*R), ymax = Math.max(10, Math.ceil(gs*1.15/5)*5);
            var ax = H.axes(cv, {x0:0, x1:40, y0:0, y1:ymax, xlabel:'distance from centre r (×10⁶ m)', ylabel:'g (N kg⁻¹)', xticks:8, yticks:5});
            ctx.save(); ctx.fillStyle = 'rgba(90,140,220,0.12)'; ctx.fillRect(ax.X(0), ax.Y(ymax), ax.X(sR.value)-ax.X(0), ax.Y(0)-ax.Y(ymax)); ctx.restore();
            txt(ctx, 'inside planet', ax.X(sR.value/2), ax.Y(ymax)+14, H.colors.muted, 11, 'center');
            ax.plot(function(x){ return G*M/Math.pow(x*1e6,2); }, H.colors.c5, 2.6, sR.value, 40);
            var r = Math.max(sx.value, sR.value), gp = G*M/Math.pow(r*1e6,2);
            ctx.save(); ctx.setLineDash([4,4]); ctx.strokeStyle = H.colors.c3; ctx.beginPath(); ctx.moveTo(ax.X(r), ax.Y(0)); ctx.lineTo(ax.X(r), ax.Y(gp)); ctx.stroke(); ctx.restore();
            dot(ctx, ax.X(r), ax.Y(gp), 6, H.colors.c5); dot(ctx, ax.X(sR.value), ax.Y(gs), 4, H.colors.fg);
            txt(ctx, 'surface g = '+H.fmt(gs)+' N kg⁻¹', ax.X(sR.value)+8, ax.Y(gs)+4, H.colors.fg, 12);
            txt(ctx, 'g = '+H.fmt(gp)+' N kg⁻¹', ax.X(r)+8, ax.Y(gp)-8, H.colors.c5, 13, 'left', true);
            var px = 610, py = 120; planet(ctx, px, py, 14+sR.value*2.5, H.colors.c1);
            for (var k=0;k<8;k++){ var a = k*PI/4, r0 = 14+sR.value*2.5; H.ctxArrow(ctx, px+Math.cos(a)*(r0+34), py+Math.sin(a)*(r0+34), px+Math.cos(a)*(r0+6), py+Math.sin(a)*(r0+6), H.colors.c5, 1.5, 6); }
            txt(ctx, 'radial field lines', px, py+75, H.colors.muted, 11, 'center');
            ro.innerHTML = '<span class="v5">g</span> = G<span class="v1">M</span>/<span class="v3">r</span>² = <b>'+H.fmt(gp)+' N kg⁻¹</b> at r = '+H.fmt(r)+'×10⁶ m &nbsp;·&nbsp; g/g<sub>surface</sub> = (R/r)² = '+H.fmt(gp/gs)+' &nbsp;·&nbsp; a 1 kg mass here weighs '+H.fmt(gp)+' N';
          }
          draw();
        }},
        formula: '<div class="eq"><span class="e"><span class="v5">g</span> = <span class="frac"><span>G<span class="v1">M</span></span><span><span class="v3">r</span><sup>2</sup></span></span></span><span class="e"><span class="v5">g</span> = <span class="frac"><span>F</span><span>m</span></span></span></div><ul class="vars"><li><b class="v5">g</b> field strength (N kg⁻¹ = m s⁻²)</li><li><b class="v1">M</b> mass of the planet creating the field (kg)</li><li><b class="v3">r</b> distance from the planet&apos;s centre (m)</li><li><b>G</b> 6.67×10⁻¹¹ N m² kg⁻²</li></ul>',
        trap: '<b>Trap:</b> <i>g</i> does <b>not</b> depend on the mass of the object placed in the field — only on <i>M</i> and <i>r</i>. Also, &quot;g is zero in orbit&quot; is wrong: at the ISS altitude g ≈ 8.7 N kg⁻¹; astronauts feel weightless because they are in free fall.',
        check: {
          q: 'Mars has mass 6.42×10²³ kg and radius 3.39×10⁶ m.<br>(a) Calculate the gravitational field strength at its surface. (b) Calculate the altitude above the surface at which the field strength is half the surface value.',
          marks: 4,
          steps: ['(a) g = GM/r² = (6.67×10⁻¹¹)(6.42×10²³)/(3.39×10⁶)²', 'g ≈ 3.73 N kg⁻¹', '(b) g ∝ 1/r², so g/2 requires r = √2 × R = 1.414 × 3.39×10⁶ = 4.79×10⁶ m', 'Altitude h = r − R = 4.79×10⁶ − 3.39×10⁶ ≈ 1.40×10⁶ m'],
          criteria: [['Correct substitution into g = GM/r²', 1], ['Surface g ≈ 3.73 N kg⁻¹', 1], ['Uses inverse square to find r = √2 R', 1], ['Subtracts radius to give altitude ≈ 1.4×10⁶ m', 1]]
        }
      },
      /* ---------------- 3. orbital motion relationships ---------------- */
      {
        id: 'p5b-t1-3', title: 'Orbits: gravity provides the centripetal force',
        syllabus: 'investigate the orbital motion of planets and artificial satellites when applying the relationships between gravitational force, centripetal force, centripetal acceleration, mass, orbital radius, orbital velocity and orbital period',
        intuition: '<p>A satellite is constantly falling toward the planet, but moving sideways fast enough that the surface curves away beneath it. Gravity is the <i>only</i> force and it acts as the centripetal force, so setting GMm/r² = mv²/r gives the orbital speed. The satellite&apos;s own mass cancels — a pebble and the ISS at the same radius orbit at the same speed.</p>',
        visual: { init: function(root, H){
          var cv = H.canvas(root, 720, 360); var c = H.controls(root);
          var sr = H.slider(c, {label:'<span class="v3">r</span> (×10⁶ m)', min:7, max:45, step:0.1, value:7, color:H.colors.c3, onInput:upd});
          var sM = H.slider(c, {label:'<span class="v1">M</span> (×10²⁴ kg)', min:1, max:20, step:0.5, value:6, color:H.colors.c1, onInput:upd});
          var sm = H.slider(c, {label:'<span class="v2">m</span> (kg)', min:100, max:2000, step:50, value:500, color:H.colors.c2, onInput:upd});
          var ro = H.readout(root); var th = 0, v, T, r, M, m;
          function upd(){ r = sr.value*1e6; M = sM.value*1e24; m = sm.value; v = Math.sqrt(G*M/r); T = 2*PI*r/v;
            ro.innerHTML = '<span class="v4">F<sub>g</sub></span> = <span class="v4">F<sub>c</sub></span> = '+sci(G*M*m/(r*r))+' N &nbsp;·&nbsp; a<sub>c</sub> = v²/r = '+H.fmt(v*v/r)+' m s⁻² &nbsp;·&nbsp; <span class="v5">v</span> = √(GM/r) = <b>'+sci(v)+' m s⁻¹</b> &nbsp;·&nbsp; <span class="v6">T</span> = 2πr/v = <b>'+sci(T)+' s</b> ('+H.fmt(T/3600)+' h) &nbsp;·&nbsp; r³/T² = '+sci(r*r*r/(T*T))+' = GM/4π²'; }
          upd();
          var cx = 200, cy = 180, sc = 160/45e6;
          H.loop(root, function(t, dt){
            th += dt*2*PI/(T/3000);
            var ctx = cv.ctx; cv.clear(); stars(ctx, 400, 360, 50);
            planet(ctx, cx, cy, 6.371e6*sc*Math.cbrt(sM.value/6), H.colors.c1);
            var rp = r*sc; ring(ctx, cx, cy, rp, H.colors.c3, [4,4]);
            var x = cx + rp*Math.cos(th), y = cy - rp*Math.sin(th); dot(ctx, x, y, 3+sm.value/500, H.colors.c2);
            var vl = 20 + v/350; H.ctxArrow(ctx, x, y, x - Math.sin(th)*vl, y - Math.cos(th)*vl, H.colors.c5, 2.4);
            var fl = H.clamp(12 + 6*G*M/(r*r), 12, 75); H.ctxArrow(ctx, x, y, x - Math.cos(th)*fl, y + Math.sin(th)*fl, H.colors.c4, 2.4);
            txt(ctx, 'v', x - Math.sin(th)*vl + 6, y - Math.cos(th)*vl, H.colors.c5, 13, 'left', true);
            txt(ctx, 'F = Fc', x - Math.cos(th)*fl - 14, y + Math.sin(th)*fl - 6, H.colors.c4, 12, 'left', true);
            txt(ctx, 'animation ×3000 speed', 10, 350, H.colors.muted, 11);
            /* v vs r graph */
            var ax = H.axes({ctx:ctx, w:720, h:360}, {x0:0, x1:45, y0:0, y1:20, pad:{l:460,r:16,t:20,b:40}, xlabel:'r (×10⁶ m)', ylabel:'', xticks:3, yticks:4});
            txt(ctx, 'v (km s⁻¹)', 470, 16, H.colors.fg2, 12);
            ax.plot(function(xx){ return Math.sqrt(G*M/(xx*1e6))/1000; }, H.colors.c5, 2, 4, 45);
            dot(ctx, ax.X(sr.value), ax.Y(v/1000), 5, H.colors.c3);
            txt(ctx, 'v ∝ 1/√r', 600, 60, H.colors.c5, 13, 'left', true);
          });
        }},
        formula: '<div class="eq"><span class="e"><span class="frac"><span>G<span class="v1">M</span><span class="v2">m</span></span><span><span class="v3">r</span><sup>2</sup></span></span> = <span class="frac"><span><span class="v2">m</span><span class="v5">v</span><sup>2</sup></span><span><span class="v3">r</span></span></span></span><span class="e">⇒ <span class="v5">v</span> = <span class="sqrt"><span><span class="frac"><span>G<span class="v1">M</span></span><span><span class="v3">r</span></span></span></span></span></span><span class="e">a<sub>c</sub> = <span class="frac"><span><span class="v5">v</span><sup>2</sup></span><span><span class="v3">r</span></span></span></span><span class="e"><span class="v5">v</span> = <span class="frac"><span>2π<span class="v3">r</span></span><span><span class="v6">T</span></span></span></span></div><ul class="vars"><li><b class="v4">F<sub>c</sub></b> = mv²/r centripetal force — supplied by gravity</li><li><b class="v5">v</b> orbital speed (m s⁻¹)</li><li><b class="v6">T</b> orbital period (s)</li><li><b class="v3">r</b> orbital radius from centre (m)</li><li><b class="v1">M</b> central mass; <b class="v2">m</b> satellite (cancels)</li></ul>',
        trap: '<b>Trap:</b> centripetal force is <b>not an extra force</b> — never draw both &quot;gravity&quot; and &quot;centripetal force&quot; on a free-body diagram. Gravity <i>is</i> the centripetal force. And orbital speed is independent of the satellite&apos;s mass.',
        check: {
          q: 'A 500 kg satellite is in a circular orbit of radius 7.0×10⁶ m around Earth (M<sub>E</sub> = 6.0×10²⁴ kg). Calculate its orbital speed, centripetal acceleration and period. Show the relationship you use to derive the speed.',
          marks: 4,
          steps: ['Gravity provides the centripetal force: GMm/r² = mv²/r ⇒ v = √(GM/r)', 'v = √[(6.67×10⁻¹¹)(6.0×10²⁴)/(7.0×10⁶)] ≈ 7.56×10³ m s⁻¹', 'a<sub>c</sub> = v²/r = (7.56×10³)²/7.0×10⁶ ≈ 8.17 m s⁻² (equal to g at that radius)', 'T = 2πr/v = 2π(7.0×10⁶)/7.56×10³ ≈ 5.82×10³ s (≈ 97 min)'],
          criteria: [['Equates gravitational and centripetal force to derive v = √(GM/r)', 1], ['Orbital speed ≈ 7.56×10³ m s⁻¹', 1], ['Centripetal acceleration ≈ 8.2 m s⁻²', 1], ['Period ≈ 5.8×10³ s', 1]]
        }
      },
      /* ---------------- 4. near-Earth vs geostationary ---------------- */
      {
        id: 'p5b-t1-4', title: 'Low Earth orbit vs geostationary orbit',
        syllabus: 'predict quantitatively the orbital properties of planets and satellites in a variety of situations, including near the Earth and geostationary orbits, and relate these to their uses',
        intuition: '<p>Low orbits are fast and short (about 90 minutes) — great for imaging, the ISS and low-latency communication, but each satellite only sees a patch of Earth briefly. Go out to about 36 000 km and the period stretches to exactly one day: the satellite turns with the Earth and hovers over one point on the equator, ideal for weather and TV broadcast dishes that never need to move.</p>',
        visual: { init: function(root, H){
          var cv = H.canvas(root, 720, 360); var c = H.controls(root);
          var sh = H.slider(c, {label:'Altitude h (km)', min:200, max:40000, step:100, value:400, onInput:upd});
          H.toggle(c, {label:'Preset', options:[{value:400,label:'ISS (LEO)'},{value:20200,label:'GPS (MEO)'},{value:35870,label:'Geostationary'}], value:400, onChange:function(v){ sh.value = v; upd(); }});
          var ro = H.readout(root); var r, T, v, th = 0, ph = 0;
          function use(h){ if (h < 2000) return 'LEO: Earth imaging, ISS, Starlink internet (low latency); many satellites needed for coverage'; if (Math.abs(h-35870) < 400) return 'Geostationary: weather, TV broadcast, communications — fixed ground dishes, wide coverage, but ~0.25 s signal delay'; if (h > 15000 && h < 25000) return 'MEO: navigation (GPS, T ≈ 12 h)'; return 'Medium altitude orbit'; }
          function upd(){ r = RE + sh.value*1000; T = 2*PI*Math.sqrt(r*r*r/(G*ME)); v = 2*PI*r/T; th = ph;
            ro.innerHTML = '<span class="v3">r</span> = r<sub>E</sub> + h = '+sci(r)+' m &nbsp;·&nbsp; <span class="v6">T</span> = '+sci(T)+' s = <b>'+H.fmt(T/3600)+' h</b> &nbsp;·&nbsp; <span class="v5">v</span> = '+sci(v)+' m s⁻¹<br>'+use(sh.value); }
          upd();
          var cx = 200, cy = 180, sc = 165/(RE+40000e3);
          H.loop(root, function(t, dt){
            var k = 3000; th += dt*k*2*PI/T; ph += dt*k*2*PI/86164;
            var ctx = cv.ctx; cv.clear(); stars(ctx, 720, 360, 70);
            var re = RE*sc; planet(ctx, cx, cy, re, H.colors.c1);
            var mx = cx + re*Math.cos(ph), my = cy - re*Math.sin(ph); dot(ctx, mx, my, 3, H.colors.c3);
            ctx.save(); ctx.strokeStyle = 'rgba(120,200,140,0.35)'; ctx.setLineDash([2,3]); ctx.beginPath(); ctx.moveTo(cx,cy); ctx.lineTo(cx+165*Math.cos(ph), cy-165*Math.sin(ph)); ctx.stroke(); ctx.restore();
            ring(ctx, cx, cy, (RE+35870e3)*sc, H.colors.muted, [3,5]);
            var rp = r*sc; ring(ctx, cx, cy, rp, H.colors.c3, [5,4], 1.6);
            var x = cx + rp*Math.cos(th), y = cy - rp*Math.sin(th); dot(ctx, x, y, 5, H.colors.c2);
            txt(ctx, 'ground station rotates with Earth (T = 24 h)', 10, 18, H.colors.c3, 11);
            txt(ctx, 'grey ring: geostationary radius', 10, 34, H.colors.muted, 11);
            txt(ctx, '×3000 speed, viewed from above North Pole', 10, 352, H.colors.muted, 11);
            /* T vs h graph */
            var ax = H.axes({ctx:ctx, w:720, h:360}, {x0:0, x1:40, y0:0, y1:28, pad:{l:440,r:16,t:20,b:40}, xlabel:'altitude (×10³ km)', xticks:4, yticks:7});
            txt(ctx, 'T (h)', 448, 16, H.colors.fg2, 12);
            ax.plot(function(h){ var rr = RE+h*1e6; return 2*PI*Math.sqrt(rr*rr*rr/(G*ME))/3600; }, H.colors.c6, 2.2, 0, 40);
            ctx.save(); ctx.setLineDash([3,3]); ctx.strokeStyle = H.colors.muted; ctx.beginPath(); ctx.moveTo(ax.X(0), ax.Y(24)); ctx.lineTo(ax.X(40), ax.Y(24)); ctx.stroke(); ctx.restore();
            txt(ctx, '24 h', ax.X(1), ax.Y(24)-5, H.colors.muted, 11);
            dot(ctx, ax.X(sh.value/1000), ax.Y(T/3600), 5, H.colors.c2);
          });
        }},
        formula: '<div class="eq"><span class="e"><span class="frac"><span><span class="v3">r</span><sup>3</sup></span><span><span class="v6">T</span><sup>2</sup></span></span> = <span class="frac"><span>G<span class="v1">M</span></span><span>4π<sup>2</sup></span></span></span><span class="e"><span class="v3">r</span> = r<sub>E</sub> + h</span><span class="e"><span class="v5">v</span> = <span class="frac"><span>2π<span class="v3">r</span></span><span><span class="v6">T</span></span></span></span></div><ul class="vars"><li><b class="v6">T</b> = 24 h = 8.64×10⁴ s for geostationary</li><li><b class="v3">r</b> orbital radius (m) — geostationary ≈ 4.23×10⁷ m</li><li><b class="v5">v</b> orbital speed</li><li><b class="v1">M</b> Earth&apos;s mass 6.0×10²⁴ kg</li></ul>',
        trap: '<b>Trap:</b> &quot;geosynchronous&quot; only means T = 24 h; <b>geostationary</b> also requires a circular, equatorial orbit moving in the same direction as Earth&apos;s rotation. State all three conditions for the full mark. Also convert the period to seconds before using r³/T².',
        check: {
          q: 'A geostationary satellite has a period of 24.0 h. (a) Calculate the altitude of a geostationary orbit above Earth&apos;s surface. (b) Explain one advantage and one disadvantage of geostationary orbits compared with low Earth orbits for communications.',
          marks: 5,
          steps: ['T = 24.0 × 3600 = 8.64×10⁴ s', 'r³ = GMT²/4π² = (6.67×10⁻¹¹)(6.0×10²⁴)(8.64×10⁴)²/4π² ⇒ r ≈ 4.23×10⁷ m', 'h = r − r<sub>E</sub> = 4.23×10⁷ − 6.371×10⁶ ≈ 3.59×10⁷ m', 'Advantage: the satellite stays above the same point on the equator, so ground antennas can be fixed and coverage is continuous over about a third of the Earth.', 'Disadvantage: the large distance causes signal delay (~0.24 s round trip) and weaker signals / poor polar coverage; LEO satellites are closer with low latency but move across the sky.'],
          criteria: [['Converts period to seconds', 1], ['Correctly rearranges r³/T² = GM/4π² to find r ≈ 4.23×10⁷ m', 1], ['Subtracts Earth&apos;s radius: h ≈ 3.6×10⁷ m', 1], ['Valid advantage linked to stationary position', 1], ['Valid disadvantage linked to distance', 1]]
        }
      },
      /* ---------------- 5. Kepler's laws (1 & 2) + non-circular orbits ---------------- */
      {
        id: 'p5b-t1-5', title: 'Kepler&apos;s laws, forces & energy in elliptical orbits',
        syllabus: 'investigate the relationship of Kepler’s Laws of Planetary Motion to the forces acting on, and the total energy of, planets in circular and non-circular orbits',
        intuition: '<p>Planets move on ellipses with the Sun at one focus (Law 1). Near the Sun gravity is stronger and has a component along the motion, speeding the planet up; far away it slows. The line to the Sun sweeps equal areas in equal times (Law 2), because the planet trades potential energy for kinetic energy while the <i>total</i> energy stays constant.</p>',
        visual: { init: function(root, H){
          var cv = H.canvas(root, 720, 360); var c = H.controls(root);
          var se = H.slider(c, {label:'Eccentricity e', min:0, max:0.8, step:0.01, value:0.55, onInput:reset});
          var sw = H.toggle(c, {label:'Show', options:[{value:1,label:'Equal-area sectors'},{value:0,label:'Orbit only'}], value:1});
          var ro = H.readout(root); var Mn = 0;
          function reset(){ Mn = 0; }
          var cx = 250, cy = 180, a = 175, GMs = 1; /* normalised units */
          function pos(M){ var e = se.value, E = keplerE(M, e); var b = a*Math.sqrt(1-e*e); return {x: a*(Math.cos(E)-e), y: b*Math.sin(E)}; }
          H.loop(root, function(t, dt){
            var e = se.value, b = a*Math.sqrt(1-e*e), ctx = cv.ctx; Mn = (Mn + dt*2*PI/8) % (2*PI);
            cv.clear(); stars(ctx, 720, 360, 60);
            var fx = cx; /* focus at cx, ellipse centre at cx - a e */
            ctx.save(); ctx.strokeStyle = H.colors.line2; ctx.setLineDash([4,4]); ctx.beginPath(); ctx.ellipse(fx - a*e, cy, a, b, 0, 0, 2*PI); ctx.stroke(); ctx.restore();
            if (sw.value){ for (var s=0;s<8;s++){ if (s%2) continue; var m0 = s*2*PI/8, m1 = m0 + 2*PI/16; ctx.save(); ctx.fillStyle = 'rgba(95,160,255,0.22)'; ctx.beginPath(); ctx.moveTo(fx, cy); for (var k=0;k<=20;k++){ var p = pos(m0+(m1-m0)*k/20); ctx.lineTo(fx+p.x, cy-p.y); } ctx.closePath(); ctx.fill(); ctx.restore(); } txt(ctx, 'shaded sectors: equal time (1/16 period) ⇒ equal area', 10, 18, H.colors.c1, 12); }
            planet(ctx, fx, cy, 14, '#ffcc55'); txt(ctx, 'Sun (focus)', fx, cy+30, H.colors.muted, 11, 'center');
            var p = pos(Mn), x = fx + p.x, y = cy - p.y, rr = Math.hypot(p.x, p.y)/a; /* r in units of a */
            var v2 = GMs*(2/rr - 1), v = Math.sqrt(v2);
            var E = keplerE(Mn, e), vx = -Math.sin(E), vy = Math.sqrt(1-e*e)*Math.cos(E), vn = Math.hypot(vx, vy);
            ctx.save(); ctx.strokeStyle = H.colors.c3; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(fx, cy); ctx.lineTo(x, y); ctx.stroke(); ctx.restore();
            dot(ctx, x, y, 6, H.colors.c2);
            H.ctxArrow(ctx, x, y, x + vx/vn*v*38, y - vy/vn*v*38, H.colors.c5, 2.4);
            var fl = H.clamp(26/(rr*rr), 8, 90); H.ctxArrow(ctx, x, y, x - p.x/(rr*a)*fl, y + p.y/(rr*a)*fl, H.colors.c4, 2.4);
            txt(ctx, 'v', x + vx/vn*v*38 + 5, y - vy/vn*v*38, H.colors.c5, 13, 'left', true);
            txt(ctx, 'F', x - p.x/(rr*a)*fl - 12, y + p.y/(rr*a)*fl + 4, H.colors.c4, 13, 'left', true);
            /* energy bars (units GMm/a) */
            var K = 0.5*v2, U = -1/rr, Et = -0.5;
            txt(ctx, 'Energy (units of GMm/a)', 545, 30, H.colors.fg2, 12, 'center');
            bars(ctx, 480, 190, [{label:'K', value:K, color:H.colors.c2, text:H.fmt(K,2)}, {label:'U', value:U, color:H.colors.c6, text:H.fmt(U,2)}, {label:'E', value:Et, color:H.colors.fg, text:'−0.5'}], 28, 34);
            txt(ctx, 'E = K + U stays constant', 545, 50, H.colors.fg, 12, 'center');
            ro.innerHTML = '<span class="v3">r</span>/a = '+H.fmt(rr)+' &nbsp;·&nbsp; speed (relative to circular) <span class="v5">v</span> = '+H.fmt(v)+' &nbsp;·&nbsp; <span class="v4">F</span> ∝ 1/r² = '+H.fmt(1/(rr*rr))+' &nbsp;·&nbsp; perihelion/aphelion speed ratio = (1+e)/(1−e) = '+H.fmt((1+e)/(1-e));
          });
        }},
        formula: '<div class="eq"><span class="e">Law 1: ellipse, Sun at one focus</span><span class="e">Law 2: equal areas in equal times</span><span class="e">Law 3: <span class="frac"><span><span class="v3">r</span><sup>3</sup></span><span>T<sup>2</sup></span></span> = <span class="frac"><span>GM</span><span>4π<sup>2</sup></span></span></span><span class="e">K + U = constant</span></div><ul class="vars"><li><b class="v3">r</b> Sun–planet distance (semi-major axis for Law 3)</li><li><b class="v5">v</b> fastest at perihelion, slowest at aphelion</li><li><b class="v4">F</b> = GMm/r² always points to the Sun</li><li><b style="color:var(--c2)">K</b> kinetic, <b style="color:var(--c6)">U</b> = −GMm/r potential</li></ul>',
        trap: '<b>Trap:</b> in an elliptical orbit gravity is <b>not</b> perpendicular to the velocity (except at perihelion/aphelion), so it does work and changes the speed. Explain Law 2 using conservation of energy (or angular momentum) — not &quot;the planet is pushed faster&quot;.',
        check: {
          q: 'A comet travels in a highly elliptical orbit around the Sun. Using Kepler&apos;s second law and the concept of energy, explain why the comet&apos;s speed is greatest when it is closest to the Sun, and why its total mechanical energy remains constant.',
          marks: 4,
          steps: ['Kepler&apos;s 2nd law: the line joining comet and Sun sweeps equal areas in equal times. Near the Sun the radius is small, so to sweep the same area the comet must cover a longer arc ⇒ greater speed.', 'As the comet approaches the Sun, r decreases so U = −GMm/r becomes more negative (decreases).', 'Gravity has a component along the velocity and does positive work, so the loss in U appears as a gain in K: the comet speeds up.', 'Gravity is the only (conservative) force, so K + U is constant throughout the orbit; energy is transformed, not lost.'],
          criteria: [['Correctly applies Kepler&apos;s second law (equal areas ⇒ longer arc near Sun)', 1], ['Relates decreasing r to decreasing (more negative) U', 1], ['Links U loss to K gain / work done by gravity', 1], ['States total energy is conserved as only gravity acts', 1]]
        }
      },
      /* ---------------- 6. Kepler 3 data ---------------- */
      {
        id: 'p5b-t1-6', title: 'Kepler&apos;s third law: r³/T² = GM/4π²',
        syllabus: 'investigate Kepler’s Laws using v = 2πr/T and r³/T² = GM/4π²; apply Kepler’s Laws of Planetary Motion',
        intuition: '<p>For everything orbiting the same central body, r³/T² is the same number — and that number is set only by the central mass. Plot r³ against T² and you get a straight line through the origin; its gradient GM/4π² lets you &quot;weigh&quot; the Sun, Jupiter or Earth from orbit data alone.</p>',
        visual: { init: function(root, H){
          var cv = H.canvas(root, 720, 360); var c = H.controls(root);
          var sys = {
            sun: {M:'Sun', mass:1.99e30, d:[['Mercury',5.79e10,7.60e6],['Venus',1.082e11,1.941e7],['Earth',1.496e11,3.156e7],['Mars',2.279e11,5.936e7],['Jupiter',7.785e11,3.743e8]]},
            jup: {M:'Jupiter', mass:1.90e27, d:[['Io',4.22e8,1.53e5],['Europa',6.71e8,3.07e5],['Ganymede',1.070e9,6.18e5],['Callisto',1.883e9,1.442e6]]},
            sat: {M:'Saturn', mass:5.68e26, d:[['Mimas',1.855e8,8.14e4],['Enceladus',2.38e8,1.183e5],['Tethys',2.947e8,1.632e5],['Dione',3.774e8,2.365e5],['Rhea',5.271e8,3.902e5],['Titan',1.222e9,1.378e6]]}
          };
          var cur = 'jup';
          H.toggle(c, {label:'Central body', options:[{value:'sun',label:'Sun (planets)'},{value:'jup',label:'Jupiter (moons)'},{value:'sat',label:'Saturn (moons)'}], value:cur, onChange:function(v){ cur = v; draw(); }});
          var sk = H.slider(c, {label:'Probe orbital radius <span class="v3">r</span> (fraction of outermost)', min:0.05, max:1, step:0.01, value:0.6, color:H.colors.c3, onInput:draw});
          var ro = H.readout(root);
          function draw(){
            var S = sys[cur], d = S.d, last = d[d.length-1], ctx = cv.ctx; cv.clear();
            var xmax = last[2]*last[2]*1.1, ymax = last[1]*last[1]*last[1]*1.1;
            var ex = Math.floor(Math.log10(xmax)), ey = Math.floor(Math.log10(ymax));
            var ax = H.axes(cv, {x0:0, x1:xmax/Math.pow(10,ex), y0:0, y1:ymax/Math.pow(10,ey), xlabel:'T² (×10'+H.sup(ex)+' s²)', ylabel:'r³ (×10'+H.sup(ey)+' m³)', pad:{l:56,r:250,t:16,b:40}});
            var grad = 0, n = 0; d.forEach(function(o){ grad += Math.pow(o[1],3)/(o[2]*o[2]); n++; }); grad /= n;
            ax.plot(function(x){ return grad*x*Math.pow(10,ex)/Math.pow(10,ey); }, H.colors.c1, 1.8);
            var lx = -99, ly = -99; d.forEach(function(o){ var X = ax.X(o[2]*o[2]/Math.pow(10,ex)), Y = ax.Y(Math.pow(o[1],3)/Math.pow(10,ey)); dot(ctx, X, Y, 5, H.colors.c2); if (Math.hypot(X-lx, Y-ly) > 30){ txt(ctx, o[0], X-8, Y-8, H.colors.fg2, 11, 'right'); lx = X; ly = Y; } });
            var r = sk.value*last[1], T = 2*PI*Math.sqrt(r*r*r/(G*S.mass));
            dot(ctx, ax.X(T*T/Math.pow(10,ex)), ax.Y(r*r*r/Math.pow(10,ey)), 6, H.colors.c3);
            /* mini orbit diagram */
            var ox = 590, oy = 170, R = 110; planet(ctx, ox, oy, 9, H.colors.c1);
            d.forEach(function(o){ ring(ctx, ox, oy, R*o[1]/last[1], H.colors.line2, [2,3]); });
            ring(ctx, ox, oy, R*sk.value, H.colors.c3, null, 1.8);
            txt(ctx, S.M+' system (radii to scale)', ox, 330, H.colors.muted, 11, 'center');
            var Mcalc = 4*PI*PI*grad/G;
            ro.innerHTML = 'gradient <span class="v3">r</span>³/<span class="v6">T</span>² = '+sci(grad)+' m³ s⁻² ⇒ <span class="v1">M</span> = 4π²(gradient)/G = <b>'+sci(Mcalc)+' kg</b> &nbsp;·&nbsp; probe orbit: r = '+sci(r)+' m → <span class="v6">T</span> = '+sci(T)+' s, <span class="v5">v</span> = 2πr/T = '+sci(2*PI*r/T)+' m s⁻¹';
          }
          draw();
        }},
        formula: '<div class="eq"><span class="e"><span class="frac"><span><span class="v3">r</span><sup>3</sup></span><span><span class="v6">T</span><sup>2</sup></span></span> = <span class="frac"><span>G<span class="v1">M</span></span><span>4π<sup>2</sup></span></span></span><span class="e"><span class="v5">v</span> = <span class="frac"><span>2π<span class="v3">r</span></span><span><span class="v6">T</span></span></span></span></div><ul class="vars"><li><b class="v3">r</b> orbital radius (m)</li><li><b class="v6">T</b> period (s)</li><li><b class="v1">M</b> mass of the <i>central</i> body (kg)</li><li><b class="v5">v</b> orbital speed (m s⁻¹)</li></ul>',
        trap: '<b>Trap:</b> the M in Kepler&apos;s third law is the <b>central</b> body — a moon&apos;s data gives the planet&apos;s mass, never the moon&apos;s. When finding M from a graph, use the <b>gradient</b> of r³ vs T² (or T² vs r³ inverted), not a single data point, and convert days to seconds.',
        check: {
          q: 'Io orbits Jupiter with a mean orbital radius of 4.22×10⁸ m and a period of 1.77 days. (a) Calculate the mass of Jupiter. (b) A student plots r³ against T² for all four Galilean moons. Describe the expected graph and state how it could be used to give a more reliable value for Jupiter&apos;s mass.',
          marks: 4,
          steps: ['T = 1.77 × 24 × 3600 = 1.529×10⁵ s', 'M = 4π²r³/(GT²) = 4π²(4.22×10⁸)³/[(6.67×10⁻¹¹)(1.529×10⁵)²]', 'M ≈ 1.90×10²⁷ kg', '(b) A straight line through the origin with gradient GM/4π²; M = 4π² × gradient / G. Using the line of best fit through all four points reduces random error from any one measurement.'],
          criteria: [['Converts days to seconds', 1], ['Correct rearrangement and substitution', 1], ['Mass ≈ 1.9×10²⁷ kg', 1], ['Describes linear graph through origin and uses gradient to find M', 1]]
        }
      },
      /* ---------------- 7. escape velocity ---------------- */
      {
        id: 'p5b-t1-7', title: 'Escape velocity',
        syllabus: 'derive quantitatively and apply the concept of escape velocity v_esc = √(2GM/r)',
        intuition: '<p>A projectile launched upward climbs out of a gravitational &quot;well&quot;, trading kinetic energy for potential energy. If its kinetic energy is enough to bring U up to zero (infinitely far away) before it stops, it never comes back. Setting ½mv² − GMm/r = 0 gives the escape velocity — which, like orbital speed, does not depend on the projectile&apos;s mass.</p>',
        visual: { init: function(root, H){
          var cv = H.canvas(root, 720, 380); var c = H.controls(root);
          var bodies = {earth:{n:'Earth', M:6.0e24, R:6.371e6, col:H.colors.c1}, moon:{n:'Moon', M:7.35e22, R:1.74e6, col:'#a9b4c6'}, mars:{n:'Mars', M:6.42e23, R:3.39e6, col:'#d9774a'}};
          var b = bodies.earth, st = null;
          H.toggle(c, {label:'Body', options:[{value:'earth',label:'Earth'},{value:'moon',label:'Moon'},{value:'mars',label:'Mars'}], value:'earth', onChange:function(v){ b = bodies[v]; launch(); }});
          var sv = H.slider(c, {label:'Launch speed (fraction of <span class="v5">v<sub>esc</sub></span>)', min:0.3, max:1.3, step:0.01, value:0.9, color:H.colors.c5, onInput:launch});
          H.button(c, 'Launch ▶', launch);
          var ro = H.readout(root);
          function vesc(){ return Math.sqrt(2*G*b.M/b.R); }
          function launch(){ st = {r:b.R, v:sv.value*vesc(), trail:[]}; var ve = vesc(), v0 = sv.value*ve, E = 0.5*v0*v0 - G*b.M/b.R;
            ro.innerHTML = '<span class="v5">v<sub>esc</sub></span> = √(2G<span class="v1">M</span>/<span class="v3">r</span>) = <b>'+sci(ve)+' m s⁻¹</b> &nbsp;·&nbsp; launch v = '+sci(v0)+' m s⁻¹ &nbsp;·&nbsp; total energy per kg = '+sci(E)+' J kg⁻¹ → '+(E >= 0 ? '<b style="color:var(--good)">escapes (E ≥ 0)</b>' : '<b style="color:var(--warn)">bound — max r = '+sci(1/(1/b.R - v0*v0/(2*G*b.M)))+' m</b>'); }
          launch();
          var x0 = 60, y0 = 110, rmaxD = 12; /* draw r from R to 12R */
          H.loop(root, function(t, dt){
            var ctx = cv.ctx; cv.clear(); stars(ctx, 720, 200, 40);
            var sub = 40, h = dt*(b.R/vesc())*1.2/sub; for (var i=0;i<sub;i++){ var a = -G*b.M/(st.r*st.r); st.v += a*h; st.r += st.v*h; }
            if (st.r < b.R){ st.r = b.R; st.v = 0; }
            var px = function(r){ return x0 + (r/b.R - 1)*(640/(rmaxD-1)); };
            planet(ctx, x0-30, y0, 30, b.col); txt(ctx, b.n, x0-30, y0+50, H.colors.muted, 11, 'center');
            var X = px(st.r);
            if (X < 715){ dot(ctx, X, y0, 5, H.colors.c2); H.ctxArrow(ctx, X, y0, X + st.v/vesc()*60, y0, H.colors.c5, 2); }
            else txt(ctx, 'gone — escaped to infinity →', 560, y0-12, H.colors.good, 12);
            txt(ctx, 'radial launch (×'+Math.round(b.R/vesc()*1.2)+' speed)', 10, 16, H.colors.muted, 11);
            /* energy diagram: U(r)/m, E line */
            var ax = H.axes({ctx:ctx, w:720, h:380}, {x0:1, x1:rmaxD, y0:-1.2, y1:0.3, pad:{l:60,r:20,t:200,b:34}, xlabel:'r (multiples of planet radius)', xticks:11, yticks:5, yfmt:function(v){ return H.fmt(v,2); }});
            txt(ctx, 'energy / (GMm/R)', 70, 194, H.colors.fg2, 11);
            ax.plot(function(x){ return -1/x; }, H.colors.c6, 2.2);
            var v0 = sv.value, E = v0*v0 - 1; /* K0 = v0²·(GMm/R) since vesc² = 2GM/R → ½mv² = (v/vesc)²·GMm/R */
            ctx.save(); ctx.strokeStyle = H.colors.c4; ctx.lineWidth = 2; ctx.setLineDash([6,3]); ctx.beginPath(); ctx.moveTo(ax.X(1), ax.Y(E)); ctx.lineTo(ax.X(rmaxD), ax.Y(E)); ctx.stroke(); ctx.restore();
            ctx.save(); ctx.strokeStyle = H.colors.line2; ctx.beginPath(); ctx.moveTo(ax.X(1), ax.Y(0)); ctx.lineTo(ax.X(rmaxD), ax.Y(0)); ctx.stroke(); ctx.restore();
            txt(ctx, 'U = −GMm/r', ax.X(1.3), ax.Y(-0.55), H.colors.c6, 12, 'left', true);
            txt(ctx, 'total E = K + U', ax.X(8), ax.Y(E)-6, H.colors.c4, 12, 'left', true);
            var rr = H.clamp(st.r/b.R, 1, rmaxD), Ur = -1/rr; dot(ctx, ax.X(rr), ax.Y(Ur), 4, H.colors.c6);
            ctx.save(); ctx.strokeStyle = H.colors.c2; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(ax.X(rr), ax.Y(Ur)); ctx.lineTo(ax.X(rr), ax.Y(E)); ctx.stroke(); ctx.restore();
            txt(ctx, 'K', ax.X(rr)+5, (ax.Y(Ur)+ax.Y(E))/2, H.colors.c2, 12, 'left', true);
          });
        }},
        formula: '<div class="eq"><span class="e">½m<span class="v5">v</span><sub>esc</sub><sup>2</sup> − <span class="frac"><span>G<span class="v1">M</span>m</span><span><span class="v3">r</span></span></span> = 0</span><span class="e">⇒ <span class="v5">v<sub>esc</sub></span> = <span class="sqrt"><span><span class="frac"><span>2G<span class="v1">M</span></span><span><span class="v3">r</span></span></span></span></span></span></div><ul class="vars"><li><b class="v5">v<sub>esc</sub></b> minimum launch speed to escape (no further propulsion)</li><li><b class="v1">M</b> mass of planet (kg)</li><li><b class="v3">r</b> launch distance from centre (m)</li><li><b style="color:var(--c6)">U</b> = −GMm/r, <b style="color:var(--c2)">K</b> = ½mv²</li></ul>',
        trap: '<b>Trap:</b> escape velocity is independent of the object&apos;s mass and of launch direction (ignoring air resistance). Rockets do <b>not</b> need to reach v<sub>esc</sub> — that is only for an <i>unpowered</i> projectile; a rocket with continuous thrust can leave slowly. Also v<sub>esc</sub> = √2 × v<sub>orbit</sub> at the same r.',
        check: {
          q: 'The Moon has mass 7.35×10²² kg and radius 1.74×10⁶ m. (a) Derive the expression for escape velocity from energy conservation. (b) Calculate the escape velocity from the Moon&apos;s surface. (c) Explain why the Moon has almost no atmosphere.',
          marks: 5,
          steps: ['(a) To just escape, the object reaches r → ∞ (U = 0) with K = 0, so total energy at launch is zero: ½mv² + (−GMm/r) = 0', 'Rearranging: v<sub>esc</sub> = √(2GM/r); m cancels', '(b) v<sub>esc</sub> = √[2(6.67×10⁻¹¹)(7.35×10²²)/(1.74×10⁶)] ≈ 2.37×10³ m s⁻¹', '(c) The Moon&apos;s escape velocity is low (about one fifth of Earth&apos;s 1.12×10⁴ m s⁻¹), so a significant fraction of gas molecules, moving at hundreds of m s⁻¹ with some much faster, exceed it and escape over time.'],
          criteria: [['States total energy = 0 at escape (K + U = 0)', 1], ['Derives v<sub>esc</sub> = √(2GM/r)', 1], ['Correct substitution', 1], ['v<sub>esc</sub> ≈ 2.4×10³ m s⁻¹', 1], ['Links low escape velocity to gas molecules escaping', 1]]
        }
      },
      /* ---------------- 8. orbital energy ---------------- */
      {
        id: 'p5b-t1-8', title: 'Potential, kinetic & total energy in orbit',
        syllabus: 'derive quantitatively and apply the concepts of gravitational potential energy U = −GMm/r and total energy of a planet or satellite in its orbit U + K = −GMm/2r',
        intuition: '<p>Zero potential energy is defined at infinity, so every bound object has <i>negative</i> U — you must add energy to pull it free. In a circular orbit the kinetic energy is exactly half the size of U, so the total is negative and equal to −K. Higher orbits have less negative (larger) total energy even though the satellite moves more slowly.</p>',
        visual: { init: function(root, H){
          var cv = H.canvas(root, 720, 360); var c = H.controls(root);
          var sr = H.slider(c, {label:'Orbital radius <span class="v3">r</span> (×10⁶ m)', min:6.4, max:50, step:0.1, value:8, color:H.colors.c3, onInput:draw});
          var sm = H.slider(c, {label:'Satellite mass m (kg)', min:100, max:2000, step:50, value:800, onInput:draw});
          var ro = H.readout(root);
          function draw(){
            cv.clear(); var ctx = cv.ctx, m = sm.value, r = sr.value*1e6, k = G*ME*m/1e9; /* GJ·m */
            var Um = k/6.4e6, st = Math.pow(10, Math.floor(Math.log10(Um/3))); [1,2,5,10].some(function(f){ if (Um*1.5/(f*st) <= 7){ st = f*st; return true; } }); var ymin = -Math.ceil(Um/st)*st, ymax = Math.ceil(Um/2/st)*st;
            var ax = H.axes(cv, {x0:0, x1:50, y0:ymin, y1:ymax, yticks:Math.round((ymax-ymin)/st), yfmt:function(v){ return H.fmt(Math.round(v*1e6)/1e6); }, xlabel:'orbital radius r (×10⁶ m)', ylabel:'energy (GJ)', pad:{l:56,r:200,t:14,b:38}, xticks:5});
            ctx.save(); ctx.strokeStyle = H.colors.line2; ctx.beginPath(); ctx.moveTo(ax.X(0), ax.Y(0)); ctx.lineTo(ax.X(50), ax.Y(0)); ctx.stroke(); ctx.restore();
            ax.plot(function(x){ return -k/(x*1e6); }, H.colors.c6, 2.4, 6.4, 50);
            ax.plot(function(x){ return k/(2*x*1e6); }, H.colors.c2, 2.4, 6.4, 50);
            ax.plot(function(x){ return -k/(2*x*1e6); }, H.colors.c4, 2.4, 6.4, 50);
            txt(ctx, 'K = GMm/2r', ax.X(20), ax.Y(k/(2*20e6))-8, H.colors.c2, 12, 'left', true);
            txt(ctx, 'E = −GMm/2r', ax.X(30), ax.Y(-k/(2*30e6))-8, H.colors.c4, 12, 'left', true);
            txt(ctx, 'U = −GMm/r', ax.X(14), ax.Y(-k/14e6)+18, H.colors.c6, 12, 'left', true);
            ctx.save(); ctx.setLineDash([4,4]); ctx.strokeStyle = H.colors.c3; ctx.beginPath(); ctx.moveTo(ax.X(sr.value), ax.Y(ymin)); ctx.lineTo(ax.X(sr.value), ax.Y(ymax)); ctx.stroke(); ctx.restore();
            var U = -k/r, K = k/(2*r), E = U + K;
            [U,K,E].forEach(function(v, i){ dot(ctx, ax.X(sr.value), ax.Y(v), 4.5, [H.colors.c6, H.colors.c2, H.colors.c4][i]); });
            var sc = 110/Math.abs(U);
            bars(ctx, 548, 150, [{label:'K', value:K, color:H.colors.c2, text:H.fmt(K)}, {label:'U', value:U, color:H.colors.c6, text:H.fmt(U)}, {label:'E', value:E, color:H.colors.c4, text:H.fmt(E)}], sc, 34);
            txt(ctx, 'at chosen r (GJ)', 620, 345, H.colors.muted, 11, 'center');
            ro.innerHTML = '<span class="v6">U</span> = −GMm/<span class="v3">r</span> = '+sci(U*1e9)+' J &nbsp;·&nbsp; <span class="v2">K</span> = ½mv² = GMm/2r = '+sci(K*1e9)+' J &nbsp;·&nbsp; <span class="v4">E</span> = U + K = −GMm/2r = <b>'+sci(E*1e9)+' J</b> &nbsp;·&nbsp; K = −½U, E = −K';
          }
          draw();
        }},
        formula: '<div class="eq"><span class="e"><span class="v6">U</span> = −<span class="frac"><span>G<span class="v1">M</span>m</span><span><span class="v3">r</span></span></span></span><span class="e"><span class="v2">K</span> = ½mv<sup>2</sup> = <span class="frac"><span>G<span class="v1">M</span>m</span><span>2<span class="v3">r</span></span></span></span><span class="e"><span class="v6">U</span> + <span class="v2">K</span> = −<span class="frac"><span>G<span class="v1">M</span>m</span><span>2<span class="v3">r</span></span></span></span></div><ul class="vars"><li><b class="v6">U</b> gravitational potential energy (J), zero at r = ∞</li><li><b class="v2">K</b> kinetic energy in circular orbit (J)</li><li><b class="v4">E</b> = U + K total mechanical energy (J)</li><li><b class="v3">r</b> orbital radius from centre (m)</li></ul>',
        trap: '<b>Trap:</b> the negative sign matters — &quot;U increases with height&quot; means it becomes <b>less negative</b>. Don&apos;t use ΔU = mgΔh for orbits (g is not constant). And K = GMm/2r comes from mv²/r = GMm/r², so you must state that gravity provides the centripetal force when deriving it.',
        check: {
          q: 'An 800 kg satellite is in a circular orbit of radius 8.0×10⁶ m around Earth. (a) Show that its kinetic energy is GMm/2r. (b) Calculate its gravitational potential energy, kinetic energy and total energy.',
          marks: 5,
          steps: ['(a) Gravity provides centripetal force: GMm/r² = mv²/r ⇒ mv² = GMm/r ⇒ K = ½mv² = GMm/2r', '(b) U = −GMm/r = −(6.67×10⁻¹¹)(6.0×10²⁴)(800)/(8.0×10⁶) ≈ −4.0×10¹⁰ J', 'K = GMm/2r = +2.0×10¹⁰ J', 'E = U + K = −GMm/2r ≈ −2.0×10¹⁰ J (negative ⇒ bound orbit)'],
          criteria: [['Equates gravitational and centripetal force', 1], ['Correctly shows K = GMm/2r', 1], ['U ≈ −4.0×10¹⁰ J with negative sign', 1], ['K ≈ 2.0×10¹⁰ J', 1], ['E ≈ −2.0×10¹⁰ J', 1]]
        }
      },
      /* ---------------- 9. changing orbits ---------------- */
      {
        id: 'p5b-t1-9', title: 'Energy changes when satellites change orbit',
        syllabus: 'derive quantitatively and apply the energy changes that occur when satellites move between orbits',
        intuition: '<p>To climb to a higher orbit a satellite fires its engine forward twice: once to stretch its circle into a transfer ellipse, then again at the top to round it out. The work done by the engines raises the total energy (makes it less negative). Surprisingly, the satellite ends up <i>slower</i>: U rises by twice as much as the total, so K falls.</p>',
        visual: { init: function(root, H){
          var cv = H.canvas(root, 720, 360); var c = H.controls(root);
          var s1 = H.slider(c, {label:'<span class="v3">r₁</span> (×10⁶ m)', min:7, max:20, step:0.1, value:7, color:H.colors.c3, onInput:reset});
          var s2 = H.slider(c, {label:'<span class="v1">r₂</span> (×10⁶ m)', min:7, max:45, step:0.1, value:42.2, color:H.colors.c1, onInput:reset});
          var sm = H.slider(c, {label:'m (kg)', min:100, max:3000, step:50, value:1000, onInput:reset});
          H.button(c, 'Replay ▶', reset);
          var ro = H.readout(root); var ph = 0, tt = 0;
          function reset(){ ph = 0; tt = 0; var m = sm.value, r1 = s1.value*1e6, r2 = s2.value*1e6, E1 = -G*ME*m/(2*r1), E2 = -G*ME*m/(2*r2);
            ro.innerHTML = 'E₁ = −GMm/2r₁ = '+sci(E1)+' J → E₂ = '+sci(E2)+' J &nbsp;·&nbsp; <b>ΔE = work by engines = '+sci(E2-E1)+' J</b> &nbsp;·&nbsp; <span class="v6">ΔU</span> = '+sci(G*ME*m*(1/r1-1/r2))+' J &nbsp;·&nbsp; <span class="v2">ΔK</span> = '+sci(-G*ME*m/2*(1/r1-1/r2))+' J (slower in higher orbit)'; }
          reset();
          var cx = 200, cy = 180;
          H.loop(root, function(t, dt){
            var ctx = cv.ctx; cv.clear(); stars(ctx, 400, 360, 50);
            var r1 = s1.value*1e6, r2 = s2.value*1e6, sc = 160/Math.max(r1, r2, 2e7);
            planet(ctx, cx, cy, RE*sc, H.colors.c1);
            ring(ctx, cx, cy, r1*sc, H.colors.c3, [4,4]); ring(ctx, cx, cy, r2*sc, H.colors.c1, [4,4]);
            var a = (r1+r2)/2, e = (r2-r1)/(r2+r1), b = a*Math.sqrt(1-e*e);
            ctx.save(); ctx.strokeStyle = H.colors.c5; ctx.setLineDash([2,3]); ctx.beginPath(); ctx.ellipse(cx - a*e*sc, cy, a*sc, b*sc, 0, 0, PI*2); ctx.stroke(); ctx.restore();
            var w1 = 2*PI/2.5, x, y, Et, Ksat, Usat, m = sm.value, sp = 1.2; tt += dt;
            /* phases: 0 = circle r1 one lap, 1 = transfer half, 2 = circle r2 */
            var T1 = 2.5, Tt = 2.5*Math.pow(a/r1,1.5)/2, label;
            var burn = false;
            if (tt < T1){ var th = 2*PI*tt/T1; x = r1*Math.cos(th); y = r1*Math.sin(th); Et = -G*ME*m/(2*r1); label = 'orbit 1'; if (tt > T1-0.25) burn = true; }
            else if (tt < T1+Tt){ var Mn = PI*(tt-T1)/Tt, E = keplerE(Mn, e); x = a*(Math.cos(E)-e); y = b*Math.sin(E); Et = -G*ME*m/(2*a); label = 'transfer ellipse (coasting, E constant)'; if (tt > T1+Tt-0.25) burn = true; }
            else { var th2 = PI + 2*PI*(tt-T1-Tt)/(2.5*Math.pow(r2/r1,1.5)); x = r2*Math.cos(th2); y = r2*Math.sin(th2); Et = -G*ME*m/(2*r2); label = 'orbit 2'; if (tt-T1-Tt > 2.5*Math.pow(r2/r1,1.5)*1.2) { tt = 0; } }
            var rr = Math.hypot(x, y); Usat = -G*ME*m/rr; Ksat = Et - Usat;
            var X = cx + x*sc, Y = cy - y*sc; dot(ctx, X, Y, 5, H.colors.c2);
            if (burn) dot(ctx, X, Y, 11, 'rgba(255,170,60,0.45)');
            txt(ctx, label, 10, 18, H.colors.c5, 12);
            txt(ctx, 'burns at perigee and apogee (prograde)', 10, 350, H.colors.muted, 11);
            var k0 = G*ME*m/(Math.min(r1,r2)), scl = 130/k0;
            txt(ctx, 'Energy now (J)', 560, 26, H.colors.fg2, 12, 'center');
            bars(ctx, 470, 170, [{label:'K', value:Ksat, color:H.colors.c2, text:sci(Ksat,2)}, {label:'U', value:Usat, color:H.colors.c6, text:sci(Usat,2)}, {label:'E', value:Et, color:H.colors.c4, text:sci(Et,2)}], scl, 44);
          });
        }},
        formula: '<div class="eq"><span class="e">Δ<span class="v4">E</span> = E<sub>2</sub> − E<sub>1</sub> = <span class="frac"><span>GMm</span><span>2</span></span>(<span class="frac"><span>1</span><span>r<sub>1</sub></span></span> − <span class="frac"><span>1</span><span>r<sub>2</sub></span></span>)</span><span class="e">Δ<span class="v6">U</span> = GMm(<span class="frac"><span>1</span><span>r<sub>1</sub></span></span> − <span class="frac"><span>1</span><span>r<sub>2</sub></span></span>)</span><span class="e">Δ<span class="v2">K</span> = −Δ<span class="v4">E</span></span></div><ul class="vars"><li><b class="v4">ΔE</b> work done by engines (J) — positive to go higher</li><li><b class="v6">ΔU</b> = 2ΔE (U becomes less negative)</li><li><b class="v2">ΔK</b> negative: higher orbit is slower</li><li><b>r₁, r₂</b> initial and final orbital radii (m)</li></ul>',
        trap: '<b>Trap:</b> students often say &quot;to reach a higher orbit the satellite must speed up&quot;. The engines do speed it up briefly, but in the final higher orbit v = √(GM/r) is <b>smaller</b>. Quote both ΔU = +2ΔE and ΔK = −ΔE to show the energy bookkeeping. Orbital decay works in reverse: drag removes E, the satellite drops and speeds up.',
        check: {
          q: 'A 1000 kg satellite is moved from a circular orbit of radius 7.0×10⁶ m to a geostationary orbit of radius 4.22×10⁷ m around Earth. (a) Calculate the minimum energy that must be supplied by its engines. (b) Determine the change in its kinetic energy and explain the result.',
          marks: 4,
          steps: ['E = −GMm/2r: E₁ = −(6.67×10⁻¹¹)(6.0×10²⁴)(1000)/(2 × 7.0×10⁶) ≈ −2.86×10¹⁰ J; E₂ = −GMm/(2 × 4.22×10⁷) ≈ −4.74×10⁹ J', 'Energy supplied ΔE = E₂ − E₁ ≈ 2.38×10¹⁰ J', 'ΔK = GMm/2r₂ − GMm/2r₁ = −2.38×10¹⁰ J (K decreases by the same amount)', 'ΔU = +4.77×10¹⁰ J: the engines&apos; work plus the lost kinetic energy go into potential energy, so the satellite moves more slowly in the higher orbit (v ∝ 1/√r).'],
          criteria: [['Uses E = −GMm/2r for both orbits', 1], ['ΔE ≈ 2.4×10¹⁰ J', 1], ['ΔK ≈ −2.4×10¹⁰ J', 1], ['Explains K decreases because U increases by 2ΔE / satellite slower at larger r', 1]]
        }
      }
      ]
    }]
  });
})();
