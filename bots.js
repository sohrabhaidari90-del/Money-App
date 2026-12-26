(()=>{
const $=id=>document.getElementById(id);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const get=async u=>{const r=await fetch(u,{signal:AbortSignal.timeout(12000)});if(!r.ok)throw 0;return r.json()};
const n=(v,d=0)=>Number(v).toLocaleString(LOC,{maximumFractionDigits:d});
const art=name=>`<img src="art/${name}.png" alt="" width="68" height="68">`;
const opener=(id,pic,title,text)=>`<button type="button" class="card botcard" id="${id}"><span class="face">${art(pic)}</span><span class="botx"><b>${title}</b><small>${text}</small></span></button>`;
$('wrates').insertAdjacentHTML('afterend',opener('opencrypto','robot','ربات خبر ارز دیجیتال','خبرهای اثرگذار بر بازار، قیمت و حال‌وهوای بازار'));
const page=(id,title,body)=>document.querySelector('main').insertAdjacentHTML('beforeend',`<div class="page" id="p-${id}" hidden><h1>${title}</h1>${body}</div>`);
page('crypto','ربات خبر ارز دیجیتال','<div class="card" id="mood"></div><div class="coins" id="coins"></div><div id="news"></div><div class="card mut">تأثیر خبر از روی کلمه‌های کلیدی حدس زده می‌شود و ممکن است اشتباه باشد. این توصیهٔ مالی نیست.</div>');
const sources=(id,list)=>$('p-'+id).insertAdjacentHTML('beforeend',`<div class="card src"><span>منبع داده</span>${list.map(([t,u])=>`<a href="${u}" target="_blank" rel="noopener" data-raw>${t}</a>`).join('')}</div>`);
sources('crypto',[['CoinDesk','https://www.coindesk.com/'],['Cointelegraph','https://cointelegraph.com/'],['Binance','https://www.binance.com/'],['Alternative.me','https://alternative.me/crypto/fear-and-greed-index/']]);
const msg=t=>`<div class="card mut">${t}</div>`;

// ارز دیجیتال
let got=0,busy=false;
function rate(a){const s=(a.title+' '+(a.description||'')).toLowerCase(),t=a.title.toLowerCase();
 const weight=Object.entries(BOTS.impact).reduce((x,[re,w])=>x+(new RegExp(re).test(s)?w:0),0),count=re=>(t.match(new RegExp(re,'g'))||[]).length,dir=count(BOTS.up)-count(BOTS.down);
 return{...a,weight,dir:Math.sign(dir)}}
async function headlines(){const all=await Promise.allSettled(BOTS.news.map(async([source,url])=>{const d=await get(BOTS.rss+encodeURIComponent(url));
  return d.items.map(a=>({title:a.title,link:a.link,description:String(a.description||'').replace(/<[^>]*>/g,' '),source,date:a.pubDate}))}));
 const ok=all.filter(r=>r.status==='fulfilled');if(!ok.length)throw 0;return ok.flatMap(r=>r.value)}
async function crypto_(){if(busy||Date.now()-got<3e5)return;busy=true;$('news').innerHTML=msg('در حال تحلیل…');$('mood').hidden=true;
 const [news,prices,fng]=await Promise.allSettled([headlines(),get('https://data-api.binance.vision/api/v3/ticker/24hr?symbols='+encodeURIComponent(JSON.stringify(BOTS.coins))),get('https://api.alternative.me/fng/')]);
 $('coins').innerHTML=prices.status==='fulfilled'?prices.value.map(c=>`<div class="card coinbox"><b data-raw>${esc(c.symbol.replace('USDT',''))}</b><span dir="ltr">$${n(c.lastPrice,2)}</span><small dir="ltr" class="${c.priceChangePercent<0?'neg':'pos'}">${c.priceChangePercent<0?'▼':'▲'} ${n(Math.abs(c.priceChangePercent),2)}%</small></div>`).join(''):'';
 const v=fng.status==='fulfilled'?Number(fng.value.data?.[0]?.value):NaN;
 if(Number.isFinite(v)){$('mood').hidden=false;$('mood').innerHTML=`<div class="between"><b>شاخص ترس و طمع</b><b>${n(v)}</b></div><div class="track"><div class="fill" style="width:${v}%"></div></div><div class="mut">${v<25?'ترس شدید':v<45?'ترس':v<56?'خنثی':v<75?'طمع':'طمع شدید'}</div>`}
 if(news.status==='fulfilled'){const list=news.value.filter(a=>a.title&&/^https:/.test(a.link)).map(rate).filter(a=>a.weight>=4).sort((a,b)=>b.weight-a.weight||new Date(b.date)-new Date(a.date)).slice(0,15);
  $('news').innerHTML=list.map(a=>`<a class="card news" href="${esc(a.link)}" target="_blank" rel="noopener"><span class="tags"><em class="${a.dir>0?'pos':a.dir<0?'neg':''}">${a.dir>0?'▲ احتمال اثر مثبت':a.dir<0?'▼ احتمال اثر منفی':'● اثر نامشخص'}</em><em>${a.weight>=7?'اهمیت بالا':'اهمیت متوسط'}</em></span><b data-raw dir="ltr">${esc(a.title)}</b><small class="mut" data-raw>${esc(a.source)}</small></a>`).join('')||msg('فعلاً خبر اثرگذاری پیدا نشد.');got=Date.now()}
 else $('news').innerHTML=msg('خبرها گرفته نشد. اینترنت را بررسی کنید و دوباره باز کنید.');
 busy=false}
$('opencrypto').onclick=()=>{go('crypto');crypto_()};
})();
