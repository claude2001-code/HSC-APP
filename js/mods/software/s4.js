(function(){
  var H = HSC.H;
  function C(){ return H.colors; }
  function T(g,x,y,s,col,sz,anc,w){ return H.svgEl(g,'text',{x:x,y:y,fill:col||C().fg,'font-size':sz||12,'text-anchor':anc||'start','font-weight':w||400},s); }
  function R(g,x,y,w,h,fill,stroke,rx){ return H.svgEl(g,'rect',{x:x,y:y,width:w,height:h,rx:rx==null?6:rx,fill:fill||'none',stroke:stroke||'none','stroke-width':1.5}); }
  function L(g,x1,y1,x2,y2,col,w,dash){ return H.svgEl(g,'line',{x1:x1,y1:y1,x2:x2,y2:y2,stroke:col||C().line2,'stroke-width':w||1.4,'stroke-dasharray':dash||null}); }
  function A(g,x1,y1,x2,y2,col){ return H.arrow(g,x1,y1,x2,y2,col||C().fg2,1.8); }
  function wrapBox(g,x,y,w,h,lines,fill,stroke,col,sz){ R(g,x,y,w,h,fill,stroke); var n=lines.length, lh=(sz||12)+3; lines.forEach(function(s,i){ T(g,x+w/2,y+h/2-(n-1)*lh/2+i*lh+4,s,col,sz||12,'middle',i===0&&n>1?600:400); }); }
  function tint(c){ return c; }

  /* ===== card 1: requirements & feasibility ===== */
  function feasibility(root){
    var svg = H.svg(root,720,230), ctl = H.controls(root), ro = H.readout(root);
    var hrs = H.slider(ctl,{label:'Effort (hours)',min:50,max:800,step:10,value:300,color:C().c2,onInput:draw});
    var rate = H.slider(ctl,{label:'Rate ($/hour)',min:30,max:120,step:5,value:60,color:C().c3,onInput:draw});
    var team = H.slider(ctl,{label:'Team size',min:1,max:5,step:1,value:2,color:C().c1,onInput:draw});
    var bud = H.slider(ctl,{label:'Budget ($)',min:5000,max:60000,step:1000,value:20000,color:C().c4,onInput:draw});
    var wk = H.slider(ctl,{label:'Deadline (weeks)',min:2,max:30,step:1,value:12,color:C().c5,onInput:draw});
    var sav = H.slider(ctl,{label:'Client saving ($/year)',min:2000,max:60000,step:1000,value:24000,color:C().c6,onInput:draw});
    function draw(){
      H.clear(svg); var cost = hrs.value*rate.value, dur = hrs.value/(team.value*10);
      var fin = cost<=bud.value, sch = dur<=wk.value, pay = cost/(sav.value/12);
      T(svg,20,26,'Financial feasibility: cost vs budget',C().fg2,13,'start',600);
      var mx = Math.max(cost,bud.value)*1.1, sc = 640/mx;
      R(svg,20,36,cost*sc,22,fin?C().good:C().bad,'none',4); T(svg,26,52,'Cost \u0024'+cost.toLocaleString(),'#0f141d',12,'start',700);
      L(svg,20+bud.value*sc,30,20+bud.value*sc,66,C().c4,2.5); T(svg,20+bud.value*sc,78,'Budget \u0024'+bud.value.toLocaleString(),C().c4,12,'middle',600);
      T(svg,20,110,'Schedule feasibility: duration vs deadline',C().fg2,13,'start',600);
      var mw = Math.max(dur,wk.value)*1.1, s2 = 640/mw;
      R(svg,20,120,dur*s2,22,sch?C().good:C().bad,'none',4); T(svg,26,136,H.fmt(dur,3)+' weeks','#0f141d',12,'start',700);
      L(svg,20+wk.value*s2,114,20+wk.value*s2,150,C().c5,2.5); T(svg,20+wk.value*s2,162,'Deadline '+wk.value+' wk',C().c5,12,'middle',600);
      T(svg,20,196,'Opportunity: payback = '+(isFinite(pay)?H.fmt(pay,3):'-')+' months',C().c6,13,'start',600);
      T(svg,20,216,pay<=24?'Worth pursuing (pays back within 2 years)':'Weak case (long payback)',pay<=24?C().good:C().warn,12);
      ro.innerHTML = '<b>Cost</b> \u0024'+cost.toLocaleString()+' · <b>Duration</b> '+H.fmt(dur,3)+' wk · <b>Finance:</b> '+(fin?'feasible':'NOT feasible')+' · <b>Schedule:</b> '+(sch?'feasible':'NOT feasible');
    }
    draw();
  }

  /* ===== card 2: tools to generate ideas / solutions ===== */
  var STAGES = [
    ['Brainstorm / mind-map','Central idea: <b>Library app</b><br>Branches: login · search catalogue · borrow/return · fines · reports · notifications<br>Storyboard: screen 1 Login → screen 2 Search → screen 3 Book details → screen 4 Confirm loan'],
    ['Data dictionary','<table class="crit"><tr><th>Field</th><th>Type</th><th>Size / format</th><th>Example</th></tr><tr><td>memberID</td><td>Integer</td><td>PK, 6 digits</td><td>104522</td></tr><tr><td>name</td><td>String</td><td>max 40</td><td>Aisha Khan</td></tr><tr><td>dueDate</td><td>Date</td><td>YYYY-MM-DD</td><td>2026-03-14</td></tr><tr><td>finePaid</td><td>Boolean</td><td>1 bit</td><td>true</td></tr><tr><td>fineAmount</td><td>Decimal</td><td>(6,2)</td><td>4.50</td></tr></table>'],
    ['Algorithm design','<pre class="code">BEGIN CalcFine\n  INPUT daysLate\n  IF daysLate &lt;= 0 THEN fine = 0\n  ELSE fine = MIN(daysLate * 0.20, 10.00)\n  OUTPUT fine\nEND</pre>Pseudocode/flowchart fixes the logic <i>before</i> any code is written.'],
    ['Code generation','<pre class="code">def calc_fine(days_late):\n    if days_late &lt;= 0:\n        return 0.0\n    return min(days_late * 0.20, 10.00)</pre>Translate the algorithm into a language; IDEs, templates and AI assistants can generate boilerplate that must still be reviewed.'],
    ['Testing and debugging','<pre class="code">assert calc_fine(0)  == 0.0\nassert calc_fine(5)  == 1.0\nassert calc_fine(80) == 10.0   # cap</pre><b>Test</b> finds that something is wrong; <b>debug</b> finds and fixes <i>why</i> (breakpoints, trace tables, print statements).'],
    ['Installation','Move the tested solution into the live environment: installer or deployment script, data migration, user training, then choose a method (direct, phased, parallel, pilot).'],
    ['Maintenance','Corrective (fix bugs) · Adaptive (new laws/OS) · Perfective (improve performance/features) · Preventive (refactor). Tracked with an issue log and version control.']
  ];
  function toolsVis(root){
    var cur = 0, svg = H.svg(root,720,110), ctl = H.controls(root), box = H.el('div',{'class':'readout',style:{display:'block'}},root);
    var cols = ['c1','c2','c3','c4','c5','c6','c1'];
    var tg = H.toggle(ctl,{label:'Stage',options:STAGES.map(function(s,i){ return {value:i,label:s[0].split(' ')[0].split('/')[0]}; }),value:0,onChange:function(v){ cur=v; draw(); }});
    function draw(){
      H.clear(svg); var w=92, gap=11;
      STAGES.forEach(function(s,i){
        var x=8+i*(w+gap), on=i===cur, col=C()[cols[i]];
        R(svg,x,22,w,52,on?col:'#161d2b',col); T(svg,x+w/2,44,s[0].split(' ')[0].split('/')[0],on?'#0f141d':col,12,'middle',700); T(svg,x+w/2,60,(s[0].split(' ').slice(1).join(' ')||'').replace(/^\/ /,''),on?'#0f141d':C().fg2,10.5,'middle');
        if (i<6) A(svg,x+w+1,48,x+w+gap-1,48,C().muted);
      });
      T(svg,360,100,'Click a stage (or use the toggle) to see a typical artefact',C().muted,11,'middle');
      box.innerHTML = '<b style="color:'+C()[cols[cur]]+'">'+STAGES[cur][0]+'</b><br>'+STAGES[cur][1];
    }
    draw();
    svg.addEventListener('click',function(e){ var r=svg.getBoundingClientRect(), x=(e.clientX-r.left)/r.width*720, i=Math.floor((x-8)/103); if (i>=0&&i<7){ cur=i; tg.value=i; draw(); } });
  }

  /* ===== card 3: implementation methods ===== */
  function implVis(root){
    var svg = H.svg(root,720,250), ctl = H.controls(root), ro = H.readout(root);
    var mth = 'direct', fail = false;
    var tg = H.toggle(ctl,{label:'Method',options:[{value:'direct',label:'Direct'},{value:'phased',label:'Phased'},{value:'parallel',label:'Parallel'},{value:'pilot',label:'Pilot'}],value:'direct',onChange:function(v){ mth=v; draw(); }});
    var ft = H.toggle(ctl,{label:'New system has a serious fault',options:[{value:false,label:'No'},{value:true,label:'Yes'}],value:false,onChange:function(v){ fail=v; draw(); }});
    var tm = H.slider(ctl,{label:'Time',min:0,max:100,step:1,value:60,color:C().c1,onInput:draw});
    var sites = ['Site A','Site B','Site C','Site D'];
    function sw(m,i){ // [newStart, oldEnd]
      if (m==='direct') return [50,50];
      if (m==='phased') return [25+i*20,25+i*20];
      if (m==='parallel') return [40,70];
      return i===0?[30,30]:[75,75];
    }
    function draw(){
      H.clear(svg); var x0=90, wd=600, t=tm.value, down=0, risk={direct:'High',phased:'Medium',parallel:'Low',pilot:'Low'}[mth];
      for (var i=0;i<4;i++){
        var y=24+i*50, s=sw(mth,i);
        T(svg,12,y+22,sites[i],C().fg2,12,'start',600);
        R(svg,x0,y,wd,32,'#161d2b',C().line2,4);
        var xs=x0+s[0]/100*wd, xe=x0+s[1]/100*wd;
        R(svg,x0,y,xs-x0,32,C().muted,'none',4);
        if (xe>xs) R(svg,xs,y,xe-xs,32,C().c5,'none',0);
        R(svg,Math.max(xe,xs),y,x0+wd-Math.max(xe,xs),32,C().c3,'none',4);
        if (s[0]!==s[1]) T(svg,(xs+xe)/2,y+21,'both',"#0f141d",11,'middle',700);
        else if (s[0]<100) {}
        var usingNew = t>=s[0], usingOld = t<s[1];
        if (usingNew && !usingOld && fail) down++;
      }
      L(svg,x0+t/100*wd,14,x0+t/100*wd,226,C().fg,2,'4 3');
      T(svg,x0,244,'Grey = old system   Yellow = old + new running together   Green = new system only',C().muted,11);
      var cost={direct:'Lowest',phased:'Medium',parallel:'Highest (double running)',pilot:'Medium'}[mth];
      ro.innerHTML='<b>Risk</b> '+risk+' · <b>Cost</b> '+cost+' · '+(fail?'<b style="color:'+(down?C().bad:C().good)+'">Sites with NO working system: '+down+' of 4</b>':'new system working');
    }
    draw();
  }

  /* ===== card 4: waterfall ===== */
  function waterfallVis(root){
    var svg = H.svg(root,720,270), ctl = H.controls(root), ro = H.readout(root);
    var names=['Requirements','Design','Implementation','Testing','Deployment','Maintenance'], cost=[1,2,5,10,20,40];
    var act=0, found=1;
    H.button(ctl,'Next stage ▶',function(){ act=(act+1)%6; draw(); });
    var sl = H.slider(ctl,{label:'Requirement error found at stage',min:1,max:6,step:1,value:4,color:C().c4,fmt:function(v){return names[v-1];},onInput:function(v){ found=v; draw(); }});
    found=4;
    function draw(){
      H.clear(svg);
      var cols=['c1','c2','c3','c4','c5','c6'];
      names.forEach(function(n,i){
        var x=14+i*113, y=12+i*30, col=C()[cols[i]], on=i<=act;
        R(svg,x,y,160,40,on?col:'#161d2b',col); T(svg,x+80,y+25,(i+1)+'. '+n,on?'#0f141d':col,12,'middle',700);
        if (i<5) A(svg,x+130,y+42,x+130,y+60,C().muted);
        if (i===act) T(svg,x+80,y+56,'▼ water falls',C().fg2,10.5,'middle');
      });
      var f=found-1;
      T(svg,14,240,'Error made in Requirements, discovered at '+names[f]+': fix costs ×'+cost[f]+' (illustrative)',C().c4,13,'start',600);
      ro.innerHTML='<b>Linear:</b> each stage finishes and is signed off before the next starts; there is no built-in return to earlier stages. <span class="v4">Relative cost to fix = ×'+cost[f]+'</span>';
    }
    draw();
  }

  /* ===== card 5: agile vs waterfall delivery rate ===== */
  function agileVis(root){
    var svg = H.svg(root,720,300), ctl = H.controls(root), ro = H.readout(root);
    var spr = H.slider(ctl,{label:'Sprint length (weeks)',min:1,max:4,step:1,value:2,color:C().c2,onInput:draw});
    var chg = H.slider(ctl,{label:'Requirements changed at week',min:0,max:24,step:1,value:10,color:C().c4,fmt:function(v){return v?('week '+v):'never';},onInput:draw});
    function draw(){
      H.clear(svg); var X0=60, W=640, Y0=250, Hh=210, tw=24;
      for (var k=0;k<=4;k++){ var yy=Y0-k*Hh/4; L(svg,X0,yy,X0+W,yy,C().grid,1); T(svg,X0-8,yy+4,(k*25)+'%',C().muted,11,'end'); }
      L(svg,X0,Y0,X0+W,Y0,C().line2,1.5); L(svg,X0,Y0-Hh,X0,Y0,C().line2,1.5);
      for (var w=0;w<=24;w+=4) T(svg,X0+w/tw*W,Y0+16,String(w),C().muted,11,'middle');
      T(svg,X0+W/2,Y0+34,'Project week',C().fg2,12,'middle'); T(svg,16,Y0-Hh/2,'Value usable by client',C().fg2,12,'middle').setAttribute('transform','rotate(-90 16 '+(Y0-Hh/2)+')');
      var n=Math.floor(tw/spr.value), pts=[[0,0]], waste=chg.value>0?0.3:0;
      for (var i=1;i<=n;i++){ var wk=i*spr.value, v=i/n*100; pts.push([wk,pts[pts.length-1][1]]); pts.push([wk,v]); }
      var p=pts.map(function(q){ return (X0+q[0]/tw*W)+','+(Y0-q[1]/100*Hh); }).join(' ');
      H.svgEl(svg,'polyline',{points:p,fill:'none',stroke:C().c2,'stroke-width':2.8});
      var wf=chg.value>0?70:100;
      H.svgEl(svg,'polyline',{points:X0+','+Y0+' '+(X0+W)+','+Y0+' '+(X0+W)+','+(Y0-wf/100*Hh),fill:'none',stroke:C().c1,'stroke-width':2.8});
      if (chg.value>0){ L(svg,X0+chg.value/tw*W,Y0-Hh,X0+chg.value/tw*W,Y0,C().c4,1.8,'5 4'); T(svg,X0+chg.value/tw*W+4,Y0-Hh+12,'change request',C().c4,11); }
      T(svg,X0+20,Y0-Hh+14,'Agile: working increment every '+spr.value+' wk',C().c2,12,'start',600); T(svg,X0+20,Y0-Hh+32,'Waterfall: single release at week 24',C().c1,12,'start',600);
      ro.innerHTML='<b>First usable release:</b> Agile week '+spr.value+' vs Waterfall week 24 · <b>Final fit to need:</b> Agile 100% (backlog re-prioritised) vs Waterfall '+wf+'%'+(chg.value?' (late change not absorbed)':'');
    }
    draw();
  }

  /* ===== card 6: WAgile ===== */
  function wagileVis(root){
    var svg = H.svg(root,720,230), ctl = H.controls(root), ro = H.readout(root);
    var ph=['Plan & requirements','Design','Build','Test','Release','Maintain'];
    var mode=['W','W','A','A','W','W'];
    H.toggle(ctl,{label:'Preset',options:[{value:'w',label:'Waterfall'},{value:'a',label:'Agile'},{value:'wa',label:'WAgile'}],value:'wa',onChange:function(v){ mode = v==='w'?'WWWWWW'.split(''):v==='a'?'AAAAAA'.split(''):['W','W','A','A','W','W']; draw(); }});
    function draw(){
      H.clear(svg);
      ph.forEach(function(n,i){
        var x=10+i*118, col=mode[i]==='W'?C().c1:C().c2;
        R(svg,x,40,108,70,col,'none'); T(svg,x+54,70,n.split(' ')[0],'#0f141d',13,'middle',700); T(svg,x+54,88,n.split(' ').slice(1).join(' ')||(mode[i]==='W'?'sequential':'iterative'),'#0f141d',11,'middle');
        T(svg,x+54,128,mode[i]==='W'?'Waterfall':'Agile',col,12,'middle',700);
        var g=H.svgEl(svg,'rect',{x:x,y:40,width:108,height:70,fill:'transparent',style:'cursor:pointer'}); g.addEventListener('click',function(){ mode[i]=mode[i]==='W'?'A':'W'; draw(); });
      });
      var a=mode.filter(function(m){return m==='A';}).length;
      T(svg,10,24,'Click a phase to flip it between Waterfall (blue) and Agile (orange)',C().muted,11);
      T(svg,10,160,'Predictability / control',C().c1,12); R(svg,170,150,(6-a)/6*300,12,C().c1,'none',3);
      T(svg,10,184,'Adaptability to change',C().c2,12); R(svg,170,174,a/6*300,12,C().c2,'none',3);
      var hy=a>0&&a<6; T(svg,10,214,hy?'Hybrid model: '+a+' of 6 phases use Agile':(a===0?'Pure Waterfall':'Pure Agile'),hy?C().c3:C().fg2,13,'start',600);
      ro.innerHTML = 'Typical WAgile: <b>Waterfall up front</b> (fixed scope, contracts, approvals) then <b>Agile inside build/test</b> (sprints, regular demos) and Waterfall again for formal release.';
    }
    draw();
  }

  /* ===== card 7: project management / Gantt ===== */
  function ganttVis(root){
    var svg = H.svg(root,720,300), ctl = H.controls(root), ro = H.readout(root);
    var tk=[{n:'Requirements',d:2,p:[]},{n:'Design',d:2,p:[0]},{n:'Database',d:3,p:[1]},{n:'User interface',d:3,p:[1]},{n:'Testing',d:2,p:[2,3]},{n:'Deployment',d:1,p:[4]}];
    var sdb=H.slider(ctl,{label:'Database duration (wk)',min:1,max:8,step:1,value:3,color:C().c3,onInput:draw});
    var sui=H.slider(ctl,{label:'UI duration (wk)',min:1,max:8,step:1,value:3,color:C().c1,onInput:draw});
    var crit=H.toggle(ctl,{label:'Critical path',options:[{value:true,label:'Show'},{value:false,label:'Hide'}],value:true,onChange:draw});
    function draw(){
      H.clear(svg); tk[2].d=sdb.value; tk[3].d=sui.value;
      var es=[],ef=[],i;
      tk.forEach(function(t,k){ es[k]=0; t.p.forEach(function(p){ es[k]=Math.max(es[k],ef[p]); }); ef[k]=es[k]+t.d; });
      var end=Math.max.apply(null,ef), ls=[],lf=[];
      for (i=5;i>=0;i--){ lf[i]=end; tk.forEach(function(t,k){ if (t.p.indexOf(i)>=0) lf[i]=Math.min(lf[i],ls[k]); }); ls[i]=lf[i]-tk[i].d; }
      var X0=130,sc=560/Math.max(end,14),y0=30, cols=['c1','c2','c3','c1','c4','c5'];
      for (var w=0;w<=Math.max(end,14);w+=2){ L(svg,X0+w*sc,22,X0+w*sc,y0+6*40,C().grid,1); T(svg,X0+w*sc,18,'W'+w,C().muted,10.5,'middle'); }
      var nc=0;
      tk.forEach(function(t,k){
        var y=y0+k*40, slack=ls[k]-es[k], onc=slack===0; if(onc)nc++;
        T(svg,10,y+22,t.n,C().fg2,12,'start',600);
        R(svg,X0+es[k]*sc,y+6,t.d*sc,26,C()[cols[k]],crit.value&&onc?C().fg:'none',4);
        if (crit.value&&onc) R(svg,X0+es[k]*sc,y+6,t.d*sc,26,'none',C().fg,4).setAttribute('stroke-width',2.5);
        T(svg,X0+es[k]*sc+t.d*sc/2,y+24,t.d+'w','#0f141d',11.5,'middle',700);
        t.p.forEach(function(p){ A(svg,X0+ef[p]*sc,y0+p*40+32,X0+es[k]*sc+3,y+8,C().muted); });
      });
      T(svg,X0,y0+6*40+22,'White outline = critical path (zero slack): any delay moves the finish date',C().muted,11);
      ro.innerHTML='<b>Project finish:</b> week '+end+' · <b>Critical tasks:</b> '+tk.filter(function(t,k){return ls[k]===es[k];}).map(function(t){return t.n;}).join(' → ')+' · Shorten a non-critical task and the end date does not change.';
    }
    draw();
  }

  /* ===== card 8: social & ethical issues ===== */
  function ethicsVis(root){
    var svg = H.svg(root,720,180), ctl = H.controls(root), ro = H.readout(root,{}), out = H.el('div',{'class':'readout',style:{display:'block'}},root);
    var mode='solo';
    var data={
      solo:{n:1,t:'Working individually',iss:['Full control and ownership, but single point of failure','Own the quality: no peer review so bias and bugs go unseen','Must credit third-party code, assets and licences honestly','Workload and burnout: no one to share the schedule risk']},
      team:{n:4,t:'Working collaboratively',iss:['Fair division of work and honest contribution tracking (commits, minutes)','Respect and inclusion: listen to all ideas, resolve conflict constructively','Shared intellectual property: attribute authorship, follow licences','Code reviews give feedback that is kind, specific and about the code']},
      stake:{n:4,t:'Responding to stakeholders',iss:['Users, client, regulator and community all have different needs','Privacy and consent: collect only the data that is needed','Accessibility and equity: do not exclude users with disability or low bandwidth','Honest reporting: tell the client about delays, defects and risks']}
    };
    var scen=['Comply','Refuse','Negotiate'];
    H.toggle(ctl,{label:'Mode',options:[{value:'solo',label:'Individual'},{value:'team',label:'Collaborative'},{value:'stake',label:'Stakeholders'}],value:'solo',onChange:function(v){ mode=v; draw(); }});
    function draw(){
      H.clear(svg); var d=data[mode], cx=360, cy=90;
      var pos=[[360,90]]; if (d.n>1) pos=[[260,90],[330,50],[330,130],[400,90]];
      pos.forEach(function(p,i){ H.svgEl(svg,'circle',{cx:p[0],cy:p[1],r:20,fill:'#161d2b',stroke:C()[['c1','c2','c3','c4'][i]],'stroke-width':2}); T(svg,p[0],p[1]+4,mode==='stake'&&i===3?'Client':'Dev',C()[['c1','c2','c3','c4'][i]],11,'middle',700); if (d.n>1&&i<3) A(svg,p[0]+(i?18:20),p[1]+(i===1?14:i===2?-14:0),p[0]+(i?60:60),p[1]+(i===1?14:i===2?-14:0),C().muted); });
      if (mode==='stake'){ [['Users',560,40],['Regulator',560,90],['Community',560,140]].forEach(function(s){ R(svg,s[1]-45,s[2]-16,90,32,'#161d2b',C().c5); T(svg,s[1],s[2]+4,s[0],C().c5,12,'middle',600); A(svg,420,90,s[1]-47,s[2],C().muted); }); }
      T(svg,10,20,d.t,C().fg,14,'start',700);
      ro.innerHTML=''; out.innerHTML='<ul>'+d.iss.map(function(s){return '<li>'+s+'</li>';}).join('')+'</ul><div class="cap">Scenario: the client asks you to quietly collect users\' location data "for later". Choose a response:</div><div id="sc-btns"></div><div id="sc-res" style="margin-top:6px"></div>';
      var res=out.querySelector('#sc-res'), bt=out.querySelector('#sc-btns');
      [['Comply silently','Unethical and likely illegal: no consent breaches the Privacy Act. Developer shares responsibility.',C().bad],['Refuse and stop work','Ethical but ends the relationship without helping the client reach their goal.',C().warn],['Negotiate','Best: explain the risk, propose collecting only needed data with informed consent, document the decision.',C().good]].forEach(function(s){ H.button(bt,s[0],function(){ res.innerHTML='<b style="color:'+s[2]+'">'+s[0]+':</b> '+s[1]; }); });
    }
    draw();
  }

  /* ===== card 9: communication ===== */
  function commVis(root){
    var cv = H.canvas(root,720,300), ctl = H.controls(root), ro = H.readout(root);
    var mt = H.slider(ctl,{label:'Client meetings per month',min:0,max:8,step:1,value:2,color:C().c1,onInput:draw});
    var ch = H.toggle(ctl,{label:'Feedback channel',options:[{value:1.0,label:'None'},{value:0.8,label:'Email'},{value:0.55,label:'Live demos'}],value:0.8,onChange:draw});
    var ng = H.toggle(ctl,{label:'Scope disagreements',options:[{value:1.0,label:'Ignored'},{value:0.7,label:'Negotiated'}],value:0.7,onChange:draw});
    function rw(m,c,n){ return 8+42*Math.exp(-0.38*m)*c*n/ (1) ; }
    function draw(){
      cv.clear(); var ax=H.axes(cv,{x0:0,x1:8,y0:0,y1:60,xlabel:'Client meetings per month',ylabel:'Rework (% of build time)',xticks:8,yticks:6,yfmt:function(v){return Math.round(v)+'%';},xfmt:function(v){return Math.round(v);}});
      ax.plot(function(x){return rw(x,ch.value,ng.value);},C().c2,3);
      var m=mt.value, r=rw(m,ch.value,ng.value), ctx=cv.ctx;
      ctx.fillStyle=C().c1; ctx.beginPath(); ctx.arc(ax.X(m),ax.Y(r),7,0,7); ctx.fill();
      ctx.fillStyle=C().fg; ctx.font='bold 12px system-ui'; ctx.textAlign='left'; ctx.fillText(Math.round(r)+'% rework',ax.X(m)+10,ax.Y(r)-8);
      var sat=Math.round(100-r*1.4);
      ro.innerHTML='<b>Rework</b> '+Math.round(r)+'% of build time · <b>Client satisfaction</b> ~'+sat+'% · Involve the client early, empower them to approve scope, give them a channel to respond, and negotiate trade-offs openly.';
    }
    draw();
  }

  /* ===== card 10: quality assurance ===== */
  function qaVis(root){
    var svg = H.svg(root,720,290), ro = H.readout(root);
    var rq=[['R1','Login accepts valid user and rejects invalid','Functional'],['R2','Search returns results in under 2 s','Performance'],['R3','Passwords stored hashed and salted','Security / compliance'],['R4','Screen reader can read all form labels','Accessibility'],['R5','Personal data deleted on user request','Legislation (Privacy)']];
    var st=[0,0,0,0,0]; // 0 untested,1 pass,2 fail
    function draw(){
      H.clear(svg); var X=[10,60,400,520,630];
      ['ID','Measurable quality criterion','Type','Status'].forEach(function(h,i){ T(svg,[14,64,404,630][i],22,h,C().fg2,12,'start',700); });
      L(svg,10,30,710,30,C().line2,1);
      rq.forEach(function(r,i){
        var y=40+i*40, s=st[i], col=s===1?C().good:s===2?C().bad:C().muted;
        R(svg,10,y,700,34,'#121a27',C().line,4); T(svg,16,y+22,r[0],C().c1,12,'start',700); T(svg,64,y+22,r[1],C().fg,12); T(svg,404,y+22,r[2],C().c4,11.5);
        R(svg,630,y+5,72,24,col,'none',12); T(svg,666,y+21,['Not run','PASS','FAIL'][s],'#0f141d',11.5,'middle',700);
        var hit=H.svgEl(svg,'rect',{x:630,y:y,width:72,height:34,fill:'transparent',style:'cursor:pointer'}); hit.addEventListener('click',function(){ st[i]=(st[i]+1)%3; draw(); });
      });
      var pass=st.filter(function(s){return s===1;}).length, fail=st.filter(function(s){return s===2;}).length, run=pass+fail, comp=st[2]===1&&st[4]===1;
      T(svg,10,262,'Click a status to cycle Not run → PASS → FAIL',C().muted,11);
      var verdict=fail?'Do NOT release: fix failures and re-test (regression).':pass===5?'Release candidate: all criteria met, compliance evidenced.':'Keep checking: not every requirement is tested yet.';
      ro.innerHTML='<b>Tested</b> '+run+'/5 · <b>Passed</b> '+pass+' · <b>Failed</b> '+fail+' · <b>Compliance (R3,R5)</b> '+(comp?'evidenced':'incomplete')+'<br>'+verdict;
    }
    draw();
  }

  /* ===== card 11: modelling tools ===== */
  function modelVis(root){
    var svg = H.svg(root,720,260), ctl = H.controls(root), ro = H.readout(root);
    var m='dfd';
    H.toggle(ctl,{label:'Model',options:[{value:'dfd',label:'Data flow diagram'},{value:'flow',label:'Flowchart'},{value:'struct',label:'Structure chart'},{value:'story',label:'Storyboard'}],value:'dfd',onChange:function(v){ m=v; draw(); }});
    function lab(g,x,y,s,col){ T(g,x,y,s,col||C().fg2,11,'middle'); }
    function draw(){
      H.clear(svg); var c=C();
      if (m==='dfd'){
        R(svg,20,100,100,50,'#161d2b',c.c5); T(svg,70,130,'Student',c.c5,13,'middle',700);
        H.svgEl(svg,'circle',{cx:300,cy:125,r:55,fill:'#161d2b',stroke:c.c1,'stroke-width':2}); wrapBox(svg,255,105,90,40,['1.0','Check login'],'none','none',c.c1);
        L(svg,470,105,640,105,c.c3,2); L(svg,470,145,640,145,c.c3,2); T(svg,555,125,'D1 Users',c.c3,13,'middle',700);
        A(svg,122,115,243,115,c.c2); lab(svg,182,106,'username, password',c.c2);
        A(svg,243,138,122,138,c.c2); lab(svg,182,156,'login result',c.c2);
        A(svg,357,115,470,115,c.c4); lab(svg,415,106,'lookup',c.c4);
        A(svg,470,140,357,140,c.c4); lab(svg,415,158,'user record',c.c4);
        T(svg,20,30,'Shows how DATA moves: external entity, process, data store, labelled flows (no timing or decisions).',c.fg2,12);
      } else if (m==='flow'){
        function term(x,y,s){ R(svg,x,y,110,34,'#161d2b',c.c1,17); T(svg,x+55,y+22,s,c.c1,12,'middle',700); }
        term(30,110,'START'); A(svg,140,127,170,127,c.muted);
        R(svg,170,108,120,38,'#161d2b',c.c2); T(svg,230,131,'Input password',c.c2,12,'middle'); A(svg,290,127,330,127,c.muted);
        H.svgEl(svg,'path',{d:'M410,90 L490,127 L410,164 L330,127 Z',fill:'#161d2b',stroke:c.c4,'stroke-width':2}); T(svg,410,131,'Matches?',c.c4,12,'middle',700);
        A(svg,490,127,540,127,c.good); T(svg,515,119,'Yes',c.good,11,'middle'); term(540,110,'Open account');
        A(svg,410,164,410,215,c.bad); T(svg,425,190,'No',c.bad,11); R(svg,340,215,140,30,'#161d2b',c.c2); T(svg,410,235,'Show error, retry',c.c2,12,'middle');
        T(svg,20,30,'Shows the ORDER of steps and decisions (diamond) in an algorithm.',c.fg2,12);
      } else if (m==='struct'){
        wrapBox(svg,290,50,140,40,['Main'],'#161d2b',c.c1,c.c1,13);
        var ch=['Login','Search','Borrow','Report']; ch.forEach(function(s,i){ var x=60+i*160; L(svg,360,90,x+50,130,c.muted,1.6); wrapBox(svg,x,130,100,40,[s],'#161d2b',c.c2,c.c2,13); });
        [['Validate',0],['Fine calc',2]].forEach(function(s){ var x=60+s[1]*160; L(svg,x+50,170,x+50,205,c.muted,1.6); wrapBox(svg,x,205,100,36,[s[0]],'#161d2b',c.c3,c.c3,12); });
        T(svg,20,26,'Shows how the program is DECOMPOSED into modules (top-down) and their hierarchy.',c.fg2,12);
      } else {
        ['Login','Search','Details','Confirm'].forEach(function(s,i){ var x=24+i*172; R(svg,x,50,150,150,'#161d2b',c.c4); R(svg,x+12,66,126,20,'none',c.line2,4); T(svg,x+75,81,s+' screen',c.c4,11.5,'middle',700); R(svg,x+12,100,126,44,'none',c.line2,4); R(svg,x+34,160,82,24,c.c4,'none',12); T(svg,x+75,176,['Sign in','Search','Borrow','OK'][i],'#0f141d',11.5,'middle',700); if(i<3) A(svg,x+152,125,x+170,125,c.muted); });
        T(svg,20,26,'Shows the USER EXPERIENCE screen by screen so the client can approve the design before coding.',c.fg2,12);
      }
      ro.innerHTML={dfd:'<b>DFD:</b> what data enters, is processed, stored and leaves.',flow:'<b>Flowchart:</b> the logic and decisions of one algorithm.',struct:'<b>Structure chart:</b> module hierarchy and who calls whom.',story:'<b>Storyboard:</b> screen flow and layout for the user interface.'}[m];
    }
    draw();
  }

  /* ===== card 12: back-end engineering ===== */
  function backendVis(root){
    var svg = H.svg(root,720,250), ctl = H.controls(root), ro = H.readout(root);
    var inp='ok', san=false, db=true, t0=0;
    H.toggle(ctl,{label:'Request data',options:[{value:'ok',label:'Normal'},{value:'bad',label:'Malicious'}],value:'ok',onChange:function(v){ inp=v; t0=-1; }});
    H.toggle(ctl,{label:'Validation + parameterised query',options:[{value:false,label:'Off'},{value:true,label:'On'}],value:false,onChange:function(v){ san=v; t0=-1; }});
    H.toggle(ctl,{label:'Database',options:[{value:true,label:'Up'},{value:false,label:'Down'}],value:true,onChange:function(v){ db=v; t0=-1; }});
    var nodes=[['Front end','browser / app',40],['API layer','routes + auth',200],['Validation','checks input',360],['Database','stores data',520]];
    function outcome(){
      if (inp==='bad'&&!san) return {stop:3,code:'Breach',col:C().bad,msg:'SQL injection reaches the database: data stolen or deleted. Security engineering failed.'};
      if (inp==='bad'&&san) return {stop:2,code:'400 Bad Request',col:C().warn,msg:'Validation rejects the input; error handled and logged; user shown a safe message (no stack trace).'};
      if (!db) return {stop:3,code:'503 Service Unavailable',col:C().warn,msg:'Database unreachable: try/catch returns a graceful error, retries and alerts the team instead of crashing.'};
      return {stop:3,code:'200 OK + JSON',col:C().good,msg:'Query succeeds; API returns JSON that the front end renders. Clear contract = easy integration.'};
    }
    var dot=H.svgEl(svg,'circle',{r:8,fill:C().c5,cx:0,cy:0});
    function draw(){
      H.clear(svg); var o=outcome();
      nodes.forEach(function(n,i){ var col=C()[['c1','c2','c4','c3'][i]]; R(svg,n[2],70,130,60,'#161d2b',i===3&&!db?C().bad:col); T(svg,n[2]+65,97,n[0],col,13,'middle',700); T(svg,n[2]+65,115,n[1],C().fg2,11,'middle'); if (i<3) A(svg,n[2]+132,100,nodes[i+1][2]-2,100,C().muted); });
      H.svgEl(svg,'circle',{cx:0,cy:0,r:0}); svg.appendChild(dot);
      T(svg,20,30,'Request path: '+(inp==='bad'?"name = ' OR '1'='1":'name = Aisha'),inp==='bad'?C().bad:C().fg2,13,'start',600);
      T(svg,40,170,'Response: ',C().fg2,13,'start'); T(svg,115,170,o.code,o.col,15,'start',700);
      T(svg,40,196,o.msg,C().fg,12); T(svg,40,230,'Back-end: technology (language, framework, DB) · error handling · interface to front end (API/JSON) · security',C().muted,11);
      ro.innerHTML='<b style="color:'+o.col+'">'+o.code+'</b>';
    }
    draw(); var last=-1;
    H.loop(root,function(t){
      if (t0<=0){ t0=t; draw(); }
      var o=outcome(), p=((t-t0)%3)/3*3;
      var seg=Math.min(Math.floor(p),o.stop), f=p-Math.floor(p);
      var x0=nodes[Math.min(seg,3)][2]+65, x1=nodes[Math.min(seg+1,3)][2]+65;
      if (seg>=o.stop){ x0=x1=nodes[o.stop][2]+65; }
      dot.setAttribute('cx',x0+(x1-x0)*f); dot.setAttribute('cy',100);
    });
  }

  HSC.registerModule({
    subject:'software', id:'s4', title:'Software engineering project', order:4, part:1,
    topics:[
      { id:'s4a-t1', title:'Identifying and defining', iq:'Inquiry question: How do software engineers decide what to build, which tools to use and how to introduce the solution?',
        points:[
          { id:'s4a-t1-1', title:'Defining and analysing the requirements of a problem',
            syllabus:'define and analyse the requirements of a problem: demonstrating need(s) or opportunities; assessing scheduling and financial feasibility; generating functional and performance requirements; defining data structures and data types; defining boundaries',
            intuition:'<p>Before writing code, you prove the problem is worth solving and that you can afford to solve it in the time available. Then you write down exactly what the system must do (functionality), how well it must do it (performance), what data it holds and where its scope stops.</p>',
            visual:{init:function(root){ feasibility(root); }},
            formula:'<div class="eq"><span class="e"><span class="v1">cost</span> = <span class="v2">hours</span> × <span class="v3">rate</span> &nbsp;&nbsp; <span class="v4">duration</span> = <span class="frac"><span>hours</span><span>team × 10 h/wk</span></span> &nbsp;&nbsp; <span class="v5">payback</span> = <span class="frac"><span>cost</span><span>saving ÷ 12</span></span></span></div><ul class="vars"><li><b class="v1">cost</b> compared with the budget (financial feasibility)</li><li><b class="v4">duration</b> compared with the deadline (schedule feasibility)</li><li><b class="v5">payback</b> months until the opportunity repays the cost</li></ul><pre class="code">Functional:  "Member can reserve a book"\nPerformance: "Search responds in &lt; 2 s for 50 users"\nBoundary:    in scope = loans; out of scope = payroll</pre>',
            trap:'<b>Trap:</b> a requirement must be specific and testable. "The app should be fast" is a wish; "search responds in under 2 seconds" is a performance requirement. Also state what is OUT of scope (boundary).',
            check:{q:'A school wants an app for booking sports equipment. Developers estimate 240 hours at $50/hour using 2 people each working 10 hours per week. The budget is $11,000 and the deadline is 10 weeks. <b>Assess</b> the financial and schedule feasibility and write one performance requirement and one boundary for the system. (4 marks)',marks:4,
              steps:['Cost = 240 × $50 = <b>$12,000</b> > $11,000 budget, so financially <b>not feasible</b> as scoped (over by $1,000).','Duration = 240 ÷ (2 × 10) = <b>12 weeks</b> > 10-week deadline, so <b>not feasible</b> on schedule.','Performance requirement: e.g. a booking is confirmed within 3 seconds for up to 100 concurrent students.','Boundary: system covers booking and returning equipment only; it does not manage equipment purchasing or finances.'],
              criteria:[['Calculates cost ($12,000) and compares with budget',1],['Calculates duration (12 weeks) and compares with deadline',1],['States a measurable performance requirement',1],['States an appropriate boundary linked to the scenario',1]]}},
          { id:'s4a-t1-2', title:'Tools to develop ideas and generate solutions',
            syllabus:'explore tools used to develop ideas and generate solutions: brainstorming, mind-mapping and storyboards; data dictionaries incl. selecting data types; algorithm design; code generation; testing and debugging; installation; maintenance',
            intuition:'<p>Each stage of development has a tool that turns a vague idea into something more precise. Ideas become diagrams, diagrams become data definitions and algorithms, algorithms become code, and code is tested, installed and maintained.</p>',
            visual:{init:function(root){ toolsVis(root); }},
            formula:'<div class="eq"><span class="e"><span class="v1">idea</span> → <span class="v2">data dictionary</span> → <span class="v3">algorithm</span> → <span class="v4">code</span> → <span class="v5">test/debug</span> → <span class="v6">install</span> → maintain</span></div><ul class="vars"><li><b class="v2">data dictionary</b> name, type, size, format, example for each field</li><li><b class="v5">test / debug</b> test finds the failure; debug finds and fixes the cause</li></ul><pre class="code">Data type choice:  age -> Integer   price -> Decimal\n                   isPaid -> Boolean   postcode -> String (keeps leading 0)</pre>',
            trap:'<b>Trap:</b> choose data types for the data\'s use, not its look. A postcode or phone number is a <b>String</b> (you never add them, and leading zeros matter). Do not confuse <i>testing</i> (detecting) with <i>debugging</i> (fixing).',
            check:{q:'A developer is creating a data dictionary for a gym membership app. <b>Select</b> an appropriate data type for (i) memberPhone and (ii) monthlyFee, <b>justify</b> each choice, and <b>outline</b> the difference between testing and debugging. (5 marks)',marks:5,
              steps:['(i) <b>String</b>: phone numbers are not used in arithmetic and may begin with 0 or contain + or spaces.','(ii) <b>Decimal/Currency</b> (not Integer): fees contain cents and need exact decimal representation.','Testing: running the program with test data to detect that output differs from what is expected.','Debugging: locating the cause of the fault in the code (e.g. breakpoint, trace table) and correcting it.'],
              criteria:[['String (or equivalent) selected for memberPhone with justification',2],['Decimal/currency selected for monthlyFee with justification',1],['Testing outlined as detecting failures',1],['Debugging outlined as finding and fixing the cause',1]]}},
          { id:'s4a-t1-3', title:'Software implementation methods',
            syllabus:'investigate types of software implementation methods: direct; phased; parallel; pilot',
            intuition:'<p>Installing a new system is a risk decision. Direct is a one-day cutover, phased brings in parts one at a time, parallel runs old and new side by side, and pilot trials the system at one location first.</p>',
            visual:{init:function(root){ implVis(root); }},
            formula:'<table class="crit"><tr><th>Method</th><th>Risk</th><th>Cost</th><th>Use when</th></tr><tr><td><b class="v1">Direct</b></td><td>High</td><td>Low</td><td>Old system is failing; fast switch needed</td></tr><tr><td><b class="v2">Phased</b></td><td>Medium</td><td>Medium</td><td>System is modular; staff need gradual training</td></tr><tr><td><b class="v3">Parallel</b></td><td>Low</td><td>High</td><td>Data is critical (finance, health)</td></tr><tr><td><b class="v4">Pilot</b></td><td>Low</td><td>Medium</td><td>Many sites or users; test in one first</td></tr></table>',
            trap:'<b>Trap:</b> phased = one <i>part/module</i> at a time across the whole organisation; pilot = the <i>whole system</i> at one <i>site</i> first. Always justify with the scenario (data criticality, number of sites, cost).',
            check:{q:'A hospital is replacing the system that stores patient medication records. <b>Justify</b> the most appropriate implementation method and <b>identify</b> one disadvantage of it. (4 marks)',marks:4,
              steps:['Parallel implementation is most appropriate.','Medication data is safety-critical: running the old system alongside the new one means that if the new system fails or has data errors, staff can still rely on the old records.','Outputs of both systems can be compared to confirm the new one is correct before the old one is retired.','Disadvantage: staff must enter/maintain data twice, so cost and workload are higher.'],
              criteria:[['Identifies parallel as appropriate',1],['Justification linked to patient safety / critical data',2],['Identifies a valid disadvantage (double entry / cost / workload)',1]]}}
        ]},
      { id:'s4a-t2', title:'Research and planning', iq:'Inquiry question: How do development approaches, project tools and communication shape the success of a software project?',
        points:[
          { id:'s4a-t2-1', title:'Waterfall development approach',
            syllabus:'research and use the Waterfall approach: logical progression of steps; stages of the \'falling water\'; advantages and disadvantages; scale and types of developments',
            intuition:'<p>Waterfall is a straight line: finish requirements, then design, then build, then test, then deploy, then maintain. Like water over a cliff it does not flow back up, so mistakes found late are expensive.</p>',
            visual:{init:function(root){ waterfallVis(root); }},
            formula:'<div class="eq"><span class="e"><span class="v1">Requirements</span> → <span class="v2">Design</span> → <span class="v3">Implementation</span> → <span class="v4">Testing</span> → <span class="v5">Deployment</span> → <span class="v6">Maintenance</span></span></div><ul class="vars"><li><b class="v1">Pros</b> clear milestones, thorough documentation, predictable cost and time</li><li><b class="v4">Cons</b> late testing, hard to change requirements, working software only at the end</li><li><b class="v3">Suits</b> large, safety-critical or fixed-contract projects with stable requirements</li></ul>',
            trap:'<b>Trap:</b> do not say Waterfall "cannot go back at all" or that it is "bad". It is well suited to stable, well-understood, regulated projects; say <i>why</i> it fits the scenario.',
            check:{q:'A government agency needs software to calculate tax from legislation that is fully documented and will not change. <b>Justify</b> why Waterfall suits this project and <b>identify</b> one limitation. (4 marks)',marks:4,
              steps:['Requirements are fixed and fully known up front, which is when Waterfall works best.','Each stage can be completed, documented and signed off, supporting audit and accountability for legislation-based software.','Cost and time can be estimated and contracted early, which suits government procurement.','Limitation: the client sees working software only at the end, so misunderstandings are found late and are costly to correct.'],
              criteria:[['Links stable/known requirements to Waterfall',1],['Links documentation/sign-off or predictability to the scenario',2],['Identifies a valid limitation',1]]}},
          { id:'s4a-t2-2', title:'Agile development approach',
            syllabus:'research and use the Agile approach: rate of developing a final solution; method tailoring; iteration workflow; scale and types of developments',
            intuition:'<p>Agile builds in short cycles (sprints). Each sprint delivers a small working piece, the client reacts, and the next sprint adjusts. The solution grows towards what the client really needs rather than what they first described.</p>',
            visual:{init:function(root){ agileVis(root); }},
            formula:'<div class="eq"><span class="e"><span class="v1">plan</span> → <span class="v2">build</span> → <span class="v3">test</span> → <span class="v4">review</span> → <span class="v5">adapt backlog</span> → repeat</span></div><ul class="vars"><li><b class="v2">Rate</b> usable increments every 1 to 4 weeks, so value arrives early</li><li><b class="v5">Tailoring</b> choose practices (Scrum, Kanban, XP) to fit the team</li><li><b class="v3">Suits</b> uncertain or changing requirements; small to medium co-located teams</li></ul>',
            trap:'<b>Trap:</b> Agile is not "no planning or documentation"; it plans continuously in short iterations. Refer to <i>iteration workflow</i> and <i>client feedback</i> in your answer.',
            check:{q:'A start-up is building a social app and expects its users\' needs to change as they test early versions. <b>Explain</b> why Agile is more suitable than Waterfall. (4 marks)',marks:4,
              steps:['Agile delivers working increments every sprint, so real users can try the app early.','Feedback from each sprint review is added to the backlog and prioritised in the next iteration.','This lets the team change direction as needs change, avoiding building features nobody wants.','Waterfall would lock requirements early and deliver only at the end, so the final product could be out of date.'],
              criteria:[['Identifies short iterations delivering working software',1],['Explains feedback loop and backlog adjustment',2],['Contrasts with Waterfall in the start-up context',1]]}},
          { id:'s4a-t2-3', title:'WAgile hybrid approach',
            syllabus:'research the WAgile approach: understanding it is a hybrid model; analysis of the \'when\' and \'how\' intervention is applied during the development life cycle; scale and types of developments',
            intuition:'<p>WAgile mixes both: use Waterfall where you need fixed scope and sign-off (planning, release) and Agile where you need flexibility (build and test). The key question is <i>when</i> you switch and <i>how</i> you intervene.</p>',
            visual:{init:function(root){ wagileVis(root); }},
            formula:'<div class="eq"><span class="e"><span class="v1">W</span>: plan, design → <span class="v2">A</span>: sprints (build+test) → <span class="v1">W</span>: release, maintain</span></div><ul class="vars"><li><b class="v1">Waterfall phases</b> fixed budget, scope, approvals, contracts</li><li><b class="v2">Agile phases</b> iterative build with demos and feedback</li><li><b>Suits</b> large organisations with fixed contracts but evolving details</li></ul>',
            trap:'<b>Trap:</b> WAgile is a <b>hybrid</b>, not "just Agile done badly". Name which phases use which approach and justify the intervention point using the scenario.',
            check:{q:'A bank has a fixed budget and regulator approval milestones, but its mobile-app interface needs frequent user feedback. <b>Analyse</b> how a WAgile approach could be applied. (5 marks)',marks:5,
              steps:['Use Waterfall for planning and design so the budget, scope and regulator approvals are fixed and documented.','Switch to Agile for building the mobile interface: sprints with demos to users give feedback on usability.','Return to Waterfall for formal testing/release so compliance sign-off is met before deployment.','The intervention point (when) is after design is approved; how: two-week sprints with product-owner review.','Result: control where required and flexibility where the uncertainty is.'],
              criteria:[['Identifies WAgile as a hybrid',1],['Waterfall applied to a suitable phase with scenario link',1],['Agile applied to a suitable phase with scenario link',1],['Analyses when/how the intervention occurs',2]]}},
          { id:'s4a-t2-4', title:'Project management, scheduling and collaboration tools',
            syllabus:'apply project management to plan and conduct the development and implementation of a project: scheduling and tracking using a software tool including Gantt charts; using collaboration tools',
            intuition:'<p>A Gantt chart shows each task as a bar on a timeline with dependencies between tasks. The longest chain of dependent tasks is the critical path: delay any task on it and the whole project finishes later.</p>',
            visual:{init:function(root){ ganttVis(root); }},
            formula:'<div class="eq"><span class="e"><span class="v1">finish</span> = <span class="v2">start</span> + <span class="v3">duration</span> &nbsp;&nbsp; <span class="v4">slack</span> = latest start − earliest start</span></div><ul class="vars"><li><b class="v2">start</b> after all predecessor tasks finish (dependency)</li><li><b class="v4">slack</b> 0 means the task is on the critical path</li><li><b>Tools</b> Gantt (MS Project, Trello/Jira timelines), Git for version control, chat and shared documents for collaboration</li></ul>',
            trap:'<b>Trap:</b> a Gantt chart <i>plans and tracks</i> time; it is not a design diagram. Collaboration tools (version control, shared boards, chat) manage <i>teamwork</i>; name a tool and what it is used for.',
            check:{q:'In a project, Task A (3 weeks) must finish before Tasks B (4 weeks) and C (2 weeks) start in parallel. Task D (1 week) starts when both B and C finish. <b>Calculate</b> the project duration and <b>identify</b> the critical path. Name one collaboration tool the team could use and its purpose. (4 marks)',marks:4,
              steps:['A: weeks 0 to 3. B: 3 to 7. C: 3 to 5. D starts when B and C finish, so at week 7, ending week 8.','Project duration = <b>8 weeks</b>.','Critical path = <b>A → B → D</b> (C has 2 weeks of slack).','Collaboration tool: e.g. Git/GitHub for shared code and version history, or a Kanban board to track task status.'],
              criteria:[['Correct duration of 8 weeks',1],['Correct critical path A → B → D',1],['Identifies a collaboration tool',1],['States its purpose',1]]}},
          { id:'s4a-t2-5', title:'Social and ethical issues in project work',
            syllabus:'explore social and ethical issues associated with project work, including working individually, collaboratively and responding to stakeholders',
            intuition:'<p>Software affects real people, so decisions are never only technical. Working alone, in a team, or for a client each brings different responsibilities: honesty, fairness, credit, privacy and respect.</p>',
            visual:{init:function(root){ ethicsVis(root); }},
            formula:'<table class="crit"><tr><th>Context</th><th>Key issues</th></tr><tr><td><b class="v1">Individual</b></td><td>honesty, licensing, own quality, workload</td></tr><tr><td><b class="v2">Collaborative</b></td><td>fair contribution, respect, shared IP, conflict</td></tr><tr><td><b class="v3">Stakeholders</b></td><td>privacy, accessibility, transparency, competing needs</td></tr></table>',
            trap:'<b>Trap:</b> separate <i>social</i> (impact on people and groups) from <i>ethical</i> (what is right: honesty, consent, credit). Give a specific scenario-based issue, not just "be ethical".',
            check:{q:'A team member copies a code library into the group project without checking its licence or crediting the author. <b>Explain</b> two social or ethical issues this raises. (4 marks)',marks:4,
              steps:['Intellectual property: using the library without permission or attribution may breach its licence and is unfair to the author.','Honesty and team trust: the group is presenting work as its own, which could harm the whole team if discovered (legal or academic consequences).','Possible fix: check licence, attribute the source, or replace with permitted code.'],
              criteria:[['Identifies IP/licence/attribution issue with explanation',2],['Identifies a second issue (honesty/trust/legal risk) with explanation',2]]}},
          { id:'s4a-t2-6', title:'Communication with the client',
            syllabus:'explore communication issues associated with project work: involving and empowering the client; enabling feedback; negotiating',
            intuition:'<p>Most project failures are communication failures. Involving the client early, giving them real decisions, and keeping a feedback channel open means misunderstandings are found while they are cheap to fix.</p>',
            visual:{init:function(root){ commVis(root); }},
            formula:'<div class="eq"><span class="e"><span class="v1">involve</span> → <span class="v2">feedback</span> → <span class="v3">negotiate</span> → <span class="v4">agree &amp; document</span></span></div><ul class="vars"><li><b class="v1">Involve / empower</b> client approves scope, prototypes and priorities</li><li><b class="v2">Feedback</b> demos, surveys, issue tracker, regular meetings</li><li><b class="v3">Negotiate</b> trade-offs among time, cost, scope and quality</li></ul>',
            trap:'<b>Trap:</b> "communicate more" is not an answer. Name a method (e.g. sprint demo) <i>and</i> its effect (e.g. early detection of misunderstanding) in the context given.',
            check:{q:'A client keeps adding new features while insisting the deadline and budget cannot change. <b>Describe</b> how the developer can negotiate with the client. (4 marks)',marks:4,
              steps:['Show the client the impact: each new feature adds hours, which affects cost and delivery date.','Offer options: swap in the new feature for a lower-priority one, move it to a later release, or increase budget/time.','Prioritise features together (e.g. MoSCoW) so the client feels empowered in the decision.','Document the agreed change in writing and confirm at the next review meeting.'],
              criteria:[['Explains impact of scope on time and cost',1],['Offers realistic options/trade-offs',1],['Involves client in prioritising',1],['Documents or confirms the agreement',1]]}},
          { id:'s4a-t2-7', title:'Quality assurance of software engineering solutions',
            syllabus:'investigate how solutions are quality assured: defining criteria on which quality will be judged; ensuring requirements are met using a continual checking process; addressing compliance and legislative requirements',
            intuition:'<p>Quality means the product meets measurable criteria, and you keep checking throughout the project rather than only at the end. Legal requirements, like privacy laws, are also criteria the software must satisfy.</p>',
            visual:{init:function(root){ qaVis(root); }},
            formula:'<div class="eq"><span class="e"><span class="v1">criteria</span> → <span class="v2">test each requirement</span> → <span class="v3">pass/fail</span> → <span class="v4">fix &amp; re-test</span> → <span class="v5">compliance evidence</span></span></div><ul class="vars"><li><b class="v1">criteria</b> measurable (time, accuracy, accessibility level)</li><li><b class="v5">compliance</b> e.g. Privacy Act, accessibility (WCAG), copyright and licensing</li></ul>',
            trap:'<b>Trap:</b> quality assurance is the continual <i>process</i> across the life cycle, not just a final test. Criteria must be measurable and every requirement should trace to a test.',
            check:{q:'A developer says "we test the app once at the end". <b>Explain</b> why a continual checking process is better for quality assurance and give one compliance requirement that must be checked. (4 marks)',marks:4,
              steps:['Continual checking (reviews, unit tests, demos) finds defects early when they are cheaper to fix.','Each requirement is checked against its measurable criterion throughout, so the product does not drift from client needs.','Compliance example: personal data must be collected and stored in line with privacy legislation (consent, secure storage, deletion on request).','Evidence of checks is documented to prove compliance.'],
              criteria:[['Identifies early defect detection / lower cost',1],['Links continual checking to meeting requirements',1],['Identifies a relevant legislative/compliance requirement',1],['Explains how it is checked or evidenced',1]]}},
          { id:'s4a-t2-8', title:'Modelling tools',
            syllabus:'demonstrate the use of modelling tools',
            intuition:'<p>Models are pictures of a system before it exists. Each tool answers a different question: where does data flow, what is the logic, how is the program split up, what will the user see?</p>',
            visual:{init:function(root){ modelVis(root); }},
            formula:'<table class="crit"><tr><th>Tool</th><th>Shows</th></tr><tr><td><b class="v1">Data flow diagram</b></td><td>data moving between entities, processes, stores</td></tr><tr><td><b class="v2">Flowchart / pseudocode</b></td><td>order of steps and decisions</td></tr><tr><td><b class="v3">Structure chart</b></td><td>module hierarchy (top-down)</td></tr><tr><td><b class="v4">Storyboard / wireframe</b></td><td>screens and navigation</td></tr></table>',
            trap:'<b>Trap:</b> a data flow diagram shows <i>data</i>, not sequence or decisions; a flowchart shows <i>logic</i>, not data stores. Pick the model that fits the question asked.',
            check:{q:'A developer must show the client how screens connect, and show the team how data moves between a customer, an order process and a database. <b>Identify</b> a suitable modelling tool for each purpose and justify each choice. (4 marks)',marks:4,
              steps:['Screens and navigation: a <b>storyboard</b> (or wireframe), because it shows what the user sees on each screen and how they move between them.','Data movement: a <b>data flow diagram</b>, because it shows external entities (customer), processes (order), data stores (database) and the data flowing between them.'],
              criteria:[['Storyboard/wireframe identified',1],['Justification for screen flow',1],['Data flow diagram identified',1],['Justification for data movement',1]]}},
          { id:'s4a-t2-9', title:'Back-end engineering',
            syllabus:'explain the contribution of back-end engineering to the success and ease of software development: technology used; error handling; interfacing with front end; security engineering',
            intuition:'<p>The back end is the engine room: it receives requests from the front end, checks and processes them, talks to the database and sends a response. Good back-end design makes the front end simpler and the whole system safer.</p>',
            visual:{init:function(root){ backendVis(root); }},
            formula:'<pre class="code"># parameterised query (security) + error handling\ntry:\n    <span class="v1">validate</span>(name)                      # 400 if bad\n    row = db.execute(<span class="v2">"SELECT * FROM users WHERE name = ?"</span>, (name,))\n    return jsonify(row), <span class="v3">200</span>\nexcept DatabaseError:\n    return jsonify(error="try later"), <span class="v4">503</span>   # no stack trace</pre>',
            trap:'<b>Trap:</b> separate the four contributions: <i>technology</i> choice, <i>error handling</i>, <i>interface</i> to the front end (API), and <i>security</i>. Always tie each to "success" or "ease of development".',
            check:{q:'<b>Explain</b> how the back end of an online shop contributes to the success of the software. Refer to error handling and security engineering. (5 marks)',marks:5,
              steps:['The back end processes orders, stores data and provides an API so the front end only needs to display results, making development easier and parallel.','Error handling: try/catch, input validation and meaningful status codes (e.g. 400, 503) stop crashes and give users safe messages while logging faults for developers.','Security engineering: parameterised queries, hashing passwords and authenticating requests prevent attacks such as SQL injection, protecting customer data and trust.','Together these make the system reliable and trusted, which contributes to success.'],
              criteria:[['Describes back-end role (processing, data, API)',1],['Explains error handling with an example',2],['Explains security engineering with an example',2]]}}
        ]}
    ]
  });
})();
;
(function(){
  var NS = 'http://www.w3.org/2000/svg';
  function T(g,x,y,s,col,size,anchor,w){ return HSC.H.svgEl(g,'text',{x:x,y:y,fill:col||HSC.H.colors.fg2,'font-size':size||12,'text-anchor':anchor||'start','font-weight':w||400},s); }
  function R(g,x,y,w,h,fill,stroke,rx,sw){ return HSC.H.svgEl(g,'rect',{x:x,y:y,width:Math.max(0,w),height:h,rx:rx==null?5:rx,fill:fill||'#18202e',stroke:stroke||HSC.H.colors.line2,'stroke-width':sw||1.3}); }
  function L(g,x1,y1,x2,y2,col,w,dash){ return HSC.H.svgEl(g,'line',{x1:x1,y1:y1,x2:x2,y2:y2,stroke:col||HSC.H.colors.line2,'stroke-width':w||1.4,'stroke-dasharray':dash||null}); }
  function C(g,x,y,r,fill,stroke,sw){ return HSC.H.svgEl(g,'circle',{cx:x,cy:y,r:r,fill:fill||'#18202e',stroke:stroke||HSC.H.colors.line2,'stroke-width':sw||1.6}); }
  function pre(s){ return '<pre class="code">'+s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;')+'</pre>'; }

  function fibCalls(n){ var c=0; (function f(k){ c++; if(k>1){ f(k-1); f(k-2);} })(n); return c; }
  function fibMemoCalls(n){ var c=0, m={}; (function f(k){ c++; if(k<=1) return k; if(m[k]!=null) return m[k]; return m[k]=f(k-1)+f(k-2); })(n); return c; }

  HSC.registerModule({
    subject:'software', id:'s4', title:'Software engineering project', order:4, part:2,
    topics:[
    /* ===================== PRODUCING AND IMPLEMENTING ===================== */
    { id:'s4b-t1', title:'Producing and implementing',
      iq:'Producing and implementing: how do you turn a design into a working, documented, managed solution?',
      points:[
      { id:'s4b-t1-1', title:'Design, construct and implement using a development approach',
        syllabus:'design, construct and implement a solution to a software problem using appropriate development approach(es) (e.g. waterfall, agile, prototyping, RAD, end-user development)',
        intuition:'<p>The development approach decides <i>when</i> you learn things. Waterfall plans everything up front, so a late change means reworking all the finished stages. Agile builds in short sprints, so a change only disturbs the current sprint.</p>',
        visual:{ init:function(root,H){
          var s=H.svg(root,720,260), g=H.svgEl(s,'g'), c=H.controls(root), ro=H.readout(root);
          var sl=H.slider(c,{label:'<span class="v1">Change request arrives in week</span>',min:1,max:11,step:1,value:6,color:H.colors.c1,onInput:draw});
          var tg=H.toggle(c,{label:'Approach shown',options:[{value:'both',label:'Both'},{value:'w',label:'Waterfall'},{value:'a',label:'Agile'}],value:'both',onChange:draw});
          function draw(){ H.clear(g); var w=sl.value, x0=90, ww=600, wk=ww/12, X=function(k){return x0+k*wk;};
            for(var k=0;k<=12;k++){ L(g,X(k),30,X(k),235,H.colors.grid,1); if(k<12) T(g,X(k)+wk/2,24,'W'+(k+1),H.colors.muted,10,'middle'); }
            var ph=[['Req',0,2],['Design',2,4],['Build',4,8],['Test',8,10],['Deploy',10,12]], cols=[H.colors.c3,H.colors.c1,H.colors.c2,H.colors.c4,H.colors.c5];
            var show=tg.value;
            if(show!=='a'){ T(g,10,80,'Waterfall',H.colors.fg,12,'start',700); ph.forEach(function(p,i){ R(g,X(p[1])+1,62,(p[2]-p[1])*wk-2,30,cols[i],'none',4).setAttribute('opacity',0.75); T(g,X(p[1])+(p[2]-p[1])*wk/2,81,p[0],'#0f141d',11,'middle',700); }); }
            if(show!=='w'){ T(g,10,175,'Agile',H.colors.fg,12,'start',700); for(var i=0;i<6;i++){ R(g,X(i*2)+1,158,2*wk-2,34,'#18202e',H.colors.c3,4); T(g,X(i*2)+wk,174,'Sprint '+(i+1),H.colors.c3,11,'middle',700); T(g,X(i*2)+wk,187,'plan·build·test',H.colors.muted,9,'middle'); } }
            L(g,X(w),34,X(w),232,H.colors.bad,2.2,'5 4'); T(g,X(w)+4,246,'change request',H.colors.bad,11,'start',700);
            var wf=0.5*w, ag=1; // rework weeks
            if(show!=='a') R(g,x0,100,wf*wk,10,H.colors.bad,'none',2);
            if(show!=='w') R(g,X(w-(w%2===1?1:0)),198,Math.min(2,12-w)*wk>0?wk:wk,10,H.colors.good,'none',2);
            ro.innerHTML='Rework (illustrative model): waterfall = <b class="v2">0.5 × '+w+' = '+H.fmt(wf)+' weeks</b> (everything built so far is touched) &nbsp;|&nbsp; agile = <b class="v3">≈ 1 week</b> (only the current sprint backlog is re-planned).'; }
          draw(); }},
        formula:'<div class="eq"><span class="e">rework <span class="v2">(waterfall)</span> grows with <span class="v1">elapsed work</span>; rework <span class="v3">(agile)</span> ≈ one sprint</span></div><table class="tbl"><tr><th>Approach</th><th>Best when</th></tr><tr><td><b class="v2">Waterfall</b></td><td>Fixed, well-understood requirements; strict sign-off</td></tr><tr><td><b class="v3">Agile</b></td><td>Changing requirements; client available for feedback</td></tr><tr><td><b class="v1">Prototype / RAD</b></td><td>UI unclear; fast demonstrable models needed</td></tr></table>',
        trap:'<b>Trap:</b> do not just describe the approach (a definition) — the marks are for <i>justifying</i> it against the scenario: team size, changing requirements, client access and risk.',
        check:{ q:'A two-student team is building a booking app for a local sports club. The club committee is unsure what it wants and will review the app every fortnight. <b>Justify</b> an appropriate development approach for this project. (4 marks)', marks:4,
          steps:['Identify an approach: <b>Agile</b> (iterative sprints, possibly with prototyping).','Link to context 1: requirements are uncertain, so short sprints let the team adapt each cycle instead of locking in a full specification.','Link to context 2: fortnightly committee reviews match a two-week sprint, giving a feedback loop after each increment.','Link to context 3: a very small team suits lightweight Agile practices (shared backlog, brief stand-ups) and avoids the heavy documentation and sign-off of waterfall.'],
          criteria:[['Identifies a suitable approach (e.g. Agile)',1],['Justification linked to uncertain requirements',1],['Justification linked to fortnightly client review / sprint length',1],['Justification linked to small team size or contrasts with waterfall',1]] } },

      { id:'s4b-t1-2', title:'Present a solution using presentation software',
        syllabus:'present a software engineering solution using presentation software',
        intuition:'<p>A good presentation tells a short story: problem, design, demo, evaluation. Time is your budget — if you cram in too many slides or words per slide, the audience stops listening.</p>',
        visual:{ init:function(root,H){
          var s=H.svg(root,720,230), g=H.svgEl(s,'g'), c=H.controls(root), ro=H.readout(root);
          var secs=[['Problem',1],['Design',2],['Demo',4],['Evaluation',2],['Next steps',1]], cols=[H.colors.c1,H.colors.c2,H.colors.c3,H.colors.c4,H.colors.c5];
          var sl=H.slider(c,{label:'<span class="v1">Slides</span>',min:4,max:30,step:1,value:12,color:H.colors.c1,onInput:draw});
          var wd=H.slider(c,{label:'<span class="v2">Words per slide</span>',min:10,max:150,step:5,value:40,color:H.colors.c2,onInput:draw});
          var dm=H.slider(c,{label:'<span class="v3">Live demo (min)</span>',min:1,max:8,step:1,value:4,color:H.colors.c3,onInput:draw});
          function draw(){ H.clear(g); secs[2][1]=dm.value; var tot=0; secs.forEach(function(x){tot+=x[1];}); var x=40, W=640, budget=10;
            T(g,40,28,'10-minute slot',H.colors.fg,13,'start',700);
            secs.forEach(function(sc,i){ var w=sc[1]/budget*W; R(g,x,44,w-2,40,cols[i],'none',4).setAttribute('opacity',0.8); T(g,x+w/2-1,68,sc[0]+' '+sc[1]+'m',tot>budget&&i===2?'#fff':'#0f141d',11,'middle',700); x+=w; });
            if(tot>budget){ R(g,40+W,44,40,40,H.colors.bad,'none',4); T(g,40+W+20,68,'over',  '#fff',11,'middle',700); }
            var perSlide=tot*60/sl.value, words=sl.value*wd.value, wpm=words/(tot-dm.value+0.0001);
            T(g,40,120,'Slide strip',H.colors.fg,13,'start',700);
            for(var i=0;i<sl.value;i++){ var sw=Math.min(40,640/sl.value-3); R(g,40+i*(sw+3),132,sw,sw*0.6,'#18202e',wd.value>80?H.colors.bad:H.colors.c1,2); }
            T(g,40,200,'Words on screen per slide: '+wd.value+(wd.value>80?'  — wall of text':wd.value<=40?'  — easy to read':''),wd.value>80?H.colors.bad:H.colors.good,12,'start',600);
            ro.innerHTML='Total talk time <b class="v1">'+tot+' min</b> of '+budget+' &nbsp;|&nbsp; time per slide <b class="v1">'+H.fmt(perSlide,2)+' s</b> &nbsp;|&nbsp; total words <b class="v2">'+words+'</b> &nbsp;|&nbsp; '+(tot>budget?'<b style="color:#ff6b6b">over time</b>':perSlide<30?'<b style="color:#ffd166">too many slides</b>':'<b style="color:#6bd48f">paced well</b>'); }
          draw(); }},
        formula:'<div class="eq"><span class="e"><span class="v1">time per slide</span> = <span class="frac"><span>talk time (s)</span><span>number of slides</span></span></span></div><ul class="vars"><li><b class="v1">Rule of thumb</b> ≈ 1–2 min/slide; ≤ 40 words; one idea per slide</li><li><b class="v3">Include</b> a live demo or screenshots of the working solution, not just design diagrams</li></ul>',
        trap:'<b>Trap:</b> a presentation is evidence of the <i>solution</i>: showing requirements, design artefacts, working product, testing and evaluation. Slides that only decorate or read out code lose marks.',
        check:{ q:'A student must present their completed attendance-tracking app to the class in 8 minutes. <b>Outline</b> how presentation software should be used to present the solution effectively. (3 marks)', marks:3,
          steps:['Structure: slides follow problem → design (e.g. data flow diagram, UI mock-ups) → working demo/screenshots → testing and evaluation.','Pacing: about 8 slides (≈1 minute each) with at most 30–40 words and one idea per slide.','Media: use annotated screenshots, diagrams or an embedded demo of the real app rather than long blocks of text.'],
          criteria:[['Logical sequence covering problem, design, solution and evaluation',1],['Appropriate number/amount of content for time available',1],['Use of visuals/diagrams/demo that show the actual solution',1]] } },

      { id:'s4b-t1-3', title:'Develop, construct and document algorithms',
        syllabus:'develop, construct and document algorithms (pseudocode, flowcharts, structured comments, naming conventions, trace tables)',
        intuition:'<p>An algorithm is a precise, finite list of steps. Documenting it (pseudocode, comments, trace) lets someone else — or you next month — understand and verify it. Binary search halves the search space each pass.</p>',
        visual:{ init:function(root,H){
          var s=H.svg(root,720,250), g=H.svgEl(s,'g'), c=H.controls(root), ro=H.readout(root);
          var A=[3,8,12,17,21,25,30,34,39,44,48,53,59,64,70];
          var tg=H.toggle(c,{label:'<span>Target value</span>',options:A.map(function(v){return {value:v,label:String(v)};}).filter(function(o,i){return i%2===0;}),value:25,onChange:reset});
          var st; function reset(){ st={lo:0,hi:A.length-1,mid:null,found:-1,steps:0,done:false}; draw(); }
          H.button(c,'Step ▸',function(){ if(st.done) return; if(st.lo>st.hi){ st.done=true; draw(); return;} st.mid=Math.floor((st.lo+st.hi)/2); st.steps++; var t=tg.value; if(A[st.mid]===t){ st.found=st.mid; st.done=true; } else if(A[st.mid]<t){ st.lo=st.mid+1; } else { st.hi=st.mid-1; } draw(); });
          H.button(c,'Reset',reset);
          function draw(){ H.clear(g); var w=42, x0=(720-w*15)/2;
            A.forEach(function(v,i){ var act=i>=st.lo&&i<=st.hi, isM=i===st.mid; R(g,x0+i*w+2,60,w-4,44,isM?H.colors.c3:(act?'#18202e':'#0f141d'),act?H.colors.c1:H.colors.grid,5,isM?2:1.2); T(g,x0+i*w+w/2,88,v,isM?'#0f141d':(act?H.colors.fg:H.colors.muted),14,'middle',700); T(g,x0+i*w+w/2,120,i,H.colors.muted,10,'middle'); });
            if(st.lo<=st.hi||st.found>=0){ T(g,x0+st.lo*w+w/2,48,'lo',H.colors.c1,12,'middle',700); T(g,x0+st.hi*w+w/2,48,'hi',H.colors.c2,12,'middle',700); }
            if(st.mid!=null) T(g,x0+st.mid*w+w/2,142,'mid',H.colors.c3,12,'middle',700);
            T(g,x0,185,'Target = '+tg.value,H.colors.fg,13,'start',700);
            T(g,x0,205,st.found>=0?'FOUND at index '+st.found+' after '+st.steps+' comparison(s)':(st.done?'Not found':'Press Step to run one loop iteration'),st.found>=0?H.colors.good:H.colors.fg2,13,'start',600);
            ro.innerHTML='lo=<b class="v1">'+st.lo+'</b> hi=<b class="v2">'+st.hi+'</b> mid=<b class="v3">'+(st.mid==null?'–':st.mid)+'</b> | worst case for n=15: ⌈log₂(16)⌉ = 4 comparisons'; }
          reset(); }},
        formula:pre('// Binary search on a sorted list: returns index or -1\nFUNCTION binarySearch(list, target)\n    lo = 0\n    hi = LENGTH(list) - 1\n    WHILE lo <= hi\n        mid = (lo + hi) DIV 2\n        IF list[mid] = target THEN RETURN mid\n        ELSE IF list[mid] < target THEN lo = mid + 1\n        ELSE hi = mid - 1\n    ENDWHILE\n    RETURN -1')+'<ul class="vars"><li><b class="v1">lo</b> / <b class="v2">hi</b> bound the remaining search space; <b class="v3">mid</b> is the item compared</li><li>Documentation: purpose comment, meaningful names, trace table of lo / hi / mid</li></ul>',
        trap:'<b>Trap:</b> binary search only works on a <i>sorted</i> list. In a trace, record every variable change (lo, hi, mid) on each iteration — skipping rows loses the method marks.',
        check:{ q:'The sorted list is [3, 8, 12, 17, 21, 25, 30, 34, 39, 44, 48, 53, 59, 64, 70] (index 0–14). <b>Complete a trace table</b> for binarySearch(list, 25) and state the number of comparisons. (4 marks)', marks:4,
          steps:['Start: lo = 0, hi = 14.','Iteration 1: mid = (0+14) DIV 2 = 7; list[7] = 34 &gt; 25, so hi = 6.','Iteration 2: mid = (0+6) DIV 2 = 3; list[3] = 17 &lt; 25, so lo = 4.','Iteration 3: mid = (4+6) DIV 2 = 5; list[5] = 25 = target, return 5. Total: <b>3 comparisons</b>.'],
          criteria:[['Correct initial lo and hi',1],['Iteration 1 correct (mid = 7, hi = 6)',1],['Iteration 2 correct (mid = 3, lo = 4)',1],['Iteration 3 correct, returns index 5 and states 3 comparisons',1]] } },

      { id:'s4b-t1-4', title:'Allocate resources to support development',
        syllabus:'allocate resources (people, time, hardware, software, budget) to support the development of a software engineering solution',
        intuition:'<p>Resources are limited: people-hours, time, money, tools. Allocation is matching the work (task hours) to the capacity (people × hours per week × weeks). If demand beats capacity you must add people, cut scope, or extend time.</p>',
        visual:{ init:function(root,H){
          var s=H.svg(root,720,250), g=H.svgEl(s,'g'), c=H.controls(root), ro=H.readout(root);
          var tasks=[['Design',20],['Build',60],['Test',24],['Docs',16]], cols=[H.colors.c1,H.colors.c2,H.colors.c3,H.colors.c4];
          var n=H.slider(c,{label:'<span class="v1">Team members</span>',min:1,max:5,step:1,value:2,color:H.colors.c1,onInput:draw});
          var h=H.slider(c,{label:'<span class="v2">Hours / person / week</span>',min:2,max:20,step:1,value:8,color:H.colors.c2,onInput:draw});
          var wk=H.slider(c,{label:'<span class="v3">Weeks to deadline</span>',min:2,max:12,step:1,value:6,color:H.colors.c3,onInput:draw});
          function draw(){ H.clear(g); var dem=0; tasks.forEach(function(t){dem+=t[1];}); var cap=n.value*h.value*wk.value, sc=600/Math.max(dem,cap,1);
            T(g,40,32,'Demand (task hours)',H.colors.fg,12,'start',700); var x=40; tasks.forEach(function(t,i){ R(g,x,40,t[1]*sc-2,34,cols[i],'none',3).setAttribute('opacity',0.85); T(g,x+t[1]*sc/2,61,t[0]+' '+t[1],'#0f141d',11,'middle',700); x+=t[1]*sc; });
            T(g,40,112,'Capacity = people × hours × weeks',H.colors.fg,12,'start',700); R(g,40,120,cap*sc,34,cap>=dem?H.colors.good:H.colors.warn,'none',3).setAttribute('opacity',0.85); T(g,40+cap*sc/2,141,cap+' h','#0f141d',12,'middle',700);
            L(g,40+dem*sc,34,40+dem*sc,160,H.colors.fg,1.6,'4 4');
            for(var i=0;i<n.value;i++){ R(g,40+i*60,185,52,34,'#18202e',H.colors.c1,6); T(g,66+i*60,206,'Dev '+(i+1),H.colors.c1,11,'middle',700); }
            var need=dem/(n.value*h.value);
            ro.innerHTML='Demand <b>'+dem+' h</b> vs capacity <b class="v1">'+n.value+'</b>×<b class="v2">'+h.value+'</b>×<b class="v3">'+wk.value+'</b> = <b>'+cap+' h</b> → '+(cap>=dem?'<b style="color:#6bd48f">feasible, utilisation '+Math.round(dem/cap*100)+'%</b>':'<b style="color:#ff6b6b">shortfall of '+(dem-cap)+' h</b>')+' &nbsp;|&nbsp; weeks needed = '+H.fmt(need,3); }
          draw(); }},
        formula:'<div class="eq"><span class="e"><span class="v4">capacity</span> = <span class="v1">people</span> × <span class="v2">hours per week</span> × <span class="v3">weeks</span></span></div><div class="eq"><span class="e">utilisation = <span class="frac"><span>task hours</span><span>capacity</span></span> × 100%</span></div><ul class="vars"><li><b class="v4">Resources</b>: people, time, hardware, software licences, budget, learning time</li></ul>',
        trap:'<b>Trap:</b> resources are not only people. Name specific resources for the <i>scenario</i> (e.g. test devices, hosting, licences) and say how each is allocated to a task.',
        check:{ q:'Three students have 5 weeks to build a stock-tracking app. Each can give 8 hours per week. The task list is: design 20 h, build 80 h, test 30 h, documentation 20 h. <b>Calculate</b> whether the team has enough capacity and <b>propose</b> one way to respond. (4 marks)', marks:4,
          steps:['Capacity = 3 × 8 × 5 = <b>120 hours</b>.','Demand = 20 + 80 + 30 + 20 = <b>150 hours</b>.','Shortfall = 150 − 120 = <b>30 hours</b>, so the plan is not feasible as it stands.','Response: reduce scope (drop a low-priority feature in the build task), or extend the deadline by 30 ÷ 24 = 1.25 weeks, or add hours per person.'],
          criteria:[['Correct capacity (120 h)',1],['Correct demand (150 h)',1],['Identifies shortfall of 30 h',1],['Appropriate, justified response',1]] } },

      { id:'s4b-t1-5', title:'Programmed data backup',
        syllabus:'demonstrate the use of programmed data backup (scheduled/automated script; full, incremental; restore)',
        intuition:'<p>A backup is a second copy kept somewhere else, made by a script so it actually happens. A full backup copies everything; an incremental backup copies only what changed since last time, which is faster but needs the earlier copies to restore.</p>',
        visual:{ init:function(root,H){
          var s=H.svg(root,720,260), g=H.svgEl(s,'g'), c=H.controls(root), ro=H.readout(root);
          var files=['main.py','db.sqlite','ui.css','notes.md','tests.py','logo.png'].map(function(n){return {n:n,v:1,b:0,bad:false};}); var last='—', copied=0;
          var mode=H.toggle(c,{label:'Backup type',options:[{value:'full',label:'Full'},{value:'inc',label:'Incremental'}],value:'full',onChange:draw});
          H.button(c,'Edit 2 files',function(){ var k=0; files.forEach(function(f,i){ if(!f.bad&&(i===1||i===2)){ f.v++; k++; } }); last='edited'; draw(); });
          H.button(c,'Run backup script',function(){ copied=0; files.forEach(function(f){ if(f.bad) return; if(mode.value==='full'||f.v!==f.b){ f.b=f.v; copied++; } }); last='backup: '+copied+' file(s) copied ('+mode.value+')'; draw(); });
          H.button(c,'Corrupt a file',function(){ files[0].bad=true; last='main.py corrupted!'; draw(); });
          H.button(c,'Restore from backup',function(){ files.forEach(function(f){ if(f.bad){ f.v=f.b||1; f.bad=false; } }); last='restored corrupted file(s) from backup'; draw(); });
          function draw(){ H.clear(g); T(g,60,28,'Live folder',H.colors.c1,13,'start',700); T(g,430,28,'Backup drive (separate location)',H.colors.c3,13,'start',700);
            files.forEach(function(f,i){ var y=42+i*34; R(g,60,y,230,28,f.bad?'#3a1a1a':'#18202e',f.bad?H.colors.bad:H.colors.c1,4); T(g,72,y+19,f.n,f.bad?H.colors.bad:H.colors.fg,12,'start',600); T(g,278,y+19,f.bad?'corrupt':'v'+f.v,f.bad?H.colors.bad:H.colors.c1,12,'end',700);
              R(g,430,y,230,28,'#18202e',f.b===f.v?H.colors.good:H.colors.warn,4); T(g,442,y+19,f.n,H.colors.fg,12,'start',600); T(g,648,y+19,f.b?'v'+f.b:'none',f.b===f.v&&!f.bad?H.colors.good:H.colors.warn,12,'end',700);
              if(f.b!==f.v||f.bad) H.arrow(g,296,y+14,424,y+14,H.colors.muted,1.2,{dash:'3 3'}); });
            T(g,60,252,'Last action: '+last,H.colors.fg2,12,'start',600);
            var stale=files.filter(function(f){return f.b!==f.v;}).length; ro.innerHTML='Mode <b class="v1">'+(mode.value==='full'?'full (all files)':'incremental (changed only)')+'</b> &nbsp;|&nbsp; files not yet protected: <b class="v2">'+stale+'</b>'; }
          draw(); }},
        formula:pre('# backup.py - scheduled by cron / Task Scheduler (e.g. 02:00 daily)\nimport shutil, os, time\nSRC, DEST = "project/", "E:/backups/"\nstamp = time.strftime("%Y%m%d_%H%M")\nshutil.copytree(SRC, DEST + stamp)      # full backup\n# incremental: copy only if os.path.getmtime(f) > last_run')+'<ul class="vars"><li><b class="v1">Full</b>: slow, large, restore needs one set</li><li><b class="v2">Incremental</b>: fast, small, restore needs full + every increment</li><li>Rule 3-2-1: 3 copies, 2 media, 1 off-site</li></ul>',
        trap:'<b>Trap:</b> a backup stored on the same drive (or only synced to the same machine) is not protection against hardware failure, theft or ransomware. Say <i>where</i> it is stored and that restores were tested.',
        check:{ q:'A project folder contains 500 files of 4 MB each (2000 MB). Each night about 2% of the files change. <b>Compare</b> the data copied by a nightly full backup and an incremental backup, and <b>explain</b> why the backup should be programmed. (4 marks)', marks:4,
          steps:['Full backup copies all files: 500 × 4 MB = <b>2000 MB</b> every night.','Incremental copies 2% of 500 = 10 files: 10 × 4 MB = <b>40 MB</b> every night (50× less).','Programmed (scheduled script): runs automatically at a set time, so it does not rely on someone remembering; consistent and repeatable.','It can also log results and keep timestamped copies, allowing restore to an earlier version.'],
          criteria:[['Full backup size calculated (2000 MB)',1],['Incremental size calculated (40 MB)',1],['Explains automation removes human error / ensures regular backups',1],['Extra supporting point (timestamps, logging, off-site, restore)',1]] } },

      { id:'s4b-t1-6', title:'Implement version control',
        syllabus:'implement version control when developing a software engineering solution (repositories, commits, branches, merge, revert)',
        intuition:'<p>Version control records every change as a commit, forming a history you can return to. Branches let you try a feature without risking the working main line; merge brings it back; revert undoes a bad change safely.</p>',
        visual:{ init:function(root,H){
          var s=H.svg(root,720,230), g=H.svgEl(s,'g'), c=H.controls(root), ro=H.readout(root);
          var commits, head, tips, hasF;
          function reset(){ commits=[{id:1,p:[],lane:0,m:'init'}]; head='main'; tips={main:1,feature:null}; hasF=false; draw(); }
          function add(msg,par){ var id=commits.length+1; commits.push({id:id,p:par,lane:head==='main'?0:1,m:msg}); tips[head]=id; draw(); }
          H.button(c,'Commit',function(){ add('commit',[tips[head]]); });
          H.button(c,'Create branch "feature"',function(){ if(hasF) return; hasF=true; head='feature'; tips.feature=tips.main; draw(); });
          H.button(c,'Switch branch',function(){ if(!hasF) return; head=head==='main'?'feature':'main'; draw(); });
          H.button(c,'Merge feature → main',function(){ if(!hasF||head!=='main'||tips.feature===tips.main) return; add('merge',[tips.main,tips.feature]); tips.feature=tips.main; });
          H.button(c,'Revert last commit',function(){ if(commits.length<2) return; add('revert',[tips[head]]); });
          H.button(c,'Reset',reset);
          function draw(){ H.clear(g); var pos={}; commits.forEach(function(k,i){ pos[k.id]={x:50+i*58,y:k.lane===0?70:150}; });
            T(g,8,74,'main',H.colors.c1,11,'start',700); T(g,8,154,'feature',H.colors.c3,11,'start',700);
            commits.forEach(function(k){ k.p.forEach(function(pid){ var a=pos[pid],b=pos[k.id]; L(g,a.x,a.y,b.x,b.y,k.lane?H.colors.c3:H.colors.c1,2); }); });
            commits.forEach(function(k){ var p=pos[k.id]; C(g,p.x,p.y,13,k.m==='merge'?H.colors.c4:(k.m==='revert'?H.colors.bad:(k.lane?H.colors.c3:H.colors.c1)),'#0f141d',2); T(g,p.x,p.y+4,k.id,'#0f141d',11,'middle',700); T(g,p.x,p.y-20,k.m,H.colors.muted,9,'middle'); });
            var hp=pos[tips[head]]; T(g,hp.x,hp.y+34,'HEAD',H.colors.warn,11,'middle',700); ro.innerHTML='HEAD on branch <b class="v1">'+head+'</b> &nbsp;|&nbsp; commits: <b>'+commits.length+'</b> &nbsp;|&nbsp; '+(hasF?'feature branch exists':'no feature branch yet — create one to isolate work'); }
          reset(); }},
        formula:pre('git init                      # create repository\ngit add . && git commit -m "Add login form"\ngit branch feature && git switch feature\ngit switch main && git merge feature\ngit revert <commit>          # new commit that undoes it\ngit log --oneline            # history')+'<ul class="vars"><li><b class="v1">main</b> = stable line; <b class="v3">feature</b> = isolated work; <b class="v4">merge commit</b> has two parents</li></ul>',
        trap:'<b>Trap:</b> version control is not the same as a backup. It tracks <i>changes with messages</i> and supports branching/merging; use meaningful commit messages and say what each branch is for.',
        check:{ q:'A team of two is adding a payment feature to a working app. <b>Explain</b> how they would use version control to do this safely. (4 marks)', marks:4,
          steps:['Create a branch (e.g. <i>payment</i>) from main so unfinished code does not affect the working app.','Make small commits with descriptive messages so progress is recorded and changes can be traced.','If a change introduces a fault, revert that commit (or return to an earlier version) instead of manually undoing it.','When tested, merge the branch into main, resolving any merge conflicts; the history shows who changed what.'],
          criteria:[['Branch created to isolate the feature',1],['Regular commits with meaningful messages',1],['Revert/rollback to earlier version when faults arise',1],['Merge into main after testing, handling conflicts',1]] } },

      { id:'s4b-t1-7', title:'Strategies when difficulties arise',
        syllabus:'explore strategies to respond to difficulties when developing a solution, including looking for a solution online, collaboration with peers and outsourcing',
        intuition:'<p>Every project hits a wall: a cryptic error, an unfamiliar library, a feature beyond your skills. The three main responses trade off speed, cost, learning and risk, and the best choice depends on the problem.</p>',
        visual:{ init:function(root,H){
          var s=H.svg(root,720,260), g=H.svgEl(s,'g'), c=H.controls(root), ro=H.readout(root);
          var crit=['Speed','Low cost','Learning','Quality / licence safety'];
          var S={ online:{n:'Look online',col:H.colors.c1,r:[5,5,3,2]}, peers:{n:'Collaborate with peers',col:H.colors.c3,r:[3,5,5,4]}, out:{n:'Outsource',col:H.colors.c2,r:[4,1,1,3]} };
          var prob=H.toggle(c,{label:'Problem',options:[{value:'err',label:'Cryptic error message'},{value:'lib',label:'Unfamiliar library'},{value:'big',label:'Feature beyond team skills'}],value:'err',onChange:draw});
          var rec={err:'online',lib:'peers',big:'out'}; var on={online:true,peers:false,out:false};
          Object.keys(S).forEach(function(k){ H.toggle(c,{label:S[k].n,options:[{value:true,label:'On'},{value:false,label:'Off'}],value:on[k],onChange:function(v){ on[k]=v; draw(); }}); });
          function draw(){ H.clear(g); T(g,30,24,'Ratings 1–5 (higher is better)',H.colors.muted,11);
            crit.forEach(function(cn,i){ var y=48+i*50; T(g,30,y+4,cn,H.colors.fg2,12,'start',600); L(g,200,y,680,y,H.colors.grid,1);
              var j=0; Object.keys(S).forEach(function(k){ if(!on[k]) return; R(g,200,y-12+j*9-4,S[k].r[i]*96,8,S[k].col,'none',2).setAttribute('opacity',0.9); j++; }); });
            var k2=0; Object.keys(S).forEach(function(k){ C(g,40+k2*170,246,5,S[k].col,'none'); T(g,50+k2*170,250,S[k].n,on[k]?H.colors.fg:H.colors.muted,11); k2++; });
            var tot=0,cnt=0; Object.keys(S).forEach(function(k){ if(on[k]){ cnt++; S[k].r.forEach(function(v){tot+=v;}); } });
            ro.innerHTML='Best fit for this problem: <b class="v1">'+S[rec[prob.value]].n+'</b> &nbsp;|&nbsp; selected strategies: <b>'+cnt+'</b>, mean rating <b class="v2">'+(cnt?H.fmt(tot/(cnt*4),2):'–')+'</b>'; }
          draw(); }},
        formula:'<table class="tbl"><tr><th>Strategy</th><th>Good for</th><th>Risk</th></tr><tr><td><b class="v1">Online</b> (docs, Stack Overflow, tutorials)</td><td>Common errors, syntax, APIs</td><td>Outdated/insecure code; licence and attribution</td></tr><tr><td><b class="v3">Peers</b> (pair programming, code review)</td><td>Design choices, debugging, learning</td><td>Time of others; dependence</td></tr><tr><td><b class="v2">Outsource</b> (freelancer, library, service)</td><td>Specialist skills, tight deadline</td><td>Cost, quality control, IP/security</td></tr></table>',
        trap:'<b>Trap:</b> do not paste online code you do not understand. State how you <i>verify and attribute</i> it (testing, licence check, comments), and note outsourcing needs a clear specification and acceptance testing.',
        check:{ q:'A student cannot make their app send secure email notifications and the deadline is in one week. <b>Evaluate</b> outsourcing the feature compared with seeking help online. (5 marks)', marks:5,
          steps:['Outsourcing: a specialist can deliver quickly and securely, but it costs money, the student learns little, and the code must be specified and tested (acceptance testing).','Online: free and fast for a documented API or library, and the student learns, but quality and licensing vary and security guidance may be outdated.','Context: with one week left and a security-sensitive feature, a vetted library or tutorial (online) used with testing is likely most effective; outsource only if the problem remains.','Judgement: choose online first, with a fallback to peer review or outsourcing, and verify with security testing.'],
          criteria:[['Outlines benefits/limits of outsourcing (cost, speed, skills)',1],['Outlines benefits/limits of online help (cost, learning, quality/licence)',1],['Links comparison to scenario (one week, security-sensitive)',1],['Makes a justified judgement',2]] } },

      { id:'s4b-t1-8', title:'Propose an innovative solution: prototype and UI design',
        syllabus:'propose an additional innovative solution using a prototype and user interface (UI) design',
        intuition:'<p>A prototype is a cheap, quick model of a new idea that users can react to before any real coding. Good UI design makes the new idea usable: big enough targets, readable contrast, and few steps to finish the task.</p>',
        visual:{ init:function(root,H){
          var s=H.svg(root,720,310), g=H.svgEl(s,'g'), c=H.controls(root), ro=H.readout(root);
          var bs=H.slider(c,{label:'<span class="v1">Button height</span>',min:20,max:70,step:1,value:36,unit:'px',color:H.colors.c1,onInput:draw});
          var gr=H.slider(c,{label:'<span class="v2">Text grey level</span>',min:0,max:230,step:5,value:150,color:H.colors.c2,onInput:draw});
          var st=H.slider(c,{label:'<span class="v3">Steps to complete</span>',min:1,max:8,step:1,value:5,color:H.colors.c3,onInput:draw});
          function lum(v){ var x=v/255; return x<=0.03928?x/12.92:Math.pow((x+0.055)/1.055,2.4); }
          function draw(){ H.clear(g); var cr=1.05/(lum(gr.value)+0.05);
            R(g,40,14,200,285,'#e9eef7','#6b7b95',22,3); T(g,140,44,'Order coffee',  'rgb('+gr.value+','+gr.value+','+gr.value+')',16,'middle',700); T(g,140,68,'Choose size and pickup time','rgb('+gr.value+','+gr.value+','+gr.value+')',12,'middle');
            for(var i=0;i<3;i++){ R(g,60,86+i*30,160,22,'#d3dcec','#aab7cf',4); }
            R(g,60,200,160,bs.value,H.colors.c1,'none',8); T(g,140,200+bs.value/2+5,'Order now','#fff',14,'middle',700);
            T(g,280,40,'Prototype checks (WCAG / usability)',H.colors.fg,14,'start',700);
            var checks=[['Touch target ≥ 44 px',bs.value>=44,'v1','height '+bs.value+' px'],['Text contrast ≥ 4.5 : 1 (AA)',cr>=4.5,'v2','ratio '+H.fmt(cr,3)+' : 1'],['Task in ≤ 4 steps',st.value<=4,'v3',st.value+' steps']];
            checks.forEach(function(k,i){ var y=70+i*52; R(g,280,y,400,40,'#18202e',k[1]?H.colors.good:H.colors.bad,6); C(g,302,y+20,9,k[1]?H.colors.good:H.colors.bad,'none'); T(g,302,y+25,k[1]?'✓':'✕','#0f141d',12,'middle',700); T(g,322,y+17,k[0],H.colors.fg,13,'start',600); T(g,322,y+33,k[3],H.colors[k[2]==='v1'?'c1':k[2]==='v2'?'c2':'c3'],11); });
            var pass=checks.filter(function(k){return k[1];}).length; T(g,280,260,'Usability score: '+pass+' / 3',pass===3?H.colors.good:H.colors.warn,16,'start',700); T(g,280,282,'Test the prototype with real users, then iterate.',H.colors.muted,12);
            ro.innerHTML='Contrast ratio = 1.05 ÷ (<span class="v2">L</span> + 0.05) = <b class="v2">'+H.fmt(cr,3)+' : 1</b> (text on white); target height <b class="v1">'+bs.value+' px</b>'; }
          draw(); }},
        formula:'<div class="eq"><span class="e"><span class="v2">contrast</span> = <span class="frac"><span>L<sub>lighter</sub> + 0.05</span><span>L<sub>darker</sub> + 0.05</span></span></span></div><ul class="vars"><li><b class="v2">AA</b> text ≥ 4.5 : 1 (black on white = 21 : 1)</li><li><b class="v1">Fitts&apos;s law</b>: bigger, closer targets are faster to hit (≥ 44 px on touch)</li><li><b class="v3">Prototype</b> types: paper sketch → wireframe → clickable mock-up</li></ul>',
        trap:'<b>Trap:</b> an <i>innovative</i> proposal must be a genuinely new feature or approach, shown with a labelled prototype/UI mock-up and justified by user needs — not just a copy of the existing app with new colours.',
        check:{ q:'A student has built a school canteen ordering app. <b>Propose</b> one additional innovative feature and <b>describe</b> how a prototype and UI design would be used to develop it. (4 marks)', marks:4,
          steps:['Feature: an allergy-aware recommender that hides or flags meals containing a student&apos;s declared allergens.','Prototype: start with paper sketches/wireframes (or a clickable mock-up) of the allergen profile and filtered menu, with no back-end code.','UI design: large tappable filter toggles, high-contrast warning icons plus text (not colour alone), and a one-screen profile setup.','Test the prototype with a few students, collect feedback and refine the design before implementing it.'],
          criteria:[['Proposes a clear, innovative feature relevant to the app',1],['Describes use of a prototype/wireframe before coding',1],['UI design decisions linked to users (accessibility, layout, contrast, size)',1],['Testing the prototype with users and iterating',1]] } }
      ]},

    /* ===================== TESTING AND EVALUATING ===================== */
    { id:'s4b-t2', title:'Testing and evaluating',
      iq:'Testing and evaluating: how do you show that a solution works, is efficient and meets user needs?',
      points:[
      { id:'s4b-t2-1', title:'Methodologies to test and evaluate code',
        syllabus:'apply methodologies to test and evaluate code (unit, integration, system, acceptance; black-box and white-box; test vs debug)',
        intuition:'<p>Testing finds out <i>whether</i> the code is wrong; debugging finds out <i>where and why</i> and fixes it. Unit tests check one function, integration tests check modules working together, system tests the whole app, and acceptance tests ask the client.</p>',
        visual:{ init:function(root,H){
          var s=H.svg(root,720,250), g=H.svgEl(s,'g'), c=H.controls(root), ro=H.readout(root);
          var bug=H.toggle(c,{label:'Code under test',options:[{value:false,label:'Correct average()'},{value:true,label:'Buggy average()'}],value:true,onChange:draw});
          var tests=[[[2,4,6],4],[[10],10],[[1,2],1.5],[[],0]];
          function avg(l,b){ if(l.length===0) return 0; var sum=0; for(var i=b?1:0;i<l.length;i++) sum+=l[i]; return sum/l.length; }
          function draw(){ H.clear(g); var pass=0; T(g,24,24,'Unit tests for average(list)',H.colors.fg,13,'start',700);
            ['Input','Expected','Actual','Result'].forEach(function(h,i){ T(g,[30,220,340,460][i],50,h,H.colors.muted,11,'start',700); });
            tests.forEach(function(t,i){ var y=62+i*34, a=avg(t[0],bug.value), ok=Math.abs(a-t[1])<1e-9; if(ok) pass++; R(g,24,y,520,28,'#18202e',ok?H.colors.good:H.colors.bad,4);
              T(g,30,y+19,'['+t[0].join(', ')+']',H.colors.fg,12); T(g,220,y+19,H.fmt(t[1]),H.colors.c1,12,'start',700); T(g,340,y+19,H.fmt(a),H.colors.c2,12,'start',700); T(g,460,y+19,ok?'PASS':'FAIL',ok?H.colors.good:H.colors.bad,12,'start',700); });
            var lv=[['Acceptance',H.colors.c4],['System',H.colors.c3],['Integration',H.colors.c2],['Unit',H.colors.c1]]; lv.forEach(function(l,i){ var w=120+i*40; R(g,580,40+i*40,w>200?140:w,34,'#18202e',l[1],6); T(g,580+(w>200?140:w)/2,62+i*40,l[0],l[1],12,'middle',700); });
            T(g,580,222,'larger scope ↑',H.colors.muted,10);
            T(g,24,225,pass===4?'All tests pass — evidence code meets the spec.':'Failing tests show that a fault exists; debugging then locates and fixes it.',pass===4?H.colors.good:H.colors.bad,12,'start',600);
            ro.innerHTML='Passed <b class="v1">'+pass+' / 4</b> &nbsp;|&nbsp; pass rate <b class="v2">'+(pass/4*100)+'%</b>'+(bug.value?' &nbsp;|&nbsp; fault: loop starts at index <b>1</b> so the first item is skipped':''); }
          draw(); }},
        formula:pre('def test_average():\n    assert average([2, 4, 6]) == 4       # normal\n    assert average([10]) == 10           # single item\n    assert average([1, 2]) == 1.5        # decimal result\n    assert average([]) == 0              # empty list')+'<ul class="vars"><li><b class="v1">Black-box</b>: inputs/outputs only; <b class="v2">white-box</b>: tests designed from the code paths</li><li><b class="v3">Test</b> = detect failure; <b class="v4">debug</b> = locate and fix cause</li></ul>',
        trap:'<b>Trap:</b> testing is not debugging. Passing tests does not prove code is error-free, only that those cases pass; and name the <i>level</i> of test (unit, integration, system, acceptance) that fits the situation.',
        check:{ q:'Two modules, <i>login</i> and <i>profile</i>, each pass their own tests. After combining them the app crashes when a new user logs in. <b>Identify</b> the type of testing that should have been used and <b>explain</b> how debugging differs from testing. (3 marks)', marks:3,
          steps:['Integration testing: checks that separately tested modules work correctly together (data passed between login and profile).','Testing detects that a fault exists (the crash on first login) by comparing actual with expected results.','Debugging then finds the cause (e.g. profile expects a record that login never creates) and corrects it.'],
          criteria:[['Identifies integration testing',1],['Describes testing as detecting failures/faults',1],['Describes debugging as locating and fixing the cause',1]] } },

      { id:'s4b-t2-2', title:'Language-dependent code optimisation',
        syllabus:'use a language-dependent code optimisation technique (e.g. memoisation, efficient data structures/built-ins, loop optimisation)',
        intuition:'<p>Optimisation makes code faster or lighter without changing its result. Naive recursive Fibonacci recomputes the same values again and again; caching (memoisation, e.g. a dictionary in Python) remembers answers so each is computed once.</p>',
        visual:{ init:function(root,H){
          var cv=H.canvas(root,720,300), c=H.controls(root), ro=H.readout(root);
          var n=H.slider(c,{label:'<span class="v1">n in fib(n)</span>',min:2,max:25,step:1,value:10,color:H.colors.c1,onInput:draw});
          function draw(){ cv.clear(); var ctx=cv.ctx, ax=H.axes(cv,{x0:0,x1:25,y0:0,y1:6,xticks:5,yticks:6,xlabel:'n',ylabel:'function calls (log₁₀ scale)',yfmt:function(v){return '10'+H.sup(Math.round(v));}});
            function lg(v){ return Math.log10(Math.max(1,v)); }
            ctx.strokeStyle=H.colors.c2; ctx.lineWidth=2.5; ctx.beginPath(); for(var k=1;k<=25;k++){ var y=ax.Y(lg(fibCalls(k))); if(k===1) ctx.moveTo(ax.X(k),y); else ctx.lineTo(ax.X(k),y); } ctx.stroke();
            ctx.strokeStyle=H.colors.c3; ctx.beginPath(); for(var k2=1;k2<=25;k2++){ var y2=ax.Y(lg(fibMemoCalls(k2))); if(k2===1) ctx.moveTo(ax.X(k2),y2); else ctx.lineTo(ax.X(k2),y2); } ctx.stroke();
            var a=fibCalls(n.value), b=fibMemoCalls(n.value); ctx.fillStyle=H.colors.c2; ctx.beginPath(); ctx.arc(ax.X(n.value),ax.Y(lg(a)),5,0,7); ctx.fill(); ctx.fillStyle=H.colors.c3; ctx.beginPath(); ctx.arc(ax.X(n.value),ax.Y(lg(b)),5,0,7); ctx.fill();
            ctx.font='12px system-ui'; ctx.fillStyle=H.colors.c2; ctx.fillText('naive: exponential',ax.X(14),ax.Y(5.4)); ctx.fillStyle=H.colors.c3; ctx.fillText('memoised: linear',ax.X(14),ax.Y(2.2));
            ro.innerHTML='fib(<b class="v1">'+n.value+'</b>): naive <b class="v2">'+a.toLocaleString()+' calls</b> vs memoised <b class="v3">'+b+' calls</b> → '+H.fmt(a/b,3)+'× fewer'; }
          draw(); }},
        formula:pre('# naive: O(2^n)\ndef fib(n):\n    return n if n < 2 else fib(n-1) + fib(n-2)\n\n# memoised: O(n)  (Python)\nfrom functools import lru_cache\n@lru_cache(maxsize=None)\ndef fib(n):\n    return n if n < 2 else fib(n-1) + fib(n-2)')+'<ul class="vars"><li><b class="v2">naive calls</b> = 2·F(n+1) − 1; <b class="v3">memoised calls</b> = 2n − 1 (n ≥ 1)</li><li>Other: use <code>set</code>/dict for O(1) lookup, avoid work inside loops, use built-ins</li></ul>',
        trap:'<b>Trap:</b> name the technique <i>and its language feature</i> (e.g. Python dict / <code>lru_cache</code>), state the gain, and note the trade-off (extra memory). Optimising must not change the output — re-run tests.',
        check:{ q:'A recursive fib(6) makes 25 function calls. <b>Describe</b> a code optimisation technique for Python that reduces this, state how many calls the optimised version makes, and <b>state one trade-off</b>. (4 marks)', marks:4,
          steps:['Technique: memoisation using a dictionary or <code>@lru_cache</code> to store each computed fib(k) and reuse it.','Each value 0–6 is calculated once; calls = 2n − 1 = 2(6) − 1 = <b>11</b> (down from 25).','Trade-off: uses extra memory to store cached results (and recursion depth is unchanged).','Re-run the unit tests to confirm the optimised function still returns the same values.'],
          criteria:[['Identifies memoisation/caching and the Python feature',1],['Explains stored results are reused',1],['Correct optimised call count (11)',1],['States a valid trade-off or verification',1]] } },

      { id:'s4b-t2-3', title:'Analyse and respond to feedback',
        syllabus:'analyse and respond to feedback (user, peer, client; prioritise by impact and effort; implement and re-test)',
        intuition:'<p>Not all feedback is equal. Plot each request by how much it helps users (impact) and how hard it is to build (effort). High-impact, low-effort items go first; low-impact, high-effort ones are usually deferred.</p>',
        visual:{ init:function(root,H){
          var s=H.svg(root,720,330), g=H.svgEl(s,'g'), c=H.controls(root), ro=H.readout(root);
          var F=[['Login crashes on 2nd try',5,2],['Add dark mode',3,3],['Slow search',4,4],['Typos in menu',2,1],['Export to PDF',3,5],['Bigger buttons',4,1],['Social sharing',2,4],['Undo button',4,3]];
          var im=H.slider(c,{label:'<span class="v1">Min impact</span>',min:1,max:5,step:1,value:4,color:H.colors.c1,onInput:draw});
          var ef=H.slider(c,{label:'<span class="v2">Max effort</span>',min:1,max:5,step:1,value:3,color:H.colors.c2,onInput:draw});
          function draw(){ H.clear(g); var x0=70,y0=290,W=420,Hh=260,X=function(e){return x0+(e-0.5)/5*W;},Y=function(i){return y0-(i-0.5)/5*Hh;};
            R(g,x0,y0-Hh,W,Hh,'#121927',H.colors.grid,3,1); R(g,x0,Y(5.5)<y0-Hh?y0-Hh:Y(5.5),X(ef.value+0.5)-x0,Y(im.value-0.5)-(y0-Hh),'rgba(107,212,143,0.14)','none',0);
            for(var k=1;k<=5;k++){ T(g,X(k),y0+16,k,H.colors.muted,10,'middle'); T(g,x0-8,Y(k)+4,k,H.colors.muted,10,'end'); }
            T(g,x0+W/2,y0+34,'Effort to implement →',H.colors.c2,12,'middle',700); var t=T(g,18,y0-Hh/2,'Impact on users →',H.colors.c1,12,'middle',700); t.setAttribute('transform','rotate(-90 18 '+(y0-Hh/2)+')');
            var doNow=[]; F.forEach(function(f,i){ var yes=f[1]>=im.value&&f[2]<=ef.value; if(yes) doNow.push(f[0]); C(g,X(f[2])+(i%2?6:-6),Y(f[1])+(i%3-1)*4,11,yes?H.colors.good:'#18202e',yes?'none':H.colors.line2); T(g,X(f[2])+(i%2?6:-6),Y(f[1])+(i%3-1)*4+4,'F'+(i+1),yes?'#0f141d':H.colors.fg2,10,'middle',700); });
            F.forEach(function(f,i){ T(g,515,50+i*30,'F'+(i+1)+'  '+f[0],f[1]>=im.value&&f[2]<=ef.value?H.colors.good:H.colors.fg2,12,'start',600); T(g,515,63+i*30,'impact '+f[1]+' · effort '+f[2],H.colors.muted,10); });
            ro.innerHTML='Do now (impact ≥ <b class="v1">'+im.value+'</b>, effort ≤ <b class="v2">'+ef.value+'</b>): <b>'+(doNow.length?doNow.join('; '):'none')+'</b>'; }
          draw(); }},
        formula:'<div class="eq"><span class="e"><span class="v3">priority score</span> = <span class="frac"><span><span class="v1">impact</span></span><span><span class="v2">effort</span></span></span></span></div><table class="tbl"><tr><th>Feedback cycle</th></tr><tr><td>Collect → <b>categorise</b> → <b class="v3">prioritise</b> → implement → <b>re-test</b> → report back to users</td></tr></table>',
        trap:'<b>Trap:</b> &quot;respond to feedback&quot; means showing a change <i>and</i> re-testing it. Give a reason for each item you defer (low impact / high effort / out of scope) rather than ignoring it.',
        check:{ q:'Beta testers say: (A) the app crashes when the camera permission is denied (affects 40% of users, 2 h to fix); (B) add 3D animations (affects few users, 30 h). <b>Analyse</b> the feedback and <b>describe</b> how the developer should respond. (4 marks)', marks:4,
          steps:['A: high impact (reliability, many users) and low effort, so it is fixed first.','B: low impact and high effort, so it is deferred or declined and recorded for a later version.','Response: fix A, then re-run the relevant tests (e.g. permission-denied test case) to confirm the crash is gone.','Communicate back to testers what was changed and why B was not done.'],
          criteria:[['Prioritises A with justification (impact/effort)',1],['Defers/declines B with justification',1],['Implements and re-tests the change',1],['Communicates outcome to users/client',1]] } },

      { id:'s4b-t2-4', title:'Evaluate the effectiveness of a solution',
        syllabus:'evaluate the effectiveness of a software engineering solution against requirements and quality criteria',
        intuition:'<p>Evaluation judges how well the finished solution meets the original requirements and quality criteria (functionality, performance, usability, reliability, security). Weighting shows which criteria matter most for this client.</p>',
        visual:{ init:function(root,H){
          var s=H.svg(root,720,260), g=H.svgEl(s,'g'), c=H.controls(root), ro=H.readout(root);
          var crit=[['Functionality',30],['Performance',15],['Usability',25],['Reliability',20],['Security',10]], cols=[H.colors.c1,H.colors.c2,H.colors.c3,H.colors.c4,H.colors.c5], sl=[];
          crit.forEach(function(k,i){ sl.push(H.slider(c,{label:'<span class="v'+(i+1)+'">'+k[0]+' ('+k[1]+'%)</span>',min:0,max:10,step:1,value:[8,6,7,5,4][i],color:cols[i],onInput:draw})); });
          function draw(){ H.clear(g); var tot=0; T(g,30,24,'Score out of 10 (bar) and weight (right)',H.colors.muted,11);
            crit.forEach(function(k,i){ var y=40+i*38, v=sl[i].value; T(g,30,y+18,k[0],H.colors.fg2,12,'start',600); R(g,150,y,400,26,'#121927',H.colors.grid,4,1); R(g,150,y,v*40,26,cols[i],'none',4).setAttribute('opacity',0.85); T(g,150+v*40-6,y+18,v,'#0f141d',12,'end',700); T(g,570,y+18,'× '+k[1]+'%',H.colors.muted,12); tot+=v*k[1]/10; });
            R(g,30,236,640,12,'#121927',H.colors.grid,6,1); R(g,30,236,640*tot/100,12,tot>=70?H.colors.good:(tot>=50?H.colors.warn:H.colors.bad),'none',6);
            ro.innerHTML='Weighted effectiveness = Σ(score ÷ 10 × weight) = <b class="v1">'+H.fmt(tot,3)+'%</b> → '+(tot>=70?'<b style="color:#6bd48f">meets requirements</b>':tot>=50?'<b style="color:#ffd166">partly effective — fix weakest criteria</b>':'<b style="color:#ff6b6b">not effective</b>'); }
          draw(); }},
        formula:'<div class="eq"><span class="e"><span class="v1">effectiveness</span> = Σ ( <span class="frac"><span><span class="v2">score</span></span><span>10</span></span> × <span class="v3">weight</span> )</span></div><ul class="vars"><li><b class="v2">score</b> from tests, user surveys, performance measurements</li><li><b class="v3">weight</b> reflects client priorities (sum = 100%)</li><li>Always compare back to the <b class="v4">original requirements</b></li></ul>',
        trap:'<b>Trap:</b> &quot;evaluate&quot; needs a <i>judgement with evidence</i>: cite test results and user feedback, state strengths and weaknesses, and recommend improvements. Description alone earns only part marks.',
        check:{ q:'A solution is scored out of 10 and weighted: functionality 8 (40%), usability 6 (30%), security 5 (30%). <b>Calculate</b> the weighted effectiveness and <b>evaluate</b> the result. (4 marks)', marks:4,
          steps:['Functionality: 8/10 × 40 = 32.0%.','Usability: 6/10 × 30 = 18.0%; security: 5/10 × 30 = 15.0%.','Total = 32 + 18 + 15 = <b>65%</b>.','Evaluation: functionally strong, but weak security (5/10) is a significant risk given its 30% weight; the solution is only partly effective until security is improved and re-tested.'],
          criteria:[['Correct weighted contributions (32, 18, 15)',1],['Correct total (65%)',1],['Identifies strengths and weaknesses using the data',1],['Reaches a justified judgement or recommendation',1]] } },

      { id:'s4b-t2-5', title:'Report that synthesises feedback',
        syllabus:'develop a report to synthesise feedback (collect, group into themes, quantify, recommend actions)',
        intuition:'<p>A feedback report turns many scattered comments into themes with counts. Grouping shows which problems are common, so recommendations are based on evidence, not on the loudest voice.</p>',
        visual:{ init:function(root,H){
          var s=H.svg(root,720,300), g=H.svgEl(s,'g'), c=H.controls(root), ro=H.readout(root);
          var themes=['UI','Speed','Bugs','Features'], tcol=[H.colors.c1,H.colors.c2,H.colors.c4,H.colors.c3];
          var cm=[['Buttons are too small',0],['Loads slowly on school wifi',1],['Crashed when I saved',2],['Can I share my scores?',3],['Text hard to read',0],['Search takes ages',1],['Lost my data after crash',2],['Needs dark mode',3],['Menu is confusing',0],['Freezes on startup',2]];
          H.button(c,'Re-tag comment ▸',function(){ idx=(idx+1)%cm.length; draw(); }); var idx=0;
          H.button(c,'Cycle theme of selected',function(){ cm[idx][1]=(cm[idx][1]+1)%4; draw(); });
          function draw(){ H.clear(g); var cnt=[0,0,0,0]; cm.forEach(function(k){cnt[k[1]]++;});
            T(g,20,22,'Comments (selected one highlighted)',H.colors.muted,11);
            cm.forEach(function(k,i){ var y=32+i*26; R(g,20,y,330,22,i===idx?'#1d2a42':'#18202e',i===idx?H.colors.warn:H.colors.grid,4,i===idx?2:1); T(g,28,y+15,k[0],H.colors.fg,11.5); R(g,282,y+3,60,16,tcol[k[1]],'none',8); T(g,312,y+15,themes[k[1]],'#0f141d',10,'middle',700); });
            T(g,400,22,'Theme frequency',H.colors.muted,11); themes.forEach(function(t,i){ var y=40+i*48; T(g,400,y+18,t,tcol[i],12,'start',700); R(g,470,y,cnt[i]*50,30,tcol[i],'none',4).setAttribute('opacity',0.85); T(g,478+cnt[i]*50,y+20,cnt[i]+' ('+Math.round(cnt[i]/cm.length*100)+'%)',H.colors.fg2,12); });
            var mx=cnt.indexOf(Math.max.apply(null,cnt)); T(g,400,250,'Recommendation: address "'+themes[mx]+'" first.',H.colors.good,13,'start',700); T(g,400,270,'(largest share of feedback; cite counts in report)',H.colors.muted,11);
            ro.innerHTML='Total comments <b>'+cm.length+'</b> &nbsp;|&nbsp; top theme <b class="v1">'+themes[mx]+'</b> = <b class="v2">'+Math.round(cnt[mx]/cm.length*100)+'%</b>'; }
          draw(); }},
        formula:'<div class="eq"><span class="e"><span class="v2">theme share</span> = <span class="frac"><span><span class="v1">comments in theme</span></span><span>total comments</span></span> × 100%</span></div><table class="tbl"><tr><th>Report section</th><th>Content</th></tr><tr><td>Method</td><td>Who gave feedback, how collected</td></tr><tr><td>Findings</td><td>Themes with counts / quotes</td></tr><tr><td>Recommendations</td><td>Prioritised actions with justification</td></tr></table>',
        trap:'<b>Trap:</b> synthesise means <i>combine into themes and conclusions</i>, not list every comment. Quantify (e.g. 3 of 10 reported crashes) and link each recommendation to evidence.',
        check:{ q:'Ten testers gave feedback: 4 reported crashes, 3 said the screens were hard to read, 2 requested new features and 1 praised the colours. <b>Describe</b> how a feedback report would synthesise this information. (3 marks)', marks:3,
          steps:['Group comments into themes: reliability/bugs (4/10 = 40%), readability/UI (3/10 = 30%), features (20%), positive (10%).','Present the counts or percentages (e.g. a bar chart/table) to show which issue is most common.','Recommend actions in priority order: fix the crashes first, then improve readability, with justification from the data.'],
          criteria:[['Groups comments into themes',1],['Quantifies the themes (counts or %)',1],['Makes evidence-based prioritised recommendations',1]] } },

      { id:'s4b-t2-6', title:'Develop a test plan',
        syllabus:'develop a test plan (test cases with ID, purpose, input, expected output, test type; coverage of valid, boundary and invalid data)',
        intuition:'<p>A test plan is a table written <i>before</i> running anything: what you test, with which input, and what you expect. Good plans cover normal, boundary and invalid cases so every rule in the specification is exercised.</p>',
        visual:{ init:function(root,H){
          var s=H.svg(root,720,300), g=H.svgEl(s,'g'), c=H.controls(root), ro=H.readout(root);
          var rows=[['T1','Age 3','3','$0','Normal',0],['T2','Age 4 (top of free)','4','$0','Boundary',0],['T3','Age 5 (first child)','5','$8','Boundary',0],['T4','Age 12','12','$8','Normal',0],['T5','Age 17','17','$8','Boundary',0],['T6','Age 18','18','$15','Boundary',0],['T7','Age 40','40','$15','Normal',0],['T8','Age 65','65','$10','Boundary',0],['T9','Age −1','−1','Error','Invalid',0]];
          var on={}; rows.forEach(function(r){ on[r[0]]=r[4]==='Normal'; });
          var parts=[['0–4',[0,4]],['5–17',[5,17]],['18–64',[18,64]],['65+',[65,200]],['invalid',[-1,-1]]];
          function age(r){ return r[2]==='−1'?-1:parseInt(r[2],10); }
          var cols=[H.colors.good,H.colors.c1,H.colors.bad];
          function draw(){ H.clear(g); T(g,20,20,'Ticket price plan: click a row to include/exclude it',H.colors.muted,11);
            ['ID','Test case','Input','Expected','Type'].forEach(function(h,i){ T(g,[28,70,230,300,390][i],42,h,H.colors.muted,11,'start',700); });
            rows.forEach(function(r,i){ var y=50+i*26; R(g,20,y,470,22,on[r[0]]?'#1d2a42':'#121927',on[r[0]]?H.colors.accent:H.colors.grid,4); var tc=r[4]==='Normal'?H.colors.c1:r[4]==='Boundary'?H.colors.c2:H.colors.bad;
              T(g,28,y+15,r[0],H.colors.fg,11.5,'start',700); T(g,70,y+15,r[1],on[r[0]]?H.colors.fg:H.colors.muted,11.5); T(g,230,y+15,r[2],H.colors.fg2,11.5); T(g,300,y+15,r[3],H.colors.fg2,11.5); T(g,390,y+15,r[4],tc,11.5,'start',700);
              var hit=H.el('rect',{},null); var rc=H.svgEl(g,'rect',{x:20,y:y,width:470,height:22,fill:'transparent',style:'cursor:pointer'}); rc.addEventListener('click',function(){ on[r[0]]=!on[r[0]]; draw(); }); });
            var covered=parts.map(function(p){ return rows.some(function(r){ var a=age(r); return on[r[0]]&&a>=p[1][0]&&a<=p[1][1]; }); });
            var bset={4:1,5:1,17:1,18:1,64:1,65:1}, bcount=0; [4,5,17,18,65].forEach(function(b){ if(rows.some(function(r){return on[r[0]]&&age(r)===b;})) bcount++; });
            T(g,520,42,'Partition coverage',H.colors.fg,12,'start',700); parts.forEach(function(p,i){ C(g,530,66+i*30,9,covered[i]?H.colors.good:'#18202e',covered[i]?'none':H.colors.line2); T(g,530,70+i*30,covered[i]?'✓':'',  '#0f141d',11,'middle',700); T(g,548,70+i*30,p[0],covered[i]?H.colors.fg:H.colors.muted,12); });
            var np=covered.filter(Boolean).length, n=rows.filter(function(r){return on[r[0]];}).length;
            T(g,520,240,'Boundaries tested: '+bcount+' / 5',bcount===5?H.colors.good:H.colors.warn,12,'start',700); T(g,520,262,'Tests selected: '+n,H.colors.fg2,12);
            ro.innerHTML='Partitions covered: <b class="v1">'+np+' / 5</b> &nbsp;|&nbsp; boundary values tested: <b class="v2">'+bcount+' / 5</b> &nbsp;|&nbsp; '+(np===5&&bcount===5?'<b style="color:#6bd48f">complete plan</b>':'<b style="color:#ffd166">gaps remain</b>'); }
          draw(); }},
        formula:'<table class="tbl"><tr><th>ID</th><th>Purpose</th><th>Input</th><th>Expected</th><th>Actual</th><th>Pass?</th></tr><tr><td>T5</td><td><span class="v2">Boundary</span>: oldest child</td><td>17</td><td>$8</td><td><i>filled in when run</i></td><td>✓ / ✗</td></tr></table><ul class="vars"><li><b class="v1">Normal</b> (typical valid), <b class="v2">boundary</b> (edges), <b class="v3">invalid</b> (should be rejected)</li><li>Expected results come from the <i>specification</i>, written before the test is run</li></ul>',
        trap:'<b>Trap:</b> a test plan lists <i>expected</i> output before testing. Plans with only typical values lose marks — include boundary and invalid data and give a purpose for each test.',
        check:{ q:'A function accepts a quiz score from 0 to 100 inclusive and returns &quot;Pass&quot; for 50 or more. <b>Develop</b> a test plan table with five test cases covering normal, boundary and invalid data. (4 marks)', marks:4,
          steps:['T1 normal: input 75, expected Pass.','T2 boundary: 49, expected Fail (just below pass mark); T3 boundary: 50, expected Pass (on the boundary).','T4 boundary: 0 (lowest valid) expected Fail, or 100 (highest valid) expected Pass.','T5 invalid: 101 (or −1), expected error/rejection message. Each row also shows a purpose and a blank Actual/Result column.'],
          criteria:[['Table includes ID, purpose, input, expected output',1],['At least one normal and one invalid test with correct expected result',1],['Boundary values on both sides of the pass mark (49, 50)',1],['Extra boundary at range limits (0 or 100) with correct expected result',1]] } },

      { id:'s4b-t2-7', title:'Path and boundary testing data',
        syllabus:'test data used/generated based on path and boundary testing',
        intuition:'<p>Bugs hide at the edges of decisions: &gt; vs ≥, 17 vs 18. Boundary testing picks values just below, on and just above each edge. Path testing makes sure every branch through the code runs at least once.</p>',
        visual:{ init:function(root,H){
          var s=H.svg(root,720,280), g=H.svgEl(s,'g'), c=H.controls(root), ro=H.readout(root);
          var bug=H.toggle(c,{label:'Code',options:[{value:false,label:'Correct: age ≤ 17'},{value:true,label:'Bug: age &lt; 17'}],value:true,onChange:draw});
          var a=H.slider(c,{label:'<span class="v1">Test age</span>',min:0,max:70,step:1,value:17,color:H.colors.c1,onInput:draw});
          var bset=[4,5,17,18,64,65];
          function price(x,b){ if(x<0) return 'Err'; if(x<=4) return 0; if(b?x<17:x<=17) return 8; if(x<=64) return 15; return 10; }
          function exp(x){ if(x<=4) return 0; if(x<=17) return 8; if(x<=64) return 15; return 10; }
          function draw(){ H.clear(g); var x0=40,W=640,X=function(v){return x0+v/70*W;};
            [[0,4,'$0',H.colors.c5],[5,17,'$8',H.colors.c3],[18,64,'$15',H.colors.c1],[65,70,'$10',H.colors.c4]].forEach(function(p){ R(g,X(p[0]),70,X(p[1]+1)-X(p[0])-1,36,p[3],'none',3).setAttribute('opacity',0.35); T(g,(X(p[0])+X(p[1]+1))/2,93,p[2],H.colors.fg,13,'middle',700); });
            for(var v=0;v<=70;v+=10){ L(g,X(v),110,X(v),118,H.colors.muted,1); T(g,X(v),132,v,H.colors.muted,10,'middle'); }
            var found=[]; bset.forEach(function(b){ var bad=price(b,bug.value)!==exp(b); C(g,X(b)+X(1)/2-x0/70*0,58,6,bad?H.colors.bad:H.colors.good,'none'); if(bad) found.push(b); T(g,X(b)+4,48,b,bad?H.colors.bad:H.colors.fg2,10,'middle',700); });
            var cx=X(a.value)+(X(1)-X(0))/2; L(g,cx,60,cx,115,H.colors.warn,2.5); T(g,cx,150,'test input '+a.value,H.colors.warn,12,'middle',700);
            var act=price(a.value,bug.value), ex=exp(a.value), ok=act===ex;
            R(g,40,170,640,86,'#18202e',ok?H.colors.good:H.colors.bad,8); T(g,56,196,'Input '+a.value+'   expected \x24'+ex+'   actual '+(act==='Err'?'Err':'\x24'+act),H.colors.fg,14,'start',700); T(g,56,222,ok?'PASS':'FAIL — fault at boundary 17 → 18 (&lt; instead of ≤)'.replace('&lt;','<'),ok?H.colors.good:H.colors.bad,13,'start',700);
            T(g,56,244,'Paths: 4 (one per price band). Boundary set {4,5,17,18,64,65} finds '+found.length+' fault(s).',H.colors.muted,12);
            ro.innerHTML='Boundary values <b class="v1">17</b> and <b class="v2">18</b> sit on either side of the child/adult edge; a test at 12 or 40 would <b>not</b> expose the bug: '+(bug.value?'only <b class="v1">age 17</b> fails.':'all tests pass.'); }
          draw(); }},
        formula:pre('FUNCTION ticketPrice(age)\n    IF age < 0 THEN RETURN "Error"          // path 1\n    ELSE IF age <= 4 THEN RETURN 0          // path 2\n    ELSE IF age <= 17 THEN RETURN 8         // path 3\n    ELSE IF age <= 64 THEN RETURN 15        // path 4\n    ELSE RETURN 10                          // path 5\n    ENDIF')+'<ul class="vars"><li><b class="v1">Boundary data</b> for edge <i>b</i>: b−1, b, b+1 (e.g. 16, 17, 18)</li><li><b class="v2">Path testing</b>: one test per branch → minimum tests = number of independent paths (here 5)</li></ul>',
        trap:'<b>Trap:</b> typical &quot;middle&quot; values (12, 40) rarely find off-by-one faults. Always test <i>on</i> the boundary and on each side, and state which path or boundary each value exercises.',
        check:{ q:'A function returns &quot;Adult&quot; if age ≥ 18, otherwise &quot;Minor&quot;; ages below 0 are invalid. <b>Generate</b> test data using boundary testing and state the paths covered. (4 marks)', marks:4,
          steps:['Boundary values at 18: <b>17</b> (Minor), <b>18</b> (Adult), <b>19</b> (Adult).','Boundary at the lower limit: <b>0</b> (Minor) and invalid <b>−1</b> (error).','Paths: invalid branch (−1), Minor branch (0 or 17), Adult branch (18 or 19), so three paths are covered.','Together these detect faults such as using &gt; instead of ≥ at 18.'],
          criteria:[['Test values on both sides of the 18 boundary (17, 18)',1],['Includes lower limit and invalid data (0, −1)',1],['Identifies the three paths',1],['Links data to a type of fault detected (e.g. &gt; vs ≥)',1]] } },

      { id:'s4b-t2-8', title:'Compare actual output with expected output',
        syllabus:'compare actual output with expected output (identify mismatches, find the cause, correct and re-test)',
        intuition:'<p>The core of testing: run each test, put the <i>actual</i> output next to the <i>expected</i> output from the plan, and mark any difference as a failure. Each mismatch is a clue to the fault — then fix it and run the whole table again.</p>',
        visual:{ init:function(root,H){
          var s=H.svg(root,720,260), g=H.svgEl(s,'g'), c=H.controls(root), ro=H.readout(root);
          var ver=H.toggle(c,{label:'Implementation',options:[{value:'ok',label:'Correct'},{value:'A',label:'Bug A (≥ 100)'},{value:'B',label:'Bug B (rounds to $)'}],value:'A',onChange:draw});
          var tests=[50,99.99,100,100.01,250];
          function expd(x){ return x>100?Math.round(x*90)/100:x; }
          function act(x,v){ if(v==='A') return x>=100?Math.round(x*90)/100:x; if(v==='B') return Math.round(x>100?x*0.9:x); return expd(x); }
          function money(v){ return '\x24'+v.toFixed(2); }
          function draw(){ H.clear(g); T(g,24,22,'Rule: 10% discount if subtotal is OVER $100',H.colors.fg,13,'start',700); ['Input','Expected','Actual','Result'].forEach(function(h,i){ T(g,[40,190,330,470][i],52,h,H.colors.muted,11,'start',700); }); var fails=[];
            tests.forEach(function(x,i){ var y=62+i*34, e=expd(x), a=act(x,ver.value), ok=Math.abs(e-a)<0.005; if(!ok) fails.push(x); R(g,24,y,520,28,ok?'#18202e':'#2a1a22',ok?H.colors.grid:H.colors.bad,4);
              T(g,40,y+19,money(x),H.colors.fg,12.5); T(g,190,y+19,money(e),H.colors.c1,12.5,'start',700); T(g,330,y+19,money(a),ok?H.colors.c2:H.colors.bad,12.5,'start',700); T(g,470,y+19,ok?'PASS':'FAIL',ok?H.colors.good:H.colors.bad,12.5,'start',700); });
            T(g,570,70,'Diagnosis',H.colors.fg,13,'start',700); var dx=ver.value==='A'?['Fails only at $100:','boundary uses ≥','instead of >']:ver.value==='B'?['Fails at $99.99 and $100.01:','cents lost by rounding','to whole dollars']:['No mismatches.','Re-run plan after','every fix (regression).']; dx.forEach(function(t,i){ T(g,570,92+i*20,t,i===0?(fails.length?H.colors.bad:H.colors.good):H.colors.fg2,12,'start',i===0?700:400); });
            T(g,24,250,'Failures: '+fails.length+' of '+tests.length,fails.length?H.colors.bad:H.colors.good,13,'start',700);
            ro.innerHTML='Failures <b class="v1">'+fails.length+'</b> / '+tests.length+' &nbsp;|&nbsp; the <b class="v1">pattern</b> of failing inputs points to the fault'; }
          draw(); }},
        formula:'<div class="eq"><span class="e"><span class="v3">result</span> = ( <span class="v2">actual</span> = <span class="v1">expected</span> ) ? PASS : FAIL</span></div><ul class="vars"><li><b class="v1">expected</b> from the specification / test plan (written first)</li><li><b class="v2">actual</b> from running the code (record exactly, with units)</li><li>After a fix: <b class="v3">regression test</b> — re-run all tests</li></ul>',
        trap:'<b>Trap:</b> do not &quot;adjust&quot; the expected value to match the program. If actual ≠ expected, either the code or the plan is wrong — check the specification, then fix and <i>re-test everything</i>.',
        check:{ q:'The discount rule is: subtotal over $100 receives 10% off. The plan expects $100.00 → $100.00 and $200.00 → $180.00. The program returns $90.00 for $100.00 and $180.00 for $200.00. <b>Compare</b> actual with expected output, <b>identify</b> the likely fault and <b>state</b> what should be done next. (4 marks)', marks:4,
          steps:['$200.00: actual $180.00 equals expected $180.00, so PASS.','$100.00: actual $90.00 does not equal expected $100.00, so FAIL.','Likely fault: boundary condition uses ≥ 100 instead of &gt; 100 ("over $100"), so the discount is applied at exactly $100.','Fix the condition, then re-run all tests (regression) to confirm $100.00 now returns $100.00 and others still pass.'],
          criteria:[['Correctly identifies the passing test',1],['Correctly identifies the failing test with values',1],['Diagnoses the boundary (≥ vs &gt;) fault',1],['Corrects and re-tests all cases',1]] } }
      ]}
    ]
  });
})();
