/* Offline support. App shell is precached; question images are cached when viewed or via "Download for offline use".
 * The block between GEN markers is written by tools/predeploy.js (never edit it by hand). */
/*GEN:START*/
var BUILD="551f17e6025c",SHELL=["./",
"index.html",
"css/app.css",
"css/lesson.css",
"css/orange.css",
"css/theme.css",
"data/files.json",
"data/qtext.json",
"data/meta-chemistry.js?v=551f17e6025c",
"data/meta-engineering.js?v=551f17e6025c",
"data/meta-physics.js?v=551f17e6025c",
"data/meta-software.js?v=551f17e6025c",
"js/app.js?v=551f17e6025c",
"js/core.js?v=551f17e6025c",
"js/detail/c5-part1.js?v=551f17e6025c",
"js/detail/c5-part2.js?v=551f17e6025c",
"js/detail/c6-part1.js?v=551f17e6025c",
"js/detail/c6-part2.js?v=551f17e6025c",
"js/detail/c7-part1.js?v=551f17e6025c",
"js/detail/c7-part2.js?v=551f17e6025c",
"js/detail/c8-part1.js?v=551f17e6025c",
"js/detail/c8-part2.js?v=551f17e6025c",
"js/detail/e1-part1.js?v=551f17e6025c",
"js/detail/e1-part2.js?v=551f17e6025c",
"js/detail/e2-part1.js?v=551f17e6025c",
"js/detail/e2-part2.js?v=551f17e6025c",
"js/detail/e3-part1.js?v=551f17e6025c",
"js/detail/e3-part2.js?v=551f17e6025c",
"js/detail/e4-part1.js?v=551f17e6025c",
"js/detail/e4-part2.js?v=551f17e6025c",
"js/detail/p5-part1.js?v=551f17e6025c",
"js/detail/p5-part2.js?v=551f17e6025c",
"js/detail/p6-part1.js?v=551f17e6025c",
"js/detail/p6-part2.js?v=551f17e6025c",
"js/detail/p7-part1.js?v=551f17e6025c",
"js/detail/p7-part2.js?v=551f17e6025c",
"js/detail/p8-part1.js?v=551f17e6025c",
"js/detail/p8-part2.js?v=551f17e6025c",
"js/detail/s1-part1.js?v=551f17e6025c",
"js/detail/s1-part2.js?v=551f17e6025c",
"js/detail/s2-part1.js?v=551f17e6025c",
"js/detail/s2-part2.js?v=551f17e6025c",
"js/detail/s3-part1.js?v=551f17e6025c",
"js/detail/s4-part1.js?v=551f17e6025c",
"js/detail/s4-part2.js?v=551f17e6025c",
"js/experiments.js?v=551f17e6025c",
"js/extras.js?v=551f17e6025c",
"js/features.js?v=551f17e6025c",
"js/manifest.js?v=551f17e6025c",
"js/mods/chemistry/c5.js?v=551f17e6025c",
"js/mods/chemistry/c6.js?v=551f17e6025c",
"js/mods/chemistry/c7.js?v=551f17e6025c",
"js/mods/chemistry/c8.js?v=551f17e6025c",
"js/mods/engineering/e1.js?v=551f17e6025c",
"js/mods/engineering/e2.js?v=551f17e6025c",
"js/mods/engineering/e3.js?v=551f17e6025c",
"js/mods/engineering/e4.js?v=551f17e6025c",
"js/mods/physics/p5.js?v=551f17e6025c",
"js/mods/physics/p6.js?v=551f17e6025c",
"js/mods/physics/p7.js?v=551f17e6025c",
"js/mods/physics/p8.js?v=551f17e6025c",
"js/mods/software/s1.js?v=551f17e6025c",
"js/mods/software/s2.js?v=551f17e6025c",
"js/mods/software/s3.js?v=551f17e6025c",
"js/mods/software/s4.js?v=551f17e6025c",
"js/swirl.js?v=551f17e6025c",
"js/tools.js?v=551f17e6025c"];
/*GEN:END*/
var SC='hsc-shell-'+BUILD,DC='hsc-data-v1';
var SCOPE=self.registration.scope,SHELLSET={};SHELL.forEach(function(u){SHELLSET[new URL(u,SCOPE).href]=1});
self.addEventListener('install',function(e){
  /* Strict: if any shell file cannot be fetched the install fails and the previous version keeps serving. */
  e.waitUntil(caches.open(SC).then(function(c){return Promise.all(SHELL.map(function(u){
    return fetch(new Request(u,{cache:'reload'})).then(function(r){if(!r.ok)throw new Error(u+' '+r.status);return c.put(u,r)})}))}).then(function(){return self.skipWaiting()}))});
self.addEventListener('activate',function(e){e.waitUntil(Promise.all([
  caches.keys().then(function(ks){return Promise.all(ks.filter(function(k){return k.indexOf('hsc-shell-')===0&&k!==SC}).map(function(k){return caches.delete(k)}))}),
  /* drop cached question images that are no longer in data/files.json (their URL carries a content hash) */
  caches.open(SC).then(function(c){return c.match('data/files.json')}).then(function(r){return r&&r.json()}).then(function(j){if(!j)return;var ok={};Object.keys(j).forEach(function(s){j[s].forEach(function(u){ok[new URL(u,SCOPE).href]=1})});
    return caches.open(DC).then(function(d){return d.keys().then(function(ks){return Promise.all(ks.filter(function(k){return !ok[k.url]}).map(function(k){return d.delete(k)}))})})}).catch(function(){})
]).then(function(){return self.clients.claim()}))});
self.addEventListener('fetch',function(e){
  var r=e.request;if(r.method!=='GET')return;var u=new URL(r.url);if(u.origin!==location.origin)return;
  if(u.pathname.indexOf('/data/img/')>-1){
    e.respondWith(caches.open(DC).then(function(c){return c.match(r).then(function(m){return m||fetch(r).then(function(res){if(res.ok)c.put(r,res.clone());return res})})}));return}
  /* Shell files: EXACT URL match only (query included). Never ignoreSearch: that served the previous build's JS/CSS after an update. */
  e.respondWith(caches.open(SC).then(function(c){return c.match(r).then(function(m){
    if(m)return m;
    if(r.mode==='navigate')return c.match('index.html').then(function(h){return h||fetch(r)}); /* HTML navigations only: any page URL gets the shell */
    return fetch(r)})}));
});
