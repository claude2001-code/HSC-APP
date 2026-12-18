
/* ===================== CORE: registry + helpers ===================== */
(function(){
  var NS = 'http://www.w3.org/2000/svg';
  var HSC = window.HSC = { modules: [], subjects: {
    physics:     { name:'Physics',     color:'var(--phys)', short:'Phys' },
    chemistry:   { name:'Chemistry',   color:'var(--chem)', short:'Chem' },
    engineering: { name:'Engineering Studies', color:'var(--eng)', short:'Eng' },
    software:    { name:'Software Engineering', color:'var(--soft)', short:'SE' }
  }, errors: [] };
  /* ---------- storage helper: one place for localStorage writes, caps and quota warnings ---------- */
  var ST = HSC.store = {
    WARN_BYTES: 3.5e6,   /* warn once per session above this many bytes of "hsc*" keys (browsers allow roughly 5 MB) */
    get: function(k, d){ try { var v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch(e){ return d; } },
    /* returns true only if the value was persisted. opts.cap = max serialised size in bytes for this key. */
    set: function(k, v, opts){
      var s; try { s = JSON.stringify(v); } catch(e){ return false; }
      if (opts && opts.cap && s.length > opts.cap){ ST.toast((opts.label || k) + ' is too large to save (' + Math.round(s.length/1024) + ' KB, limit ' + Math.round(opts.cap/1024) + ' KB).'); return false; }
      try { localStorage.setItem(k, s); }
      catch(e){ ST.toast('Browser storage is full, so this was not saved. Open Tools → Storage and data to free space.'); return false; }
      ST.checkQuota(); return true;
    },
    remove: function(k){ try { localStorage.removeItem(k); } catch(e){} },
    usage: function(){ var rows = [], total = 0; try { for (var i = 0; i < localStorage.length; i++){ var k = localStorage.key(i); if (k.indexOf('hsc') !== 0) continue; var n = (k.length + (localStorage.getItem(k)||'').length) * 2; rows.push({key:k, bytes:n}); total += n; } } catch(e){} rows.sort(function(a,b){ return b.bytes - a.bytes; }); return {rows:rows, total:total}; },
    _warned: false,
    checkQuota: function(){ if (ST._warned) return; if (ST.usage().total > ST.WARN_BYTES){ ST._warned = true; ST.toast('Saved data is getting large (' + (ST.usage().total/1e6).toFixed(1) + ' MB). Browsers cap it at about 5 MB. Open Tools → Storage and data to export or clear ink and imported papers.'); } },
    toast: function(msg){
      var t = document.getElementById('hscToast');
      if (!t){ t = document.createElement('div'); t.id = 'hscToast'; t.setAttribute('role','status'); t.style.cssText = 'position:fixed;left:50%;bottom:18px;transform:translateX(-50%);max-width:min(560px,92vw);background:#222;color:#fff;border:1px solid #555;border-radius:10px;padding:10px 14px;font:13px/1.4 system-ui,sans-serif;z-index:99999;box-shadow:0 6px 24px #0008'; document.body.appendChild(t); }
      t.textContent = msg; t.hidden = false; clearTimeout(ST._tt); ST._tt = setTimeout(function(){ t.hidden = true; }, 7000);
    }
  };
  HSC.byId = {}; /* the ONE lesson/question registry: built-in dot points (app.js) plus local/preloaded past-paper questions "L:<paper>:<q>" (extras.js) */
  HSC.registerModule = function(m){
    var ex = HSC.modules.filter(function(x){ return x.id===m.id; })[0];
    m._parts = [{part:m.part||1, topics:m.topics||[]}];
    if (!ex){ HSC.modules.push(m); }
    else { ex._parts = ex._parts.concat(m._parts); if ((m.part||1) < (ex.part||1)) { ex.title = m.title; ex.part = m.part; } }
    var t = ex || m; t._parts.sort(function(a,b){ return a.part-b.part; });
    t.topics = []; t._parts.forEach(function(p){ t.topics = t.topics.concat(p.topics); });
  };

  var cssv = function(n){ return getComputedStyle(document.documentElement).getPropertyValue(n).trim(); };
  var H = HSC.H = {};
  H.colors = {};
  ['bg','panel','line','line2','fg','fg2','muted','accent','accent2','c1','c2','c3','c4','c5','c6','tension','compression','good','warn','bad'].forEach(function(k){
    Object.defineProperty(H.colors, k, { get: function(){ return cssv('--'+k); }, enumerable:true });
  });
  H.colors.grid = '#223049';

  H.el = function(tag, attrs, parent, html){
    var e = document.createElement(tag);
    if (attrs) for (var k in attrs){ if (k==='style' && typeof attrs[k]==='object') Object.assign(e.style, attrs[k]); else if (k==='text') e.textContent=attrs[k]; else if (k==='html') e.innerHTML=attrs[k]; else e.setAttribute(k, attrs[k]); }
    if (html!=null) e.innerHTML = html;
    if (parent) parent.appendChild(e);
    return e;
  };
  H.svg = function(parent, w, h, attrs){
    var s = document.createElementNS(NS,'svg');
    s.setAttribute('viewBox','0 0 '+w+' '+h); s.setAttribute('width', w); s.setAttribute('height', h);
    s.style.width='100%'; s.style.height='auto'; s.style.maxHeight = (h*1.4)+'px';
    s.setAttribute('font-family','system-ui,Segoe UI,Roboto,Arial,sans-serif');
    if (attrs) for (var k in attrs) s.setAttribute(k, attrs[k]);
    var defs = document.createElementNS(NS,'defs'); s.appendChild(defs); s._defs = defs; s._markers = {};
    if (parent) parent.appendChild(s);
    return s;
  };
  H.svgEl = function(parent, tag, attrs, text){
    var e = document.createElementNS(NS, tag);
    if (attrs) for (var k in attrs) if (attrs[k]!=null) e.setAttribute(k, attrs[k]);
    if (text!=null) e.textContent = text;
    if (parent) parent.appendChild(e);
    return e;
  };
  H.clear = function(node){ while(node && node.firstChild) node.removeChild(node.firstChild); };
  var mk = 0;
  function marker(svg, color){
    var root = svg.ownerSVGElement || svg; while (root.ownerSVGElement) root = root.ownerSVGElement;
    if (!root._defs){ root._defs = document.createElementNS(NS,'defs'); root.insertBefore(root._defs, root.firstChild); root._markers={}; }
    if (root._markers[color]) return root._markers[color];
    var id = 'mk'+(++mk);
    var m = H.svgEl(root._defs,'marker',{id:id, viewBox:'0 0 10 10', refX:8.5, refY:5, markerWidth:7, markerHeight:7, orient:'auto-start-reverse', markerUnits:'userSpaceOnUse'});
    m.setAttribute('markerWidth', 10); m.setAttribute('markerHeight', 10);
    H.svgEl(m,'path',{d:'M0,0 L10,5 L0,10 z', fill:color});
    root._markers[color] = id; return id;
  }
  /* SVG arrow from (x1,y1) to (x2,y2). opts: {color,width,dash,double,label,labelColor,labelOffset} */
  H.arrow = function(parent, x1,y1,x2,y2, color, width, opts){
    opts = opts||{}; color = color || H.colors.fg; width = width||2.2;
    var id = marker(parent, color);
    var a = H.svgEl(parent,'line',{x1:x1,y1:y1,x2:x2,y2:y2,stroke:color,'stroke-width':width,'marker-end':'url(#'+id+')','stroke-linecap':'round'});
    if (opts.double) a.setAttribute('marker-start','url(#'+id+')');
    if (opts.dash) a.setAttribute('stroke-dasharray', opts.dash);
    if (opts.label){ var t = H.svgEl(parent,'text',{x:x2+(opts.dx||6), y:y2+(opts.dy||-6), fill:opts.labelColor||color,'font-size':opts.size||13,'font-weight':600}, opts.label); }
    return a;
  };
  /* canvas with HiDPI; logical size w x h, responsive width */
  H.canvas = function(parent, w, h){
    var c = document.createElement('canvas'); var dpr = Math.min(window.devicePixelRatio||1, 2);
    c.width = w*dpr; c.height = h*dpr; c.style.width='100%'; c.style.aspectRatio = w+'/'+h;
    var ctx = c.getContext('2d'); ctx.scale(dpr,dpr);
    parent.appendChild(c);
    return { canvas:c, ctx:ctx, w:w, h:h, clear:function(col){ ctx.save(); ctx.setTransform(1,0,0,1,0,0); ctx.fillStyle = col||'#0f141d'; ctx.fillRect(0,0,c.width,c.height); ctx.restore(); } };
  };
  H.ctxArrow = function(ctx, x1,y1,x2,y2, color, width, head){
    width = width||2; head = head||9; var ang = Math.atan2(y2-y1, x2-x1), len = Math.hypot(x2-x1,y2-y1);
    ctx.save(); ctx.strokeStyle = ctx.fillStyle = color; ctx.lineWidth = width; ctx.lineCap='round';
    if (len < 1){ ctx.restore(); return; }
    var hx = x2 - Math.cos(ang)*head*0.8, hy = y2 - Math.sin(ang)*head*0.8;
    ctx.beginPath(); ctx.moveTo(x1,y1); ctx.lineTo(hx,hy); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x2,y2); ctx.lineTo(x2-head*Math.cos(ang-0.42), y2-head*Math.sin(ang-0.42)); ctx.lineTo(x2-head*Math.cos(ang+0.42), y2-head*Math.sin(ang+0.42)); ctx.closePath(); ctx.fill();
    ctx.restore();
  };
  H.controls = function(root){ return H.el('div',{'class':'controls'}, root); };
  /* slider: opts {label, min, max, step, value, unit, fmt(v), color, onInput(v)} -> {input, get value(), set value(v)} */
  H.slider = function(parent, o){
    if (o.choices) return H.choice(parent, o);
    var wrap = H.el('div',{'class':'ctl'}, parent);
    var lab = H.el('label',null,wrap); lab.innerHTML = o.label;
    var inp = H.el('input',{type:'range',min:o.min,max:o.max,step:o.step||((o.max-o.min)/100),value:o.value}, wrap);
    if (o.color) inp.style.accentColor = o.color;
    var out = H.el('output',null,wrap);
    function show(){ var v = parseFloat(inp.value); out.textContent = (o.fmt? o.fmt(v) : H.fmt(v)) + (o.unit? ' '+o.unit : ''); }
    inp.addEventListener('input', function(){ show(); if (o.onInput) o.onInput(parseFloat(inp.value)); });
    show();
    var api = { input:inp, wrap:wrap, out:out };
    Object.defineProperty(api,'value',{get:function(){return parseFloat(inp.value);}, set:function(v){ inp.value=v; show(); }});
    return api;
  };
  /* discrete picker for a slider that only ever lands on named steps: opts as H.slider plus choices[] (label for min, min+1, ...). Same API: value get/set, onInput(v). */
  H.choice = function(parent, o){
    var min = o.min || 0, cur = o.value, btns = [], wrap = H.el('div',{'class':'ctl ctl-choice'}, parent);
    if (o.label){ var l = H.el('label',null,wrap); l.innerHTML = o.label; }
    var box = H.el('div',{'class':'chips',role:'group'}, wrap);
    function mark(){ btns.forEach(function(b,i){ b.className = (i+min)===cur ? 'on' : ''; b.setAttribute('aria-pressed', (i+min)===cur); }); }
    o.choices.forEach(function(t,i){ var b = H.el('button',{type:'button'}, box); b.textContent = t; b.addEventListener('click', function(){ cur = i+min; mark(); if (o.onInput) o.onInput(cur); }); btns.push(b); });
    mark();
    var api = { wrap:wrap };
    Object.defineProperty(api,'value',{get:function(){return cur;}, set:function(v){ cur = v; mark(); }});
    return api;
  };
  /* segmented toggle: opts {label, options:[{value,label}] or strings, value, onChange(v)} */
  H.toggle = function(parent, o){
    var wrap = H.el('div',{'class':'ctl', style:{flex:'0 1 auto', minWidth:'0'}}, parent);
    if (o.label){ var l = H.el('label',null,wrap); l.innerHTML = o.label; }
    var seg = H.el('div',{'class':'seg'}, wrap); var cur = o.value; var btns = [];
    (o.options||[]).forEach(function(op){
      if (typeof op !== 'object') op = {value:op, label:String(op)};
      var b = H.el('button',{type:'button'}, seg); b.innerHTML = op.label; b._v = op.value;
      if (op.value === cur) b.className='on';
      b.addEventListener('click', function(){ cur = op.value; btns.forEach(function(x){ x.className = x._v===cur?'on':''; }); if (o.onChange) o.onChange(cur); });
      btns.push(b);
    });
    var api = { wrap:wrap };
    Object.defineProperty(api,'value',{get:function(){return cur;}, set:function(v){ cur=v; btns.forEach(function(x){ x.className = x._v===cur?'on':''; }); }});
    return api;
  };
  H.button = function(parent, label, onClick){ var b = H.el('button',{type:'button','class':'btn'}, parent); b.innerHTML = label; b.addEventListener('click', onClick); return b; };
  H.readout = function(parent){ return H.el('div',{'class':'readout'}, parent); };
  H.caption = function(parent, html){ return H.el('div',{'class':'cap'}, parent, html); };
  H.legend = function(parent, items){ var d = H.el('div',{'class':'legend'}, parent); items.forEach(function(it){ var s = H.el('span',null,d); s.style.setProperty('--lc', it[1]); s.innerHTML = it[0]; }); return d; };
  /* animation loop that only runs while root is attached & on-screen. fn(t_seconds, dt_seconds) */
  H.loop = function(root, fn){
    var last = null, stopped = false, visible = true, raf = null;
    var io = ('IntersectionObserver' in window) ? new IntersectionObserver(function(es){ visible = es[0].isIntersecting; if (visible && !raf && !stopped) { last=null; raf = requestAnimationFrame(tick);} }) : null;
    if (io) io.observe(root);
    function tick(ts){
      raf = null;
      if (stopped) return;
      if (!root.isConnected){ stopped = true; if (io) io.disconnect(); return; }
      var dt = last==null ? 0 : Math.min(0.05, (ts-last)/1000); last = ts;
      try { fn(ts/1000, dt); } catch(e){ stopped = true; HSC.reportError(e, root); return; }
      if (visible) raf = requestAnimationFrame(tick);
    }
    raf = requestAnimationFrame(tick);
    return { stop:function(){ stopped = true; if (io) io.disconnect(); } };
  };
  /* number formatting: sig figs, auto scientific */
  H.fmt = function(v, sig){
    if (v==null || isNaN(v)) return '—';
    sig = sig||3; if (v===0) return '0';
    var a = Math.abs(v);
    if (a >= 1e5 || a < 1e-3){ var e = Math.floor(Math.log10(a)); var m = v/Math.pow(10,e); return m.toFixed(Math.max(0,sig-1)) + '×10' + H.sup(e); }
    var d = Math.max(0, sig - 1 - Math.floor(Math.log10(a)));
    return (+v.toFixed(Math.min(d,6))).toString();
  };
  H.sup = function(n){ var map={'-':'⁻','0':'⁰','1':'¹','2':'²','3':'³','4':'⁴','5':'⁵','6':'⁶','7':'⁷','8':'⁸','9':'⁹'}; return String(n).split('').map(function(c){return map[c]||c;}).join(''); };
  H.clamp = function(v,a,b){ return Math.max(a, Math.min(b, v)); };
  H.lerp = function(a,b,t){ return a+(b-a)*t; };
  H.map = function(v, a1,a2, b1,b2){ return b1 + (v-a1)*(b2-b1)/(a2-a1); };
  /* plot axes helper for canvas: returns transform fns. opts {x0,x1,y0,y1, pad:{l,r,t,b}, xlabel, ylabel, grid:true, xticks, yticks} */
  H.axes = function(cv, o){
    var ctx = cv.ctx, W = cv.w, Hh = cv.h, p = Object.assign({l:52,r:16,t:14,b:38}, o.pad||{});
    var X = function(x){ return p.l + (x-o.x0)/(o.x1-o.x0)*(W-p.l-p.r); };
    var Y = function(y){ return Hh-p.b - (y-o.y0)/(o.y1-o.y0)*(Hh-p.t-p.b); };
    ctx.save(); ctx.font='11px system-ui,sans-serif'; ctx.fillStyle = H.colors.muted; ctx.strokeStyle = H.colors.grid; ctx.lineWidth=1;
    var nx = o.xticks||5, ny = o.yticks||5, i;
    for (i=0;i<=nx;i++){ var xv = o.x0+(o.x1-o.x0)*i/nx, xx = X(xv); if (o.grid!==false){ctx.beginPath(); ctx.moveTo(xx,p.t); ctx.lineTo(xx,Hh-p.b); ctx.stroke();} ctx.textAlign='center'; ctx.fillText((o.xfmt||H.fmt)(xv), xx, Hh-p.b+15); }
    for (i=0;i<=ny;i++){ var yv = o.y0+(o.y1-o.y0)*i/ny, yy = Y(yv); if (o.grid!==false){ctx.beginPath(); ctx.moveTo(p.l,yy); ctx.lineTo(W-p.r,yy); ctx.stroke();} ctx.textAlign='right'; ctx.fillText((o.yfmt||H.fmt)(yv), p.l-6, yy+4); }
    ctx.strokeStyle = H.colors.line2; ctx.lineWidth=1.4; ctx.beginPath(); ctx.moveTo(p.l,p.t); ctx.lineTo(p.l,Hh-p.b); ctx.lineTo(W-p.r,Hh-p.b); ctx.stroke();
    ctx.fillStyle = H.colors.fg2; ctx.font='12px system-ui,sans-serif';
    if (o.xlabel){ ctx.textAlign='center'; ctx.fillText(o.xlabel, (p.l+W-p.r)/2, Hh-6); }
    if (o.ylabel){ ctx.save(); ctx.translate(13,(p.t+Hh-p.b)/2); ctx.rotate(-Math.PI/2); ctx.textAlign='center'; ctx.fillText(o.ylabel,0,0); ctx.restore(); }
    ctx.restore();
    return { X:X, Y:Y, pad:p, plot:function(f, color, width, x0, x1, n){ x0 = x0==null?o.x0:x0; x1 = x1==null?o.x1:x1; n=n||300; ctx.save(); ctx.beginPath(); ctx.strokeStyle=color; ctx.lineWidth=width||2; var first=true; for (var k=0;k<=n;k++){ var xv=x0+(x1-x0)*k/n, yv=f(xv); if (!isFinite(yv)){first=true;continue;} var px=X(xv), py=Y(yv); if(first){ctx.moveTo(px,py);first=false;} else ctx.lineTo(px,py);} ctx.stroke(); ctx.restore(); } };
  };
  /* SVG support symbols (AS1100 style) */
  H.pinSupport = function(g, x, y, s){ s=s||16; var c = H.colors.fg2; H.svgEl(g,'path',{d:'M'+x+','+y+' L'+(x-s*0.8)+','+(y+s)+' L'+(x+s*0.8)+','+(y+s)+' Z',fill:'none',stroke:c,'stroke-width':1.8}); H.svgEl(g,'circle',{cx:x,cy:y,r:3.5,fill:'#0f141d',stroke:c,'stroke-width':1.8}); H.svgEl(g,'line',{x1:x-s*1.1,y1:y+s,x2:x+s*1.1,y2:y+s,stroke:c,'stroke-width':1.8}); for(var i=-2;i<=2;i++) H.svgEl(g,'line',{x1:x+i*s*0.42,y1:y+s,x2:x+i*s*0.42-5,y2:y+s+6,stroke:c,'stroke-width':1.2}); };
  H.rollerSupport = function(g, x, y, s){ s=s||16; var c = H.colors.fg2; H.svgEl(g,'path',{d:'M'+x+','+y+' L'+(x-s*0.8)+','+(y+s*0.75)+' L'+(x+s*0.8)+','+(y+s*0.75)+' Z',fill:'none',stroke:c,'stroke-width':1.8}); H.svgEl(g,'circle',{cx:x,cy:y,r:3.5,fill:'#0f141d',stroke:c,'stroke-width':1.8}); H.svgEl(g,'circle',{cx:x-s*0.45,cy:y+s*0.75+4,r:4,fill:'none',stroke:c,'stroke-width':1.6}); H.svgEl(g,'circle',{cx:x+s*0.45,cy:y+s*0.75+4,r:4,fill:'none',stroke:c,'stroke-width':1.6}); H.svgEl(g,'line',{x1:x-s*1.1,y1:y+s*0.75+8,x2:x+s*1.1,y2:y+s*0.75+8,stroke:c,'stroke-width':1.8}); };
  /* AS1100 dimension line between two points with text (horizontal or vertical) */
  H.dimension = function(g, x1,y1,x2,y2, text, off){
    off = off==null?18:off; var c = H.colors.muted; var horiz = Math.abs(y2-y1) < Math.abs(x2-x1);
    var ox = horiz?0:off, oy = horiz?off:0;
    H.svgEl(g,'line',{x1:x1,y1:y1,x2:x1+ox*1.15,y2:y1+oy*1.15,stroke:c,'stroke-width':1});
    H.svgEl(g,'line',{x1:x2,y1:y2,x2:x2+ox*1.15,y2:y2+oy*1.15,stroke:c,'stroke-width':1});
    H.arrow(g, (x1+x2)/2+ox, (y1+y2)/2+oy, x1+ox, y1+oy, c, 1.1);
    H.arrow(g, (x1+x2)/2+ox, (y1+y2)/2+oy, x2+ox, y2+oy, c, 1.1);
    var t = H.svgEl(g,'text',{x:(x1+x2)/2+ox+(horiz?0:6), y:(y1+y2)/2+oy+(horiz?-4:4), fill:H.colors.fg2,'font-size':12,'text-anchor':horiz?'middle':'start'}, text);
    return t;
  };
  HSC.reportError = function(e, root){
    HSC.errors.push(e); try{ console.error(e); }catch(_){}
    if (root){ var b = document.createElement('div'); b.className='errbox'; b.textContent = 'Visual failed to load: '+(e && e.message || e); root.appendChild(b); }
  };
})();
