(()=>{
const $=id=>document.getElementById(id);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const get=async u=>{const r=await fetch(u,{signal:AbortSignal.timeout(12000)});if(!r.ok)throw 0;return r.json()};
const n=(v,d=0)=>Number(v).toLocaleString(LOC,{maximumFractionDigits:d});
const art=name=>`<img src="art/${name}.png" alt="" width="68" height="68">`;
const opener=(id,pic,title,text)=>`<button type="button" class="card botcard" id="${id}"><span class="face">${art(pic)}</span><span class="botx"><b>${title}</b><small>${text}</small></span></button>`;
$('wrates').insertAdjacentHTML('afterend',opener('openfoot','ball','ربات تحلیل فوتبال','بازی‌های پیش‌رو و احتمال برد، مساوی و باخت')+opener('opencrypto','robot','ربات خبر ارز دیجیتال','خبرهای اثرگذار بر بازار، قیمت و حال‌وهوای بازار'));
const page=(id,title,body)=>document.querySelector('main').insertAdjacentHTML('beforeend',`<div class="page" id="p-${id}" hidden><h1>${title}</h1>${body}</div>`);
page('foot','ربات تحلیل فوتبال','<div class="chips" id="leagues"></div><div id="games"></div><div class="card mut">پیش‌بینی آماری از روی گل‌های این فصل است. مصدومیت و ترکیب تیم را نمی‌داند و تضمین نیست. برای شرط‌بندی به آن تکیه نکنید.</div>');
page('crypto','ربات خبر ارز دیجیتال','<div class="card" id="mood"></div><div class="coins" id="coins"></div><div id="news"></div><div class="card mut">تأثیر خبر از روی کلمه‌های کلیدی حدس زده می‌شود و ممکن است اشتباه باشد. این توصیهٔ مالی نیست.</div>');
const sources=(id,list)=>$('p-'+id).insertAdjacentHTML('beforeend',`<div class="card src"><span>منبع داده</span>${list.map(([t,u])=>`<a href="${u}" target="_blank" rel="noopener" data-raw>${t}</a>`).join('')}</div>`);
sources('foot',[['ESPN','https://www.espn.com/soccer/']]);
sources('crypto',[['CoinDesk','https://www.coindesk.com/'],['Cointelegraph','https://cointelegraph.com/'],['Binance','https://www.binance.com/'],['Alternative.me','https://alternative.me/crypto/fear-and-greed-index/']]);
const msg=t=>`<div class="card mut">${t}</div>`;

// فوتبال: مدل پواسون از گل زده و خورده
const ESPN='https://site.api.espn.com/apis/';
let league=BOTS.leagues[0][0],ticket=0;const cache={};
const ymd=d=>d.toISOString().slice(0,10).replace(/-/g,'');
function table(json){const t={};const walk=o=>{(o.standings?.entries||[]).forEach(e=>{const s=Object.fromEntries(e.stats.map(x=>[x.name,x.value]));t[e.team.id]={p:s.gamesPlayed||0,f:s.pointsFor||0,a:s.pointsAgainst||0}});(o.children||[]).forEach(walk)};walk(json);return t}
function predict(t,h,a){const all=Object.values(t).filter(x=>x.p),avg=all.reduce((s,x)=>s+x.f,0)/all.reduce((s,x)=>s+x.p,0),H=t[h],A=t[a];
 if(!H?.p||!A?.p||!(avg>0))return null;
 const per=(g,p)=>(g+avg*5)/(p+5); // تیم کم‌بازی به میانگین نزدیک می‌شود
 const lh=per(H.f,H.p)*per(A.a,A.p)/avg*BOTS.homeBoost,la=per(A.f,A.p)*per(H.a,H.p)/avg/BOTS.homeBoost;
 const pois=l=>{const r=[Math.exp(-l)];for(let k=1;k<11;k++)r[k]=r[k-1]*l/k;return r},x=pois(lh),y=pois(la);
 let w=0,d=0,l=0,over=0,best=0,score=[0,0];x.forEach((px,i)=>y.forEach((py,j)=>{const q=px*py;i>j?w+=q:i===j?d+=q:l+=q;if(i+j>2)over+=q;if(q>best){best=q;score=[i,j]}}));
 const s=w+d+l;return{w:w/s*100,d:d/s*100,l:l/s*100,over:over/s*100,score}}
// میزبان همیشه در همان طرفی که نام تیمش است
const pair=(h,a)=>`<span class="pair"><span>${n(h)}</span><span>:</span><span>${n(a)}</span></span>`;
function game(e,t){const c=e.competitions[0].competitors,h=c.find(x=>x.homeAway==='home'),a=c.find(x=>x.homeAway==='away'),state=e.status.type.state,p=predict(t,h.team.id,a.team.id);
 const side=s=>`<div class="team" data-raw>${/^https:/.test(s.team.logo)?`<img src="${esc(s.team.logo)}" alt="">`:''}<b>${esc(s.team.displayName)}</b></div>`;
 const when=new Date(e.date).toLocaleString(DLOC()+'-u-ca-persian',{weekday:'short',day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'});
 return `<section class="card game"><div class="mut" data-raw>${state==='pre'?esc(when):esc(e.status.type.shortDetail)}</div><div class="vs">${side(h)}<strong>${state==='pre'?'–':pair(h.score,a.score)}</strong>${side(a)}</div>`+
  (p&&state==='pre'?`<div class="odds"><i style="width:${p.w}%"></i><i style="width:${p.d}%"></i><i style="width:${p.l}%"></i></div><div class="between mut"><span><span>برد میزبان</span> <b>${n(p.w)}${LANG==='en'?'%':'٪'}</b></span><span><span>مساوی</span> <b>${n(p.d)}${LANG==='en'?'%':'٪'}</b></span><span><span>برد مهمان</span> <b>${n(p.l)}${LANG==='en'?'%':'٪'}</b></span></div><div class="between mut"><span><span>نتیجهٔ محتمل</span> <b>${pair(p.score[0],p.score[1])}</b></span><span><span>بیش از ۲٫۵ گل</span> <b>${n(p.over)}${LANG==='en'?'%':'٪'}</b></span></div>`:state==='pre'?'<div class="mut">داده برای پیش‌بینی کافی نیست.</div>':'')+'</section>'}
async function football(){const id=league,me=++ticket;$('leagues').querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.l===id));
 let d=cache[id];
 if(!d||Date.now()-d.at>6e5){$('games').innerHTML=msg('در حال تحلیل…');
  try{const range=ymd(new Date())+'-'+ymd(new Date(Date.now()+BOTS.days*864e5));
   const [s,t]=await Promise.all([get(ESPN+'site/v2/sports/soccer/'+id+'/scoreboard?limit=60&dates='+range),get(ESPN+'v2/sports/soccer/'+id+'/standings').catch(()=>({}))]);
   d=cache[id]={at:Date.now(),html:(s.events||[]).slice(0,20).map(e=>game(e,table(t))).join('')||msg('در روزهای نزدیک بازی‌ای نیست.')}}
  catch{if(me===ticket)$('games').innerHTML=msg('داده گرفته نشد. اینترنت را بررسی کنید و دوباره بزنید.');return}}
 if(me===ticket)$('games').innerHTML=d.html}
$('leagues').innerHTML=BOTS.leagues.map(([k,v])=>`<button type="button" data-l="${k}">${v}</button>`).join('');
$('leagues').onclick=e=>{const b=e.target.closest('button');if(b){league=b.dataset.l;football()}};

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
$('openfoot').onclick=()=>{go('foot');football()};
$('opencrypto').onclick=()=>{go('crypto');crypto_()};
})();
