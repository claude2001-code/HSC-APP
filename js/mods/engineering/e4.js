(function(){
  var BG = '#0f141d';
  function T(g, x, y, s, col, size, anchor, weight){ return HSC.H.svgEl(g,'text',{x:x,y:y,fill:col||HSC.H.colors.fg,'font-size':size||12,'text-anchor':anchor||'start','font-weight':weight||400}, s); }
  function R(g, x, y, w, h, fill, stroke, rx, extra){ var a = {x:x,y:y,width:w,height:h,fill:fill||'none',stroke:stroke||'none',rx:rx||0,'stroke-width':1.4}; if (extra) for (var k in extra) a[k]=extra[k]; return HSC.H.svgEl(g,'rect',a); }
  function L(g, x1, y1, x2, y2, col, w, dash){ return HSC.H.svgEl(g,'line',{x1:x1,y1:y1,x2:x2,y2:y2,stroke:col,'stroke-width':w||1.5,'stroke-dasharray':dash||null}); }
  function C(g, cx, cy, r, fill, stroke, w){ return HSC.H.svgEl(g,'circle',{cx:cx,cy:cy,r:r,fill:fill||'none',stroke:stroke||'none','stroke-width':w||1.4}); }
  function P(g, d, stroke, w, fill, dash){ return HSC.H.svgEl(g,'path',{d:d,stroke:stroke||'none','stroke-width':w||1.5,fill:fill||'none','stroke-dasharray':dash||null}); }
  function bg(s, w, h){ R(s,0,0,w,h,BG,null,10); }
  function wrapText(g, x, y, text, maxChars, col, size, lh){ var words = text.split(' '), line = '', n = 0; words.forEach(function(w){ if ((line+' '+w).length > maxChars && line){ T(g,x,y+n*(lh||15),line,col,size); n++; line = w; } else line = line ? line+' '+w : w; }); if (line) T(g,x,y+n*(lh||15),line,col,size); return n+1; }
  var c0 = 3.00e8;
  if (!document.getElementById('e4a-style')){ var st=document.createElement('style'); st.id='e4a-style'; st.textContent='table.crit.tblx td:last-child,table.crit.tblx th:last-child{width:auto;text-align:left;font-family:inherit}'; document.head.appendChild(st); }
  function thr(fn){ var acc=0; return function(t,dt){ acc+=dt; if (acc<0.06) return; var d=acc; acc=0; fn(t,d); }; }

  HSC.registerModule({
    subject: 'engineering', id: 'e4', title: 'Telecommunications Engineering', order: 4, part: 1,
    topics: [
    /* ================= TOPIC 1: SCOPE ================= */
    { id: 'e4a-t1', title: 'Scope of the profession',
      iq: 'Focus: define the responsibilities, nature and range of work, projects/innovations, training and career prospects of telecommunications engineers.',
      points: [
      { id: 'e4a-t1-1', title: 'Nature, scope & responsibilities',
        syllabus: 'nature and scope of telecommunications engineering; technologies unique to the profession; define the responsibilities of the telecommunications engineer; describe the nature and range of the work of telecommunications engineers',
        intuition: '<p>Every telecom system is the same chain: a <b>source</b> is converted into a signal, a <b>transmitter</b> launches it into a <b>channel</b> (copper, fibre, radio, satellite), <b>noise</b> corrupts it, and a <b>receiver</b> recovers it for the destination. The telecom engineer designs, specifies, tests and maintains each link of that chain so the message arrives reliably, securely and economically.</p>',
        visual: { init: function(root, H){
          var W=720, Hh=330, s=H.svg(root,W,Hh); bg(s,W,Hh); var g=H.svgEl(s,'g');
          var ctl=H.controls(root);
          var SYS = {
            fixed: {n:'Fixed telephone (NBN)', b:['Voice / data','Modem / ONT','Copper pair or optical fibre','Exchange / modem','Handset / PC'], r:'Plan exchange & fibre routes, specify cable, test loop resistance & optical loss, maintain the access network.'},
            mobile:{n:'Mobile (4G/5G)', b:['Voice / video','Handset RF + baseband','Radio link to base station','Base station + core','Called user'], r:'Cell planning & coverage, spectrum use, antenna siting, RF exposure compliance, backhaul design.'},
            radio: {n:'Broadcast radio', b:['Studio audio','AM/FM/DAB+ transmitter','Free-space radio wave','Tuner / demodulator','Listener'], r:'Transmitter & mast design, licence conditions (ACMA), coverage prediction, interference control.'},
            tv:    {n:'Digital television', b:['Camera / studio','MPEG encoder + DVB-T','UHF/VHF broadcast','Set-top box / TV','Viewer display'], r:'Compression & modulation choice, transmitter networks, signal-strength surveys, display standards.'},
            sat:   {n:'Satellite link', b:['Ground data','Uplink earth station','Space segment (GEO/LEO)','Downlink dish + LNB','End user'], r:'Link budgets, orbit & frequency coordination, dish pointing, latency and rain-fade margins.'}
          };
          var sys='mobile';
          H.toggle(ctl,{label:'System',options:[{value:'fixed',label:'Fixed'},{value:'mobile',label:'Mobile'},{value:'radio',label:'Radio'},{value:'tv',label:'TV'},{value:'sat',label:'Satellite'}],value:sys,onChange:function(v){sys=v;draw();}});
          var sn=H.slider(ctl,{label:'Noise power <span class="v2">P<sub>n</sub></span>',min:1,max:100,step:1,value:20,unit:'μW',color:H.colors.c2,onInput:draw});
          var ro=H.readout(root);
          var cols=[H.colors.c1,H.colors.c1,H.colors.c3,H.colors.c6,H.colors.c6];
          function draw(){
            H.clear(g); var d=SYS[sys];
            T(g,W/2,28,d.n,H.colors.fg,16,'middle',700);
            var bw=122, gap=20, x0=18;
            for (var i=0;i<5;i++){
              var x=x0+i*(bw+gap);
              R(g,x,60,bw,70,'#151d2b',cols[i],8);
              T(g,x+bw/2,82,['Source','Transmitter','Channel','Receiver','Destination'][i],cols[i],12,'middle',700);
              var parts=d.b[i].split(' '), l1='', l2='';
              parts.forEach(function(p){ if ((l1+' '+p).length<18 && !l2) l1=l1?l1+' '+p:p; else l2=l2?l2+' '+p:p; });
              T(g,x+bw/2,102,l1,H.colors.fg2,11,'middle'); T(g,x+bw/2,117,l2,H.colors.fg2,11,'middle');
              if (i<4) H.arrow(g,x+bw+2,95,x+bw+gap-2,95,H.colors.fg2,1.8);
            }
            var cx=x0+2*(bw+gap)+bw/2;
            H.arrow(g,cx,180,cx,134,H.colors.c2,2.2,{label:'noise',dx:6,dy:30});
            // waveforms
            var Ps=2000, Pn=sn.value, A=40, An=A*Math.sqrt(Pn/Ps)*3.2;
            function wave(x,y,noisy,col){ var dd=''; for (var k=0;k<=120;k++){ var xx=x+k*2, yy=y-A*0.5*Math.sin(k/120*4*Math.PI)-(noisy?(Math.random()-0.5)*2*An:0); dd+=(k?'L':'M')+xx.toFixed(1)+','+yy.toFixed(1);} P(g,dd,col,1.8); }
            T(g,40,205,'Transmitted signal (P_s = 2.0 mW)',H.colors.c1,12); wave(40,250,false,H.colors.c1);
            T(g,420,205,'Received signal + noise',H.colors.c3,12); wave(420,250,true,H.colors.c3);
            var snr=10*Math.log10(Ps/Pn);
            T(g,W/2,312,'Engineer’s job here: '+d.r.slice(0,95)+(d.r.length>95?'…':''),H.colors.muted,11,'middle');
            ro.innerHTML='<b class="v1">P<sub>s</sub></b> = 2.0 mW, <b class="v2">P<sub>n</sub></b> = '+Pn+' μW → SNR = 10 log('+H.fmt(Ps/Pn)+') = <b class="v3">'+snr.toFixed(1)+' dB</b><br><b>Responsibilities ('+d.n+'):</b> '+d.r;
          }
          draw();
        } },
        formula: '<div class="eq"><span class="e"><span class="v1">Source</span> → <span class="v1">Transmitter</span> → <span class="v3">Channel</span> (+ <span class="v2">noise</span>) → <span class="v6">Receiver</span> → <span class="v6">Destination</span></span><span class="e">SNR<sub>dB</sub> = 10 log<sub>10</sub><span class="frac"><span class="v1">P<sub>s</sub></span><span class="v2">P<sub>n</sub></span></span></span></div><ul class="vars"><li><b>Design</b>: networks, links, antennas, spectrum plans</li><li><b>Specify & select</b>: cable, fibre, equipment, materials</li><li><b>Test & commission</b>: signal strength, loss, insulation</li><li><b>Manage</b>: projects, budgets, staff, safety, compliance</li><li><b>Unique technologies</b>: optical fibre, RF/microwave, satellites, digital switching, modulation & coding</li></ul>',
        trap: '<b>Trap:</b> “Define the responsibilities” wants what the engineer is <i>accountable for</i> (safe, reliable, compliant, economical service), not a list of devices. Always link a task to its purpose (e.g. “tests insulation resistance <i>to ensure safety and prevent signal leakage</i>”).',
        check: {
          q: 'A mobile base-station receiver measures a signal power of 4.0 mW and a noise power of 20 μW.<br>(a) Calculate the signal-to-noise ratio in decibels. (2 marks)<br>(b) Outline TWO responsibilities of the telecommunications engineer in maintaining this link. (2 marks)',
          marks: 4,
          steps: ['P<sub>s</sub>/P<sub>n</sub> = 4.0×10<sup>−3</sup> / 20×10<sup>−6</sup> = 200', 'SNR = 10 log<sub>10</sub>(200) = <b>23 dB</b> (23.0 dB)', '(b) e.g. Monitoring signal strength and interference and re-aligning/adjusting antennas or power so the SNR stays above the minimum for reliable data.', 'e.g. Ensuring RF exposure, tower-climbing and electrical safety compliance (ACMA/ARPANSA) while scheduling maintenance to minimise outages for the community.'],
          criteria: [['Correct power ratio with consistent units', 1], ['Correct SNR in dB with unit', 1], ['Outlines two relevant responsibilities linked to purpose (1 each)', 2]]
        }
      },
      { id: 'e4a-t1-2', title: 'Health & safety, legal & ethical issues',
        syllabus: 'health and safety issues; legal and ethical implications; relations with the community',
        intuition: '<p>Radio energy spreads out over a growing sphere, so its power density falls with the <b>square</b> of distance — that is why exclusion zones near antennas are only metres wide. Telecom engineers also manage tower climbing, live electrical work, laser light in fibres, and the legal/ethical side: licensed spectrum, privacy of communications and community concerns about towers.</p>',
        visual: { init: function(root, H){
          var W=720,Hh=320,s=H.svg(root,W,Hh); bg(s,W,Hh); var g=H.svgEl(s,'g'); var ctl=H.controls(root);
          var sp=H.slider(ctl,{label:'EIRP <span class="v1">P</span>',min:10,max:2000,step:10,value:600,unit:'W',color:H.colors.c1,onInput:draw});
          var sr=H.slider(ctl,{label:'Distance <span class="v2">r</span>',min:0.5,max:30,step:0.1,value:4,unit:'m',color:H.colors.c2,onInput:draw});
          var f='900'; H.toggle(ctl,{label:'Band',options:[{value:'900',label:'900 MHz'},{value:'3500',label:'3.5 GHz'}],value:f,onChange:function(v){f=v;draw();}});
          var ro=H.readout(root);
          function draw(){
            H.clear(g); var Pw=sp.value, r=sr.value, Sl = f==='900'?4.5:10, S=Pw/(4*Math.PI*r*r), rc=Math.sqrt(Pw/(4*Math.PI*Sl));
            var X=function(m){ return 90+m/30*590; };
            // tower
            P(g,'M80,260 L90,90 L100,260',H.colors.fg2,2); L(g,83,200,97,200,H.colors.fg2,1.5); L(g,85,150,95,150,H.colors.fg2,1.5);
            R(g,84,84,12,22,H.colors.c1,null,2);
            for (var k=1;k<=6;k++) P(g,'M'+(90+k*28)+','+(95-k*12)+' A'+(k*30)+','+(k*30)+' 0 0 1 '+(90+k*28)+','+(95+k*12),H.colors.c1,1.2,null,'3 3');
            // exclusion zone
            var xz=Math.min(X(rc),700); R(g,90,240,xz-90,20,'rgba(255,107,107,.25)',H.colors.bad,3);
            T(g,(90+xz)/2,254,'exclusion zone r < '+rc.toFixed(1)+' m',H.colors.bad,11,'middle');
            L(g,80,260,710,260,H.colors.line2,1.5);
            for (var m=0;m<=30;m+=5){ L(g,X(m),260,X(m),266,H.colors.muted,1); T(g,X(m),280,m+' m',H.colors.muted,10,'middle'); }
            // person
            var px=X(r), ok=S<=Sl, pc= ok?H.colors.good:H.colors.bad;
            C(g,px,186,8,null,pc,2); L(g,px,194,px,225,pc,2); L(g,px,225,px-9,258,pc,2); L(g,px,225,px+9,258,pc,2); L(g,px-12,205,px+12,205,pc,2);
            H.dimension(g,90,300,px,300,'r = '+r.toFixed(1)+' m',-8);
            // gauge
            var gx=470,gy=40; T(g,gx,gy,'Power density S vs general-public limit',H.colors.fg2,12);
            R(g,gx,gy+10,220,16,'#1a2233',H.colors.line2,4); var frac=Math.min(S/Sl/3,1);
            R(g,gx,gy+10,220*frac,16,ok?H.colors.c3:H.colors.bad,null,4); L(g,gx+220/3,gy+6,gx+220/3,gy+30,H.colors.c5,2); T(g,gx+220/3,gy+44,'limit',H.colors.c5,10,'middle');
            T(g,gx,gy+66,'S = '+H.fmt(S)+' W/m²  ('+Math.round(S/Sl*100)+'% of limit)',pc,13,'start',700);
            ro.innerHTML='<span class="v3">S</span> = <span class="v1">P</span> / (4π<span class="v2">r</span>²) = '+Pw+' / (4π × '+r.toFixed(1)+'²) = <b class="v3">'+H.fmt(S)+' W/m²</b>. Illustrative general-public limit ≈ '+Sl+' W/m² → '+(ok?'<b style="color:var(--good)">compliant</b>':'<b style="color:var(--bad)">inside exclusion zone</b>')+'. Compliance distance = '+rc.toFixed(2)+' m.';
          }
          draw();
          H.caption(root,'Other hazards: working at heights on towers, confined pits, live mains & lightning, invisible infrared laser light in fibres (never look into a fibre end), glass fibre shards. Legal/ethical: Telecommunications Act 1997, ACMA spectrum licences & cabling rules, privacy/interception laws, equitable access (universal service), consultation on tower siting.');
        } },
        formula: '<div class="eq"><span class="e"><span class="v3">S</span> = <span class="frac"><span class="v1">P</span><span>4π<span class="v2">r</span><sup>2</sup></span></span></span><span class="e">(inverse-square law)</span></div><ul class="vars"><li><b class="v1">P</b> effective radiated power (W)</li><li><b class="v2">r</b> distance from antenna (m)</li><li><b class="v3">S</b> power density (W m<sup>−2</sup>)</li></ul><table class="crit tblx"><tr><th>Issue</th><th>Example</th></tr><tr><td>Health & safety</td><td>RF exposure (ARPANSA), heights, electrical, laser, WHS Act</td></tr><tr><td>Legal</td><td>ACMA licensing, registered cablers, Telecommunications Act, privacy</td></tr><tr><td>Ethical</td><td>Data security, digital divide, honest risk communication</td></tr><tr><td>Community</td><td>Tower siting consultation, visual impact, outages in emergencies</td></tr></table>',
        trap: '<b>Trap:</b> Doubling the distance does not halve the exposure — it reduces it to <b>one quarter</b>. Also, RF from phone towers is <i>non-ionising</i>; don’t claim it “causes radiation damage like X-rays”.',
        check: {
          q: 'A rooftop 5G antenna has an effective radiated power of 1000 W. The general-public exposure limit at its frequency is 4.5 W m<sup>−2</sup>.<br>(a) Calculate the minimum distance a member of the public must remain from the antenna. (2 marks)<br>(b) Explain ONE legal or ethical responsibility of the engineer when installing this antenna near homes. (2 marks)',
          marks: 4,
          steps: ['S = P/(4πr²) ⇒ r = √(P/(4πS))', 'r = √(1000 / (4π × 4.5)) = √(17.7) = <b>4.2 m</b>', '(b) e.g. Ethical/legal duty to comply with ARPANSA exposure standards and ACMA rules, and to consult honestly with residents about tower siting, explaining exposure levels so the community can make informed decisions.'],
          criteria: [['Rearranges S = P/(4πr²) correctly', 1], ['Correct distance with unit', 1], ['Identifies a legal/ethical responsibility', 1], ['Explains why it matters (cause → effect on community)', 1]]
        }
      },
      { id: 'e4a-t1-3', title: 'Training, careers & engineers as managers',
        syllabus: 'training for the profession; career prospects; engineers as managers; analyse the training and career prospects within telecommunications engineering',
        intuition: '<p>Telecom work has two tiers: <b>technicians/cablers</b> (VET/TAFE, licensed to install and test) and <b>professional engineers</b> (4-year accredited degree, then chartered status). Careers grow from technical design toward management, where the engineer runs budgets, teams and projects while staying accountable for safety and standards.</p>',
        visual: { init: function(root, H){
          var W=720,Hh=320,s=H.svg(root,W,Hh); bg(s,W,Hh); var g=H.svgEl(s,'g'); var ctl=H.controls(root);
          var path='eng', sel=0;
          var DATA={
            eng:[['HSC (Maths Adv/Ext, Physics, Eng. Studies)','Year 12','ATAR entry to an Engineers Australia-accredited degree.'],['B.Eng (Hons) Electrical / Telecommunications','4 yrs','Signals, electromagnetics, networks; 12 weeks industry experience.'],['Graduate engineer','0–3 yrs','Network design under supervision at carriers (Telstra, Optus, NBN Co), defence, consultancies.'],['Chartered Professional Engineer (CPEng)','~5 yrs','Independent sign-off; ongoing CPD required; may register (NER).'],['Senior engineer / project manager','8+ yrs','Manages budgets, contractors, staff, risk and stakeholder/community relations.']],
            tech:[['HSC / Year 10 + apprenticeship','—','Entry via traineeship with a carrier or contractor.'],['Cert III / IV Telecommunications (TAFE)','1–2 yrs','Cabling, fibre splicing, testing, RF installation.'],['ACMA registered cabler','licence','Legal requirement to connect to the network.'],['Telecom technician / field supervisor','3+ yrs','Installs, tests and maintains equipment and networks.'],['Assoc. Degree / articulation to B.Eng','optional','Credit pathway into professional engineering.']]
          };
          H.toggle(ctl,{label:'Pathway',options:[{value:'eng',label:'Professional engineer'},{value:'tech',label:'Technician / cabler'}],value:path,onChange:function(v){path=v;draw();}});
          var ro=H.readout(root);
          function draw(){
            H.clear(g); var d=DATA[path];
            T(g,20,28,'Click a step on the career ladder',H.colors.muted,12);
            d.forEach(function(st,i){
              var x=30+i*130, y=260-i*48, on=i===sel;
              var r=R(g,x,y,150,40,on?'#1e2a3f':'#151d2b',on?H.colors.c5:[H.colors.c1,H.colors.c3,H.colors.c2,H.colors.c6,H.colors.c4][i],7); r.style.cursor='pointer';
              r.addEventListener('click',function(){ sel=i; draw(); });
              var tt=st[0].length>24?st[0].slice(0,23)+'…':st[0];
              var t1=T(g,x+8,y+17,tt,H.colors.fg,11,'start',600); t1.style.pointerEvents='none';
              var t2=T(g,x+8,y+32,st[1],H.colors.muted,10); t2.style.pointerEvents='none';
              if (i<4) H.arrow(g,x+150,y+20,x+150,y-6,H.colors.fg2,1.4);
            });
            ro.innerHTML='<b style="color:var(--c5)">'+d[sel][0]+'</b> ('+d[sel][1]+') — '+d[sel][2]+'<br><span style="color:var(--muted)">Prospects: strong demand from 5G roll-out, NBN upgrades, LEO satellite, data centres, IoT and defence; skills shortage in RF and optical engineering.</span>';
          }
          draw();
        } },
        formula: '<table class="crit tblx"><tr><th>Engineer as manager — functions</th><th>Telecom example</th></tr><tr><td><span class="v1">Planning</span></td><td>Network roll-out schedule (Gantt/critical path)</td></tr><tr><td><span class="v2">Organising & staffing</span></td><td>Contract cablers, technicians, surveyors</td></tr><tr><td><span class="v3">Budget & risk</span></td><td>Cost per premises, WHS risk registers</td></tr><tr><td><span class="v4">Communication</span></td><td>Community consultation, reports to regulator</td></tr><tr><td><span class="v5">Quality & ethics</span></td><td>Standards compliance, honest reporting</td></tr></table>',
        trap: '<b>Trap:</b> “Analyse” career prospects means giving <i>reasons</i> (e.g. 5G and fibre roll-outs <b>create</b> demand; automation <b>reduces</b> routine technician roles), not just listing job titles. Distinguish engineer (degree, design accountability) from technician (VET, installation/testing).',
        check: {
          q: 'Analyse the training requirements and career prospects for a person wishing to become a professional telecommunications engineer in Australia.',
          marks: 4,
          steps: ['Training: 4-year Engineers Australia-accredited B.Eng (Hons) in electrical/telecommunications engineering including industry experience; graduates progress to CPEng through supervised practice and continuing professional development.', 'Prospects: high demand driven by 5G/6G, NBN fibre upgrades, LEO satellite broadband, IoT and data centres → design, RF, optical and network-security roles.', 'Progression: technical specialist → project/engineering manager responsible for budgets, teams, safety and community consultation.', 'Analysis: rapid technological change means engineers must continually retrain (CPD), but this also creates new specialisations and global mobility.'],
          criteria: [['Correctly describes formal training/accreditation pathway', 1], ['Identifies current drivers of career demand', 1], ['Explains progression including management roles', 1], ['Shows relationships/implications (analysis, not a list)', 1]]
        }
      },
      { id: 'e4a-t1-4', title: 'Current applications & innovations (LEO vs GEO)',
        syllabus: 'current applications and innovations; examine projects and innovations in the telecommunications profession; relations with the community',
        intuition: '<p>Big current projects — 5G, NBN fibre, undersea cables, low-Earth-orbit (LEO) satellite constellations — all chase higher data rates and lower delay. Satellite delay is pure geometry: a signal at the speed of light still takes about a quarter-second to bounce off a geostationary satellite, but only milliseconds off a LEO satellite a few hundred kilometres up.</p>',
        visual: { init: function(root, H){
          var W=720,Hh=330,s=H.svg(root,W,Hh); bg(s,W,Hh); var g=H.svgEl(s,'g'); var ctl=H.controls(root);
          var sh=H.slider(ctl,{label:'Altitude <span class="v1">h</span>',min:300,max:36000,step:50,value:550,unit:'km',color:H.colors.c1,onInput:draw});
          H.toggle(ctl,{label:'Preset',options:[{value:550,label:'LEO 550 km'},{value:8000,label:'MEO 8000 km'},{value:35786,label:'GEO 35 786 km'}],value:550,onChange:function(v){ sh.value=v; draw(); }});
          var ro=H.readout(root); var ph=0;
          function draw(){
            H.clear(g); var h=sh.value;
            var y = 260 - Math.log(h/200)/Math.log(36000/200)*220;
            P(g,'M0,300 Q360,240 720,300 L720,330 L0,330 Z',null,0,'#173a5a');
            T(g,20,320,'Earth',H.colors.c1,12);
            var ax=200, bx=520, sy=y, sx=360;
            P(g,'M'+(ax-10)+',278 l10,-14 l10,14 z',H.colors.fg2,1.5); T(g,ax,298,'User',H.colors.fg2,11,'middle');
            P(g,'M'+(bx-10)+',278 l10,-14 l10,14 z',H.colors.fg2,1.5); T(g,bx,298,'Gateway',H.colors.fg2,11,'middle');
            R(g,sx-14,sy-7,28,14,H.colors.c5,null,2); L(g,sx-34,sy,sx+34,sy,H.colors.c5,3);
            L(g,ax,264,sx,sy+7,H.colors.c3,1.8,'6 4'); L(g,sx,sy+7,bx,264,H.colors.c3,1.8,'6 4');
            var fr=(ph%1); var px= fr<0.5? H.lerp(ax,sx,fr*2):H.lerp(sx,bx,(fr-0.5)*2), py= fr<0.5? H.lerp(264,sy+7,fr*2):H.lerp(sy+7,264,(fr-0.5)*2);
            C(g,px,py,5,H.colors.c2);
            [550,8000,35786].forEach(function(a){ var yy=260-Math.log(a/200)/Math.log(36000/200)*220; L(g,600,yy,712,yy,H.colors.line2,1,'2 3'); T(g,712,yy-4,a+' km',H.colors.muted,10,'end'); });
            T(g,sx+40,sy+4,'h = '+h+' km',H.colors.c1,12,'start',700);
            var t1=2*h*1000/c0, rt=2*t1;
            ro.innerHTML='One hop up + down: <span class="v2">t</span> = 2<span class="v1">h</span>/c = 2 × '+h+'×10³ / 3.00×10⁸ = <b class="v2">'+(t1*1000).toFixed(1)+' ms</b>; request + reply (round trip) ≈ <b>'+(rt*1000).toFixed(0)+' ms</b> (satellite directly overhead, minimum). '+(rt<0.05?'Good for video calls & gaming.':(rt>0.4?'Noticeable lag in conversation.':'Moderate delay.'));
          }
          H.loop(root,thr(function(t,dt){ ph+=dt*0.6; draw(); }));
          draw();
          H.caption(root,'Other innovations: 5G mmWave & massive MIMO, NBN FTTP upgrades, Southern Cross/Indigo submarine cables, IoT sensor networks, software-defined networking, direct-to-mobile satellite SMS.');
        } },
        formula: '<div class="eq"><span class="e"><span class="v2">t</span> = <span class="frac"><span>distance</span><span>c</span></span> = <span class="frac"><span>2<span class="v1">h</span></span><span>3.00×10<sup>8</sup></span></span></span><span class="e">(one hop, user → satellite → gateway)</span></div><ul class="vars"><li><b class="v1">h</b> satellite altitude (m)</li><li><b class="v2">t</b> propagation delay (s)</li><li>c = 3.00×10<sup>8</sup> m s<sup>−1</sup></li></ul>',
        trap: '<b>Trap:</b> A round trip (question + answer) is <b>two</b> hops, i.e. 4h/c — students often quote one hop and halve the real delay. And GEO is not “slow data”: bandwidth can be high; it is the <i>latency</i> that is large.',
        check: {
          q: 'A rural school can use either a geostationary satellite (altitude 35 786 km) or a LEO constellation (altitude 550 km).<br>(a) Calculate the minimum round-trip delay (request up/down and reply up/down) for each. (3 marks)<br>(b) Justify which service better suits video-conference lessons. (1 mark)',
          marks: 4,
          steps: ['Round trip = 4h/c (four legs of length h, satellite overhead).', 'GEO: 4 × 3.5786×10<sup>7</sup> / 3.00×10<sup>8</sup> = <b>0.477 s ≈ 480 ms</b>', 'LEO: 4 × 5.50×10<sup>5</sup> / 3.00×10<sup>8</sup> = <b>7.3×10<sup>−3</sup> s ≈ 7.3 ms</b>', '(b) LEO: delay is ~65× smaller so speech and video are not interrupted by awkward lag, enabling natural two-way interaction.'],
          criteria: [['Recognises round trip = four path lengths', 1], ['Correct GEO delay with unit', 1], ['Correct LEO delay with unit', 1], ['Justified choice linked to latency', 1]]
        }
      }
      ]
    },
    /* ================= TOPIC 2: HISTORY ================= */
    { id: 'e4a-t2', title: 'Historical and societal influences',
      iq: 'Focus: research the history of technological change in telecommunications; describe telecom systems and their importance to society; development of CRT television.',
      points: [
      { id: 'e4a-t2-1', title: 'History of telecommunications: telegraph → 5G',
        syllabus: 'historical development within the telecommunications industry; research the history of technological change in the field of telecommunications',
        intuition: '<p>Telecom history is a steady march to send <b>more information, further, faster and more cheaply</b>: from dots and dashes on iron wire, to analogue voice on copper, to radio, to digital bits on light. Each leap came from a new material or technique — gutta-percha insulation, the vacuum tube, the transistor, low-loss glass fibre, integrated circuits.</p>',
        visual: { init: function(root, H){
          var W=720,Hh=330,s=H.svg(root,W,Hh); bg(s,W,Hh); var g=H.svgEl(s,'g'); var ctl=H.controls(root);
          var EV=[[1844,'Electric telegraph','Morse sends first long-distance message. Iron/copper wire on poles, glass insulators, Morse code.',1],[1858,'Transatlantic cable','Copper core insulated with gutta-percha (natural latex). Overland Telegraph links Australia 1872.',1],[1876,'Telephone','Bell: analogue voice on copper pairs; carbon microphone; manual switchboards.',2],[1901,'Radio (wireless)','Marconi transatlantic signal; spark gaps then vacuum-tube amplifiers (1906 triode).',2],[1936,'Television','Electronic CRT TV broadcasts (BBC 1936); Australia’s TV starts 1956; colour 1975.',3],[1947,'Transistor','Germanium point-contact transistor → silicon ICs: small, reliable, low power.',3],[1962,'Communications satellite','Telstar relays live TV; GEO satellites (1965) enable global calls.',4],[1970,'Low-loss optical fibre','Corning silica fibre < 20 dB/km; today ≈ 0.2 dB/km at 1550 nm.',4],[1987,'1G mobile (AMPS)','Analogue FM cellular in Australia; heavy “brick” phones.',5],[1993,'2G GSM','Digital voice + SMS; SIM cards; encryption.',5],[2003,'3G','Mobile internet & video calls (WCDMA).',5],[2011,'4G LTE + NBN','All-IP mobile broadband; NBN fibre/HFC/fixed-wireless roll-out.',6],[2019,'5G','mmWave & massive MIMO, ms latency, IoT; LEO satellite broadband (2021+).',6]];
          var yr=1876; var sl=H.slider(ctl,{label:'Year',min:1840,max:2025,step:1,value:yr,fmt:function(v){return String(v);},color:H.colors.c5,onInput:draw});
          var ro=H.readout(root);
          var X=function(y){ return 30+(y-1840)/(2025-1840)*660; };
          var cols=['',H.colors.c2,H.colors.c1,H.colors.c6,H.colors.c3,H.colors.c4,H.colors.c5];
          function draw(){
            H.clear(g); var y=sl.value;
            L(g,30,150,690,150,H.colors.line2,3);
            for (var d=1850; d<=2020; d+=25){ L(g,X(d),145,X(d),155,H.colors.muted,1); T(g,X(d),172,String(d),H.colors.muted,10,'middle'); }
            var cur=null; EV.forEach(function(e){ if (e[0]<=y) cur=e; });
            EV.forEach(function(e,i){ var x=X(e[0]), past=e[0]<=y; C(g,x,150,e===cur?9:5,past?cols[e[3]]:'#1a2233',cols[e[3]],1.5); var up=i%2===0; L(g,x,up?140:160,x,up?110-(i%4)*6:190+(i%4)*6,past?cols[e[3]]:H.colors.line2,1); T(g,x,up?104-(i%4)*6:203+(i%4)*6,e[1].length>14?e[1].slice(0,13)+'…':e[1],past?H.colors.fg2:H.colors.muted,9.5,'middle'); });
            L(g,X(y),60,X(y),230,H.colors.c5,2,'4 3');
            R(g,30,236,660,84,'#151d2b',cur?cols[cur[3]]:H.colors.line2,8);
            if (cur){ T(g,44,258,cur[0]+' — '+cur[1],cols[cur[3]],14,'start',700); wrapText(g,44,280,cur[2],100,H.colors.fg2,12,16); }
            // data rate estimate
            var rate = y<1876?'~ 5 words/min per operator':(y<1947?'~ 3 kHz analogue voice channel':(y<1987?'64 kbit/s digital voice (PCM)':(y<2011?'up to Mbit/s':'Gbit/s (fibre & 5G)')));
            T(g,30,40,'Typical capacity of the era: '+rate,H.colors.c5,13,'start',600);
            ro.innerHTML='Slide through time. Each colour band is an era: <span class="v2">telegraph</span> → <span class="v1">telephone & radio</span> → <span class="v6">TV & transistor</span> → <span class="v3">satellite & fibre</span> → <span class="v4">mobile</span> → <span class="v5">broadband/5G</span>.';
          }
          draw();
        } },
        formula: '<table class="crit tblx"><tr><th>Era</th><th>Key materials / techniques</th></tr><tr><td><span class="v2">Telegraph (1840s)</span></td><td>Iron & copper wire, glass/ceramic insulators, gutta-percha cable</td></tr><tr><td><span class="v1">Telephone & radio (1876–1920s)</span></td><td>Hard-drawn copper pairs, carbon microphones, vacuum tubes</td></tr><tr><td><span class="v6">Electronics (1947+)</span></td><td>Ge then Si transistors, PVC/PE insulation, coaxial cable</td></tr><tr><td><span class="v3">Satellite & fibre (1960s–80s)</span></td><td>Silica fibre, GaAs lasers, solar cells, aluminium alloys</td></tr><tr><td><span class="v4">Mobile (1987+)</span></td><td>ICs, Li-ion batteries, digital modulation</td></tr><tr><td><span class="v5">Broadband / 5G</span></td><td>DWDM fibre, GaN RF amplifiers, phased-array antennas</td></tr></table>',
        trap: '<b>Trap:</b> History answers lose marks when they only list dates. Link each development to the <b>material/technique</b> that enabled it and its <b>effect</b> (e.g. low-loss silica fibre → huge bandwidth over long distances without repeaters).',
        check: {
          q: 'Trace the development of long-distance telecommunications from the electric telegraph to optical fibre, identifying the material advance that made each stage possible.',
          marks: 4,
          steps: ['Telegraph (1840s): iron then copper wire on glass/ceramic insulators; submarine cables needed gutta-percha insulation.', 'Telephone/radio: high-conductivity hard-drawn copper pairs and vacuum-tube amplifiers allowed analogue voice over long distances.', 'Transistor/coax era: semiconductors (Si) replaced valves; PE-insulated coaxial cable carried many multiplexed channels.', 'Optical fibre (1970+): ultra-pure low-loss silica glass with doped core and semiconductor lasers gave vastly greater bandwidth with fewer repeaters.'],
          criteria: [['Correct sequence of developments', 1], ['Identifies materials for early stages (wire, insulation)', 1], ['Identifies semiconductor/coax stage', 1], ['Links fibre material properties to performance', 1]]
        }
      },
      { id: 'e4a-t2-2', title: 'Telecom systems & effect on people’s lives',
        syllabus: 'the effect of telecommunications engineering innovation on people’s lives; describe the nature of engineering systems in the telecommunications field and the importance of this to society',
        intuition: '<p>A telecom network is a <b>system</b>: terminals, links and switches organised so any user can reach any other. Directly wiring everyone to everyone explodes in cost, so engineers invented the <b>exchange</b> (switching) — the idea that made universal telephone service, and later the internet, affordable and changed how people work, learn and stay safe.</p>',
        visual: { init: function(root, H){
          var W=720,Hh=320,s=H.svg(root,W,Hh); bg(s,W,Hh); var g=H.svgEl(s,'g'); var ctl=H.controls(root);
          var sn=H.slider(ctl,{label:'Subscribers <span class="v1">n</span>',min:3,max:20,step:1,value:8,color:H.colors.c1,onInput:draw});
          var mode='mesh'; H.toggle(ctl,{label:'Network',options:[{value:'mesh',label:'Direct wiring (mesh)'},{value:'star',label:'Exchange (star)'}],value:mode,onChange:function(v){mode=v;draw();}});
          var ro=H.readout(root);
          function draw(){
            H.clear(g); var n=sn.value, cx=220, cy=165, r=125, pts=[];
            for (var i=0;i<n;i++){ var a=i/n*2*Math.PI-Math.PI/2; pts.push([cx+r*Math.cos(a), cy+r*Math.sin(a)]); }
            if (mode==='mesh'){ for (i=0;i<n;i++) for (var j=i+1;j<n;j++) L(g,pts[i][0],pts[i][1],pts[j][0],pts[j][1],H.colors.c2,0.9); }
            else { R(g,cx-26,cy-18,52,36,'#1e2a3f',H.colors.c3,6); T(g,cx,cy+4,'Exchange',H.colors.c3,10,'middle',700); pts.forEach(function(p){ L(g,p[0],p[1],cx,cy,H.colors.c3,1.6); }); }
            pts.forEach(function(p){ C(g,p[0],p[1],8,'#1a2233',H.colors.c1,2); });
            var mesh=n*(n-1)/2, star=n;
            // bar compare for n
            var bx=430; T(g,bx,40,'Links needed for '+n+' subscribers',H.colors.fg2,13,'start',600);
            var mx=190; R(g,bx,60,Math.min(260,mesh/mx*260),26,H.colors.c2,null,4); T(g,bx+6,78,'mesh: '+mesh,BG,12,'start',700);
            R(g,bx,96,Math.max(40,star/mx*260),26,H.colors.c3,null,4); T(g,bx+6,114,'star: '+star,BG,12,'start',700);
            T(g,bx,160,'For a town of 10 000 phones:',H.colors.fg2,12); T(g,bx,180,'mesh = '+(10000*9999/2).toLocaleString()+' lines',H.colors.c2,12); T(g,bx,198,'exchange = 10 000 lines',H.colors.c3,12);
            wrapText(g,bx,232,'Societal effects: instant contact across distance, remote work & education, telehealth, emergency 000/112 calls, e-commerce — but also privacy risks, screen dependence and a rural digital divide.',44,H.colors.muted,11,15);
            ro.innerHTML='Mesh links = <span class="v1">n</span>(<span class="v1">n</span>−1)/2 = <b class="v2">'+mesh+'</b>; with an exchange: <b class="v3">'+star+'</b> links + switching. Switching is why universal service became affordable.';
          }
          draw();
        } },
        formula: '<div class="eq"><span class="e">mesh links = <span class="frac"><span><span class="v1">n</span>(<span class="v1">n</span> − 1)</span><span>2</span></span></span><span class="e">star (exchange) links = <span class="v1">n</span></span></div><table class="crit tblx"><tr><th>Positive effects</th><th>Negative effects</th></tr><tr><td>Global instant communication; telehealth; remote learning; emergency services; economic growth</td><td>Privacy & cybercrime; e-waste; digital divide (rural/low income); job displacement; social isolation</td></tr></table>',
        trap: '<b>Trap:</b> “Describe the nature of engineering systems” — talk about the <b>system</b> (inputs, processes, switching, transmission, outputs, interconnection) and its importance, not just the gadget. Balance positive and negative effects for full marks.',
        check: {
          q: 'A remote community of 40 homes is to be connected.<br>(a) Calculate the number of links required if every home is directly wired to every other home, and compare with connection through a single exchange. (2 marks)<br>(b) Describe TWO effects that reliable telecommunications would have on the lives of this community. (2 marks)',
          marks: 4,
          steps: ['Mesh: n(n−1)/2 = 40 × 39 / 2 = <b>780 links</b>', 'Exchange: <b>40 links</b> — about 20× fewer, so far cheaper to build and maintain.', '(b) e.g. Access to telehealth consultations and emergency 000 calls reduces risk from isolation.', 'e.g. Students can access online learning and adults remote work/e-commerce, improving economic and educational opportunity.'],
          criteria: [['Correct mesh calculation', 1], ['Correct comparison with exchange', 1], ['Two relevant effects on people’s lives described (1 each)', 2]]
        }
      },
      { id: 'e4a-t2-3', title: 'Cathode ray television: B/W and colour',
        syllabus: 'materials and techniques used over time and development of cathode ray television including B/W and colour',
        intuition: '<p>A CRT is an evacuated glass bottle: a heated cathode “boils off” electrons, a high voltage accelerates them into a beam, and magnetic deflection coils sweep the beam across the screen line by line (a raster). Where it hits, a <b>phosphor</b> glows. B/W needs one gun and a white phosphor; colour needs <b>three guns</b> (R, G, B), a <b>shadow mask</b> and phosphor dot triads.</p>',
        visual: { init: function(root, H){
          var W=720,Hh=340,s=H.svg(root,W,Hh); bg(s,W,Hh); var g=H.svgEl(s,'g'); var ctl=H.controls(root);
          var mode='bw'; H.toggle(ctl,{label:'Tube',options:[{value:'bw',label:'Black & white'},{value:'col',label:'Colour (shadow mask)'}],value:mode,onChange:function(v){mode=v;}});
          var sv=H.slider(ctl,{label:'Accelerating voltage <span class="v1">V</span>',min:5,max:30,step:0.5,value:25,unit:'kV',color:H.colors.c1});
          var ro=H.readout(root); var tt=0;
          function draw(){
            H.clear(g); var col=mode==='col';
            // side view
            P(g,'M30,150 L150,150 L150,140 L330,60 L345,60 Q360,165 345,270 L330,270 L150,190 L150,180 L30,180 Z',H.colors.fg2,1.6,'#121a27');
            T(g,40,140,'glass envelope (lead glass)',H.colors.muted,10);
            R(g,40,156,22,18,H.colors.c2,null,2); T(g,40,200,'heated cathode',H.colors.c2,10);
            R(g,72,154,10,22,'none',H.colors.c1,1); R(g,92,154,10,22,'none',H.colors.c1,1); T(g,80,215,'anodes (+V)',H.colors.c1,10);
            R(g,165,128,40,12,H.colors.c6,null,3); R(g,165,190,40,12,H.colors.c6,null,3); T(g,160,122,'deflection coils',H.colors.c6,10);
            var nl=12, line=Math.floor(tt*6)%nl, fx=(tt*6*1.0)%1, scrY=80+line*(170/nl), scrX=fx;
            var beams=col?[[H.colors.bad,-5],['#51cf66',0],[H.colors.c1,5]]:[[H.colors.fg,0]];
            beams.forEach(function(b){ L(g,62,165+b[1],185,165+b[1]*0.6,b[0],1.6); P(g,'M185,'+(165+b[1]*0.6)+' Q260,'+(165+(scrY-165)*0.4)+' 340,'+(scrY),b[0],1.4); });
            if (col){ L(g,330,62,330,268,H.colors.c5,2,'2 3'); T(g,280,292,'shadow mask (Invar steel)',H.colors.c5,10); }
            T(g,345,292,'phosphor screen',H.colors.c3,10);
            // front view raster
            var fx0=420, fy0=60, fw=270, fh=200;
            R(g,fx0,fy0,fw,fh,'#06090f',H.colors.line2,8);
            for (var k=0;k<nl;k++){ var yy=fy0+10+k*(fh-20)/(nl-1); var lit=k<line||(k===line); var ww=k<line?fw-20:(k===line?(fw-20)*scrX:0); if (ww>0) L(g,fx0+10,yy,fx0+10+ww,yy,col?['#ff6b6b','#51cf66','#5ab0ff'][k%3]:'#cfd8e3',2.2); if (k<nl-1) L(g,fx0+10+(fw-20),yy,fx0+10,yy+(fh-20)/(nl-1),H.colors.line2,0.6,'2 4'); }
            var spx=fx0+10+(fw-20)*scrX, spy=fy0+10+line*(fh-20)/(nl-1); C(g,spx,spy,5,'#fff');
            T(g,fx0+fw/2,fy0-12,'Front view: raster scan (beam spot)',H.colors.fg2,11,'middle');
            if (col){ for (var tx=0;tx<4;tx++){ var bx=fx0+20+tx*24, by=fy0+fh+24; C(g,bx,by,4,'#ff6b6b'); C(g,bx+8,by,4,'#51cf66'); C(g,bx+4,by+7,4,'#5ab0ff'); } T(g,fx0+122,fy0+fh+34,'RGB phosphor triads',H.colors.fg2,10); }
            else T(g,fx0+20,fy0+fh+30,'single white phosphor (e.g. ZnS + CdS blend)',H.colors.fg2,10);
            var V=sv.value*1000, q=1.602e-19, m=9.109e-31, K=q*V, v=Math.sqrt(2*K/m);
            ro.innerHTML='<span class="v3">K</span> = q<span class="v1">V</span> = 1.602×10⁻¹⁹ × '+H.fmt(V)+' = <b>'+H.fmt(K)+' J</b>; <span class="v2">v</span> = √(2K/m) ≈ <b class="v2">'+H.fmt(v)+' m/s</b> ('+(v/c0*100).toFixed(0)+'% of c, non-relativistic estimate). '+(col?'Colour: 3 guns, each beam can only reach its own phosphor colour through the mask holes.':'B/W: brightness controlled by beam current (grid voltage).');
          }
          H.loop(root,thr(function(t,dt){ tt+=dt*0.25; draw(); }));
          draw();
        } },
        formula: '<div class="eq"><span class="e"><span class="v3">K</span> = q<span class="v1">V</span> = ½m<span class="v2">v</span><sup>2</sup></span><span class="e">F = q<span class="v2">v</span>B (magnetic deflection)</span></div><table class="crit tblx"><tr><th>Part</th><th>Material / technique</th></tr><tr><td>Envelope</td><td>Thick lead/barium glass (withstands vacuum, absorbs X-rays)</td></tr><tr><td>Cathode</td><td>Nickel coated with barium/strontium oxide (low work function)</td></tr><tr><td>Phosphors</td><td>ZnS:Ag (blue), ZnS:Cu (green), Y<sub>2</sub>O<sub>2</sub>S:Eu (red)</td></tr><tr><td>Shadow mask</td><td>Invar (Fe–Ni) — very low thermal expansion keeps holes aligned</td></tr><tr><td>Yoke</td><td>Copper coils on ferrite core</td></tr></table>',
        trap: '<b>Trap:</b> TV CRTs deflect the beam <b>magnetically</b> (yoke coils), not with electric plates (that’s the oscilloscope CRT). In colour tubes the shadow mask does not “filter colour” — it ensures each gun’s beam strikes only its own phosphor dots.',
        check: {
          q: 'A colour CRT television accelerates electrons through 25 kV.<br>(a) Calculate the kinetic energy and speed of each electron (ignore relativity). (2 marks)<br>(b) Explain the function of the shadow mask and justify the use of Invar for it. (2 marks)',
          marks: 4,
          steps: ['K = qV = 1.602×10<sup>−19</sup> × 25 000 = <b>4.0×10<sup>−15</sup> J</b>', 'v = √(2K/m) = √(2 × 4.005×10<sup>−15</sup> / 9.109×10<sup>−31</sup>) = <b>9.4×10<sup>7</sup> m s<sup>−1</sup></b>', '(b) The perforated mask sits just behind the screen so that each of the three beams, arriving at a slightly different angle, can only strike its own red, green or blue phosphor dots — giving correct colour purity.', 'Invar (Fe–36%Ni) has a very low coefficient of thermal expansion, so as the beam heats the mask the holes stay aligned with the phosphor triads (no colour blotching/“doming”).'],
          criteria: [['Correct kinetic energy with unit', 1], ['Correct speed with unit', 1], ['Explains shadow mask function', 1], ['Justifies Invar via low thermal expansion', 1]]
        }
      }
      ]
    },
    /* ================= TOPIC 3: MATERIALS ================= */
    { id: 'e4a-t3', title: 'Engineering materials for telecommunications',
      iq: 'Focus: analyse structure, properties, uses and appropriateness of materials (copper alloys, semiconductors, polymers, fibre optics) and specialised testing in telecommunications.',
      points: [
      { id: 'e4a-t3-1', title: 'Specialised testing: voltage, current, insulation',
        syllabus: 'specialised testing — voltage, current, insulation',
        intuition: '<p>An insulation-resistance tester (“megger”) applies a high DC test voltage (250–1000 V) between conductor and earth/sheath and measures the tiny leakage current; Ohm’s law gives the insulation resistance. Moisture, damage or ageing lets more current leak, so the resistance falls. Longer cables have more leakage paths <b>in parallel</b>, so total insulation resistance falls as length rises.</p>',
        visual: { init: function(root, H){
          var W=720,Hh=320,s=H.svg(root,W,Hh); bg(s,W,Hh); var g=H.svgEl(s,'g'); var ctl=H.controls(root);
          var Vt=500; H.toggle(ctl,{label:'Test voltage <span class="v1">V</span>',options:[{value:250,label:'250 V'},{value:500,label:'500 V'},{value:1000,label:'1000 V'}],value:Vt,onChange:function(v){Vt=+v;draw();}});
          var sm=H.slider(ctl,{label:'Moisture / damage',min:0,max:100,step:1,value:10,unit:'%',color:H.colors.c2,onInput:draw});
          var sl=H.slider(ctl,{label:'Cable length <span class="v4">ℓ</span>',min:0.1,max:5,step:0.1,value:1,unit:'km',color:H.colors.c4,onInput:draw});
          var ro=H.readout(root);
          function draw(){
            H.clear(g); var IRkm = 5000*Math.pow(10,-sm.value/25); // MΩ·km
            var Rins = IRkm/sl.value*1e6, I = Vt/Rins, pass = Rins>=1e6;
            // cable
            R(g,60,120,420,60,'#2b3a52',H.colors.line2,30); R(g,60,138,420,24,'#b87333',null,12);
            T(g,70,110,'polymer insulation',H.colors.fg2,11); T(g,200,154,'copper conductor',BG,11,'start',700);
            var nArr=Math.min(14,2+Math.round(sm.value/8)); for (var i=0;i<nArr;i++){ var x=80+i*(380/nArr); H.arrow(g,x,162,x,196,H.colors.c2,1+sm.value/40); }
            L(g,60,200,480,200,H.colors.fg2,2); T(g,490,204,'earth / sheath',H.colors.muted,11);
            T(g,70,222,'leakage current paths (parallel)',H.colors.c2,11);
            // meter
            var mx=600,my=150; C(g,mx,my,72,'#151d2b',H.colors.line2,2);
            P(g,'M'+(mx-60)+','+my+' A60,60 0 0 1 '+(mx+60)+','+my,H.colors.line2,2);
            var lg=Math.log10(Rins); var fr=H.clamp((lg-4)/(10-4),0,1); var ang=Math.PI*(1-fr);
            [[4,'10k'],[6,'1M'],[8,'100M'],[10,'10G']].forEach(function(t){ var a=Math.PI*(1-(t[0]-4)/6); T(g,mx+70*Math.cos(a),my-70*Math.sin(a)+(t[0]===4||t[0]===10?14:-2),t[1],H.colors.muted,10,'middle'); });
            var a1=Math.PI*(1-(6-4)/6); P(g,'M'+(mx-60)+','+my+' A60,60 0 0 1 '+(mx+60*Math.cos(a1))+','+(my-60*Math.sin(a1)),H.colors.bad,4);
            L(g,mx,my,mx+55*Math.cos(ang),my-55*Math.sin(ang),pass?H.colors.good:H.colors.bad,3); C(g,mx,my,5,H.colors.fg);
            T(g,mx,my+30,'Ω (log)',H.colors.muted,10,'middle'); T(g,mx,my+50,pass?'PASS':'FAIL',pass?H.colors.good:H.colors.bad,15,'middle',800);
            L(g,480,150,528,150,H.colors.c1,2); T(g,mx,60,'Insulation tester',H.colors.c1,12,'middle',700);
            T(g,60,270,'Other tests: multimeter V/I checks, loop (conductor) resistance, continuity, earth resistance, high-voltage “hi-pot”, polarity.',H.colors.muted,11);
            ro.innerHTML='<span class="v3">R<sub>ins</sub></span> = <span class="v1">V</span>/<span class="v2">I</span>: '+Vt+' V / '+H.fmt(I)+' A = <b class="v3">'+H.fmt(Rins)+' Ω</b> ('+H.fmt(Rins/1e6)+' MΩ) for <span class="v4">ℓ</span> = '+sl.value.toFixed(1)+' km. Example minimum 1 MΩ → '+(pass?'<b style="color:var(--good)">pass</b>':'<b style="color:var(--bad)">fail – locate fault / dry or replace cable</b>');
          }
          draw();
        } },
        formula: '<div class="eq"><span class="e"><span class="v3">R<sub>ins</sub></span> = <span class="frac"><span class="v1">V</span><span class="v2">I</span></span></span><span class="e"><span class="v3">R<sub>ins</sub></span> ∝ <span class="frac"><span>1</span><span class="v4">ℓ</span></span> (leakage paths in parallel)</span></div><ul class="vars"><li><b class="v1">V</b> DC test voltage (V)</li><li><b class="v2">I</b> leakage current (A)</li><li><b class="v3">R<sub>ins</sub></b> insulation resistance (Ω, usually MΩ–GΩ)</li><li><b class="v4">ℓ</b> cable length</li></ul>',
        trap: '<b>Trap:</b> Insulation resistance and conductor resistance behave oppositely with length: conductor R <b>increases</b> with length (series), insulation R <b>decreases</b> with length (parallel leakage). Test with the circuit isolated and de-energised.',
        check: {
          q: 'A 500 V insulation test on a 2.0 km telecommunications cable gives a leakage current of 0.40 μA.<br>(a) Calculate the insulation resistance. (1 mark)<br>(b) Calculate the insulation resistance per kilometre (MΩ·km) and predict the reading for a 0.50 km length of the same cable. (2 marks)<br>(c) Explain why the reading would fall after the cable is flooded. (1 mark)',
          marks: 4,
          steps: ['R = V/I = 500 / 0.40×10<sup>−6</sup> = <b>1.25×10<sup>9</sup> Ω = 1250 MΩ</b>', 'Leakage paths are in parallel, so R × ℓ is constant: 1250 MΩ × 2.0 km = <b>2500 MΩ·km</b>', '0.50 km: R = 2500 / 0.50 = <b>5000 MΩ (5.0 GΩ)</b>', '(c) Water (with dissolved ions) provides conductive paths through/around damaged insulation, increasing leakage current, so R = V/I decreases.'],
          criteria: [['Correct insulation resistance with unit', 1], ['Correct MΩ·km value', 1], ['Correct prediction for 0.50 km', 1], ['Explains moisture effect on leakage', 1]]
        }
      },
      { id: 'e4a-t3-2', title: 'Signal strength & testing (dB link budget)',
        syllabus: 'specialised testing — signal strength and testing',
        intuition: '<p>Signals weaken (attenuate) along any medium, and engineers track this in <b>decibels</b> because losses simply <b>add</b>: km of fibre × dB/km, plus each connector and splice. If the power arriving is still above the receiver’s sensitivity with a safety margin, the link works. Instruments: optical power meter & light source, OTDR, RF field-strength meter/spectrum analyser, bit-error-rate tester.</p>',
        visual: { init: function(root, H){
          var cv=H.canvas(root,720,320); var ctl=H.controls(root);
          var sp=H.slider(ctl,{label:'Launch power <span class="v1">P<sub>in</sub></span>',min:-5,max:5,step:0.5,value:0,unit:'dBm',color:H.colors.c1,onInput:draw});
          var sL=H.slider(ctl,{label:'Length <span class="v2">ℓ</span>',min:1,max:120,step:1,value:40,unit:'km',color:H.colors.c2,onInput:draw});
          var sa=H.slider(ctl,{label:'Attenuation <span class="v4">α</span>',min:0.2,max:3.5,step:0.05,value:0.25,unit:'dB/km',color:H.colors.c4,onInput:draw});
          var sc=H.slider(ctl,{label:'Connectors/splices (0.5 dB each)',min:0,max:10,step:1,value:2,onInput:draw});
          var ro=H.readout(root); var sens=-28;
          function draw(){
            cv.clear(); var Lk=sL.value, a=sa.value, n=sc.value, Pin=sp.value;
            var ax=H.axes(cv,{x0:0,x1:Lk,y0:-60,y1:10,xlabel:'distance along link (km)',ylabel:'power (dBm)'});
            var ctx=cv.ctx; ctx.strokeStyle=H.colors.c3; ctx.lineWidth=2.5; ctx.beginPath(); var p=Pin; ctx.moveTo(ax.X(0),ax.Y(p));
            var segs=n+1; for (var i=0;i<segs;i++){ var x1=Lk*(i+1)/segs; p-=a*Lk/segs; ctx.lineTo(ax.X(x1),ax.Y(Math.max(p,-60))); if (i<n){ p-=0.5; ctx.lineTo(ax.X(x1),ax.Y(Math.max(p,-60))); } }
            ctx.stroke();
            ctx.setLineDash([6,4]); ctx.strokeStyle=H.colors.bad; ctx.beginPath(); ctx.moveTo(ax.X(0),ax.Y(sens)); ctx.lineTo(ax.X(Lk),ax.Y(sens)); ctx.stroke(); ctx.setLineDash([]);
            ctx.fillStyle=H.colors.bad; ctx.font='12px system-ui'; ctx.textAlign='left'; ctx.fillText('receiver sensitivity −28 dBm',ax.X(0)+6,ax.Y(sens)-6);
            var loss=a*Lk+0.5*n, Pout=Pin-loss, margin=Pout-sens, mw=Math.pow(10,Pout/10);
            ctx.fillStyle=margin>=3?H.colors.good:H.colors.bad; ctx.font='bold 13px system-ui'; ctx.textAlign='right'; ctx.fillText('P_out = '+Pout.toFixed(1)+' dBm, margin '+margin.toFixed(1)+' dB',700,30);
            ro.innerHTML='Total loss = <span class="v4">α</span><span class="v2">ℓ</span> + connectors = '+a.toFixed(2)+'×'+Lk+' + '+(0.5*n).toFixed(1)+' = <b>'+loss.toFixed(1)+' dB</b>. <span class="v3">P<sub>out</sub></span> = '+Pin+' − '+loss.toFixed(1)+' = <b class="v3">'+Pout.toFixed(1)+' dBm</b> = '+H.fmt(mw)+' mW. '+(margin>=3?'Link OK (margin ≥ 3 dB).':'Insufficient margin – add amplifier/repeater or reduce loss.');
          }
          draw();
        } },
        formula: '<div class="eq"><span class="e">gain (dB) = 10 log<sub>10</sub><span class="frac"><span class="v3">P<sub>2</sub></span><span class="v1">P<sub>1</sub></span></span></span><span class="e">P(dBm) = 10 log<sub>10</sub><span class="frac"><span>P</span><span>1 mW</span></span></span><span class="e"><span class="v3">P<sub>out</sub></span> = <span class="v1">P<sub>in</sub></span> − <span class="v4">α</span><span class="v2">ℓ</span> − Σ losses</span></div><ul class="vars"><li><b class="v1">P<sub>in</sub></b> launch power (dBm)</li><li><b class="v4">α</b> attenuation (dB/km)</li><li><b class="v2">ℓ</b> length (km)</li><li><b class="v3">P<sub>out</sub></b> received power</li><li>−3 dB = half power; −10 dB = one tenth</li></ul>',
        trap: '<b>Trap:</b> You may add/subtract <b>dB</b>, but never add dB to milliwatts. A loss is a negative gain: −3 dB means power <i>halves</i> (not voltage). Convert back with P = 10<sup>dB/10</sup>.',
        check: {
          q: 'An optical link uses 40 km of single-mode fibre with attenuation 0.25 dB km<sup>−1</sup> and two connectors of 0.50 dB each. The laser launches 1.0 mW. The receiver sensitivity is −28 dBm.<br>(a) Calculate the received power in dBm and in mW. (3 marks)<br>(b) Determine the system margin. (1 mark)',
          marks: 4,
          steps: ['Launch: 10 log(1.0 mW / 1 mW) = 0 dBm', 'Loss = 0.25 × 40 + 2 × 0.50 = 10 + 1.0 = <b>11 dB</b>', 'P<sub>out</sub> = 0 − 11 = <b>−11 dBm</b> = 10<sup>−1.1</sup> mW = <b>0.079 mW</b> (79 μW)', 'Margin = −11 − (−28) = <b>17 dB</b>'],
          criteria: [['Converts launch power to dBm', 1], ['Correct total loss', 1], ['Correct received power in dBm and mW', 1], ['Correct margin', 1]]
        }
      },
      { id: 'e4a-t3-3', title: 'Copper & its alloys (ETP Cu, Cu–Be, Cu–Zn)',
        syllabus: 'copper and its alloys used in telecommunications including copper beryllium, copper zinc, electrolytic tough pitched copper; structure/property relationships and their application; select and justify materials and processes',
        intuition: '<p>Pure copper conducts brilliantly because its free electrons move through an orderly FCC lattice; anything that distorts the lattice (alloying atoms, cold work, heat) scatters electrons and <b>raises resistance</b> but <b>raises strength</b>. So ETP copper is used for conductors, while copper–beryllium (precipitation hardened) and brass trade some conductivity for spring strength or machinability in contacts and connectors.</p>',
        visual: { init: function(root, H){
          var W=720,Hh=330,s=H.svg(root,W,Hh); bg(s,W,Hh); var g=H.svgEl(s,'g'); var ctl=H.controls(root);
          var M={etp:{n:'ETP copper (C11000, 99.9% Cu, ~0.03% O)',rho:1.72e-8,al:0.00393,iacs:100,uts:250,use:'Telephone wire, cable conductors, busbars, coax inner/outer conductors.'},
                 cube:{n:'Copper–beryllium (~2% Be, aged)',rho:7.7e-8,al:0.0016,iacs:22,uts:1200,use:'Connector spring contacts, sockets, switch springs — high strength & fatigue resistance, non-sparking.'},
                 brass:{n:'Brass Cu–Zn (70/30 cartridge)',rho:6.2e-8,al:0.0015,iacs:28,uts:400,use:'Coax connector bodies (F, N, BNC), terminals — machinable, cheap, corrosion resistant (often plated).'}};
          var mat='etp'; H.toggle(ctl,{label:'Material',options:[{value:'etp',label:'ETP Cu'},{value:'cube',label:'Cu–Be'},{value:'brass',label:'Cu–Zn brass'}],value:mat,onChange:function(v){mat=v;draw();}});
          var sd=H.slider(ctl,{label:'Diameter <span class="v3">d</span>',min:0.32,max:2,step:0.01,value:0.5,unit:'mm',color:H.colors.c3,onInput:draw});
          var sl=H.slider(ctl,{label:'Length <span class="v2">L</span>',min:10,max:4000,step:10,value:2000,unit:'m',color:H.colors.c2,onInput:draw});
          var st=H.slider(ctl,{label:'Temperature <span class="v4">T</span>',min:-10,max:80,step:1,value:20,unit:'°C',color:H.colors.c4,onInput:draw});
          var ro=H.readout(root);
          function draw(){
            H.clear(g); var m=M[mat], d=sd.value/1000, Lm=sl.value, A=Math.PI*d*d/4, R20=m.rho*Lm/A, RT=R20*(1+m.al*(st.value-20));
            T(g,20,26,m.n,H.colors.fg,14,'start',700);
            var th=sd.value*22, len=60+Lm/4000*340, cy=90;
            var wc= mat==='etp'?'#c87533':(mat==='cube'?'#d49a6a':'#d4b048');
            R(g,30,cy-th/2,len,th,wc,null,th/2);
            H.dimension(H.svgEl(g,'g'),30,cy+th/2+4,30+len,cy+th/2+4,'L = '+Lm+' m',14);
            T(g,40+len,cy+4,'d = '+sd.value.toFixed(2)+' mm',H.colors.c3,12);
            // lattice sketch
            var lx=40, ly=170; T(g,lx,ly-10,'Microstructure (schematic)',H.colors.fg2,11);
            for (var i=0;i<7;i++) for (var j=0;j<5;j++){ var x=lx+i*20, y=ly+8+j*20; var solute=(mat==='brass'&&(i*3+j*5)%3===0)||(mat==='cube'&&(i+j*2)%7===0); var ppt=mat==='cube'&&(i*7+j*3)%11===0; C(g,x,y,7,solute?(mat==='brass'?'#9aa5b1':'#b197fc'):'#c87533'); if (ppt) C(g,x+10,y+10,4,H.colors.c6); if (mat==='etp'&&i===5&&j===2) C(g,x+10,y+10,4,'#ff6b6b'); }
            T(g,lx,ly+118,mat==='etp'?'pure FCC Cu; tiny Cu₂O particles (red)':(mat==='cube'?'Be in solution + fine CuBe precipitates':'Zn substitutional atoms (grey), α-phase'),H.colors.muted,10);
            // bars
            var bx=260, by=160; T(g,bx,by-10,'Conductivity (%IACS)',H.colors.fg2,11); T(g,bx+230,by-10,'Tensile strength (MPa)',H.colors.fg2,11);
            ['etp','cube','brass'].forEach(function(k,i){ var on=k===mat, yy=by+i*30; T(g,bx,yy+14,['ETP','CuBe','Brass'][i],on?H.colors.fg:H.colors.muted,11); R(g,bx+42,yy+2,M[k].iacs*1.6,16,on?H.colors.c1:'#2b3a52',null,3); T(g,bx+48+M[k].iacs*1.6,yy+15,M[k].iacs+'%',H.colors.muted,10); R(g,bx+272,yy+2,M[k].uts/1200*150,16,on?H.colors.c2:'#2b3a52',null,3); T(g,bx+278+M[k].uts/1200*150,yy+15,String(M[k].uts),H.colors.muted,10); });
            wrapText(g,bx,268,'Use: '+m.use,70,H.colors.c3,11,15);
            ro.innerHTML='<span class="v5">R</span> = <span class="v6">ρ</span><span class="v2">L</span>/<span class="v3">A</span> = '+H.fmt(m.rho)+' × '+Lm+' / '+H.fmt(A)+' = <b>'+H.fmt(R20)+' Ω</b> at 20 °C; at <span class="v4">'+st.value+' °C</span>: R = R₂₀(1 + αΔT) = <b class="v5">'+H.fmt(RT)+' Ω</b> (α = '+m.al+' /°C)';
          }
          draw();
        } },
        formula: '<div class="eq"><span class="e"><span class="v5">R</span> = <span class="frac"><span><span class="v6">ρ</span><span class="v2">L</span></span><span class="v3">A</span></span></span><span class="e"><span class="v3">A</span> = <span class="frac"><span>π<span class="v3">d</span><sup>2</sup></span><span>4</span></span></span><span class="e"><span class="v5">R<sub>T</sub></span> = R<sub>20</sub>(1 + α Δ<span class="v4">T</span>)</span></div><ul class="vars"><li><b class="v6">ρ</b> resistivity (Ω m): ETP 1.72×10<sup>−8</sup></li><li><b class="v2">L</b> length (m)</li><li><b class="v3">d</b> diameter (m)</li><li><b class="v4">T</b> temperature (°C)</li></ul><table class="crit tblx"><tr><th>Alloy</th><th>Structure → property → use</th></tr><tr><td>ETP Cu</td><td>Electrolytically refined, ~0.02–0.04% O as Cu<sub>2</sub>O → ~100% IACS → conductors (avoid H<sub>2</sub> atmospheres: embrittlement)</td></tr><tr><td>Cu–Be</td><td>Solution treated + age (precipitation) hardened → very high strength, spring, fatigue → contacts</td></tr><tr><td>Cu–Zn</td><td>Substitutional solid solution (α brass) → stronger, machinable, cheap → connector bodies</td></tr></table>',
        trap: '<b>Trap:</b> Any alloying, cold work or heating <b>lowers conductivity</b> — so the strongest copper is never the best conductor. Justify selection by linking <i>structure → property → application</i>; e.g. “CuBe is precipitation hardened, giving high yield strength and fatigue resistance needed for repeated connector insertions.”',
        check: {
          q: 'A telephone subscriber line uses two 0.50 mm diameter ETP copper conductors, each 2.0 km long (ρ = 1.72×10<sup>−8</sup> Ω m, α = 0.00393 °C<sup>−1</sup>).<br>(a) Calculate the loop resistance at 20 °C. (2 marks)<br>(b) Calculate the loop resistance at 40 °C. (1 mark)<br>(c) Justify the use of copper–beryllium rather than ETP copper for the spring contacts in the wall socket. (1 mark)',
          marks: 4,
          steps: ['A = π(0.50×10<sup>−3</sup>)²/4 = 1.963×10<sup>−7</sup> m²', 'Loop length = 4.0 km: R = 1.72×10<sup>−8</sup> × 4000 / 1.963×10<sup>−7</sup> = <b>350 Ω</b>', 'R<sub>40</sub> = 350 × (1 + 0.00393 × 20) = <b>378 Ω</b>', '(c) CuBe is precipitation hardened, giving much higher yield strength, springiness and fatigue resistance so contacts keep their clamping force over many insertions, while still conducting adequately; ETP Cu is too soft.'],
          criteria: [['Correct cross-sectional area', 1], ['Correct loop resistance (uses both conductors)', 1], ['Correct temperature-corrected resistance', 1], ['Justifies CuBe with structure/property link', 1]]
        }
      },
      { id: 'e4a-t3-4', title: 'Semiconductors: doping n-type and p-type',
        syllabus: 'semiconductors — structure/property relationships; analyse structure, properties, uses and appropriateness of materials in telecommunications',
        intuition: '<p>Pure silicon has every electron locked in covalent bonds, so it barely conducts. Adding a tiny amount of a <b>group 15</b> atom (P, As) leaves one spare electron → <b>n-type</b>; a <b>group 13</b> atom (B, Ga) leaves a missing electron, a <b>hole</b> → <b>p-type</b>. Joining p and n makes the junction at the heart of every diode, transistor, LED and laser.</p>',
        visual: { init: function(root, H){
          var W=720,Hh=330,s=H.svg(root,W,Hh); bg(s,W,Hh); var g=H.svgEl(s,'g'); var ctl=H.controls(root);
          var mode='n'; H.toggle(ctl,{label:'Doping',options:[{value:'i',label:'Intrinsic Si'},{value:'n',label:'n-type (P)'},{value:'p',label:'p-type (B)'}],value:mode,onChange:function(v){mode=v;}});
          var sv=H.slider(ctl,{label:'Applied voltage',min:0,max:5,step:0.1,value:2,unit:'V',color:H.colors.c5});
          var ro=H.readout(root); var tt=0;
          var nx=7, ny=5, x0=60, y0=50, dx=62, dy=56;
          var dop=[[2,1],[5,3],[3,4],[1,3]];
          function isD(i,j){ for (var k=0;k<dop.length;k++) if (dop[k][0]===i&&dop[k][1]===j) return true; return false; }
          function draw(){
            H.clear(g);
            for (var i=0;i<nx;i++) for (var j=0;j<ny;j++){ var x=x0+i*dx, y=y0+j*dy; if (i<nx-1){ L(g,x+14,y-3,x+dx-14,y-3,H.colors.line2,1.5); L(g,x+14,y+3,x+dx-14,y+3,H.colors.line2,1.5); } if (j<ny-1){ L(g,x-3,y+14,x-3,y+dy-14,H.colors.line2,1.5); L(g,x+3,y+14,x+3,y+dy-14,H.colors.line2,1.5); } }
            for (i=0;i<nx;i++) for (j=0;j<ny;j++){ var x=x0+i*dx, y=y0+j*dy, d=mode!=='i'&&isD(i,j); C(g,x,y,14,d?(mode==='n'?'#1e3a5f':'#4a2236'):'#1a2233',d?(mode==='n'?H.colors.c1:H.colors.c4):H.colors.fg2,2); T(g,x,y+4,d?(mode==='n'?'P':'B'):'Si',d?(mode==='n'?H.colors.c1:H.colors.c4):H.colors.fg2,11,'middle',700); }
            var v=sv.value, sh=(tt*v*18)%(nx*dx);
            if (mode==='n') dop.forEach(function(dd,k){ var x=x0+dd[0]*dx+22, y=y0+dd[1]*dy-18; var xx=((x - sh - x0 + nx*dx*2)%(nx*dx))+x0-20; C(g,xx,y,5,H.colors.c5); T(g,xx,y-8,'e⁻',H.colors.c5,10,'middle'); });
            if (mode==='p') dop.forEach(function(dd,k){ var x=x0+dd[0]*dx+dx/2, y=y0+dd[1]*dy; var xx=((x + sh - x0)%(nx*dx))+x0; C(g,xx,y-3,5,'none',H.colors.c4,2); T(g,xx,y-12,'hole',H.colors.c4,9,'middle'); });
            if (mode==='i'){ var xx=x0+((tt*v*10)%(nx*dx)); C(g,xx,y0+2*dy-18,4,H.colors.c5); }
            // battery
            T(g,520,40,'+',H.colors.bad,18,'middle',800); T(g,690,40,'−',H.colors.c1,18,'middle',800);
            H.arrow(g,680,60,530,60,H.colors.c5,2,{label:'electron flow',dx:-80,dy:-8});
            var txt = mode==='n'?['n-type: donor (group 15, 5 valence e⁻)','Majority carriers: electrons','Minority carriers: holes','Conductivity ↑ greatly with doping']:(mode==='p'?['p-type: acceptor (group 13, 3 valence e⁻)','Majority carriers: holes','Holes drift toward the − terminal','Conductivity ↑ greatly with doping']:['Intrinsic: 4 valence e⁻ all bonded','Few thermally generated carriers','Very high resistivity (~2300 Ω m)','Conductivity rises with temperature']);
            txt.forEach(function(t,k){ T(g,500,110+k*22,t,k===0?H.colors.fg:H.colors.fg2,12,'start',k===0?700:400); });
            ro.innerHTML = mode==='n'?'Phosphorus (5 valence electrons) uses 4 in bonds; the 5th is loosely held → free <span class="v5">electron</span> drifts toward + terminal.':(mode==='p'?'Boron (3 valence electrons) leaves one bond incomplete → a <span class="v4">hole</span> that neighbouring electrons hop into, so the hole moves toward − terminal.':'Pure Si: almost no free carriers at room temperature – an insulator-like semiconductor.');
          }
          H.loop(root,thr(function(t,dt){ tt+=dt; draw(); }));
          draw();
        } },
        formula: '<div class="eq"><span class="e">Si + group 15 (P, As) → <span class="v1">n-type</span> (extra <span class="v5">e<sup>−</sup></span>)</span><span class="e">Si + group 13 (B, Ga) → <span class="v4">p-type</span> (<span class="v4">holes</span>)</span><span class="e"><span class="v4">p</span> | <span class="v1">n</span> junction → depletion layer → one-way conduction</span></div><ul class="vars"><li>Doping ≈ 1 atom in 10<sup>6</sup>–10<sup>8</sup></li><li>Compound semiconductors (GaAs, InGaAsP, GaN) used for LEDs & lasers (direct band gap)</li><li>Si used for transistors & ICs (cheap, native SiO<sub>2</sub> insulator)</li></ul>',
        trap: '<b>Trap:</b> An n-type crystal is <b>not negatively charged</b> — each donor ion is +, balancing the free electron; the material is electrically neutral. Holes are not particles of their own; they are vacancies in bonds that move opposite to electrons.',
        check: {
          q: '(a) Explain how doping silicon with phosphorus changes its electrical properties. (2 marks)<br>(b) Explain why gallium arsenide-based compounds rather than silicon are used to make laser diodes for optical fibre systems. (2 marks)',
          marks: 4,
          steps: ['(a) Phosphorus is a group 15 element with 5 valence electrons; 4 form covalent bonds with Si and the 5th is only weakly bound.', 'This electron is easily freed into the conduction band, producing an n-type semiconductor with electrons as majority carriers and much higher conductivity (lower resistivity).', '(b) Si has an indirect band gap, so electron–hole recombination mostly releases heat, not light.', 'GaAs/InGaAsP have direct band gaps that emit photons efficiently, and the band gap can be engineered (by composition) to emit at fibre wavelengths such as 1310/1550 nm.'],
          criteria: [['Identifies P as donor with extra electron', 1], ['Links to increased conductivity / electron majority carriers', 1], ['Identifies Si unsuitable (indirect gap/poor emission)', 1], ['Explains direct band gap / tunable wavelength of compound semiconductors', 1]]
        }
      },
      { id: 'e4a-t3-5', title: 'Semiconductor devices: transistor, zener, LED, laser',
        syllabus: 'semiconductors such as transistors, zener diodes, light emitting diodes and laser diodes; uses in telecommunications; identify the types and functions of common semiconductors used in the telecommunications industry',
        intuition: '<p>Each device exploits the p–n junction differently: a <b>diode</b> conducts one way; a <b>zener</b> is designed to break down at a precise reverse voltage, holding a supply steady; an <b>LED</b> releases photons when electrons and holes recombine; a <b>laser diode</b> adds a mirrored cavity so the light is coherent and narrow-band; a <b>transistor</b> uses a small current/voltage to control a large one — amplifying or switching signals.</p>',
        visual: { init: function(root, H){
          var cv=H.canvas(root,720,320); var ctl=H.controls(root);
          var D={zener:{n:'Zener diode (5.1 V)',vf:0.7,vz:5.1,col:H.colors.c1,fn:'Voltage regulation & surge protection in power supplies and line cards.'},
                 led:{n:'Red LED (Eg ≈ 1.9 eV)',vf:1.9,vz:null,col:'#ff6b6b',fn:'Indicators, short-range plastic-fibre links, displays & backlights.'},
                 laser:{n:'InGaAsP laser diode 1550 nm',vf:1.1,vz:null,col:H.colors.c6,fn:'Fibre-optic transmitters: coherent, narrow linewidth, fast modulation (Gbit/s). Lases above threshold current.'},
                 bjt:{n:'NPN transistor (I_C vs V_BE)',vf:0.65,vz:null,col:H.colors.c3,fn:'Amplifiers in RF front ends & switches in digital logic; small base current controls large collector current (I_C = β I_B).'}};
          var dev='zener'; H.toggle(ctl,{label:'Device',options:[{value:'zener',label:'Zener'},{value:'led',label:'LED'},{value:'laser',label:'Laser diode'},{value:'bjt',label:'Transistor'}],value:dev,onChange:function(v){dev=v;draw();}});
          var sv=H.slider(ctl,{label:'Applied voltage <span class="v5">V</span>',min:-7.5,max:2,step:0.05,value:1.0,unit:'V',color:H.colors.c5,onInput:draw});
          var ro=H.readout(root);
          function I(v,d){ var r=8; var f= v>d.vf ? (v-d.vf)/r*1000 + 0.3*(1-Math.exp(-(v-d.vf)*20)) : 0.05*Math.exp((v-d.vf)*12); if (d.vz && v< -d.vz) f = (v + d.vz)/4*1000; if (!d.vz && v<0) f=-0.001; return H.clamp(f,-60,60); }
          function draw(){
            cv.clear(); var d=D[dev]; var ax=H.axes(cv,{x0:-8,x1:2,y0:-60,y1:60,yticks:4,xlabel:'voltage V (V)',ylabel:'current I (mA)',pad:{l:56,r:180,t:16,b:38}});
            var ctx=cv.ctx; ctx.strokeStyle=H.colors.line2; ctx.beginPath(); ctx.moveTo(ax.X(0),ax.Y(-60)); ctx.lineTo(ax.X(0),ax.Y(60)); ctx.moveTo(ax.X(-8),ax.Y(0)); ctx.lineTo(ax.X(2),ax.Y(0)); ctx.stroke();
            ax.plot(function(v){ return I(v,d); }, d.col, 2.6);
            var v=sv.value, i=I(v,d); ctx.fillStyle=H.colors.c5; ctx.beginPath(); ctx.arc(ax.X(v),ax.Y(i),6,0,7); ctx.fill();
            // device box & glow
            var bx=560, by=60; ctx.strokeStyle=H.colors.line2; ctx.strokeRect(bx,by,140,200);
            ctx.fillStyle=H.colors.fg; ctx.font='bold 12px system-ui'; ctx.textAlign='center'; ctx.fillText(d.n.length>22?d.n.slice(0,22):d.n,bx+70,by-8);
            ctx.strokeStyle=d.col; ctx.lineWidth=2; ctx.beginPath(); ctx.moveTo(bx+70,by+20); ctx.lineTo(bx+70,by+80); ctx.stroke();
            ctx.fillStyle=d.col; ctx.beginPath(); ctx.moveTo(bx+50,by+80); ctx.lineTo(bx+90,by+80); ctx.lineTo(bx+70,by+110); ctx.closePath(); ctx.fill();
            ctx.beginPath(); ctx.moveTo(bx+50,by+112); ctx.lineTo(bx+90,by+112); ctx.stroke(); if (dev==='zener'){ ctx.beginPath(); ctx.moveTo(bx+50,by+112); ctx.lineTo(bx+44,by+104); ctx.moveTo(bx+90,by+112); ctx.lineTo(bx+96,by+120); ctx.stroke(); }
            ctx.beginPath(); ctx.moveTo(bx+70,by+112); ctx.lineTo(bx+70,by+170); ctx.stroke();
            if ((dev==='led'||dev==='laser') && i>2){ var b=Math.min(1,i/40); if (dev==='laser' && i<15){ b*=0.15; } ctx.globalAlpha=b; ctx.strokeStyle=d.col; ctx.lineWidth=dev==='laser'?4:2; for (var k=0;k<(dev==='laser'?1:3);k++){ ctx.beginPath(); ctx.moveTo(bx+96,by+90+k*10); ctx.lineTo(bx+132,by+(dev==='laser'?90:70+k*20)); ctx.stroke(); } ctx.globalAlpha=1; }
            ctx.font='11px system-ui'; ctx.fillStyle=H.colors.muted; ctx.textAlign='center'; ctx.fillText('anode (+) top',bx+70,by+190);
            var st = i>1?'forward conducting':(d.vz && v<-d.vz?'reverse BREAKDOWN – regulating at '+d.vz+' V':(v<0?'reverse biased – blocks':'below turn-on voltage'));
            if (dev==='laser' && i>1) st += i>15?' – LASING (above threshold ≈ 15 mA)':' – spontaneous emission only (below threshold)';
            ro.innerHTML='<b>'+d.n+'</b>: V = '+v.toFixed(2)+' V → I ≈ <b>'+i.toFixed(1)+' mA</b> ('+st+').<br><span style="color:var(--muted)">Function in telecom: '+d.fn+'</span>';
          }
          draw();
        } },
        formula: '<div class="eq"><span class="e">Zener regulator: <span class="v2">I<sub>R</sub></span> = <span class="frac"><span><span class="v5">V<sub>s</sub></span> − <span class="v1">V<sub>Z</sub></span></span><span>R</span></span></span><span class="e">Photon: E = hf = <span class="frac"><span>hc</span><span>λ</span></span> ≈ E<sub>g</sub></span><span class="e">Transistor: I<sub>C</sub> = β I<sub>B</sub></span></div><table class="crit tblx"><tr><th>Device</th><th>Function / telecom use</th></tr><tr><td><span class="v3">Transistor (BJT/FET)</span></td><td>Amplify RF/audio, switch digital signals, oscillators</td></tr><tr><td><span class="v1">Zener diode</span></td><td>Reference voltage, regulation, line surge protection</td></tr><tr><td><span style="color:#ff6b6b">LED</span></td><td>Indicators, displays, short-haul POF links (incoherent, broad spectrum)</td></tr><tr><td><span class="v6">Laser diode</span></td><td>Long-haul fibre transmitters (coherent, narrow λ, high power into small core)</td></tr></table>',
        trap: '<b>Trap:</b> A zener regulates in <b>reverse</b> bias (breakdown), not forward. LED vs laser: both emit by recombination, but only the laser has stimulated emission in a resonant cavity → coherent, narrow-spectrum light, essential to limit dispersion in single-mode fibre.',
        check: {
          q: 'A 5.1 V zener diode regulates the supply to a modem chip from a 12.0 V source through a 330 Ω series resistor. The chip draws 12 mA.<br>(a) Calculate the current in the series resistor and in the zener diode. (2 marks)<br>(b) A laser diode in the same modem emits at 1550 nm. Calculate the photon energy in eV. (2 marks)',
          marks: 4,
          steps: ['I<sub>R</sub> = (12.0 − 5.1)/330 = 6.9/330 = <b>20.9 mA</b> (0.0209 A)', 'I<sub>Z</sub> = 20.9 − 12 = <b>8.9 mA</b>', 'E = hc/λ = 6.626×10<sup>−34</sup> × 3.00×10<sup>8</sup> / 1550×10<sup>−9</sup> = 1.28×10<sup>−19</sup> J', 'E = 1.28×10<sup>−19</sup> / 1.602×10<sup>−19</sup> = <b>0.80 eV</b>'],
          criteria: [['Correct series-resistor current', 1], ['Correct zener current', 1], ['Correct photon energy in J', 1], ['Correct conversion to eV', 1]]
        }
      },
      { id: 'e4a-t3-6', title: 'Polymers & insulation materials',
        syllabus: 'polymers; insulation materials; describe the uses and applications of polymers in telecommunications',
        intuition: '<p>Polymers are long covalent chains with no free electrons, so they are excellent <b>insulators</b> and easily extruded around wires. For high-frequency cable the key property is the <b>dielectric constant</b> ε<sub>r</sub>: a lower ε<sub>r</sub> (PTFE, foamed PE — part air) means less signal loss and a faster wave, which is why foam dielectrics fill modern coax.</p>',
        visual: { init: function(root, H){
          var W=720,Hh=330,s=H.svg(root,W,Hh); bg(s,W,Hh); var g=H.svgEl(s,'g'); var ctl=H.controls(root);
          var PL={pvc:{n:'PVC',er:3.5,tmax:70,col:'#8a9bb0',note:'Thermoplastic; cheap, flexible, flame-retardant (Cl) but toxic HCl smoke; lossy at RF → building & phone cable jackets.'},
                  pe:{n:'Solid PE (polyethylene)',er:2.25,tmax:75,col:'#e9ecef',note:'Thermoplastic; low loss, water resistant, tough → coax dielectric, outdoor sheaths (carbon black for UV).'},
                  foam:{n:'Foamed (cellular) PE',er:1.5,tmax:75,col:'#cfe3f3',note:'Gas-injected PE ≈ 50% air → very low loss, VF ≈ 0.8 → satellite/TV coax (RG-6), feeders.'},
                  ptfe:{n:'PTFE (Teflon)',er:2.1,tmax:260,col:'#ffd8a8',note:'Fluoropolymer; very low loss, chemically inert, high temperature → microwave & aerospace cable, PCB substrates.'},
                  lszh:{n:'LSZH compound',er:3.0,tmax:90,col:'#b2f2bb',note:'Low-smoke zero-halogen polyolefin → jackets in tunnels, data centres, public buildings (safe evacuation).'}};
          var pk='pe'; H.toggle(ctl,{label:'Polymer',options:[{value:'pvc',label:'PVC'},{value:'pe',label:'PE'},{value:'foam',label:'Foam PE'},{value:'ptfe',label:'PTFE'},{value:'lszh',label:'LSZH'}],value:pk,onChange:function(v){pk=v;draw();}});
          var sD=H.slider(ctl,{label:'Ratio <span class="v2">D/d</span>',min:2,max:6,step:0.05,value:3.5,color:H.colors.c2,onInput:draw});
          var ro=H.readout(root);
          function draw(){
            H.clear(g); var p=PL[pk], rat=sD.value, cx=160, cy=170, Dout=120, din=Dout/rat;
            C(g,cx,cy,Dout/2+18,'#2b3036'); T(g,cx,cy-Dout/2-24,'outer jacket',H.colors.muted,10,'middle');
            C(g,cx,cy,Dout/2+6,'#b87333'); C(g,cx,cy,Dout/2,p.col);
            if (pk==='foam') for (var k=0;k<40;k++){ var a=k*2.4, rr=din/2+4+((k*37)%100)/100*(Dout/2-din/2-8); C(g,cx+rr*Math.cos(a),cy+rr*Math.sin(a),3,'#0f141d'); }
            C(g,cx,cy,din/2,'#c87533');
            H.dimension(H.svgEl(g,'g'),cx-Dout/2,cy+Dout/2+30,cx+Dout/2,cy+Dout/2+30,'D',10);
            T(g,cx,cy+4,'d',BG,12,'middle',700);
            T(g,cx+Dout/2+28,cy-30,'braid/shield (Cu)',H.colors.c2,10); T(g,cx+Dout/2+28,cy,'dielectric: '+p.n,H.colors.c3,11,'start',700);
            var VF=1/Math.sqrt(p.er), Z0=138/Math.sqrt(p.er)*Math.log10(rat), vv=VF*c0;
            var bx=380; T(g,bx,40,p.n,H.colors.fg,15,'start',700);
            var props=[['ε_r (lower = less loss)',p.er,4,H.colors.c4],['Max temp (°C)',p.tmax,260,H.colors.c5],['Velocity factor',VF,1,H.colors.c1]];
            props.forEach(function(q,i){ var y=70+i*36; T(g,bx,y,q[0],H.colors.fg2,11); R(g,bx,y+6,280,14,'#1a2233',null,3); R(g,bx,y+6,280*q[1]/q[2],14,q[3],null,3); T(g,bx+284,y+18,H.fmt(q[1]),q[3],11); });
            wrapText(g,bx,190,p.note,52,H.colors.muted,11,15);
            T(g,bx,280,'Z₀ = '+Z0.toFixed(0)+' Ω  '+(Math.abs(Z0-75)<4?'(≈ 75 Ω TV/sat coax)':(Math.abs(Z0-50)<4?'(≈ 50 Ω RF coax)':'')),H.colors.c2,13,'start',700);
            ro.innerHTML='<span class="v1">v</span> = c/√<span class="v4">ε<sub>r</sub></span> = 3.00×10⁸/√'+p.er+' = <b class="v1">'+H.fmt(vv)+' m/s</b> (VF = '+VF.toFixed(2)+'); Z₀ = (138/√ε<sub>r</sub>) log(<span class="v2">D/d</span>) = <b>'+Z0.toFixed(1)+' Ω</b>';
          }
          draw();
        } },
        formula: '<div class="eq"><span class="e"><span class="v1">v</span> = <span class="frac"><span>c</span><span class="sqrt"><span class="v4">ε<sub>r</sub></span></span></span></span><span class="e">VF = <span class="frac"><span class="v1">v</span><span>c</span></span></span><span class="e">Z<sub>0</sub> ≈ <span class="frac"><span>138</span><span class="sqrt"><span class="v4">ε<sub>r</sub></span></span></span> log<sub>10</sub><span class="frac"><span class="v2">D</span><span class="v2">d</span></span></span></div><table class="crit tblx"><tr><th>Type</th><th>Structure → property</th></tr><tr><td>Thermoplastic (PVC, PE, PTFE)</td><td>Linear/branched chains, weak secondary bonds → re-meltable, extrudable, flexible</td></tr><tr><td>Thermoset (epoxy PCB, phenolic)</td><td>Cross-linked network → rigid, heat-resistant, not re-mouldable</td></tr><tr><td>Elastomer (silicone, EPDM)</td><td>Lightly cross-linked → seals, grommets, gaskets in enclosures</td></tr></table>',
        trap: '<b>Trap:</b> A good insulator for mains (PVC) is not automatically good for high-frequency signals — RF needs <b>low dielectric constant and low dielectric loss</b>. Also don’t call PE a thermoset: it re-melts, which is why it can be extruded.',
        check: {
          q: 'A 100 m coaxial cable uses solid polyethylene dielectric (ε<sub>r</sub> = 2.25). An upgrade replaces it with foamed PE (ε<sub>r</sub> = 1.50).<br>(a) Calculate the signal propagation time along the solid-PE cable. (2 marks)<br>(b) Calculate the velocity factor of the foamed cable and explain one advantage of foamed PE. (2 marks)',
          marks: 4,
          steps: ['v = c/√ε<sub>r</sub> = 3.00×10<sup>8</sup>/√2.25 = 2.00×10<sup>8</sup> m s<sup>−1</sup>', 't = 100 / 2.00×10<sup>8</sup> = <b>5.0×10<sup>−7</sup> s (0.50 μs)</b>', 'VF = 1/√1.50 = <b>0.82</b>', 'The gas cells lower ε<sub>r</sub> and dielectric loss, so attenuation per metre is lower (stronger signal at the receiver) and the cable is lighter/cheaper.'],
          criteria: [['Correct wave speed', 1], ['Correct time with unit', 1], ['Correct velocity factor', 1], ['Explains advantage linked to lower ε<sub>r</sub>/loss', 1]]
        }
      },
      { id: 'e4a-t3-7', title: 'Fibre optics: total internal reflection',
        syllabus: 'fibre optics — materials; describe the uses and applications of fibre optics in telecommunications; select and justify materials',
        intuition: '<p>An optical fibre is a glass <b>core</b> surrounded by <b>cladding</b> of slightly lower refractive index. Light hitting the boundary at more than the <b>critical angle</b> is totally reflected, so it zig-zags along kilometres of fibre with tiny loss. Light entering too steeply refracts out into the cladding and is lost — this sets the fibre’s acceptance cone (numerical aperture).</p>',
        visual: { init: function(root, H){
          var W=720,Hh=320,s=H.svg(root,W,Hh); bg(s,W,Hh); var g=H.svgEl(s,'g'); var ctl=H.controls(root);
          var sth=H.slider(ctl,{label:'Angle of incidence <span class="v1">θ<sub>1</sub></span>',min:60,max:89,step:0.5,value:84,unit:'°',color:H.colors.c1,onInput:draw});
          var sn1=H.slider(ctl,{label:'Core <span class="v3">n<sub>1</sub></span>',min:1.44,max:1.55,step:0.005,value:1.48,color:H.colors.c3,fmt:function(v){return v.toFixed(3);},onInput:draw});
          var sn2=H.slider(ctl,{label:'Cladding <span class="v4">n<sub>2</sub></span>',min:1.40,max:1.47,step:0.005,value:1.46,color:H.colors.c4,fmt:function(v){return v.toFixed(3);},onInput:draw});
          var ro=H.readout(root);
          function draw(){
            H.clear(g); var n1=sn1.value, n2=Math.min(sn2.value,n1-0.001), th=sth.value*Math.PI/180, thc=Math.asin(n2/n1);
            var top=120, bot=200;
            R(g,20,60,680,60,'rgba(247,131,172,.10)'); R(g,20,200,680,60,'rgba(247,131,172,.10)'); R(g,20,top,680,bot-top,'rgba(99,230,190,.12)');
            L(g,20,top,700,top,H.colors.c4,1.5); L(g,20,bot,700,bot,H.colors.c4,1.5);
            T(g,28,78,'cladding n₂ = '+n2.toFixed(3),H.colors.c4,11); T(g,28,140,'core n₁ = '+n1.toFixed(3),H.colors.c3,11); T(g,28,252,'cladding',H.colors.c4,11);
            var tir= th>thc, slope=1/Math.tan(th); // dy per dx
            var x=60, y=(top+bot)/2, dir=-1, pts=[[x,y]], hit=null;
            for (var k=0;k<40 && x<700;k++){ var ty= dir<0?top:bot; var dxx=Math.abs(ty-y)/slope; var nx=x+dxx; if (nx>700){ pts.push([700,y+dir*(700-x)*slope]); break; } x=nx; y=ty; pts.push([x,y]); if (!tir){ hit=[x,y]; break; } dir=-dir; }
            var d='M'+pts.map(function(p){return p[0].toFixed(1)+','+p[1].toFixed(1);}).join(' L');
            P(g,d,H.colors.c5,2.4);
            var first = pts[1];
            if (first){ // normal & angle at first hit
              L(g,first[0],first[1]-40,first[0],first[1]+45,H.colors.muted,1,'4 3');
              var a0=Math.PI/2, r=34; P(g,'M'+first[0]+','+(first[1]+r)+' A'+r+','+r+' 0 0 0 '+(first[0]-r*Math.sin(th))+','+(first[1]+r*Math.cos(th)),H.colors.c1,1.6);
              T(g,first[0]-46,first[1]+52,'θ₁ = '+sth.value.toFixed(1)+'°',H.colors.c1,12,'end',700);
            }
            if (hit){ var s2=n1*Math.sin(th)/n2; var th2=Math.asin(Math.min(1,s2)); P(g,'M'+hit[0]+','+hit[1]+' L'+(hit[0]+60*Math.sin(th2))+','+(hit[1]-60*Math.cos(th2)),H.colors.c2,2.4); T(g,hit[0]+66*Math.sin(th2),hit[1]-62*Math.cos(th2),'refracted out (θ₂ = '+(th2*180/Math.PI).toFixed(1)+'°) — LOST',H.colors.c2,11); P(g,'M'+hit[0]+','+hit[1]+' L'+(hit[0]+120*Math.sin(th))+','+(hit[1]+120*Math.cos(th)),H.colors.c5,1,null,'3 3'); }
            var NA=Math.sqrt(n1*n1-n2*n2), acc=Math.asin(Math.min(1,NA))*180/Math.PI;
            T(g,360,30,tir?'TOTAL INTERNAL REFLECTION (θ₁ > θc)':'θ₁ < θc → light escapes into cladding',tir?H.colors.good:H.colors.bad,14,'middle',800);
            T(g,360,296,'θc = '+(thc*180/Math.PI).toFixed(1)+'°   NA = '+NA.toFixed(3)+'   acceptance half-angle = '+acc.toFixed(1)+'°',H.colors.fg2,12,'middle');
            ro.innerHTML='sin <span class="v6">θ<sub>c</sub></span> = <span class="v4">n<sub>2</sub></span>/<span class="v3">n<sub>1</sub></span> = '+n2.toFixed(3)+'/'+n1.toFixed(3)+' → <b class="v6">θ<sub>c</sub> = '+(thc*180/Math.PI).toFixed(2)+'°</b>. With <span class="v1">θ<sub>1</sub></span> = '+sth.value.toFixed(1)+'°: '+(tir?'<b style="color:var(--good)">TIR – guided</b>':'<b style="color:var(--bad)">refracts out</b>');
          }
          draw();
        } },
        formula: '<div class="eq"><span class="e"><span class="v3">n<sub>1</sub></span> sin <span class="v1">θ<sub>1</sub></span> = <span class="v4">n<sub>2</sub></span> sin θ<sub>2</sub></span><span class="e">sin <span class="v6">θ<sub>c</sub></span> = <span class="frac"><span class="v4">n<sub>2</sub></span><span class="v3">n<sub>1</sub></span></span></span><span class="e">NA = sin θ<sub>a</sub> = <span class="sqrt"><span><span class="v3">n<sub>1</sub></span><sup>2</sup> − <span class="v4">n<sub>2</sub></span><sup>2</sup></span></span></span></div><ul class="vars"><li><b class="v3">n<sub>1</sub></b> core index (higher; GeO<sub>2</sub>-doped silica)</li><li><b class="v4">n<sub>2</sub></b> cladding index (pure silica)</li><li><b class="v1">θ<sub>1</sub></b> angle to the normal at core–cladding boundary</li><li><b class="v6">θ<sub>c</sub></b> critical angle</li></ul>',
        trap: '<b>Trap:</b> TIR needs light travelling from <b>higher to lower</b> index (core n<sub>1</sub> &gt; cladding n<sub>2</sub>) AND θ<sub>1</sub> &gt; θ<sub>c</sub>, measured from the <b>normal</b>, not the fibre axis. The cladding is not a mirror coating — it is glass.',
        check: {
          q: 'A step-index fibre has a core index of 1.48 and cladding index of 1.46.<br>(a) Calculate the critical angle at the core–cladding boundary. (1 mark)<br>(b) Calculate the numerical aperture and acceptance half-angle in air. (2 marks)<br>(c) Justify the use of high-purity silica glass rather than copper for a 50 km trunk link. (1 mark)',
          marks: 4,
          steps: ['sin θ<sub>c</sub> = 1.46/1.48 = 0.9865 → <b>θ<sub>c</sub> = 80.6°</b>', 'NA = √(1.48² − 1.46²) = √(2.1904 − 2.1316) = √0.0588 = <b>0.24</b> (0.242)', 'θ<sub>a</sub> = sin<sup>−1</sup>(0.242) = <b>14.0°</b>', '(c) Ultra-pure silica has extremely low attenuation (≈0.2 dB/km) and enormous bandwidth, is immune to electromagnetic interference and is lighter — so far fewer repeaters are needed than for copper.'],
          criteria: [['Correct critical angle', 1], ['Correct NA', 1], ['Correct acceptance angle', 1], ['Justifies silica with property → performance link', 1]]
        }
      },
      { id: 'e4a-t3-8', title: 'Fibre types: step, graded index, single-mode',
        syllabus: 'fibre optics — types and applications; materials',
        intuition: '<p>In a wide <b>step-index multimode</b> core, steep rays travel further than axial rays, so a sharp pulse smears out (<b>modal dispersion</b>) and limits the data rate. <b>Graded-index</b> fibre lowers the index toward the edge so outer rays travel faster and catch up. <b>Single-mode</b> fibre has a core only ~9 μm wide, so just one path exists — the choice for long-haul, high-speed links.</p>',
        visual: { init: function(root, H){
          var cv=H.canvas(root,720,330); var ctl=H.controls(root);
          var typ='step'; H.toggle(ctl,{label:'Fibre',options:[{value:'step',label:'Step-index MM'},{value:'graded',label:'Graded-index MM'},{value:'single',label:'Single-mode'}],value:typ,onChange:function(v){typ=v;}});
          var sL=H.slider(ctl,{label:'Length <span class="v2">L</span>',min:0.1,max:10,step:0.1,value:1,unit:'km',color:H.colors.c2});
          var ro=H.readout(root); var tt=0; var n1=1.48, n2=1.46;
          function draw(){
            cv.clear(); var ctx=cv.ctx, L0=sL.value*1000;
            var cy=130, half= typ==='single'?12:60, x0=130, x1=560;
            // index profile
            ctx.strokeStyle=H.colors.line2; ctx.strokeRect(20,cy-90,90,180); ctx.fillStyle=H.colors.muted; ctx.font='11px system-ui'; ctx.textAlign='center'; ctx.fillText('index profile n(r)',65,cy+108);
            ctx.strokeStyle=H.colors.c3; ctx.lineWidth=2; ctx.beginPath();
            for (var r=-85;r<=85;r++){ var nn; var rr=Math.abs(r); if (typ==='graded') nn= rr<60? n2+(n1-n2)*(1-Math.pow(rr/60,2)) : n2; else nn= rr<half? n1 : n2; var px=30+(nn-1.455)/(0.03)*70; if (r===-85) ctx.moveTo(px,cy+r); else ctx.lineTo(px,cy+r); }
            ctx.stroke();
            // fibre
            ctx.fillStyle='rgba(247,131,172,.12)'; ctx.fillRect(x0,cy-90,x1-x0,180);
            if (typ==='graded'){ for (var b=60;b>0;b-=6){ ctx.fillStyle='rgba(99,230,190,'+(0.03+0.04*(1-b/60))+')'; ctx.fillRect(x0,cy-b,x1-x0,2*b); } } else { ctx.fillStyle='rgba(99,230,190,.15)'; ctx.fillRect(x0,cy-half,x1-x0,2*half); }
            // rays
            var rays = typ==='single'?[0]:[0,0.5,1];
            var cols=[H.colors.c1,H.colors.c5,H.colors.c2];
            rays.forEach(function(a,k){ ctx.strokeStyle=cols[k]; ctx.lineWidth=2; ctx.beginPath(); var per=typ==='graded'?150:(a?140/a:1e9); for (var x=x0;x<=x1;x+=2){ var u=(x-x0); var y; if (typ==='graded'){ y=cy - a*55*Math.sin(2*Math.PI*u/per); } else if (a===0) y=cy; else { var ph=(u/per)%1; var tri= ph<0.5? ph*4-1 : 3-ph*4; y=cy - tri*(half-2)*(a?1:0); } if (x===x0) ctx.moveTo(x,y); else ctx.lineTo(x,y); } ctx.stroke(); });
            // pulses
            var dt = typ==='step'? L0*n1*(n1-n2)/(c0*n2) : (typ==='graded'? L0*n1*Math.pow((n1-n2)/n1,2)/(8*c0) : 0);
            var spread = typ==='step'?Math.min(60,6+dt*1e9*0.8):(typ==='graded'?Math.min(60,6+dt*1e9*25):6);
            function pulse(xc,w,col,lab){ ctx.strokeStyle=col; ctx.lineWidth=2; ctx.beginPath(); for (var x=xc-70;x<=xc+70;x++){ var y=290-50*Math.exp(-Math.pow((x-xc)/w,2))*(6/w); if (x===xc-70) ctx.moveTo(x,y); else ctx.lineTo(x,y);} ctx.stroke(); ctx.fillStyle=H.colors.fg2; ctx.textAlign='center'; ctx.fillText(lab,xc,318); }
            pulse(200,6,H.colors.c3,'input pulse'); pulse(470,spread,typ==='single'?H.colors.c3:H.colors.c2,'output pulse');
            ctx.fillStyle=H.colors.fg; ctx.font='bold 13px system-ui'; ctx.textAlign='left';
            var nm= typ==='step'?'Step-index multimode (core 50–100 μm+)':(typ==='graded'?'Graded-index multimode (core 50/62.5 μm)':'Single-mode (core ≈ 9 μm)'); ctx.fillText(nm,x0,24);
            ctx.font='11px system-ui'; ctx.fillStyle=H.colors.muted; var uses= typ==='step'?'Short links, sensors, PMMA plastic fibre (POF), illumination; LED source':(typ==='graded'?'LANs, data centres, campus backbones (< 2 km); 850 nm VCSEL':'NBN trunks, submarine & long-haul, 5G backhaul; 1310/1550 nm laser');
            ctx.fillText('Uses: '+uses, 580-10>0?575:575, 60);
            var tb = dt>0? 1/(2*dt):Infinity;
            ro.innerHTML = '<b>Uses:</b> '+uses+'<br>' + (typ==='single'?'Single-mode: only one path → <b>no modal dispersion</b>; limit set by chromatic dispersion (narrow-linewidth lasers) → 100s of Gbit/s over 100s of km.':'Modal delay Δt ≈ '+(typ==='step'?'<span class="v2">L</span>n₁(n₁−n₂)/(c n₂)':'<span class="v2">L</span>n₁Δ²/(8c)')+' = <b class="v2">'+H.fmt(dt*1e9)+' ns</b> over '+sL.value.toFixed(1)+' km → max bit rate ≈ 1/(2Δt) ≈ <b>'+H.fmt(tb/1e6)+' Mbit/s</b>');
          }
          H.loop(root,thr(function(t,dt){ tt+=dt; draw(); }));
          draw();
          H.caption(root,'Materials: core = silica (SiO₂) doped with GeO₂ to raise n; cladding = pure silica (125 μm); UV-cured acrylate buffer (250 μm); aramid (Kevlar) strength members & PE/LSZH jacket. Plastic optical fibre: PMMA core, fluoropolymer cladding.');
        } },
        formula: '<div class="eq"><span class="e">Step-index: Δt ≈ <span class="frac"><span><span class="v2">L</span> <span class="v3">n<sub>1</sub></span>(<span class="v3">n<sub>1</sub></span> − <span class="v4">n<sub>2</sub></span>)</span><span>c <span class="v4">n<sub>2</sub></span></span></span></span><span class="e">max bit rate ≈ <span class="frac"><span>1</span><span>2Δt</span></span></span></div><table class="crit tblx"><tr><th>Type</th><th>Core</th><th>Source / use</th></tr><tr><td>Step-index MM</td><td>50–1000 μm, uniform n<sub>1</sub></td><td>LED; short, cheap, POF</td></tr><tr><td>Graded-index MM</td><td>50/62.5 μm, parabolic n(r)</td><td>VCSEL; LAN, data centre</td></tr><tr><td>Single-mode</td><td>≈ 9 μm</td><td>Laser; long-haul, NBN, undersea</td></tr></table>',
        trap: '<b>Trap:</b> In graded-index fibre the outer rays travel a <b>longer path but faster</b> (lower n → higher v = c/n), so they arrive together — it is not that they “bend less”. Single-mode is not “one wavelength”; it is one propagation <i>path (mode)</i>.',
        check: {
          q: 'A 1.0 km step-index multimode fibre has n<sub>1</sub> = 1.48 and n<sub>2</sub> = 1.46.<br>(a) Calculate the modal dispersion Δt = Ln<sub>1</sub>(n<sub>1</sub> − n<sub>2</sub>)/(cn<sub>2</sub>). (2 marks)<br>(b) Estimate the maximum bit rate and justify a better fibre type for a 20 km NBN link. (2 marks)',
          marks: 4,
          steps: ['Δt = 1000 × 1.48 × 0.02 / (3.00×10<sup>8</sup> × 1.46)', 'Δt = 29.6 / 4.38×10<sup>8</sup> = <b>6.8×10<sup>−8</sup> s (68 ns)</b>', 'Max bit rate ≈ 1/(2Δt) = 1/(1.35×10<sup>−7</sup>) ≈ <b>7.4 Mbit/s</b> — far too low for broadband over 20 km.', 'Single-mode fibre (≈ 9 μm core) supports only one mode, eliminating modal dispersion, and with low loss at 1310/1550 nm gives Gbit/s over 20 km+.'],
          criteria: [['Correct substitution', 1], ['Correct Δt with unit', 1], ['Correct bit-rate estimate', 1], ['Justifies single-mode fibre', 1]]
        }
      }
      ]
    }
    ]
  });
})();
;
(function(){
  var TAU = Math.PI*2;
  /* ---------- shared helpers for e4b ---------- */
  function panel(ctx, x, y, w, h, label, H){
    ctx.save();
    ctx.strokeStyle = H.colors.grid; ctx.lineWidth = 1;
    ctx.strokeRect(x+0.5, y+0.5, w, h);
    ctx.beginPath(); ctx.moveTo(x, y+h/2); ctx.lineTo(x+w, y+h/2); ctx.stroke();
    if (label){ ctx.fillStyle = H.colors.fg2; ctx.font = '12px system-ui,sans-serif'; ctx.textAlign='left'; ctx.fillText(label, x+6, y+14); }
    ctx.restore();
  }
  /* plot f(u) for u in [0,1], values scaled so +/-ymax fills the panel */
  function trace(ctx, x, y, w, h, f, color, lw, ymax, n, dash){
    n = n || 900; ymax = ymax || 1;
    ctx.save(); ctx.strokeStyle = color; ctx.lineWidth = lw||1.8; if (dash) ctx.setLineDash(dash);
    ctx.beginPath();
    for (var i=0;i<=n;i++){ var u=i/n, v=f(u); var px = x+u*w, py = y+h/2 - v/ymax*(h/2-6); if (i===0) ctx.moveTo(px,py); else ctx.lineTo(px,py); }
    ctx.stroke(); ctx.restore();
  }
  function txt(ctx, s, x, y, color, size, align, bold){
    ctx.save(); ctx.fillStyle = color; ctx.font = (bold?'600 ':'')+(size||12)+'px system-ui,sans-serif'; ctx.textAlign = align||'left'; ctx.fillText(s, x, y); ctx.restore();
  }
  function stxt(g, H, x, y, s, color, size, anchor, weight){
    return H.svgEl(g,'text',{x:x,y:y,fill:color||H.colors.fg2,'font-size':size||12,'text-anchor':anchor||'start','font-weight':weight||400}, s);
  }
  function box(g, H, x, y, w, h, label, color, fill){
    H.svgEl(g,'rect',{x:x,y:y,width:w,height:h,rx:6,fill:fill||'#141c2a',stroke:color||H.colors.line2,'stroke-width':1.6});
    if (label!=null){ var lines = String(label).split('\n'); lines.forEach(function(L,i){ stxt(g,H,x+w/2,y+h/2+4+(i-(lines.length-1)/2)*14,L,H.colors.fg,12,'middle'); }); }
  }
  var CAP = 270;
  function SV(H, root, w, h){ var s = H.svg(root, w, h); s.style.maxHeight = Math.min(CAP, h*1.4)+'px'; s.style.display='block'; s.style.margin='0 auto'; return s; }
  function CV(H, root, w, h){ var c = H.canvas(root, w, h); var e = c.canvas; e.style.width='auto'; e.style.height='auto'; e.style.maxWidth='100%'; e.style.maxHeight=CAP+'px'; e.style.display='block'; e.style.margin='0 auto'; return c; }
  function log10(x){ return Math.log(x)/Math.LN10; }
  function rnd(x){ return Math.round(x); }

  /* ===================== TOPIC 1 ===================== */
  var t1 = { id:'e4b-t1', title:'Telecommunication systems & modulation',
    iq:'Focus: Engineering electricity/electronics — analogue and digital systems, modulation/demodulation, radio and digital TV transmission, fixed and mobile telephony.',
    points:[] };

  /* ---- 1. Analogue vs digital ---- */
  t1.points.push({
    id:'e4b-t1-1', title:'Analogue vs digital systems',
    syllabus:'telecommunications including analogue and digital systems',
    intuition:'<p>An analogue signal is a continuously varying copy of the original (voltage mirrors sound pressure), so every bit of noise picked up along the way stays in it and is amplified by each repeater. A digital signal only has to be read as 1 or 0, so a regenerator can strip the noise and re-send a perfect pulse train.</p>',
    visual:{ init:function(root,H){
      var cv = CV(H,root, 720, 360), ctx = cv.ctx;
      var c = H.controls(root);
      var sN = H.slider(c,{label:'Noise per link (<span class="v2">P<sub>n</sub></span>)',min:0,max:0.5,step:0.01,value:0.15,color:H.colors.c2,onInput:draw});
      var sK = H.slider(c,{label:'Number of repeater links',min:1,max:8,step:1,value:3,onInput:draw});
      var tg = H.toggle(c,{label:'Digital receiver',options:[{value:1,label:'Regenerate'},{value:0,label:'Amplify only'}],value:1,onChange:draw});
      var ro = H.readout(root);
      var bits = [1,0,1,1,0,0,1,0,1,1,1,0,0,1,0,1];
      var noise = []; for (var i=0;i<1200;i++) noise.push(Math.sin(i*12.9898)*43758.5453 % 1);
      function nz(i){ return noise[i%noise.length]; }
      function draw(){
        cv.clear(); var N = sN.value, k = sK.value, tot = N*Math.sqrt(k);
        var sig = function(u){ return 0.6*Math.sin(TAU*2*u)+0.3*Math.sin(TAU*5*u); };
        panel(ctx,20,20,330,150,'Analogue in',H); trace(ctx,20,20,330,150,sig,H.colors.c1,2,1.3);
        panel(ctx,370,20,330,150,'Analogue out after '+k+' link(s)',H);
        trace(ctx,370,20,330,150,function(u){ return sig(u)+tot*nz(Math.floor(u*900)); },H.colors.c1,1.4,1.3);
        trace(ctx,370,20,330,150,sig,'rgba(255,255,255,0.25)',1,1.3,300,[4,4]);
        var dig = function(u){ return bits[Math.min(15,Math.floor(u*16))]? 0.8:-0.8; };
        panel(ctx,20,190,330,150,'Digital in',H); trace(ctx,20,190,330,150,dig,H.colors.c3,2,1.3);
        var regen = tg.value===1;
        var errors = 0;
        var rx = function(u){ var v = dig(u)+tot*1.6*nz(Math.floor(u*900)+7); return v; };
        for (var b=0;b<16;b++){ var mid = rx((b+0.5)/16); if ((mid>0?1:0)!==bits[b]) errors++; }
        panel(ctx,370,190,330,150,regen?'Digital out (regenerated)':'Digital out (amplified, noisy)',H);
        if (regen){
          trace(ctx,370,190,330,150,function(u){ var b=Math.min(15,Math.floor(u*16)); return rx((b+0.5)/16)>0?0.8:-0.8; },H.colors.c3,2,1.3);
          trace(ctx,370,190,330,150,rx,'rgba(255,255,255,0.18)',1,1.3);
        } else trace(ctx,370,190,330,150,rx,H.colors.c3,1.4,1.3);
        ctx.save(); ctx.setLineDash([3,3]); ctx.strokeStyle=H.colors.c5; ctx.beginPath(); ctx.moveTo(370,265); ctx.lineTo(700,265); ctx.stroke(); ctx.restore();
        txt(ctx,'decision threshold',696,260,H.colors.c5,11,'right');
        var snr = tot>0 ? 10*log10(0.5/(tot*tot/3)) : Infinity;
        ro.innerHTML = 'Accumulated noise (rms est.) ∝ √links → '+H.fmt(tot)+'   |   Analogue S/N ≈ <b>'+(isFinite(snr)?H.fmt(snr)+' dB':'∞')+'</b>\nDigital bit errors after decision: <b>'+(regen?errors:'n/a (noise kept)')+'</b> / 16  — '+(regen&&errors===0?'perfect copy restored':'');
      }
      draw();
    }},
    formula:'<div class="eq"><span class="e">S/N (dB) = 10 log<span class="frac"><span><span class="v1">P<sub>s</sub></span></span><span><span class="v2">P<sub>n</sub></span></span></span></span><span class="e">bit rate = samples/s × bits/sample</span></div><ul class="vars"><li><b class="v1">P<sub>s</sub></b> signal power (W)</li><li><b class="v2">P<sub>n</sub></b> noise power (W)</li><li><b class="v3">1/0</b> digital levels — regenerated at each repeater</li></ul><table style="width:100%;border-collapse:collapse;font-size:13px;margin-top:8px;line-height:1.4"><tr><th style="border:1px solid #2a3850;padding:4px 8px;text-align:left;background:#121a27;color:#c9d4e5">Analogue</th><th style="border:1px solid #2a3850;padding:4px 8px;text-align:left;background:#121a27;color:#c9d4e5">Digital</th></tr><tr><td style="border:1px solid #2a3850;padding:4px 8px;vertical-align:top">Continuous values; noise cumulative</td><td style="border:1px solid #2a3850;padding:4px 8px;vertical-align:top">Discrete 1/0; regenerated, error correction, encryption</td></tr><tr><td style="border:1px solid #2a3850;padding:4px 8px;vertical-align:top">Simple, low bandwidth per channel</td><td style="border:1px solid #2a3850;padding:4px 8px;vertical-align:top">Compression + multiplexing → more channels per bandwidth</td></tr></table>',
    trap:'<b>Trap:</b> Digital is not “noise-free” — noise is still picked up; the advantage is that it can be <i>regenerated</i> before it crosses the decision threshold. Saying “digital has no noise” loses the mark.',
    check:{ q:'A telephone line carries a signal power of 2.0 mW with a noise power of 5.0 µW. (a) Calculate the signal-to-noise ratio in dB. (b) Explain why a digital link of the same S/N can deliver an error-free copy over many repeaters while an analogue link degrades. (4 marks)', marks:4,
      steps:['S/N = P<sub>s</sub>/P<sub>n</sub> = 2.0×10⁻³ / 5.0×10⁻⁶ = 400','S/N (dB) = 10 log(400) = <b>26 dB</b>','Analogue: each repeater amplifies signal <i>and</i> noise, so noise accumulates link by link.','Digital: each repeater only decides 1 or 0 against a threshold and re-transmits clean pulses, so noise is removed (provided it does not exceed the threshold); error-checking codes correct remaining errors.'],
      criteria:[['Correct ratio and dB value with unit',2],['Explains noise accumulation in analogue repeaters',1],['Explains regeneration/threshold decision in digital',1]] }
  });

  /* ---- 2. AM ---- */
  t1.points.push({
    id:'e4b-t1-2', title:'Amplitude modulation (AM) & demodulation',
    syllabus:'describe the basic concepts and application of modulation/demodulation in telecommunications (AM)',
    intuition:'<p>Audio frequencies are too low to radiate from a practical antenna, so the message is “carried” on a high-frequency carrier. In AM the carrier’s <i>amplitude</i> follows the message; the receiver rectifies and filters to recover the envelope (demodulation).</p>',
    visual:{ init:function(root,H){
      var cv = CV(H,root, 720, 400), ctx = cv.ctx;
      var c = H.controls(root);
      var sfc = H.slider(c,{label:'Carrier <span class="v1">f<sub>c</sub></span>',min:10,max:40,step:1,value:20,unit:'kHz',color:H.colors.c1,onInput:draw});
      var sfm = H.slider(c,{label:'Message <span class="v2">f<sub>m</sub></span>',min:0.5,max:4,step:0.1,value:1.5,unit:'kHz',color:H.colors.c2,onInput:draw});
      var sm = H.slider(c,{label:'Modulation index <span class="v3">m</span>',min:0,max:1.5,step:0.05,value:0.6,color:H.colors.c3,onInput:draw});
      var tg = H.toggle(c,{label:'Show',options:[{value:0,label:'Envelope'},{value:1,label:'Demodulated'}],value:0,onChange:draw});
      var ro = H.readout(root);
      var T = 2; /* ms window */
      function draw(){
        cv.clear(); var fc=sfc.value, fm=sfm.value, m=sm.value;
        var msg = function(u){ return Math.cos(TAU*fm*u*T); };
        var am = function(u){ return (1+m*msg(u))*Math.cos(TAU*fc*u*T); };
        panel(ctx,20,10,500,90,'Message (audio) v_m',H); trace(ctx,20,10,500,90,msg,H.colors.c2,2,1.2);
        panel(ctx,20,110,500,170,'AM wave  v = V_c[1 + m cos(2πf_m t)] cos(2πf_c t)',H);
        var ym = 1+Math.max(1,m);
        trace(ctx,20,110,500,170,am,H.colors.c1,1.2,ym,1600);
        if (tg.value===0){
          trace(ctx,20,110,500,170,function(u){ return 1+m*msg(u); },H.colors.c3,1.6,ym,300,[5,4]);
          trace(ctx,20,110,500,170,function(u){ return -(1+m*msg(u)); },H.colors.c3,1.6,ym,300,[5,4]);
        } else {
          trace(ctx,20,110,500,170,function(u){ return Math.max(0,am(u)); },'rgba(120,200,255,0.5)',1,ym,1600);
          trace(ctx,20,110,500,170,function(u){ return Math.abs(1+m*msg(u)); },H.colors.c3,2.2,ym,300);
        }
        if (m>1) txt(ctx,'OVER-MODULATION (m > 1): envelope crosses zero → distortion',30,272,H.colors.bad,12,'left',true);
        /* spectrum */
        var x0=545,y0=260,w=160;
        ctx.save(); ctx.strokeStyle=H.colors.line2; ctx.beginPath(); ctx.moveTo(x0,y0); ctx.lineTo(x0+w,y0); ctx.stroke(); ctx.restore();
        txt(ctx,'Spectrum',x0,24,H.colors.fg2,12);
        var F = function(f){ return x0 + (f-(fc-6))/12*w; };
        function line(f,a,col,lab){ var x=F(f); ctx.save(); ctx.strokeStyle=col; ctx.lineWidth=3; ctx.beginPath(); ctx.moveTo(x,y0); ctx.lineTo(x,y0-a*180); ctx.stroke(); ctx.restore(); txt(ctx,lab,x,y0+14,col,10,'center'); }
        line(fc,1,H.colors.c1,'f_c'); line(fc-fm,m/2,H.colors.c2,'LSB'); line(fc+fm,m/2,H.colors.c2,'USB');
        H.ctxArrow(ctx,F(fc),y0+26,F(fc+fm),y0+26,H.colors.c5,1.5,7); H.ctxArrow(ctx,F(fc),y0+26,F(fc-fm),y0+26,H.colors.c5,1.5,7);
        txt(ctx,'BW = 2f_m = '+H.fmt(2*fm)+' kHz',x0+w/2,y0+46,H.colors.c5,12,'center');
        txt(ctx,'time window = '+T+' ms',20,298,H.colors.muted,11);
        /* block diagram demod */
        var by=320; var labels=['Antenna','RF amp','Detector (diode)','Low-pass filter','Audio amp'];
        labels.forEach(function(L,i){ var bx=20+i*140; ctx.save(); ctx.strokeStyle=H.colors.line2; ctx.strokeRect(bx,by,118,36); ctx.restore(); txt(ctx,L,bx+59,by+22,H.colors.fg,11,'center'); if(i<4) H.ctxArrow(ctx,bx+118,by+18,bx+140,by+18,H.colors.fg2,1.5,7); });
        txt(ctx,'Envelope detector: diode rectifies, RC filter removes f_c ripple → recovers message',20,392,H.colors.muted,11);
        var Vmax=1+m, Vmin=Math.abs(1-m);
        ro.innerHTML='Sidebands: <b>'+H.fmt(fc-fm)+'</b> kHz and <b>'+H.fmt(fc+fm)+'</b> kHz   Bandwidth = 2f_m = <b>'+H.fmt(2*fm)+' kHz</b>\nV_max = '+H.fmt(Vmax)+' V_c, V_min = '+H.fmt(Vmin)+' V_c  → m = (V_max−V_min)/(V_max+V_min) = '+(m<=1?H.fmt(m):'>1 (over-modulated)')+'\nPower in sidebands = m²/(2+m²) of total = '+H.fmt(100*m*m/(2+m*m))+' %';
      }
      draw();
    }},
    formula:'<div class="eq"><span class="e"><span class="v3">m</span> = <span class="frac"><span>V<sub>max</sub> − V<sub>min</sub></span><span>V<sub>max</sub> + V<sub>min</sub></span></span></span><span class="e">sidebands = <span class="v1">f<sub>c</sub></span> ± <span class="v2">f<sub>m</sub></span></span><span class="e">BW = 2<span class="v2">f<sub>m(max)</sub></span></span></div><ul class="vars"><li><b class="v1">f<sub>c</sub></b> carrier frequency (Hz)</li><li><b class="v2">f<sub>m</sub></b> message (modulating) frequency (Hz)</li><li><b class="v3">m</b> modulation index (0–1; &gt;1 = over-modulation)</li></ul>',
    trap:'<b>Trap:</b> AM bandwidth is <b>2 × the highest audio frequency</b>, not f<sub>c</sub> ± something “wide”. And the information lives in the <i>sidebands</i> — the carrier itself carries no information (but takes most of the power).',
    check:{ q:'An AM broadcast station has a carrier of 702 kHz and transmits audio up to 4.5 kHz. On an oscilloscope the modulated envelope has V<sub>max</sub> = 12 V and V<sub>min</sub> = 4.0 V. (a) State the frequency range occupied. (b) Calculate the bandwidth. (c) Calculate the modulation index. (4 marks)', marks:4,
      steps:['Sidebands: f<sub>c</sub> ± f<sub>m</sub> = 702 ± 4.5 kHz → occupies <b>697.5 kHz to 706.5 kHz</b>','BW = 2f<sub>m</sub> = 2 × 4.5 = <b>9.0 kHz</b> (matches Australian 9 kHz AM channel spacing)','m = (V<sub>max</sub> − V<sub>min</sub>)/(V<sub>max</sub> + V<sub>min</sub>) = (12 − 4.0)/(12 + 4.0) = 8.0/16 = <b>0.50</b> (50 % modulation)'],
      criteria:[['Correct upper and lower frequency limits',1],['Correct bandwidth with unit',1],['Correct formula for m',1],['Correct value of m',1]] }
  });

  /* ---- 3. FM ---- */
  t1.points.push({
    id:'e4b-t1-3', title:'Frequency modulation (FM)',
    syllabus:'describe the basic concepts and application of modulation/demodulation in telecommunications (FM)',
    intuition:'<p>In FM the carrier amplitude stays constant and its <i>frequency</i> swings above and below f<sub>c</sub> in step with the message voltage. Because noise mostly disturbs amplitude, a limiter in the receiver clips it off — FM sounds cleaner than AM but needs much more bandwidth.</p>',
    visual:{ init:function(root,H){
      var cv = CV(H,root, 720, 380), ctx = cv.ctx;
      var c = H.controls(root);
      var sfc = H.slider(c,{label:'Carrier <span class="v1">f<sub>c</sub></span>',min:10,max:30,step:1,value:16,unit:'kHz',color:H.colors.c1,onInput:draw});
      var sfm = H.slider(c,{label:'Message <span class="v2">f<sub>m</sub></span>',min:0.5,max:3,step:0.1,value:1,unit:'kHz',color:H.colors.c2,onInput:draw});
      var sb = H.slider(c,{label:'Modulation index <span class="v3">β</span> = Δf/f<sub>m</sub>',min:0,max:10,step:0.1,value:5,color:H.colors.c3,onInput:draw});
      var ro = H.readout(root);
      var T=2;
      function draw(){
        cv.clear(); var fc=sfc.value, fm=sfm.value, b=sb.value, df=b*fm;
        var msg=function(u){ return Math.sin(TAU*fm*u*T); };
        panel(ctx,20,10,680,90,'Message v_m',H); trace(ctx,20,10,680,90,msg,H.colors.c2,2,1.2);
        panel(ctx,20,110,680,150,'FM wave  v = V_c cos(2πf_c t − β cos 2πf_m t)  (constant amplitude)',H);
        trace(ctx,20,110,680,150,function(u){ var t=u*T; return Math.cos(TAU*fc*t - b*Math.cos(TAU*fm*t)); },H.colors.c1,1.2,1.25,2400);
        panel(ctx,20,270,680,100,'',H);
        var fmax=fc+df, fmin=Math.max(0,fc-df), span=Math.max(df*1.2,2);
        trace(ctx,20,270,680,100,function(u){ return df*msg(u)/span; },H.colors.c3,2,1);
        txt(ctx,'Instantaneous frequency f = f_c + Δf·sin(2πf_m t):  '+H.fmt(fmin)+' → '+H.fmt(fmax)+' kHz',26,284,H.colors.c3,12);
        var carson=2*(df+fm);
        ro.innerHTML='Frequency deviation Δf = β·f_m = <b>'+H.fmt(df)+' kHz</b>\nCarson bandwidth BW ≈ 2(Δf + f_m) = <b>'+H.fmt(carson)+' kHz</b>   (cf. AM: 2f_m = '+H.fmt(2*fm)+' kHz)\nDemodulation: limiter removes amplitude noise → discriminator/PLL converts frequency change back to voltage.';
      }
      draw();
    }},
    formula:'<div class="eq"><span class="e"><span class="v3">β</span> = <span class="frac"><span>Δf</span><span><span class="v2">f<sub>m</sub></span></span></span></span><span class="e">BW ≈ 2(Δf + <span class="v2">f<sub>m</sub></span>)</span></div><ul class="vars"><li><b class="v1">f<sub>c</sub></b> carrier (rest) frequency</li><li><b>Δf</b> peak frequency deviation (set by message <i>amplitude</i>)</li><li><b class="v2">f<sub>m</sub></b> message frequency (sets <i>rate</i> of deviation)</li><li><b class="v3">β</b> modulation index</li></ul>',
    trap:'<b>Trap:</b> Message <i>loudness</i> (amplitude) sets how <b>far</b> the frequency deviates (Δf); message <i>pitch</i> (f<sub>m</sub>) sets how <b>often</b> it deviates. Students often swap these.',
    check:{ q:'Broadcast FM in Australia uses a peak deviation of 75 kHz. For an audio tone of 15 kHz, calculate (a) the modulation index and (b) the approximate bandwidth using Carson’s rule. (c) Give one reason FM is preferred over AM for music. (4 marks)', marks:4,
      steps:['β = Δf/f<sub>m</sub> = 75/15 = <b>5.0</b>','BW ≈ 2(Δf + f<sub>m</sub>) = 2(75 + 15) = <b>180 kHz</b> (fits the 200 kHz FM channel spacing)','FM is more immune to noise: interference mainly changes amplitude, which a limiter removes; it also allows wider audio bandwidth (15 kHz) and stereo.'],
      criteria:[['Correct β',1],['Correct Carson bandwidth with unit',2],['Valid reason relating to noise immunity / fidelity',1]] }
  });

  /* ---- 4. Sampling / ADC ---- */
  t1.points.push({
    id:'e4b-t1-4', title:'Sampling & analogue-to-digital conversion',
    syllabus:'analogue and digital systems — sampling, quantisation and the Nyquist criterion in digital telecommunications',
    intuition:'<p>An ADC measures the analogue voltage at regular instants (sample rate) and rounds each value to one of 2<sup>n</sup> levels (bit depth). Sample too slowly — below twice the highest frequency — and the samples fit a <i>lower</i>, false frequency: aliasing.</p>',
    visual:{ init:function(root,H){
      var cv = CV(H,root, 720, 340), ctx = cv.ctx;
      var c = H.controls(root);
      var sf = H.slider(c,{label:'Signal <span class="v1">f</span>',min:1,max:10,step:0.5,value:3,unit:'kHz',color:H.colors.c1,onInput:draw});
      var tfs = H.toggle(c,{label:'Sample rate <span class="v2">f<sub>s</sub></span> (kHz)',options:[4,6,8,12,20,40],value:8,onChange:draw});
      var tn = H.toggle(c,{label:'Bit depth <span class="v3">n</span>',options:[1,2,3,4,8],value:3,onChange:draw});
      var ro = H.readout(root);
      var T=1; /* ms */
      function q(x,n){ var L=Math.pow(2,n); var k=Math.round((x+1)/2*(L-1)); return k/(L-1)*2-1; }
      function draw(){
        cv.clear(); var f=sf.value, fs=tfs.value, n=tn.value, L=Math.pow(2,n);
        var x=50,y=20,w=650,h=270;
        ctx.save(); ctx.strokeStyle=H.colors.grid; ctx.strokeRect(x,y,w,h);
        for (var l=0;l<L && L<=16;l++){ var v=l/(L-1)*2-1; var py=y+h/2-v*(h/2-10); ctx.beginPath(); ctx.moveTo(x,py); ctx.lineTo(x+w,py); ctx.stroke(); }
        ctx.restore();
        var Y=function(v){ return y+h/2-v*(h/2-10); };
        var sig=function(u){ return Math.sin(TAU*f*u*T); };
        trace(ctx,x,y,w,h,sig,H.colors.c1,2,(h/2)/(h/2-10)*1,1200);
        var ns=Math.round(fs*T), k=Math.round(f/fs), fa=f-k*fs;
        /* staircase (zero-order hold) */
        ctx.save(); ctx.strokeStyle=H.colors.c3; ctx.lineWidth=2; ctx.beginPath();
        for (var i=0;i<=ns;i++){ var t=i/fs, px=x+t/T*w, v=q(Math.sin(TAU*f*t),n); var nx=x+Math.min(1,(i+1)/fs/T)*w; if(i===0) ctx.moveTo(px,Y(v)); else ctx.lineTo(px,Y(v)); ctx.lineTo(nx,Y(v)); }
        ctx.stroke(); ctx.restore();
        /* reconstructed */
        var aliased = fs < 2*f;
        trace(ctx,x,y,w,h,function(u){ return Math.sin(TAU*fa*u*T); },aliased?H.colors.bad:H.colors.c4,2,(h/2)/(h/2-10),600,[6,5]);
        for (i=0;i<=ns;i++){ t=i/fs; px=x+t/T*w; ctx.beginPath(); ctx.fillStyle=H.colors.c2; ctx.arc(px,Y(Math.sin(TAU*f*t)),4.5,0,TAU); ctx.fill(); }
        txt(ctx,'time window 1 ms',x,y+h+18,H.colors.muted,11);
        txt(ctx,'— signal   ● samples   ▭ quantised (n-bit)   - - reconstructed',x+w,y+h+18,H.colors.fg2,11,'right');
        if (aliased) txt(ctx,'ALIASING: f_s < 2f → reconstructs as '+H.fmt(Math.abs(fa))+' kHz',x+8,y+18,H.colors.bad,13,'left',true);
        else txt(ctx,'Nyquist satisfied: f_s ≥ 2f',x+8,y+18,H.colors.good,13,'left',true);
        var stepV = 2/(L-1);
        ro.innerHTML='Nyquist rate 2f = <b>'+H.fmt(2*f)+' kHz</b>   f_s = '+fs+' kHz → '+(aliased?'<b style="color:var(--bad)">aliased to '+H.fmt(Math.abs(fa))+' kHz</b>':'<b>OK</b>')+'\nLevels 2^n = <b>'+L+'</b>   step size = '+H.fmt(stepV)+' of 2 V p-p   max quantisation error = ±½ step\nBit rate = f_s × n = '+fs+' k × '+n+' = <b>'+H.fmt(fs*n)+' kbit/s</b>';
      }
      draw();
    }},
    formula:'<div class="eq"><span class="e"><span class="v2">f<sub>s</sub></span> ≥ 2<span class="v1">f<sub>max</sub></span></span><span class="e">levels = 2<sup><span class="v3">n</span></sup></span><span class="e">bit rate = <span class="v2">f<sub>s</sub></span> × <span class="v3">n</span> × channels</span></div><ul class="vars"><li><b class="v1">f<sub>max</sub></b> highest signal frequency (Hz)</li><li><b class="v2">f<sub>s</sub></b> sampling frequency (Hz)</li><li><b class="v3">n</b> bits per sample (bit depth)</li></ul>',
    trap:'<b>Trap:</b> Nyquist is <b>twice the highest frequency</b> in the signal, not twice the average or the bandwidth of the channel. More bits improve <i>amplitude resolution</i> (less quantisation noise) but do nothing to prevent aliasing.',
    check:{ q:'CD audio is sampled at 44.1 kHz with 16-bit resolution in stereo. (a) What is the highest audio frequency that can be reproduced? (b) How many quantisation levels are available? (c) Calculate the raw bit rate in Mbit/s. (4 marks)', marks:4,
      steps:['f<sub>max</sub> = f<sub>s</sub>/2 = 44.1/2 = <b>22.05 kHz</b> (above human hearing ≈ 20 kHz)','Levels = 2<sup>16</sup> = <b>65 536</b>','Bit rate = 44 100 × 16 × 2 = 1 411 200 bit/s = <b>1.41 Mbit/s</b>'],
      criteria:[['Correct Nyquist frequency',1],['Correct number of levels',1],['Bit rate method includes both channels',1],['Correct bit rate with unit',1]] }
  });

  /* ---- 5. Radio transmission ---- */
  t1.points.push({
    id:'e4b-t1-5', title:'Radio transmission & reception: AM, FM, digital',
    syllabus:'describe the types and methods of radio and digital television transmission and reception systems; radio transmission (AM, FM, digital)',
    intuition:'<p>Lower frequencies (AM, MF band) hug the Earth as a ground wave and bounce off the ionosphere at night, so they travel hundreds of kilometres. FM and digital radio (VHF) travel in straight lines, so range is set by antenna height and the horizon — but they carry far more information.</p>',
    visual:{ init:function(root,H){
      var s = SV(H,root,720,380), g = H.svgEl(s,'g');
      var c = H.controls(root);
      var ts = H.toggle(c,{label:'Service',options:[{value:'am',label:'AM (MF)'},{value:'fm',label:'FM (VHF)'},{value:'dab',label:'DAB+ (VHF III)'}],value:'am',onChange:draw});
      var tn = H.toggle(c,{label:'Time',options:[{value:0,label:'Day'},{value:1,label:'Night'}],value:0,onChange:draw});
      var sh = H.slider(c,{label:'Tx antenna height',min:20,max:400,step:10,value:150,unit:'m',onInput:draw});
      var ro = H.readout(root);
      var data = { am:{f:'526.5–1606.5 kHz',bw:'9 kHz channel',fc:702e3,mod:'AM (DSB)',col:'c2'}, fm:{f:'87.5–108 MHz',bw:'200 kHz channel (±75 kHz dev.)',fc:100e6,mod:'FM',col:'c1'}, dab:{f:'174–230 MHz',bw:'1.536 MHz ensemble (≈ 9–18 stations)',fc:206e6,mod:'COFDM digital, AAC+ compression',col:'c3'} };
      function draw(){
        H.clear(g); var sv=ts.value, d=data[sv], night=tn.value===1, col=H.colors[d.col];
        H.svgEl(g,'rect',{x:0,y:0,width:720,height:240,fill:night?'#0a0f1a':'#101a2a'});
        /* ionosphere */
        H.svgEl(g,'path',{d:'M0,60 Q360,20 720,60',fill:'none',stroke:night?H.colors.c6:'#3a4a66','stroke-width':night?10:5,opacity:0.7});
        stxt(g,H,600,40,night?'ionosphere (F layer) — D layer gone at night':'ionosphere (D layer absorbs MF by day)',H.colors.muted,11,'middle');
        /* earth */
        H.svgEl(g,'path',{d:'M0,250 Q360,190 720,250 L720,260 L0,260 Z',fill:'#1d3a2a',stroke:'#2f6b47'});
        var hpx = 10+sh.value/400*40;
        H.svgEl(g,'line',{x1:80,y1:236,x2:80,y2:236-hpx,stroke:H.colors.fg,'stroke-width':3});
        stxt(g,H,80,226-hpx,'Tx',H.colors.fg,12,'middle',600);
        H.svgEl(g,'line',{x1:640,y1:236,x2:640,y2:222,stroke:H.colors.fg,'stroke-width':2}); stxt(g,H,640,214,'Rx',H.colors.fg,12,'middle');
        var horizonKm = 4.12*Math.sqrt(sh.value) + 4.12*Math.sqrt(10);
        if (sv==='am'){
          H.svgEl(g,'path',{d:'M80,232 Q360,195 640,230',fill:'none',stroke:col,'stroke-width':3,'stroke-dasharray':'8 5'});
          stxt(g,H,360,232,'ground wave (follows curvature)',col,11,'middle');
          if (night){ H.svgEl(g,'path',{d:'M80,'+(236-hpx)+' L360,46 L640,222',fill:'none',stroke:H.colors.c6,'stroke-width':2.5}); stxt(g,H,250,110,'sky wave (reflected at night)',H.colors.c6,11,'middle'); }
          else { H.svgEl(g,'path',{d:'M80,'+(236-hpx)+' L250,68',fill:'none',stroke:H.colors.c6,'stroke-width':2.5,'stroke-dasharray':'3 4'}); stxt(g,H,250,90,'absorbed by D layer',H.colors.c6,11,'middle'); }
        } else {
          var hx = Math.min(640, 80+horizonKm*4);
          H.svgEl(g,'line',{x1:80,y1:236-hpx,x2:hx,y2:220,stroke:col,'stroke-width':3});
          H.svgEl(g,'line',{x1:80,y1:236-hpx,x2:400,y2:20,stroke:col,'stroke-width':2,'stroke-dasharray':'4 4'});
          stxt(g,H,410,30,'passes through ionosphere',col,11);
          stxt(g,H,(80+hx)/2,200,'line-of-sight ≈ '+rnd(horizonKm)+' km',col,11,'middle');
          if (hx<640) stxt(g,H,640,250,'beyond horizon: no signal',H.colors.bad,11,'middle');
          if (sv==='dab'){ H.svgEl(g,'line',{x1:500,y1:236,x2:500,y2:205,stroke:H.colors.fg,'stroke-width':2}); stxt(g,H,500,198,'SFN repeater (same freq.)',H.colors.c3,10,'middle'); }
        }
        /* receiver block chain */
        var labs = sv==='dab'? ['Antenna','RF tuner','ADC','COFDM demod','Audio decoder','DAC + amp'] : ['Antenna','RF amp','Mixer + local osc.','IF amp ('+(sv==='am'?'455 kHz':'10.7 MHz')+')',sv==='am'?'Envelope detector':'Limiter + discriminator','Audio amp'];
        labs.forEach(function(L,i){ var bx=12+i*118; box(g,H,bx,292,104,44,L.length>14?L.replace(' (','\n('):L,i===4?col:null); if(i<5) H.arrow(g,bx+104,314,bx+118,314,H.colors.fg2,1.4); });
        stxt(g,H,12,365,sv==='dab'?'Digital receiver: error correction + compression decode':'Superheterodyne receiver: every station is converted to a fixed IF for easy filtering',H.colors.muted,11);
        var lam = 3e8/d.fc;
        ro.innerHTML='Band: <b>'+d.f+'</b>   Bandwidth: <b>'+d.bw+'</b>   Modulation: '+d.mod+'\nExample carrier '+H.fmt(d.fc/1e6)+' MHz → λ = c/f = <b>'+H.fmt(lam)+' m</b>, ¼-wave antenna ≈ '+H.fmt(lam/4)+' m\n'+(sv==='am'?'Range: ground wave ~100s km; night sky-wave → 1000+ km (interference)':'Radio horizon (Tx '+sh.value+' m, Rx 10 m) ≈ 4.12(√h₁+√h₂) = '+rnd(horizonKm)+' km');
      }
      draw();
    }},
    formula:'<div class="eq"><span class="e">v = fλ  (c = 3.00×10<sup>8</sup> m s<sup>−1</sup>)</span><span class="e">antenna ≈ λ/4 or λ/2</span></div><table style="width:100%;border-collapse:collapse;font-size:13px;margin-top:8px;line-height:1.4"><tr><th style="border:1px solid #2a3850;padding:4px 8px;text-align:left;background:#121a27;color:#c9d4e5">Service</th><th style="border:1px solid #2a3850;padding:4px 8px;text-align:left;background:#121a27;color:#c9d4e5">Band</th><th style="border:1px solid #2a3850;padding:4px 8px;text-align:left;background:#121a27;color:#c9d4e5">Propagation</th></tr><tr><td style="border:1px solid #2a3850;padding:4px 8px;vertical-align:top"><span class="v2">AM</span></td><td style="border:1px solid #2a3850;padding:4px 8px;vertical-align:top">MF 526.5–1606.5 kHz, 9 kHz</td><td style="border:1px solid #2a3850;padding:4px 8px;vertical-align:top">Ground wave; sky wave at night</td></tr><tr><td style="border:1px solid #2a3850;padding:4px 8px;vertical-align:top"><span class="v1">FM</span></td><td style="border:1px solid #2a3850;padding:4px 8px;vertical-align:top">VHF 87.5–108 MHz, 200 kHz</td><td style="border:1px solid #2a3850;padding:4px 8px;vertical-align:top">Line of sight</td></tr><tr><td style="border:1px solid #2a3850;padding:4px 8px;vertical-align:top"><span class="v3">DAB+</span></td><td style="border:1px solid #2a3850;padding:4px 8px;vertical-align:top">VHF Band III 174–230 MHz</td><td style="border:1px solid #2a3850;padding:4px 8px;vertical-align:top">LOS, single-frequency network, multiplexed</td></tr></table>',
    trap:'<b>Trap:</b> “AM has longer range” is because of its <b>lower carrier frequency (MF ground/sky wave)</b>, not because amplitude modulation itself travels further. Always link range to frequency band and propagation mode.',
    check:{ q:'A community FM station transmits at 94.5 MHz and an AM station at 1.17 MHz. (a) Calculate the wavelength of each carrier. (b) Calculate the length of a quarter-wave antenna for the FM station. (c) Explain why the AM station can be heard much further away at night. (4 marks)', marks:4,
      steps:['λ<sub>FM</sub> = c/f = 3.00×10⁸ / 94.5×10⁶ = <b>3.17 m</b>; λ<sub>AM</sub> = 3.00×10⁸ / 1.17×10⁶ = <b>256 m</b>','¼-wave FM antenna = 3.17/4 = <b>0.794 m</b>','At night the lower D layer of the ionosphere disappears, so MF waves are no longer absorbed; they reflect from the F layer (sky wave) and return to Earth hundreds to thousands of km away.'],
      criteria:[['Both wavelengths correct with units',2],['Correct quarter-wave length',1],['Explains sky wave / ionosphere change at night',1]] }
  });

  /* ---- 6. Digital TV & displays ---- */
  t1.points.push({
    id:'e4b-t1-6', title:'Digital TV transmission & display media',
    syllabus:'digital television transmission and display media such as plasma, LED, LCD, 3D',
    intuition:'<p>Digital TV compresses each picture (MPEG) and spreads the bits over thousands of closely spaced carriers (COFDM) in a 7 MHz channel, so one old analogue channel now carries several HD/SD services. The screen then rebuilds the picture from millions of red-green-blue sub-pixels, each made to glow or let light through in a different way.</p>',
    visual:{ init:function(root,H){
      var s = SV(H,root,760,360), g = H.svgEl(s,'g');
      var c = H.controls(root);
      var tt = H.toggle(c,{label:'Display technology',options:['LCD','LED-LCD','OLED','Plasma','3D'],value:'LCD',onChange:draw});
      var sr = H.slider(c,{label:'<span class="v4">R</span>',min:0,max:255,step:1,value:220,color:H.colors.c4,onInput:draw});
      var sg = H.slider(c,{label:'<span class="v3">G</span>',min:0,max:255,step:1,value:120,color:H.colors.c3,onInput:draw});
      var sb = H.slider(c,{label:'<span class="v1">B</span>',min:0,max:255,step:1,value:40,color:H.colors.c1,onInput:draw});
      var ro = H.readout(root);
      var stacks = {
        'LCD':[['Viewer',''],['Front polariser','#55607a'],['RGB colour filters','rgb'],['Liquid crystal (voltage twists light)','#3d5a80'],['TFT transistor layer','#4a4a5a'],['Rear polariser','#55607a'],['CCFL backlight (fluorescent)','#d8d8b0']],
        'LED-LCD':[['Viewer',''],['Front polariser','#55607a'],['RGB colour filters','rgb'],['Liquid crystal + TFT','#3d5a80'],['Rear polariser','#55607a'],['Diffuser','#6a6a7a'],['LED backlight (local dimming)','#f0f0ff']],
        'OLED':[['Viewer',''],['Glass / encapsulation','#55607a'],['Cathode','#777'],['Organic emissive layers (self-lit)','rgbE'],['Anode (ITO)','#888'],['TFT backplane','#4a4a5a']],
        'Plasma':[['Viewer',''],['Front glass + electrodes','#55607a'],['Phosphor R,G,B — glows under UV','rgbE'],['Ne/Xe gas cell → plasma emits UV','#7a4a8a'],['Address electrodes + rear glass','#4a4a5a']],
        '3D':[['Viewer: glasses (active shutter or passive polarised)',''],['Left/right images (alternate/polarised)','#6a4a8a'],['Panel (LCD/OLED) at 2× frame rate','#3d5a80'],['Backlight / emission','#d8d8b0']]
      };
      var notes = { 'LCD':'Transmissive: needs a backlight; crystals only block or pass light → blacks never fully black.', 'LED-LCD':'Still an LCD — “LED TV” means LED backlighting; thinner, more efficient, local dimming.', 'OLED':'Emissive: each sub-pixel makes its own light → true black, wide viewing angle, thin/flexible.', 'Plasma':'Emissive gas-discharge cells; great contrast but heavy, power-hungry and prone to burn-in (now obsolete).', '3D':'Stereoscopic: a different image to each eye; the brain fuses the parallax into depth.' };
      function draw(){
        H.clear(g); var tch=tt.value, st=stacks[tch];
        stxt(g,H,20,24,tch+' cross-section (one pixel)',H.colors.fg,14,'start',600);
        st.forEach(function(L,i){
          var y=40+i*38;
          if (L[1]===''){ stxt(g,H,30,y+22,'👁 '+L[0],H.colors.fg2,12); return; }
          if (L[1]==='rgb' || L[1]==='rgbE'){
            ['#ff5a5a','#5aff7a','#5a8aff'].forEach(function(cc,j){ H.svgEl(g,'rect',{x:30+j*80,y:y,width:76,height:30,fill:cc,opacity:L[1]==='rgbE'?0.9:0.55}); });
          } else H.svgEl(g,'rect',{x:30,y:y,width:236,height:30,fill:L[1],opacity:0.85});
          stxt(g,H,280,y+20,L[0],H.colors.fg2,12);
        });
        if (tch!=='OLED' && tch!=='Plasma' && tch!=='3D') H.arrow(g,148,40+(st.length-1)*38+10,148,56,'#ffffaa',2);
        /* pixel mixing */
        var R=sr.value,G=sg.value,B=sb.value;
        stxt(g,H,640,60,'Sub-pixel mix',H.colors.fg,13,'middle',600);
        [[R,'#ff3030',H.colors.c4],[G,'#30ff50',H.colors.c3],[B,'#3060ff',H.colors.c1]].forEach(function(p,j){ H.svgEl(g,'rect',{x:580+j*40,y:80,width:34,height:120,fill:p[1],opacity:0.15+0.85*p[0]/255,stroke:p[2]}); });
        H.svgEl(g,'rect',{x:580,y:220,width:114,height:80,rx:8,fill:'rgb('+R+','+G+','+B+')',stroke:H.colors.line2});
        stxt(g,H,637,320,'perceived colour',H.colors.muted,11,'middle');
        stxt(g,H,20,350,notes[tch],H.colors.c5,12);
        var raw=1920*1080*24*25;
        ro.innerHTML='Colour depth 3 × 8 bit = 24 bit → 2²⁴ = 16 777 216 colours   current RGB = ('+R+', '+G+', '+B+')\nUncompressed 1080p @ 25 fps = 1920×1080×24×25 = <b>'+H.fmt(raw/1e9)+' Gbit/s</b>; DVB-T 7 MHz channel ≈ 20 Mbit/s → MPEG compression ≈ <b>'+rnd(raw/19.9e6)+' : 1</b>';
      }
      draw();
    }},
    formula:'<div class="eq"><span class="e">raw bit rate = pixels × bits/pixel × frames/s</span><span class="e">colours = 2<sup>bits</sup></span></div><table style="width:100%;border-collapse:collapse;font-size:13px;margin-top:8px;line-height:1.4"><tr><th style="border:1px solid #2a3850;padding:4px 8px;text-align:left;background:#121a27;color:#c9d4e5">Digital TV (Australia)</th><th style="border:1px solid #2a3850;padding:4px 8px;text-align:left;background:#121a27;color:#c9d4e5">Detail</th></tr><tr><td style="border:1px solid #2a3850;padding:4px 8px;vertical-align:top">Standard</td><td style="border:1px solid #2a3850;padding:4px 8px;vertical-align:top">DVB-T / T2, COFDM, 7 MHz VHF/UHF channels</td></tr><tr><td style="border:1px solid #2a3850;padding:4px 8px;vertical-align:top">Compression</td><td style="border:1px solid #2a3850;padding:4px 8px;vertical-align:top">MPEG-2 / MPEG-4 (H.264) — several services multiplexed per channel</td></tr><tr><td style="border:1px solid #2a3850;padding:4px 8px;vertical-align:top">Reception</td><td style="border:1px solid #2a3850;padding:4px 8px;vertical-align:top">Yagi antenna → set-top box/tuner: demodulate, error-correct, decode; satellite (VAST) for remote areas</td></tr><tr><td style="border:1px solid #2a3850;padding:4px 8px;vertical-align:top">Displays</td><td style="border:1px solid #2a3850;padding:4px 8px;vertical-align:top">Transmissive: <span class="v1">LCD, LED-LCD</span> · Emissive: <span class="v4">OLED, plasma</span> · Stereoscopic: 3D</td></tr></table>',
    trap:'<b>Trap:</b> An “LED TV” is (usually) an <b>LCD with an LED backlight</b> — not an emissive LED display. Only OLED (and micro-LED) pixels emit their own light.',
    check:{ q:'An uncompressed 1080p picture is 1920 × 1080 pixels with 24-bit colour at 25 frames per second. (a) Calculate the raw bit rate. (b) A DVB-T channel carries 19.9 Mbit/s. Calculate the compression ratio needed. (c) Distinguish between how an LCD and a plasma display produce light. (5 marks)', marks:5,
      steps:['Bits/frame = 1920 × 1080 × 24 = 49 766 400 bit','Bit rate = 49 766 400 × 25 = 1.244×10⁹ bit/s ≈ <b>1.24 Gbit/s</b>','Compression ratio = 1.244×10⁹ / 19.9×10⁶ ≈ <b>63 : 1</b>','LCD is transmissive: a backlight shines through polarisers and liquid crystals that rotate the light under voltage, with colour filters giving R, G, B.','Plasma is emissive: each cell of ionised gas emits UV that excites R, G or B phosphor to glow.'],
      criteria:[['Correct raw bit rate with unit',2],['Correct compression ratio',1],['Describes LCD as backlit/transmissive with liquid crystal shutters',1],['Describes plasma as gas discharge exciting phosphors (emissive)',1]] }
  });

  /* ---- 7. Telephony fixed vs mobile ---- */
  t1.points.push({
    id:'e4b-t1-7', title:'Fixed vs mobile telephony',
    syllabus:'contrast the differences in fixed and mobile telephony systems in telecommunications',
    intuition:'<p>Fixed telephony gives each subscriber a dedicated wire or fibre to an exchange, so the path is fixed and reliable. Mobile telephony shares a limited set of radio channels among many users by dividing the area into cells, re-using the same frequencies in distant cells and handing calls over as the user moves.</p>',
    visual:{ init:function(root,H){
      var s = SV(H,root,720,380), g = H.svgEl(s,'g'), mv = H.svgEl(s,'g');
      var c = H.controls(root);
      var tN = H.toggle(c,{label:'Cluster size <span class="v3">N</span>',options:[3,4,7],value:7,onChange:build});
      var sC = H.slider(c,{label:'Total channels <span class="v1">C</span>',min:70,max:840,step:7,value:420,color:H.colors.c1,onInput:upd});
      var ro = H.readout(root);
      var R=30, cells=[], pal=['#4c8dff','#ff9f43','#2ecc71','#ff6bcb','#f1c40f','#a66bff','#46d4d4'];
      var hand=0, lastCell=null;
      function build(){
        H.clear(g); cells=[];
        /* fixed side */
        stxt(g,H,20,24,'Fixed (PSTN / NBN)',H.colors.fg,13,'start',600);
        [['Home phone',40],['Office',110],['Home',180]].forEach(function(h,i){ box(g,H,20,h[1],80,30,h[0]); H.svgEl(g,'line',{x1:100,y1:h[1]+15,x2:160,y2:200,stroke:H.colors.c2,'stroke-width':2}); });
        stxt(g,H,108,90,'copper / fibre',H.colors.c2,10);
        box(g,H,160,180,70,40,'Exchange',H.colors.c2);
        H.svgEl(g,'line',{x1:230,y1:200,x2:250,y2:200,stroke:H.colors.c3,'stroke-width':4});
        stxt(g,H,20,260,'dedicated line per user',H.colors.muted,11); stxt(g,H,20,276,'fibre trunks between exchanges',H.colors.muted,11);
        stxt(g,H,20,292,'powered by network, fixed location',H.colors.muted,11);
        /* mobile side */
        stxt(g,H,300,24,'Mobile (cellular)',H.colors.fg,13,'start',600);
        var N=tN.value, i_j={3:[1,1],4:[2,0],7:[2,1]}[N];
        var w=Math.sqrt(3)*R;
        for (var q=-4;q<=4;q++) for (var r=-3;r<=3;r++){
          var cx=510+w*(q+r/2), cy=200+1.5*R*r;
          if (cx<300||cx>715||cy<40||cy>350) continue;
          /* reuse colour index via (q + r*?) formula: group = (i*q + (i+j)*r) mod N approximates reuse */
          var ii=i_j[0], jj=i_j[1];
          var grp=(((q*(ii+jj)+r*jj)%N)+N)%N; if (N===4) grp=(((q+2*r)%4)+4)%4; if (N===3) grp=(((q-r)%3)+3)%3;
          var pts=[]; for (var k=0;k<6;k++){ var a=Math.PI/6+k*Math.PI/3; pts.push((cx+R*Math.cos(a))+','+(cy+R*Math.sin(a))); }
          var poly=H.svgEl(g,'polygon',{points:pts.join(' '),fill:pal[grp],'fill-opacity':0.18,stroke:pal[grp],'stroke-opacity':0.6});
          stxt(g,H,cx,cy+4,'f'+(grp+1),pal[grp],10,'middle');
          cells.push({x:cx,y:cy,poly:poly,grp:grp});
        }
        stxt(g,H,300,372,'Same colour = same frequency set, re-used in non-adjacent cells',H.colors.muted,11);
        upd();
      }
      function upd(){
        var N=tN.value, C=sC.value;
        ro.innerHTML='Channels per cell = C / N = '+C+' / '+N+' = <b>'+Math.floor(C/N)+'</b>   (smaller N → more capacity, more co-channel interference)\nHandovers so far: <b>'+hand+'</b> — switching base stations mid-call is the defining feature of mobile vs fixed.';
      }
      build();
      H.loop(root,function(t){
        H.clear(mv);
        var px=510+170*Math.cos(t*0.35), py=200+110*Math.sin(t*0.7);
        var best=null,bd=1e9; cells.forEach(function(cl){ var d=Math.hypot(cl.x-px,cl.y-py); if(d<bd){bd=d;best=cl;} });
        if (best){ if (lastCell && lastCell!==best){ hand++; upd(); } lastCell=best;
          H.svgEl(mv,'line',{x1:px,y1:py,x2:best.x,y2:best.y,stroke:H.colors.c5,'stroke-width':1.5,'stroke-dasharray':'4 3'});
          H.svgEl(mv,'circle',{cx:best.x,cy:best.y,r:4,fill:H.colors.c5}); }
        H.svgEl(mv,'rect',{x:px-5,y:py-8,width:10,height:16,rx:2,fill:H.colors.fg});
      });
    }},
    formula:'<div class="eq"><span class="e">channels per cell = <span class="frac"><span><span class="v1">C</span></span><span><span class="v3">N</span></span></span></span></div><table style="width:100%;border-collapse:collapse;font-size:13px;margin-top:8px;line-height:1.4"><tr><th style="border:1px solid #2a3850;padding:4px 8px;text-align:left;background:#121a27;color:#c9d4e5">Fixed telephony</th><th style="border:1px solid #2a3850;padding:4px 8px;text-align:left;background:#121a27;color:#c9d4e5">Mobile telephony</th></tr><tr><td style="border:1px solid #2a3850;padding:4px 8px;vertical-align:top">Dedicated copper/fibre local loop to exchange</td><td style="border:1px solid #2a3850;padding:4px 8px;vertical-align:top">Shared radio spectrum; cells, base stations, frequency re-use</td></tr><tr><td style="border:1px solid #2a3850;padding:4px 8px;vertical-align:top">Location fixed; high reliability; network-powered</td><td style="border:1px solid #2a3850;padding:4px 8px;vertical-align:top">Roaming + handover; battery powered; coverage-dependent</td></tr><tr><td style="border:1px solid #2a3850;padding:4px 8px;vertical-align:top">High bandwidth (fibre, NBN)</td><td style="border:1px solid #2a3850;padding:4px 8px;vertical-align:top">Bandwidth limited by spectrum; 4G/5G use OFDM, MIMO, small cells</td></tr><tr><td style="border:1px solid #2a3850;padding:4px 8px;vertical-align:top">Circuit-switched (legacy) → VoIP</td><td style="border:1px solid #2a3850;padding:4px 8px;vertical-align:top">Digital packet (VoLTE), SIM authentication, encryption</td></tr></table>',
    trap:'<b>Trap:</b> Mobile networks are not “all wireless” — only the last hop (phone ↔ base station) is radio; backhaul between towers and exchanges is mostly <b>fibre or microwave</b>. Say this when contrasting systems.',
    check:{ q:'A mobile operator has 840 duplex channels and uses a 7-cell re-use cluster. (a) Calculate the number of channels available in each cell. (b) Explain how frequency re-use and handover allow a mobile network to serve far more users than there are channels. (c) State one advantage of fixed telephony over mobile. (4 marks)', marks:4,
      steps:['Channels per cell = 840 / 7 = <b>120</b>','Re-use: the same frequency set is used again in cells far enough apart that interference is negligible, so total capacity scales with the number of clusters.','Handover: as a user moves out of a cell, the call is transferred to the adjacent base station on a new channel, so small cells can still give continuous coverage.','Fixed: dedicated line gives higher reliability/bandwidth and works in emergencies (e.g. not limited by coverage or battery).'],
      criteria:[['Correct channels per cell',1],['Explains frequency re-use',1],['Explains handover',1],['Valid advantage of fixed telephony',1]] }
  });

  /* ===================== TOPIC 2 ===================== */
  var t2 = { id:'e4b-t2', title:'Spectrum, transmission media, satellites & logic',
    iq:'Focus: communication bands of the EM spectrum, transmission media (cable, wireless, infrared, microwave, fibre-optic), satellite systems and elementary digital logic.',
    points:[] };

  /* ---- 8. EM spectrum ---- */
  var bands = [
    [3e3,30e3,'VLF','Submarine comms, navigation'],[30e3,300e3,'LF','Long-wave broadcast, RFID, time signals'],[300e3,3e6,'MF','AM radio (526.5–1606.5 kHz), maritime'],
    [3e6,30e6,'HF','Shortwave, CB, amateur, over-horizon sky wave'],[30e6,300e6,'VHF','FM radio, DAB+, VHF TV, aviation'],[300e6,3e9,'UHF','UHF TV, 4G/5G mobile, Wi-Fi 2.4 GHz, GPS 1.575 GHz, Bluetooth'],
    [3e9,30e9,'SHF','Microwave links, satellite TV (Ku), Wi-Fi 5/6 GHz, radar, 5G 3.5 GHz'],[30e9,300e9,'EHF','mm-wave 5G (26/28 GHz+), satellite Ka, radio astronomy'],
    [300e9,4e14,'IR','Remote controls, IrDA, fibre optics (850/1310/1550 nm)'],[4e14,7.5e14,'Visible','Li-Fi, optical free-space links']
  ];
  t2.points.push({
    id:'e4b-t2-1', title:'Communication bands of the EM spectrum',
    syllabus:'distinguish the communication bands in the electromagnetic spectrum',
    intuition:'<p>All radio, microwave, infrared and light signals are the same thing — electromagnetic waves travelling at c — differing only in frequency. Higher frequency means shorter wavelength, more bandwidth (data) available, smaller antennas, but more line-of-sight behaviour and absorption.</p>',
    visual:{ init:function(root,H){
      var s = SV(H,root,720,300), g = H.svgEl(s,'g');
      var c = H.controls(root);
      var sf = H.slider(c,{label:'log₁₀(<span class="v1">f</span> / Hz)',min:3.5,max:14.8,step:0.01,value:9.38,color:H.colors.c1,fmt:function(v){ return H.fmt(Math.pow(10,v))+' Hz'; },onInput:draw});
      var ro = H.readout(root);
      var x0=30,x1=690, lmin=3.4, lmax=14.9; var X=function(l){ return x0+(l-lmin)/(lmax-lmin)*(x1-x0); };
      var cols=['#3b4a7a','#3d5a8a','#2f6a9a','#2f7a8a','#2f8a6a','#5a8a2f','#8a7a2f','#8a5a2f','#8a2f3a','#7a3a9a'];
      function draw(){
        H.clear(g); var lf=sf.value, f=Math.pow(10,lf), lam=3e8/f, cur=null;
        stxt(g,H,20,22,'Frequency (log scale) → wavelength λ = c / f',H.colors.fg,13,'start',600);
        bands.forEach(function(b,i){ var a=X(log10(b[0])), e=X(log10(b[1])); H.svgEl(g,'rect',{x:a,y:60,width:e-a,height:70,fill:cols[i],opacity:0.75,stroke:'#0f141d'}); stxt(g,H,(a+e)/2,100,b[2],H.colors.fg,12,'middle',600); if (f>=b[0]&&f<b[1]) cur=b; });
        [3,6,9,12,15].forEach(function(p){ if (p<lmin||p>lmax) return; var x=X(p); H.svgEl(g,'line',{x1:x,y1:130,x2:x,y2:138,stroke:H.colors.muted}); stxt(g,H,x,152,'10'+H.sup(p)+' Hz',H.colors.muted,11,'middle'); });
        ['1 km','1 m','1 mm','1 µm'].forEach(function(L,i){ var p=[5.48,8.48,11.48,14.48][i]; var x=X(p); stxt(g,H,x,52,L,H.colors.muted,10,'middle'); });
        var xs=X(lf); H.svgEl(g,'line',{x1:xs,y1:40,x2:xs,y2:140,stroke:H.colors.c1,'stroke-width':3});
        /* wave of current wavelength */
        var cyc = H.clamp((lf-3.4)/1.2,1,14);
        var d=''; for (var k=0;k<=400;k++){ var u=k/400; d+=(k?'L':'M')+(60+u*600)+','+(220+30*Math.sin(TAU*cyc*u)); }
        H.svgEl(g,'path',{d:d,fill:'none',stroke:H.colors.c1,'stroke-width':2});
        stxt(g,H,60,280,'(schematic: shorter wavelength → more cycles per metre)',H.colors.muted,11);
        ro.innerHTML='f = <b>'+H.fmt(f)+' Hz</b>   λ = c/f = <b>'+(lam>=1?H.fmt(lam)+' m':lam>=1e-3?H.fmt(lam*1e3)+' mm':H.fmt(lam*1e9)+' nm')+'</b>\nBand: <b>'+(cur?cur[2]:'—')+'</b>   Uses: '+(cur?cur[3]:'');
      }
      draw();
    }},
    formula:'<div class="eq"><span class="e">c = <span class="v1">f</span><span class="v2">λ</span></span><span class="e">c = 3.00×10<sup>8</sup> m s<sup>−1</sup></span></div><ul class="vars"><li><b class="v1">f</b> frequency (Hz)</li><li><b class="v2">λ</b> wavelength (m)</li><li>Bands step by ×10: VLF 3–30 kHz · LF · MF · HF · VHF 30–300 MHz · UHF 300 MHz–3 GHz · SHF 3–30 GHz · EHF 30–300 GHz · IR · visible</li></ul>',
    trap:'<b>Trap:</b> Higher frequency gives more <b>bandwidth/data capacity</b>, but <b>shorter range</b> and poorer penetration (more attenuation by walls, rain). Don’t claim mm-wave 5G is “faster and travels further”.',
    check:{ q:'(a) Calculate the wavelength of a 2.4 GHz Wi-Fi signal and state its band. (b) An optical fibre system operates at 1550 nm. Calculate its frequency and state the region of the spectrum. (c) Explain why optical carriers support far higher data rates than radio. (4 marks)', marks:4,
      steps:['λ = c/f = 3.00×10⁸ / 2.4×10⁹ = <b>0.125 m (12.5 cm)</b> — <b>UHF</b> band (300 MHz–3 GHz)','f = c/λ = 3.00×10⁸ / 1550×10⁻⁹ = <b>1.94×10¹⁴ Hz</b> — <b>infrared</b>','The available bandwidth is roughly proportional to carrier frequency; an optical carrier ~10⁵ times higher than microwave allows vastly more bits per second (terahertz of usable spectrum).'],
      criteria:[['Correct Wi-Fi wavelength and band',1],['Correct fibre frequency with unit',1],['States infrared region',1],['Links carrier frequency to bandwidth/data capacity',1]] }
  });

  /* ---- 9. Transmission media / attenuation ---- */
  t2.points.push({
    id:'e4b-t2-2', title:'Transmission media & signal attenuation',
    syllabus:'contrast the differences in transmission media — cable, wireless, infrared, microwave, fibre-optic',
    intuition:'<p>Every medium loses signal power with distance. In cable and fibre the loss in dB grows <i>linearly</i> with length (a fixed dB per km), while a wireless signal spreads out so its loss grows with the <i>logarithm</i> of distance — fast at first, slower later. Fibre loses so little (≈0.2 dB/km) that repeaters can be 80+ km apart.</p>',
    visual:{ init:function(root,H){
      var cv = CV(H,root, 720, 360), ctx = cv.ctx;
      var c = H.controls(root);
      var sD = H.slider(c,{label:'Distance <span class="v5">d</span>',min:0.1,max:100,step:0.1,value:20,unit:'km',color:H.colors.c5,onInput:draw});
      var sP = H.slider(c,{label:'Tx power',min:-10,max:30,step:1,value:10,unit:'dBm',onInput:draw});
      var sF = H.slider(c,{label:'Wireless freq.',min:0.1,max:30,step:0.1,value:2.4,unit:'GHz',color:H.colors.c3,onInput:draw});
      var tx = H.toggle(c,{label:'x-axis',options:[{value:0,label:'0–100 km'},{value:1,label:'0–5 km'}],value:0,onChange:draw});
      var ro = H.readout(root);
      var media=[ {n:'Twisted-pair copper (≈ 20 dB/km @ 1 MHz)',a:20,col:'c2'}, {n:'Coaxial cable (≈ 5 dB/km)',a:5,col:'c4'}, {n:'Single-mode fibre 1550 nm (0.2 dB/km)',a:0.2,col:'c1'} ];
      var sens=-80;
      function draw(){
        cv.clear(); var D=tx.value?5:100, P=sP.value, fG=sF.value, d=Math.min(sD.value,D);
        var fspl=function(km){ return 20*log10(Math.max(km,0.001))+20*log10(fG*1000)+32.44; };
        var A=H.axes(cv,{x0:0,x1:D,y0:-140,y1:40,xlabel:'distance (km)',ylabel:'received power (dBm)',xticks:5,yticks:9,pad:{l:56,r:16,t:14,b:40}});
        ctx.save(); ctx.setLineDash([6,4]); ctx.strokeStyle=H.colors.bad; ctx.beginPath(); ctx.moveTo(A.X(0),A.Y(sens)); ctx.lineTo(A.X(D),A.Y(sens)); ctx.stroke(); ctx.restore();
        txt(ctx,'receiver sensitivity −80 dBm',A.X(D)-4,A.Y(sens)-5,H.colors.bad,11,'right');
        media.forEach(function(m){ A.plot(function(x){ return P-m.a*x; },H.colors[m.col],2.2); });
        A.plot(function(x){ return P-fspl(x); },H.colors.c3,2.2,D/400,D);
        ctx.save(); ctx.strokeStyle=H.colors.c5; ctx.setLineDash([3,3]); ctx.beginPath(); ctx.moveTo(A.X(d),A.Y(40)); ctx.lineTo(A.X(d),A.Y(-140)); ctx.stroke(); ctx.restore();
        var L=[['Copper',H.colors.c2],['Coax',H.colors.c4],['Fibre',H.colors.c1],['Wireless (free space)',H.colors.c3]];
        L.forEach(function(l,i){ txt(ctx,'■ '+l[0],520,40+i*16,l[1],12); });
        var out=media.map(function(m){ var r=P-m.a*d; return m.n.split(' (')[0]+': loss '+H.fmt(m.a*d)+' dB → '+H.fmt(r)+' dBm '+(r<sens?'✗ needs repeater every '+H.fmt((P-sens)/m.a)+' km':'✓'); });
        var wr=P-fspl(d);
        out.push('Wireless '+fG+' GHz: FSPL = '+H.fmt(fspl(d))+' dB → '+H.fmt(wr)+' dBm '+(wr<sens?'✗':'✓'));
        ro.innerHTML='At d = <b>'+H.fmt(d)+' km</b>:\n'+out.join('\n');
      }
      draw();
    }},
    formula:'<div class="eq"><span class="e">dB = 10 log<span class="frac"><span>P<sub>2</sub></span><span>P<sub>1</sub></span></span></span><span class="e">loss<sub>cable</sub> = α × <span class="v5">d</span></span><span class="e">FSPL = 20log <span class="v5">d</span><sub>km</sub> + 20log f<sub>MHz</sub> + 32.44</span></div><table style="width:100%;border-collapse:collapse;font-size:13px;margin-top:8px;line-height:1.4"><tr><th style="border:1px solid #2a3850;padding:4px 8px;text-align:left;background:#121a27;color:#c9d4e5">Medium</th><th style="border:1px solid #2a3850;padding:4px 8px;text-align:left;background:#121a27;color:#c9d4e5">Contrast</th></tr><tr><td style="border:1px solid #2a3850;padding:4px 8px;vertical-align:top"><span class="v2">Cable (twisted pair, coax)</span></td><td style="border:1px solid #2a3850;padding:4px 8px;vertical-align:top">Cheap, easy to terminate; high loss at high frequency; EMI, crosstalk</td></tr><tr><td style="border:1px solid #2a3850;padding:4px 8px;vertical-align:top"><span class="v1">Fibre-optic</span></td><td style="border:1px solid #2a3850;padding:4px 8px;vertical-align:top">Lowest loss, huge bandwidth, immune to EMI, secure, light; costly splicing</td></tr><tr><td style="border:1px solid #2a3850;padding:4px 8px;vertical-align:top"><span class="v3">Wireless (radio)</span></td><td style="border:1px solid #2a3850;padding:4px 8px;vertical-align:top">Mobility, no cabling; shared spectrum, interference, security</td></tr><tr><td style="border:1px solid #2a3850;padding:4px 8px;vertical-align:top">Microwave</td><td style="border:1px solid #2a3850;padding:4px 8px;vertical-align:top">Point-to-point LOS dish links ~50 km hops; rain fade</td></tr><tr><td style="border:1px solid #2a3850;padding:4px 8px;vertical-align:top">Infrared</td><td style="border:1px solid #2a3850;padding:4px 8px;vertical-align:top">Short-range LOS (remotes, IrDA); blocked by walls, cannot penetrate</td></tr></table>',
    trap:'<b>Trap:</b> −3 dB means <b>half</b> the power, −10 dB is one-tenth, −20 dB one-hundredth. Losses in dB <b>add</b>; you never multiply dB values.',
    check:{ q:'A single-mode fibre link is 80 km long with attenuation 0.25 dB/km and two connectors of 0.50 dB each. The laser launches 1.0 mW (0 dBm). (a) Calculate the total loss in dB. (b) Calculate the received power in mW. (c) Explain why fibre is preferred to copper for this link. (4 marks)', marks:4,
      steps:['Fibre loss = 0.25 × 80 = 20 dB; connectors = 2 × 0.50 = 1.0 dB → total <b>21 dB</b>','P<sub>rx</sub> = 0 dBm − 21 dB = −21 dBm → P = 1.0 × 10<sup>−21/10</sup> mW = <b>7.9×10⁻³ mW (7.9 µW)</b>','Copper at ~20 dB/km would lose ~1600 dB over 80 km — impossible without many repeaters; fibre has far lower attenuation, much higher bandwidth and is immune to electromagnetic interference.'],
      criteria:[['Correct total loss including connectors',1],['Correct conversion from dB to mW',2],['Valid comparison (attenuation/bandwidth/EMI)',1]] }
  });

  /* ---- 10. Satellite ---- */
  t2.points.push({
    id:'e4b-t2-3', title:'Satellite communication: GEO, LEO & GPS',
    syllabus:'satellite communication systems, geostationary, low orbit satellite and GPS; describe the basic principles of satellite communication systems',
    intuition:'<p>A satellite is a microwave repeater in the sky: an uplink from a ground station is received, shifted in frequency and re-transmitted on a downlink over a huge footprint. Geostationary satellites sit 35 786 km up, matching Earth’s rotation so dishes can point fixed, but the long path adds delay; low-Earth-orbit constellations are fast-moving and need many satellites but have low latency.</p>',
    visual:{ init:function(root,H){
      var s = SV(H,root,720,400), g = H.svgEl(s,'g'), mv = H.svgEl(s,'g');
      var c = H.controls(root);
      var sh = H.slider(c,{label:'Custom altitude <span class="v5">h</span>',min:300,max:40000,step:100,value:550,unit:'km',color:H.colors.c5,onInput:upd});
      var ro = H.readout(root);
      var Re=6371, GM=3.986e14, cx=230, cy=200, sc=24/Re*1;
      var orbits=[{n:'LEO (Starlink 550 km)',h:550,col:'c3'},{n:'MEO GPS 20 200 km',h:20200,col:'c2'},{n:'GEO 35 786 km',h:35786,col:'c1'}];
      function per(h){ var r=(Re+h)*1000; return TAU*Math.sqrt(r*r*r/GM); }
      function rpx(h){ return 24+ (h/35786)*150; }
      H.svgEl(g,'circle',{cx:cx,cy:cy,r:24,fill:'#1f5f8a',stroke:'#4ba3d9'});
      stxt(g,H,cx,cy+4,'Earth',H.colors.fg,10,'middle');
      orbits.forEach(function(o){ H.svgEl(g,'circle',{cx:cx,cy:cy,r:rpx(o.h),fill:'none',stroke:H.colors[o.col],'stroke-dasharray':'3 4','stroke-width':1.3}); });
      var cust = H.svgEl(g,'circle',{cx:cx,cy:cy,r:10,fill:'none',stroke:H.colors.c5,'stroke-width':1});
      stxt(g,H,cx,392,'altitudes not to scale (compressed)',H.colors.muted,10,'middle');
      /* GPS panel */
      stxt(g,H,450,30,'GPS trilateration',H.colors.fg,13,'start',600);
      var P={x:575,y:150};
      [[505,110,H.colors.c2],[660,120,H.colors.c4],[590,235,H.colors.c6]].forEach(function(sat){ var r=Math.hypot(sat[0]-P.x,sat[1]-P.y); H.svgEl(g,'circle',{cx:sat[0],cy:sat[1],r:r,fill:'none',stroke:sat[2],'stroke-width':1.4,opacity:0.8}); H.svgEl(g,'rect',{x:sat[0]-5,y:sat[1]-5,width:10,height:10,fill:sat[2]}); });
      H.svgEl(g,'circle',{cx:P.x,cy:P.y,r:5,fill:H.colors.c5}); stxt(g,H,P.x+8,P.y-6,'receiver',H.colors.c5,11);
      stxt(g,H,450,300,'d = c × Δt (signal travel time)',H.colors.fg2,11);
      stxt(g,H,450,316,'3 spheres intersect at a point; a 4th',H.colors.fg2,11);
      stxt(g,H,450,332,'satellite corrects the receiver clock error.',H.colors.fg2,11);
      stxt(g,H,450,348,'31 sats, 6 orbital planes, ~12 h period',H.colors.fg2,11);
      function upd(){
        var h=sh.value; cust.setAttribute('r',rpx(h));
        var T=per(h), lat=2*h*1000/3e8;
        ro.innerHTML='Custom orbit h = '+h+' km → period T = 2π√(r³/GM) = <b>'+H.fmt(T/3600)+' h</b>   up+down latency ≥ 2h/c = <b>'+H.fmt(lat*1000)+' ms</b>\nGEO: T = 23.93 h (one sidereal day) → stationary in sky; 3 satellites cover the globe (not poles); latency ≈ 239 ms each way\nLEO: T ≈ 1.6 h → hundreds of satellites + handover; latency ~ 4–40 ms; smaller, cheaper terminals';
      }
      upd();
      H.loop(root,function(t){
        H.clear(mv);
        orbits.concat([{h:sh.value,col:'c5'}]).forEach(function(o){ var w=TAU/(per(o.h)/3600)*0.6; var a=t*w; var r=rpx(o.h); var x=cx+r*Math.cos(a), y=cy+r*Math.sin(a); H.svgEl(mv,'circle',{cx:x,cy:y,r:5,fill:H.colors[o.col]}); });
        /* earth rotation marker (ground station) */
        var ae=t*TAU/23.93*0.6; H.svgEl(mv,'circle',{cx:cx+24*Math.cos(ae),cy:cy+24*Math.sin(ae),r:3,fill:H.colors.fg});
        var x0=20; orbits.forEach(function(o,i){ H.svgEl(mv,'rect',{x:x0,y:20+i*18,width:10,height:10,fill:H.colors[o.col]}); stxt(mv,H,x0+16,29+i*18,o.n,H.colors[o.col],11); });
      });
    }},
    formula:'<div class="eq"><span class="e"><span class="frac"><span>r<sup>3</sup></span><span>T<sup>2</sup></span></span> = <span class="frac"><span>GM</span><span>4π<sup>2</sup></span></span></span><span class="e">delay = <span class="frac"><span>distance</span><span>c</span></span></span></div><ul class="vars"><li><b>r</b> orbital radius = R<sub>E</sub> + <span class="v5">h</span> (m)</li><li><b>T</b> period (s)</li><li><b>GM</b> = 3.986×10¹⁴ m³ s⁻² (Earth)</li><li><b class="v1">GEO</b> 35 786 km, equatorial, T = 24 h</li><li><b class="v3">LEO</b> 160–2000 km</li><li><b class="v2">GPS (MEO)</b> 20 200 km</li></ul>',
    trap:'<b>Trap:</b> Geostationary ≠ any geosynchronous orbit: it must be <b>circular, equatorial, prograde, 35 786 km</b>. And latency comes from distance (≈ 0.24 s one way via GEO), not from “slow satellites”.',
    check:{ q:'A phone call is relayed via a geostationary satellite at an altitude of 35 786 km. Assume the ground stations are directly below the satellite. (a) Calculate the time for the signal to travel from caller to listener. (b) Calculate the minimum delay before the caller hears a reply. (c) Explain why LEO constellations are now used for internet services. (4 marks)', marks:4,
      steps:['One-way path = up + down = 2 × 35 786 km = 7.157×10⁷ m','t = d/c = 7.157×10⁷ / 3.00×10⁸ = <b>0.239 s</b>','Reply must travel back the same way: 2 × 0.239 = <b>0.477 s</b> (noticeable conversation lag)','LEO satellites (~550 km) give latency of only a few ms to tens of ms, suiting interactive internet; trade-off: many satellites with handover and tracking antennas are needed.'],
      criteria:[['Correct path length',1],['Correct one-way time with unit',1],['Correct round-trip delay',1],['Explains LEO advantage (latency) with trade-off',1]] }
  });

  /* ---- 11. Digital logic ---- */
  t2.points.push({
    id:'e4b-t2-4', title:'Elementary digital logic: AND, OR, NAND, NOR',
    syllabus:'digital technology (AND, NAND, NOR, OR gates); explain elementary digital logic',
    intuition:'<p>Digital circuits only deal with two states: 1 (high voltage, true) and 0 (low, false). A logic gate combines inputs by a fixed rule — AND needs all inputs high, OR needs any — and NAND/NOR simply invert those outputs. Every processor, router and phone is built from huge numbers of these gates.</p>',
    visual:{ init:function(root,H){
      var s = SV(H,root,720,330), g = H.svgEl(s,'g');
      var c = H.controls(root);
      var tg = H.toggle(c,{label:'Gate',options:['AND','OR','NAND','NOR','NOT','XOR'],value:'NAND',onChange:draw});
      var tA = H.toggle(c,{label:'<span class="v1">A</span>',options:[0,1],value:1,onChange:draw});
      var tB = H.toggle(c,{label:'<span class="v2">B</span>',options:[0,1],value:0,onChange:draw});
      var ro = H.readout(root);
      var fn={AND:function(a,b){return a&b;},OR:function(a,b){return a|b;},NAND:function(a,b){return 1-(a&b);},NOR:function(a,b){return 1-(a|b);},NOT:function(a){return 1-a;},XOR:function(a,b){return a^b;}};
      var expr={AND:'Q = A · B',OR:'Q = A + B',NAND:'Q = ¬(A · B)',NOR:'Q = ¬(A + B)',NOT:'Q = ¬A',XOR:'Q = A ⊕ B'};
      function draw(){
        H.clear(g); var G=tg.value, a=tA.value, b=tB.value, one=G==='NOT', q=fn[G](a,b);
        var on=H.colors.c5, off='#3a4659';
        var gx=200, gy=100;
        H.svgEl(g,'line',{x1:60,y1:one?gy+50:gy+25,x2:gx,y2:one?gy+50:gy+25,stroke:a?H.colors.c1:off,'stroke-width':4});
        stxt(g,H,40,(one?gy+55:gy+30),'A='+a,H.colors.c1,14,'middle',700);
        if (!one){ H.svgEl(g,'line',{x1:60,y1:gy+75,x2:gx,y2:gy+75,stroke:b?H.colors.c2:off,'stroke-width':4}); stxt(g,H,40,gy+80,'B='+b,H.colors.c2,14,'middle',700); }
        var d, inv = (G==='NAND'||G==='NOR'||G==='NOT');
        if (G==='AND'||G==='NAND') d='M'+gx+','+gy+' L'+(gx+50)+','+gy+' A50,50 0 0 1 '+(gx+50)+','+(gy+100)+' L'+gx+','+(gy+100)+' Z';
        else if (G==='NOT') d='M'+gx+','+gy+' L'+(gx+90)+','+(gy+50)+' L'+gx+','+(gy+100)+' Z';
        else d='M'+gx+','+gy+' Q'+(gx+70)+','+gy+' '+(gx+100)+','+(gy+50)+' Q'+(gx+70)+','+(gy+100)+' '+gx+','+(gy+100)+' Q'+(gx+28)+','+(gy+50)+' '+gx+','+gy+' Z';
        if (G==='XOR') H.svgEl(g,'path',{d:'M'+(gx-12)+','+gy+' Q'+(gx+16)+','+(gy+50)+' '+(gx-12)+','+(gy+100),fill:'none',stroke:H.colors.fg,'stroke-width':2.5});
        H.svgEl(g,'path',{d:d,fill:'#182234',stroke:H.colors.fg,'stroke-width':2.5});
        var ox = gx+100;
        if (inv){ H.svgEl(g,'circle',{cx:ox+7,cy:gy+50,r:7,fill:'#182234',stroke:H.colors.fg,'stroke-width':2.5}); ox+=14; }
        H.svgEl(g,'line',{x1:ox,y1:gy+50,x2:460,y2:gy+50,stroke:q?on:off,'stroke-width':4});
        H.svgEl(g,'circle',{cx:480,cy:gy+50,r:18,fill:q?on:'#1a2130',stroke:H.colors.fg2});
        stxt(g,H,480,gy+90,'Q = '+q,q?on:H.colors.muted,16,'middle',700);
        stxt(g,H,gx+50,gy-14,G,H.colors.fg,15,'middle',700);
        stxt(g,H,gx+50,gy+130,expr[G],H.colors.c3,15,'middle');
        /* truth table */
        var tx=560, ty=60; stxt(g,H,tx,ty-16,'Truth table',H.colors.fg,13,'start',600);
        var rows = one? [[0],[1]] : [[0,0],[0,1],[1,0],[1,1]];
        var hdr = one? ['A','Q'] : ['A','B','Q'];
        hdr.forEach(function(h,i){ stxt(g,H,tx+15+i*45,ty+4,h,i===hdr.length-1?H.colors.c5:(i?H.colors.c2:H.colors.c1),13,'middle',700); });
        rows.forEach(function(r,j){ var cur = one? r[0]===a : (r[0]===a&&r[1]===b); var y=ty+14+j*28;
          H.svgEl(g,'rect',{x:tx-6,y:y,width:hdr.length*45+2,height:24,fill:cur?'rgba(241,196,15,0.18)':'none',stroke:H.colors.grid});
          r.concat([fn[G](r[0],r[1])]).forEach(function(v,i){ stxt(g,H,tx+15+i*45,y+17,String(v),H.colors.fg,13,'middle'); }); });
        stxt(g,H,20,310,'NAND and NOR are “universal” gates — any logic circuit can be built from only NAND (or only NOR) gates.',H.colors.muted,12);
        ro.innerHTML='A = '+a+(one?'':', B = '+b)+'  →  '+expr[G]+' = <b>'+q+'</b>   ('+(q?'HIGH ≈ 5 V / 3.3 V':'LOW ≈ 0 V')+')';
      }
      draw();
    }},
    formula:'<div class="eq"><span class="e">AND: Q = <span class="v1">A</span>·<span class="v2">B</span></span><span class="e">OR: Q = <span class="v1">A</span>+<span class="v2">B</span></span><span class="e">NAND: Q = <span style="text-decoration:overline"><span class="v1">A</span>·<span class="v2">B</span></span></span><span class="e">NOR: Q = <span style="text-decoration:overline"><span class="v1">A</span>+<span class="v2">B</span></span></span></div><ul class="vars"><li><b class="v1">A</b>, <b class="v2">B</b> inputs (0 or 1)</li><li><b class="v5">Q</b> output</li><li>· = AND, + = OR, overbar = NOT</li></ul>',
    trap:'<b>Trap:</b> NAND is not “neither” — NAND output is 0 <b>only</b> when all inputs are 1. NOR output is 1 <b>only</b> when all inputs are 0. Write the full truth table rather than guessing.',
    check:{ q:'Inputs A and B feed a NAND gate. The NAND output and a third input C feed a NOR gate with output Q. (a) Write the Boolean expression for Q. (b) Complete the truth table and state the only input combination that gives Q = 1. (4 marks)', marks:4,
      steps:['X = <span style="text-decoration:overline">A·B</span>; Q = <span style="text-decoration:overline">X + C</span> = <span style="text-decoration:overline"><span style="text-decoration:overline">A·B</span> + C</span>','NOR is 1 only when both its inputs are 0 → need X = 0 and C = 0','X = 0 only when A = 1 and B = 1','Truth table: Q = 1 only for <b>A = 1, B = 1, C = 0</b>; all other seven rows give Q = 0. Simplified: Q = A·B·<span style="text-decoration:overline">C</span>'],
      criteria:[['Correct Boolean expression',1],['Correct NAND column',1],['Correct NOR output column',1],['Identifies A=1, B=1, C=0',1]],
      visual:{ init:function(root,H){
        var s=SV(H,root,520,170), g=H.svgEl(s,'g');
        var rows=[[0,0,0],[0,0,1],[0,1,0],[0,1,1],[1,0,0],[1,0,1],[1,1,0],[1,1,1]];
        ['A','B','C','X=NAND','Q'].forEach(function(h,i){ stxt(g,H,30+i*95,16,h,H.colors.fg,12,'middle',700); });
        rows.forEach(function(r,j){ var x=1-(r[0]&r[1]), q=1-(x|r[2]); var y=22+j*18; if(q) H.svgEl(g,'rect',{x:0,y:y,width:480,height:18,fill:'rgba(241,196,15,0.2)'}); r.concat([x,q]).forEach(function(v,i){ stxt(g,H,30+i*95,y+13,String(v),H.colors.fg2,12,'middle'); }); });
      }} }
  });

  /* ===================== TOPIC 3 ===================== */
  var t3 = { id:'e4b-t3', title:'Communication: drawing, CAD, teamwork & report',
    iq:'Focus: Communication — pictorial and technical drawing, AS1100 electronic diagrams, computer graphics/CAD, collaborative work practices and the Engineering Report.',
    points:[] };

  /* ---- 12. Pictorial drawing ---- */
  t3.points.push({
    id:'e4b-t3-1', title:'Pictorial drawings (isometric, oblique)',
    syllabus:'freehand and technical pictorial drawing, graphical design drawings; produce pictorial drawings',
    intuition:'<p>Pictorial drawings show three faces of an object in one view so non-specialists instantly understand its shape — ideal for showing a modem housing or antenna bracket to a client. Each method is a set of rules for which axes are drawn at which angle and whether receding lengths are shortened.</p>',
    visual:{ init:function(root,H){
      var s=SV(H,root,720,360), g=H.svgEl(s,'g');
      var c=H.controls(root);
      var tm=H.toggle(c,{label:'Projection',options:['Isometric','Cavalier oblique','Cabinet oblique','Planometric'],value:'Isometric',onChange:draw});
      var sL=H.slider(c,{label:'<span class="v1">Length L</span>',min:60,max:200,step:10,value:140,unit:'mm',color:H.colors.c1,onInput:draw});
      var sW=H.slider(c,{label:'<span class="v2">Depth D</span>',min:40,max:140,step:10,value:80,unit:'mm',color:H.colors.c2,onInput:draw});
      var sH=H.slider(c,{label:'<span class="v3">Height H</span>',min:20,max:120,step:10,value:40,unit:'mm',color:H.colors.c3,onInput:draw});
      var ro=H.readout(root);
      function draw(){
        H.clear(g); var m=tm.value, L=sL.value, D=sW.value, Hh=sH.value, k=1.1;
        var ax, scale=1, info;
        var c30=Math.cos(Math.PI/6), s30=0.5, c45=Math.SQRT1_2;
        var P;
        if (m==='Isometric'){ P=function(x,y,z){ return [ (x-y)*c30*k, -(z*k) + (x+y)*s30*k ]; }; info='Axes at 30° to horizontal; all three edges at TRUE length (isometric scale ignored in drawing). Circles → ellipses (4-centre method).'; }
        else if (m==='Cavalier oblique'){ P=function(x,y,z){ return [ x*k + y*c45*k, -z*k - y*c45*k ]; }; info='Front face true shape; receding axis at 45°, FULL length → looks too deep.'; }
        else if (m==='Cabinet oblique'){ P=function(x,y,z){ return [ x*k + 0.5*y*c45*k, -z*k - 0.5*y*c45*k ]; }; scale=0.5; info='Front face true shape; receding axis at 45° at HALF length → more realistic. Put circles on the front face.'; }
        else { P=function(x,y,z){ var a=Math.PI/4; var px=x*Math.cos(a)-y*Math.sin(a), py=x*Math.sin(a)+y*Math.cos(a); return [px*k, py*k*1 - z*k]; }; info='Plan rotated 45° (true shape), verticals drawn vertical at true height — used for room/site layouts.'; }
        var raw=[[0,0,0],[L,0,0],[L,D,0],[0,D,0],[0,0,Hh],[L,0,Hh],[L,D,Hh],[0,D,Hh]].map(function(v){ return P(v[0],v[1],v[2]); });
        var mnx=1e9,mxx=-1e9,mny=1e9,mxy=-1e9; raw.forEach(function(q){ mnx=Math.min(mnx,q[0]); mxx=Math.max(mxx,q[0]); mny=Math.min(mny,q[1]); mxy=Math.max(mxy,q[1]); });
        var ox=360-(mnx+mxx)/2, oy=200-(mny+mxy)/2+20;
        function pt(x,y,z){ var q=P(x,y,z); return [ox+q[0], oy+q[1]]; }
        var V={}; raw.forEach(function(q,i){ V[i]=[ox+q[0],oy+q[1]]; });
        function face(ids,fill){ H.svgEl(g,'polygon',{points:ids.map(function(i){return V[i].join(',');}).join(' '),fill:fill,stroke:H.colors.fg,'stroke-width':2,'stroke-linejoin':'round'}); }
        var iso = (m==='Isometric'||m==='Planometric');
        var fy = iso? D : 0;
        if (iso){ face([3,2,6,7],'#1c2a40'); face([1,2,6,5],'#16223a'); face([4,5,6,7],'#24344d'); }
        else { face([0,1,5,4],'#1c2a40'); face([1,2,6,5],'#16223a'); face([4,5,6,7],'#24344d'); }
        for (var i=0;i<3;i++){ var cxy=pt(20+i*15,fy,Hh/2); H.svgEl(g,'circle',{cx:cxy[0],cy:cxy[1],r:3,fill:H.colors.c3}); }
        var a0=pt(L-20,D/2,Hh), a1=[a0[0],a0[1]-50]; H.svgEl(g,'line',{x1:a0[0],y1:a0[1],x2:a1[0],y2:a1[1],stroke:H.colors.fg2,'stroke-width':4,'stroke-linecap':'round'});
        var eL = iso? [3,2] : [0,1], eD=[1,2], eH = iso? [2,6] : [1,5];
        [[eL,H.colors.c1],[eD,H.colors.c2],[eH,H.colors.c3]].forEach(function(e){ H.svgEl(g,'line',{x1:V[e[0][0]][0],y1:V[e[0][0]][1],x2:V[e[0][1]][0],y2:V[e[0][1]][1],stroke:e[1],'stroke-width':3.5}); });
        var dl = m==='Cabinet oblique'? D/2 : D;
        function mid(e){ return [(V[e[0]][0]+V[e[1]][0])/2,(V[e[0]][1]+V[e[1]][1])/2]; }
        var mL=mid(eL), mD=mid(eD), mH=mid(eH);
        stxt(g,H,mL[0]-10,mL[1]+22,'L = '+L,H.colors.c1,12,'middle',600);
        stxt(g,H,mD[0]+12,mD[1]+(iso?12:14),'D = '+D+(m==='Cabinet oblique'?' (drawn '+dl+')':''),H.colors.c2,12,'start',600);
        stxt(g,H,iso?mH[0]-8:mH[0]+10,mH[1],'H = '+Hh,H.colors.c3,12,iso?'end':'start',600);
        stxt(g,H,20,24,m+' — router housing',H.colors.fg,14,'start',600);
        stxt(g,H,20,345,info,H.colors.c5,11.5);
        ro.innerHTML='Drawn lengths: L = '+L+' mm, D = '+(m==='Cabinet oblique'?D/2+' mm (½ scale)':D+' mm')+', H = '+Hh+' mm   |   Receding angle: '+(m==='Isometric'?'30° / 30°':m==='Planometric'?'plan at 45°/45°, verticals vertical':'45°')+'\nAS1100: visible outlines thick continuous (type A); hidden detail generally omitted in pictorials; dimensions in mm.';
      }
      draw();
    }},
    formula:'<table style="width:100%;border-collapse:collapse;font-size:13px;margin-top:8px;line-height:1.4"><tr><th style="border:1px solid #2a3850;padding:4px 8px;text-align:left;background:#121a27;color:#c9d4e5">Method</th><th style="border:1px solid #2a3850;padding:4px 8px;text-align:left;background:#121a27;color:#c9d4e5">Axes</th><th style="border:1px solid #2a3850;padding:4px 8px;text-align:left;background:#121a27;color:#c9d4e5">Receding scale</th></tr><tr><td style="border:1px solid #2a3850;padding:4px 8px;vertical-align:top">Isometric</td><td style="border:1px solid #2a3850;padding:4px 8px;vertical-align:top">vertical + 2 axes at 30°</td><td style="border:1px solid #2a3850;padding:4px 8px;vertical-align:top">all true (1 : 1)</td></tr><tr><td style="border:1px solid #2a3850;padding:4px 8px;vertical-align:top">Cavalier oblique</td><td style="border:1px solid #2a3850;padding:4px 8px;vertical-align:top">front true shape + 45°</td><td style="border:1px solid #2a3850;padding:4px 8px;vertical-align:top"><span class="v2">D</span> full</td></tr><tr><td style="border:1px solid #2a3850;padding:4px 8px;vertical-align:top">Cabinet oblique</td><td style="border:1px solid #2a3850;padding:4px 8px;vertical-align:top">front true shape + 45°</td><td style="border:1px solid #2a3850;padding:4px 8px;vertical-align:top"><span class="v2">D</span> × ½</td></tr><tr><td style="border:1px solid #2a3850;padding:4px 8px;vertical-align:top">Planometric</td><td style="border:1px solid #2a3850;padding:4px 8px;vertical-align:top">plan true at 45°/45°, verticals vertical</td><td style="border:1px solid #2a3850;padding:4px 8px;vertical-align:top"><span class="v3">H</span> true (or ⅔)</td></tr></table>',
    trap:'<b>Trap:</b> In cabinet oblique the depth is drawn at <b>half</b> length — but the dimension text still states the <b>true</b> size. Also, never draw a circle on an isometric face as a circle: it is an ellipse.',
    check:{ q:'A rectangular junction box measures 120 mm long, 80 mm deep and 50 mm high, with a 30 mm diameter cable gland hole centred on the front face. (a) State the drawn length of each edge in cabinet oblique. (b) Explain why cabinet oblique is better than isometric for showing the hole. (c) Describe one AS1100 convention you would follow. (4 marks)', marks:4,
      steps:['Front face (true shape): 120 mm × 50 mm; receding depth at 45° drawn at ½ × 80 = <b>40 mm</b>','The hole sits on the front face, which is drawn true shape in oblique, so it is drawn as a true <b>circle</b> (compass) rather than a constructed isometric ellipse — faster and more accurate.','AS1100: outlines in thick continuous lines (type A), centre lines in chain thin (type G) through the hole, dimensions in mm with arrowheads touching projection lines, unidirectional text.'],
      criteria:[['Correct drawn front dimensions',1],['Correct halved receding length',1],['Explains true-shape front face advantage',1],['Valid AS1100 convention',1]] }
  });

  /* ---- 13. AS1100 electronic diagrams ---- */
  t3.points.push({
    id:'e4b-t3-2', title:'AS1100 electronic circuit diagrams',
    syllabus:'graphical design drawings — electronic circuit (schematic) diagrams to AS 1100/AS 1102 symbols in the solution of problems',
    intuition:'<p>A circuit diagram is a map of connections, not of physical layout: standard AS 1102 (IEC) symbols are joined by straight horizontal and vertical lines so any engineer can read and analyse it. Here a schematic of a status LED lets you calculate the series resistor — the classic design problem.</p>',
    visual:{ init:function(root,H){
      var s=SV(H,root,720,330), g=H.svgEl(s,'g');
      var c=H.controls(root);
      var sV=H.slider(c,{label:'Supply <span class="v1">V<sub>s</sub></span>',min:3,max:12,step:0.5,value:9,unit:'V',color:H.colors.c1,onInput:draw});
      var sR=H.slider(c,{label:'Resistor <span class="v2">R</span>',min:100,max:1000,step:10,value:390,unit:'Ω',color:H.colors.c2,onInput:draw});
      var tS=H.toggle(c,{label:'Switch S1',options:[{value:1,label:'Closed'},{value:0,label:'Open'}],value:1,onChange:draw});
      var ro=H.readout(root);
      function draw(){
        H.clear(g); var V=sV.value, R=sR.value, sw=tS.value, Vf=2.0, I= sw&&V>Vf ? (V-Vf)/R : 0;
        var W=H.colors.fg2, lw=2;
        function ln(a,b,c2,d){ H.svgEl(g,'line',{x1:a,y1:b,x2:c2,y2:d,stroke:I>0?H.colors.c5:W,'stroke-width':lw}); }
        /* battery left x=100 between y=100..240 */
        ln(100,60,100,150); ln(100,190,100,280);
        H.svgEl(g,'line',{x1:80,y1:150,x2:120,y2:150,stroke:H.colors.c1,'stroke-width':3}); H.svgEl(g,'line',{x1:90,y1:162,x2:110,y2:162,stroke:H.colors.c1,'stroke-width':6});
        H.svgEl(g,'line',{x1:80,y1:176,x2:120,y2:176,stroke:H.colors.c1,'stroke-width':3}); H.svgEl(g,'line',{x1:90,y1:188,x2:110,y2:188,stroke:H.colors.c1,'stroke-width':6});
        stxt(g,H,60,150,'+',H.colors.c1,16,'middle',700); stxt(g,H,40,176,'B1 '+V+' V',H.colors.c1,12,'middle');
        /* top wire with switch */
        ln(100,60,200,60);
        H.svgEl(g,'circle',{cx:205,cy:60,r:4,fill:'none',stroke:W,'stroke-width':2}); H.svgEl(g,'circle',{cx:255,cy:60,r:4,fill:'none',stroke:W,'stroke-width':2});
        H.svgEl(g,'line',{x1:208,y1:58,x2:sw?251:248,y2:sw?58:30,stroke:H.colors.fg,'stroke-width':2.5}); stxt(g,H,230,85,'S1',H.colors.fg2,12,'middle');
        ln(259,60,330,60);
        /* resistor (IEC rectangle) */
        H.svgEl(g,'rect',{x:330,y:48,width:80,height:24,fill:'none',stroke:H.colors.c2,'stroke-width':2.5}); stxt(g,H,370,40,'R1 '+R+' Ω',H.colors.c2,12,'middle',600);
        ln(410,60,520,60); ln(520,60,520,130);
        /* LED pointing down */
        H.svgEl(g,'path',{d:'M500,130 L540,130 L520,165 Z',fill:I>0?'rgba(255,80,80,0.6)':'none',stroke:H.colors.c4,'stroke-width':2.5}); H.svgEl(g,'line',{x1:500,y1:165,x2:540,y2:165,stroke:H.colors.c4,'stroke-width':2.5});
        H.arrow(g,545,140,565,125,H.colors.c4,1.5); H.arrow(g,548,152,568,137,H.colors.c4,1.5);
        stxt(g,H,580,150,'D1 LED (V_f = 2.0 V)',H.colors.c4,12);
        if (I>0) H.svgEl(g,'circle',{cx:520,cy:148,r:26,fill:'rgba(255,80,80,'+H.clamp(I/0.03,0.1,0.6)+')'});
        ln(520,165,520,280); ln(100,280,520,280);
        /* earth symbol */
        ln(310,280,310,300); H.svgEl(g,'line',{x1:295,y1:300,x2:325,y2:300,stroke:W,'stroke-width':2}); H.svgEl(g,'line',{x1:300,y1:306,x2:320,y2:306,stroke:W,'stroke-width':2}); H.svgEl(g,'line',{x1:306,y1:312,x2:314,y2:312,stroke:W,'stroke-width':2});
        H.svgEl(g,'circle',{cx:310,cy:280,r:3.5,fill:W});
        if (I>0) H.arrow(g,140,48,185,48,H.colors.c5,2,{label:'I',dy:-2});
        stxt(g,H,600,30,'AS 1102 symbols',H.colors.fg,12,'middle',600);
        stxt(g,H,545,215,'Lines: horizontal/vertical only',H.colors.muted,11,'start'); stxt(g,H,545,231,'Junction = dot; crossing = no dot',H.colors.muted,11,'start'); stxt(g,H,545,247,'Designators R1, D1, S1, B1',H.colors.muted,11,'start');
        var P=I*I*R;
        ro.innerHTML='I = (V<sub>s</sub> − V<sub>f</sub>)/R = ('+V+' − 2.0)/'+R+' = <b>'+(sw?H.fmt(I*1000)+' mA':'0 (open circuit)')+'</b>   P<sub>R</sub> = I²R = <b>'+H.fmt(P*1000)+' mW</b>\n'+(I>0.03?'⚠ exceeds typical 20–30 mA LED rating':I>0&&I<0.005?'LED dim (< 5 mA)':'')+'   Required R for 20 mA = '+H.fmt((V-2)/0.02)+' Ω → choose next E12 value up';
      }
      draw();
    }},
    formula:'<div class="eq"><span class="e">V = IR</span><span class="e"><span class="v2">R</span> = <span class="frac"><span><span class="v1">V<sub>s</sub></span> − <span class="v4">V<sub>f</sub></span></span><span>I</span></span></span><span class="e">P = VI = I<sup>2</sup>R</span></div><ul class="vars"><li><b class="v1">V<sub>s</sub></b> supply voltage (V)</li><li><b class="v4">V<sub>f</sub></b> LED forward voltage (V)</li><li><b class="v2">R</b> series resistance (Ω)</li><li><b>I</b> current (A)</li></ul>',
    trap:'<b>Trap:</b> The resistor drops <b>V<sub>s</sub> − V<sub>f</sub></b>, not the full supply voltage. And always round <b>up</b> to the next preferred (E12) resistor value so the current stays below the rating.',
    check:{ q:'A 9.0 V battery powers a red LED (V<sub>f</sub> = 2.0 V, rated 20 mA) through a series resistor. (a) Calculate the resistance required. (b) Select a suitable E12 value (…330, 390, 470…) and calculate the actual current. (c) Calculate the power dissipated in the resistor. (4 marks)', marks:4,
      steps:['R = (V<sub>s</sub> − V<sub>f</sub>)/I = (9.0 − 2.0)/0.020 = <b>350 Ω</b>','Choose next value up: <b>390 Ω</b>; I = 7.0/390 = <b>0.0179 A = 17.9 mA</b> (below rating ✓)','P = I²R = (0.0179)² × 390 = <b>0.126 W</b> → a 0.25 W resistor is adequate'],
      criteria:[['Correct required resistance',1],['Appropriate E12 selection with justification',1],['Correct actual current',1],['Correct power with unit',1]] }
  });

  /* ---- 14. CAD / computer graphics ---- */
  t3.points.push({
    id:'e4b-t3-3', title:'Computer graphics & CAD in telecom engineering',
    syllabus:'computer graphics; computer aided drawing (CAD); graphical design in the solution of problems; justify computer graphics as a communication tool and problem solving device for telecommunications engineering',
    intuition:'<p>CAD stores a design as accurate geometry in layers, so the same model can be zoomed, re-dimensioned, analysed (e.g. coverage, interference) and shared instantly with other engineers. For telecom engineers this means a tower site, PCB or network plan can be modified and re-issued in minutes instead of redrawn by hand.</p>',
    visual:{ init:function(root,H){
      var s=SV(H,root,720,360), g=H.svgEl(s,'g');
      var c=H.controls(root);
      var layers={structure:true,antenna:true,coverage:true,dims:true,cable:false};
      var tb=H.el('div',{'class':'ctl',style:{flex:'1 1 100%'}},c);
      var names=[['structure','Tower structure','c6'],['antenna','Antennas','c1'],['coverage','RF coverage','c3'],['cable','Fibre backhaul','c2'],['dims','Dimensions','c5']];
      names.forEach(function(n){ var b=H.button(tb,'<span class="v'+n[2].slice(1)+'">■</span> '+n[1],function(){ layers[n[0]]=!layers[n[0]]; b.style.opacity=layers[n[0]]?1:0.4; draw(); }); b.style.opacity=layers[n[0]]?1:0.4; b.style.marginRight='6px'; });
      var sTilt=H.slider(c,{label:'Antenna down-tilt',min:0,max:12,step:0.5,value:4,unit:'°',color:H.colors.c1,onInput:draw});
      var sHt=H.slider(c,{label:'Mount height',min:20,max:60,step:1,value:40,unit:'m',color:H.colors.c6,onInput:draw});
      var ro=H.readout(root);
      function draw(){
        H.clear(g); var tilt=sTilt.value, ht=sHt.value; var sc=5, gy=320, tx=140;
        /* grid like CAD */
        for (var x=0;x<=720;x+=40) H.svgEl(g,'line',{x1:x,y1:0,x2:x,y2:360,stroke:'#16202f'});
        for (var y=0;y<=360;y+=40) H.svgEl(g,'line',{x1:0,y1:y,x2:720,y2:y,stroke:'#16202f'});
        H.svgEl(g,'line',{x1:0,y1:gy,x2:720,y2:gy,stroke:H.colors.fg2,'stroke-width':1.5});
        var top=gy-ht*sc;
        if (layers.structure){ H.svgEl(g,'path',{d:'M'+(tx-18)+','+gy+' L'+(tx-4)+','+(top-10)+' L'+(tx+4)+','+(top-10)+' L'+(tx+18)+','+gy,fill:'none',stroke:H.colors.c6,'stroke-width':2});
          for (var k=0;k<6;k++){ var y1=gy-(k)*(gy-top)/6, y2=gy-(k+1)*(gy-top)/6, w1=18-14*k/6, w2=18-14*(k+1)/6; H.svgEl(g,'line',{x1:tx-w1,y1:y1,x2:tx+w2,y2:y2,stroke:H.colors.c6,'stroke-width':1}); } }
        var dist = tilt>0 ? ht/Math.tan(tilt*Math.PI/180) : 2000;
        var dpx=Math.min(560, dist*sc/10);
        if (layers.coverage){ var spread=6*Math.PI/180; var a1=(tilt*Math.PI/180)-spread, a2=(tilt*Math.PI/180)+spread;
          var r=600; H.svgEl(g,'path',{d:'M'+(tx+10)+','+top+' L'+(tx+10+r*Math.cos(Math.max(a1,-0.1)))+','+(top+r*Math.sin(Math.max(a1,-0.1)))+' L'+(tx+10+r*Math.cos(a2))+','+(top+r*Math.sin(a2))+' Z',fill:'rgba(46,204,113,0.12)',stroke:H.colors.c3,'stroke-dasharray':'4 4'});
          H.svgEl(g,'line',{x1:tx+10,y1:top,x2:tx+10+dpx,y2:Math.min(gy,top+dpx*Math.tan(tilt*Math.PI/180)/(1)),stroke:H.colors.c3,'stroke-width':1.5}); }
        if (layers.antenna){ H.svgEl(g,'rect',{x:tx+4,y:top-14,width:8,height:28,fill:H.colors.c1,transform:'rotate('+tilt+' '+(tx+8)+' '+top+')'}); }
        if (layers.cable){ H.svgEl(g,'path',{d:'M'+tx+','+gy+' L'+tx+','+(gy+20)+' L700,'+(gy+20),fill:'none',stroke:H.colors.c2,'stroke-width':3}); stxt(g,H,560,gy+34,'fibre to exchange',H.colors.c2,11); }
        if (layers.dims){ H.dimension(g,tx-40,gy,tx-40,top,ht+' m',-24); if (tilt>0 && dpx<560) H.dimension(g,tx+10,gy,tx+10+dpx,gy,H.fmt(dist)+' m (beam centre)',-14); }
        stxt(g,H,560,24,'CAD layers · scale 1:'+rnd(1000/sc),H.colors.muted,11);
        ro.innerHTML='Main-beam ground intercept d = h / tan(tilt) = '+ht+' / tan '+tilt+'° = <b>'+(tilt>0?H.fmt(dist)+' m':'∞ (horizon)')+'</b>\nCAD lets the engineer change one parameter and instantly update the drawing, coverage and dimensions — then issue the revision electronically to the rigging crew.';
      }
      draw();
    }},
    formula:'<table style="width:100%;border-collapse:collapse;font-size:13px;margin-top:8px;line-height:1.4"><tr><th style="border:1px solid #2a3850;padding:4px 8px;text-align:left;background:#121a27;color:#c9d4e5">CAD feature</th><th style="border:1px solid #2a3850;padding:4px 8px;text-align:left;background:#121a27;color:#c9d4e5">Benefit to telecom engineers</th></tr><tr><td style="border:1px solid #2a3850;padding:4px 8px;vertical-align:top">Layers</td><td style="border:1px solid #2a3850;padding:4px 8px;vertical-align:top">Separate <span class="v6">structure</span>, <span class="v1">antennas</span>, <span class="v3">coverage</span>, <span class="v2">cabling</span> for each trade</td></tr><tr><td style="border:1px solid #2a3850;padding:4px 8px;vertical-align:top">Accuracy &amp; scale</td><td style="border:1px solid #2a3850;padding:4px 8px;vertical-align:top">Exact geometry; automatic dimensions (AS1100)</td></tr><tr><td style="border:1px solid #2a3850;padding:4px 8px;vertical-align:top">Edit &amp; reuse</td><td style="border:1px solid #2a3850;padding:4px 8px;vertical-align:top">Symbol libraries (AS1102), rapid revisions, version control</td></tr><tr><td style="border:1px solid #2a3850;padding:4px 8px;vertical-align:top">Simulation / analysis</td><td style="border:1px solid #2a3850;padding:4px 8px;vertical-align:top">RF coverage modelling, PCB routing, FEA of towers</td></tr><tr><td style="border:1px solid #2a3850;padding:4px 8px;vertical-align:top">Communication</td><td style="border:1px solid #2a3850;padding:4px 8px;vertical-align:top">3D renders for clients; files shared instantly worldwide; CAM output</td></tr></table>',
    trap:'<b>Trap:</b> “Justify” needs a <b>judgement with reasons</b> — e.g. “CAD is essential because … which reduces cost/error …”. Simply listing features (“it has layers, it is fast”) only earns part marks.',
    check:{ q:'Justify the use of computer graphics/CAD as both a communication tool and a problem-solving device in the design of a new mobile phone tower installation. (4 marks)', marks:4,
      steps:['Communication: CAD drawings to AS1100 standards are unambiguous and can be sent instantly to councils, clients, riggers and electrical contractors; 3D renders show the community the visual impact.','Layers let each trade see only relevant information (structure, antenna, cabling), reducing errors.','Problem solving: engineers can model antenna height/tilt and RF coverage, test alternatives and run structural analysis before building, saving cost and time.','Judgement: CAD is therefore essential — it reduces errors and rework and speeds approval compared with manual drawing.'],
      criteria:[['Clear judgement made',1],['Justifies CAD as communication tool with example',1],['Justifies CAD as problem-solving device with example',1],['Relates to telecommunications context',1]] }
  });

  /* ---- 15. Collaborative work ---- */
  t3.points.push({
    id:'e4b-t3-4', title:'Collaborative work practices',
    syllabus:'collaborative work practices — work with others and identify the benefits of working as a team',
    intuition:'<p>Telecom projects (a 5G rollout, an undersea cable) mix RF, civil, software and project-management skills that no single engineer has. Teams divide the work and review each other’s designs — but every extra member adds communication links, so clear roles and shared tools matter.</p>',
    visual:{ init:function(root,H){
      var s=SV(H,root,720,340), g=H.svgEl(s,'g');
      var c=H.controls(root);
      var sn=H.slider(c,{label:'Team size <span class="v1">n</span>',min:2,max:12,step:1,value:6,color:H.colors.c1,onInput:draw});
      var tm=H.toggle(c,{label:'Structure',options:[{value:0,label:'Everyone ↔ everyone'},{value:1,label:'Hub (project manager)'}],value:0,onChange:draw});
      var ro=H.readout(root);
      var roles=['Project mgr','RF engineer','Network eng.','Civil/structural','Software','Electrical','Safety officer','Client rep','Drafter (CAD)','Test engineer','Procurement','Environmental'];
      function draw(){
        H.clear(g); var n=sn.value, hub=tm.value===1, cx=200, cy=175, R=130;
        var pts=[]; for (var i=0;i<n;i++){ var a=-Math.PI/2+i*TAU/n; pts.push([cx+R*Math.cos(a), cy+R*Math.sin(a)]); }
        var links=0;
        if (hub){ for (i=1;i<n;i++){ H.svgEl(g,'line',{x1:pts[0][0],y1:pts[0][1],x2:pts[i][0],y2:pts[i][1],stroke:H.colors.c3,'stroke-width':1.6}); links++; } }
        else for (i=0;i<n;i++) for (var j=i+1;j<n;j++){ H.svgEl(g,'line',{x1:pts[i][0],y1:pts[i][1],x2:pts[j][0],y2:pts[j][1],stroke:H.colors.c2,'stroke-width':1,opacity:0.7}); links++; }
        pts.forEach(function(p,i){ H.svgEl(g,'circle',{cx:p[0],cy:p[1],r:9,fill:i===0?H.colors.c5:H.colors.c1}); stxt(g,H,p[0]+(p[0]<cx?-12:12),p[1]+(p[1]<cy?-8:16),roles[i],H.colors.fg2,10,p[0]<cx?'end':'start'); });
        /* Gantt */
        var gx=420; stxt(g,H,gx,30,'Shared schedule (Gantt)',H.colors.fg,13,'start',600);
        var tasks=[['Site survey',0,2,'c3'],['RF design',1,3,'c1'],['Structural design',2,3,'c6'],['Approvals',3,3,'c5'],['Build & install',5,3,'c2'],['Commission/test',7,2,'c4']];
        tasks.forEach(function(t,i){ var y=50+i*34; stxt(g,H,gx,y+15,t[0],H.colors.fg2,11); H.svgEl(g,'rect',{x:gx+110+t[1]*18,y:y+3,width:t[2]*18*Math.max(0.5,Math.min(1.4,6/n+0.4)),height:16,rx:3,fill:H.colors[t[3]],opacity:0.8}); });
        stxt(g,H,gx,270,'More people → tasks run in parallel (shorter bars)',H.colors.muted,11);
        stxt(g,H,gx,286,'but more links to manage.',H.colors.muted,11);
        ro.innerHTML='Communication channels: '+(hub?'hub = n − 1 = ':'n(n − 1)/2 = ')+'<b>'+links+'</b>   (full mesh for n = '+n+' would be '+(n*(n-1)/2)+')\nBenefits: shared expertise, parallel work, peer review catches errors, creativity; needs clear roles, meetings, shared CAD/cloud files.';
      }
      draw();
    }},
    formula:'<div class="eq"><span class="e">channels = <span class="frac"><span><span class="v1">n</span>(<span class="v1">n</span> − 1)</span><span>2</span></span></span></div><table style="width:100%;border-collapse:collapse;font-size:13px;margin-top:8px;line-height:1.4"><tr><th style="border:1px solid #2a3850;padding:4px 8px;text-align:left;background:#121a27;color:#c9d4e5">Team benefit</th><th style="border:1px solid #2a3850;padding:4px 8px;text-align:left;background:#121a27;color:#c9d4e5">Practice that delivers it</th></tr><tr><td style="border:1px solid #2a3850;padding:4px 8px;vertical-align:top">Range of expertise</td><td style="border:1px solid #2a3850;padding:4px 8px;vertical-align:top">Defined roles (RF, civil, software, PM)</td></tr><tr><td style="border:1px solid #2a3850;padding:4px 8px;vertical-align:top">Faster delivery</td><td style="border:1px solid #2a3850;padding:4px 8px;vertical-align:top">Parallel tasks on a shared Gantt chart</td></tr><tr><td style="border:1px solid #2a3850;padding:4px 8px;vertical-align:top">Fewer errors</td><td style="border:1px solid #2a3850;padding:4px 8px;vertical-align:top">Design reviews, version-controlled CAD</td></tr><tr><td style="border:1px solid #2a3850;padding:4px 8px;vertical-align:top">Better solutions</td><td style="border:1px solid #2a3850;padding:4px 8px;vertical-align:top">Brainstorming, consensus decisions</td></tr></table>',
    trap:'<b>Trap:</b> “Identify the benefits” requires <b>specific</b> benefits tied to engineering outcomes (e.g. peer review reduces design errors) — not generic statements like “teamwork is good”.',
    check:{ q:'A telecommunications design team has 6 members who all communicate directly with each other. (a) Calculate the number of communication channels. (b) Explain how appointing a project manager as a communication hub changes this. (c) Identify TWO benefits of working as a team on a fibre network rollout. (4 marks)', marks:4,
      steps:['Channels = n(n − 1)/2 = 6 × 5 / 2 = <b>15</b>','With a hub, each member communicates via the PM: n − 1 = <b>5</b> channels — simpler coordination, but PM becomes a bottleneck.','Benefit 1: combines expertise (network design, civil trenching, splicing, safety) that no individual has.','Benefit 2: tasks run in parallel and designs are peer-reviewed, reducing time and errors.'],
      criteria:[['Correct number of channels',1],['Explains hub structure effect',1],['Two specific, relevant benefits',2]] }
  });

  /* ---- 16. Engineering report ---- */
  t3.points.push({
    id:'e4b-t3-5', title:'Engineering Report: telecom profession',
    syllabus:'complete an Engineering Report on the telecommunications engineering profession (work, managers, technologies, innovations, health &amp; safety, ethics, careers, training)',
    intuition:'<p>An Engineering Report is a structured document with numbered headings, graphics and a conclusion with recommendations. For the telecom profession, each syllabus aspect becomes a section backed by real examples (NBN, 5G, LEO satellites).</p>',
    visual:{ init:function(root,H){
      var s=SV(H,root,720,360), g=H.svgEl(s,'g');
      var c=H.controls(root);
      var secs=[
        ['Nature & range of work','RF/network design, fibre & satellite systems, software-defined networks, testing, maintenance, consulting.','c1'],
        ['Engineers as managers','Lead multidisciplinary teams, budgets, schedules (Gantt), risk, procurement, stakeholder liaison.','c2'],
        ['Unique technologies','Fibre optics & DWDM, 5G NR/MIMO, LEO satellites, microwave links, SDN/cloud, IoT.','c3'],
        ['Projects & innovations','NBN fibre upgrades, 5G mmWave, Starlink/LEO broadband, subsea cables, Li-Fi, 6G research.','c4'],
        ['Health & safety','Working at heights on towers, RF/EMR exposure limits (ARPANSA), laser eye safety, trenching, WHS Act.','c5'],
        ['Ethics','Privacy/data security, equitable rural access, EMR community concerns, honesty in reporting, Engineers Australia Code.','c6'],
        ['Career prospects','Strong demand: network, RF, cyber-security, satellite; telcos, defence, consultants, NBN Co.','c1'],
        ['Training','B.Eng (Electrical/Telecom/Electronic), Engineers Australia accreditation, CPD, vendor certifications; also trade/technician paths.','c3']
      ];
      var sel=0;
      var tb=H.el('div',{'class':'ctl',style:{flex:'1 1 100%'}},c);
      var shortN=['Work','Managers','Technologies','Projects','Health & safety','Ethics','Careers','Training'];
      var btns=secs.map(function(sc,i){ var b=H.button(tb,shortN[i],function(){ sel=i; draw(); }); b.style.margin='2px'; return b; });
      var ro=H.readout(root);
      function draw(){
        H.clear(g);
        btns.forEach(function(b,i){ b.style.outline=i===sel?'2px solid var(--accent)':'none'; });
        /* report page skeleton */
        H.svgEl(g,'rect',{x:20,y:10,width:250,height:340,rx:6,fill:'#141c2a',stroke:H.colors.line2});
        var parts=['Title page','Executive summary','Table of contents','Introduction'].concat(secs.map(function(s2,i){ return (i+5)+'. '+s2[0]; })).concat(['Conclusion & recommendations','References / appendices']);
        parts.forEach(function(p,i){ var y=30+i*22; var isSec = i>=4 && i<12; var on = isSec && (i-4)===sel; H.svgEl(g,'rect',{x:32,y:y-12,width:226,height:18,rx:3,fill:on?'rgba(255,255,255,0.10)':'none'}); stxt(g,H,40,y+1,p,on?H.colors[secs[i-4][2]]:(isSec?H.colors.fg2:H.colors.muted),11,'start',on?700:400); });
        var sc=secs[sel], col=H.colors[sc[2]];
        H.svgEl(g,'rect',{x:300,y:10,width:400,height:200,rx:8,fill:'#111a28',stroke:col,'stroke-width':1.6});
        stxt(g,H,316,38,(sel+5)+'. '+sc[0],col,15,'start',700);
        var words=sc[1].split(' '), line='', ly=64; words.forEach(function(w){ if ((line+w).length>52){ stxt(g,H,316,ly,line,H.colors.fg,12.5); ly+=20; line=''; } line+=w+' '; }); stxt(g,H,316,ly,line,H.colors.fg,12.5);
        stxt(g,H,316,190,'Support with: graphs, photos, CAD drawings, cited data',H.colors.muted,11);
        /* presentation checklist */
        var ck=['Numbered headings & sub-headings','Graphics labelled & referenced in text','Calculations shown with units','Third person, past tense, concise','Referenced sources (Harvard/APA)','Word-processor + spreadsheet + CAD'];
        ck.forEach(function(k,i){ stxt(g,H,310+(i%2)*200,240+Math.floor(i/2)*26,'✓ '+k,H.colors.c3,11); });
        ro.innerHTML='Section '+(sel+5)+' of the report — click other headings. A complete report covers all 8 syllabus aspects plus an introduction, conclusion and recommendations.';
      }
      draw();
    }},
    formula:'<table style="width:100%;border-collapse:collapse;font-size:13px;margin-top:8px;line-height:1.4"><tr><th style="border:1px solid #2a3850;padding:4px 8px;text-align:left;background:#121a27;color:#c9d4e5">Report element</th><th style="border:1px solid #2a3850;padding:4px 8px;text-align:left;background:#121a27;color:#c9d4e5">Purpose</th></tr><tr><td style="border:1px solid #2a3850;padding:4px 8px;vertical-align:top">Title page, executive summary, contents</td><td style="border:1px solid #2a3850;padding:4px 8px;vertical-align:top">Orientation; key findings at a glance</td></tr><tr><td style="border:1px solid #2a3850;padding:4px 8px;vertical-align:top">Introduction</td><td style="border:1px solid #2a3850;padding:4px 8px;vertical-align:top">Aim and scope of the report</td></tr><tr><td style="border:1px solid #2a3850;padding:4px 8px;vertical-align:top">Body (numbered sections)</td><td style="border:1px solid #2a3850;padding:4px 8px;vertical-align:top"><span class="v1">Nature of work</span>, <span class="v2">managers</span>, <span class="v3">technologies</span>, <span class="v4">innovations</span>, <span class="v5">health &amp; safety</span>, <span class="v6">ethics</span>, careers, training</td></tr><tr><td style="border:1px solid #2a3850;padding:4px 8px;vertical-align:top">Conclusion &amp; recommendations</td><td style="border:1px solid #2a3850;padding:4px 8px;vertical-align:top">Answers the aim; justified actions</td></tr><tr><td style="border:1px solid #2a3850;padding:4px 8px;vertical-align:top">References, appendices</td><td style="border:1px solid #2a3850;padding:4px 8px;vertical-align:top">Credibility; detailed data, calculations, drawings</td></tr></table>',
    trap:'<b>Trap:</b> A conclusion must <b>not introduce new information</b> — it summarises findings and gives recommendations based on the body. Also distinguish health &amp; safety (WHS hazards to workers/public) from ethics (right conduct, privacy, equity).',
    check:{ q:'As part of an Engineering Report on the telecommunications engineering profession: (a) outline TWO health and safety issues specific to telecommunications engineers, and (b) explain ONE ethical responsibility a telecommunications engineer has to the community. (4 marks)', marks:4,
      steps:['H&amp;S 1: Working at heights on towers and masts — requires harnesses, fall-arrest systems, rescue plans and WHS training.','H&amp;S 2: Exposure to RF electromagnetic radiation near transmitting antennas — exclusion zones and ARPANSA exposure limits; also laser light from fibre ends can damage eyes.','Ethics: protect users’ privacy and data security (e.g. interception, metadata), and ensure equitable access (rural/remote coverage), acting honestly per the Engineers Australia Code of Ethics.'],
      criteria:[['First relevant H&amp;S issue with control/explanation',1],['Second relevant H&amp;S issue with control/explanation',1],['Identifies an ethical responsibility',1],['Explains why/how it applies to the community',1]] }
  });

  HSC.registerModule({ subject:'engineering', id:'e4', title:'Telecommunications Engineering', order:4, part:2, topics:[t1,t2,t3] });
})();
