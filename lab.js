// ابزارهای تازهٔ ربات: نقشهٔ بازار، هشدار قیمت، مبدل، مقایسهٔ دو ارز و خرید هفتگی
(()=>{
const page=document.getElementById('p-crypto');if(!page||!window.botData)return;
const KEY='money-bot-alerts';
const load=(k,f)=>{try{return JSON.parse(localStorage.getItem(k))??f}catch{return f}},save=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch{}};
const n=(v,d=0)=>Number(v).toLocaleString(BLOC,{maximumFractionDigits:d});
const money=v=>'$'+n(v,v<10?4:v<1000?2:0);
const pct=v=>`<span dir="ltr" class="${v<0?'neg':'pos'}">${v<0?'▼':'▲'} ${n(Math.abs(v),1)}${BLANG==='en'?'%':'٪'}</span>`;
// عدد فارسی و عربی هم پذیرفته می‌شود
const num=s=>parseFloat(String(s).replace(/[۰-۹]/g,d=>'۰۱۲۳۴۵۶۷۸۹'.indexOf(d)).replace(/[٠-٩]/g,d=>'٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/[٫]/g,'.').replace(/[,،٬\s]/g,''));
const price=c=>c.shown??c.price;
const set=(el,html)=>{if(el&&el.dataset.h!==html){el.dataset.h=html;el.innerHTML=html}};
const stat=(l,v)=>`<div class="stat"><span>${l}</span><b>${v}</b></div>`;
const head=t=>`<div class="sub"><span>${t}</span></div>`;
const select=(id,label)=>`<label class="lf"><span>${label}</span><select id="${id}" data-raw></select></label>`;
const input=(id,label,value='')=>`<label class="lf"><span>${label}</span><input id="${id}" inputmode="decimal" autocomplete="off" value="${value}"></label>`;
const card=(id,body)=>{page.insertAdjacentHTML('beforeend',`<div class="card lab" id="${id}">${body}</div>`);return document.getElementById(id)};
const al=card('lab-alerts',head('هشدار قیمت تازه')+select('asym','ارز')+input('aprice','قیمت هدف (دلار)')+'<div id="anow" class="mut"></div><button type="button" class="go" data-do="add">ساختن هشدار</button>'+head('هشدارهای من')+'<div id="alist"></div><div class="mut">هشدار فقط وقتی برنامه باز است کار می‌کند.</div>');
const cv=card('lab-convert',head('تبدیل ارز دیجیتال')+input('vamount','مقدار','1')+select('vsym','ارز')+'<div id="vout"></div>');
const cp=card('lab-compare',head('دو ارز را کنار هم بگذارید')+'<div class="two2">'+select('c1','ارز اول')+select('c2','ارز دوم')+'</div><div class="seg"><button type="button" data-days="30" aria-pressed="false">۳۰ روز</button><button type="button" data-days="90" aria-pressed="true">۹۰ روز</button></div><div id="cout"></div>');
const dc=card('lab-dca',head('اگر هر هفته می‌خریدم')+select('dsym','ارز')+input('damt','هر هفته چند دلار','10')+'<div id="dout"></div>');
const heat=document.createElement('div');heat.id='heat';document.getElementById('botmenu')?.before(heat);
const $=id=>document.getElementById(id);
let days=90;
const find=s=>window.botData().coins.find(c=>c.sym===s);
function selects(){const list=window.botData().coins;if(!list.length)return;
 for(const [id,i] of [['asym',0],['vsym',0],['c1',0],['c2',1],['dsym',0]]){const el=$(id);if(el.options.length===list.length)continue;const was=el.value;el.innerHTML=list.map(c=>`<option>${c.sym}</option>`).join('');el.value=was||list[Math.min(i,list.length-1)].sym}}
// ── نقشهٔ بازار ──
function drawHeat(){const {coins,day}=window.botData();
 set(heat,coins.length?head('نقشهٔ ۲۴ ساعت')+'<div class="grid">'+coins.map((c,i)=>{const d=day(c),a=Math.min(70,22+Math.abs(d)*10);return `<button type="button" data-coin="${i}" data-open="coins" style="--c:var(--${d<0?'out':'in'});--a:${a}%"><b data-raw>${c.sym}</b>${pct(d)}</button>`}).join('')+'</div>':'')}
// ── هشدار ──
function note(a){const text=`${a.sym} ${a.up?'≥':'≤'} $${a.price}`;navigator.vibrate?.([200,100,200]);
 const d=document.createElement('button');d.type='button';d.className='alarm';d.innerHTML=`<span>🔔 ${BLANG==='en'?'Price alert':BLANG==='ps'?'د بیې خبرتیا':'هشدار قیمت'}</span><bdi data-raw dir="ltr">${text}</bdi>`;d.onclick=()=>d.remove();document.body.append(d);
 try{if(window.Notification?.permission==='granted')navigator.serviceWorker?.ready.then(r=>r.showNotification('🔔 '+text,{icon:'icon-192.png',tag:a.sym+a.price}))}catch{}}
function check(prices){const list=load(KEY,[]);let changed=false;
 for(const a of list){const p=prices[a.sym];if(!a.hit&&p>0&&(a.up?p>=a.price:p<=a.price)){a.hit=Date.now();changed=true;note(a)}}
 if(changed)save(KEY,list)}
function drawAlerts(){const c=find($('asym').value);set($('anow'),c?`<span>قیمت همین لحظه</span> <b dir="ltr">${money(price(c))}</b>`:'');
 const list=load(KEY,[]);
 set($('alist'),list.length?list.map((a,i)=>{const coin=find(a.sym),far=coin?(a.price/price(coin)-1)*100:null;return `<div class="sig"><span><bdi data-raw>${a.sym}</bdi> <bdi dir="ltr">${a.up?'≥':'≤'} ${money(a.price)}</bdi></span><em>${a.hit?'✅ <span>رسید</span>':far!=null?pct(far):''} <button type="button" data-del="${i}" aria-label="پاک کردن">✕</button></em></div>`}).join(''):'<div class="mut">هنوز هشداری نساخته‌اید.</div>')}
// ── مبدل ──
function drawConvert(){const c=find($('vsym').value),q=num($('vamount').value);if(!c||!(q>0))return set($('vout'),'<div class="mut">مقدار را بنویسید.</div>');
 const rates=load('money-rates',{}),usd=q*price(c),t=+rates.USD>0?usd*rates.USD:null,afn=t&&+rates.AFN>0?t/rates.AFN:null;
 set($('vout'),`<div class="stats">${stat('دالر',money(usd))}${t?stat('تومان',n(t)):''}${afn?stat('افغانی',n(afn)):''}${c.sym!=='BTC'&&find('BTC')?stat('به بیت‌کوین',`<bdi dir="ltr">${n(usd/price(find('BTC')),8)} BTC</bdi>`):''}</div>`+(t?'':'<div class="mut">برای تومان و افغانی، نرخ ارز را در تنظیمات وارد کنید.</div>'))}
// ── مقایسه ──
function drawCompare(){const a=find($('c1').value),b=find($('c2').value);if(!a||!b)return;
 const size=Math.min(days,a.rows.length,b.rows.length),line=c=>{const r=c.rows.slice(-size);return r.map(x=>(x.c/r[0].c-1)*100)},x=line(a),y=line(b),all=[...x,...y,0],lo=Math.min(...all),hi=Math.max(...all),Y=v=>(130-(v-lo)/(hi-lo||1)*120).toFixed(1),path=v=>v.map((p,i)=>`${i?'L':'M'}${(i/(size-1)*320).toFixed(1)} ${Y(p)}`).join('');
 const win=x.at(-1)>=y.at(-1)?a:b;
 set($('cout'),`<svg class="cmp" viewBox="0 0 320 140" preserveAspectRatio="none" dir="ltr"><path d="M0 ${Y(0)}H320" class="zero"/><path d="${path(x)}" stroke="#3b82f6"/><path d="${path(y)}" stroke="#f59f00"/></svg><div class="legend2"><span style="--c:#3b82f6"><bdi data-raw>${a.sym}</bdi> ${pct(x.at(-1))}</span><span style="--c:#f59f00"><bdi data-raw>${b.sym}</bdi> ${pct(y.at(-1))}</span></div>`+
  `<div class="stats">${stat('جلوتر در این مدت',`<bdi data-raw>${win.sym}</bdi>`)}${stat('فاصلهٔ دو ارز',pct(Math.abs(x.at(-1)-y.at(-1))))}${stat('نوسان ارز اول',`${n(a.swing,1)}`)}${stat('نوسان ارز دوم',`${n(b.swing,1)}`)}</div>`)}
// ── خرید هفتگی در گذشته ──
function drawDca(){const c=find($('dsym').value),money_=num($('damt').value);if(!c||!(money_>0))return set($('dout'),'<div class="mut">مقدار را بنویسید.</div>');
 let coins=0,paid=0;const value=[],r=c.rows;r.forEach((x,i)=>{if((r.length-1-i)%7===0){coins+=money_/x.c;paid+=money_}if(paid)value.push((coins*x.c/paid-1)*100)});
 const now=coins*price(c),lo=Math.min(0,...value),hi=Math.max(0,...value),Y=v=>(110-(v-lo)/(hi-lo||1)*100).toFixed(1);
 set($('dout'),`<div class="stats">${stat('مجموع خرید',money(paid))}${stat('ارزش امروز',money(now))}${stat('سود یا ضرر',pct((now/paid-1)*100))}${stat('مدت',`<bdi>${n(r.length)}</bdi> <span>روز</span>`)}</div><svg class="cmp" viewBox="0 0 320 120" preserveAspectRatio="none" dir="ltr"><path d="M0 ${Y(0)}H320" class="zero"/><path d="${value.map((v,i)=>`${i?'L':'M'}${(i/(value.length-1||1)*320).toFixed(1)} ${Y(v)}`).join('')}" stroke="#20c997"/></svg><div class="mut">این حساب گذشته است و دربارهٔ آینده چیزی نمی‌گوید. کارمزد حساب نشده است.</div>`)}
// زمان آخرین داده در بالای هر صفحه
function ago(){const at=window.botData().at;for(const b of page.querySelectorAll('.full>.banner')){let el=b.querySelector('.ago');if(!el){el=document.createElement('div');el.className='ago';el.innerHTML='<span></span><i><u></u></i>';b.append(el)}
 if(at){set(el.firstChild,`<span>آخرین تحلیل</span> <bdi>${new Date(at).toLocaleTimeString(BLOC,{hour:'2-digit',minute:'2-digit'})}</bdi>`);el.querySelector('u').style.width=Math.min(100,(Date.now()-at)/1200)+'%'}}}
function draw(){if(document.body.dataset.page!=='crypto'||document.hidden)return;const d=window.botData();if(!d.coins.length)return;
 selects();drawHeat();drawAlerts();drawConvert();drawCompare();drawDca();ago();check(Object.fromEntries(d.coins.map(c=>[c.sym,price(c)])))}
page.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;
 if(b.dataset.days){days=+b.dataset.days;b.parentElement.querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',x===b));drawCompare()}
 else if(b.dataset.del!=null){const list=load(KEY,[]);list.splice(+b.dataset.del,1);save(KEY,list);drawAlerts()}
 else if(b.dataset.do==='add'){const c=find($('asym').value),p=num($('aprice').value);if(!c||!(p>0))return $('aprice').focus();
  save(KEY,[...load(KEY,[]),{sym:c.sym,price:p,up:p>price(c)}].slice(-10));$('aprice').value='';drawAlerts();try{if(window.Notification?.permission==='default')Notification.requestPermission()}catch{}}});
for(const el of [al,cv,cp,dc]){el.addEventListener('input',draw);el.addEventListener('change',draw)}
// وقتی در صفحهٔ دیگری از برنامه هستید، هشدارها هر نیم دقیقه بررسی می‌شوند
setInterval(async()=>{if(document.hidden||document.body.dataset.page==='crypto')return;const want=[...new Set(load(KEY,[]).filter(a=>!a.hit).map(a=>a.sym))];if(!want.length)return;
 try{const r=await fetch('https://data-api.binance.vision/api/v3/ticker/price?symbols='+encodeURIComponent(JSON.stringify(want.map(s=>s+'USDT'))),{signal:AbortSignal.timeout(8000)});if(r.ok)check(Object.fromEntries((await r.json()).map(x=>[x.symbol.replace('USDT',''),+x.price])))}catch{}},30000);
setInterval(draw,2000);new MutationObserver(()=>{if(!heat.childElementCount)draw()}).observe(document.getElementById('coins'),{childList:true});
addEventListener('popstate',()=>setTimeout(draw,50));draw();
})();
