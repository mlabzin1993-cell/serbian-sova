const C='sova-v10',F=['./','index.html','app.js','manifest.json','logo-192.png','logo-512.png','logo-maskable-512.png','lvl-a2-v2.png','lvl-b1-v2.png','ico-upload-v1.png','ico-save-v1.png','ico-all-v1.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(F))));
self.addEventListener('fetch',e=>{if(e.request.method!=='GET')return;
e.respondWith(fetch(e.request).then(r=>{if(r.ok){const x=r.clone();caches.open(C).then(c=>c.put(e.request,x))}return r}).catch(()=>caches.match(e.request,{ignoreSearch:true})))});
