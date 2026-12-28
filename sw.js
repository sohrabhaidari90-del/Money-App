const C='money-v78',F=['./','index.html','pro.css','app.js','rates.js','screen.js','app.css','debts.js','work.js','wow.js','refresh.js','settings.js','extra.js','goals.js','report.js','custom.js','backup.js','fonts/notosans.woff2','fonts/naskh.woff2','fonts/shabnam.woff2','fonts/shabnam-bold.woff2','fonts/sahel.woff2','fonts/sahel-bold.woff2','fonts/inter.woff2','fonts/nunito.woff2','fonts/poppins.woff2','fonts/poppins-bold.woff2','lock.js','icons.js','start.js','i18n.js','bots.js','full.js','lab.js','bots-config.js','art/robot.png','v2.css','fonts/vazirmatn.woff2','manifest.webmanifest','icon-192.png','icon-512.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(F.map(u=>new Request(u,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(Promise.all([self.clients.claim(),caches.delete('money-img')])));
// network first, so updates arrive; cache when offline
self.addEventListener('fetch',e=>{
if(e.request.method!=='GET'||!e.request.url.startsWith(self.location.origin))return;
// اگر اینترنت تا ۲٫۵ ثانیه جواب ندهد، نسخهٔ ذخیره‌شده فوراً باز می‌شود
const net=fetch(e.request,{cache:'no-cache'}).then(r=>{if(r.ok){const k=r.clone();caches.open(C).then(c=>c.put(e.request,k))}return r});
e.waitUntil(net.catch(()=>{}));
e.respondWith(caches.match(e.request).then(old=>old?Promise.race([net,new Promise(r=>setTimeout(r,2500,old))]).catch(()=>old):net))});
