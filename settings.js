// تنظیمات: نمایش هر کادر، رفتار برنامه و تنظیمات کار ساعتی
(()=>{
const FRAMES=[['خانه',[['home.hero','کارت موجودی'],['home.alert','یادآوری‌ها'],['home.month','انتخاب ماه'],['home.stats','درآمد و مصرف ماه'],['home.list','لیست ثبت‌ها و جستجو'],['home.bot','دکمهٔ ربات'],['home.work','دکمهٔ کار ساعتی']]],
 ['گزارش و قرض',[['report.budget','بودجه'],['report.insight','تحلیل ماه و اکسل'],['report.cats','دسته‌های مصرف'],['report.limits','سقف دسته‌ها'],['report.goals','هدف‌های پس‌انداز'],['report.months','نمودار شش ماه'],['debt.total','جمع قرض و طلب'],['debt.form','فرم قرض']]],
 ['نوار پایین',[['nav.report','دکمهٔ گزارش'],['nav.debt','دکمهٔ قرض']]]];
const WORK=[['کادرهای صفحهٔ کار',[['work.hero','درآمد ماه'],['work.tiles','چهار کاشی آمار'],['work.money','پول زنده'],['work.punch','شروع و ختم کار'],['work.goal','هدف ماه'],['work.paid','مزد دریافت‌شده'],['work.week','نمودار هفته'],['work.manual','ثبت دستی'],['work.list','گزارش و لیست ماه']]]];
const off=()=>new Set(load('money-frames',[]));
function apply(){const o=off();document.querySelectorAll('[data-frame]').forEach(e=>e.classList.toggle('off-frame',o.has(e.dataset.frame)))}
$('opencrypto')?.setAttribute('data-frame','home.bot');
function switches(box,groups){box.innerHTML=groups.map(([g,l])=>`<h3>${g}</h3>`+l.map(([k,n])=>`<label class="opt"><span>${n}</span><input type="checkbox" class="sw" data-f="${k}"></label>`).join('')).join('');
 const o=off();box.querySelectorAll('[data-f]').forEach(c=>{c.checked=!o.has(c.dataset.f);c.onchange=()=>{const s=off();c.checked?s.delete(c.dataset.f):s.add(c.dataset.f);save('money-frames',[...s]);apply()}})}
switches($('frames'),FRAMES);switches($('wframes'),WORK);apply();

// ── ترتیب کادرهای خانه ──
const HOME=['home.hero','home.alert','home.month','home.stats','home.list','home.bot','home.work'];
const order=()=>{const l=load('money-order',[]),o=(Array.isArray(l)?l:[]).filter(k=>HOME.includes(k));HOME.forEach((k,i)=>{if(!o.includes(k))o.splice(i,0,k)});return o};
function arrange(){const o=order(),page=$('p-home'),custom=o.join()!==HOME.join();page.classList.toggle('sorted',custom);
 for(const e of page.children)e.style.order=custom&&e.dataset.frame?o.indexOf(e.dataset.frame)+1:''}
const sorter=document.createElement('div');$('frames').after(sorter);sorter.className='card';
function drawOrder(){const names=Object.fromEntries(FRAMES[0][1]);
 sorter.innerHTML='<h3>↕️ ترتیب کادرهای خانه</h3>'+order().map(k=>`<div class="ins"><span>${names[k]}</span><span><button type="button" class="arrow" data-m="-1" data-k="${k}" aria-label="بالا">▲</button><button type="button" class="arrow" data-m="1" data-k="${k}" aria-label="پایین">▼</button></span></div>`).join('')+'<button type="button" class="link" data-reset>ترتیب اصلی</button>'}
sorter.onclick=e=>{const b=e.target.closest('button');if(!b)return;const o=order(),i=o.indexOf(b.dataset.k),j=i+Number(b.dataset.m);
 if(b.hasAttribute('data-reset'))save('money-order',[]);else if(j>=0&&j<o.length){[o[i],o[j]]=[o[j],o[i]];save('money-order',o)}drawOrder();arrange()};
drawOrder();arrange();

// ── نسخه و تازه‌سازی ──
const ver=document.createElement('section');ver.className='group';
ver.innerHTML='<h2>⬇️ نسخهٔ برنامه</h2><div class="card"><div class="ins"><span>نسخهٔ شما</span><b id="vnum">—</b></div><button type="button" id="vget"><svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 4v11M7 10.500l5 5 5-5M5 20h14"/></svg><span>دریافت آخرین نسخه</span></button></div>';
$('persist').before(ver);
$('vnum').textContent=(27.1).toLocaleString(LOC);
// معلومات شما پاک نمی‌شود؛ فقط فایل‌های ذخیره‌شدهٔ برنامه تازه می‌شوند
const upcss=document.createElement('style');upcss.textContent=`
#vget{position:relative;overflow:hidden;width:100%;margin-top:12px;min-height:52px;display:flex;align-items:center;justify-content:center;gap:10px;border-radius:16px;background:linear-gradient(135deg,#7a62d0,#56699a);color:#fff;font-weight:700;box-shadow:0 8px 20px #7a62d055;transition:transform .15s}
#vget:active{transform:scale(.97)}#vget svg{width:22px;height:22px}
#vget::after{content:"";position:absolute;inset:0;background:linear-gradient(110deg,transparent 35%,#fff5 50%,transparent 65%);transform:translateX(-100%);animation:upshine 3s ease-in-out infinite}
@keyframes upshine{55%,100%{transform:translateX(100%)}}
#upd{position:fixed;inset:0;z-index:110;display:grid;place-content:center;justify-items:center;gap:18px;background:var(--bg);color:var(--ink);text-align:center;padding:24px}
#upd .upring{width:180px;height:180px;border-radius:50%;display:grid;place-items:center;background:conic-gradient(#7a62d0 calc(var(--p)*1%),var(--line) 0)}
#upd .upring b{width:154px;height:154px;border-radius:50%;background:var(--bg);display:grid;place-content:center;font-size:38px}
@media(prefers-reduced-motion:reduce){#vget::after{display:none}}`;
document.head.append(upcss);
// فایل‌ها همه دوباره دانلود می‌شوند و فقط اگر همه رسیدند جای قبلی‌ها را می‌گیرند
async function download(){
 for(const n of await caches.keys()){if(!/^money-v\d+$/.test(n))continue;const c=await caches.open(n);
  const got=await Promise.all((await c.keys()).map(async q=>{const r=await fetch(q.url,{cache:'reload'});if(!r.ok)throw 0;return[q,r]}));
  await Promise.all(got.map(([q,r])=>c.put(q,r)))}
 await(await navigator.serviceWorker?.getRegistration())?.update()}
// درصد برای زیبایی است و در ۱۵ ثانیه پر می‌شود؛ دانلود واقعی همزمان انجام می‌شود
$('vget').onclick=async()=>{if($('upd'))return;
 const fail=()=>{$('upd')?.remove();$('status').textContent='⚠️ برای تازه‌سازی به اینترنت نیاز است.'};
 try{if(!(await fetch('sw.js?'+Date.now(),{cache:'no-store'})).ok)throw 0}catch{return fail()}
 if($('upd'))return;
 const box=document.createElement('div');box.id='upd';box.setAttribute('role','dialog');box.setAttribute('aria-label','تازه‌سازی برنامه');
 box.innerHTML='<div class="upring" style="--p:0"><b></b></div><h2></h2>';document.body.append(box);
 let state=0;download().then(()=>state=1,()=>state=-1);
 const t0=performance.now(),ring=box.firstChild,h=box.lastChild;
 const tick=setInterval(()=>{if(state<0){clearInterval(tick);return fail()}
  let p=Math.min(100,Math.floor((performance.now()-t0)/150));if(p===100&&!state)p=99;
  ring.style.setProperty('--p',p);ring.firstChild.textContent=(p/100).toLocaleString(LOC,{style:'percent'});
  h.textContent=p<30?'در حال بررسی نسخه…':p<75?'در حال دریافت فایل‌ها…':p<100?'در حال آماده‌سازی…':'✅ آماده شد';
  if(p===100){clearInterval(tick);setTimeout(()=>location.reload(),700)}},100)};

// ── رفتار برنامه ──
for(const el of document.querySelectorAll('[data-app]')){const k=el.dataset.app;el.value=pref(k)||el.options[0].value;el.onchange=()=>pref(k,el.value)}
document.addEventListener('submit',()=>{if(pref('money-buzz')==='on')navigator.vibrate?.(35)},true);
const start=pref('money-start');
if(start&&start!=='home'&&document.body.dataset.page==='home'&&performance.getEntriesByType('navigation')[0]?.type!=='reload'&&$('p-'+start))go(start);

// ── تنظیمات کار ساعتی ──
const set=()=>load('money-work-set',{});
function fill(){const s=set(),w=load('money-wage',{}),c=CUR[w.cur]?w.cur:cur;
 $('srate').value=w.rate>0?fa(w.rate,c):'';$('scur').value=c;
 for(const [id,k,d] of [['sfrom','from',''],['sto','to',''],['srest','rest',''],['sround','round','0'],['soh','oh','0'],['sox','ox','1.5'],['sfx','fx','1'],['scoins','coins','on']])$(id).value=s[k]??d}
$('srate').oninput=e=>{const c=$('scur').value,n=num(e.target.value,c);if(!/[.٫]\d?0?$/.test(e.target.value))e.target.value=n?fa(n,c):''};
$('ssave').onclick=()=>{const c=$('scur').value,rate=num($('srate').value,c);
 save('money-wage',{...load('money-wage',{}),rate,cur:c});
 save('money-work-set',{from:$('sfrom').value,to:$('sto').value,rest:num($('srest').value,'T')||'',round:$('sround').value,oh:$('soh').value,ox:$('sox').value,fx:$('sfx').value,coins:$('scoins').value});
 resetShift();render();go('work');$('status').textContent='✅ تنظیمات کار ذخیره شد'};
$('gowset').onclick=()=>{fill();go('wset')};
fill();
})();
