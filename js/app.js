
/* ===================== APP: navigation, rendering, progress ===================== */
(function(){
  var HSC = window.HSC, H = HSC.H;
  var LS = 'hsc-visual-lab-understood-v1';
  var done = {}; try { done = JSON.parse(localStorage.getItem(LS)||'{}') || {}; } catch(e){ done = {}; }
  function save(){ HSC.store.set(LS, done); }
  var SUBJ_ORDER = ['physics','chemistry','engineering','software'].filter(function(s){return (window.HSC_SUBJECTS||['physics','chemistry','engineering','software']).indexOf(s)>-1;});
  HSC.modules.forEach(function(m){(m.topics||[]).forEach(function(t){(t.points||[]).forEach(function(p){if(p.title)p.title=p.title.replace(/&apos;/g,"'")})})}); var mods = HSC.modules.slice().sort(function(a,b){ return SUBJ_ORDER.indexOf(a.subject)-SUBJ_ORDER.indexOf(b.subject) || (a.order||0)-(b.order||0); });
  // index
  var flat = [], byId = HSC.byId;
  mods.forEach(function(m){ (m.topics||[]).forEach(function(t, ti){ t._mod = m; t._i = ti; (t.points||[]).forEach(function(p, pi){ p._mod = m; p._topic = t; p._i = pi; flat.push(p); byId[p.id] = p; }); }); });
  var topicsFlat = []; mods.forEach(function(m){ (m.topics||[]).forEach(function(t){ topicsFlat.push(t); }); });
  function modStats(m){ var n=0,d=0; (m.topics||[]).forEach(function(t){ (t.points||[]).forEach(function(p){ n++; if (done[p.id]) d++; }); }); return {n:n,d:d}; }
  function subjStats(s){ var n=0,d=0; mods.forEach(function(m){ if (m.subject===s){ var st = modStats(m); n+=st.n; d+=st.d; } }); return {n:n,d:d}; }
  var curSubj = localStorage.getItem(LS+'-subj') || 'physics'; if (SUBJ_ORDER.indexOf(curSubj)<0) curSubj = SUBJ_ORDER[0];
  var $ = function(id){ return document.getElementById(id); };
  var nav = $('nav'), view = $('view'), main = $('main');
  function strip(html){ var d = document.createElement('div'); d.innerHTML = html||''; return d.textContent||''; }
  function ring(pct, color){ var r=7, c=2*Math.PI*r; return '<svg class="ring" width="18" height="18" viewBox="0 0 18 18"><circle cx="9" cy="9" r="'+r+'" fill="none" stroke="#263247" stroke-width="2.5"/><circle cx="9" cy="9" r="'+r+'" fill="none" stroke="'+color+'" stroke-width="2.5" stroke-dasharray="'+(c*pct)+' '+c+'" transform="rotate(-90 9 9)" stroke-linecap="round"/></svg>'; }
  function esc(s){ return String(s).replace(/[&<>"]/g, function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]; }); }

  /* ---- tabs ---- */
  function renderTabs(){
    var t = $('tabs'); t.innerHTML='';
    SUBJ_ORDER.forEach(function(s){
      var st = subjStats(s), S = HSC.subjects[s];
      var b = H.el('div',{'class':'tab'+(s===curSubj?' on':'')}, t, S.short==='Eng'?'Engineering':S.short==='SE'?'Software':S.name);
      b.style.setProperty('--tc', S.color);
      H.el('span',{'class':'pct'}, b, st.d+'/'+st.n);
      b.onclick = function(){ curSubj = s; localStorage.setItem(LS+'-subj', s); renderTabs(); renderNav(); };
    });
    var all = flat.length, dn = flat.filter(function(p){return done[p.id];}).length;
    $('totalProg').textContent = dn+' / '+all+' dot points understood';
    var rg = $('brandRing'); if (rg) { var pc = all ? Math.round(dn/all*100) : 0; rg.title = dn+' / '+all+' understood. Open progress.'; rg.setAttribute('aria-label', pc+'% understood. Open progress'); rg.lastChild.textContent = pc+'%'; var fg = rg.querySelector('.fg'); fg.setAttribute('stroke-dasharray', (all ? dn/all*100 : 0)+' 100'); fg.style.opacity = dn ? 1 : 0; }
  }
  /* ---- sidebar nav ---- */
  var openMods = {}; try { openMods = JSON.parse(localStorage.getItem(LS+'-open')||'{}'); } catch(e){}
  function renderNav(){
    nav.innerHTML='';
    mods.filter(function(m){ return m.subject===curSubj; }).forEach(function(m){
      var st = modStats(m), S = HSC.subjects[m.subject];
      var md = H.el('div',{'class':'mod'+(openMods[m.id]?' open':'')}, nav);
      var mh = H.el('div',{'class':'mh'}, md, '<svg class="chev" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3"><path d="M9 6l6 6-6 6"/></svg><span class="mt">'+esc(m.title)+'</span>'+ring(st.n?st.d/st.n:0, S.color));
      mh.onclick = function(){ openMods[m.id] = !openMods[m.id]; md.classList.toggle('open'); HSC.store.set(LS+'-open', openMods); };
      var mb = H.el('div',{'class':'mb'}, md);
      (m.topics||[]).forEach(function(t){
        var iq = H.el('div',{'class':'iq'}, mb);
        var ih = H.el('div',{'class':'ih'}, iq); ih.textContent = t.title;
        ih.onclick = function(){ go(t.points[0] && t.points[0].id, true); };
        (t.points||[]).forEach(function(p){
          var dp = H.el('div',{'class':'dp'+(done[p.id]?' done':'')+(cur && cur.id===p.id?' active':''), 'data-id':p.id}, iq, '<span class="tick"></span><span>'+esc(p.title)+'</span>');
          dp.onclick = function(){ go(p.id); closeNav(); };
        });
      });
    });
  }
  function refreshNavState(){
    nav.querySelectorAll('.dp').forEach(function(d){ var id = d.getAttribute('data-id'); d.classList.toggle('done', !!done[id]); d.classList.toggle('active', !!(cur && cur.id===id)); });
    renderTabs();
    // update rings cheaply by re-rendering nav headers
    var i = 0; mods.filter(function(m){ return m.subject===curSubj; }).forEach(function(m){ var st = modStats(m); var r = nav.querySelectorAll('.mod>.mh .ring')[i++]; if (r){ var tmp = document.createElement('div'); tmp.innerHTML = ring(st.n?st.d/st.n:0, HSC.subjects[m.subject].color); r.replaceWith(tmp.firstChild); } });
  }
  function closeNav(){ document.body.classList.remove('navopen'); }
  $('menuBtn').onclick = function(){ document.body.classList.toggle('navopen'); };

  /* ---- rendering a dot point card ---- */
  function section(parent, icon, label, cls){ var s = H.el('section',{'class':'sec '+(cls||'')}, parent); H.el('h3',{'class':'lbl'}, s, label); return s; }
  var io = ('IntersectionObserver' in window) ? new IntersectionObserver(function(es){ es.forEach(function(e){ if (e.isIntersecting){ io.unobserve(e.target); initVisual(e.target); } }); }, {rootMargin:'300px'}) : null;
  function initVisual(box){
    var p = byId[box.getAttribute('data-pid')]; if (!p || box._inited) return; box._inited = true;
    var v = p.visual, X = HSC.exp && HSC.exp[p.id]; if (!v && !X) return;
    try {
      if (v && v.html) { var holder = H.el('div',null,box); holder.innerHTML = v.html; }
      if (v && typeof v.init === 'function') v.init(box, H);
      else if (typeof v === 'function') v(box, H);
    } catch(e){ HSC.reportError(e, box); }
    /* optional live experiment (js/experiments.js, keyed by point id), shown below the static visual */
    if (X) { try { X(box, H); } catch(e2){ HSC.reportError(e2, box); } }
  }
  function renderCard(p, idx, parent){
    var m = p._mod, S = HSC.subjects[m.subject], D = (HSC.detail||{})[p.id];
    var card = H.el('article',{'class':'card'+(done[p.id]?' done':''), id:'dp-'+p.id}, parent);
    card.style.setProperty('--sc', S.color);
    var h = H.el('header',{'class':'card-h'}, card);
    var hd = H.el('div',null, h);
    H.el('div',{'class':'kick'}, hd, esc(S.name)+' <i>/</i> '+esc(m.title.replace(/^Module \d+: /,''))+' <i>/</i> '+esc(p._topic.title));
    H.el('h2',null,hd).innerHTML = p.title;
    if (p.syllabus){ var sy = H.el('details',{'class':'sylbox'}, hd); H.el('summary',null,sy,'Syllabus wording'); H.el('p',{'class':'syl'}, sy).innerHTML = p.syllabus; }
    var cb = {checked:false};
    function mark(v){ if (v) done[p.id] = Date.now(); else delete done[p.id]; save(); card.classList.toggle('done', v); refreshNavState(); mk.textContent = v ? '✓ Understood' : 'Mark as understood'; mk.classList.toggle('on', v); }
    var mk = H.el('button',{'class':'ubtn mkbtn'}, h, done[p.id] ? '✓ Understood' : 'Mark as understood'); mk.classList.toggle('on', !!done[p.id]);
    mk.onclick = function(){ mark(!done[p.id]); };
    /* stepper: every dot point of this topic as one uniform button */
    var st = H.el('nav',{'class':'stepper','aria-label':'Dot points in this topic'}, card);
    p._topic.points.forEach(function(q, i){ var b = H.el('button',{'class':'step'+(q===p?' cur':'')+(done[q.id]?' dn':''), title:strip(q.title)}, st, (p._topic._i+1)+'.'+(i+1)); b.onclick = function(){ go(q.id, true); }; });
    if (p.intuition){ var s1 = section(card,'1','Overview','s-idea'); H.el('div',{'class':'intuit'}, s1).innerHTML = p.intuition; }
    if (p.visual || (HSC.exp && HSC.exp[p.id])){ var s2 = section(card,'2','Explore it','s-vis'); var box = H.el('div',{'class':'vis','data-pid':p.id}, s2); if (io) io.observe(box); else initVisual(box); }
    if (D && D.more){ var s6 = section(card,'3','In depth','s-more'); H.el('div',{'class':'more'}, s6).innerHTML = D.more; }
    if (D && D.terms && D.terms.length){ var s7 = section(card,'4','Key terms','s-terms'); var dl = H.el('dl',{'class':'terms'}, s7); D.terms.forEach(function(t){ var w = H.el('div',null,dl); H.el('dt',null,w).innerHTML = t[0]; H.el('dd',null,w).innerHTML = t[1]; }); }
    if (p.formula){ var s3 = section(card,'5','The maths','s-math'); H.el('div',{'class':'formula'}, s3).innerHTML = p.formula; }
    if (D && D.steps && D.steps.length){ var s8 = section(card,'6','How to approach it','s-steps'); var ol2 = H.el('ol',{'class':'how'}, s8); D.steps.forEach(function(x){ H.el('li',null,ol2).innerHTML = x; }); }
    if (p.trap){ var s4 = section(card,'7','Marker trap','s-trap'); H.el('div',{'class':'trap'}, s4).innerHTML = p.trap; }
    if (D && D.exam){ var s9 = section(card,'8','In the exam','s-exam'); H.el('div',{'class':'more'}, s9).innerHTML = D.exam; }
    if (p.check){
      var s5 = section(card,'9','Test yourself','s-check'); var c = p.check;
      var d = H.el('details',{'class':'qc'}, s5);
      H.el('summary',null,d,'Exam-style question <span class="marks">'+(c.marks||'')+' marks</span>');
      var qb = H.el('div',{'class':'qbody'}, d);
      H.el('div',{'class':'qtext'}, qb).innerHTML = c.q;
      var sd = H.el('details',{'class':'sol'}, qb); H.el('summary',null,sd,'Show worked solution and marking criteria');
      var sol = H.el('div',null,sd);
      if (Array.isArray(c.steps)){ var ol = H.el('ol',{'class':'steps'}, sol); c.steps.forEach(function(st){ H.el('li',null,ol).innerHTML = st; }); }
      if (c.solution){ H.el('div',null,sol).innerHTML = c.solution; }
      if (c.criteria && c.criteria.length){
        var tb = H.el('table',{'class':'crit'}, sol); tb.innerHTML = '<tr><th>Marking criteria (NESA-style)</th><th>Marks</th></tr>' + c.criteria.map(function(r){ return '<tr><td>'+r[0]+'</td><td>'+r[1]+'</td></tr>'; }).join('');
      }
      if (c.visual && typeof c.visual.init==='function'){ var vb = H.el('div',{'class':'vis',style:{marginTop:'10px'}}, sol); var once=false; sd.addEventListener('toggle', function(){ if (sd.open && !once){ once=true; try{ if (c.visual.html) vb.innerHTML=c.visual.html; c.visual.init(vb,H);}catch(e){HSC.reportError(e,vb);} } }); }
    }
    var i0 = flat.indexOf(p), ft = H.el('footer',{'class':'lfoot'}, card);
    var pb = H.el('button',{'class':'ubtn'}, ft, '← Previous'); pb.disabled = i0 <= 0; pb.onclick = function(){ if (i0>0) go(flat[i0-1].id, true); };
    H.el('span',{'class':'lcount'}, ft, (i0+1)+' of '+flat.length);
    var fb = H.el('button',{'class':'ubtn primary lnext'}, ft, done[p.id] ? 'Next dot point →' : 'Got it, next →');
    fb.onclick = function(){ if (!done[p.id]) mark(true); if (i0 < flat.length-1) go(flat[i0+1].id, true); else main.scrollTo({top:0}); };
    return card;
  }
  var cur = null, curTopic = null;
  function setCrumbs(t, p){ var m = t._mod; $('crumbs').innerHTML = esc(HSC.subjects[m.subject].name)+' › '+esc(m.title)+' › <b>'+esc(t.title)+'</b>'; }
  function renderTopic(t, focusId){
    curTopic = t; view.innerHTML=''; var m = t._mod, S = HSC.subjects[m.subject];
    view.style.setProperty('--sc', S.color);
    H.el('div',{style:{fontSize:'13px',color:S.color,fontWeight:'600',letterSpacing:'.4px'}}, view, esc(S.name)+' · '+esc(m.title));
    H.el('h1',{'class':'page ltitle'}, view).textContent = t.title;
    if (t.iq) H.el('p',{'class':'iqline'}, view).innerHTML = t.iq;
    (t.points||[]).forEach(function(p, i){ renderCard(p, i, view); });
    var ti = topicsFlat.indexOf(t), pv = topicsFlat[ti-1], nx = topicsFlat[ti+1];
    var tn = H.el('div',{'class':'topicnav'}, view);
    if (pv){ var b1 = H.el('button',null,tn,'<small>← Previous topic</small>'+esc(pv.title)); b1.onclick=function(){ go(pv.points[0].id, true); }; } else H.el('span',{style:{flex:1}},tn);
    if (nx){ var b2 = H.el('button',{'class':'nx'},tn,'<small>Next topic →</small>'+esc(nx.title)); b2.onclick=function(){ go(nx.points[0].id, true); }; }
    setCrumbs(t);
  }
  function go(pid, top){
    var p = byId[pid]; if (!p) return home();
    if (p._local){ if (window.HSCX) HSCX.showPaper([p], p.title); return; } /* past-paper question ids share the registry but are not lessons */
    if (location.hash !== '#'+pid) history.replaceState(null,'','#'+pid);
    var t = p._topic;
    if (curSubj !== p._mod.subject){ curSubj = p._mod.subject; localStorage.setItem(LS+'-subj', curSubj); renderTabs(); renderNav(); }
    if (!openMods[p._mod.id]){ openMods[p._mod.id] = true; HSC.store.set(LS+'-open', openMods); renderNav(); }
    var fresh = curTopic !== t || !document.getElementById('dp-'+pid);
    cur = p;
    if (fresh) renderTopic(t);
    view.querySelectorAll('.card').forEach(function(c){ c.classList.toggle('cur', c.id==='dp-'+pid); });
    refreshNavState();
    var el = document.getElementById('dp-'+pid);
    if (document.body.classList.contains('focus')) main.scrollTo({top:0, behavior:'auto'});
    else if (top && fresh) main.scrollTo({top:0, behavior:'auto'});
    else if (el){ main.style.scrollBehavior = fresh?'auto':'smooth'; el.scrollIntoView({block:'start'}); main.style.scrollBehavior=''; }
    if (!fresh && el){ var xb = el.querySelector('.vis'); if (xb && xb._expRestart) xb._expRestart(); } /* re-opening a lesson restarts its live experiment */
    var a = nav.querySelector('.dp.active'); if (a && a.scrollIntoViewIfNeeded) a.scrollIntoViewIfNeeded();
    $('prevBtn').disabled = flat.indexOf(p) <= 0; $('nextBtn').disabled = flat.indexOf(p) >= flat.length-1;
  }
  HSC.go = go;
  /* One dot point at a time is the only layout: the .focus class drives it (there is no toggle). */
  document.body.classList.add('focus');
  $('prevBtn').onclick = function(){ if (!cur) return; var i = flat.indexOf(cur); if (i>0) go(flat[i-1].id); };
  $('nextBtn').onclick = function(){ if (!cur){ if (flat[0]) go(flat[0].id, true); return; } var i = flat.indexOf(cur); if (i<flat.length-1) go(flat[i+1].id); };
  /* ---- home ---- */
  function home(){
    cur = null; curTopic = null; history.replaceState(null,'',location.pathname+location.search); view.innerHTML='';
    $('crumbs').innerHTML = '<b>Dashboard</b>';
    var hero = H.el('div',{'class':'hero'}, view);
    hero.innerHTML = '<h1>HSC Study Lab</h1><p>Every Year 12 dot point as a mental model first: a plain-English picture, a live diagram you can poke, the formula-sheet equation colour-mapped to the diagram, the Band 6 trap, and an exam-style quick check with marking criteria. Works fully offline. Your “understood” ticks are saved in this browser.</p>';
    var g = H.el('div',{'class':'grid'}, view);
    SUBJ_ORDER.forEach(function(s){
      var S = HSC.subjects[s], st = subjStats(s);
      var c = H.el('div',{'class':'subj'}, g); c.style.setProperty('--sc', S.color);
      H.el('h3',null,c, esc(S.name)+' <span style="float:right;font:600 13px var(--mono);color:var(--muted)">'+st.d+'/'+st.n+'</span>');
      mods.filter(function(m){return m.subject===s;}).forEach(function(m){
        var ms = modStats(m); var r = H.el('div',{'class':'mrow'}, c, '<span class="t">'+esc(m.title)+'</span><span class="bar"><i style="width:'+(ms.n?100*ms.d/ms.n:0)+'%"></i></span><span class="n">'+ms.d+'/'+ms.n+'</span>');
        r.onclick = function(){ var first = m.topics[0] && m.topics[0].points[0]; if (first) go(first.id, true); };
      });
      if (!mods.some(function(m){return m.subject===s;})) H.el('div',{style:{color:'var(--muted)'}},c,'No modules loaded.');
    });
    var hw = H.el('div',{'class':'howto'}, view);
    hw.innerHTML = '<b>How to use it</b><ol><li>Pick a subject tab and module in the sidebar, or press <code>/</code> to search any dot point, formula or trap.</li><li>Read the intuition, then drag the sliders until you can predict what the diagram will do <i>before</i> it does it.</li><li>Match each coloured symbol in the equation to the same-coloured label on the diagram.</li><li>Attempt the Quick Check on paper before opening the solution, then mark yourself against the criteria.</li><li>Tick “Mark as understood” only when you can explain it out loud without looking.</li></ol><p class="note">Physics follows the Physics Stage 6 Syllabus (2017), which is still examined for the 2027 HSC; notes flag relevant changes from the Physics 11–12 (2025) syllabus (first examined 2028). Chemistry follows the Chemistry Stage 6 Syllabus (2017). Engineering Studies follows the Stage 6 syllabus (from 2013). Formula-sheet equations match the NESA HSC formulae sheets.</p>';
    if (HSC.errors.length) H.el('div',{'class':'errbox'}, view, HSC.errors.length+' module error(s): '+HSC.errors.map(function(e){return e.message||e;}).join('; '));
    $('prevBtn').disabled = true; $('nextBtn').disabled = !flat.length;
    refreshNavState();
  }
  $('homeBtn').onclick = function(){ home(); main.scrollTo(0,0); closeNav(); };
  $('resetBtn').onclick = function(){ if (confirm('Clear all “understood” ticks?')){ done = {}; save(); if (curTopic){ var c=cur; curTopic=null; go(c?c.id:flat[0].id); } else home(); renderNav(); } };

  /* ---- search ---- */
  /* "In depth", key terms, approach steps and exam notes are searchable too (detail files are loaded before app.js) */
  function detailText(id){ var D=(HSC.detail||{})[id]; if(!D) return ''; return strip((D.more||'')+' '+(D.terms||[]).map(function(t){return t[0]+' '+t[1]}).join(' ')+' '+(D.steps||[]).join(' ')+' '+(D.exam||'')); }
  var sIndex = flat.map(function(p){ return { p:p, title:strip(p.title).toLowerCase(), body:(strip(p.syllabus)+' '+strip(p.intuition)+' '+strip(p.formula)+' '+strip(p.trap)+' '+detailText(p.id)+' '+p._topic.title+' '+p._mod.title).toLowerCase() }; });
  var sInput = $('search'), sTimer = null, preSearch = null;
  sInput.addEventListener('input', function(){ clearTimeout(sTimer); sTimer = setTimeout(doSearch, 120); });
  sInput.addEventListener('keydown', function(e){ if (e.key==='Escape'){ sInput.value=''; doSearch(); sInput.blur(); } if (e.key==='Enter'){ var f = view.querySelector('.results .r'); if (f) f.click(); } });
  document.addEventListener('keydown', function(e){ if (e.key==='/' && document.activeElement!==sInput && !/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)){ e.preventDefault(); sInput.focus(); sInput.select(); } });
  function hl(text, terms){ var s = esc(text); terms.forEach(function(t){ if (!t) return; s = s.replace(new RegExp('('+t.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+')','ig'),'<mark>$1</mark>'); }); return s; }
  function doSearch(){
    var q = sInput.value.trim().toLowerCase();
    if (!q){ if (preSearch){ var ps = preSearch; preSearch = null; curTopic = null; if (ps) go(ps); else home(); } return; }
    if (preSearch===null) preSearch = cur ? cur.id : '';
    var terms = q.split(/\s+/).filter(Boolean);
    var res = sIndex.map(function(x){ var sc = 0; for (var i=0;i<terms.length;i++){ var t = terms[i]; var inT = x.title.indexOf(t)>=0, inB = x.body.indexOf(t)>=0; if (!inT && !inB) return null; sc += inT?5:1; } return {x:x, sc:sc}; }).filter(Boolean).sort(function(a,b){ return b.sc-a.sc; }).slice(0,60);
    curTopic = null; view.innerHTML = '';
    $('crumbs').innerHTML = 'Search › <b>'+esc(q)+'</b>';
    H.el('h1',{'class':'page'}, view).textContent = res.length+' result'+(res.length===1?'':'s');
    var box = H.el('div',{'class':'results'}, view);
    res.forEach(function(r){
      var p = r.x.p, S = HSC.subjects[p._mod.subject];
      var body = strip(p.intuition); var i = body.toLowerCase().indexOf(terms[0]); var snip = i>=0 ? body.slice(Math.max(0,i-60), i+120) : body.slice(0,160);
      var d = H.el('div',{'class':'r'}, box, '<small style="color:'+S.color+'">'+esc(S.name)+' › '+esc(p._mod.title)+' › '+esc(p._topic.title)+'</small><div><b>'+hl(strip(p.title), terms)+'</b></div><small>'+hl(snip, terms)+'…</small>');
      d.onclick = function(){ preSearch = null; sInput.value=''; curTopic = null; go(p.id); closeNav(); };
    });
  }

  /* ---- boot ---- */
  renderTabs(); renderNav();
  var h0 = decodeURIComponent(location.hash.slice(1));
  if (h0 && byId[h0]) go(h0); else home();
  window.addEventListener('hashchange', function(){ var h = decodeURIComponent(location.hash.slice(1)); if (byId[h] && (!cur || cur.id!==h)) go(h); });
})();
