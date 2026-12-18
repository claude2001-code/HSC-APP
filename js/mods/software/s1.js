(function(){
  var BG = '#0f141d';
  function T(H,g,x,y,s,o){ o=o||{}; return H.svgEl(g,'text',{x:x,y:y,fill:o.fill||H.colors.fg2,'font-size':o.size||12,'text-anchor':o.anchor||'middle','font-weight':o.bold?700:400,'font-family':o.mono?'ui-monospace,Consolas,monospace':null},s); }
  function box(H,g,x,y,w,h,label,col,o){ o=o||{};
    H.svgEl(g,'rect',{x:x,y:y,width:w,height:h,rx:o.rx==null?8:o.rx,fill:o.fill||BG,stroke:col,'stroke-width':o.sw||1.6,opacity:o.op==null?1:o.op});
    var ls = Array.isArray(label)?label:[label]; var lh=(o.size||12)+3, y0=y+h/2-(ls.length-1)*lh/2+(o.size||12)/2.6;
    ls.forEach(function(s,i){ T(H,g,x+w/2,y0+i*lh,s,{fill:o.tc||H.colors.fg,size:o.size||12,bold:o.bold,mono:o.mono}); });
  }
  function onoff(H,ctl,label,cb,v){ return H.toggle(ctl,{label:label,options:[{value:0,label:'Off'},{value:1,label:'On'}],value:v||0,onChange:cb}); }
  function pct(v){ return Math.round(v)+'%'; }
  function bar(H,g,x,y,w,h,frac,col,label){ H.svgEl(g,'rect',{x:x,y:y,width:w,height:h,rx:4,fill:'#182131',stroke:H.colors.line2}); H.svgEl(g,'rect',{x:x,y:y,width:Math.max(0,w*H.clamp(frac,0,1)),height:h,rx:4,fill:col}); if(label) T(H,g,x,y-5,label,{anchor:'start',size:11.5,fill:H.colors.fg2}); }

  HSC.registerModule({
    subject:'software', id:'s1', title:'Secure software architecture', order:1, part:1,
    topics:[
    /* ================= DESIGNING SOFTWARE ================= */
    { id:'s1a-t1', title:'Designing software', iq:'Why build security in from the start, and how do the development steps and the users shape secure design?',
      points:[
      { id:'s1a-t1-1', title:'Benefits of developing secure software',
        syllabus:'describe the benefits of developing secure software, including data protection and minimising cyber attacks and vulnerabilities',
        intuition:'<p>Secure software is like a building with locks, alarms and fire doors designed into the plans, not bolted on after a break-in. Each control closes a door an attacker could use, so fewer attacks succeed, and if one does get through the stolen data is still protected.</p>',
        visual:{ init:function(root,H){
          var s=H.svg(root,720,300), g=H.svgEl(s,'g'); var st={enc:0,val:0,acl:0};
          var ctl=H.controls(root);
          onoff(H,ctl,'Encrypt data at rest',function(v){st.enc=v;draw();});
          onoff(H,ctl,'Validate input',function(v){st.val=v;draw();});
          onoff(H,ctl,'Access control',function(v){st.acl=v;draw();});
          var ro=H.readout(root);
          function draw(){ H.clear(g); var C=H.colors;
            box(H,g,20,120,100,60,['Attacker'],C.bad,{bold:1});
            box(H,g,300,24,140,252,[''],C.c1,{op:.9}); T(H,g,370,44,'Application',{fill:C.c1,bold:1,size:13});
            box(H,g,570,80,130,140,[''],C.c3); T(H,g,635,100,'Database',{fill:C.c3,bold:1,size:13});
            var ys=[80,150,220], names=['SQL injection','Open /admin page','Steal DB file'], blocked=[st.val,st.acl,0];
            names.forEach(function(n,i){ var y=ys[i], ok=blocked[i];
              H.arrow(g,120,150,ok?285:296,y,ok?C.good:C.bad,2.2);
              T(H,g,210,y-(y<150?8:y>150?-16:8),n,{size:11.5,fill:C.fg2});
              if(ok){ T(H,g,296,y+4,'🛡 blocked',{anchor:'end',size:11,fill:C.good,bold:1}); }
              else if(i<2){ H.arrow(g,440,y,568,100+i*30,C.bad,2.2,{dash:'5 4'}); }
              else { H.arrow(g,120,150,560,215,C.bad,2.2,{dash:'5 4'}); }
            });
            box(H,g,585,125,100,78,st.enc?['a9f3c7…e1','7b2d90…4c','(ciphertext)']:['Alice 0412 345 678','Bob  4111 1111…','(plain text)'],st.enc?C.good:C.bad,{size:10.5,mono:1,tc:st.enc?C.good:C.bad});
            var blk=st.val+st.acl; var reach=(!st.val)||(!st.acl)||true; var usable=(!st.enc)||(!st.acl);
            ro.innerHTML='<b>Attacks blocked:</b> '+(blk)+'/2 at the app (stolen file always reaches the data) &nbsp;|&nbsp; <b>Attacker can read the data:</b> <span style="color:'+(usable?C.bad:C.good)+'">'+(usable?'YES – data exposed':'NO – ciphertext only')+'</span>';
          }
          draw();
        }},
        formula:'<div class="eq"><span class="e"><span class="v1">Risk</span> = <span class="v2">Likelihood</span> × <span class="v3">Impact</span></span></div><ul class="vars"><li><b class="v2">Likelihood</b> how easy an attack is (reduced by validation, access control, patching)</li><li><b class="v3">Impact</b> damage if it succeeds (reduced by encryption, backups, least privilege)</li><li><b class="v1">Risk</b> secure design lowers both factors; fixing flaws late costs far more than designing them out</li></ul>',
        trap:'<b>Trap:</b> “Secure software stops all attacks” is wrong. Secure design <i>minimises</i> vulnerabilities and limits damage (e.g. encrypted data is still protected if stolen). Always link a benefit to the scenario given.',
        check:{ q:'A school develops an app that stores student names, addresses and medical notes. Explain TWO benefits to the school of developing this app as secure software.', marks:4,
          steps:['Benefit 1 – <b>data protection</b>: encrypting the medical notes and restricting access by role means that if the database is stolen or a teacher\'s account is misused, student information stays confidential, protecting students and the school from privacy breaches and legal penalties.','Benefit 2 – <b>minimising attacks and vulnerabilities</b>: validating form input and using patched libraries closes common weaknesses such as SQL injection, so fewer attacks succeed, the app stays available, and there is less cost and reputational damage from repairing a breach.','Each benefit is stated <i>and</i> explained with a link to the school scenario.'],
          criteria:[['Identifies a benefit (data protection) and explains it with reference to the student data',2],['Identifies a benefit (fewer attacks/vulnerabilities) and explains it with reference to the app',2]] } },

      { id:'s1a-t1-2', title:'Fundamental development steps for secure code',
        syllabus:'interpret and apply fundamental software development steps to develop secure code: requirements definition, specifications, design, development, integration, testing and debugging, installation, maintenance',
        intuition:'<p>Developers move through set stages, and security is a task at every stage, not a final check. A flaw caught while writing requirements costs a conversation to fix; the same flaw found after installation costs a patch, downtime and possibly a breach.</p>',
        visual:{ init:function(root,H){
          var STG=[
            ['Requirements','Identify what must be protected: sensitive data, user roles, laws (Privacy Act).','Requirements document'],
            ['Specifications','Make it measurable: AES-256 at rest, hashed + salted passwords, 15-min timeout.','Software specification'],
            ['Design','Threat model; structure charts and DFDs; least privilege; mark trust boundaries.','Secure design diagrams'],
            ['Development','Follow secure-coding standards; validate input; no hard-coded secrets; peer code review.','Reviewed source code'],
            ['Integration','Join modules, APIs and third-party libraries; check dependencies for known flaws.','Integrated build'],
            ['Test & debug','Test invalid input; SAST/DAST; fix defects found; re-test after every fix.','Test results, fixed code'],
            ['Installation','Secure configuration; remove default accounts; signed installers; encrypted channels.','Deployed system'],
            ['Maintenance','Apply patches, monitor logs, respond to vulnerability reports, update dependencies.','Patched releases']];
          var cur=0, s=H.svg(root,720,310), g=H.svgEl(s,'g'), ctl=H.controls(root), ro=H.readout(root), bug=0;
          var sl=H.slider(ctl,{label:'Stage',min:1,max:8,step:1,value:1,choices:STG.map(function(x){return x[0];}),onInput:function(v){cur=v-1;draw();}});
          H.slider(ctl,{label:'A requirements flaw is found at stage',min:1,max:8,step:1,value:1,fmt:function(v){return v+'. '+STG[v-1][0];},onInput:function(v){bug=v-1;draw();}});
          function draw(){ H.clear(g); var C=H.colors;
            STG.forEach(function(st,i){ var x=20+(i%4)*174, y=i<4?16:92, on=i===cur;
              var b=box(H,g,x,y,160,62,[(i+1)+'. '+st[0]],on?C.accent:(i<cur?C.c3:C.line2),{bold:on,fill:on?'#162235':BG,size:12.5});
              H.svgEl(g,'rect',{x:x,y:y,width:160,height:62,rx:8,fill:'transparent',style:'cursor:pointer'}).addEventListener('click',function(){cur=i;sl.value=i+1;draw();});
              if(i===3||i===7){} else if(i%4!==3) H.arrow(g,x+161,y+31,x+173,y+31,C.muted,1.6);
            });
            H.arrow(g,100,80,100,92,C.muted,0.1);
            box(H,g,20,172,680,76,[''],C.accent,{fill:'#122033'});
            T(H,g,34,194,'Security activity:',{anchor:'start',fill:C.accent,bold:1,size:12.5});
            T(H,g,160,194,STG[cur][1],{anchor:'start',fill:C.fg,size:12.5});
            T(H,g,34,222,'Output:',{anchor:'start',fill:C.c2,bold:1,size:12.5}); T(H,g,95,222,STG[cur][2],{anchor:'start',fill:C.fg,size:12.5});
            var mult=Math.pow(2,bug); T(H,g,20,276,'Illustrative cost to fix a flaw made at requirements: ',{anchor:'start',size:12});
            bar(H,g,20,284,560,12,mult/128,mult>16?C.bad:mult>4?C.warn:C.good);
            T(H,g,590,295,mult+'× effort',{anchor:'start',fill:C.fg,bold:1,size:12.5});
            ro.innerHTML='Stage '+(cur+1)+' of 8: <b>'+STG[cur][0]+'</b> — flaw found in <b>'+STG[bug][0]+'</b> costs about <b>'+mult+'×</b> the effort of fixing it at requirements (illustrative doubling per stage).';
          }
          draw();
        }},
        formula:'<pre class="code"><span class="v1">1 Requirements</span> → <span class="v2">2 Specifications</span> → <span class="v3">3 Design</span> → <span class="v4">4 Development</span>\n      ↑                                                    ↓\n<span class="v6">8 Maintenance</span> ← <span class="v5">7 Installation</span> ← <span class="v1">6 Test &amp; debug</span> ← <span class="v2">5 Integration</span></pre><ul class="vars"><li><b class="v1">Each step</b> has a security task and an output that feeds the next step</li><li><b class="v6">Maintenance</b> feeds new requirements back into the cycle (patches, new threats)</li></ul>',
        trap:'<b>Trap:</b> do not describe security as “added at the testing stage”. Testing <i>finds</i> flaws; requirements, specifications and design are where security is <i>planned</i>. Also keep testing (finding errors) distinct from debugging (locating and fixing them).',
        check:{ q:'A developer is building an online ordering app that stores customers\' card tokens. Outline how security is addressed in THREE of the software development steps.', marks:3,
          steps:['<b>Requirements:</b> identify that card tokens are sensitive and that the app must comply with privacy law, so protecting them becomes a requirement.','<b>Design:</b> produce a data flow diagram showing where the tokens travel and mark a trust boundary so they are only sent over encrypted channels to the payment service.','<b>Testing and debugging:</b> run test cases with invalid or malicious input (e.g. SQL in the order form) and fix any defects found, re-testing afterwards.'],
          criteria:[['Identifies a development step and links a security task to it, in context',1],['Second step with a correct security task',1],['Third step with a correct security task',1]] } },

      { id:'s1a-t1-3', title:'End users and secure design features',
        syllabus:'describe how the capabilities and experience of end users influence the secure design features of software',
        intuition:'<p>Security that people cannot or will not use is not secure. A novice needs guidance and safe defaults; an expert tolerates more controls. If friction is too high, users create workarounds (sticky-note passwords), which defeats the control.</p>',
        visual:{ init:function(root,H){
          var s=H.svg(root,720,310), g=H.svgEl(s,'g'), ctl=H.controls(root), ro=H.readout(root);
          var st={skill:3,mfa:0,pwd:0,to:0,help:0};
          H.slider(ctl,{label:'User experience (1 novice – 10 expert)',min:1,max:10,step:1,value:3,onInput:function(v){st.skill=v;draw();}});
          onoff(H,ctl,'MFA prompt',function(v){st.mfa=v;draw();});
          onoff(H,ctl,'Long passphrase + 90-day reset',function(v){st.pwd=v;draw();});
          onoff(H,ctl,'2-min session timeout',function(v){st.to=v;draw();});
          onoff(H,ctl,'Plain-language guidance',function(v){st.help=v;draw();});
          function draw(){ H.clear(g); var C=H.colors, nov=st.skill<=4;
            box(H,g,20,16,300,270,[''],C.line2);
            T(H,g,170,40,'Login screen (what the user sees)',{fill:C.fg2,size:12,bold:1});
            box(H,g,40,56,260,32,'Username',C.line2,{tc:C.muted}); box(H,g,40,98,260,32,st.pwd?'Passphrase (14+ chars)':'Password (8+ chars)',C.line2,{tc:C.muted});
            var y=142;
            if(st.mfa){ box(H,g,40,y,260,32,nov?'Tap “Approve” on your phone':'Enter 6-digit TOTP / use security key',C.c1,{tc:C.c1,size:11.5}); y+=42; }
            if(st.help){ T(H,g,170,y+8,nov?'Tip: use 3 random words you can picture':'Hint: password manager supported',{fill:C.c3,size:11.5}); y+=22; }
            box(H,g,40,Math.min(y+4,240),260,32,'Sign in',C.accent,{bold:1,tc:C.accent});
            var f=Math.max(0,st.mfa*2+st.pwd*3+st.to*2-st.help*2);
            var usab=H.clamp(100-f*(11-st.skill)*3.2,0,100);
            var sec=20+st.mfa*35+st.pwd*20+st.to*10+st.help*5;
            var eff=usab<50?sec*0.6:sec;
            bar(H,g,360,50,330,16,sec/100,C.c1,'Designed security strength'); T(H,g,690,63,pct(sec),{anchor:'end',size:11,fill:C.fg});
            bar(H,g,360,110,330,16,usab/100,usab<50?C.bad:C.c3,'Usability for this user'); T(H,g,690,123,pct(usab),{anchor:'end',size:11,fill:C.fg});
            bar(H,g,360,170,330,16,eff/100,eff<sec?C.warn:C.accent,'Effective security in practice'); T(H,g,690,183,pct(eff),{anchor:'end',size:11,fill:C.fg});
            T(H,g,360,225,usab<50?'⚠ Friction too high: user writes password on a sticky note,':'✔ Users can complete the steps,',{anchor:'start',size:12,fill:usab<50?C.warn:C.good,bold:1});
            T(H,g,360,243,usab<50?'reuses passwords or disables controls (workaround).':'so the control actually protects the account.',{anchor:'start',size:12,fill:usab<50?C.warn:C.good,bold:1});
            ro.innerHTML='Friction f = <b>'+f+'</b> &nbsp; usability = 100 − f × (11 − experience) × 3.2 = <b>'+Math.round(usab)+'%</b> &nbsp; (model for illustration only)';
          }
          draw();
        }},
        formula:'<table class="crit"><tr><th>User</th><th>Design response</th></tr><tr><td><span class="v1">Novice / child</span></td><td>Safe defaults, plain-language prompts, push-approve MFA, limited options</td></tr><tr><td><span class="v2">Typical staff</span></td><td>Password manager support, clear error messages, session timeout with warning</td></tr><tr><td><span class="v3">Expert / admin</span></td><td>Hardware keys, advanced settings, audit logs, granular permissions</td></tr><tr><td><span class="v4">Accessibility needs</span></td><td>Screen-reader labels, alternatives to CAPTCHAs/SMS</td></tr></table>',
        trap:'<b>Trap:</b> stronger is not always better. Describe the <i>trade-off</i>: tailor the control to the user\'s capability, otherwise they bypass it. Name a specific design feature (e.g. push-approve MFA) and tie it to the stated user group.',
        check:{ q:'A bank\'s mobile app is used by customers aged 16 to 90 with very different technical experience. Describe how the capabilities and experience of these users influence the secure design features of the app.', marks:4,
          steps:['Less experienced users cannot be expected to manage complex security settings, so the design uses safe defaults, plain-language prompts and simple controls such as fingerprint login or push-approve MFA.','Users with accessibility needs (e.g. vision impairment) require screen-reader support and alternatives to codes that are hard to read, so security does not exclude them.','If controls are too difficult (long forced passwords, constant timeouts), users create workarounds such as writing passwords down, so developers balance security and usability.','More experienced users can be offered optional advanced features such as hardware security keys or transaction limits they set themselves.'],
          criteria:[['Links user capability/experience to a specific secure design feature, in context',2],['Describes the usability/security balance or workaround risk',1],['Describes a second user group or feature (accessibility/expert) correctly',1]] } }
      ] },

    /* ================= DEVELOPING SECURE CODE ================= */
    { id:'s1a-t2', title:'Developing secure code', iq:'How do developers design, build and test code so that it protects data, users and systems?',
      points:[
      { id:'s1a-t2-1', title:'Security concepts: CIA, authentication, authorisation, accountability',
        syllabus:'explore fundamental software design security concepts: confidentiality, integrity, availability, authentication, authorisation, accountability',
        intuition:'<p>Each concept answers a different question: who can read it, has it been changed, can I reach it, who are you, what may you do, and who did it. A single attack usually breaks one of these, so pick the matching control.</p>',
        visual:{ init:function(root,H){
          var D={
            conf:['Confidentiality','Eavesdropper reads “Pay $100 to Sam” on the network','Encryption (TLS, AES)','Pay $100 to Sam','Pay $100 to Sam','9f#a2%Zk1…'],
            integ:['Integrity','Attacker alters the amount in transit','Hash / digital signature / checksum','Pay $100 to Sam','Pay $900 to Sam','Hash mismatch → rejected'],
            avail:['Availability','Botnet floods the server with requests (DoS)','Redundancy, rate limiting, backups','Pay $100 to Sam','(no reply – server down)','Traffic filtered, server answers'],
            authn:['Authentication','Impostor logs in as Sam using a stolen password','Password + MFA, biometrics','Login: sam','Login accepted for impostor','Second factor fails → denied'],
            authz:['Authorisation','Student account opens the /admin/marks page','Role-based access control (least privilege)','GET /admin/marks','Marks of all students shown','403 Forbidden for role “student”'],
            acct:['Accountability','Marks deleted and nobody knows who did it','Audit logs with user ID + timestamp','DELETE record 412','Deleted – no trace','Log: 10:42 teacher_j deleted 412']};
          var keys=Object.keys(D), cur='conf', on=0, s=H.svg(root,720,290), g=H.svgEl(s,'g'), ctl=H.controls(root), ro=H.readout(root);
          H.toggle(ctl,{label:'Concept',options:keys.map(function(k){return {value:k,label:D[k][0]};}),value:'conf',onChange:function(v){cur=v;draw();}});
          onoff(H,ctl,'Control applied',function(v){on=v;draw();});
          function draw(){ H.clear(g); var C=H.colors, d=D[cur];
            box(H,g,20,100,120,70,['User / client'],C.c1,{bold:1}); box(H,g,580,100,120,70,['Server'],C.c3,{bold:1});
            H.arrow(g,142,135,578,135,on?C.good:C.fg2,2.4);
            T(H,g,360,125,d[3],{fill:C.fg,size:13,bold:1});
            box(H,g,255,24,210,48,['Attack / failure',d[1].length>46?d[1].slice(0,46)+'…':d[1]],C.bad,{size:10.5,tc:C.bad});
            H.arrow(g,360,74,360,112,C.bad,1.8,{dash:'4 3'});
            box(H,g,230,200,260,52,[on?'Control working: '+d[2]:'No control',on?d[5]:d[4]],on?C.good:C.bad,{size:11.5,tc:on?C.good:C.bad});
            ro.innerHTML='<b>'+d[0]+'</b> — control: '+d[2]+'. Outcome: <span style="color:'+(on?C.good:C.bad)+'">'+(on?d[5]:d[4])+'</span>';
          }
          draw();
        }},
        formula:'<table class="crit"><tr><th>Concept</th><th>Question it answers</th><th>Typical control</th></tr><tr><td><span class="v1">Confidentiality</span></td><td>Who may read it?</td><td>Encryption</td></tr><tr><td><span class="v2">Integrity</span></td><td>Is it unaltered?</td><td>Hashes, signatures</td></tr><tr><td><span class="v3">Availability</span></td><td>Can I use it?</td><td>Backups, redundancy</td></tr><tr><td><span class="v4">Authentication</span></td><td>Who are you?</td><td>Password, MFA</td></tr><tr><td><span class="v5">Authorisation</span></td><td>What may you do?</td><td>Roles, permissions</td></tr><tr><td><span class="v6">Accountability</span></td><td>Who did it?</td><td>Audit logs</td></tr></table>',
        trap:'<b>Trap:</b> authentication (proving who you are) is not authorisation (what you are allowed to do). A logged-in student is authenticated but must still be denied admin pages.',
        check:{ q:'A hospital system lets a nurse log in with a username and password, then view only the patients on her ward. Every record view is saved with her ID and the time. Identify the security concept shown by each of these THREE features.', marks:3,
          steps:['Logging in with username and password – <b>authentication</b> (verifying identity).','Viewing only patients on her ward – <b>authorisation</b> (permissions limit what the verified user may do; also supports confidentiality).','Saving her ID and the time for each view – <b>accountability</b> (actions can be traced to a user via an audit log).'],
          criteria:[['Authentication identified for the login',1],['Authorisation identified for ward-only access',1],['Accountability identified for the audit record',1]] } },

      { id:'s1a-t2-2', title:'Applying security features: data protection, privacy, compliance',
        syllabus:'apply security features incorporated into software including data protection, security, privacy and regulatory compliance',
        intuition:'<p>Different fields need different treatment: passwords are hashed (never recoverable), card numbers are encrypted or tokenised, and data you do not need is not collected. Laws such as the Australian Privacy Act 1988 (APPs) require reasonable steps to secure data and to collect only what is necessary.</p>',
        visual:{ init:function(root,H){
          var F=[['Password','hash','Salted hash – cannot be reversed'],['Card number','enc','Encrypted/tokenised, show last 4 only'],['Date of birth','none','Do not collect unless needed (minimise)'],['Email','enc','Encrypted at rest, used only for stated purpose'],['Health note','enc','Encrypted + role-restricted access']];
          var OPT=['plain','hash','enc','mask','none'], LBL={plain:'Plain text',hash:'Hashed',enc:'Encrypted',mask:'Masked',none:'Not collected'};
          var ok={0:['hash'],1:['enc'],2:['none'],3:['enc'],4:['enc']}, st=[0,0,0,0,0];
          var s=H.svg(root,720,300), g=H.svgEl(s,'g'), ro=H.readout(root); H.caption(root,'Click a field\'s treatment to cycle it: Plain → Hashed → Encrypted → Masked → Not collected.');
          function draw(){ H.clear(g); var C=H.colors, good=0;
            T(H,g,20,22,'Field',{anchor:'start',bold:1,fill:C.fg}); T(H,g,200,22,'Stored as (click)',{anchor:'start',bold:1,fill:C.fg}); T(H,g,420,22,'Compliance check',{anchor:'start',bold:1,fill:C.fg});
            F.forEach(function(f,i){ var y=36+i*50, t=OPT[st[i]], pass=ok[i].indexOf(t)>=0; if(pass) good++;
              T(H,g,20,y+27,f[0],{anchor:'start',fill:C.fg2,size:13});
              var r=box(H,g,190,y+6,200,36,LBL[t],pass?C.good:C.bad,{tc:pass?C.good:C.bad,bold:1});
              var hit=H.svgEl(g,'rect',{x:190,y:y+6,width:200,height:36,fill:'transparent',style:'cursor:pointer'}); hit.addEventListener('click',function(){ st[i]=(st[i]+1)%OPT.length; draw(); });
              T(H,g,420,y+22,pass?'✔ Meets APP 11 / best practice':'✘ Not compliant',{anchor:'start',size:12,fill:pass?C.good:C.bad,bold:1});
              T(H,g,420,y+38,pass?f[2]:'Target: '+f[2],{anchor:'start',size:11,fill:C.muted});
            });
            ro.innerHTML='<b>'+good+'/5</b> fields compliant — '+(good===5?'<span style="color:'+C.good+'">ready for privacy audit</span>':'<span style="color:'+C.warn+'">breach risk and possible regulatory penalty remain</span>');
          }
          draw();
        }},
        formula:'<pre class="code"><span class="v1">hash</span>  = SHA-256(<span class="v2">password</span> + <span class="v3">salt</span>)   # one-way: compare hashes, never decrypt\n<span class="v4">cipher</span> = AES(<span class="v5">key</span>, card_number)       # reversible only with the key\nshown  = "**** **** **** 4242"          # masking for display</pre><ul class="vars"><li><b class="v1">Hash</b> for passwords; <b class="v4">encryption</b> for data you must read back; <b class="v6">minimise</b> what you collect</li></ul>',
        trap:'<b>Trap:</b> encryption and hashing are not interchangeable. Passwords are hashed (one-way, salted); data the system must read again is encrypted. Name the legislation (Privacy Act 1988 / APPs) only when the scenario involves personal information.',
        check:{ q:'An app collects users\' passwords, email addresses and health notes. Explain how the developer should store EACH to protect data and comply with privacy requirements.', marks:4,
          steps:['<b>Passwords</b> – store a salted hash (e.g. bcrypt); the original cannot be recovered, so a stolen database does not reveal passwords.','<b>Email addresses</b> – store encrypted/restrict access and use only for the purpose stated at collection, as required by the Australian Privacy Principles.','<b>Health notes</b> – sensitive information: encrypt at rest and in transit and allow only authorised roles to view; collect only what is necessary.'],
          criteria:[['Passwords: salted hash, with reason',1],['Email: protection and purpose limitation',1],['Health notes: encryption plus restricted access',1],['Links to privacy/regulatory compliance (APPs, minimisation)',1]] } },

      { id:'s1a-t2-3', title:'Security by design: cryptography and sandboxing',
        syllabus:'use and explain the contribution of cryptography and sandboxing to the security by design approach in the development of software solutions',
        intuition:'<p>Cryptography scrambles data so only someone with the key can read it. A sandbox runs untrusted code in a fenced-off area so even if it is malicious it cannot touch the rest of the system. Both are built in from the start, not added later.</p>',
        visual:{ init:function(root,H){
          var s=H.svg(root,720,310), g=H.svgEl(s,'g'), ctl=H.controls(root), ro=H.readout(root); var st={k:3,sb:0,guess:0}; var MSG='MEET AT NOON';
          function enc(m,k){ return m.split('').map(function(c){ var n=c.charCodeAt(0); return n>=65&&n<=90?String.fromCharCode((n-65+k+26)%26+65):c; }).join(''); }
          H.slider(ctl,{label:'Caesar key (shift)',min:0,max:25,step:1,value:3,onInput:function(v){st.k=v;draw();}});
          H.slider(ctl,{label:'Attacker\'s guessed key',min:0,max:25,step:1,value:0,onInput:function(v){st.guess=v;draw();}});
          onoff(H,ctl,'Sandbox the plugin',function(v){st.sb=v;draw();});
          function draw(){ H.clear(g); var C=H.colors, ct=enc(MSG,st.k), got=enc(ct,-st.guess), cracked=got===MSG;
            T(H,g,20,20,'1 Cryptography (toy Caesar cipher – real systems use AES/RSA)',{anchor:'start',bold:1,fill:C.fg,size:12.5});
            box(H,g,20,32,150,40,MSG,C.c1,{mono:1,tc:C.c1}); H.arrow(g,172,52,230,52,C.c2,2.4); T(H,g,201,44,'key '+st.k,{size:11,fill:C.c2,bold:1});
            box(H,g,232,32,150,40,ct,C.c2,{mono:1,tc:C.c2}); H.arrow(g,384,52,442,52,C.bad,2.2,{dash:'4 3'}); T(H,g,413,44,'guess '+st.guess,{size:11,fill:C.bad});
            box(H,g,444,32,150,40,got,cracked?C.bad:C.good,{mono:1,tc:cracked?C.bad:C.good});
            T(H,g,610,57,cracked?'⚠ readable':'unreadable',{anchor:'start',size:12,fill:cracked?C.bad:C.good,bold:1});
            T(H,g,20,108,'2 Sandboxing',{anchor:'start',bold:1,fill:C.fg,size:12.5});
            box(H,g,20,120,150,170,[''],C.line2); T(H,g,95,138,'Untrusted plugin',{fill:C.bad,bold:1,size:12.5});
            box(H,g,225,120,180,170,[''],st.sb?C.good:C.line2,{op:1}); T(H,g,315,138,'Operating system',{fill:C.c1,bold:1,size:12.5});
            var acts=[['read own temp file',1],['read user contacts',0],['read password store',0],['open network socket',0]];
            acts.forEach(function(a,i){ var y=160+i*32, allow=!st.sb||a[1]; H.arrow(g,172,y,223,y,allow?(a[1]?C.good:C.bad):C.muted,2);
              T(H,g,95,y+4,a[0],{size:11}); T(H,g,315,y+4,allow?(a[1]?'allowed':'⚠ ACCESSED'):'denied by sandbox',{size:11.5,fill:allow?(a[1]?C.good:C.bad):C.good,bold:1}); });
            if(st.sb) H.svgEl(g,'rect',{x:14,y:114,width:162,height:182,rx:10,fill:'none',stroke:C.good,'stroke-width':2.4,'stroke-dasharray':'6 4'});
            T(H,g,430,150,'The dashed fence is the sandbox:',{anchor:'start',size:12,fill:C.fg2}); T(H,g,430,168,'code inside only gets the few',{anchor:'start',size:12,fill:C.fg2}); T(H,g,430,186,'permissions it was granted.',{anchor:'start',size:12,fill:C.fg2});
            ro.innerHTML='Decrypted with wrong key → <b style="color:'+(cracked?C.bad:C.good)+'">'+(cracked?'message readable (key matched)':'gibberish')+'</b>. Caesar has only 25 keys, so brute force breaks it instantly – modern keys have 2<sup>128</sup>+ possibilities. Sandbox: <b>'+(st.sb?'ON – 3 of 4 malicious actions blocked':'OFF – plugin reaches everything')+'</b>';
          }
          draw();
        }},
        formula:'<pre class="code"><span class="v2">ciphertext</span> = Encrypt(<span class="v3">key</span>, <span class="v1">plaintext</span>)\n<span class="v1">plaintext</span>  = Decrypt(<span class="v3">key</span>, <span class="v2">ciphertext</span>)\n# Caesar: C = (P + k) mod 26    keyspace = 26 → trivially brute-forced\n# AES-256: keyspace = 2^256</pre><ul class="vars"><li><b class="v3">key</b> must be kept secret; strength depends on key length and algorithm</li><li><b class="v6">Sandbox</b> = isolation + least privilege for untrusted code</li></ul>',
        trap:'<b>Trap:</b> cryptography protects <i>data</i> (confidentiality/integrity); sandboxing contains <i>code</i> (limits damage). Do not say a sandbox “encrypts” or that encryption “stops malware running”. Explain how each contributes to security <i>by design</i> – built in from the start.',
        check:{ q:'A developer builds a document app that supports third-party add-ins. Explain how cryptography and sandboxing each contribute to a security by design approach.', marks:4,
          steps:['<b>Cryptography:</b> documents are encrypted when saved and sent (e.g. AES, TLS), so if a file is intercepted or the device is stolen the content stays confidential and its integrity can be verified.','Because encryption is included in the original design, it applies to all data automatically instead of being added after a breach.','<b>Sandboxing:</b> each add-in runs in an isolated environment with only the permissions it needs, so a malicious add-in cannot read other files or the operating system.','This limits the damage of untrusted code from the start, following least privilege.'],
          criteria:[['Explains how cryptography protects the documents',1],['Links cryptography to “by design” (built in, not added later)',1],['Explains how sandboxing isolates the add-ins',1],['Links sandboxing to limiting damage / least privilege in the scenario',1]] } },

      { id:'s1a-t2-4', title:'Privacy by design',
        syllabus:'use and explain the privacy by design approach: proactive not reactive, embed privacy into design, respect for user privacy',
        intuition:'<p>Privacy by design means planning for privacy before any data is collected. Collect less, keep it for less time, make private the default, and let users see and control their data. The less you hold, the less can leak.</p>',
        visual:{ init:function(root,H){
          var FLD=[['Name',1],['Email',2],['Phone',3],['Home address',4],['Date of birth',4],['Health info',5]];
          var st={min:0,opt:0,dash:0,days:365,on:{}}; FLD.forEach(function(f){st.on[f[0]]=1;});
          var s=H.svg(root,720,300), g=H.svgEl(s,'g'), ctl=H.controls(root), ro=H.readout(root);
          onoff(H,ctl,'Collect only what is needed',function(v){st.min=v;draw();});
          onoff(H,ctl,'Opt-in (private by default)',function(v){st.opt=v;draw();});
          onoff(H,ctl,'User privacy dashboard',function(v){st.dash=v;draw();});
          H.slider(ctl,{label:'Retention before auto-delete',min:7,max:730,step:1,value:365,unit:'days',onInput:function(v){st.days=v;draw();}});
          function draw(){ H.clear(g); var C=H.colors, needed={'Name':1,'Email':1};
            var coll=FLD.filter(function(f){ return !st.min||needed[f[0]]; }), sens=coll.reduce(function(a,f){return a+f[1];},0);
            var expo=sens*st.days/30*(st.opt?0.6:1); var maxE=(1+2+3+4+4+5)*730/30;
            T(H,g,20,22,'Data collected at sign-up (sensitivity 1–5)',{anchor:'start',bold:1,fill:C.fg,size:12.5});
            FLD.forEach(function(f,i){ var y=34+i*38, on=!st.min||needed[f[0]];
              box(H,g,20,y,110,28,f[0],on?C.c1:C.line2,{tc:on?C.fg:C.muted,size:11.5,op:on?1:.4});
              for(var k=0;k<f[1];k++) H.svgEl(g,'circle',{cx:150+k*14,cy:y+14,r:4.5,fill:on?(f[1]>=4?C.bad:C.warn):'#263247'});
              if(!on) T(H,g,150,y+18,'not collected',{anchor:'start',size:11,fill:C.good}); });
            T(H,g,380,22,'Principles in this design',{anchor:'start',bold:1,fill:C.fg,size:12.5});
            var pr=[['Proactive not reactive',st.min&&st.days<=180],['Embedded in the design',st.opt||st.min],['Respect for user privacy',st.dash&&st.opt]];
            pr.forEach(function(p,i){ box(H,g,380,36+i*40,300,30,(p[1]?'✔ ':'✘ ')+p[0],p[1]?C.good:C.line2,{tc:p[1]?C.good:C.muted,bold:p[1]}); });
            bar(H,g,380,184,300,16,expo/maxE,expo/maxE>.5?C.bad:expo/maxE>.2?C.warn:C.good,'Breach exposure = sensitivity × retention'); T(H,g,380,230,'Less data kept for less time = less to lose.',{anchor:'start',size:12,fill:C.fg2});
            ro.innerHTML='Fields collected: <b>'+coll.length+'/6</b> &nbsp; sensitivity total: <b>'+sens+'</b> &nbsp; exposure index: <b>'+Math.round(expo)+'</b> (max '+Math.round(maxE)+')';
          }
          draw();
        }},
        formula:'<table class="crit"><tr><th>Principle</th><th>In practice</th></tr><tr><td><span class="v1">Proactive not reactive</span></td><td>Run a privacy impact assessment and threat model <i>before</i> coding</td></tr><tr><td><span class="v2">Embed privacy into design</span></td><td>Data minimisation, encryption, private-by-default settings built in</td></tr><tr><td><span class="v3">Respect for user privacy</span></td><td>Consent, clear notices, user access/delete controls</td></tr></table>',
        trap:'<b>Trap:</b> “proactive not reactive” means preventing privacy problems <i>before</i> they happen, not adding a fix after a breach. Privacy by design is a design philosophy; it is not just a privacy policy page.',
        check:{ q:'A fitness app wants to collect users\' name, location history and health data. Explain how the developers could apply a privacy by design approach.', marks:4,
          steps:['<b>Proactive:</b> carry out a privacy impact assessment before development so risks (e.g. location tracking) are designed out rather than fixed after a leak.','<b>Embed privacy:</b> collect only the data the features need, encrypt it, and make sharing settings private by default (opt-in).','<b>Respect for users:</b> explain clearly what is collected and why, gain consent, and let users view, export and delete their data.'],
          criteria:[['Proactive approach explained in context',1],['Embedding privacy (minimisation/default settings/encryption) in context',2],['Respect for user privacy (consent/control)',1]] } },

      { id:'s1a-t2-5', title:'Testing resilience: vulnerabilities, hardening, breaches, continuity and recovery',
        syllabus:'test and evaluate the security and resilience of software by determining vulnerabilities, hardening systems, handling breaches, maintaining business continuity and conducting disaster recovery',
        intuition:'<p>Resilience means staying useful when things go wrong. Find the weak spots, harden them, plan how to respond to a breach, and design backups so you lose little data (RPO) and recover quickly (RTO).</p>',
        visual:{ init:function(root,H){
          var s=H.svg(root,720,300), g=H.svgEl(s,'g'), ctl=H.controls(root), ro=H.readout(root); var st={bk:6,rt:4,hard:0,fail:10};
          H.slider(ctl,{label:'Backup every',min:1,max:24,step:1,value:6,unit:'h',onInput:function(v){st.bk=v;draw();}});
          H.slider(ctl,{label:'Restore takes (RTO)',min:1,max:24,step:1,value:4,unit:'h',onInput:function(v){st.rt=v;draw();}});
          H.slider(ctl,{label:'Failure at hour',min:1,max:23,step:1,value:10,onInput:function(v){st.fail=v;draw();}});
          onoff(H,ctl,'Hardened system (patched, minimal services)',function(v){st.hard=v;draw();});
          function draw(){ H.clear(g); var C=H.colors, X=function(h){return 40+h*(640/36);};
            var last=Math.floor(st.fail/st.bk)*st.bk, loss=st.fail-last, back=st.fail+st.rt;
            T(H,g,20,22,'Timeline (hours)',{anchor:'start',bold:1,fill:C.fg,size:12.5});
            H.svgEl(g,'line',{x1:X(0),y1:150,x2:X(36),y2:150,stroke:C.line2,'stroke-width':2});
            for(var h=0;h<=36;h+=3){ H.svgEl(g,'line',{x1:X(h),y1:145,x2:X(h),y2:155,stroke:C.muted}); T(H,g,X(h),170,h,{size:10.5,fill:C.muted}); }
            for(var b=0;b<=st.fail;b+=st.bk){ H.svgEl(g,'rect',{x:X(b)-5,y:122,width:10,height:10,fill:C.c3,transform:'rotate(45 '+X(b)+' 127)'}); }
            T(H,g,X(last),108,'last backup',{size:11,fill:C.c3});
            H.svgEl(g,'rect',{x:X(last),y:134,width:Math.max(1,X(st.fail)-X(last)),height:10,fill:C.bad,opacity:.7}); T(H,g,(X(last)+X(st.fail))/2,196,'data lost = '+loss+' h',{size:12,fill:C.bad,bold:1});
            H.svgEl(g,'rect',{x:X(st.fail),y:134,width:X(back)-X(st.fail),height:10,fill:C.warn,opacity:.7}); T(H,g,(X(st.fail)+X(back))/2,222,'downtime = '+st.rt+' h',{size:12,fill:C.warn,bold:1});
            H.svgEl(g,'line',{x1:X(st.fail),y1:100,x2:X(st.fail),y2:240,stroke:C.bad,'stroke-width':2,'stroke-dasharray':'5 4'}); T(H,g,X(st.fail),94,'breach / failure',{size:11.5,fill:C.bad,bold:1});
            var attack=st.hard?'1 of 4 attack paths open':'4 of 4 attack paths open'; T(H,g,20,266,'Hardening: '+attack,{anchor:'start',size:12,fill:st.hard?C.good:C.bad,bold:1});
            T(H,g,320,266,'Business continuity: keep a manual/fallback process during the '+st.rt+' h outage',{anchor:'start',size:11.5,fill:C.fg2});
            ro.innerHTML='RPO needed ≥ <b>'+loss+' h</b> of data lost (backup interval '+st.bk+' h) &nbsp;|&nbsp; RTO = <b>'+st.rt+' h</b> &nbsp;|&nbsp; service back at hour <b>'+back+'</b>';
          }
          draw();
        }},
        formula:'<div class="eq"><span class="e"><span class="v1">Data lost</span> ≤ <span class="v2">backup interval</span> &nbsp;&nbsp; <span class="v3">Downtime</span> = <span class="v4">time to restore (RTO)</span></span></div><ul class="vars"><li><b class="v1">RPO</b> recovery point objective: the most data (in time) you can afford to lose</li><li><b class="v4">RTO</b> recovery time objective: how long you can be offline</li><li><b class="v5">Hardening</b> patch, remove unused services/accounts, change defaults, least privilege</li><li><b class="v6">Business continuity</b> keep critical operations going; <b>disaster recovery</b> restores systems</li></ul>',
        trap:'<b>Trap:</b> business continuity (keeping the business operating during an incident) is not the same as disaster recovery (restoring IT systems and data afterwards). Backups on the same server do not count as recovery.',
        check:{ q:'An online store\'s database is encrypted by ransomware at 2 pm. Backups are taken every 24 hours at midnight and restoring takes 6 hours. Evaluate the store\'s resilience and recommend TWO improvements.', marks:5,
          steps:['Up to 14 hours of orders (midnight to 2 pm) would be lost and the site would be down at least 6 hours, so recovery objectives are poor for a busy store.','Improvement 1: back up more frequently (e.g. hourly or continuous replication) to reduce data lost (RPO).','Improvement 2: keep offline/off-site immutable backups and rehearse the restore to cut recovery time (RTO); also harden systems (patching, least privilege) to reduce the chance of ransomware.','Business continuity: have a manual order process or static “order by phone” page during the outage.'],
          criteria:[['Identifies loss (14 h) and downtime (6 h) from the data',2],['Improvement 1 with justification',1],['Improvement 2 with justification (recovery, hardening or continuity)',1],['Judgement about overall resilience (evaluate)',1]] } },

      { id:'s1a-t2-6', title:'Managing code security: review, SAST, DAST, vulnerability assessment, pen testing',
        syllabus:'apply and evaluate strategies used by software developers to manage the security of programming code: code review, SAST, DAST, vulnerability assessment, penetration testing',
        intuition:'<p>No single technique finds everything. Reading code, scanning source code, attacking a running app, checking known flaws and ethical hacking each catch different kinds of weakness, so developers layer them.</p>',
        visual:{ init:function(root,H){
          var TOOLS=['Code review','SAST','DAST','Vuln. assessment','Pen test']; var FL=['Hard-coded password','SQL built by string concat','Missing security headers','Outdated library (CVE)','Flawed refund logic','Chained exploit to admin'];
          var M=[[1,1,0,0,1,0],[1,1,0,1,0,0],[0,1,1,0,0,0],[0,0,1,1,0,0],[0,0,1,0,1,1]]; /* tool x flaw */
          M=[[1,1,0,0,1,0],[1,1,0,0,0,0],[0,1,1,0,0,0],[0,0,1,1,0,0],[0,0,1,0,1,1]];
          var on=[1,0,0,0,0], s=H.svg(root,720,310), g=H.svgEl(s,'g'), ctl=H.controls(root), ro=H.readout(root);
          TOOLS.forEach(function(t,i){ var b=H.button(ctl,t,function(){ on[i]=on[i]?0:1; b.style.outline=on[i]?'2px solid '+H.colors.accent:'none'; draw(); }); if(on[i]) b.style.outline='2px solid '+H.colors.accent; });
          function draw(){ H.clear(g); var C=H.colors, found=0;
            T(H,g,20,22,'Flaw in the application',{anchor:'start',bold:1,fill:C.fg,size:12.5}); T(H,g,340,22,'Found by',{anchor:'start',bold:1,fill:C.fg,size:12.5});
            FL.forEach(function(f,j){ var y=34+j*38, who=[]; TOOLS.forEach(function(t,i){ if(M[i][j]) who.push(i); }); var hit=who.some(function(i){return on[i];}); if(hit) found++;
              box(H,g,20,y,290,30,(hit?'✔ found: ':'● hidden: ')+f,hit?C.good:C.bad,{tc:hit?C.good:C.bad,size:11.5,bold:hit});
              who.forEach(function(i,k){ box(H,g,340+k*118,y,112,30,TOOLS[i],on[i]?C.accent:C.line2,{size:11,tc:on[i]?C.accent:C.muted,op:on[i]?1:.55}); }); });
            T(H,g,20,276,'SAST scans source code without running it; DAST attacks the running app; a vulnerability assessment lists known weaknesses;',{anchor:'start',size:11,fill:C.muted});
            T(H,g,20,292,'a pen test (authorised ethical hacking) proves which weaknesses can really be exploited.',{anchor:'start',size:11,fill:C.muted});
            ro.innerHTML='Techniques enabled: <b>'+on.reduce(function(a,b){return a+b;},0)+'</b> &nbsp; flaws found: <b>'+found+'/6</b> &nbsp; coverage = found ÷ total = <b>'+Math.round(found/6*100)+'%</b>';
          }
          draw();
        }},
        formula:'<table class="crit"><tr><th>Strategy</th><th>Code running?</th><th>Strength</th></tr><tr><td><span class="v1">Code review</span></td><td>No</td><td>Humans spot logic flaws and bad practice</td></tr><tr><td><span class="v2">SAST</span></td><td>No (source)</td><td>Automated scan early in development</td></tr><tr><td><span class="v3">DAST</span></td><td>Yes</td><td>Finds runtime/configuration issues</td></tr><tr><td><span class="v4">Vulnerability assessment</span></td><td>Either</td><td>Lists and ranks known weaknesses</td></tr><tr><td><span class="v5">Penetration test</span></td><td>Yes</td><td>Exploits flaws like a real attacker</td></tr></table>',
        trap:'<b>Trap:</b> SAST = <i>static</i> (code not running), DAST = <i>dynamic</i> (running app). A vulnerability assessment identifies weaknesses; a penetration test actively <i>exploits</i> them. When asked to evaluate, give a strength and a limitation.',
        check:{ q:'Compare SAST and DAST, and evaluate which is more useful while the developers are still writing code.', marks:4,
          steps:['<b>SAST</b> analyses the source code without running it, so it can find issues like hard-coded passwords or string-built SQL queries.','<b>DAST</b> tests the running application from outside by sending attacks, so it finds runtime and configuration problems (e.g. missing headers) but needs a working build.','While writing code, SAST is more useful because it gives immediate feedback on the exact line, making fixes cheap.','Limitation: SAST can raise false positives and misses runtime issues, so DAST is still needed before release.'],
          criteria:[['Describes SAST correctly (static, source code)',1],['Describes DAST correctly (dynamic, running app)',1],['Judges SAST more useful at the coding stage with reason',1],['Acknowledges a limitation or need for both',1]] } },

      { id:'s1a-t2-7', title:'Defensive input handling: validation, sanitisation, error handling',
        syllabus:'design, develop and implement code using defensive data input handling practices, including input validation, sanitisation and error handling',
        intuition:'<p>Treat every input as hostile. Validation checks the input is the right shape (accept or reject); sanitisation cleans or escapes what is accepted so it cannot be run as code; error handling stops the program failing in a way that leaks secrets.</p>',
        visual:{ init:function(root,H){
          var s=H.svg(root,720,310), g=H.svgEl(s,'g'), ctl=H.controls(root), ro=H.readout(root); var st={inp:"Alice",val:0,san:0,err:0};
          var EX=[['Alice','Alice'],['SQLi',"x' OR '1'='1"],['Script','<script>alert(1)<\/script>'],['Too long','A'.repeat(40)],['Empty','']];
          H.toggle(ctl,{label:'Input',options:EX.map(function(e,i){return {value:i,label:e[0]};}),value:0,onChange:function(v){st.inp=EX[v][1];draw();}});
          onoff(H,ctl,'Validate (^[A-Za-z0-9_]{3,20}$)',function(v){st.val=v;draw();});
          onoff(H,ctl,'Sanitise (parameterised query + escape)',function(v){st.san=v;draw();});
          onoff(H,ctl,'Safe error handling',function(v){st.err=v;draw();});
          function esc(x){ return x.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/'/g,'&#39;'); }
          function draw(){ H.clear(g); var C=H.colors, v=st.inp, shown=v.length>26?v.slice(0,26)+'…':v, valid=/^[A-Za-z0-9_]{3,20}$/.test(v), stop=st.val&&!valid, danger=/['<]/.test(v)||v==='';
            box(H,g,20,20,170,44,['User input',shown||'(empty)'],C.c1,{mono:1,size:11.5,tc:C.c1});
            H.arrow(g,192,42,236,42,C.fg2,2);
            box(H,g,238,20,150,44,['1 Validate',st.val?(valid?'✔ valid':'✘ rejected'):'(skipped)'],st.val?(valid?C.good:C.bad):C.line2,{size:12});
            H.arrow(g,390,42,434,42,stop?C.muted:C.fg2,2);
            var q=st.san?'SELECT * FROM users WHERE name = ?   [param bound]':"SELECT * FROM users WHERE name = '"+v+"'";
            box(H,g,436,20,264,44,['2 Sanitise / build query',st.san?'parameter: '+esc(shown):'raw text concatenated'],st.san?C.good:C.bad,{size:11.5,mono:0});
            var outc, col, hacked=!stop&&!st.san&&/'/.test(v), xss=!stop&&!st.san&&/</.test(v);
            T(H,g,20,102,'Query / output reaching the system',{anchor:'start',bold:1,fill:C.fg,size:12.5});
            box(H,g,20,112,680,36,stop?'(blocked before reaching the database)':q.length>82?q.slice(0,82)+'…':q,stop?C.good:(hacked?C.bad:C.line2),{mono:1,size:11.5,tc:stop?C.good:(hacked?C.bad:C.fg)});
            if(stop){ outc='Request rejected: input did not match the allowed pattern.'; col=C.good; }
            else if(hacked){ outc='⚠ Injection: condition 1=1 is always true → ALL user rows returned.'; col=C.bad; }
            else if(xss){ outc='⚠ Script stored/echoed unescaped → runs in other users\' browsers (XSS).'; col=C.bad; }
            else if(v===''){ if(st.err){ outc='Friendly message: “Please enter a username.” Detail logged privately.'; col=C.good; } else { outc='Unhandled NullPointer: stack trace with file paths and DB name shown to user.'; col=C.bad; } }
            else { outc=(st.san&&danger?'Dangerous characters treated as plain data; ':'')+'Query runs safely for “'+esc(shown)+'”.'; col=C.good; }
            box(H,g,20,166,680,44,outc,col,{size:12.5,tc:col,bold:1});
            box(H,g,20,226,330,60,['3 Error handling',st.err?'catch → generic message to user, details to private log':'default crash page leaks internals'],st.err?C.good:C.warn,{size:11.5,tc:st.err?C.good:C.warn});
            box(H,g,370,226,330,60,['Validation vs sanitisation','validate = accept/reject shape; sanitise = neutralise what is kept'],C.line2,{size:11.5,tc:C.fg2});
            ro.innerHTML='Valid per pattern: <b style="color:'+(valid?C.good:C.bad)+'">'+valid+'</b> &nbsp; validation '+(st.val?'ON':'OFF')+' &nbsp; sanitisation '+(st.san?'ON':'OFF');
          }
          draw();
        }},
        formula:'<pre class="code"><span class="v1">if</span> not re.match(r"^[A-Za-z0-9_]{3,20}$", name):   <span class="v1"># validation</span>\n    return error("Invalid username")\ncur.execute("SELECT * FROM users WHERE name = ?", (<span class="v2">name</span>,))  <span class="v2"># sanitisation: parameterised</span>\n<span class="v3">try</span>:\n    ...\n<span class="v3">except</span> Exception as e:\n    log.error(e); return "Something went wrong"      <span class="v3"># error handling</span></pre>',
        trap:'<b>Trap:</b> validation and sanitisation are different. Validation <i>rejects</i> bad input (allow-list of format, length, type); sanitisation <i>cleans/escapes</i> input so it is safe (parameterised queries, output encoding). Error messages shown to users should never reveal stack traces or database details.',
        check:{ q:'A login form builds its SQL query by joining the username text into the query string. Explain how the developer can use input validation, sanitisation and error handling to make the form secure.', marks:5,
          steps:['<b>Validation:</b> check the username against an allow-list (e.g. letters/digits, 3–20 characters) and reject anything else before it reaches the database.','<b>Sanitisation:</b> use a parameterised (prepared) query so the username is treated as data, not SQL, preventing injection such as <code>\' OR \'1\'=\'1</code>.','<b>Error handling:</b> use try/catch to show a generic message (“Login failed”) and log the technical detail privately so the attacker learns nothing about the database.','Together these give layered defence.'],
          criteria:[['Validation described with an example rule',2],['Sanitisation / parameterised query described',2],['Error handling that avoids leaking information',1]] } },

      { id:'s1a-t2-8', title:'Safe application programming interfaces (APIs)',
        syllabus:'design, develop and implement a safe application programming interface (API) to minimise software vulnerabilities',
        intuition:'<p>An API is a door other programs knock on. A safe API checks who is knocking (authentication), what they may open (authorisation), whether the request is well-formed (validation), and how often they knock (rate limiting) – and only then answers.</p>',
        visual:{ init:function(root,H){
          var s=H.svg(root,720,280), g=H.svgEl(s,'g'), ctl=H.controls(root), ro=H.readout(root); var st={tok:'valid',ep:'/api/grades',rate:20,pay:'ok'};
          H.toggle(ctl,{label:'Token',options:[{value:'none',label:'None'},{value:'valid',label:'Student'},{value:'admin',label:'Admin'}],value:'valid',onChange:function(v){st.tok=v;draw();}});
          H.toggle(ctl,{label:'Endpoint',options:[{value:'/api/grades',label:'/grades'},{value:'/api/admin/users',label:'/admin/users'}],value:'/api/grades',onChange:function(v){st.ep=v;draw();}});
          H.toggle(ctl,{label:'Payload',options:[{value:'ok',label:'Well-formed'},{value:'bad',label:'Malformed'}],value:'ok',onChange:function(v){st.pay=v;draw();}});
          H.slider(ctl,{label:'Requests per minute',min:1,max:150,step:1,value:20,onInput:function(v){st.rate=v;draw();}});
          function draw(){ H.clear(g); var C=H.colors;
            var chk=[['1 Rate limit',st.rate<=60,'429',st.rate+' ≤ 60/min'],['2 Authenticate',st.tok!=='none','401','token present?'],['3 Authorise',!(st.ep.indexOf('admin')>=0&&st.tok!=='admin'),'403','role allowed?'],['4 Validate input',st.pay==='ok','400','schema matches?']];
            var fail=-1; chk.forEach(function(c,i){ if(fail<0&&!c[1]) fail=i; });
            box(H,g,10,100,90,60,['Client',st.ep],C.c1,{size:11,tc:C.c1}); H.arrow(g,102,130,128,130,C.fg2,2);
            chk.forEach(function(c,i){ var x=130+i*124, reached=fail<0||i<=fail, pass=c[1]&&reached;
              box(H,g,x,90,112,80,[c[0],reached?(c[1]?'✔ pass':'✘ fail'):'—',c[3]],!reached?C.line2:(c[1]?C.good:C.bad),{size:11.5,tc:!reached?C.muted:(c[1]?C.good:C.bad),op:reached?1:.5});
              if(i<3) H.arrow(g,x+113,130,x+122,130,reached&&c[1]?C.fg2:C.muted,1.6); });
            var code=fail<0?'200 OK':chk[fail][2]+' '+({'429':'Too Many Requests','401':'Unauthorized','403':'Forbidden','400':'Bad Request'})[chk[fail][2]];
            H.arrow(g,630,130,650,130,fail<0?C.good:C.bad,2);
            box(H,g,598,40,114,60,['Response',code],fail<0?C.good:C.bad,{bold:1,size:12,tc:fail<0?C.good:C.bad});
            T(H,g,20,214,'Also: use HTTPS only, return only the fields needed (no password hashes), hide stack traces, version the API.',{anchor:'start',size:12,fill:C.fg2});
            T(H,g,20,236,'Checks run in order; the first failure stops the request.',{anchor:'start',size:12,fill:C.muted});
            ro.innerHTML='Response: <b style="color:'+(fail<0?C.good:C.bad)+'">'+code+'</b>';
          }
          draw();
        }},
        formula:'<pre class="code">GET <span class="v1">/api/admin/users</span>  HTTP/1.1\nAuthorization: Bearer <span class="v2">&lt;token&gt;</span>\n\n401 Unauthorized   → <span class="v2">no/invalid token (authentication)</span>\n403 Forbidden      → <span class="v3">valid user, wrong role (authorisation)</span>\n400 Bad Request    → <span class="v4">invalid input (validation)</span>\n429 Too Many Req.  → <span class="v5">rate limit exceeded</span></pre>',
        trap:'<b>Trap:</b> 401 = not authenticated, 403 = authenticated but not authorised. Rate limiting protects availability (and slows brute-force attacks); it is not a replacement for authentication.',
        check:{ q:'A school publishes an API that returns student results. Outline THREE features that make the API safe, and the vulnerability each minimises.', marks:3,
          steps:['<b>Authentication tokens</b> – every request must carry a valid token, preventing anonymous access to student data.','<b>Authorisation by role</b> – a student token can read only that student\'s results, minimising unauthorised access to other records.','<b>Input validation and rate limiting</b> – reject malformed requests (injection) and cap requests per minute (brute force, denial of service).'],
          criteria:[['Authentication feature with vulnerability',1],['Authorisation feature with vulnerability',1],['Validation or rate limiting with vulnerability',1]] } },

      { id:'s1a-t2-9', title:'Efficient execution: memory, session and exception management',
        syllabus:'design, develop and implement code considering efficient execution for the user: memory management, session management, exception management',
        intuition:'<p>Efficient code gives resources back. Memory that is allocated but never freed (a leak) slowly crashes the app; sessions that never expire waste server memory and can be hijacked; and an unhandled exception can crash the program or leave files and connections open.</p>',
        visual:{ init:function(root,H){
          var s=H.svg(root,720,300), g=H.svgEl(s,'g'), ctl=H.controls(root), ro=H.readout(root); var st={m:'mem',leak:4,free:0,to:30,ex:0};
          H.toggle(ctl,{label:'Topic',options:[{value:'mem',label:'Memory'},{value:'ses',label:'Session'},{value:'exc',label:'Exception'}],value:'mem',onChange:function(v){st.m=v;draw();}});
          H.slider(ctl,{label:'Leak rate',min:0,max:10,step:1,value:4,unit:'MB/s',onInput:function(v){st.leak=v;draw();}});
          onoff(H,ctl,'Free resources / try-finally',function(v){st.free=v;st.ex=v;draw();});
          H.slider(ctl,{label:'Session timeout',min:1,max:120,step:1,value:30,unit:'min',onInput:function(v){st.to=v;draw();}});
          function draw(){ H.clear(g); var C=H.colors;
            if(st.m==='mem'){ var LIM=512,BASE=64,X=function(t){return 50+t*10;},Y=function(m){return 250-m/LIM*220;}; var pts=[],crash=null;
              for(var t=0;t<=60;t+=.5){ var m=st.free?BASE+st.leak*((t%10))*0.5:BASE+st.leak*t; if(m>=LIM&&crash==null) crash=t; if(crash!=null&&t>crash) break; pts.push(X(t)+','+Y(Math.min(m,LIM))); }
              H.svgEl(g,'line',{x1:50,y1:Y(LIM),x2:670,y2:Y(LIM),stroke:C.bad,'stroke-dasharray':'5 4'}); T(H,g,672,Y(LIM)+4,'limit',{anchor:'start',fill:C.bad,size:11});
              H.svgEl(g,'line',{x1:50,y1:250,x2:670,y2:250,stroke:C.line2}); H.svgEl(g,'line',{x1:50,y1:30,x2:50,y2:250,stroke:C.line2});
              H.svgEl(g,'polyline',{points:pts.join(' '),fill:'none',stroke:st.free?C.good:C.c2,'stroke-width':2.6});
              T(H,g,360,280,'time (s)',{size:11.5}); T(H,g,20,20,'Memory used (MB)',{anchor:'start',size:11.5});
              if(crash!=null) T(H,g,X(crash)-6,Y(LIM)+24,'💥 OutOfMemory at '+crash.toFixed(0)+' s',{anchor:'end',fill:C.bad,bold:1,size:12.5});
              ro.innerHTML=st.free?'Memory is released each cycle: usage <b>stays bounded</b> (sawtooth).':(st.leak===0?'No leak.':'Leaking <b>'+st.leak+' MB/s</b> → crash after ≈ <b>'+Math.ceil((LIM-BASE)/st.leak)+' s</b> (512 − 64) ÷ rate');
            } else if(st.m==='ses'){ var users=120, active=Math.round(users*st.to/60), risk=st.to;
              T(H,g,20,26,'120 logins per hour, each session kept open for the timeout',{anchor:'start',bold:1,fill:C.fg,size:12.5});
              for(var i=0;i<Math.min(active,120);i++) H.svgEl(g,'rect',{x:20+(i%40)*17,y:50+Math.floor(i/40)*17,width:13,height:13,rx:3,fill:C.c1,opacity:.8});
              bar(H,g,20,180,660,14,st.to/120,st.to>30?C.bad:C.good,'Time a hijacked session stays usable = timeout'); T(H,g,20,230,'Short timeouts + logout that destroys the server-side session + regenerate ID on login = less memory used and less risk.',{anchor:'start',size:11.5,fill:C.fg2});
              ro.innerHTML='Active sessions ≈ rate × timeout = 120 × '+st.to+'/60 = <b>'+active+'</b> (Little\'s law) &nbsp; hijack window <b>'+st.to+' min</b>';
            } else { var ln=['open(file)','read(file)  ← raises IOError','parse(data)','close(file)'];
              T(H,g,20,26,st.ex?'try … except … finally (handled)':'No exception handling',{anchor:'start',bold:1,fill:C.fg,size:12.5});
              ln.forEach(function(l,i){ var y=44+i*34, skipped=i>1&&!st.ex, hit=i===1; box(H,g,20,y,330,28,l,hit?C.bad:(skipped?C.line2:C.line2),{mono:1,size:11.5,tc:hit?C.bad:(skipped?C.muted:C.fg),op:skipped?.5:1,fill:BG}); });
              box(H,g,380,44,320,62,st.ex?['except IOError as e:','log(e); show “Could not read file”']:['Program crashes','Stack trace shown to the user'],st.ex?C.good:C.bad,{mono:1,size:11.5,tc:st.ex?C.good:C.bad});
              box(H,g,380,120,320,62,st.ex?['finally: close(file)','file handle released, app keeps running']:['File handle left open','locked file / resource leak'],st.ex?C.good:C.bad,{size:11.5,tc:st.ex?C.good:C.bad});
              ro.innerHTML='Exception handling <b>'+(st.ex?'ON – graceful recovery, resources released':'OFF – crash, leak and information disclosure')+'</b>';
            }
          }
          draw();
        }},
        formula:'<div class="eq"><span class="e"><span class="v1">Time to crash</span> = <span class="frac"><span>limit − <span class="v3">base</span></span><span><span class="v2">leak rate</span></span></span> &nbsp;&nbsp; <span class="v4">L</span> = <span class="v5">λ</span> × <span class="v6">W</span></span></div><ul class="vars"><li><b class="v2">leak rate</b> memory not freed per second; fix by releasing/closing resources</li><li><b class="v4">L</b> active sessions = <b class="v5">λ</b> logins per time × <b class="v6">W</b> session timeout</li></ul>',
        trap:'<b>Trap:</b> “exception management” is not just try/catch – it includes releasing resources in <code>finally</code> and not exposing errors to users. Session management includes timeouts, secure random IDs and destroying the session on logout.',
        check:{ q:'A web app slows down and then crashes after a few hours of use. Staff stay logged in all day and a file-upload error shows a full stack trace. Explain how memory, session and exception management could improve this app.', marks:5,
          steps:['<b>Memory management:</b> free or dispose of objects and close resources when finished so memory does not grow until the app crashes (a memory leak).','<b>Session management:</b> set idle timeouts and destroy sessions on logout, so thousands of old sessions do not consume server memory and cannot be hijacked.','<b>Exception management:</b> wrap the upload in try/catch/finally, close files in finally, and show a generic message while logging details privately, so errors do not crash the app or reveal internals.'],
          criteria:[['Memory management with link to slowing/crash',2],['Session management with timeout/destroy and benefit',2],['Exception handling avoiding stack trace disclosure',1]] } },

      { id:'s1a-t2-10', title:'Secure code for user action controls: auth, XSS, CSRF, redirects, race conditions',
        syllabus:'minimise vulnerabilities in user action controls: broken authentication and session management, XSS and CSRF, invalid forwarding and redirecting, race conditions',
        intuition:'<p>Attackers abuse what users can do: steal a session, inject script into a page, trick a logged-in browser into sending a request, redirect to a fake site, or send two requests at the same instant. Each has a specific defence.</p>',
        visual:{ init:function(root,H){
          var A={
            auth:{n:'Broken auth / session',act:['Attacker','Server','Victim'],
              v:[[0,1,'guess passwords repeatedly (no lockout)'],[1,0,'session ID in URL: ?sid=1001'],[0,1,'reuse sid=1002 (predictable)']],vo:'Account taken over',
              d:[[0,1,'guesses → locked after 5, MFA needed'],[1,2,'random HttpOnly session token'],[0,1,'forged token rejected, expires']],dof:'Attack fails'},
            xss:{n:'XSS',act:['Attacker','Server','Victim'],
              v:[[0,1,'comment: <script>steal()<\/script>'],[2,1,'loads comments page'],[1,2,'page with raw script'],[2,0,'cookie sent to attacker']],vo:'Script runs in victim\'s browser',
              d:[[0,1,'comment: <script>steal()<\/script>'],[2,1,'loads comments page'],[1,2,'&lt;script&gt; output-encoded + CSP'],[2,1,'shown as harmless text']],dof:'Script is displayed, not run'},
            csrf:{n:'CSRF',act:['Attacker','Victim','Server'],
              v:[[1,2,'logs in (session cookie set)'],[0,1,'evil page with hidden form'],[1,2,'POST /transfer + cookie auto-sent'],[2,0,'$500 sent to attacker']],vo:'Forged action accepted',
              d:[[1,2,'logs in (cookie SameSite=Strict)'],[0,1,'evil page with hidden form'],[1,2,'POST /transfer (no CSRF token)'],[2,1,'403 – token missing/invalid']],dof:'Forged request rejected'},
            redir:{n:'Invalid redirect',act:['Attacker','Victim','Server'],
              v:[[0,1,'link: /login?next=http://evil.com'],[1,2,'logs in normally'],[2,1,'302 → http://evil.com'],[1,0,'fake site harvests password']],vo:'Victim sent to attacker site',
              d:[[0,1,'link: /login?next=http://evil.com'],[1,2,'logs in normally'],[2,1,'allow-list check fails'],[2,1,'302 → /home instead']],dof:'Redirect to safe page'},
            race:{n:'Race condition',act:['Request A','Request B','Database'],
              v:[[0,2,'read balance = $100'],[1,2,'read balance = $100'],[0,2,'withdraw $100 → balance 0'],[1,2,'withdraw $100 → balance 0']],vo:'$200 paid from $100',
              d:[[0,2,'LOCK row, read $100'],[1,2,'wait (row locked)'],[0,2,'withdraw → $0, UNLOCK'],[1,2,'read $0 → insufficient funds']],dof:'Only one withdrawal succeeds'}};
          var s=H.svg(root,720,330), g=H.svgEl(s,'g'), ctl=H.controls(root), ro=H.readout(root); var st={a:'auth',def:0,step:4};
          H.toggle(ctl,{label:'Attack',options:Object.keys(A).map(function(k){return {value:k,label:A[k].n};}),value:'auth',onChange:function(v){st.a=v;sl.value=4;st.step=4;draw();}});
          onoff(H,ctl,'Defence applied',function(v){st.def=v;draw();});
          var sl=H.slider(ctl,{label:'Step',min:1,max:4,step:1,value:4,onInput:function(v){st.step=v;draw();}});
          function draw(){ H.clear(g); var C=H.colors, a=A[st.a], seq=st.def?a.d:a.v, X=[120,360,600];
            a.act.forEach(function(n,i){ box(H,g,X[i]-60,12,120,30,n,[C.bad,C.c3,C.c1][i],{bold:1,size:12}); H.svgEl(g,'line',{x1:X[i],y1:44,x2:X[i],y2:290,stroke:C.line2,'stroke-dasharray':'4 4'}); });
            var shown=Math.min(st.step,seq.length);
            for(var i=0;i<shown;i++){ var q=seq[i], y=70+i*52, bad=!st.def&&(i>=2||st.a==='xss'&&i>=2), col=st.def?(i===seq.length-1?C.good:C.fg2):(i===seq.length-1?C.bad:C.fg2);
              if(q[0]===q[1]){} H.arrow(g,X[q[0]],y,X[q[1]]+(X[q[1]]>X[q[0]]?-4:4),y,col,2.2);
              var mx=(X[q[0]]+X[q[1]])/2; T(H,g,mx,y-8,(i+1)+'. '+q[2],{size:11.5,fill:col===C.fg2?C.fg:col}); }
            if(shown===seq.length){ var out=st.def?a.dof:a.vo; box(H,g,200,290,320,30,(st.def?'✔ ':'⚠ ')+out,st.def?C.good:C.bad,{bold:1,tc:st.def?C.good:C.bad}); }
            ro.innerHTML='<b>'+a.n+'</b> — '+(st.def?'defended: ':'vulnerable: ')+'steps shown '+shown+'/'+seq.length+(shown===seq.length?' → <b style="color:'+(st.def?C.good:C.bad)+'">'+(st.def?a.dof:a.vo)+'</b>':'');
          }
          draw();
        }},
        formula:'<table class="crit"><tr><th>Vulnerability</th><th>Defence</th></tr><tr><td><span class="v1">Broken auth/session</span></td><td>Lockout, MFA, random session IDs, HttpOnly + timeout, regenerate on login</td></tr><tr><td><span class="v2">XSS</span></td><td>Output encoding, input validation, Content-Security-Policy</td></tr><tr><td><span class="v3">CSRF</span></td><td>Anti-CSRF token, SameSite cookies, re-authentication</td></tr><tr><td><span class="v4">Invalid redirect</span></td><td>Allow-list of destinations; never trust a URL parameter</td></tr><tr><td><span class="v5">Race condition</span></td><td>Locks, transactions, atomic operations</td></tr></table>',
        trap:'<b>Trap:</b> XSS runs attacker script <i>in the victim\'s browser from the site</i>; CSRF makes the victim\'s browser send a <i>request the site trusts</i>. XSS is fixed by encoding output; CSRF by tokens/SameSite cookies.',
        check:{ q:'A banking site shows user comments on a page and lets a logged-in user transfer money with a form that posts to /transfer. Describe how an XSS attack and a CSRF attack could target this site, and one defence for each.', marks:5,
          steps:['<b>XSS:</b> an attacker posts a comment containing a script; the site outputs it unchanged, so it runs in other users\' browsers and can steal their session cookie.','<b>XSS defence:</b> encode output (turn &lt; into &amp;lt;) and validate input, plus a Content-Security-Policy.','<b>CSRF:</b> while the victim is logged in, the attacker\'s web page auto-submits a hidden form to /transfer; the browser attaches the session cookie so the bank accepts the forged transfer.','<b>CSRF defence:</b> include a unique anti-CSRF token in the form and check it server-side (and use SameSite cookies).'],
          criteria:[['XSS attack described in context',1],['XSS defence',1],['CSRF attack described in context',2],['CSRF defence',1]] } },

      { id:'s1a-t2-11', title:'Protecting user files and hardware: file attacks and side-channel attacks',
        syllabus:'protect user file and hardware vulnerabilities from file attacks and side channel attacks',
        intuition:'<p>File attacks trick the program into reading or saving the wrong file (like “../” to climb out of a folder, or uploading a script). Side-channel attacks do not break the code at all – they learn secrets from how it behaves, such as how long a check takes or how much power it uses.</p>',
        visual:{ init:function(root,H){
          var s=H.svg(root,720,300), g=H.svgEl(s,'g'), ctl=H.controls(root), ro=H.readout(root); var st={m:'file',req:0,def:0,k:2,ct:0};
          var REQ=[['report.pdf','report.pdf','file'],['../../etc/passwd','../../etc/passwd','trav'],['shell.php','shell.php','upl']];
          H.toggle(ctl,{label:'View',options:[{value:'file',label:'File attacks'},{value:'side',label:'Side channel'}],value:'file',onChange:function(v){st.m=v;draw();}});
          H.toggle(ctl,{label:'Request',options:REQ.map(function(r,i){return {value:i,label:r[0]};}),value:0,onChange:function(v){st.req=v;draw();}});
          onoff(H,ctl,'Defence (normalise path / allow-list / constant-time)',function(v){st.def=v;draw();});
          H.slider(ctl,{label:'Correct leading characters guessed',min:0,max:5,step:1,value:2,onInput:function(v){st.k=v;draw();}});
          function draw(){ H.clear(g); var C=H.colors;
            if(st.m==='file'){ var r=REQ[st.req], base='/var/app/uploads/', res, ok, why;
              if(r[2]==='trav'){ res='/etc/passwd'; ok=st.def?false:true; why=st.def?'normalised path does not start with /var/app/uploads/ → blocked':'path escapes upload folder → system file read'; }
              else if(r[2]==='upl'){ res=base+'shell.php'; ok=st.def?false:true; why=st.def?'extension not in allow-list (pdf, png, jpg); files renamed and stored outside web root':'script saved in web root → attacker runs it remotely'; }
              else { res=base+'report.pdf'; ok=true; why='normal request inside the upload folder'; }
              var bad=ok&&r[2]!=='file';
              box(H,g,20,20,200,50,['Requested name',r[0]],C.c1,{mono:1,size:11.5,tc:C.c1}); H.arrow(g,222,45,262,45,C.fg2,2);
              box(H,g,264,20,200,50,['Base + name resolved',base+(r[2]==='trav'?'../../etc/passwd':r[0])],C.c2,{mono:1,size:10,tc:C.c2}); H.arrow(g,466,45,506,45,C.fg2,2);
              box(H,g,508,20,190,50,['Final path',res],C.c3,{mono:1,size:11,tc:C.c3});
              box(H,g,20,110,680,50,[(bad?'⚠ ACCESS GRANTED: ':ok?'✔ allowed: ':'✔ BLOCKED: ')+why],bad?C.bad:C.good,{bold:1,size:12.5,tc:bad?C.bad:C.good});
              T(H,g,20,200,'Defences: normalise & check the final path, allow-list file types, rename uploads, store outside the web root,',{anchor:'start',size:11.5,fill:C.fg2});
              T(H,g,20,220,'scan uploads, least-privilege file permissions, and keep backups against ransomware.',{anchor:'start',size:11.5,fill:C.fg2});
              ro.innerHTML='Path check <b>'+(st.def?'ON':'OFF')+'</b> — request <b>'+r[0]+'</b> → '+(bad?'<span style="color:'+C.bad+'">attack succeeds</span>':'<span style="color:'+C.good+'">safe</span>');
            } else { var SEC='SAFE1', times=[], k; for(k=0;k<=5;k++) times.push(st.ct?5:2+k*1.5);
              T(H,g,20,20,'Secret = “'+SEC+'”. Attacker times each guess (vulnerable compare stops at the first wrong character).',{anchor:'start',size:12,fill:C.fg});
              var maxT=10; times.forEach(function(t,i){ var x=60+i*105, h=t/maxT*150, on=i===st.k; H.svgEl(g,'rect',{x:x,y:230-h,width:70,height:h,rx:5,fill:on?C.accent:(st.ct?C.good:C.c2),opacity:on?1:.75}); T(H,g,x+35,222-h,t.toFixed(1)+' µs',{size:11,fill:C.fg}); T(H,g,x+35,250,i+' correct',{size:11,fill:C.muted}); });
              T(H,g,360,280,st.ct?'Constant-time compare: every guess takes the same time → nothing leaks.':'Longer time ⇒ more leading characters correct ⇒ attacker recovers the secret one character at a time.',{size:12,fill:st.ct?C.good:C.bad,bold:1});
              ro.innerHTML='Highlighted guess has <b>'+st.k+'</b> correct leading characters → <b>'+times[st.k].toFixed(1)+' µs</b> '+(st.def?'(constant-time defence ON)':'(early-exit compare: time leaks progress)');
            }
          }
          var origDef=st.def; var defCtl; draw(); 
          /* defence toggle also drives constant-time */
          Object.defineProperty(st,'ct',{get:function(){return st.def;}});
        }},
        formula:'<pre class="code"><span class="v1"># path traversal defence</span>\npath = os.path.realpath(<span class="v2">BASE</span> + <span class="v3">filename</span>)\nif not path.startswith(<span class="v2">BASE</span>): abort(403)\n\n<span class="v4"># timing side channel: early exit leaks progress</span>\nfor i in range(len(s)):\n    if a[i] != b[i]: return False      <span class="v4"># time ∝ matches</span>\nreturn <span class="v5">hmac.compare_digest(a, b)</span>      <span class="v5"># constant time</span></pre>',
        trap:'<b>Trap:</b> a side-channel attack exploits <i>physical or behavioural information</i> (timing, power, cache, electromagnetic) – it does not exploit a bug in the code logic. A file attack exploits how the program handles <i>files and paths</i>.',
        check:{ q:'A photo-sharing site lets users upload images and download them by file name. Identify ONE file attack against this site and explain how to defend it. Then describe one side-channel attack on a login check.', marks:4,
          steps:['<b>File attack:</b> path traversal – requesting <code>../../etc/passwd</code> as the file name makes the server read a system file outside the image folder.','<b>Defence:</b> resolve/normalise the path and reject it unless it stays inside the images folder; also allow-list file types and rename uploads.','<b>Side channel:</b> a timing attack – if the password check stops at the first wrong character, the response time reveals how many characters are correct, so an attacker can guess the password one character at a time.','Defence: use a constant-time comparison.'],
          criteria:[['Identifies a file attack and explains how it works here',1],['Defence for the file attack',1],['Describes a side-channel attack (timing/power/cache) correctly',1],['Mitigation or explanation of what information leaks',1]] } }
      ] }
    ]
  });
})();
;
(function(){
  function C(){ return HSC.H.colors; }

  /* ---------- 1. collaboration ---------- */
  function visCollab(root, H){
    var s = H.svg(root, 720, 330), g = H.svgEl(s,'g');
    var ctl = H.controls(root), ro = H.readout(root);
    var team = [
      {n:'Security analyst', sk:'sec'}, {n:'UX designer', sk:'ux'},
      {n:'Database engineer', sk:'db'}, {n:'Test engineer', sk:'test'}
    ];
    var tasks = [
      {n:'Threat model', sk:'sec'}, {n:'Login screens', sk:'ux'},
      {n:'Encrypt DB fields', sk:'db'}, {n:'Penetration tests', sk:'test'}
    ];
    var risks = ['SQL injection','Weak passwords','Data leak in logs','Confusing consent screen','Unencrypted backups','Missing audit trail','Untested edge cases','Insecure 3rd-party library'];
    var mode = 'expertise', views = 3;
    var shuffle = [2,3,0,1];
    function draw(){
      H.clear(g);
      H.svgEl(g,'text',{x:20,y:24,fill:C().fg2,'font-size':13,'font-weight':700},'Delegation');
      var match = 0;
      for (var i=0;i<4;i++){
        var ti = mode==='expertise' ? i : shuffle[i];
        var ok = team[i].sk === tasks[ti].sk; if (ok) match++;
        var y = 40 + i*52;
        H.svgEl(g,'rect',{x:20,y:y,width:150,height:38,rx:8,fill:'#18202e',stroke:C().c1,'stroke-width':1.6});
        H.svgEl(g,'text',{x:95,y:y+24,fill:C().c1,'font-size':12,'font-weight':600,'text-anchor':'middle'},team[i].n);
        H.arrow(g,172,y+19,238,y+19, ok?C().good:C().bad, 2);
        H.svgEl(g,'rect',{x:240,y:y,width:140,height:38,rx:8,fill:'#18202e',stroke:ok?C().c3:C().c2,'stroke-width':1.6});
        H.svgEl(g,'text',{x:310,y:y+24,fill:ok?C().c3:C().c2,'font-size':12,'font-weight':600,'text-anchor':'middle'},tasks[ti].n);
      }
      // risk checklist
      var found = Math.round(8*(1-Math.pow(0.6, views)));
      H.svgEl(g,'text',{x:410,y:24,fill:C().fg2,'font-size':13,'font-weight':700},'Risks spotted by '+views+' viewpoint'+(views>1?'s':''));
      risks.forEach(function(r,k){
        var y = 40 + k*28, hit = k < found;
        H.svgEl(g,'rect',{x:410,y:y,width:290,height:22,rx:5,fill:hit?'#12301f':'#1a1f2b',stroke:hit?C().c3:C().line2});
        H.svgEl(g,'text',{x:422,y:y+15,fill:hit?C().c3:C().muted,'font-size':12},(hit?'✔ ':'○ ')+r);
      });
      var skill = match/4; var quality = Math.round(100*(0.35 + 0.35*skill + 0.30*(found/8)));
      H.svgEl(g,'rect',{x:20,y:262,width:360,height:14,rx:7,fill:'#1a1f2b',stroke:C().line2});
      H.svgEl(g,'rect',{x:20,y:262,width:360*quality/100,height:14,rx:7,fill:quality>75?C().good:quality>55?C().warn:C().bad});
      H.svgEl(g,'text',{x:20,y:300,fill:C().fg,'font-size':13,'font-weight':700},'Solution quality '+quality+'%');
      ro.innerHTML = 'Skill matches: <b class="v3">'+match+'/4</b> · risks found: <b class="v1">'+found+'/8</b> · quality ≈ <b class="v5">'+quality+'%</b>';
    }
    H.toggle(ctl,{label:'Delegation',options:[{value:'expertise',label:'By expertise'},{value:'random',label:'Random'}],value:mode,onChange:function(v){mode=v;draw();}});
    H.slider(ctl,{label:'Viewpoints in review',min:1,max:5,step:1,value:views,color:C().c1,onInput:function(v){views=v;draw();}});
    draw();
  }

  /* ---------- 2. enterprise benefits ---------- */
  function visEnterprise(root, H){
    var s = H.svg(root, 720, 320), g = H.svgEl(s,'g');
    var ctl = H.controls(root), ro = H.readout(root);
    var m = 40;
    function metrics(m){
      var x = m/100;
      return [
        {n:'Security incidents / yr', v:12*(1-0.8*x), max:12, lower:true, c:C().c1},
        {n:'Rework &amp; patch cost (&#36;k)', v:300*(1-0.65*x), max:300, lower:true, c:C().c2},
        {n:'Product quality score', v:55+40*x, max:100, c:C().c3},
        {n:'Customer trust index', v:45+50*x, max:100, c:C().c4},
        {n:'Team productivity (after setup)', v:Math.max(50, 70 - 25*Math.exp(-Math.pow((x-0.15)/0.2,2))*0 + 28*x - 12*(1-x)*(x<0.15?1:0)), max:100, c:C().c5},
        {n:'Partner/contract eligibility', v:20+75*x, max:100, c:C().c6}
      ];
    }
    function draw(){
      H.clear(g);
      var ms = metrics(m), tot = 0;
      ms.forEach(function(it,i){
        var y = 20 + i*46;
        H.svgEl(g,'text',{x:20,y:y+12,fill:C().fg2,'font-size':12},it.n);
        H.svgEl(g,'rect',{x:20,y:y+18,width:500,height:14,rx:7,fill:'#1a1f2b',stroke:C().line2});
        H.svgEl(g,'rect',{x:20,y:y+18,width:Math.max(4,500*it.v/it.max),height:14,rx:7,fill:it.c});
        H.svgEl(g,'text',{x:530,y:y+30,fill:it.c,'font-size':13,'font-weight':700},H.fmt(it.v,3)+(it.lower?'  ▼ lower is better':''));
      });
      ro.innerHTML = 'Secure practices maturity: <b class="v1">'+m+'%</b> · expected incidents <b class="v1">'+H.fmt(ms[0].v,2)+'</b>/yr · rework <b class="v2">&#36;'+H.fmt(ms[1].v,3)+'k</b>';
    }
    H.slider(ctl,{label:'Secure-practice maturity (code review, threat modelling, CI scans)',min:0,max:100,step:5,value:m,unit:'%',color:C().c3,onInput:function(v){m=v;draw();}});
    H.caption(root,'Illustrative model: earlier detection is cheaper, so cost falls as practices mature.');
    draw();
  }

  /* ---------- 3. social / ethical / legal ---------- */
  function visIssues(root, H){
    var s = H.svg(root, 720, 330), g = H.svgEl(s,'g');
    var ctl = H.controls(root), ro = H.readout(root);
    var data = {
      employment:{n:'Employment', soc:'Automation changes or removes roles; new security/ML jobs appear.', eth:'Duty to retrain staff, not just replace them.', leg:'Fair Work Act 2009: consultation and redundancy obligations.'},
      security:{n:'Data security', soc:'Breaches expose people to fraud and identity theft.', eth:'Protect data in proportion to its sensitivity.', leg:'Privacy Act 1988: reasonable steps; Notifiable Data Breaches scheme.'},
      privacy:{n:'Privacy', soc:'Users lose trust if tracked without understanding.', eth:'Collect only what is needed; get informed consent.', leg:'Australian Privacy Principles (APPs): collection, use, disclosure.'},
      copyright:{n:'Copyright', soc:'Creators depend on credit and income from their work.', eth:'Do not copy code or assets without permission/licence.', leg:'Copyright Act 1968: automatic protection of original works.'},
      ip:{n:'Intellectual property', soc:'Innovation is rewarded; but locked-in code can limit sharing.', eth:'Respect licences (open source vs proprietary); give attribution.', leg:'Patents, trade secrets, contracts and licence terms; employer owns work made in employment.'},
      disrupt:{n:'Digital disruption', soc:'New platforms displace incumbents and change how people live.', eth:'Weigh benefits against harm to displaced workers and communities.', leg:'Regulation often lags: e.g. gig-work and platform law reforms.'}
    };
    var keys = Object.keys(data), cur = 'privacy';
    function wrap(t, n){ var w = t.split(' '), lines=[], l=''; w.forEach(function(x){ if ((l+' '+x).length > n){ lines.push(l); l=x; } else l = l? l+' '+x : x; }); if (l) lines.push(l); return lines; }
    function draw(){
      H.clear(g);
      var d = data[cur];
      H.svgEl(g,'rect',{x:260,y:20,width:200,height:50,rx:25,fill:'#18202e',stroke:C().c5,'stroke-width':2});
      H.svgEl(g,'text',{x:360,y:51,fill:C().c5,'font-size':16,'font-weight':700,'text-anchor':'middle'},d.n);
      var cols = [['Social',d.soc,C().c1,20],['Ethical',d.eth,C().c4,260],['Legal',d.leg,C().c3,500]];
      cols.forEach(function(c){
        H.arrow(g,360,70,c[3]+100,120,c[2],1.8);
        H.svgEl(g,'rect',{x:c[3],y:120,width:200,height:190,rx:10,fill:'#18202e',stroke:c[2],'stroke-width':1.8});
        H.svgEl(g,'text',{x:c[3]+100,y:144,fill:c[2],'font-size':14,'font-weight':700,'text-anchor':'middle'},c[0]);
        wrap(c[1],27).forEach(function(l,i){ H.svgEl(g,'text',{x:c[3]+12,y:170+i*18,fill:C().fg,'font-size':12.5},l); });
      });
      ro.innerHTML = 'Issue: <b class="v5">'+d.n+'</b> → consider <b class="v1">people</b>, <b class="v4">right/wrong</b> and <b class="v3">law</b>';
    }
    H.toggle(ctl,{label:'Issue',options:keys.map(function(k){return {value:k,label:data[k].n};}),value:cur,onChange:function(v){cur=v;draw();}});
    draw();
  }

  HSC.registerModule({
    subject:'software', id:'s1', title:'Secure software architecture', order:1, part:2,
    topics:[{
      id:'s1b-t1', title:'Impact of safe and secure software development',
      iq:'Inquiry question: How does safe and secure development benefit people and enterprises, and what responsibilities does it create?',
      points:[
        {
          id:'s1b-t1-1', title:'Collaboration for safe and secure software',
          syllabus:'Apply and describe the benefits of collaboration to develop safe and secure software: considering various points of view; delegating tasks based on expertise; quality of the solution.',
          intuition:'<p>No single developer sees every weakness. A security analyst, a designer and a tester each notice different problems, so more viewpoints means fewer hidden flaws. Giving each task to the person with the right expertise also raises the quality of the finished solution.</p>',
          visual:{init:visCollab},
          formula:'<div class="eq"><span class="e"><span class="v5">Quality</span> ↑ as <span class="v1">viewpoints</span> ↑ and <span class="v3">skill match</span> ↑</span></div><ul class="vars"><li><b class="v1">Viewpoints</b> users, security, testers, business</li><li><b class="v3">Skill match</b> task delegated to expertise</li><li><b class="v5">Quality</b> fewer defects, safer design</li></ul>',
          trap:'<b>Trap:</b> &quot;Collaboration is good because it is faster&quot; earns little. Link to safety/security: more viewpoints expose more risks, and delegation by expertise improves quality.',
          check:{
            q:'A team is building a patient-booking app for a clinic. Explain how collaboration between the developers, a security specialist and clinic staff would help produce safe and secure software. (4 marks)',
            marks:4,
            steps:['Different points of view: clinic staff identify real workflows and privacy concerns (e.g. who may view records) that developers might overlook.','The security specialist is delegated the threat model and encryption design because of their expertise, so risks such as unauthorised access to patient data are handled correctly.','Developers implement features and peer review each other&apos;s code, catching defects early.','Result: higher quality solution with fewer vulnerabilities and a system that fits clinic needs.'],
            criteria:[['Identifies benefit of considering various points of view with link to the clinic context',1],['Describes delegating a task to expertise (e.g. security specialist)',1],['Links to improved quality / reduced vulnerabilities',1],['Answer is explained in context of the patient-booking app',1]]
          }
        },
        {
          id:'s1b-t1-2', title:'Benefits to an enterprise of safe and secure practices',
          syllabus:'Investigate and explain the benefits to an enterprise of safe and secure development practices: improved products or services; influence on future software development; improved work practices; productivity; business interactivity.',
          intuition:'<p>Building security in from the start is cheaper than fixing a breach later. Products become more reliable, teams reuse proven secure patterns, and customers and partners are happier to do business with a company they can trust.</p>',
          visual:{init:visEnterprise},
          formula:'<table class="tbl"><tr><th>Benefit</th><th>Example</th></tr><tr><td><span class="v3">Improved product</span></td><td>fewer bugs and outages</td></tr><tr><td><span class="v1">Future development</span></td><td>reusable secure libraries and standards</td></tr><tr><td><span class="v2">Work practices</span></td><td>code review, CI scans</td></tr><tr><td><span class="v5">Productivity</span></td><td>less rework and firefighting</td></tr><tr><td><span class="v6">Business interactivity</span></td><td>partners and regulators trust the system</td></tr></table>',
          trap:'<b>Trap:</b> Say who benefits and how, in the enterprise context. &quot;It is more secure&quot; alone is not a benefit; link it to cost, trust, productivity or partnerships.',
          check:{
            q:'An online retailer introduces mandatory code reviews and automated security testing. Explain TWO benefits to the enterprise. (4 marks)',
            marks:4,
            steps:['Improved work practices/productivity: defects are caught during development, so less time is spent on emergency patches and rework.','Improved product and business interactivity: fewer breaches means customers and payment partners trust the retailer, protecting sales and reputation.'],
            criteria:[['Identifies a benefit (e.g. productivity / improved work practices)',1],['Explains it with reference to the retailer',1],['Identifies a second, different benefit',1],['Explains it with reference to the retailer',1]]
          }
        },
        {
          id:'s1b-t1-3', title:'Social, ethical and legal issues',
          syllabus:'Evaluate the social, ethical and legal issues and ramifications for people and enterprises: employment; data security; privacy; copyright; intellectual property; digital disruption.',
          intuition:'<p>Software affects real people. Social issues are about the effect on communities, ethical issues are about what is right, and legal issues are about what the law requires. A good evaluation weighs all three and judges the overall impact.</p>',
          visual:{init:visIssues},
          formula:'<table class="tbl"><tr><th><span class="v1">Social</span></th><th><span class="v4">Ethical</span></th><th><span class="v3">Legal</span></th></tr><tr><td>effect on people</td><td>right vs wrong</td><td>Acts and licences</td></tr></table><p>Evaluate = <span class="v1">benefits</span> vs <span class="v4">harms</span>, then a <span class="v5">justified judgement</span>.</p>',
          trap:'<b>Trap:</b> &quot;Evaluate&quot; needs a judgement. Do not just list issues: weigh benefits against harms and conclude, using the scenario given.',
          check:{
            q:'A company uses an AI tool that automates customer-service work and stores chat logs indefinitely. Evaluate the social, ethical and legal issues this raises. (5 marks)',
            marks:5,
            steps:['Social/employment: automation may remove call-centre jobs but creates demand for AI support roles; communities may be affected.','Ethical/privacy: storing chats indefinitely collects more than needed; users should give informed consent and data should be minimised.','Legal: the Privacy Act 1988 and APPs require reasonable security and limited retention; a breach must be notified.','Judgement: benefits of efficiency are justified only if the company retrains staff and limits retention; otherwise harms outweigh benefits.'],
            criteria:[['Identifies a social issue (e.g. employment) in context',1],['Identifies an ethical issue (e.g. privacy/consent)',1],['Identifies a legal issue with law or obligation',1],['Weighs benefits against harms',1],['Makes a justified judgement',1]]
          }
        }
      ]
    }]
  });
})();
