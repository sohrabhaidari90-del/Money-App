const C='money-v60',F=['./','index.html','pro.css','pro.js','app.js','lock.js','icons.js','start.js','adv.js','i18n.js','v2.js','bots.js','full.js','lab.js','bots-config.js','art/robot.png','v2.css','fonts/vazirmatn.woff2','manifest.webmanifest','icon-192.png','icon-512.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(F)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
// network first, so updates arrive; cache when offline
self.addEventListener('fetch',e=>{
// عکس‌های کیف‌ها یک بار دانلود می‌شوند و بدون اینترنت هم می‌مانند
if(e.request.url.startsWith('https://upload.wikimedia.org/')){e.respondWith(caches.open('money-img').then(async c=>await c.match(e.request)||fetch(e.request).then(r=>{if(r.ok)c.put(e.request,r.clone());return r})));return}
if(e.request.method!=='GET'||!e.request.url.startsWith(self.location.origin))return;
// اگر اینترنت تا ۲٫۵ ثانیه جواب ندهد، نسخهٔ ذخیره‌شده فوراً باز می‌شود
const net=fetch(e.request,{cache:'no-cache'}).then(r=>{if(r.ok){const k=r.clone();caches.open(C).then(c=>c.put(e.request,k))}return r});
e.waitUntil(net.catch(()=>{}));
e.respondWith(caches.match(e.request).then(old=>old?Promise.race([net,new Promise(r=>setTimeout(r,2500,old))]).catch(()=>old):net))});
