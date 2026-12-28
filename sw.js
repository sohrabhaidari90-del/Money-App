const C='money-v88',F=['./','index.html','pro.css','app.js','rates.js','screen.js','app.css','debts.js','work.js','wow.js','refresh.js','settings.js','extra.js','goals.js','report.js','custom.js','backup.js','fonts/notosans.woff2','fonts/naskh.woff2','fonts/shabnam.woff2','fonts/shabnam-bold.woff2','fonts/sahel.woff2','fonts/sahel-bold.woff2','fonts/inter.woff2','fonts/nunito.woff2','fonts/poppins.woff2','fonts/poppins-bold.woff2','lock.js','icons.js','start.js','glass.js','i18n.js','bots.js','full.js','lab.js','bots-config.js','art/robot.png','v2.css','fonts/vazirmatn.woff2','manifest.webmanifest','icon-192.png','icon-512.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(F.map(u=>new Request(u,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(Promise.all([self.clients.claim(),caches.keys().then(k=>Promise.all(k.filter(n=>n==='money-img'||/^money-v\d+$/.test(n)&&n!==C).map(n=>caches.delete(n))))])));
// اول حافظهٔ گوشی، تا برنامه فوری باز شود و آفلاین هم کار کند
// مهم: با هر تغییر در فایل‌ها شمارهٔ C را بالا ببرید، وگرنه نسخهٔ تازه به گوشی نمی‌رسد
self.addEventListener('fetch',e=>{
if(e.request.method!=='GET'||!e.request.url.startsWith(self.location.origin))return;
e.respondWith(caches.open(C).then(c=>c.match(e.request,{ignoreSearch:e.request.mode==='navigate'})).then(old=>old||fetch(e.request)))});
