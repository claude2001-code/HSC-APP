(function(){
  var C = function(k){ return HSC.H.colors[k]; };
  function R(p,x,y,w,h,fill,stroke,rx,dash){ return HSC.H.svgEl(p,'rect',{x:x,y:y,width:w,height:h,rx:rx==null?6:rx,fill:fill||'none',stroke:stroke||'none','stroke-width':1.6,'stroke-dasharray':dash||null}); }
  function T(p,x,y,s,col,size,anchor,weight){ return HSC.H.svgEl(p,'text',{x:x,y:y,fill:col||C('fg'),'font-size':size||13,'text-anchor':anchor||'middle','font-weight':weight||400},s); }
  function pm(b,e,m){ var r=1; b=b%m; while(e>0){ if(e&1) r=(r*b)%m; b=(b*b)%m; e>>=1; } return r; }
  function fnv(s){ var h=0x811c9dc5; for(var i=0;i<s.length;i++){ h^=s.charCodeAt(i); h=Math.imul(h,0x01000193)>>>0; } return h>>>0; }
  function hex8(n){ return ('00000000'+n.toString(16)).slice(-8); }
  function esc(s){ return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;'); }
  function rng(seed){ var s=seed; return function(){ s=(s*1664525+1013904223)>>>0; return s/4294967296; }; }

  var T1 = [];

  /* 1. Applications of web programming */
  T1.push({
    id:'s2a-t1-1', title:'Applications of web programming',
    syllabus:'Explore the applications of web programming: interactive websites/webpages, e-commerce, progressive web apps (PWAs).',
    intuition:'<p>Web programming splits work between the <b>client</b> (browser: HTML, CSS, JavaScript) and the <b>server</b> (databases, business logic). Interactive pages react to the user without a full reload, e-commerce adds stored data and secure payment, and a PWA adds a <i>service worker</i> that caches files so the app keeps working offline and can be installed like a native app.</p>',
    visual:{ init:function(root,H){
      var s=H.svg(root,720,300), g=H.svgEl(s,'g'); var c=H.controls(root); var ro=H.readout(root); var mode='interactive', online=true;
      var data={
        interactive:{t:'Interactive webpage',client:['JavaScript validates form','DOM updated (no reload)','Fetch / AJAX request'],server:['Returns JSON data'],note:'JavaScript changes the page in the browser; only the data that changed is fetched.'},
        ecom:{t:'E-commerce site',client:['Product catalogue + cart','Checkout form','Receipt page'],server:['Product &amp; order database','Payment gateway call (HTTPS)','Stock + order logic'],note:'Server-side code stores orders, checks stock and talks to a payment gateway; HTTPS protects card data.'},
        pwa:{t:'Progressive web app',client:['Installable (manifest)','Service worker + cache','Works offline / push'],server:['API when online','Sync queued changes'],note:'The service worker serves cached files when offline and syncs when the connection returns.'}
      };
      function draw(){ H.clear(g); var d=data[mode];
        R(g,20,20,300,230,'#141b27',C('c1'),10); T(g,170,44,'CLIENT (browser)',C('c1'),14,'middle',700);
        R(g,400,20,300,230,'#141b27',C('c2'),10); T(g,550,44,'SERVER',C('c2'),14,'middle',700);
        d.client.forEach(function(x,i){ R(g,38,60+i*50,264,38,'#1b2536',C('line2'),6); var tx=T(g,170,84+i*50,'',C('fg'),12); tx.innerHTML=x; });
        d.server.forEach(function(x,i){ var dead=(mode==='pwa'&&!online); R(g,418,60+i*50,264,38,'#1b2536',C('line2'),6,dead?'4 3':null); var tx=T(g,550,84+i*50,'',dead?C('muted'):C('fg'),12); tx.innerHTML=x; });
        var off = (mode==='pwa' && !online);
        H.arrow(g,322,120,398,120,off?C('bad'):C('c3'),2.4,{dash:off?'5 4':null}); H.arrow(g,398,160,322,160,off?C('bad'):C('c4'),2.4,{dash:off?'5 4':null});
        T(g,360,112,'request',off?C('bad'):C('c3'),11); T(g,360,176,'response',off?C('bad'):C('c4'),11);
        if (off){ T(g,360,140,'offline',C('bad'),12,'middle',700); R(g,38,60+1*50,264,38,'none',C('good'),6); }
        T(g,360,278,d.note,C('fg2'),12.5);
        ro.innerHTML='<b>'+d.t+'</b> — processing happens in '+(mode==='ecom'?'<b class="v2">both</b> places, with sensitive logic on the <b class="v2">server</b>':(mode==='pwa'?'the <b class="v1">browser</b> first (cache), server second':'the <b class="v1">browser</b> (UI) with the <b class="v2">server</b> supplying data'))+'.';
        onl.wrap.style.display = mode==='pwa'?'':'none';
      }
      H.toggle(c,{label:'Application',options:[{value:'interactive',label:'Interactive page'},{value:'ecom',label:'E-commerce'},{value:'pwa',label:'PWA'}],value:mode,onChange:function(v){mode=v;draw();}});
      var onl=H.toggle(c,{label:'Network',options:[{value:'on',label:'Online'},{value:'off',label:'Offline'}],value:'on',onChange:function(v){online=v==='on';draw();}});
      draw();
    }},
    formula:'<div class="eq"><span class="e"><span class="v1">Client</span> (HTML + CSS + JS) &harr; HTTP(S) &harr; <span class="v2">Server</span> (code + database)</span></div><ul class="vars"><li><b class="v1">Client side</b> runs in the browser: layout, validation, interactivity</li><li><b class="v2">Server side</b> runs on the host: storage, security, payments</li><li><b>PWA</b> = web app + manifest + service worker (offline, installable, push)</li></ul>',
    trap:'<b>Trap:</b> a PWA is not a native app downloaded from an app store; it is a website enhanced with a service worker and manifest. Say <i>how</i> each feature (offline, installable) is achieved.',
    check:{ q:'A bakery wants a website that lets customers order online and keep browsing their saved order list when their phone has no signal. <b>Outline</b> two web programming applications the bakery could use and how each helps. (4 marks)', marks:4,
      steps:['E-commerce: customers select products, a server-side script records the order in a database and a payment gateway takes payment over HTTPS (1 mark: identifies; 1 mark: how it helps the bakery).','Progressive web app: a service worker caches pages and the saved order list so they load with no signal, and the app can be installed to the phone home screen (1 mark: identifies; 1 mark: links to the offline need).'],
      criteria:[['Identifies e-commerce (or interactive page) as an application',1],['Relates it to the bakery context (orders stored / payment)',1],['Identifies a PWA / service worker caching',1],['Explains how it supports offline use in the scenario',1]] }
  });

  /* 2. Data packets */
  T1.push({
    id:'s2a-t1-2', title:'Data packets across the internet',
    syllabus:'Investigate and practise how data is transferred on the internet: data packets.',
    intuition:'<p>The internet does not send a file in one piece. Data is chopped into small <b>packets</b>, each carrying a header (source and destination IP address, sequence number, checksum) and a slice of the payload. Packets may take different routes and arrive out of order, so the receiver uses the sequence numbers to reassemble the file and asks for any missing packet again.</p>',
    visual:{ init:function(root,H){
      var s=H.svg(root,720,290), g=H.svgEl(s,'g'); var c=H.controls(root); var ro=H.readout(root); var mode='order';
      var sz=H.slider(c,{label:'<span class="v1">File size</span>',min:1,max:12,step:1,value:6,unit:'kB',onInput:draw});
      var pl=H.slider(c,{label:'<span class="v2">Payload per packet</span>',min:500,max:1500,step:100,value:1000,unit:'bytes',onInput:draw});
      H.toggle(c,{label:'Network',options:[{value:'order',label:'In order'},{value:'shuffle',label:'Out of order'},{value:'lost',label:'One lost'}],value:mode,onChange:function(v){mode=v;draw();}});
      function draw(){ H.clear(g); var bytes=sz.value*1000, per=pl.value, N=Math.ceil(bytes/per); var ord=[]; for(var i=1;i<=N;i++) ord.push(i);
        var lostIdx = N>1? Math.floor(N/2)+1 : 1;
        if(mode==='shuffle'){ var r=rng(N*7+per); for(var k=N-1;k>0;k--){ var j=Math.floor(r()*(k+1)); var t=ord[k]; ord[k]=ord[j]; ord[j]=t; } }
        T(g,12,18,'Packets as they ARRIVE at the receiver →',C('fg2'),12,'start',600);
        var perRow=8,w=82,h=38;
        ord.forEach(function(n,i){ var x=12+(i%perRow)*88, y=30+Math.floor(i/perRow)*48; var lost=(mode==='lost'&&n===lostIdx);
          R(g,x,y,w,h,lost?'none':'#1b2536',lost?C('bad'):C('line2'),5,lost?'4 3':null);
          if(!lost){ R(g,x,y,w,14,C('c2'),'none',5); T(g,x+w/2,y+11,'#'+n+' / '+N,'#0f141d',11,'middle',700); R(g,x+3,y+19,w-6,14,C('c1'),'none',3); T(g,x+w/2,y+30,'payload','#0f141d',10); }
          else { T(g,x+w/2,y+16,'#'+n+' LOST',C('bad'),11,'middle',700); T(g,x+w/2,y+31,'re-sent',C('bad'),10); } });
        var yy=205; T(g,12,yy,'Anatomy of one packet',C('fg2'),12,'start',600);
        var fields=[['Source IP',100,C('c3')],['Dest. IP',100,C('c3')],['Seq # / total',110,C('c2')],['Checksum',90,C('c4')],['PAYLOAD (≤ '+per+' B)',280,C('c1')]]; var x=12;
        fields.forEach(function(f){ R(g,x,yy+10,f[1]-4,40,f[2],'none',4); T(g,x+(f[1]-4)/2,yy+35,f[0],'#0f141d',11,'middle',700); x+=f[1]; });
        T(g,12,yy+68,'header ←————————————————————————→ | payload',C('muted'),11,'start');
        var recv = mode==='lost'? N-1 : N;
        ro.innerHTML='File = <b class="v1">'+bytes+' B</b> ÷ <b class="v2">'+per+' B</b> = <b>'+N+' packets</b> (rounded up). '+(mode==='order'?'Arrived in sequence: reassembly is trivial.':(mode==='shuffle'?'Arrival order differs, but the <b class="v2">sequence numbers</b> let TCP rebuild the file.':'Packet #'+lostIdx+' never arrived ('+recv+' of '+N+'), so the missing sequence number triggers a re-send request.'));
      }
      draw();
    }},
    formula:'<div class="eq"><span class="e"><span class="v3">packets</span> = ceil( <span class="frac"><span><span class="v1">file size</span></span><span><span class="v2">payload per packet</span></span></span> )</span></div><ul class="vars"><li><b class="v3">Header</b> IP addresses (source, destination), <b class="v2">sequence number</b>, <b class="v4">checksum</b> (error detection)</li><li><b class="v1">Payload</b> the slice of the original data</li><li>Reassembly: sort by sequence number; request any missing packet again</li></ul>',
    trap:'<b>Trap:</b> packets do not all follow one fixed path and do not arrive in order. Say they are <i>reassembled using sequence numbers</i> and lost ones are re-requested.',
    check:{ q:'A 5400 byte file is sent over a network where each packet carries at most 1000 bytes of payload. (a) Calculate the number of packets needed. (b) <b>Explain</b> how the receiver deals with packets arriving out of order. (4 marks)', marks:4,
      steps:['(a) 5400 ÷ 1000 = 5.4, so round up: <b>6 packets</b> (five full packets and one carrying 400 bytes).','(b) Each packet header contains a sequence number.','The receiver (TCP) buffers the arrivals and sorts the payloads by sequence number to rebuild the file.','If a sequence number is missing, the receiver requests that packet again.'],
      criteria:[['Correctly calculates 6 packets (rounding up)',1],['Identifies sequence numbers in the header',1],['Explains reordering/reassembly by sequence number',1],['Mentions detecting and re-requesting a missing packet',1]] }
  });

  /* 3. IPv4 */
  T1.push({
    id:'s2a-t1-3', title:'IP addresses and IPv4',
    syllabus:'Investigate internet protocol (IP) addresses, including IPv4.',
    intuition:'<p>An IP address is the network address of a device, like a postal address for packets. IPv4 uses 32 bits written as four decimal <b>octets</b> (0&ndash;255). The first part identifies the <b>network</b> and the rest identifies the <b>host</b>; the prefix length (e.g. /24) says where the split is. IPv4 offers only about 4.3 billion addresses, which is why private ranges, NAT and IPv6 exist.</p>',
    visual:{ init:function(root,H){
      var s=H.svg(root,720,230), g=H.svgEl(s,'g'); var c=H.controls(root); var ro=H.readout(root); var o=[];
      [192,168,1,37].forEach(function(v,i){ o.push(H.slider(c,{label:'Octet '+(i+1),min:0,max:255,step:1,value:v,onInput:draw})); });
      var pre=H.slider(c,{label:'Prefix /<span class="v1">network bits</span>',min:8,max:30,step:1,value:24,onInput:draw});
      function bin8(n){ return ('00000000'+n.toString(2)).slice(-8); }
      function draw(){ H.clear(g); var p=pre.value, bits=''; var v=o.map(function(x){return x.value;}); v.forEach(function(n){ bits+=bin8(n); });
        T(g,12,22,'32-bit address (each box = 1 bit)',C('fg2'),12,'start',600);
        for(var i=0;i<32;i++){ var gx=12+Math.floor(i/8)*178+(i%8)*21; var net=i<p; R(g,gx,34,19,26,net?C('c1'):C('c2'),'none',3); T(g,gx+9.5,52,bits[i],'#0f141d',13,'middle',700); }
        v.forEach(function(n,i){ T(g,12+i*178+84,84,String(n),C('fg'),20,'middle',700); if(i<3) T(g,12+i*178+172,84,'.',C('fg'),20); });
        var ip=0; v.forEach(function(n){ ip=ip*256+n; }); var mask=p===0?0:(0xFFFFFFFF<<(32-p))>>>0; var net=(ip&mask)>>>0, bc=(net|(~mask>>>0))>>>0;
        function dot(n){ return [(n>>>24)&255,(n>>>16)&255,(n>>>8)&255,n&255].join('.'); }
        R(g,12,110,330,100,'#141b27',C('line2'),8); R(g,378,110,330,100,'#141b27',C('line2'),8);
        T(g,28,134,'Network address',C('c1'),12,'start',700); T(g,28,156,dot(net)+' /'+p,C('fg'),16,'start',700); T(g,28,180,'Mask '+dot(mask),C('fg2'),12,'start');
        var hosts=Math.pow(2,32-p)-2; T(g,394,134,'Host bits: '+(32-p),C('c2'),12,'start',700); T(g,394,156,'Usable hosts: '+hosts,C('fg'),16,'start',700); T(g,394,180,'Broadcast '+dot(bc),C('fg2'),12,'start');
        var priv=(v[0]===10)||(v[0]===172&&v[1]>=16&&v[1]<=31)||(v[0]===192&&v[1]===168);
        ro.innerHTML='<b>'+v.join('.')+'</b> is a '+(priv?'<b class="v3">private</b> address (not routed on the public internet; needs NAT)':'<b class="v4">public</b> address (routable on the internet)')+'. Network part = first <b class="v1">'+p+'</b> bits, host part = last <b class="v2">'+(32-p)+'</b> bits.';
      }
      draw();
    }},
    formula:'<div class="eq"><span class="e"><span class="v2">usable hosts</span> = 2<sup><span class="v2">32 &minus; prefix</span></sup> &minus; 2</span></div><ul class="vars"><li><b class="v1">Network bits</b> (first <i>prefix</i> bits) identify the network</li><li><b class="v2">Host bits</b> identify the device; all-0s = network address, all-1s = broadcast</li><li>Private ranges: 10.0.0.0/8, 172.16.0.0/12, 192.168.0.0/16</li><li>IPv4 = 32 bits = 2<sup>32</sup> &asymp; 4.3 billion addresses</li></ul>',
    trap:'<b>Trap:</b> an IP address identifies a device on a network, not a website name, and IPv4 octets only run 0&ndash;255 (so 192.168.1.300 is invalid). Do not confuse IP (network address) with MAC (hardware address).',
    check:{ q:'A school network uses the address block 192.168.10.0/24. (a) State how many bits identify the host. (b) Calculate the number of usable device addresses. (c) State whether 192.168.10.45 is a public or private address. (4 marks)', marks:4,
      steps:['(a) 32 &minus; 24 = <b>8 host bits</b>.','(b) 2<sup>8</sup> &minus; 2 = 256 &minus; 2 = <b>254 usable addresses</b> (network and broadcast addresses are reserved).','(c) 192.168.x.x lies in the 192.168.0.0/16 reserved range, so it is a <b>private</b> address (not routable on the public internet).'],
      criteria:[['8 host bits',1],['Uses 2^8 − 2 formula',1],['254 usable addresses',1],['Identifies private with a reason',1]] }
  });

  /* 4. DNS */
  T1.push({
    id:'s2a-t1-4', title:'Domain name system (DNS)',
    syllabus:'Investigate domain name systems (DNS): translating domain names into IP addresses.',
    intuition:'<p>People remember names; routers need numbers. DNS is the internet&apos;s distributed phone book that converts a domain name into an IP address. A resolver asks the root servers, then the top-level-domain (.com) servers, then the domain&apos;s authoritative server, and caches the answer (for its TTL) so the next lookup is instant.</p>',
    visual:{ init:function(root,H){
      var s=H.svg(root,720,300), g=H.svgEl(s,'g'); var c=H.controls(root); var ro=H.readout(root); var step=0, dom='shop.example.com', cache='miss';
      var ips={'shop.example.com':'203.0.113.25','news.example.org':'198.51.100.7','learn.example.net':'192.0.2.88'};
      var nodes={B:[70,170,'Browser',C('c1')],Rs:[250,170,'DNS resolver (ISP)',C('c3')],Ro:[470,40,'Root server',C('c4')],Tl:[470,130,'TLD server',C('c5')],Au:[470,220,'Authoritative NS',C('c6')],W:[650,170,'Web server',C('c2')]};
      function steps(){ var tld='.'+dom.split('.').pop(); var ip=ips[dom]; var d=dom;
        if(cache==='hit') return [
          {t:'Browser checks its own cache (and the OS cache).',a:null},
          {t:'Cache hit: '+d+' → '+ip+' (TTL not expired). No DNS packets sent.',a:null},
          {t:'Browser connects straight to '+ip+' (HTTP request).',a:['B','W','GET /']} ];
        return [
          {t:'Browser/OS cache checked: no entry for '+d+'.',a:null},
          {t:'Browser asks the resolver: “What is the IP of '+d+'?”',a:['B','Rs','query']},
          {t:'Resolver asks a root server: “Who handles '+tld+'?”',a:['Rs','Ro','who has '+tld+'?']},
          {t:'Root replies with the address of the '+tld+' TLD servers.',a:['Ro','Rs','→ TLD']},
          {t:'Resolver asks the '+tld+' TLD server for the domain&apos;s name server.',a:['Rs','Tl','ns for domain?']},
          {t:'Resolver asks the authoritative name server, which holds the record: '+d+' → '+ip+'.',a:['Rs','Au','A record?']},
          {t:'Resolver caches the answer (TTL) and returns '+ip+' to the browser.',a:['Rs','B',ip]},
          {t:'Browser sends its HTTP request to '+ip+'.',a:['B','W','GET /']} ]; }
      var sl=H.slider(c,{label:'Step',min:0,max:7,step:1,value:0,onInput:function(v){step=v;draw();}});
      H.toggle(c,{label:'Domain',options:[{value:'shop.example.com',label:'.com'},{value:'news.example.org',label:'.org'},{value:'learn.example.net',label:'.net'}],value:dom,onChange:function(v){dom=v;draw();}});
      H.toggle(c,{label:'Local cache',options:[{value:'miss',label:'Empty'},{value:'hit',label:'Cached'}],value:cache,onChange:function(v){cache=v;draw();}});
      function draw(){ H.clear(g); var st=steps(); if(step>st.length-1){ step=st.length-1; sl.value=step; }
        sl.input.max=st.length-1;
        Object.keys(nodes).forEach(function(k){ var n=nodes[k]; R(g,n[0]-58,n[1]-24,116,48,'#141b27',n[3],8); T(g,n[0],n[1]+5,n[2],n[3],12,'middle',700); });
        for(var i=0;i<=step;i++){ var a=st[i].a; if(!a) continue; var f=nodes[a[0]],t=nodes[a[1]]; var dx=t[0]-f[0],dy=t[1]-f[1],L=Math.hypot(dx,dy); var ux=dx/L,uy=dy/L; var off=(a[0]<a[1]?1:-1)*0; var sx=f[0]+ux*60+uy*-8*(i%2?1:0),sy=f[1]+uy*28+ux*8*(i%2?1:0);
          var cur=(i===step); var x1=f[0]+ux*Math.min(60,L/2-4), y1=f[1]+uy*Math.min(28,L/2-4), x2=t[0]-ux*Math.min(60,L/2-4), y2=t[1]-uy*Math.min(28,L/2-4);
          var col = i===st.length-1 ? C('c2') : (/^[0-9]/.test(a[2])? C('good') : C('c1'));
          H.arrow(g,x1,y1,x2,y2,col,cur?3.2:1.6,{dash:cur?null:'4 3'}); var tx=T(g,(x1+x2)/2+(Math.abs(dx)<10?44:0),(y1+y2)/2-6,a[2],cur?C('fg'):C('muted'),11); }
        T(g,360,285,st[step].t,C('fg'),13);
        ro.innerHTML='Step <b>'+(step+1)+'</b> / '+st.length+' &nbsp;|&nbsp; <b class="v1">'+dom+'</b> &rarr; <b class="v2">'+ips[dom]+'</b> &nbsp;|&nbsp; '+(cache==='hit'?'cached answers skip the root/TLD/authoritative trip':'full recursive lookup');
      }
      draw();
    }},
    formula:'<div class="eq"><span class="e"><span class="v1">domain name</span> &rarr; DNS &rarr; <span class="v2">IP address</span></span></div><ul class="vars"><li><b class="v1">shop.example.com</b> read right-to-left: root &rarr; <b>.com</b> (TLD) &rarr; <b>example</b> (authoritative) &rarr; <b>shop</b></li><li><b class="v2">A record</b> = IPv4 address; AAAA = IPv6; <b>TTL</b> = how long it may be cached</li><li>Port 53 (UDP for queries, TCP for large responses)</li></ul>',
    trap:'<b>Trap:</b> DNS does not load the website. It only returns the IP address; the browser then makes a separate HTTP request. Also DNS results are cached, so repeat visits skip the lookup.',
    check:{ q:'A student types learn.example.net into a browser for the first time. <b>Outline</b> the role of DNS in loading the page and state why the second visit is usually faster. (4 marks)', marks:4,
      steps:['The browser sends the domain name to a DNS resolver, which (if not cached) queries root, TLD (.net) and authoritative name servers until the IP address of learn.example.net is found.','The DNS record (domain name &rarr; IP address) is returned to the browser, which then sends an HTTP request to that IP address.','On the second visit the browser/resolver has cached the record (until its TTL expires), so no lookup is needed and the request is sent immediately.'],
      criteria:[['States DNS translates a domain name to an IP address',1],['Describes querying through DNS servers (resolver/root/TLD/authoritative)',1],['States the browser then uses the IP address to request the page',1],['Explains caching (TTL) makes later visits faster',1]] }
  });

  /* 5. Web protocols and ports */
  T1.push({
    id:'s2a-t1-5', title:'Web protocols and their ports',
    syllabus:'Investigate and describe the function of web protocols and their ports: HTTP, HTTPS, TCP/IP, DNS, FTP, SFTP, SSL, TLS, SMTP, POP3, IMAP.',
    intuition:'<p>A protocol is an agreed set of rules for a conversation. The IP address finds the computer; the <b>port number</b> picks the service on that computer, like an apartment number. Application protocols (HTTP, FTP, SMTP&hellip;) sit on top of TCP/IP, which breaks data into packets, routes them and checks delivery; SSL/TLS can wrap many of them to add encryption.</p>',
    visual:{ init:function(root,H){
      var s=H.svg(root,720,300), g=H.svgEl(s,'g'); var c=H.controls(root); var ro=H.readout(root);
      var P={
        'HTTP':{port:'80',layer:0,sec:false,fn:'Request/response for web pages (plain text).',pair:'Upgrade to HTTPS'},
        'HTTPS':{port:'443',layer:0,sec:true,fn:'HTTP carried inside a TLS-encrypted tunnel.',pair:'HTTP + TLS'},
        'TCP/IP':{port:'n/a',layer:1,sec:false,fn:'IP addresses and routes packets; TCP orders, checks and re-sends them.',pair:'Carries all of the others'},
        'DNS':{port:'53',layer:0,sec:false,fn:'Translates domain names to IP addresses.',pair:'Usually UDP, TCP for large replies'},
        'FTP':{port:'21',layer:0,sec:false,fn:'Uploads/downloads files (control 21, data 20); plain text.',pair:'Secure version: SFTP'},
        'SFTP':{port:'22',layer:0,sec:true,fn:'File transfer over an SSH encrypted channel.',pair:'Replaces FTP'},
        'SSL/TLS':{port:'443*',layer:1,sec:true,fn:'Encrypts and authenticates a connection (TLS replaced the older SSL).',pair:'*port of the protocol it wraps'},
        'SMTP':{port:'25 / 587',layer:0,sec:false,fn:'SENDS email from client to server and between servers.',pair:'Outgoing mail'},
        'POP3':{port:'110',layer:0,sec:false,fn:'DOWNLOADS email to one device, usually deleting it from the server.',pair:'Secure: 995'},
        'IMAP':{port:'143',layer:0,sec:false,fn:'Reads email on the server so mailboxes sync across devices.',pair:'Secure: 993'}
      };
      var cur='HTTPS'; var layers=['Application','Transport (TCP)','Internet (IP)','Link / physical'];
      var btnrow=H.el('div',{'class':'controls'},root); var btns={};
      Object.keys(P).forEach(function(k){ btns[k]=H.button(btnrow,k,function(){ cur=k; draw(); }); });
      function draw(){ H.clear(g); var d=P[cur];
        T(g,130,20,'Layer stack',C('fg2'),12,'middle',600);
        var lc=[C('c1'),C('c3'),C('c2'),C('muted')];
        var hl = cur==='TCP/IP'?[1,2]:(cur==='SSL/TLS'?[0,1]:[0]);
        layers.forEach(function(l,i){ var on=hl.indexOf(i)>=0; R(g,20,30+i*58,220,48,on?'#1f2d44':'#141b27',on?lc[i]:C('line'),8); T(g,130,59+i*58,l,on?lc[i]:C('muted'),13,'middle',on?700:400); });
        if(cur==='SSL/TLS') T(g,130,270,'between application and TCP',C('muted'),11);
        R(g,270,30,430,226,'#141b27',d.sec?C('good'):C('line2'),10);
        T(g,290,62,cur,C('fg'),26,'start',800); R(g,560,40,124,40,C('c5'),'none',8); T(g,622,52,'PORT',  '#0f141d',10,'middle',700); T(g,622,73,d.port,'#0f141d',d.port.length>6?15:21,'middle',800);
        var fn=T(g,290,112,'',C('fg'),14,'start'); // wrap manually
        var words=d.fn.split(' '),line='',ly=112; words.forEach(function(w){ if((line+w).length>46){ T(g,290,ly,line,C('fg'),14,'start'); ly+=22; line=''; } line+=w+' '; }); T(g,290,ly,line,C('fg'),14,'start');
        fn.parentNode.removeChild(fn);
        R(g,290,176,118,28,d.sec?C('good'):C('bad'),'none',14); T(g,349,195,d.sec?'ENCRYPTED':'PLAIN TEXT','#0f141d',12,'middle',800);
        T(g,290,232,d.pair,C('c4'),13,'start',600);
        Object.keys(btns).forEach(function(k){ btns[k].style.outline = k===cur?'2px solid '+C('accent'):'none'; });
        ro.innerHTML='<b class="v5">'+cur+'</b> &mdash; port <b class="v5">'+d.port+'</b>. '+d.fn;
      }
      draw();
    }},
    formula:'<table class="tbl"><tr><th>Protocol</th><th>Port</th><th>Job</th></tr><tr><td><span class="v1">HTTP</span> / <span class="v1">HTTPS</span></td><td><span class="v5">80 / 443</span></td><td>web pages</td></tr><tr><td><span class="v3">FTP</span> / <span class="v3">SFTP</span></td><td><span class="v5">21 / 22</span></td><td>file transfer</td></tr><tr><td><span class="v2">SMTP</span></td><td><span class="v5">25, 587</span></td><td>send email</td></tr><tr><td><span class="v2">POP3</span> / <span class="v2">IMAP</span></td><td><span class="v5">110 / 143</span></td><td>receive email</td></tr><tr><td><span class="v4">DNS</span></td><td><span class="v5">53</span></td><td>name &rarr; IP</td></tr></table>',
    trap:'<b>Trap:</b> do not mix up SMTP (<i>sends</i>) with POP3/IMAP (<i>receive</i>), and remember POP3 downloads (single device) while IMAP syncs on the server. HTTPS is HTTP <i>plus</i> TLS, not a different language.',
    check:{ q:'A user reads email on both a phone and a laptop and sends replies. <b>Identify</b> the protocol best suited to each job and justify the choice for reading email. (4 marks)', marks:4,
      steps:['Sending email: <b>SMTP</b> (port 25/587) transfers outgoing messages to the mail server.','Reading email: <b>IMAP</b> (port 143, or 993 secured).','Justification: IMAP leaves messages on the server and synchronises folders and read status, so the phone and laptop show the same mailbox, whereas POP3 would download and (usually) remove the messages from the server so only one device would hold them.'],
      criteria:[['Identifies SMTP for sending',1],['Identifies IMAP for reading',1],['States IMAP keeps mail on the server / syncs devices',1],['Contrasts with POP3 in the multi-device context',1]] }
  });

  /* 6. TLS / SSL certificates */
  T1.push({
    id:'s2a-t1-6', title:'SSL/TLS handshake and certificates',
    syllabus:'Explain the processes for securing the web: Secure Sockets Layer (SSL) certificates.',
    intuition:'<p>Before secret data flows, your browser must be sure it is talking to the real server. The server presents an <b>SSL/TLS certificate</b> containing its public key, signed by a trusted certificate authority (CA). The browser checks the signature, domain name and expiry, then both sides agree a <b>session key</b> and switch to fast symmetric encryption (the padlock and https://).</p>',
    visual:{ init:function(root,H){
      var s=H.svg(root,720,330), g=H.svgEl(s,'g'); var c=H.controls(root); var ro=H.readout(root); var cert='valid', step=0;
      var msgs=[
        ['c','ClientHello: TLS version, cipher suites, random number','Client &rarr; Server'],
        ['s','ServerHello + CERTIFICATE (public key, domain, expiry, CA signature)','Server &rarr; Client'],
        ['x','Client verifies certificate: trusted CA signature? domain matches? not expired?','Client check'],
        ['c','Client sends pre-master secret, encrypted with the server\'s PUBLIC key','Client &rarr; Server'],
        ['b','Both derive the same symmetric SESSION key (server uses its PRIVATE key)','Both sides'],
        ['e','Finished &mdash; all HTTP data now encrypted with the session key','Secure channel']
      ];
      H.slider(c,{label:'Step',min:0,max:6,step:1,value:0,onInput:function(v){step=v;draw();}});
      H.toggle(c,{label:'Certificate',options:[{value:'valid',label:'Valid'},{value:'expired',label:'Expired'},{value:'wrong',label:'Wrong domain'},{value:'self',label:'Untrusted CA'}],value:cert,onChange:function(v){cert=v;draw();}});
      function draw(){ H.clear(g);
        R(g,40,10,130,36,'#141b27',C('c1'),8); T(g,105,33,'Browser',C('c1'),14,'middle',700); R(g,550,10,130,36,'#141b27',C('c2'),8); T(g,615,33,'Server',C('c2'),14,'middle',700);
        g.appendChild(H.svgEl(null,'line',{x1:105,y1:50,x2:105,y2:322,stroke:C('line2'),'stroke-width':1.5,'stroke-dasharray':'4 4'})); g.appendChild(H.svgEl(null,'line',{x1:615,y1:50,x2:615,y2:322,stroke:C('line2'),'stroke-width':1.5,'stroke-dasharray':'4 4'}));
        var failed=false;
        for(var i=0;i<Math.min(step,6);i++){ var m=msgs[i]; var y=70+i*44; var col=C('c3');
          if(failed) break;
          if(m[0]==='c'){ H.arrow(g,110,y,610,y,col,2.2); } else if(m[0]==='s'){ H.arrow(g,610,y,110,y,C('c4'),2.2); }
          else if(m[0]==='x'){ var bad=cert!=='valid'; R(g,150,y-14,420,28,bad?'#3a1c24':'#16301f',bad?C('bad'):C('good'),6); if(bad) failed=true; }
          else if(m[0]==='b'){ R(g,150,y-14,420,28,'#2a2a14',C('c5'),6); } else { R(g,110,y-14,500,28,'#16301f',C('good'),6); }
          var label=m[1]; if(m[0]==='x'&&cert!=='valid'){ label=cert==='expired'?'FAIL: certificate has expired':(cert==='wrong'?'FAIL: certificate is for a different domain':'FAIL: signed by an untrusted CA / self-signed'); }
          var tt=T(g,360,y-(m[0]==='x'||m[0]==='b'||m[0]==='e'?-4:6),'',failed&&m[0]==='x'?C('bad'):C('fg'),11.5); tt.textContent=label; }
        if(failed){ R(g,150,70+3*44-14,420,0.1,'none'); T(g,360,70+3*44,'⚠ Browser warning: connection NOT secure — handshake stops',C('bad'),13,'middle',700); }
        var fin=step>=6&&cert==='valid';
        if(fin){ T(g,360,70+5*44+36,'🔒 https:// padlock shown',C('good'),13,'middle',700); }
        var m2=msgs[Math.max(0,Math.min(step,6)-1)];
        ro.innerHTML = step===0? 'Press the step slider to walk through the handshake.' : (failed? '<b style="color:#ff7a8a">Certificate check failed</b> &rarr; the browser warns and does not send secrets.' : 'Step '+step+': <b>'+m2[2]+'</b>. Asymmetric keys only protect the setup; the bulk data uses the faster <b class="v5">symmetric session key</b>.');
      }
      draw();
    }},
    formula:'<div class="eq"><span class="e"><span class="v1">Certificate</span> = <span class="v2">public key</span> + <span class="v3">domain &amp; expiry</span> + <span class="v4">CA digital signature</span></span></div><ul class="vars"><li><b class="v2">Public key</b> of the server (anyone may see it)</li><li><b class="v3">Checked by the browser:</b> domain matches, date valid, CA is trusted</li><li><b class="v4">CA signature</b> proves a trusted authority vouches for the key</li><li>Then: asymmetric exchange &rarr; shared <b class="v5">symmetric session key</b></li></ul>',
    trap:'<b>Trap:</b> an SSL certificate does not encrypt anything by itself, and the padlock does not prove the site is safe or honest. It proves the server controls the domain and enables an encrypted connection.',
    check:{ q:'A customer sees a browser warning &ldquo;certificate expired&rdquo; on an online shop. <b>Explain</b> the purpose of an SSL/TLS certificate and why the browser warns the customer. (4 marks)', marks:4,
      steps:['An SSL/TLS certificate contains the server&apos;s public key and domain, digitally signed by a trusted certificate authority; it authenticates the website so the user knows they are connecting to the genuine shop.','The public key is used to set up an encrypted (session key) connection so card details cannot be read in transit.','An expired certificate means the CA no longer vouches for the identity/keys, so the browser cannot verify the server and warns that the connection may be insecure or impersonated (man-in-the-middle).'],
      criteria:[['States a certificate authenticates the server / holds public key signed by a CA',1],['Links certificate to establishing an encrypted connection',1],['Identifies expiry means identity cannot be verified',1],['Relates risk to the customer&apos;s payment data in the scenario',1]] }
  });

  /* 7. Encryption */
  T1.push({
    id:'s2a-t1-7', title:'Encryption: algorithms, keys, plain and cipher text',
    syllabus:'Explain the processes for securing the web: encryption algorithms; encryption keys; plain text and cipher text.',
    intuition:'<p>Encryption scrambles <b>plain text</b> into unreadable <b>cipher text</b> using an <b>algorithm</b> (the method) and a <b>key</b> (the secret value). With <b>symmetric</b> encryption the same key locks and unlocks, so it must be shared secretly. With <b>asymmetric</b> encryption there is a public key to encrypt and a private key to decrypt, so the secret never has to be sent.</p>',
    visual:{ init:function(root,H){
      var s=H.svg(root,720,260), g=H.svgEl(s,'g'); var c=H.controls(root); var ro=H.readout(root); var mode='sym', word='HELLO', dk='right';
      var ek=H.slider(c,{label:'<span class="v1">Key</span> (shift)',min:1,max:25,step:1,value:3,onInput:draw});
      var dk2=H.slider(c,{label:'<span class="v3">Decrypt key</span> (shift)',min:1,max:25,step:1,value:3,onInput:draw});
      var tm=H.toggle(c,{label:'Algorithm',options:[{value:'sym',label:'Symmetric (Caesar)'},{value:'asym',label:'Asymmetric (toy RSA)'}],value:mode,onChange:function(v){mode=v;draw();}});
      H.toggle(c,{label:'Plain text',options:['HELLO','BANK','LOGIN'],value:word,onChange:function(v){word=v;draw();}});
      var tk=H.toggle(c,{label:'RSA decrypt with',options:[{value:'right',label:'Private key (d=27)'},{value:'wrong',label:'Public key (e=3)'}],value:dk,onChange:function(v){dk=v;draw();}});
      function row(y,label,arr,col){ T(g,12,y+24,label,C('fg2'),12,'start',600); arr.forEach(function(x,i){ R(g,140+i*68,y,60,36,'#1b2536',col,6); T(g,170+i*68,y+24,String(x),col,x.length>2?13:17,'middle',700); }); }
      function draw(){ H.clear(g); var p=word.split(''), cipher=[], dec=[];
        tk.wrap.style.display=mode==='asym'?'':'none'; ek.wrap.style.display=mode==='sym'?'':'none'; dk2.wrap.style.display=mode==='sym'?'':'none';
        if(mode==='sym'){ cipher=p.map(function(ch){ return String.fromCharCode((ch.charCodeAt(0)-65+ek.value)%26+65); }); dec=cipher.map(function(ch){ return String.fromCharCode(((ch.charCodeAt(0)-65-dk2.value)%26+26)%26+65); }); }
        else { var d=dk==='right'?27:3; cipher=p.map(function(ch){ return pm(ch.charCodeAt(0)-64,3,55); }); dec=cipher.map(function(n){ var m=pm(n,d,55); return (m>=1&&m<=26)?String.fromCharCode(64+m):'?'; }); }
        row(14,'PLAIN TEXT',p,C('c1')); row(88,'CIPHER TEXT',cipher,C('c2')); row(162,'DECRYPTED',dec,dec.join('')===word?C('good'):C('bad'));
        H.arrow(g,70,56,70,86,C('c1'),2); T(g,80,76,mode==='sym'?'encrypt: +key':'encrypt: m³ mod 55',C('c2'),11,'start'); H.arrow(g,70,130,70,160,C('c3'),2); T(g,80,150,mode==='sym'?'decrypt: −key':'decrypt: c^'+(dk==='right'?27:3)+' mod 55',C('c3'),11,'start');
        var ok=dec.join('')===word;
        ro.innerHTML = (mode==='sym' ? 'Algorithm: <b>Caesar shift</b>. <b class="v1">Key '+ek.value+'</b>, <b class="v3">decrypt key '+dk2.value+'</b>. '+(ok?'Same key on both ends &rarr; plain text recovered.':'<b>Different key</b> &rarr; gibberish; security depends entirely on the key.') : 'Algorithm: <b>toy RSA</b> (n = 5×11 = 55, public e = 3, private d = 27). '+(ok?'Only the private key reverses what the public key locked.':'The public key cannot undo its own encryption.'))
          + ' <span style="color:#8b97ab">(Real keys are 2048+ bits; these are teaching toys.)</span>';
      }
      draw();
    }},
    formula:'<div class="eq"><span class="e"><span class="v2">cipher</span> = E(<span class="v1">plain</span>, <span class="v4">key</span>) &nbsp;&nbsp; <span class="v1">plain</span> = D(<span class="v2">cipher</span>, <span class="v3">key</span>)</span></div><ul class="vars"><li><b class="v1">Plain text</b> readable data; <b class="v2">cipher text</b> scrambled data</li><li><b>Symmetric</b> (AES): <span class="v4">one shared key</span>; fast; key distribution problem</li><li><b>Asymmetric</b> (RSA): <span class="v4">public key</span> encrypts, <span class="v3">private key</span> decrypts; slower</li><li>Security rests on <b>key secrecy and length</b>, not on hiding the algorithm</li></ul>',
    trap:'<b>Trap:</b> do not say the &ldquo;algorithm is secret&rdquo;. The algorithm is public; only the key is secret. Also in asymmetric encryption the <i>public</i> key encrypts and the <i>private</i> key decrypts (reverse for signatures).',
    check:{ q:'<b>Distinguish</b> between symmetric and asymmetric encryption and explain why HTTPS uses both. (5 marks)', marks:5,
      steps:['Symmetric encryption uses the same key to encrypt and decrypt (e.g. AES); it is fast but the key must be shared securely.','Asymmetric encryption uses a key pair: the public key encrypts and only the matching private key decrypts (e.g. RSA); it avoids sharing a secret but is slower.','HTTPS uses asymmetric encryption during the TLS handshake to exchange/establish a session key safely over an insecure network.','It then switches to symmetric encryption with that session key for the bulk data because it is much faster.'],
      criteria:[['Defines symmetric (same key) with an example or property',1],['Defines asymmetric (public/private pair)',1],['States asymmetric is used to exchange/agree the key securely',1],['States symmetric is used for the data because it is faster',1],['Clear contrast linking the two within HTTPS',1]] }
  });

  /* 8. Hash and digital signatures */
  T1.push({
    id:'s2a-t1-8', title:'Hash values and digital signatures',
    syllabus:'Explain the processes for securing the web: hash values; digital signatures.',
    intuition:'<p>A <b>hash function</b> turns any data into a fixed-length fingerprint (hash value). It is one-way, and changing even one character gives a completely different hash, so hashes detect tampering and store passwords safely. A <b>digital signature</b> is a hash encrypted with the sender&apos;s <i>private</i> key: anyone can decrypt it with the public key and compare, proving who sent it and that it was not altered.</p>',
    visual:{ init:function(root,H){
      var s=H.svg(root,720,300), g=H.svgEl(s,'g'); var c=H.controls(root); var ro=H.readout(root); var msg='Pay Sam $100', alt='none';
      var N=253,E=3,D=147;
      H.toggle(c,{label:'Message signed by sender',options:['Pay Sam $100','Meet at 5pm','Order 12 books'],value:msg,onChange:function(v){msg=v;draw();}});
      H.toggle(c,{label:'In transit',options:[{value:'none',label:'Untouched'},{value:'alter',label:'Attacker alters 1 character'}],value:alt,onChange:function(v){alt=v;draw();}});
      function tamper(m){ var a=m.split(''); var i=a.length-1; a[i]=String.fromCharCode(a[i].charCodeAt(0)===57?56:a[i].charCodeAt(0)+1); if(a[i]===m[i]) a[i]='X'; return a.join(''); }
      function draw(){ H.clear(g);
        var h=fnv(msg), hs=h%N, sig=pm(hs,D,N); var recv=alt==='alter'?tamper(msg):msg; var h2=fnv(recv), hs2=h2%N, chk=pm(sig,E,N); var ok=(chk===hs2);
        R(g,10,10,330,130,'#141b27',C('c1'),10); T(g,175,32,'SENDER',C('c1'),13,'middle',700);
        T(g,24,58,'Message: '+msg,C('fg'),13,'start'); var t1=T(g,24,82,'Hash: '+hex8(h),C('c3'),13,'start'); T(g,24,106,'Toy hash mod 253 = '+hs,C('c3'),12,'start'); T(g,24,128,'Signature = hash^d mod 253 = '+sig,C('c4'),12,'start',700);
        R(g,380,10,330,130,'#141b27',C('c2'),10); T(g,545,32,'RECEIVER',C('c2'),13,'middle',700);
        T(g,394,58,'Received: '+recv,alt==='alter'?C('bad'):C('fg'),13,'start'); T(g,394,82,'New hash: '+hex8(h2),C('c3'),13,'start'); T(g,394,106,'Mod 253 = '+hs2,C('c3'),12,'start'); T(g,394,128,'Sig^e mod 253 (public key) = '+chk,C('c4'),12,'start',700);
        H.arrow(g,342,95,378,95,C('c4'),2.4); T(g,360,86,'msg + sig',C('muted'),10);
        R(g,10,160,700,80,ok?'#16301f':'#3a1c24',ok?C('good'):C('bad'),10);
        T(g,360,192,hs2+' '+(ok?'=':'≠')+' '+chk+'  →  '+(ok?'SIGNATURE VALID':'SIGNATURE INVALID'),ok?C('good'):C('bad'),20,'middle',800);
        T(g,360,220,ok?'Message is unchanged (integrity) and was signed by the private-key holder (authenticity).':'The hashes differ, so the message was altered or not signed by the claimed sender.',C('fg2'),13);
        T(g,360,270,'Same input always gives the same hash; a tiny change gives a very different hash; you cannot reverse a hash.',C('muted'),12);
        ro.innerHTML='Hash(<b>'+esc(msg)+'</b>) = <b class="v3">'+hex8(h)+'</b> &nbsp;|&nbsp; '+(alt==='alter'?'altered copy hashes to <b class="v3">'+hex8(h2)+'</b>':'received copy hashes to the same value');
      }
      draw();
    }},
    formula:'<div class="eq"><span class="e"><span class="v4">signature</span> = encrypt<sub>private</sub>( <span class="v3">hash</span>(<span class="v1">message</span>) )</span></div><ul class="vars"><li><b class="v3">Hash</b>: fixed-length, one-way, tiny change &rarr; very different output (e.g. SHA-256)</li><li><b class="v4">Verify</b>: decrypt signature with the sender&apos;s <i>public</i> key and compare with a new hash of the received message</li><li>Match &rArr; <b>integrity</b> + <b>authenticity</b> + non-repudiation; passwords are stored as <b class="v3">salted hashes</b></li></ul>',
    trap:'<b>Trap:</b> hashing is not encryption: it cannot be reversed and there is no key to decrypt. A signature gives integrity and authenticity, but does not hide the message (confidentiality).',
    check:{ q:'A website stores user passwords as hash values rather than as plain text. <b>Explain</b> why, and describe how a digital signature differs from a hash. (5 marks)', marks:5,
      steps:['A hash is a one-way function: the original password cannot be calculated back from the hash value.','If the database is stolen the attacker obtains hashes, not usable passwords. At login the site hashes the entered password and compares the hash values.','A hash alone only produces a fingerprint of the data; anyone can create it, so it shows integrity only if the hash is trusted.','A digital signature is a hash encrypted with the sender&apos;s private key; the receiver decrypts it with the public key and compares it with their own hash.','This proves the data is unaltered (integrity) and who signed it (authenticity).'],
      criteria:[['States hashes are one-way / not reversible',1],['Explains the benefit for stolen databases and login comparison',1],['Describes a signature as a hash encrypted with the private key',1],['Describes verification using the public key and comparing hashes',1],['Identifies integrity AND authenticity provided by the signature',1]] }
  });

  /* 9. Authentication vs authorisation */
  T1.push({
    id:'s2a-t1-9', title:'Authentication and authorisation',
    syllabus:'Explain the processes for securing the web: authentication and authorisation.',
    intuition:'<p><b>Authentication</b> asks &ldquo;<i>who are you?</i>&rdquo; (password, biometrics, one-time code, multi-factor). <b>Authorisation</b> asks &ldquo;<i>what are you allowed to do?</i>&rdquo; once you are known (roles and permissions). Authentication always comes first; a failure gives <b>401</b>, whereas a known user without permission gets <b>403</b>.</p>',
    visual:{ init:function(root,H){
      var s=H.svg(root,720,260), g=H.svgEl(s,'g'); var c=H.controls(root); var ro=H.readout(root); var user='none', pw='ok', res='marks';
      var roles={none:0,student:1,teacher:2,admin:3};
      var R_={home:{n:'/home',need:0},marks:{n:'/my-marks',need:1},all:{n:'/all-marks',need:2},settings:{n:'/settings',need:3}};
      H.toggle(c,{label:'Who is logging in',options:[{value:'none',label:'Anonymous'},{value:'student',label:'Sam (student)'},{value:'teacher',label:'Ms Lee (teacher)'},{value:'admin',label:'Admin'}],value:user,onChange:function(v){user=v;draw();}});
      var pt=H.toggle(c,{label:'Password',options:[{value:'ok',label:'Correct'},{value:'bad',label:'Wrong'}],value:pw,onChange:function(v){pw=v;draw();}});
      H.toggle(c,{label:'Requests page',options:[{value:'home',label:'/home'},{value:'marks',label:'/my-marks'},{value:'all',label:'/all-marks'},{value:'settings',label:'/settings'}],value:res,onChange:function(v){res=v;draw();}});
      function draw(){ H.clear(g); var rs=R_[res]; var authed=(user!=='none'&&pw==='ok'); var need=rs.need; var allowed=authed&&roles[user]>=need; var pub=(need===0);
        var code, msg; if(pub){ code=200; msg='Public page: no login required.'; } else if(!authed){ code=401; msg='401 Unauthorized: identity not proven (authentication failed).'; } else if(!allowed){ code=403; msg='403 Forbidden: identity proven, but role lacks permission (authorisation failed).'; } else { code=200; msg='200 OK: authenticated AND authorised.'; }
        var a=(pub?'skip':(authed?'pass':'fail')), z=(pub?'pass':(!authed?'skip':(allowed?'pass':'fail')));
        function col(x){ return x==='pass'?C('good'):(x==='fail'?C('bad'):C('muted')); }
        R(g,20,50,170,100,'#141b27',C('c1'),10); T(g,105,76,'1. AUTHENTICATION',C('c1'),12,'middle',700); T(g,105,100,'Who are you?',C('fg2'),12); T(g,105,126,a==='pass'?'identity verified':(a==='fail'?'FAILED':'not needed'),col(a),14,'middle',700);
        R(g,275,50,170,100,'#141b27',C('c3'),10); T(g,360,76,'2. AUTHORISATION',C('c3'),12,'middle',700); T(g,360,100,'Allowed to do this?',C('fg2'),12); T(g,360,126,z==='pass'?(pub?'public':'role permits'):(z==='fail'?'DENIED':'not reached'),col(z),14,'middle',700);
        R(g,530,50,170,100,code===200?'#16301f':'#3a1c24',code===200?C('good'):C('bad'),10); T(g,615,76,'3. RESOURCE',C('c2'),12,'middle',700); T(g,615,108,String(code),code===200?C('good'):C('bad'),30,'middle',800); T(g,615,134,rs.n,C('fg2'),12);
        H.arrow(g,192,100,273,100,col(a),2.6); H.arrow(g,447,100,528,100,col(z),2.6);
        T(g,360,190,msg,C('fg'),14,'middle',600);
        T(g,360,222,'Role needed for '+rs.n+': '+['anyone','student or above','teacher or above','admin only'][need],C('muted'),12);
        ro.innerHTML='User: <b class="v1">'+(user==='none'?'anonymous':user)+'</b> &nbsp;|&nbsp; Authenticated: <b>'+(authed?'yes':'no')+'</b> &nbsp;|&nbsp; Role level: <b class="v3">'+(authed?roles[user]:'&ndash;')+'</b> vs needed <b class="v3">'+need+'</b>';
      }
      draw();
    }},
    formula:'<div class="eq"><span class="e"><span class="v1">authenticated</span> = identity proven &nbsp;&rarr;&nbsp; <span class="v3">authorised</span> = role &ge; permission needed</span></div><ul class="vars"><li><b class="v1">Authentication</b>: password, biometric, token/OTP, multi-factor (something you know / have / are)</li><li><b class="v3">Authorisation</b>: role-based access control (student, teacher, admin)</li><li>HTTP: <b>401</b> = not authenticated; <b>403</b> = authenticated but not allowed</li></ul>',
    trap:'<b>Trap:</b> these are not synonyms. Logging in (authentication) does not mean you may access everything; permissions (authorisation) are checked afterwards. Always state which one fails in the scenario.',
    check:{ q:'At a school portal, a student logs in successfully but receives a &ldquo;403 Forbidden&rdquo; message when trying to open the teacher marking page. <b>Distinguish</b> between authentication and authorisation, using this scenario. (4 marks)', marks:4,
      steps:['Authentication verifies who the user is, e.g. the student&apos;s username and password (or MFA) were accepted.','Authorisation determines what an authenticated user may access, usually via roles/permissions.','In this scenario authentication succeeded (the student is logged in) but authorisation failed because the student role has no permission for the teacher marking page, hence 403 Forbidden.'],
      criteria:[['Defines authentication (verifying identity)',1],['Defines authorisation (permissions/roles)',1],['Identifies authentication succeeded in the scenario',1],['Identifies authorisation failed because of the student role (403)',1]] }
  });

  /* 10. Data mining */
  T1.push({
    id:'s2a-t1-10', title:'Big data: data mining',
    syllabus:'Investigate the effect of big data on web architecture: data mining.',
    intuition:'<p>Websites collect huge volumes of data (clicks, searches, purchases). <b>Data mining</b> is the automated search for patterns in that data, such as grouping customers with similar behaviour (<b>clustering</b>) or finding items often bought together. Big data pushes web architecture towards distributed storage, scalable databases and parallel processing.</p>',
    visual:{ init:function(root,H){
      var s=H.svg(root,720,300), g=H.svgEl(s,'g'); var c=H.controls(root); var ro=H.readout(root); var pts=[]; var r=rng(42);
      [[150,90,18],[330,200,22],[190,220,16],[520,110,20]].forEach(function(cc,ci){ for(var i=0;i<14;i++){ pts.push([cc[0]+(r()-0.5)*cc[2]*3.4+ (r()-0.5)*20, cc[1]+(r()-0.5)*cc[2]*3.4+(r()-0.5)*20]); } });
      var cols=[H.colors.c1,H.colors.c2,H.colors.c3,H.colors.c4,H.colors.c5];
      var ks=H.slider(c,{label:'<span class="v1">k</span> (clusters to find)',min:1,max:5,step:1,value:3,onInput:draw});
      function kmeans(k){ var cen=[]; for(var i=0;i<k;i++) cen.push(pts[Math.floor(i*pts.length/k)+3].slice()); var asg=[];
        for(var it=0;it<15;it++){ asg=pts.map(function(p){ var b=0,bd=1e9; cen.forEach(function(q,j){ var d=Math.hypot(p[0]-q[0],p[1]-q[1]); if(d<bd){bd=d;b=j;} }); return b; });
          cen=cen.map(function(q,j){ var sx=0,sy=0,n=0; pts.forEach(function(p,i){ if(asg[i]===j){sx+=p[0];sy+=p[1];n++;} }); return n?[sx/n,sy/n]:q; }); }
        var sse=0; pts.forEach(function(p,i){ var q=cen[asg[i]]; sse+=Math.pow(p[0]-q[0],2)+Math.pow(p[1]-q[1],2); }); return {cen:cen,asg:asg,sse:sse}; }
      function draw(){ H.clear(g); var k=ks.value, res=kmeans(k);
        R(g,10,10,700,280,'#0f141d',C('line'),8); T(g,20,30,'Customers: x = visits per month, y = average spend',C('muted'),11,'start');
        pts.forEach(function(p,i){ H.svgEl(g,'circle',{cx:p[0]+20,cy:p[1]+20,r:5,fill:cols[res.asg[i]],opacity:0.85}); });
        res.cen.forEach(function(q,j){ H.svgEl(g,'path',{d:'M'+(q[0]+20-8)+','+(q[1]+20)+' h16 M'+(q[0]+20)+','+(q[1]+12)+' v16',stroke:'#fff','stroke-width':3}); H.svgEl(g,'path',{d:'M'+(q[0]+20-8)+','+(q[1]+20)+' h16 M'+(q[0]+20)+','+(q[1]+12)+' v16',stroke:cols[j],'stroke-width':1.5}); });
        var seg=['Bargain hunters','Loyal big spenders','Occasional browsers','Weekend shoppers','Premium buyers'];
        var lx=560; for(var j=0;j<k;j++){ var n=res.asg.filter(function(a){return a===j;}).length; R(g,lx,50+j*24,12,12,cols[j],'none',3); T(g,lx+18,61+j*24,'Segment '+(j+1)+' ('+n+')',C('fg2'),11,'start'); }
        ro.innerHTML='<b class="v1">k = '+k+'</b> clusters &rarr; total squared error (SSE) = <b class="v2">'+Math.round(res.sse/100)+'</b> (units&times;100). Error drops sharply until k&asymp;4 then flattens: the &ldquo;elbow&rdquo; suggests 4 real customer groups &mdash; a pattern the business can target with offers.';
      }
      draw();
    }},
    formula:'<div class="eq"><span class="e">big data = <span class="v1">volume</span> + <span class="v2">velocity</span> + <span class="v3">variety</span></span></div><ul class="vars"><li><b class="v1">Volume</b> huge datasets &rarr; distributed storage, scalable cloud/NoSQL databases</li><li><b class="v2">Velocity</b> fast streams &rarr; real-time processing, caching, load balancing</li><li><b class="v3">Variety</b> text, images, logs &rarr; flexible schemas</li><li><b>Data mining</b>: clustering, association (&ldquo;bought together&rdquo;), classification, anomaly detection</li></ul>',
    trap:'<b>Trap:</b> data mining is not just collecting or storing data; it is analysing it to discover patterns. Link the benefit (targeted recommendations) to a cost (privacy, need for scalable architecture).',
    check:{ q:'An online retailer records every click and purchase from millions of users. <b>Explain</b> how data mining can benefit the retailer and how this volume of data affects its web architecture. (5 marks)', marks:5,
      steps:['Data mining analyses the stored click and purchase data to find patterns, e.g. clustering customers into segments or finding products often bought together.','The retailer uses these patterns for personalised recommendations and targeted promotions, increasing sales.','The data volume is too large for a single server, so the architecture needs distributed/scalable storage (e.g. cloud or NoSQL databases).','Processing the data (and serving users) needs load balancing, parallel processing and caching so the site stays responsive.','Privacy and security of the stored personal data must also be managed.'],
      criteria:[['Describes data mining as discovering patterns in the data',1],['Gives a relevant retailer benefit (recommendations/targeting)',1],['Identifies scalable/distributed storage need',1],['Identifies processing / performance architecture (load balancing, caching)',1],['Considers privacy or security of the data',1]] }
  });

  /* 11. Metadata */
  T1.push({
    id:'s2a-t1-11', title:'Big data: metadata',
    syllabus:'Investigate the effect of big data on web architecture: metadata.',
    intuition:'<p>Metadata is <b>data about data</b>: who made a file, when, where, how big, what format. Web systems use it to index, search, sort, cache and route huge volumes of content without opening every file. It is also revealing: metadata alone (location, time, contacts) can identify people, so it raises privacy questions.</p>',
    visual:{ init:function(root,H){
      var c=H.controls(root); var box=H.el('div',null,root); var mode='photo', show=true;
      var D={
        photo:{content:'<div style="height:90px;border-radius:8px;background:linear-gradient(135deg,#3b82f6,#10b981 55%,#f59e0b);display:flex;align-items:flex-end;padding:8px;font-weight:700;color:#0f141d">Beach sunset (the image pixels)</div>',meta:[['File name','IMG_2041.jpg'],['Size','3.2 MB'],['Taken','2026-01-14 18:42'],['Camera','Phone model X'],['GPS','-33.87, 151.21'],['Format','JPEG, 4032x3024']],use:'Photo libraries sort by date/location without opening each image.'},
        email:{content:'<div style="line-height:1.5">Hi Sam, the project files are attached. Let&apos;s meet to finalise the plan.</div>',meta:[['From','lee@school.edu.au'],['To','sam@example.com'],['Sent','2026-03-02 09:15'],['Subject','Project plan'],['Size','48 KB'],['Server route','mail1 &rarr; mail7']],use:'Spam filters and search use headers and size, not the message body.'},
        http:{content:'<div style="line-height:1.5">{ &quot;items&quot;: [ 12, 18, 25 ] } &nbsp;(the JSON body)</div>',meta:[['Status','200 OK'],['Content-Type','application/json'],['Content-Length','31 bytes'],['Cache-Control','max-age=3600'],['Last-Modified','2026-03-01'],['Server','nginx']],use:'Browsers and CDNs read headers to decide whether to cache or re-fetch.'}
      };
      H.toggle(c,{label:'Item',options:[{value:'photo',label:'Photo'},{value:'email',label:'Email'},{value:'http',label:'HTTP response'}],value:mode,onChange:function(v){mode=v;draw();}});
      H.toggle(c,{label:'Show',options:[{value:true,label:'Content + metadata'},{value:false,label:'Content only'}],value:true,onChange:function(v){show=v;draw();}});
      var ro=H.readout(root);
      var sv=H.svg(root,720,70), sg=H.svgEl(sv,'g');
      function draw(){ var d=D[mode]; H.clear(sg); R(sg,200,12,120,46,'#1b2536',C('c1'),8); T(sg,260,40,'DATA',C('c1'),14,'middle',700); R(sg,400,12,140,46,show?'#2a2a14':'none',show?C('c5'):C('line2'),8,show?null:'4 3'); T(sg,470,40,'METADATA',show?C('c5'):C('muted'),14,'middle',700); H.arrow(sg,396,35,324,35,show?C('c5'):C('line2'),2.2); T(sg,360,26,'describes',C('muted'),10); var rows=d.meta.map(function(m,i){ var cc=['v1','v2','v3','v4','v5','v6'][i]; return '<tr><td style="padding:3px 10px 3px 0;color:#8b97ab">'+m[0]+'</td><td><b class="'+cc+'">'+m[1]+'</b></td></tr>'; }).join('');
        box.innerHTML='<div style="display:grid;grid-template-columns:1fr 1fr;gap:12px"><div style="background:#141b27;border:1px solid #2b3a52;border-radius:10px;padding:12px"><div style="font-size:12px;font-weight:700;color:#8b97ab;margin-bottom:8px">CONTENT (the data)</div>'+d.content+'</div><div style="background:#141b27;border:1px solid '+(show?'#f59e0b':'#2b3a52')+';border-radius:10px;padding:12px;opacity:'+(show?1:0.15)+'"><div style="font-size:12px;font-weight:700;color:#f59e0b;margin-bottom:8px">METADATA (data about the data)</div><table style="border-collapse:collapse;font-size:13px">'+rows+'</table></div></div>';
        ro.innerHTML='<b>Use in web architecture:</b> '+d.use+' &nbsp;<b>Risk:</b> '+(mode==='photo'?'GPS tag reveals where you live.':(mode==='email'?'shows who contacts whom, and when.':'headers can reveal server software.'));
      }
      draw();
    }},
    formula:'<div class="eq"><span class="e"><span class="v1">data</span> + <span class="v2">metadata</span> = findable, sortable, cacheable data</span></div><ul class="vars"><li><b class="v1">Data</b>: the content itself (image pixels, message body)</li><li><b class="v2">Metadata</b>: author, date, size, type, location, tags, HTTP headers</li><li>Used for <b>indexing</b>, <b>search</b>, <b>caching</b> (Cache-Control), routing, and analytics at big-data scale</li></ul>',
    trap:'<b>Trap:</b> metadata is not &ldquo;less important&rdquo; data. It is data <i>about</i> the content and can identify a user without the content; give a specific example (e.g. GPS tag, timestamps, headers).',
    check:{ q:'<b>Define</b> metadata and explain why a large video-sharing website stores metadata separately from the video files. (4 marks)', marks:4,
      steps:['Metadata is data about data, e.g. title, uploader, date, duration, format, tags and file size of each video.','Storing metadata separately in a database lets the site search, sort and filter millions of videos quickly without reading the large video files.','It also supports recommendations, caching/routing decisions and analytics at scale.'],
      criteria:[['Defines metadata as data about data',1],['Gives a relevant example of video metadata',1],['Explains faster searching/indexing without opening large files',1],['Links to a further use (recommendation, caching or analytics)',1]] }
  });

  /* 12. Streaming service management */
  T1.push({
    id:'s2a-t1-12', title:'Big data: streaming service management',
    syllabus:'Investigate the effect of big data on web architecture: streaming service management.',
    intuition:'<p>Streaming services send video as a continuous series of small chunks that the player stores in a <b>buffer</b>. If the network is slower than the video bitrate, the buffer drains and playback <b>stalls</b>. Services manage this with <b>adaptive bitrate</b> (switch quality to match bandwidth), <b>CDNs</b> (copies of content close to users) and load balancing, using analytics from millions of viewers.</p>',
    visual:{ init:function(root,H){
      var cv=H.canvas(root,720,300); var c=H.controls(root); var ro=H.readout(root); var mode='adaptive';
      var bw=H.slider(c,{label:'<span class="v1">Average bandwidth</span>',min:2,max:14,step:0.5,value:6,unit:'Mbps',onInput:draw});
      var dip=H.slider(c,{label:'<span class="v2">Congestion dips</span>',min:0,max:4,step:0.5,value:2,unit:'Mbps',onInput:draw});
      H.toggle(c,{label:'Quality',options:[{value:'adaptive',label:'Adaptive'},{value:'fixed',label:'Fixed 8 Mbps (1080p)'}],value:mode,onChange:function(v){mode=v;draw();}});
      var ladder=[1,3,5,8];
      function draw(){ var ctx=cv.ctx; cv.clear(); var ax=H.axes(cv,{x0:0,x1:60,y0:0,y1:30,xlabel:'time (s)',ylabel:'buffer (s)',yticks:6,xticks:6});
        var buf=5,stall=0,stalled=false,tot=0,n=0; var bs=[],bws=[],brs=[],stalls=[]; var dt=0.5; var br=3;
        for(var t=0;t<=60;t+=dt){ var b=bw.value+dip.value*Math.sin(t/6.5)*Math.sin(t/2.3+1)*1.0 - (t>25&&t<35?dip.value*0.6:0); b=Math.max(0.3,b); bws.push(b);
          br = mode==='fixed'?8:(function(){ var best=1; ladder.forEach(function(l){ if(l<=0.8*b) best=l; }); return best; })();
          if(mode==='adaptive' && buf<8) br=Math.min(br,1); // protect buffer
          var inflow=b/br; if(stalled){ buf+=inflow*dt; if(buf>=4){stalled=false;} else stall+=dt; } else { buf+=(inflow-1)*dt; if(buf<=0){buf=0;stalled=true;} }
          buf=Math.min(30,buf); bs.push(buf); brs.push(br); stalls.push(stalled); tot+=br; n++; }
        // stall shading
        bs.forEach(function(v,i){ if(stalls[i]){ ctx.fillStyle='rgba(239,68,68,0.25)'; var x0=ax.X(i*dt), x1=ax.X(i*dt+dt); ctx.fillRect(x0,ax.pad.t,x1-x0,cv.h-ax.pad.b-ax.pad.t); } });
        ctx.beginPath(); ctx.strokeStyle=H.colors.c1; ctx.lineWidth=2.4; bs.forEach(function(v,i){ var x=ax.X(i*dt),y=ax.Y(v); if(i===0) ctx.moveTo(x,y); else ctx.lineTo(x,y); }); ctx.stroke();
        ctx.beginPath(); ctx.strokeStyle=H.colors.c2; ctx.lineWidth=1.8; ctx.setLineDash([5,4]); brs.forEach(function(v,i){ var x=ax.X(i*dt),y=ax.Y(v*3); if(i===0) ctx.moveTo(x,y); else ctx.lineTo(x,y); }); ctx.stroke(); ctx.setLineDash([]);
        ctx.beginPath(); ctx.strokeStyle=H.colors.c3; ctx.lineWidth=1.4; bws.forEach(function(v,i){ var x=ax.X(i*dt),y=ax.Y(v*3); if(i===0) ctx.moveTo(x,y); else ctx.lineTo(x,y); }); ctx.stroke();
        ctx.font='11px system-ui'; ctx.fillStyle=H.colors.c1; ctx.textAlign='left'; ctx.fillText('buffer level (s)',ax.X(1),ax.Y(29)); ctx.fillStyle=H.colors.c3; ctx.fillText('bandwidth (&times;3 scale)'.replace('&times;','×'),ax.X(14),ax.Y(29)); ctx.fillStyle=H.colors.c2; ctx.fillText('video bitrate (×3 scale)',ax.X(36),ax.Y(29));
        ro.innerHTML='Mode: <b>'+(mode==='adaptive'?'adaptive bitrate':'fixed 8 Mbps')+'</b> &nbsp;|&nbsp; Average bitrate <b class="v2">'+H.fmt(tot/n,2)+' Mbps</b> &nbsp;|&nbsp; Stalled for <b style="color:'+(stall>0?'#ff7a8a':'#34d399')+'">'+H.fmt(stall,2)+' s</b> (red bands). '+(stall>0?'Bitrate exceeded bandwidth long enough to drain the buffer.':'Buffer absorbed the dips: smooth playback.');
      }
      draw();
    }},
    formula:'<div class="eq"><span class="e"><span class="v3">buffer</span> change per second = <span class="frac"><span><span class="v1">bandwidth</span></span><span><span class="v2">bitrate</span></span></span> &minus; 1</span></div><ul class="vars"><li><b class="v1">Bandwidth</b> &lt; <b class="v2">bitrate</b> &rArr; <b class="v3">buffer</b> drains &rArr; stall / rebuffering</li><li><b>Adaptive bitrate</b>: choose quality &le; ~80% of measured bandwidth</li><li><b>CDN</b> edge servers cache popular titles near users; <b>load balancers</b> spread requests; analytics of big data predicts demand</li></ul>',
    trap:'<b>Trap:</b> buffering is not caused only by a &ldquo;slow server&rdquo;. It happens when the received data rate falls below the playback bitrate; name the management techniques (adaptive bitrate, CDN, load balancing) and link each to its effect.',
    check:{ q:'A streaming service has thousands of viewers watching a new release at the same time. <b>Explain</b> two ways the service can manage its architecture to keep playback smooth. (4 marks)', marks:4,
      steps:['Content delivery network (CDN): copies of the video are cached on edge servers close to viewers, reducing distance/latency and the load on the origin server.','Adaptive bitrate streaming: the player measures bandwidth and switches to a lower-quality video chunk when the connection slows, so the buffer does not empty and the video does not stall.','(Alternative accepted: load balancers spreading viewers across servers, or auto-scaling cloud servers for demand spikes.)'],
      criteria:[['Identifies a valid technique (e.g. CDN)',1],['Explains how it supports many simultaneous viewers',1],['Identifies a second valid technique (e.g. adaptive bitrate / load balancing)',1],['Explains how it prevents buffering/stalls',1]] }
  });

  HSC.registerModule({
    subject:'software', id:'s2', title:'Programming for the web', order:2, part:1,
    topics:[{ id:'s2a-t1', title:'Data transmission using the web',
      iq:'How is data transmitted, secured and managed on the web, and how do big data demands shape web architecture?',
      points:T1 }]
  });
})();
;
(function(){
  var FONT = 'ui-monospace,Menlo,Consolas,monospace';
  function T(H,g,x,y,s,fill,size,anchor,weight,mono){
    var e = H.svgEl(g,'text',{x:x,y:y,fill:fill||H.colors.fg,'font-size':size||13,'text-anchor':anchor||'start','font-weight':weight||400},s);
    if (mono) e.setAttribute('font-family',FONT);
    return e;
  }
  function R(H,g,x,y,w,h,stroke,fill,r,sw){
    return H.svgEl(g,'rect',{x:x,y:y,width:w,height:h,rx:r==null?8:r,fill:fill||'none',stroke:stroke||H.colors.line2,'stroke-width':sw||1.6});
  }
  function BX(H,g,x,y,w,h,label,color,sub,on){
    R(H,g,x,y,w,h,color,on===false?'#0f141d':color+'22',8,on?3:1.6);
    if (on===false) g.lastChild.setAttribute('opacity',0.45);
    T(H,g,x+w/2,y+(sub?h/2-2:h/2+5),label,H.colors.fg,13,'middle',600);
    if (sub) T(H,g,x+w/2,y+h/2+14,sub,H.colors.muted,11,'middle');
  }
  function L(H,g,x1,y1,x2,y2,col,w,dash){
    return H.svgEl(g,'line',{x1:x1,y1:y1,x2:x2,y2:y2,stroke:col||H.colors.line2,'stroke-width':w||1.4,'stroke-dasharray':dash||null});
  }
  function tbl(headers, rows, hl){
    var h = '<table style="border-collapse:collapse;font-size:12.5px;margin:4px 8px 4px 0;display:inline-table;vertical-align:top"><tr>';
    headers.forEach(function(x){ h += '<th style="border:1px solid #2a3850;padding:3px 8px;text-align:left;color:#9fb0c8">'+x+'</th>'; });
    h += '</tr>';
    rows.forEach(function(r){ h += '<tr>'; r.forEach(function(c){ h += '<td style="border:1px solid #2a3850;padding:3px 8px">'+c+'</td>'; }); h += '</tr>'; });
    return h + '</table>';
  }
  var pts = [];
  function P(id,title,syllabus,intuition,visual,formula,trap,check){ pts.push({id:'s2b-'+id,title:title,syllabus:syllabus,intuition:intuition,visual:{init:visual},formula:formula,trap:trap,check:check}); }

  /* ---------- 1. W3C ---------- */
  P('1-1','The role of the W3C','Investigate and explain the role of the World Wide Web Consortium (W3C): Web Accessibility Initiative (WAI), internationalisation, web security, privacy, machine-readable data',
    '<p>The web only works because every browser and server agrees on the same rules. The W3C is the international community that writes those open standards (HTML, CSS, WCAG, JSON-LD) so a page built once works on any device, for any user, in any language.</p>',
    function(root,H){
      var areas = [
        ['WAI','Web Accessibility Initiative','c1','WCAG, ARIA, ATAG','Alt text, keyboard focus, captions, 4.5:1 contrast so people with disability can use the web.'],
        ['i18n','Internationalisation','c2','Unicode, lang, dir, ruby','lang="ar" dir="rtl" lets one page serve Arabic, Japanese or English readers correctly.'],
        ['Security','Web security','c3','CSP, Web Crypto, SRI','Content-Security-Policy and Subresource Integrity limit XSS and tampered scripts.'],
        ['Privacy','Privacy','c4','Permissions Policy, Tracking guidance','Standards give users control over location, camera and cross-site tracking.'],
        ['Data','Machine-readable data','c5','RDF, JSON-LD, schema markup','Structured data lets search engines and apps understand prices, events and people.']
      ];
      var s = H.svg(root,720,300); var g = H.svgEl(s,'g'); var cur = 0;
      var c = H.controls(root);
      H.toggle(c,{label:'W3C focus area',value:0,options:areas.map(function(a,i){return {value:i,label:a[0]};}),onChange:function(v){cur=v;draw();}});
      function draw(){
        H.clear(g);
        BX(H,g,270,18,180,44,'W3C','#7aa2ff','open web standards',true);
        areas.forEach(function(a,i){
          var x = 20+i*138, col = H.colors[a[2]];
          L(H,g,360,62,x+60,110,i===cur?col:H.colors.line2,i===cur?3:1.2);
          BX(H,g,x,110,120,50,a[0],col,null,i===cur);
        });
        var a = areas[cur], col = H.colors[a[2]];
        R(H,g,20,185,680,95,col,col+'14',10);
        T(H,g,36,210,a[1],col,16,'start',700);
        T(H,g,36,234,'Standards: '+a[3],H.colors.fg2,13);
        T(H,g,36,258,a[4].length>96?a[4].slice(0,a[4].lastIndexOf(' ',96)):a[4],H.colors.fg,13);
        if (a[4].length>96) T(H,g,36,274,a[4].slice(a[4].lastIndexOf(' ',96)+1),H.colors.fg,13);
      }
      draw();
    },
    '<div class="eq"><span class="e"><span class="v1">Open standard</span> + <span class="v2">many implementers</span> = <span class="v3">interoperable web</span></span></div><ul class="vars"><li><b class="v1">Open standard</b> W3C Recommendation (e.g. HTML, CSS, WCAG)</li><li><b class="v2">Implementers</b> browser vendors, developers, assistive technology</li><li><b class="v3">Result</b> same page works on any compliant device</li></ul>',
    '<b>Trap:</b> the W3C sets <i>standards</i> (recommendations); it does not own the web, run the servers, or assign domain names (that is ICANN). Name the specific group (e.g. WAI → WCAG) and link it to a user benefit.',
    {q:'Outline <b>two</b> ways the W3C supports developers building a web application for a national government service used by people with a range of abilities and languages.',marks:4,
     steps:['The Web Accessibility Initiative publishes WCAG, so the developer can test the service against measurable criteria (e.g. 4.5:1 contrast, text alternatives), making it usable by people with vision or motor impairments.','W3C internationalisation standards (Unicode, the <code>lang</code> and <code>dir</code> attributes) let the same page display correctly in multiple languages and right-to-left scripts, so the service reaches non-English speakers.'],
     criteria:[['Identifies a relevant W3C area/standard (WAI/WCAG)',1],['Links it to a specific accessibility outcome for this service',1],['Identifies a second area (e.g. internationalisation)',1],['Links it to a specific outcome for language diversity',1]]});

  /* ---------- 2. Web dev system ---------- */
  P('2-1','Elements of a web development system','Model elements that form a web development system: client-side (front-end), server-side (back-end), interfacing with SQL or non-SQL databases',
    '<p>A web app is three cooperating parts. The browser (client) shows the interface and runs JavaScript; the server runs your back-end code and applies the rules; the database remembers data between requests.</p>',
    function(root,H){
      var s = H.svg(root,720,310); var g = H.svgEl(s,'g'); var db='sql', layer='all';
      var c = H.controls(root);
      H.toggle(c,{label:'Database type',value:'sql',options:[{value:'sql',label:'SQL (tables)'},{value:'nosql',label:'NoSQL (documents)'}],onChange:function(v){db=v;draw();}});
      H.toggle(c,{label:'Highlight',value:'all',options:[{value:'all',label:'All'},{value:'front',label:'Front-end'},{value:'back',label:'Back-end'}],onChange:function(v){layer=v;draw();}});
      function draw(){
        H.clear(g);
        var on1 = layer==='all'||layer==='front', on2 = layer==='all'||layer==='back';
        BX(H,g,15,30,200,130,'',H.colors.c1,null,on1); T(H,g,115,52,'Client (browser)',H.colors.c1,14,'middle',700);
        ['HTML structure','CSS presentation','JavaScript behaviour','fetch() requests'].forEach(function(t,i){ T(H,g,115,80+i*21,t,H.colors.fg2,12.5,'middle'); });
        BX(H,g,260,30,200,130,'',H.colors.c2,null,on2); T(H,g,360,52,'Server (back-end)',H.colors.c2,14,'middle',700);
        ['Routes / controllers','Business logic','Authentication','Talks to database'].forEach(function(t,i){ T(H,g,360,80+i*21,t,H.colors.fg2,12.5,'middle'); });
        BX(H,g,505,30,200,130,'',H.colors.c3,null,on2); T(H,g,605,52,db==='sql'?'SQL database':'NoSQL database',H.colors.c3,14,'middle',700);
        ['Persistent storage',db==='sql'?'Tables, rows, keys':'Collections, documents','Query: '+(db==='sql'?'SELECT … JOIN':'find({ … })'),db==='sql'?'Fixed schema, ACID':'Flexible schema, scales out'].forEach(function(t,i){ T(H,g,605,80+i*21,t,H.colors.fg2,12.5,'middle'); });
        H.arrow(g,215,80,260,80,H.colors.fg2,2,{});
        H.arrow(g,260,115,215,115,H.colors.fg2,2,{});
        H.arrow(g,460,80,505,80,H.colors.fg2,2,{});
        H.arrow(g,505,115,460,115,H.colors.fg2,2,{});
        T(H,g,238,72,'HTTP',H.colors.muted,10.5,'middle'); T(H,g,483,72,'query',H.colors.muted,10.5,'middle');
        R(H,g,15,185,690,110,H.colors.line2,'#0f141d',8);
        T(H,g,28,207,'Same user record stored as:',H.colors.fg2,12.5);
        if (db==='sql'){
          T(H,g,28,232,'users(id, name, email)   →  (1, "Mia", "mia@x.com")',H.colors.c3,13,'start',400,true);
          T(H,g,28,256,'orders(id, user_id → users.id, total)  →  relationship via foreign key',H.colors.c3,13,'start',400,true);
        } else {
          T(H,g,28,232,'{ "_id": 1, "name": "Mia", "email": "mia@x.com",',H.colors.c3,13,'start',400,true);
          T(H,g,28,256,'  "orders": [ { "total": 40 }, { "total": 95 } ] }   // nested, no JOIN',H.colors.c3,13,'start',400,true);
        }
        T(H,g,28,282,db==='sql'?'Best for related, consistent data (banking, enrolment).':'Best for flexible or rapidly changing structures (feeds, catalogues).',H.colors.muted,12);
      }
      draw();
    },
    '<div class="eq"><span class="e"><span class="v1">Client</span> ⇄ <span class="v2">Server</span> ⇄ <span class="v3">Database</span></span></div><ul class="vars"><li><b class="v1">Client</b> HTML + CSS + JavaScript in the browser</li><li><b class="v2">Server</b> Python/Node/PHP code, routing and logic</li><li><b class="v3">Database</b> SQL (tables) or non-SQL (documents, key-value)</li></ul>',
    '<b>Trap:</b> client-side JavaScript is visible and editable by the user, so validation or secrets there cannot be trusted. Anything that must be enforced belongs on the server.',
    {q:'A school builds an online canteen ordering app. <b>Outline</b> the role of the front-end, the back-end and the database, and <b>justify</b> whether an SQL database is suitable.',marks:5,
     steps:['Front-end: the HTML/CSS/JavaScript in the student\'s browser that displays the menu and sends the order.','Back-end: server code that receives the request, checks the student is logged in, applies rules (e.g. cut-off time) and writes the order.','Database: stores students, menu items and orders permanently.','SQL is suitable because orders relate to students and menu items (foreign keys) and need consistent, accurate data (a payment must not be half recorded).','Relationships and consistency are the key reasons, not simply "SQL is popular".'],
     criteria:[['Describes front-end role in the canteen context',1],['Describes back-end role in the canteen context',1],['Describes database role',1],['Makes a judgement about SQL suitability',1],['Justifies using relationships/consistency of the scenario',1]]});

  /* ---------- 3. Browser & dev tools ---------- */
  P('3-1','Web browsers and developer tools','Explore and explain the influence of a web browser on web development, including the use of developer (dev) tools',
    '<p>The browser is the runtime for every front-end. It parses your HTML, applies CSS and runs JavaScript, and each browser engine can behave slightly differently. Dev tools let you inspect that live page, find errors and measure performance.</p>',
    function(root,H){
      var s = H.svg(root,720,310); var g = H.svgEl(s,'g'); var tab='el', bug=false;
      var c = H.controls(root);
      H.toggle(c,{label:'DevTools panel',value:'el',options:[{value:'el',label:'Elements'},{value:'co',label:'Console'},{value:'ne',label:'Network'},{value:'ap',label:'Application'}],onChange:function(v){tab=v;draw();}});
      H.toggle(c,{label:'Page state',value:'ok',options:[{value:'ok',label:'Working'},{value:'bug',label:'Bug present'}],onChange:function(v){bug=v==='bug';draw();}});
      function lines(x,y,arr,col){ arr.forEach(function(a,i){ T(H,g,x,y+i*22,a[0],a[1]||col||H.colors.fg,12.5,'start',400,true); }); }
      function draw(){
        H.clear(g);
        R(H,g,10,10,260,290,H.colors.line2,'#141b27',8);
        R(H,g,10,10,260,24,H.colors.line2,'#1b2434',8); T(H,g,24,27,'mysite.com',H.colors.muted,12);
        T(H,g,28,80,bug?'Shop':'Shop',H.colors.fg,22,'start',700);
        R(H,g,28,100,150,38,bug?H.colors.bad:H.colors.c1,bug?'none':H.colors.c1+'33',6);
        T(H,g,103,124,bug?'(button missing)':'Add to cart',H.colors.fg,13,'middle',600);
        T(H,g,28,170,'Price: $24.00',H.colors.fg2,13);
        R(H,g,280,10,430,290,H.colors.c1,'#101722',8,1.4);
        var tabs=[['el','Elements'],['co','Console'],['ne','Network'],['ap','Application']];
        tabs.forEach(function(t,i){ T(H,g,296+i*100,32,t[1],t[0]===tab?H.colors.c1:H.colors.muted,13,'start',t[0]===tab?700:400); });
        L(H,g,280,42,710,42,H.colors.line2);
        if (tab==='el') lines(296,66,[['<body>'],['  <h1>Shop</h1>'],bug?['  <!'+'-- <button id="add">  deleted by mistake --'+'>',H.colors.bad]:['  <button id="add" class="btn">Add to cart</button>',H.colors.c3],['  <p class="price">Price: $24.00</p>'],['</body>'],['',''],['Styles: .btn { background:#2b6cff; padding:8px 16px }',H.colors.c2],['Edit values here to test CSS live.',H.colors.muted]]);
        if (tab==='co') lines(296,66,bug?[['✖ Uncaught TypeError: cannot read properties of null',H.colors.bad],['   at addToCart (app.js:14)',H.colors.muted],['✖ GET /js/cart.js 404 (Not Found)',H.colors.bad],['> document.querySelector("#add")'],['null',H.colors.bad]]:[['ℹ App started',H.colors.muted],['> document.querySelector("#add")'],['<button id="add" class="btn">',H.colors.c3],['> cart.items.length'],['0',H.colors.c3]]);
        if (tab==='ne'){ var rows=[['index.html','200','4 KB','38 ms'],['style.css','200','12 KB','22 ms'],['app.js','200','46 KB','61 ms'],[bug?'cart.js':'logo.png',bug?'404':'200',bug?'0 KB':'88 KB',bug?'15 ms':'95 ms']];
          T(H,g,296,64,'Name',H.colors.muted,12); T(H,g,450,64,'Status',H.colors.muted,12); T(H,g,540,64,'Size',H.colors.muted,12); T(H,g,620,64,'Time',H.colors.muted,12);
          rows.forEach(function(r,i){ var col=r[1]==='404'?H.colors.bad:H.colors.fg; T(H,g,296,90+i*26,r[0],col,12.5,'start',400,true); T(H,g,450,90+i*26,r[1],col,12.5); T(H,g,540,90+i*26,r[2],col,12.5); T(H,g,620,90+i*26,r[3],col,12.5);
            R(H,g,296+ i*18,100+i*26,Math.max(6,parseInt(r[3])*2),5,col,col,2,0); });
        }
        if (tab==='ap') lines(296,66,[['Local Storage','#7aa2ff'],['  theme = "dark"'],['  cart = [{"id":7,"qty":1}]'],['Cookies',H.colors.c2],['  session = a91f…  (HttpOnly, Secure)'],['Service Workers',H.colors.c3],['  none registered']]);
        T(H,g,296,285,tab==='el'?'Inspect and edit the DOM and CSS live':tab==='co'?'Errors, logs and a JavaScript prompt':tab==='ne'?'Every request: status, size, time':'Storage, cookies and service workers',H.colors.muted,11.5);
      }
      draw();
    },
    '<div class="eq"><span class="e"><span class="v1">HTML</span> → <span class="v2">DOM</span> + <span class="v3">CSSOM</span> → <span class="v4">render</span></span></div><ul class="vars"><li><b class="v1">HTML</b> parsed into a tree</li><li><b class="v2">DOM</b> Document Object Model JS can change</li><li><b class="v3">CSSOM</b> computed style rules</li><li><b class="v4">render</b> layout and paint to screen (differs slightly between engines)</li></ul>',
    '<b>Trap:</b> "works on my browser" is not testing. Cross-browser differences (e.g. unsupported features) mean you must test several browsers/devices, and dev tools changes are temporary until you edit your source files.',
    {q:'A button on your web app does nothing when clicked in Firefox but works in Chrome. <b>Explain</b> how you would use browser developer tools to find and fix the problem.',marks:4,
     steps:['Open the Console panel to read the error message and file/line number (e.g. a JavaScript feature unsupported in that browser).','Use the Elements panel to check the button exists and the event handler/ID matches the script.','Use the Network panel to check the script file loaded (status 200, not 404).','Fix the source code (e.g. use a widely supported feature or polyfill) and retest in both browsers because dev tool edits are lost on reload.'],
     criteria:[['Uses Console to locate the error',1],['Uses Elements and/or Network to check DOM/script loading',1],['Links the difference to browser behaviour',1],['Fixes in source and retests across browsers',1]]});

  /* ---------- 4. CSS ---------- */
  P('4-1','Cascading style sheets (CSS)','Investigate CSS and its impact on the design of a web application: consistency of appearance, flexibility with browsers or display devices, CSS maintenance tools',
    '<p>CSS separates how a page looks from what it says. One shared stylesheet restyles every page at once, and media queries let the same HTML rearrange itself for a phone, tablet or desktop.</p>',
    function(root,H){
      var s = H.svg(root,720,300); var g = H.svgEl(s,'g'); var ext=true, brand='blue';
      var c = H.controls(root);
      var w = H.slider(c,{label:'Viewport width',min:300,max:700,step:10,value:700,unit:'px',onInput:function(){draw();}});
      H.toggle(c,{label:'Stylesheet',value:'ext',options:[{value:'ext',label:'Shared CSS'},{value:'none',label:'Inline per page'}],onChange:function(v){ext=v==='ext';draw();}});
      H.toggle(c,{label:'Brand variable --brand',value:'blue',options:[{value:'blue',label:'Blue'},{value:'green',label:'Green'}],onChange:function(v){brand=v;draw();}});
      var ro = H.readout(root);
      function draw(){
        H.clear(g); var W = w.value; var bc = brand==='blue'?H.colors.c1:H.colors.c3;
        var x0 = (720-W)/2;
        R(H,g,x0,8,W,284,H.colors.line2,'#141b27',10);
        var cols = W>=560?3:W>=420?2:1;
        T(H,g,x0+14,32,'@media (min-width: '+(cols===3?560:cols===2?420:0)+'px) → '+cols+' column'+(cols>1?'s':''),H.colors.muted,11.5,'start',400,true);
        var cw = (W-24-(cols-1)*10)/cols, ch = cols===1?60:96;
        for (var i=0;i<3;i++){
          var col=i%cols, row=Math.floor(i/cols); var x=x0+12+col*(cw+10), y=44+row*(ch+10);
          var thisC = ext? bc : [H.colors.c1,H.colors.c3,H.colors.c2][i];
          var rad = ext? 10 : [3,12,20][i];
          R(H,g,x,y,cw,ch,thisC,thisC+'22',rad);
          T(H,g,x+12,y+24,'Card '+(i+1),H.colors.fg,ext?15:[12,16,14][i],'start',700);
          R(H,g,x+12,y+ch-34,Math.min(90,cw-24),24,thisC,thisC+(ext?'':'00'),ext?6:[0,12,3][i]);
          T(H,g,x+12+Math.min(90,cw-24)/2,y+ch-17,'Button',H.colors.fg,12,'middle',600);
        }
        ro.innerHTML = 'Layout: <b class="v1">'+cols+'</b> column(s) &middot; styling source: <b class="v2">'+(ext?'one file, one rule':'3 separate copies, drift apart')+'</b> &middot; changing <code>--brand</code> '+(ext?'restyles every card':'only works if you edit every page by hand');
      }
      draw();
    },
    '<pre class="code"><span class="v1">:root</span> { <span class="v2">--brand</span>: #2b6cff; }\n.card { border: 2px solid <span class="v2">var(--brand)</span>; padding: 1rem; }\n<span class="v3">@media (min-width: 560px)</span> {\n  .grid { grid-template-columns: repeat(3, 1fr); }\n}</pre><ul class="vars"><li><b class="v1">:root variable</b> single source of truth (consistency)</li><li><b class="v2">--brand</b> change once, restyle everywhere</li><li><b class="v3">media query</b> adapts to device width (flexibility)</li><li>Maintenance tools: Sass/LESS preprocessors, linters (stylelint), minifiers, autoprefixer</li></ul>',
    '<b>Trap:</b> inline styles and duplicated rules defeat the purpose of CSS. "Responsive" means the layout adapts to display size (media queries/flexible units), not simply that the page is small.',
    {q:'<b>Explain</b> how CSS contributes to both a consistent appearance and flexibility across display devices in a web application, and name one CSS maintenance tool.',marks:4,
     steps:['One external stylesheet is linked by every page, so a colour or font change is made once and all pages stay consistent.','Media queries and relative units (%, rem, flexbox/grid) let the same HTML re-flow for phones, tablets and desktops.','A maintenance tool such as a linter (stylelint) or preprocessor (Sass) removes errors/duplication and keeps large stylesheets maintainable.'],
     criteria:[['Explains consistency via shared stylesheet/variables',1],['Explains flexibility via media queries/relative units',1],['Links each to the web application context',1],['Names a CSS maintenance tool with its purpose',1]]});

  /* ---------- 5. Version control ---------- */
  P('5-1','Version control with Git','Investigate the reasons for version control and apply it when developing a web application',
    '<p>Version control records every change as a snapshot (commit) with an author and message. Branches let people work in parallel without breaking the working version, and you can always roll back.</p>',
    function(root,H){
      var s = H.svg(root,720,260); var g = H.svgEl(s,'g');
      var commits, heads, n, msg;
      function reset(){ commits=[{id:1,b:'main',p:[]}]; heads={main:1,feature:null}; n=1; msg='git init, first commit on main'; }
      reset();
      var c = H.controls(root);
      function add(b,parents,m){ n++; commits.push({id:n,b:b,p:parents}); heads[b]=n; msg=m; draw(); }
      H.button(c,'Commit on main',function(){ add('main',[heads.main],'git commit on main'); });
      H.button(c,'Branch + commit (feature)',function(){ if(heads.feature===null){ add('feature',[heads.main],'git switch -c feature; git commit'); } else add('feature',[heads.feature],'git commit on feature'); });
      H.button(c,'Merge feature → main',function(){ if(heads.feature===null){ msg='Nothing to merge: create a feature branch first'; draw(); return; } add('main',[heads.main,heads.feature],'git merge feature (merge commit has 2 parents)'); heads.feature=null; });
      H.button(c,'Reset',function(){ reset(); draw(); });
      var ro = H.readout(root);
      function draw(){
        H.clear(g);
        T(H,g,12,70,'main',H.colors.c1,13,'start',700,true); T(H,g,12,170,'feature',H.colors.c3,13,'start',700,true);
        var pos={}; commits.forEach(function(k,i){ pos[k.id]={x:90+i*(Math.min(60,600/Math.max(commits.length,1))),y:k.b==='main'?66:166}; });
        commits.forEach(function(k){ k.p.forEach(function(pid){ L(H,g,pos[pid].x,pos[pid].y,pos[k.id].x,pos[k.id].y,k.b==='main'?H.colors.c1:H.colors.c3,2.4); }); });
        commits.forEach(function(k){ var p=pos[k.id]; H.svgEl(g,'circle',{cx:p.x,cy:p.y,r:11,fill:'#0f141d',stroke:k.b==='main'?H.colors.c1:H.colors.c3,'stroke-width':3}); T(H,g,p.x,p.y+4,'C'+k.id,H.colors.fg,10.5,'middle',600,true); });
        if (heads.main) T(H,g,pos[heads.main].x,pos[heads.main].y-20,'main',H.colors.c1,11,'middle',700);
        if (heads.feature) T(H,g,pos[heads.feature].x,pos[heads.feature].y+30,'feature',H.colors.c3,11,'middle',700);
        ro.innerHTML = '<b class="v1">'+commits.length+'</b> commits &middot; last action: <code>'+msg+'</code>';
      }
      draw();
    },
    '<pre class="code">git init\ngit add .\ngit commit -m "Add login form"\ngit switch -c <span class="v3">feature</span>      # new branch\ngit switch <span class="v1">main</span>\ngit merge <span class="v3">feature</span>\ngit push origin <span class="v1">main</span></pre><ul class="vars"><li><b class="v1">main</b> stable, working version</li><li><b class="v3">feature</b> isolated work in progress</li><li>commit = snapshot + message; merge joins histories; push/pull sync with a remote (GitHub/GitLab)</li></ul>',
    '<b>Trap:</b> Git is the tool, GitHub is a hosting service. Reasons for version control must go beyond "backup": history/rollback, accountability, parallel branches, and conflict management.',
    {q:'Two developers must edit the same web application at the same time. <b>Justify</b> the use of version control with branching for this project.',marks:4,
     steps:['Each developer works on their own branch, so unfinished or broken code never affects the stable main version.','Every commit is recorded with author and message, giving accountability and a history of why changes were made.','If a change introduces a bug the team can roll back to an earlier commit rather than rewriting work.','Merging shows conflicts where both edited the same lines, so they are resolved deliberately instead of silently overwriting each other.'],
     criteria:[['Identifies parallel work through branching',1],['Identifies history/rollback or accountability',1],['Identifies merge conflict management',1],['Justification clearly tied to two developers/web app context',1]]});

  /* ---------- 6. Code libraries ---------- */
  P('6-1','Front-end code libraries','Explore the types and significance of code libraries for front-end web development: frameworks that control complex web applications, template engines, predesigned CSS classes',
    '<p>Libraries are other people\'s tested code that you reuse. Frameworks (React, Vue) manage whole app state, template engines merge data into HTML, and CSS libraries (Bootstrap) supply ready-made classes so you do not restyle a button from scratch.</p>',
    function(root,H){
      var s = H.svg(root,720,300); var g = H.svgEl(s,'g'); var mode='tpl';
      var c = H.controls(root);
      H.toggle(c,{label:'Library type',value:'tpl',options:[{value:'tpl',label:'Template engine'},{value:'fw',label:'Framework'},{value:'css',label:'Predesigned CSS'}],onChange:function(v){mode=v;draw();}});
      var n = H.slider(c,{label:'Items in data',min:1,max:5,step:1,value:3,onInput:function(){draw();}});
      var ro = H.readout(root);
      var names=['Pens','Books','Bags','Caps','Maps'];
      function draw(){
        H.clear(g); var k=n.value;
        R(H,g,10,10,340,280,H.colors.c1,'#101722',8); R(H,g,370,10,340,280,H.colors.c3,'#101722',8);
        T(H,g,24,32,mode==='css'?'Your HTML':mode==='fw'?'Component code':'Template',H.colors.c1,13,'start',700);
        T(H,g,384,32,'Rendered result',H.colors.c3,13,'start',700);
        var code;
        if (mode==='tpl') code=['<ul>','{% for item in items %}','  <li>{{ item }}</li>','{% endfor %}','</ul>','','items = '+JSON.stringify(names.slice(0,k))];
        else if (mode==='fw') code=['function Cart({items}) {','  return items.map(i =>','    <li>{i}</li>);','}','','// state changes -> the framework','// re-renders only what changed'];
        else code=['<button class="btn btn-primary">','  Buy now','</button>','<div class="card shadow">','  <div class="card-body">…</div>','</div>','<!'+'-- no custom CSS written --'+'>'];
        code.forEach(function(l,i){ T(H,g,24,60+i*24,l,l.indexOf('{%')>=0||l.indexOf('class=')>=0?H.colors.c2:H.colors.fg2,12,'start',400,true); });
        if (mode==='css'){
          R(H,g,390,56,110,34,'#2b6cff','#2b6cff',6); T(H,g,445,78,'Buy now',H.colors.fg,13,'middle',700);
          R(H,g,390,110,300,100,H.colors.line2,'#1a2332',8); T(H,g,404,134,'Card with shadow & padding',H.colors.fg2,13);
          T(H,g,390,240,'Consistent spacing, colours and responsive grid for free.',H.colors.muted,12);
        } else {
          for (var i=0;i<k;i++){ T(H,g,396,62+i*26,'• '+names[i],H.colors.fg,15); }
          T(H,g,390,240,mode==='tpl'?'Add data → HTML is generated; no string gluing.':'Framework tracks state and updates the DOM efficiently.',H.colors.muted,12);
        }
        ro.innerHTML = mode==='tpl'?'Template + <b class="v1">'+k+'</b> data items → <b class="v3">'+k+'</b> list elements':mode==='fw'?'Framework: <b class="v1">components</b> + <b class="v2">state</b> → UI':'Predesigned classes: <b class="v1">less custom CSS</b>, larger download';
      }
      draw();
    },
    '<pre class="code"><span class="v1">&lt;li&gt;</span>{{ <span class="v2">item</span> }}<span class="v1">&lt;/li&gt;</span>   <span class="v3">// template engine</span>\n<span class="v1">&lt;button class="btn btn-primary"&gt;</span>   <span class="v3">// Bootstrap class</span></pre><ul class="vars"><li><b class="v1">Template</b> HTML with placeholders</li><li><b class="v2">Data</b> merged at render time</li><li><b class="v3">Benefits</b> faster development, tested code, consistency; costs: file size, learning curve, dependency updates</li></ul>',
    '<b>Trap:</b> a library is code you call; a framework controls the structure and calls your code. Always state the trade-off (e.g. larger download vs faster development).',
    {q:'<b>Compare</b> a front-end framework with a predesigned CSS library, giving one advantage and one disadvantage of using libraries in a web application.',marks:4,
     steps:['A framework (e.g. React/Vue) manages application state and updates the interface for complex apps.','A predesigned CSS library (e.g. Bootstrap) only supplies styled classes for appearance and layout; it does not manage app logic.','Advantage: saves development time and uses well-tested code.','Disadvantage: increases download size and creates dependency on third-party updates, which can slow load time.'],
     criteria:[['Describes the purpose of a framework',1],['Describes the purpose of a CSS library, distinguishing the two',1],['Gives a valid advantage',1],['Gives a valid disadvantage',1]]});

  /* ---------- 7. Open source ---------- */
  P('7-1','Open-source software in web development','Explain the use and development of open-source software in relation to web development',
    '<p>Open-source code is published so anyone can read, change and share it under a licence. Most of the web (Linux, Apache, Python, MySQL, WordPress) runs on it because many reviewers find bugs and fix them faster than one company could.</p>',
    function(root,H){
      var lic = {
        MIT:[1,1,1,0,1],GPL:[1,1,1,1,1],Proprietary:[0,0,0,0,0]
      };
      var rows=['View source code','Modify it','Redistribute it','Derivatives must stay open source','Use commercially'];
      var s = H.svg(root,720,260); var g = H.svgEl(s,'g'); var cur='MIT';
      var c = H.controls(root);
      H.toggle(c,{label:'Licence',value:'MIT',options:['MIT','GPL','Proprietary'],onChange:function(v){cur=v;draw();}});
      var r = H.slider(c,{label:'Independent reviewers',min:1,max:200,step:1,value:10,onInput:function(){draw();}});
      var ro = H.readout(root);
      function draw(){
        H.clear(g); var v=lic[cur];
        rows.forEach(function(t,i){ var y=34+i*38; R(H,g,10,y-20,430,32,H.colors.line2,'#141b27',6,1);
          T(H,g,24,y,t,H.colors.fg,13.5); var ok=v[i]; if(cur==='Proprietary'&&i===4) ok=1;
          T(H,g,410,y,ok?'✔':'✘',ok?H.colors.good:H.colors.bad,18,'middle',700); });
        T(H,g,470,24,'Chance a bug is spotted',H.colors.fg2,13,'start',700);
        var p = 1-Math.pow(1-0.03,r.value);
        R(H,g,470,40,230,26,H.colors.line2,'#141b27',6,1); R(H,g,470,40,230*p,26,H.colors.c3,H.colors.c3,6,0);
        T(H,g,585,58,Math.round(p*100)+'%',H.colors.fg,14,'middle',700);
        T(H,g,470,100,'Each reviewer finds a given bug with p = 3%',H.colors.muted,12);
        T(H,g,470,122,'(illustrative model, not a measured rate)',H.colors.muted,11);
        T(H,g,470,170,'Examples',H.colors.fg2,13,'start',700);
        ['Linux, Apache, nginx','Python, PHP, Node.js','PostgreSQL, MySQL','WordPress, Git'].forEach(function(t,i){ T(H,g,470,192+i*18,t,H.colors.fg,12.5); });
        ro.innerHTML = 'Licence <b class="v1">'+cur+'</b> &middot; reviewers <b class="v2">'+r.value+'</b> &rarr; P(bug found) = <b class="v3">'+Math.round(p*100)+'%</b>';
      }
      draw();
    },
    '<div class="eq"><span class="e">P(found) = 1 − (1 − <span class="v1">p</span>)<sup><span class="v2">n</span></sup></span></div><ul class="vars"><li><b class="v1">p</b> chance one reviewer spots a given bug (illustrative)</li><li><b class="v2">n</b> number of independent reviewers: more eyes, more fixes</li><li>Development model: fork → change → pull request → maintainer review → merge</li></ul>',
    '<b>Trap:</b> open source does not mean "no licence" or "free of obligations". Licences (MIT, GPL) set conditions, and security still needs maintenance because anyone, including attackers, can read the code.',
    {q:'A start-up chooses an open-source web framework. <b>Explain</b> two benefits and one risk of this decision.',marks:4,
     steps:['Benefit 1: no licence fee and the source can be modified, so the start-up can adapt the framework to its needs.','Benefit 2: a large community reviews code, fixes bugs and writes documentation/libraries, improving quality and support.','Risk: support is not guaranteed, and unpatched vulnerabilities or licence conditions (e.g. GPL sharing requirements) may affect the product.'],
     criteria:[['Explains a cost/flexibility benefit',1],['Explains a community review/support benefit',1],['Identifies a relevant risk',1],['Explanations relate to the start-up context',1]]});

  /* ---------- 8. Load times ---------- */
  P('8-1','Managing page load times','Investigate methods to support and manage the load times of web pages/applications',
    '<p>Every file the browser needs adds download time. You make a page faster by sending fewer bytes (minify, compress, resize images), fetching later (lazy loading), or not fetching at all (caching, CDN).</p>',
    function(root,H){
      var s = H.svg(root,720,260); var g = H.svgEl(s,'g');
      var o = {min:false,img:false,lazy:false,cache:false};
      var c = H.controls(root);
      var bw = H.slider(c,{label:'Connection',min:1,max:50,step:1,value:8,unit:'Mbps',onInput:function(){draw();}});
      [['min','Minify + gzip'],['img','Optimise images'],['lazy','Lazy-load images'],['cache','Browser cache (return visit)']].forEach(function(k){
        H.toggle(c,{label:k[1],value:'off',options:[{value:'off',label:'Off'},{value:'on',label:'On'}],onChange:function(v){o[k[0]]=v==='on';draw();}});
      });
      var ro = H.readout(root);
      function draw(){
        H.clear(g);
        var res=[['index.html',30,o.min?0.3:1,'c1'],['style.css',120,o.min?0.25:1,'c2'],['app.js',400,o.min?0.3:1,'c3'],['photos.jpg',1500,o.img?0.2:1,'c4']];
        var t0=0, end=0, tl=0;
        var share=bw.value/3;
        res.forEach(function(r,i){
          var kb=r[1]*r[2]; var cached = o.cache && i>0; var lazy = o.lazy && i===3;
          var dur = cached?0.005:(0.08+kb*8/1000/(i===0?bw.value:share));
          var start = i===0?0:t0; var e=start+dur; if(i===0) t0=e;
          var y=24+i*50, X=function(t){ return 120+t*(560/Math.max(8,e>8?e:8)); };
          T(H,g,12,y+16,r[0],H.colors.fg,12.5,'start',400,true);
          var col=H.colors[r[3]];
          var sc = 560/Math.max(8, 8);
          R(H,g,120+start*70,y,Math.max(3,dur*70),24,col,lazy?'none':col+'88',4,lazy?1.4:1.6);
          if (lazy) H.svgEl(g,'line',{x1:120+start*70,y1:y+12,x2:120+start*70+dur*70,y2:y+12,stroke:col,'stroke-dasharray':'4 3'});
          T(H,g,125+(start+dur)*70,y+17,(cached?'cached 0 KB':Math.round(kb)+' KB')+(lazy?' (deferred)':''),H.colors.muted,11);
          if(!lazy) end=Math.max(end,e);
        });
        H.svgEl(g,'line',{x1:120+end*70,y1:10,x2:120+end*70,y2:230,stroke:H.colors.good,'stroke-width':2,'stroke-dasharray':'5 4'});
        T(H,g,120+end*70+6,226,'page usable',H.colors.good,12,'start',700);
        var total=0; res.forEach(function(r,i){ if(!(o.cache&&i>0)&&!(o.lazy&&i===3)) total+=r[1]*r[2]; });
        ro.innerHTML = 'Bytes before usable page: <b class="v1">'+Math.round(total)+' KB</b> &middot; time ≈ <b class="v2">'+H.fmt(end,2)+' s</b> (simplified model: 80 ms latency per request, resources share bandwidth)';
      }
      draw();
    },
    '<div class="eq"><span class="e"><span class="v1">t</span> ≈ <span class="v2">latency</span> + <span class="frac"><span><span class="v3">size</span> × 8</span><span><span class="v4">bandwidth</span></span></span></span></div><ul class="vars"><li><b class="v1">t</b> load time</li><li><b class="v2">latency</b> round trip per request: fewer requests help</li><li><b class="v3">size</b> bytes sent: minify, compress, resize</li><li><b class="v4">bandwidth</b> network speed: CDN puts files closer</li></ul>',
    '<b>Trap:</b> do not list techniques only. Say how each one reduces load (bytes, requests or distance) and note trade-offs, e.g. lazy loading helps the first view but may delay images when scrolling.',
    {q:'A news site\'s home page takes 9 seconds to load on mobile. <b>Recommend and justify</b> three methods to reduce load time.',marks:5,
     steps:['Compress and resize images (WebP, correct dimensions): images are the largest files, so total bytes fall sharply.','Minify and gzip CSS/JavaScript: removes whitespace and compresses, reducing file size and download time.','Use caching/CDN: repeat visitors reuse stored files and others download from a server geographically closer, reducing latency.','Lazy-load images below the fold so the visible article appears first (optional alternative).','Each recommendation is linked to the cause of delay (large mobile downloads).'],
     criteria:[['Identifies three valid methods (1 mark each, max 3)',3],['Justifies methods with reduced bytes/requests/distance',2]]});

  /* ---------- 9. CMS ---------- */
  P('9-1','Web content management systems','Research, experiment with and evaluate the prevalence and use of web content management systems (CMS)',
    '<p>A CMS (WordPress, Drupal, Joomla) separates content from code: non-programmers add pages and posts through an admin screen while themes and plugins handle design and features. It is quick for standard sites but can be slow or insecure if plugins are poorly chosen.</p>',
    function(root,H){
      var s = H.svg(root,720,250); var g = H.svgEl(s,'g'); var custom=false;
      var c = H.controls(root);
      var pg = H.slider(c,{label:'Pages / posts',min:1,max:50,step:1,value:10,onInput:function(){draw();}});
      var pl = H.slider(c,{label:'Plugins installed',min:0,max:40,step:1,value:8,onInput:function(){draw();}});
      H.toggle(c,{label:'Site needs',value:'std',options:[{value:'std',label:'Standard (blog/shop)'},{value:'cust',label:'Highly custom'}],onChange:function(v){custom=v==='cust';draw();}});
      var ro = H.readout(root);
      function bar(y,label,val,max,col,txt){ T(H,g,12,y+17,label,H.colors.fg,13); R(H,g,170,y,400,24,H.colors.line2,'#141b27',5,1); R(H,g,170,y,Math.min(400,400*val/max),24,col,col,5,0); T(H,g,580,y+17,txt,H.colors.fg2,12.5); }
      function draw(){
        H.clear(g);
        var cmsH = 12 + pg.value*0.5 + (custom?60:6);
        var codeH = 40 + pg.value*3 + (custom?50:20);
        var risk = Math.min(100, 8+pl.value*2.2);
        var speed = Math.max(5, 100-pl.value*1.8);
        bar(14,'CMS build time',cmsH,300,H.colors.c1,Math.round(cmsH)+' hours');
        bar(54,'Hand-coded build',codeH,300,H.colors.c2,Math.round(codeH)+' hours');
        bar(110,'Security exposure',risk,100,H.colors.bad,'plugin attack surface');
        bar(150,'Page speed score',speed,100,H.colors.good,Math.round(speed)+' / 100');
        T(H,g,12,215,'Illustrative model: shows trade-offs, not measured data. Prevalence: WordPress alone is reported by W3Techs to power roughly 4 in 10 websites.',H.colors.muted,11.5);
        ro.innerHTML = 'CMS saves <b class="v1">'+Math.round(codeH-cmsH)+' h</b> here &middot; '+(pl.value>25?'<b class="v2">plugin bloat is hurting speed and security</b>':custom?'<b class="v2">custom needs erode the CMS advantage</b>':'<b class="v3">standard needs suit a CMS well</b>');
      }
      draw();
    },
    '<div class="eq"><span class="e"><span class="v1">Content</span> (database) + <span class="v2">Theme</span> (design) + <span class="v3">Plugins</span> (features) = site</span></div><ul class="vars"><li><b class="v1">Content</b> edited by non-coders in an admin interface</li><li><b class="v2">Theme</b> templates and CSS</li><li><b class="v3">Plugins</b> add features, but each adds update, speed and security risk</li></ul>',
    '<b>Trap:</b> "CMS is easy" is not an evaluation. Weigh prevalence/support and speed of development against plugin vulnerabilities, performance and limited customisation, and reach a judgement for the scenario.',
    {q:'A local sports club wants a website with news posts that volunteers can update. <b>Evaluate</b> using a CMS rather than building the site from scratch.',marks:5,
     steps:['Volunteers can add posts through an admin interface without coding, which suits non-technical updaters.','Themes and plugins (events calendar, forms) allow quick delivery and low cost; large communities provide support.','However plugins can introduce security vulnerabilities and slow the site, so they need regular updates and limited use.','Custom features may be restricted, but a club\'s needs are standard.','Judgement: a CMS is the better choice for this club because the benefits to volunteers outweigh manageable risks.'],
     criteria:[['Identifies benefit relevant to non-technical volunteers',1],['Identifies a further benefit (speed/cost/support)',1],['Identifies a limitation/risk',1],['Uses the club scenario in the evaluation',1],['Makes a supported overall judgement',1]]});

  /* ---------- 10. Back-end contribution ---------- */
  P('10-1','Contribution of back-end development','Assess the contribution of back-end web development to the success of a web application',
    '<p>The back-end is the part users never see but always depend on. It decides who may do what, stores data safely, keeps the app fast under load, and makes sure the numbers on screen are right.</p>',
    function(root,H){
      var feats=[['Authentication & roles',{Security:30,Reliability:5}],['Server-side validation',{Security:20,Reliability:20}],['Database design & backups',{Reliability:30,Functionality:15}],['Caching',{Performance:30,Scalability:15}],['Load balancing / scaling',{Scalability:35,Reliability:10}],['Business logic & APIs',{Functionality:40}]];
      var on=[1,1,0,0,0,1];
      var s = H.svg(root,720,230); var g = H.svgEl(s,'g');
      var c = H.controls(root);
      feats.forEach(function(f,i){ H.toggle(c,{label:f[0],value:on[i]?'on':'off',options:[{value:'off',label:'Off'},{value:'on',label:'On'}],onChange:function(v){on[i]=v==='on'?1:0;draw();}}); });
      var ro = H.readout(root);
      function draw(){
        H.clear(g); var dims=['Security','Performance','Reliability','Scalability','Functionality'], cols=['c1','c2','c3','c4','c5'], tot=0;
        dims.forEach(function(d,i){ var v=10; feats.forEach(function(f,j){ if(on[j]&&f[1][d]) v+=f[1][d]; }); v=Math.min(100,v); tot+=v;
          var y=16+i*42; T(H,g,12,y+17,d,H.colors.fg,13.5); R(H,g,140,y,420,26,H.colors.line2,'#141b27',5,1); R(H,g,140,y,4.2*v,26,H.colors[cols[i]],H.colors[cols[i]],5,0); T(H,g,574,y+18,v+'%',H.colors.fg,13,'start',700); });
        ro.innerHTML = 'Overall back-end quality score: <b class="v1">'+Math.round(tot/5)+'</b> / 100 &middot; each feature switched on strengthens specific success criteria';
      }
      draw();
    },
    '<div class="eq"><span class="e">Success = <span class="v1">secure</span> + <span class="v2">fast</span> + <span class="v3">reliable</span> + <span class="v4">scalable</span> + <span class="v5">correct</span></span></div><ul class="vars"><li><b class="v1">secure</b> authentication, authorisation, validation, hashing</li><li><b class="v2">fast</b> caching, efficient queries</li><li><b class="v3">reliable</b> backups, transactions, error handling</li><li><b class="v4">scalable</b> load balancing, stateless servers</li><li><b class="v5">correct</b> business rules enforced centrally</li></ul>',
    '<b>Trap:</b> "assess" needs a judgement. State the back-end contribution, give a consequence of getting it wrong (e.g. data breach, outage) and link to the scenario\'s users.',
    {q:'An online ticket-selling application crashes when a popular concert goes on sale. <b>Assess</b> the contribution of back-end development to the success of the application.',marks:5,
     steps:['Back-end scalability measures (load balancing, caching of event pages) keep the site responsive when thousands of users buy at once.','Server-side logic and database transactions stop the same seat being sold twice, ensuring correct data.','Authentication and server-side validation protect customer accounts and payments from attack.','Poor back-end design causes crashes, double bookings and lost trust, so it is critical to success.','Judgement: back-end development is the main determinant of whether the ticketing app can be trusted at peak demand.'],
     criteria:[['Identifies scalability/performance contribution',1],['Identifies data correctness (transactions) contribution',1],['Identifies security contribution',1],['Applies to the ticketing scenario with a consequence',1],['Reaches a supported judgement',1]]});

  /* ---------- 11. Request lifecycle ---------- */
  P('11-1','The back-end process for a web request','Observe and describe the back-end process used to manage a web request: role of webserver software, web framework, objects, libraries, databases',
    '<p>A request travels through layers. The web server (nginx/Apache) receives it, hands it to the web framework, which routes it to your code; that code uses objects and libraries, queries the database and builds a response that flows back out.</p>',
    function(root,H){
      var nodes=[['Browser','c1','GET /products/7'],['Web server','c2','nginx / Apache'],['Web framework','c3','routing, middleware'],['App code','c4','objects + libraries'],['Database','c5','SELECT …']];
      var steps=['1. Browser sends HTTP request: GET /products/7','2. Web server software accepts the connection, serves static files or passes dynamic requests on','3. Web framework matches the URL to a route and runs middleware (session, auth)','4. Controller creates objects (Product) and calls libraries (JSON, hashing) to apply logic','5. Model/ORM runs SQL against the database; rows come back','6. Code builds the response (HTML/JSON) and the server returns it: 200 OK'];
      var s = H.svg(root,720,250); var g = H.svgEl(s,'g');
      var c = H.controls(root);
      var st = H.slider(c,{label:'Step',min:1,max:6,step:1,value:1,onInput:function(){draw();}});
      var ro = H.readout(root);
      var mapN=[[0,1],[1,2],[2,3],[3,4],[4,3],[3,0]];
      function draw(){
        H.clear(g); var k=st.value-1;
        nodes.forEach(function(n,i){ var x=10+i*143; var col=H.colors[n[1]]; var act = (mapN[k][0]===i||mapN[k][1]===i);
          BX(H,g,x,40,125,70,n[0],col,n[2],act); });
        for (var i=0;i<4;i++){ L(H,g,135+i*143,75,153+i*143,75,H.colors.line2,2); }
        var a=mapN[k][0], b=mapN[k][1]; var ax=10+a*143+62, bx=10+b*143+62;
        H.arrow(g,ax,138,bx,138,k>=4?H.colors.good:H.colors.accent2||H.colors.fg,3.5,{});
        T(H,g,(ax+bx)/2,160,k<4?'request →':'← response',H.colors.fg2,12.5,'middle',700);
        R(H,g,10,180,700,56,H.colors.line2,'#141b27',8);
        T(H,g,24,213,steps[k],H.colors.fg,13.5);
        ro.innerHTML='Step <b class="v1">'+st.value+'</b> of 6 &middot; layer active: <b class="v2">'+nodes[a][0]+'</b> → <b class="v3">'+nodes[b][0]+'</b>';
      }
      draw();
    },
    '<pre class="code"><span class="v1">@app.route</span>("/products/&lt;int:id&gt;")      <span class="v3"># framework routing</span>\ndef show(id):\n    p = <span class="v2">Product</span>.query.get(id)    <span class="v3"># object + ORM</span>\n    return <span class="v4">render_template</span>("p.html", p=p)</pre><ul class="vars"><li><b class="v1">route</b> maps URL to function</li><li><b class="v2">object</b> Product instance holds the row data</li><li><b class="v4">library</b> template/JSON helper</li><li>Web server software handles connections, TLS and static files</li></ul>',
    '<b>Trap:</b> the web server and the web framework are different layers. The server handles HTTP connections and static files; the framework contains your application logic and routes. Describe the order, not just the names.',
    {q:'<b>Describe</b> the back-end process that occurs when a browser requests a product page that is stored in a database.',marks:5,
     steps:['The web server software receives the HTTP request (GET /products/7) and passes the dynamic request to the application.','The web framework routes the URL to the matching function and runs middleware such as session/authentication checks.','The application code uses an object/library to query the database for product 7.','The database returns the data to the code, which merges it into a template or JSON.','The server sends the response (HTML/JSON with status 200) back to the browser.'],
     criteria:[['Web server receives request / passes on',1],['Framework routes request',1],['Code uses objects/libraries to query database',1],['Database returns data used to build response',1],['Response returned to client in correct sequence',1]]});

  /* ---------- 12. Shell scripts ---------- */
  P('12-1','Scripting with shell commands','Develop a web application using an appropriate scripting language with shell scripts to make files and directories, and searching for text in a text file',
    '<p>Shell commands automate set-up and searching. <code>mkdir</code> and <code>touch</code> create the project skeleton in one repeatable script, and <code>grep</code> scans a text file (such as a server log) for lines that match a pattern.</p>',
    function(root,H){
      var script=['mkdir -p site/css site/js','touch site/index.html site/css/style.css','echo "<h1>Hi</h1>" > site/index.html','ls -R site'];
      var logL=['GET /index.html 200','GET /about.html 200','POST /login 500 error','GET /img/logo.png 404','GET /Error.html 404','POST /cart 200','GET /api/items 500 error','GET /index.html 200'];
      var s = H.svg(root,720,300); var g = H.svgEl(s,'g'); var pat='error', ic=false, nn=true;
      var c = H.controls(root);
      var st = H.slider(c,{label:'Script lines run',min:0,max:4,step:1,value:2,onInput:function(){draw();}});
      H.toggle(c,{label:'grep pattern',value:'error',options:['error','GET','404'],onChange:function(v){pat=v;draw();}});
      H.toggle(c,{label:'-i (ignore case)',value:'off',options:['off','on'],onChange:function(v){ic=v==='on';draw();}});
      var ro = H.readout(root);
      function draw(){
        H.clear(g); var k=st.value;
        R(H,g,10,10,350,280,H.colors.c1,'#0b0f16',8); T(H,g,24,32,'$ build.sh',H.colors.c1,13,'start',700,true);
        script.forEach(function(l,i){ T(H,g,24,58+i*22,(i<k?'✔ ':'· ')+l,i<k?H.colors.c3:H.colors.muted,12,'start',400,true); });
        T(H,g,24,162,'Directory tree',H.colors.fg2,12.5,'start',700);
        var tree=[];
        if (k>=1) tree=['site/','  css/','  js/'];
        if (k>=2) tree=['site/','  css/','    style.css','  js/','  index.html'];
        tree.forEach(function(l,i){ T(H,g,24,184+i*20,l,H.colors.fg,12.5,'start',400,true); });
        if (k>=3) T(H,g,24,284,'index.html now contains: <h1>Hi</h1>',H.colors.c2,11.5,'start',400,true);
        R(H,g,370,10,340,280,H.colors.c2,'#0b0f16',8);
        T(H,g,384,32,'$ grep -n'+(ic?'i':'')+' "'+pat+'" server.log',H.colors.c2,12,'start',700,true);
        var hits=0;
        logL.forEach(function(l,i){ var m = ic?l.toLowerCase().indexOf(pat.toLowerCase())>=0:l.indexOf(pat)>=0; if(m) hits++;
          T(H,g,384,60+i*26,(i+1)+': '+l,m?H.colors.c5:H.colors.muted,12,'start',m?700:400,true); });
        ro.innerHTML='Matches: <b class="v1">'+hits+'</b> of '+logL.length+' lines &middot; '+(ic?'<b class="v2">-i</b> makes "Error" match too':'case-sensitive: "Error.html" is skipped for <code>error</code>');
      }
      draw();
    },
    '<pre class="code"><span class="v1">mkdir -p</span> site/css site/js\n<span class="v1">touch</span> site/index.html\n<span class="v2">grep -n -i</span> "<span class="v3">error</span>" server.log</pre><ul class="vars"><li><b class="v1">mkdir -p / touch</b> create nested directories / empty files</li><li><b class="v2">grep -n -i</b> search showing line numbers, ignoring case</li><li><b class="v3">pattern</b> text to find; combine with pipes: <code>grep 500 server.log | wc -l</code></li></ul>',
    '<b>Trap:</b> grep is case-sensitive by default and matches substrings anywhere in a line. Know the common flags (-i, -n, -r) and that <code>mkdir -p</code> creates parent folders without error.',
    {q:'Write a shell script that creates directories <code>app/static</code> and <code>app/templates</code>, creates an empty file <code>app/app.py</code>, then lists every line containing "ERROR" (any case) in <code>app.log</code> with line numbers.',marks:4,
     steps:['<code>mkdir -p app/static app/templates</code>','<code>touch app/app.py</code>','<code>grep -n -i "error" app.log</code>','-p creates the parent <code>app</code> automatically; -i handles any case; -n prints line numbers.'],
     criteria:[['Creates both nested directories (mkdir -p)',1],['Creates empty file with touch',1],['Uses grep with correct pattern/file',1],['Uses -i and -n flags correctly',1]]});

  /* ---------- 13. SQL ---------- */
  P('13-1','Executing SQL from a web application','Apply a web-based database and construct script that executes SQL: selecting fields, GROUP BY, common SQL queries, WHERE constraints, table joins',
    '<p>SQL asks the database questions. SELECT picks the columns, FROM names the table, JOIN connects tables through keys, WHERE filters rows, and GROUP BY collapses rows into one result per group so you can count or total them.</p>',
    function(root,H){
      var cust=[[1,'Ava','Sydney'],[2,'Ben','Perth'],[3,'Cara','Sydney'],[4,'Dan','Perth'],[5,'Eli','Hobart']];
      var ord=[[1,1,40],[2,1,95],[3,2,60],[4,3,25],[5,3,150],[6,4,80],[7,5,30]];
      var join=true, grp='none';
      var c = H.controls(root);
      var minT = H.slider(c,{label:'WHERE total ≥',min:0,max:120,step:5,value:0,onInput:function(){draw();}});
      H.toggle(c,{label:'JOIN customers',value:'on',options:['off','on'],onChange:function(v){join=v==='on';if(!join&&grp==='city')grp='none';draw();}});
      H.toggle(c,{label:'GROUP BY',value:'none',options:[{value:'none',label:'none'},{value:'name',label:'name'},{value:'city',label:'city'}],onChange:function(v){grp=v;if(v!=='none')join=true;draw();}});
      var sv = H.svg(root,720,70), sg = H.svgEl(sv,'g');
      BX(H,sg,30,12,200,46,'orders','#7aa2ff','id, customer_id (FK), total',true);
      BX(H,sg,490,12,200,46,'customers','#5ad1a0','id (PK), name, city',true);
      H.arrow(sg,235,35,485,35,H.colors.c2,2.6,{double:true});
      T(H,sg,360,28,'JOIN ON orders.customer_id = customers.id',H.colors.c2,12.5,'middle',600);
      var q = H.el('pre',{'class':'code'},root), out = H.el('div',null,root), ro=H.readout(root);
      var raw = H.el('div',null,root);
      function draw(){
        var rows = ord.map(function(o){ var cu=cust.filter(function(x){return x[0]===o[1];})[0]; return {id:o[0],cid:o[1],total:o[2],name:cu[1],city:cu[2]}; }).filter(function(r){return r.total>=minT.value;});
        var sql, head, body;
        if (grp==='none'){
          sql = '<span class="v1">SELECT</span> '+(join?'orders.id, customers.name, orders.total':'id, customer_id, total')+'\n<span class="v1">FROM</span> orders'+(join?'\n<span class="v2">JOIN</span> customers <span class="v2">ON</span> orders.customer_id = customers.id':'')+(minT.value>0?'\n<span class="v3">WHERE</span> orders.total &gt;= '+minT.value:'')+';';
          head = join?['id','name','total']:['id','customer_id','total'];
          body = rows.map(function(r){ return join?[r.id,r.name,'\x24'+r.total]:[r.id,r.cid,'\x24'+r.total]; });
        } else {
          sql = '<span class="v1">SELECT</span> customers.'+grp+', <span class="v5">COUNT(*)</span> AS orders, <span class="v5">SUM</span>(orders.total) AS spent\n<span class="v1">FROM</span> orders <span class="v2">JOIN</span> customers <span class="v2">ON</span> orders.customer_id = customers.id'+(minT.value>0?'\n<span class="v3">WHERE</span> orders.total &gt;= '+minT.value:'')+'\n<span class="v4">GROUP BY</span> customers.'+grp+';';
          var m={}; rows.forEach(function(r){ var k=r[grp]; m[k]=m[k]||{n:0,s:0}; m[k].n++; m[k].s+=r.total; });
          head=[grp,'orders','spent']; body=Object.keys(m).map(function(k){ return [k,m[k].n,'\x24'+m[k].s]; });
        }
        q.innerHTML = sql;
        out.innerHTML = '<b style="font-size:12px;color:#9fb0c8">Result ('+body.length+' rows)</b><br>'+tbl(head,body);
        raw.innerHTML = '<span style="font-size:12px;color:#9fb0c8">Source tables:</span><br>'+tbl(['orders.id','customer_id','total'],ord.map(function(o){return [o[0],o[1],'\x24'+o[2]];}))+tbl(['customers.id','name','city'],cust);
        ro.innerHTML = 'WHERE keeps <b class="v3">'+rows.length+'</b> of 7 rows before grouping &middot; '+(grp==='none'?'no grouping: one output row per order':'GROUP BY: one output row per <b class="v4">'+grp+'</b>');
      }
      draw();
    },
    '<pre class="code"><span class="v1">SELECT</span> city, <span class="v5">COUNT(*)</span>, <span class="v5">SUM</span>(total)\n<span class="v1">FROM</span> orders <span class="v2">JOIN</span> customers <span class="v2">ON</span> customer_id = customers.id\n<span class="v3">WHERE</span> total &gt;= 50\n<span class="v4">GROUP BY</span> city;</pre><ul class="vars"><li><b class="v1">SELECT</b> chooses fields</li><li><b class="v2">JOIN … ON</b> links tables by a key</li><li><b class="v3">WHERE</b> filters rows <i>before</i> grouping</li><li><b class="v4">GROUP BY</b> + <b class="v5">aggregate</b> (COUNT, SUM, AVG)</li></ul>',
    '<b>Trap:</b> WHERE filters individual rows (before grouping); HAVING filters groups. In a web script, never build SQL by joining user text into the string: use parameterised queries (<code>?</code> placeholders) to stop SQL injection.',
    {q:'A table <code>students(id, name, year)</code> and <code>marks(student_id, score)</code> exist. Write an SQL query that lists each student\'s name and their average score, only for Year 12 students, and explain the purpose of GROUP BY here.',marks:5,
     steps:['<code>SELECT students.name, AVG(marks.score)</code>','<code>FROM students JOIN marks ON marks.student_id = students.id</code>','<code>WHERE students.year = 12</code>','<code>GROUP BY students.name;</code>','GROUP BY collapses each student\'s many mark rows into one row so AVG is calculated per student.'],
     criteria:[['Correct SELECT of name and AVG()',1],['Correct JOIN with ON key',1],['WHERE constraint for Year 12',1],['GROUP BY correct field',1],['Explains purpose of GROUP BY',1]]});

  /* ---------- 14. ORM vs SQL ---------- */
  P('14-1','Object-Relational Mapping vs SQL','Compare Object-Relational Mapping (ORM) to SQL',
    '<p>An ORM lets you work with database rows as normal objects in your language and writes the SQL for you. Raw SQL gives full control and speed; an ORM gives faster development, safer defaults and portability, but can hide slow queries.</p>',
    function(root,H){
      var s = H.svg(root,720,270); var g = H.svgEl(s,'g'); var lazy=true;
      var c = H.controls(root);
      var mn = H.slider(c,{label:'Min price',min:0,max:100,step:5,value:20,unit:'\x24',onInput:function(){draw();}});
      var nn = H.slider(c,{label:'Orders listed (N)',min:1,max:50,step:1,value:10,onInput:function(){draw();}});
      H.toggle(c,{label:'Fetch customers',value:'lazy',options:[{value:'lazy',label:'Lazy loop (N+1)'},{value:'join',label:'JOIN / eager'}],onChange:function(v){lazy=v==='lazy';draw();}});
      var ro = H.readout(root);
      function draw(){
        H.clear(g);
        R(H,g,10,10,345,128,H.colors.c1,'#101722',8); R(H,g,365,10,345,128,H.colors.c2,'#101722',8);
        T(H,g,24,32,'ORM (Python / Django style)',H.colors.c1,13,'start',700); T(H,g,379,32,'SQL generated',H.colors.c2,13,'start',700);
        T(H,g,24,62,'Product.objects',H.colors.fg,12.5,'start',400,true); T(H,g,24,84,'  .filter(price__gte='+mn.value+')',H.colors.c3,12.5,'start',400,true); T(H,g,24,106,'  .order_by("name")',H.colors.fg,12.5,'start',400,true);
        T(H,g,379,62,'SELECT * FROM product',H.colors.fg,12.5,'start',400,true); T(H,g,379,84,'WHERE price >= '+mn.value,H.colors.c3,12.5,'start',400,true); T(H,g,379,106,'ORDER BY name;',H.colors.fg,12.5,'start',400,true);
        var q = lazy?1+nn.value:1;
        T(H,g,14,168,'Query count for '+nn.value+' orders with customer names:',H.colors.fg2,13,'start',700);
        R(H,g,14,180,692,26,H.colors.line2,'#141b27',5,1); R(H,g,14,180,Math.max(6,692*q/51),26,lazy?H.colors.bad:H.colors.good,lazy?H.colors.bad:H.colors.good,5,0);
        T(H,g,22,198,q+' quer'+(q===1?'y':'ies'),H.colors.fg,13,'start',700);
        T(H,g,14,236,lazy?'Loop: 1 query for orders + 1 per order for its customer (the N+1 problem).':'One JOIN (select_related) returns orders and customers together.',H.colors.muted,12);
        ro.innerHTML='Queries: <b class="v1">'+q+'</b> &middot; '+(lazy?'ORM convenience can hide an inefficient pattern':'same convenience, efficient SQL');
      }
      draw();
    },
    tbl(['','ORM','Raw SQL'],[['Speed of development','Fast, objects in your language','Slower, strings and mapping'],['Injection safety','Parameterised by default','Safe only if you parameterise'],['Portability','Change database engine easily','Dialect differences'],['Control / tuning','Can generate slow queries','Full control of query'],['Complex reports','Awkward','Natural']]),
    '<b>Trap:</b> an ORM does not remove SQL; it generates it. Compare using specific criteria (development speed, safety, portability, performance control) and give a judgement for the scenario.',
    {q:'<b>Compare</b> using an ORM with writing SQL directly for a web application with a simple product catalogue and an occasional complex sales report.',marks:4,
     steps:['ORM: catalogue code (create, read, update) is written as objects, faster to develop and parameterised to reduce SQL injection.','ORM can generate inefficient queries and makes complex reports awkward.','Raw SQL gives exact control and is better suited to the complex sales report with multiple joins and grouping.','Best approach: use the ORM for the simple catalogue and raw SQL for the report.'],
     criteria:[['States an advantage of ORM',1],['States an ORM limitation / SQL advantage',1],['Applies to both parts of the scenario',1],['Reaches a reasoned conclusion',1]]});

  /* ---------- 15. Collaboration ---------- */
  P('15-1','Front-end and back-end collaboration','Describe how collaborative work practices between front-end and back-end developers improve the development of a web solution',
    '<p>Front-end and back-end developers meet at an API. If they agree the shape of that data first (a contract) the front-end can build against a mock while the back-end builds the real thing, and the pieces fit together on the first try.</p>',
    function(root,H){
      var s = H.svg(root,720,280); var g = H.svgEl(s,'g'); var mode='agree', broke=false;
      var c = H.controls(root);
      var fe = H.slider(c,{label:'Front-end work',min:2,max:15,step:1,value:8,unit:'days',onInput:function(){draw();}});
      var be = H.slider(c,{label:'Back-end work',min:2,max:15,step:1,value:10,unit:'days',onInput:function(){draw();}});
      H.toggle(c,{label:'Working method',value:'agree',options:[{value:'wait',label:'Work in silos'},{value:'agree',label:'API contract + mock'}],onChange:function(v){mode=v;draw();}});
      H.toggle(c,{label:'Back-end renames a field',value:'no',options:[{value:'no',label:'No'},{value:'yes',label:'Yes, unannounced'}],onChange:function(v){broke=v==='yes';draw();}});
      var ro = H.readout(root);
      function draw(){
        H.clear(g); var f=fe.value,b=be.value;
        var sc=26;
        var total = mode==='agree'? Math.max(f,b)+1 : f+b+3;
        T(H,g,12,24,'Timeline (days)',H.colors.fg2,13,'start',700);
        if (mode==='agree'){
          R(H,g,12,36,f*sc,26,H.colors.c1,H.colors.c1+'88',4); T(H,g,18,54,'Front-end (builds against mock API)',H.colors.fg,12);
          R(H,g,12,70,b*sc,26,H.colors.c2,H.colors.c2+'88',4); T(H,g,18,88,'Back-end (builds real API to contract)',H.colors.fg,12);
          R(H,g,12+Math.max(f,b)*sc,36,sc,60,H.colors.c3,H.colors.c3+'88',4); T(H,g,12+Math.max(f,b)*sc+sc/2,70,'int.',H.colors.fg,11,'middle');
        } else {
          R(H,g,12,36,b*sc,26,H.colors.c2,H.colors.c2+'88',4); T(H,g,18,54,'Back-end builds first (front-end waits)',H.colors.fg,12);
          R(H,g,12+b*sc,70,f*sc,26,H.colors.c1,H.colors.c1+'88',4); T(H,g,18+b*sc,88,'Front-end starts',H.colors.fg,12);
          R(H,g,12+(b+f)*sc,36,sc*3,60,H.colors.bad,H.colors.bad+'66',4); T(H,g,12+(b+f)*sc+sc*1.5,70,'fix mismatches',H.colors.fg,11,'middle');
        }
        R(H,g,12,118,320,150,H.colors.c2,'#101722',8); T(H,g,24,140,'GET /api/orders/7 → JSON',H.colors.c2,12.5,'start',700);
        T(H,g,24,166,'{',H.colors.fg,13,'start',400,true); T(H,g,36,186,'"id": 7,',H.colors.fg,13,'start',400,true);
        T(H,g,36,206,broke?'"total_price": 42.5,':'"total": 42.5,',broke?H.colors.bad:H.colors.c3,13,'start',700,true); T(H,g,36,226,'"status": "paid"',H.colors.fg,13,'start',400,true); T(H,g,24,246,'}',H.colors.fg,13,'start',400,true);
        R(H,g,372,118,334,150,H.colors.c1,'#101722',8); T(H,g,384,140,'Front-end display',H.colors.c1,12.5,'start',700);
        T(H,g,384,172,'Order #7',H.colors.fg,17,'start',700);
        T(H,g,384,204,broke?'Total: $undefined':'Total: $42.50',broke?H.colors.bad:H.colors.fg,17,'start',600);
        T(H,g,384,236,broke?'Reads data.total, field no longer exists':'Reads data.total as agreed',H.colors.muted,12);
        ro.innerHTML='Delivery time: <b class="v1">'+total+' days</b> &middot; '+(mode==='agree'?'<b class="v3">parallel work</b> thanks to the agreed contract':'<b class="v2">sequential work</b> plus rework')+(broke?' &middot; <b class="v2">contract broken, UI fails</b>':'');
      }
      draw();
    },
    '<div class="eq"><span class="e">T<sub>parallel</sub> = max(<span class="v1">F</span>, <span class="v2">B</span>) + <span class="v3">I</span> &nbsp; vs &nbsp; T<sub>silo</sub> = <span class="v1">F</span> + <span class="v2">B</span> + rework</span></div><ul class="vars"><li><b class="v1">F</b> front-end days (mock API from contract)</li><li><b class="v2">B</b> back-end days</li><li><b class="v3">I</b> integration days</li><li>Practices: shared API spec (OpenAPI), daily stand-ups, code review, shared version control, agreed naming and error formats</li></ul>',
    '<b>Trap:</b> "communicate more" is too vague. Name a specific practice (API contract, shared repository, code review, stand-ups) and the improvement it causes (parallel work, fewer integration bugs).',
    {q:'<b>Describe</b> two collaborative practices that help front-end and back-end developers deliver a web solution more effectively.',marks:4,
     steps:['Agree an API contract (endpoints and JSON fields) before coding: the front-end can build against a mock while the back-end builds the real service, saving time and avoiding integration mismatches.','Use shared version control with pull-request code review: both teams see changes to shared code, defects are found early and the codebase stays consistent.'],
     criteria:[['Names a collaborative practice (e.g. API contract)',1],['Explains how it improves development',1],['Names a second distinct practice',1],['Explains its improvement',1]]});

  /* ---------- 16. PWA ---------- */
  P('16-1','Progressive web apps (PWA)','Design, develop and implement a progressive web app (PWA)',
    '<p>A PWA is a website that behaves like an installed app. A manifest describes its name and icon, HTTPS keeps it secure, and a service worker caches files so it still opens when the network drops.</p>',
    function(root,H){
      var s = H.svg(root,720,280); var g = H.svgEl(s,'g');
      var st={https:true,man:true,sw:true,online:true};
      var c = H.controls(root);
      [['https','HTTPS'],['man','Manifest'],['sw','Service worker']].forEach(function(k){ H.toggle(c,{label:k[1],value:'on',options:[{value:'off',label:'Off'},{value:'on',label:'On'}],onChange:function(v){st[k[0]]=v==='on';draw();}}); });
      H.toggle(c,{label:'Network',value:'on',options:[{value:'on',label:'Online'},{value:'off',label:'Offline'}],onChange:function(v){st.online=v==='on';draw();}});
      var ro = H.readout(root);
      function draw(){
        H.clear(g);
        R(H,g,10,10,330,260,H.colors.line2,'#141b27',14);
        var installable = st.https&&st.man&&st.sw;
        var loads = st.online || st.sw;
        if (!loads){
          T(H,g,175,120,'⚠',H.colors.bad,44,'middle');
          T(H,g,175,160,'No internet connection',H.colors.fg,15,'middle',700); T(H,g,175,184,'(page cannot load)',H.colors.muted,12.5,'middle');
        } else {
          R(H,g,22,26,306,34,H.colors.c1,H.colors.c1+'44',6); T(H,g,36,48,'Study Planner',H.colors.fg,15,'start',700);
          T(H,g,36,92,'Today: 3 tasks',H.colors.fg,15); T(H,g,36,116,st.online?'✔ synced just now':'⚠ offline: showing cached data',st.online?H.colors.good:H.colors.c5,12.5);
          if (installable) { R(H,g,36,170,150,34,H.colors.c3,H.colors.c3+'33',17); T(H,g,111,192,'⬇ Install app',H.colors.fg,13,'middle',700); }
        }
        T(H,g,365,34,'Installability checklist',H.colors.fg2,14,'start',700);
        [['Served over HTTPS',st.https],['Web app manifest (name, icons, display)',st.man],['Service worker with fetch handler',st.sw]].forEach(function(r,i){ T(H,g,370,66+i*34,r[1]?'✔':'✘',r[1]?H.colors.good:H.colors.bad,18,'start',700); T(H,g,396,66+i*34,r[0],H.colors.fg,13.5); });
        R(H,g,365,176,345,90,installable?H.colors.good:H.colors.line2,'#141b27',8);
        T(H,g,378,200,installable?'Installable: appears on the home screen':'Not installable yet',installable?H.colors.good:H.colors.bad,14,'start',700);
        T(H,g,378,224,!st.sw?'No service worker: nothing cached for offline use':st.online?'Service worker caches app shell + data':'Service worker serving from cache',H.colors.fg2,12.5);
        T(H,g,378,246,'Offline-first, push notifications, one codebase',H.colors.muted,12);
        ro.innerHTML = 'Installable: <b class="v1">'+(installable?'yes':'no')+'</b> &middot; opens when '+(st.online?'online':'offline')+': <b class="v2">'+(loads?'yes':'no')+'</b>';
      }
      draw();
    },
    '<pre class="code">// manifest.webmanifest\n{ "name": "<span class="v1">Study Planner</span>", "start_url": "/", "display": "<span class="v2">standalone</span>",\n  "icons": [{ "src": "icon-512.png", "sizes": "512x512" }] }\n// sw.js\nself.addEventListener("fetch", e =&gt;\n  e.respondWith(<span class="v3">caches.match(e.request)</span> || fetch(e.request)));</pre><ul class="vars"><li><b class="v1">manifest</b> name/icon for installation</li><li><b class="v2">display</b> app-like window</li><li><b class="v3">service worker</b> intercepts requests: cache-first gives offline use</li></ul>',
    '<b>Trap:</b> a PWA is not a native app in an app store and still needs HTTPS. Offline ability comes from the service worker and cache, not the manifest.',
    {q:'A school wants its timetable web page to work as a PWA. <b>Identify</b> the three technical requirements for installability and <b>explain</b> how one of them lets students view the timetable without a network.',marks:4,
     steps:['HTTPS, a web app manifest, and a registered service worker.','The service worker intercepts fetch requests and returns the cached timetable files/data when the network is unavailable, so the page still loads offline.'],
     criteria:[['Identifies HTTPS',1],['Identifies manifest and service worker',1],['Explains service worker intercepting requests',1],['Links to offline timetable use',1]]});

  /* ---------- 17. UI/UX & accessibility ---------- */
  P('17-1','UI/UX design, accessibility and inclusivity','Apply design, UI and UX principles of font, colour, audio, video and navigation in a PWA, with a UI that considers accessibility and inclusivity',
    '<p>Good UI is readable and predictable. Pick legible fonts at a comfortable size, make text stand out from its background, caption video and offer transcripts for audio, and keep navigation consistent so everyone, including people with disability, can find their way.</p>',
    function(root,H){
      var s = H.svg(root,720,260); var g = H.svgEl(s,'g'); var large=false;
      var c = H.controls(root);
      var fg = H.slider(c,{label:'Text grey level',min:0,max:255,step:1,value:150,onInput:function(){draw();}});
      var bg = H.slider(c,{label:'Background grey level',min:0,max:255,step:1,value:40,onInput:function(){draw();}});
      H.toggle(c,{label:'Text size',value:'n',options:[{value:'n',label:'Normal (16px)'},{value:'l',label:'Large (24px)'}],onChange:function(v){large=v==='l';draw();}});
      var ro = H.readout(root);
      function lum(v){ var c=v/255; c = c<=0.03928?c/12.92:Math.pow((c+0.055)/1.055,2.4); return c; }
      function draw(){
        H.clear(g);
        var L1=lum(fg.value), L2=lum(bg.value); var hi=Math.max(L1,L2), lo=Math.min(L1,L2);
        var ratio=(hi+0.05)/(lo+0.05);
        var aa = ratio>=(large?3:4.5), aaa = ratio>=(large?4.5:7);
        var bgc='rgb('+bg.value+','+bg.value+','+bg.value+')', fgc='rgb('+fg.value+','+fg.value+','+fg.value+')';
        R(H,g,10,10,400,240,H.colors.line2,bgc,10);
        T(H,g,28,56,'Welcome back',fgc,large?30:22,'start',700);
        T(H,g,28,100,'Your next lesson starts at 9:15am.',fgc,large?24:16);
        T(H,g,28,140,'Tap Timetable to see your classes.',fgc,large?24:16);
        T(H,g,28,230,'Sample text on your chosen background',fgc,12);
        T(H,g,440,34,'WCAG 2.x contrast',H.colors.fg2,14,'start',700);
        T(H,g,440,72,'Ratio',H.colors.muted,12.5); T(H,g,440,112,H.fmt(ratio,3)+' : 1',H.colors.fg,34,'start',700);
        [['AA',aa,large?'3:1 (large text)':'4.5:1'],['AAA',aaa,large?'4.5:1 (large text)':'7:1']].forEach(function(r,i){
          R(H,g,440,138+i*50,260,38,r[1]?H.colors.good:H.colors.bad,(r[1]?H.colors.good:H.colors.bad)+'22',8);
          T(H,g,454,162+i*50,r[0]+' '+(r[1]?'pass':'fail')+'  (needs '+r[2]+')',H.colors.fg,13.5,'start',600); });
        T(H,g,440,246,'Also: captions, alt text, focus order, no colour-only cues',H.colors.muted,11.5);
        ro.innerHTML='Contrast ratio = (<b class="v1">L<sub>1</sub></b>+0.05) / (<b class="v2">L<sub>2</sub></b>+0.05) = <b class="v3">'+H.fmt(ratio,3)+'</b> &middot; AA '+(aa?'<b class="v3">pass</b>':'<b class="v2">fail</b>');
      }
      draw();
    },
    '<div class="eq"><span class="e">contrast = <span class="frac"><span><span class="v1">L<sub>1</sub></span> + 0.05</span><span><span class="v2">L<sub>2</sub></span> + 0.05</span></span></span></div><ul class="vars"><li><b class="v1">L<sub>1</sub></b> relative luminance of the lighter colour</li><li><b class="v2">L<sub>2</sub></b> luminance of the darker colour</li><li>WCAG AA: 4.5:1 normal text, 3:1 large text; AAA: 7:1 / 4.5:1</li><li>Other principles: legible font and size, captions + transcripts, consistent navigation, alt text, keyboard focus, inclusive language and imagery</li></ul>',
    '<b>Trap:</b> accessibility is not only for blind users. Include motor (keyboard/touch targets), hearing (captions), cognitive (clear navigation) and situational needs, and do not rely on colour alone to convey meaning. Accessibility (usable by people with disability) differs from inclusivity (designing for diverse users, languages and cultures).',
    {q:'A PWA for a public library will include video tutorials and a navigation menu. <b>Explain</b> how the UI could be designed to be accessible and inclusive.',marks:5,
     steps:['Video: provide captions and a transcript so Deaf or hard-of-hearing users, and users in noisy places, can access the content; provide audio description where visuals carry meaning.','Colour and font: use high contrast (at least 4.5:1) and scalable, legible fonts so low-vision users can read the text; do not use colour alone to show status.','Navigation: use a consistent menu with clear labels, keyboard focus order and large touch targets for users with motor or cognitive difficulties.','Inclusive: plain language and a language option (lang attribute) suit diverse library users.','Each choice is linked to a specific user need.'],
     criteria:[['Describes accessible video/audio feature (captions/transcript)',1],['Describes accessible colour/font choice with reason',1],['Describes accessible navigation feature',1],['Includes an inclusivity consideration (language, culture, plain language)',1],['Links choices to specific user needs in the library context',1]]});

  /* ---------- registration (topic grouping) ---------- */
  function slice(a,b){ return pts.slice(a,b); }
  HSC.registerModule({
    subject:'software', id:'s2', title:'Programming for the web', order:2, part:2,
    topics:[
      {id:'s2b-t1', title:'Designing web applications: the web platform', iq:'Syllabus: Designing web applications', points:slice(0,5)},
      {id:'s2b-t2', title:'Designing web applications: tools and libraries', iq:'Syllabus: Designing web applications', points:slice(5,10)},
      {id:'s2b-t3', title:'Designing web applications: back-end and databases', iq:'Syllabus: Designing web applications', points:slice(10,14)},
      {id:'s2b-t4', title:'Designing web applications: collaboration, PWA and UX', iq:'Syllabus: Designing web applications', points:slice(14,17)}
    ]
  });
})();
