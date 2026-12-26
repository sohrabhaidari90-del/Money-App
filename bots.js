(()=>{
const $=id=>document.getElementById(id);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const get=async u=>{const r=await fetch(u,{signal:AbortSignal.timeout(12000)});if(!r.ok)throw 0;return r.json()};
const n=(v,d=0)=>Number(v).toLocaleString(LOC,{maximumFractionDigits:d});
const art=name=>`<img src="art/${name}.png" alt="" width="68" height="68">`;
const opener=(id,pic,title,text)=>`<button type="button" class="card botcard" id="${id}"><span class="face">${art(pic)}</span><span class="botx"><b>${title}</b><small>${text}</small></span></button>`;
$('wrates').insertAdjacentHTML('afterend',opener('opencrypto','robot','ربات خبر ارز دیجیتال','خبرهای اثرگذار بر بازار، قیمت و حال‌وهوای بازار'));
const page=(id,title,body)=>document.querySelector('main').insertAdjacentHTML('beforeend',`<div class="page" id="p-${id}" hidden><h1>${title}</h1>${body}</div>`);
page('crypto','ربات خبر ارز دیجیتال','<button type="button" class="card" id="refresh">تازه‌سازی تحلیل</button><div id="verdict"></div><div class="card" id="mood"></div><div id="coins"></div><div id="news"></div><div class="card mut">تحلیل از روی قیمت گذشته و کلمه‌های خبر ساخته می‌شود و ممکن است اشتباه باشد. این توصیهٔ مالی نیست.</div>');
const sources=(id,list)=>$('p-'+id).insertAdjacentHTML('beforeend',`<div class="card src"><span>منبع داده</span>${list.map(([t,u])=>`<a href="${u}" target="_blank" rel="noopener" data-raw>${t}</a>`).join('')}</div>`);
sources('crypto',[['CoinDesk','https://www.coindesk.com/'],['Cointelegraph','https://cointelegraph.com/'],['Binance','https://www.binance.com/'],['Alternative.me','https://alternative.me/crypto/fear-and-greed-index/']]);
const msg=t=>`<div class="card mut">${t}</div>`;

// ارز دیجیتال
let got=0,busy=false;
const words=re=>new RegExp('\\b(?:'+re+')','g');
const stamp=d=>Date.parse(/^\d{4}-\d\d-\d\d \d/.test(d)?d.replace(' ','T')+'Z':d);
function rate(a){const t=a.title.toLowerCase(),s=t+' '+String(a.description||'').toLowerCase();
 // کلمه‌های تیتر وزن کامل دارند، متن خبر نیم
 const weight=Object.entries(BOTS.impact).reduce((x,[re,w])=>x+(words(re).test(t)?w:words(re).test(s)?w/2:0),0),
  count=re=>(t.match(words(re))||[]).length,dir=Math.sign(count(BOTS.up)-count(BOTS.down)),
  coins=Object.entries(BOTS.names).filter(([,re])=>words(re).test(t)).map(([c])=>c),
  age=Math.max(0,(Date.now()-stamp(a.date))/36e5);
 return{...a,weight,dir,coins,age,rank:weight-(Number.isFinite(age)?age/12:2)}}
async function headlines(){const all=await Promise.allSettled(BOTS.news.map(async([source,url])=>{const d=await get(BOTS.rss+encodeURIComponent(url));
  return d.items.map(a=>({title:a.title,link:a.link,description:String(a.description||'').replace(/<[^>]*>/g,' '),source,date:a.pubDate}))}));
 const ok=all.filter(r=>r.status==='fulfilled');if(!ok.length)throw 0;
 const seen=new Set();return ok.flatMap(r=>r.value).filter(a=>{const k=String(a.title).toLowerCase().replace(/[^a-z0-9]/g,'');return k&&!seen.has(k)&&seen.add(k)})}

// تحلیل قیمت از روی شمع‌های روزانه
const mean=x=>x.reduce((s,v)=>s+v,0)/x.length;
function study(k){const close=k.map(c=>+c[4]);if(close.length<30)return null;
 const price=close.at(-1),short=mean(close.slice(-7)),long=mean(close.slice(-25));
 let up=0,down=0;for(let i=1;i<close.length;i++){const d=close[i]-close[i-1],g=Math.max(d,0),l=Math.max(-d,0);
  if(i<=14){up+=g/14;down+=l/14}else{up=(up*13+g)/14;down=(down*13+l)/14}}
 const month=k.slice(-30);
 return{price,day:(price/close.at(-2)-1)*100,week:(price/close.at(-8)-1)*100,
  trend:price>short&&short>long?1:price<short&&short<long?-1:0,
  rsi:up+down?100*up/(up+down):50,
  low:Math.min(...month.map(c=>+c[3])),high:Math.max(...month.map(c=>+c[2])),
  swing:mean(k.slice(-14).map(c=>(c[2]-c[3])/c[4]*100))}}
const pct=v=>`<span dir="ltr" class="${v<0?'neg':'pos'}">${v<0?'▼':'▲'} ${n(Math.abs(v),1)}%</span>`;
const usd=v=>`<b dir="ltr">$${n(v,v<10?4:v<1000?2:0)}</b>`;
const row=(label,value)=>`<div class="between"><span class="mut">${label}</span>${value}</div>`;
function coinCard(sym,c){return `<section class="card coinbox"><div class="between"><b class="sym" data-raw>${esc(sym)}</b>${usd(c.price)}</div>`+
 row('۲۴ ساعت',pct(c.day))+row('۷ روز',pct(c.week))+
 row('روند',`<b class="${c.trend>0?'pos':c.trend<0?'neg':''}">${c.trend>0?'صعودی':c.trend<0?'نزولی':'بدون روند روشن'}</b>`)+
 row('قدرت حرکت (RSI)',`<b>${n(c.rsi)}</b>`)+
 `<div class="explain">${c.rsi>70?'خیلی سریع بالا رفته است؛ احتمال برگشت یا توقف هست.':c.rsi<30?'خیلی سریع پایین آمده است؛ احتمال برگشت یا توقف هست.':'سرعت حرکت قیمت عادی است.'}</div>`+
 row('کف ۳۰ روز',usd(c.low))+row('سقف ۳۰ روز',usd(c.high))+
 row('نوسان روزانه',`<b>${c.swing>6?'زیاد':c.swing>3?'متوسط':'کم'}</b>`)+'</section>'}
function summary(list,coins){if(!list&&!coins.length)return'';
 const good=(list||[]).filter(a=>a.dir>0),bad=(list||[]).filter(a=>a.dir<0),sum=x=>x.reduce((s,a)=>s+a.weight,0),
  rising=coins.filter(c=>c.trend>0).length,falling=coins.filter(c=>c.trend<0).length,
  news=(sum(good)-sum(bad))/(sum(good)+sum(bad)||1),trend=coins.length?(rising-falling)/coins.length:0,score=news+trend;
 return `<section class="card verdict"><div class="between"><span>جمع‌بندی بازار</span><b class="${score>.5?'pos':score<-.5?'neg':''}">${score>.5?'بیشتر مثبت':score<-.5?'بیشتر منفی':'نامشخص'}</b></div>`+
  (list?`<div class="mut">خبرها: ${n(good.length)} مثبت، ${n(bad.length)} منفی</div>`:'')+
  (coins.length?`<div class="mut">روند قیمت: ${n(rising)} صعودی، ${n(falling)} نزولی</div>`:'')+
  `<div class="explain">${score>.5?'خبرها یا روند قیمت فعلاً به سمت بالا اشاره دارند. این تضمین ادامهٔ رشد نیست.':score<-.5?'خبرها یا روند قیمت فعلاً به سمت پایین اشاره دارند. عجله نکنید.':'نشانه‌ها با هم نمی‌خوانند. صبر کردن هم یک تصمیم است.'}</div></section>`}
const ago=h=>!Number.isFinite(h)?'':h<1?'همین حالا':h<24?`${n(Math.floor(h))} ساعت پیش`:`${n(Math.floor(h/24))} روز پیش`;
const card=a=>`<a class="card news" href="${esc(a.link)}" target="_blank" rel="noopener"><span class="tags"><em class="${a.dir>0?'pos':a.dir<0?'neg':''}">${a.dir>0?'▲ احتمال اثر مثبت':a.dir<0?'▼ احتمال اثر منفی':'● اثر نامشخص'}</em><em>${a.weight>=7?'اهمیت بالا':'اهمیت متوسط'}</em>${a.coins.map(c=>`<em data-raw>${esc(c)}</em>`).join('')}</span><b data-raw dir="ltr">${esc(a.title)}</b><small class="mut"><bdi data-raw>${esc(a.source)}</bdi> · <bdi>${ago(a.age)}</bdi></small></a>`;
async function crypto_(force){if(busy||!force&&Date.now()-got<3e5)return;busy=true;
 $('news').innerHTML=msg('در حال تحلیل…');$('coins').innerHTML=$('verdict').innerHTML='';$('mood').hidden=true;
 const [news,fng,...candles]=await Promise.allSettled([headlines(),get('https://api.alternative.me/fng/'),
  ...BOTS.coins.map(s=>get('https://data-api.binance.vision/api/v3/klines?interval=1d&limit=90&symbol='+s))]);
 const coins=candles.flatMap((r,i)=>{const c=r.status==='fulfilled'&&Array.isArray(r.value)&&study(r.value);return c?[{...c,sym:BOTS.coins[i].replace('USDT','')}]:[]});
 const list=news.status==='fulfilled'?news.value.filter(a=>/^https:/.test(a.link)).map(rate).filter(a=>a.weight>=4).sort((a,b)=>b.rank-a.rank).slice(0,15):null;
 $('verdict').innerHTML=summary(list,coins);
 $('coins').innerHTML=coins.map(c=>coinCard(c.sym,c)).join('')||msg('قیمت‌ها گرفته نشد.');
 const v=fng.status==='fulfilled'?Number(fng.value.data?.[0]?.value):NaN;
 if(Number.isFinite(v)){$('mood').hidden=false;$('mood').innerHTML=`<div class="between"><b>شاخص ترس و طمع</b><b>${n(v)}</b></div><div class="track"><div class="fill" style="width:${v}%"></div></div><div class="mut">${v<25?'ترس شدید':v<45?'ترس':v<56?'خنثی':v<75?'طمع':'طمع شدید'}</div>`}
 $('news').innerHTML=list?list.map(card).join('')||msg('فعلاً خبر اثرگذاری پیدا نشد.'):msg('خبرها گرفته نشد. اینترنت را بررسی کنید و دوباره باز کنید.');
 if(list&&coins.length)got=Date.now();busy=false}
$('refresh').onclick=()=>crypto_(true);
$('opencrypto').onclick=()=>{go('crypto');crypto_()};
})();
