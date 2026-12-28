// تازه‌سازی نرم (کشیدن به پایین یا دکمه)، خبر نسخهٔ تازه، و روز و شب صفحهٔ کار
(()=>{
// ── روز و شب صفحهٔ کار ──
function look(v){document.body.dataset.wlook=v;pref('money-work-look',v);$('wlook').textContent=v==='light'?'🌙':'☀'}
look(pref('money-work-look')==='light'?'light':'dark');
$('wlook').onclick=()=>look(document.body.dataset.wlook==='light'?'dark':'light');

// ── تازه‌سازی ──
let reg=null,busy=false;
const tip=document.createElement('div');tip.id='pull';tip.setAttribute('aria-hidden','true');tip.textContent='⟳';document.body.append(tip);
async function refresh(){if(busy)return;busy=true;tip.classList.add('show','spin');tip.style.transform='';
 // معلومات دوباره از حافظهٔ گوشی خوانده می‌شود؛ فرم نیمه‌نوشته دست نمی‌خورد
 all=clean(load('money',{}).items);reloadDebts();reloadShifts();render();
 if(navigator.onLine)reg?.update().catch(()=>{});
 await new Promise(r=>setTimeout(r,200));busy=false;tip.classList.remove('show','spin');
 $('status').textContent=navigator.onLine?'✅ تازه شد':'📴 بدون اینترنت؛ معلومات شما روی گوشی تازه شد'}
document.querySelectorAll('[data-refresh]').forEach(b=>b.onclick=refresh);
let from=null,pulled=0;
addEventListener('touchstart',e=>{const t=e.target;pulled=0;
 from=scrollY<=0&&document.body.dataset.page!=='crypto'&&$('lock').hidden&&!t.closest('input,select,nav')?e.touches[0].clientY:null},{passive:true});
addEventListener('touchmove',e=>{if(from==null)return;pulled=e.touches[0].clientY-from;
 tip.classList.toggle('show',pulled>30);tip.style.transform=`translateY(${Math.max(0,Math.min(pulled/2,60))}px) rotate(${pulled*2}deg)`},{passive:true});
const end=()=>{if(from==null)return;from=null;if(pulled>110)refresh();else{tip.classList.remove('show');tip.style.transform=''}};
addEventListener('touchend',end,{passive:true});addEventListener('touchcancel',()=>{pulled=0;end()},{passive:true});

// ── نسخهٔ تازه و آفلاین ──
if('serviceWorker' in navigator){const had=!!navigator.serviceWorker.controller;
 navigator.serviceWorker.ready.then(r=>{reg=r});
 navigator.serviceWorker.addEventListener('controllerchange',()=>{if(had)toast('✨ نسخهٔ تازه آماده است','تازه کن',()=>location.reload())});
 document.addEventListener('visibilitychange',()=>{if(!document.hidden&&navigator.onLine)reg?.update().catch(()=>{})})}
const net=()=>$('offline').hidden=navigator.onLine;
addEventListener('online',net);addEventListener('offline',net);net();
})();

(()=>{let t=0;addEventListener('scroll',()=>{if(!t)document.body.classList.add('scrolling');clearTimeout(t);t=setTimeout(()=>{t=0;document.body.classList.remove('scrolling')},180)},{passive:true})})();
