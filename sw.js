const C='money-v20',F=['./','index.html','pro.css','pro.js','manifest.webmanifest','icon-192.png','icon-512.png',...'bag coin usd eur purse gem wings bank card crown trophy gift'.split(' ').map(n=>'art/'+n+'.svg')];
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(F)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
// network first, so updates arrive; cache when offline
self.addEventListener('fetch',e=>{if(e.request.method!=='GET'||!e.request.url.startsWith(self.location.origin))return;
e.respondWith(fetch(e.request,{cache:'no-cache'}).then(r=>{if(r.ok){const k=r.clone();caches.open(C).then(c=>c.put(e.request,k))}return r}).catch(()=>caches.match(e.request)))});
