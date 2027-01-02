const V='fonte-v25';
const FILES=['./','index.html','manifest.webmanifest','icon-192.png','icon-512.png','leaflet/leaflet.js','leaflet/leaflet.css','leaflet/images/layers.png','leaflet/images/layers-2x.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==V&&k!=='partage').map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
  if(e.request.method==='POST'&&new URL(e.request.url).pathname.endsWith('/partage')){
    // « Partager » depuis une autre appli : on range les fichiers, puis la page les lit
    e.respondWith((async()=>{try{const f=(await e.request.formData()).getAll('fit'),c=await caches.open('partage');let i=0;for(const x of f)if(x&&x.name)await c.put('partage/'+(i++)+'/'+encodeURIComponent(x.name),new Response(x))}catch(x){}return Response.redirect('./?partage=1',303)})());return;
  }
  if(e.request.method!=='GET')return;
  const u=new URL(e.request.url);
  if(u.origin===location.origin){
    // réseau d'abord (pour les mises à jour), copie locale sinon
    e.respondWith(fetch(e.request).then(r=>{const c=r.clone();caches.open(V).then(x=>x.put(e.request,c));return r}).catch(()=>caches.match(e.request,{ignoreSearch:true}).then(r=>r||caches.match('index.html'))));
  }else if(/fonts\.(googleapis|gstatic)\.com$/.test(u.hostname)){
    e.respondWith(caches.match(e.request).then(r=>r||fetch(e.request).then(n=>{const c=n.clone();caches.open(V).then(x=>x.put(e.request,c));return n})));
  }
});
self.addEventListener('notificationclick',e=>{e.notification.close();e.waitUntil(self.clients.matchAll({type:'window'}).then(cs=>cs.length?cs[0].focus():self.clients.openWindow('./')))});
