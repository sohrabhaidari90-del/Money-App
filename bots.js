(()=>{
const $=id=>document.getElementById(id);
try{localStorage.removeItem('money-bot-key');localStorage.removeItem('money-bot-mine')}catch{}
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const once=async u=>{const r=await fetch(u,{signal:AbortSignal.timeout(8000)});if(!r.ok)throw 0;return r.json()};
const get=u=>once(u).catch(()=>new Promise(r=>setTimeout(r,800)).then(()=>once(u)));
const n=(v,d=0)=>Number(v).toLocaleString(BLOC,{maximumFractionDigits:d});
const art=name=>`<img src="art/${name}.png" alt="" width="68" height="68">`;
const opener=(id,pic,title,text)=>`<button type="button" class="card botcard" id="${id}"><span class="face">${art(pic)}</span><span class="botx"><b>${title}</b><small>${text}</small></span></button>`;
$('wrates').insertAdjacentHTML('afterend',opener('opencrypto','robot','ربات خبر ارز دیجیتال','خبرهای اثرگذار بر بازار، قیمت و حال‌وهوای بازار'));
const page=(id,title,body)=>document.querySelector('main').insertAdjacentHTML('beforeend',`<div class="page" id="p-${id}" hidden><h1>${title}</h1>${body}</div>`);
page('crypto','ربات خبر ارز دیجیتال',`<div class="bhero"><span class="borb"><img src="art/robot.png" alt="" width="72" height="72"></span><div><span class="live">تحلیلگر بازار</span><small class="mut" id="when"></small></div><button type="button" id="look"></button></div><div class="between bar"><div class="seg" data-raw>${[['fa','فارسی'],['en','English'],['ps','پښتو']].map(([k,t])=>`<button type="button" data-lang="${k}" lang="${k}" aria-pressed="${k===BLANG}">${t}</button>`).join('')}</div><button type="button" id="refresh">تازه‌سازی تحلیل</button></div><div id="sync"></div><a id="binance" href="https://www.binance.com/en/trade/BTC_USDT" target="_blank" rel="noopener"><span>باز کردن اپ بایننس</span> <bdi data-raw>BTC</bdi></a><div class="card stale" id="stale" hidden></div><div id="verdict"></div><div id="botmarket"></div><div id="coins"></div><div class="card" id="mood" hidden></div><div id="news"></div><div class="card" id="botguide"></div><div class="card mut">تحلیل از روی قیمت گذشته و کلمه‌های خبر ساخته می‌شود و ممکن است اشتباه باشد. این توصیهٔ مالی نیست.</div>`);
$('p-crypto').lang=BLANG;$('p-crypto').dir=BLANG==='en'?'ltr':'rtl';
const sources=(id,list)=>$('p-'+id).insertAdjacentHTML('beforeend',`<div class="card src"><span>منبع داده</span>${list.map(([t,u])=>`<a href="${u}" target="_blank" rel="noopener" data-raw>${t}</a>`).join('')}</div>`);
sources('crypto',[['CoinDesk','https://www.coindesk.com/'],['Cointelegraph','https://cointelegraph.com/'],['Binance','https://www.binance.com/'],['Alternative.me','https://alternative.me/crypto/fear-and-greed-index/']]);
const msg=t=>`<div class="card mut">${t}</div>`;
// بخشی که تغییر نکرده دوباره ساخته نمی‌شود (بدون پرش و چشمک)
const drawn={};
const set=(id,html)=>{if(drawn[id]===html)return false;drawn[id]=html;$(id).innerHTML=html;return true};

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
async function headlines(part){const got=[],once=x=>{const seen=new Set();return x.filter(a=>{const k=String(a.title).toLowerCase().replace(/[^a-z0-9]/g,'');return k&&!seen.has(k)&&seen.add(k)})};
 const all=await Promise.allSettled(BOTS.news.map(async([source,url])=>{const d=await get(BOTS.rss+encodeURIComponent(url));
  const items=d.items.map(a=>({title:a.title,link:a.link,description:String(a.description||'').replace(/<[^>]*>/g,' '),source,date:a.pubDate}));got.push(...items);part?.(once(got));return items}));
 const ok=all.filter(r=>r.status==='fulfilled');if(!ok.length)throw 0;
 return once(ok.flatMap(r=>r.value))}

// تحلیل قیمت از روی شمع‌های روزانه
const mean=x=>x.reduce((s,v)=>s+v,0)/x.length;
const sma=(x,p)=>x.map((_,i)=>i<p-1?null:mean(x.slice(i-p+1,i+1)));
const ema=(x,p)=>{const k=2/(p+1);let e=x[0];return x.map(v=>e=v*k+e*(1-k))};
function rsiLine(close){let up=0,down=0;return close.map((v,i)=>{if(!i)return null;const d=v-close[i-1],g=Math.max(d,0),l=Math.max(-d,0);
  if(i<=14){up+=g/14;down+=l/14}else{up=(up*13+g)/14;down=(down*13+l)/14}
  return i<14?null:up+down?100*up/(up+down):50})}
function study(k){if(k.length<30)return null;
 const rows=k.map(c=>({t:+c[0],o:+c[1],h:+c[2],l:+c[3],c:+c[4],v:+c[5]})),close=rows.map(r=>r.c),
  short=sma(close,7),long=sma(close,25),rsi=rsiLine(close),fast=ema(close,12),slow=ema(close,26),
  macd=close.map((_,i)=>fast[i]-slow[i]),signal=ema(macd,9),price=close.at(-1),month=rows.slice(-30);
 return{rows,short,long,rsiAll:rsi,hist:macd.map((v,i)=>v-signal[i]),price,day:(price/close.at(-2)-1)*100,week:(price/close.at(-8)-1)*100,
  trend:price>short.at(-1)&&short.at(-1)>long.at(-1)?1:price<short.at(-1)&&short.at(-1)<long.at(-1)?-1:0,
  rsi:rsi.at(-1),low:Math.min(...month.map(r=>r.l)),high:Math.max(...month.map(r=>r.h)),
  swing:mean(rows.slice(-14).map(r=>(r.h-r.l)/r.c*100))}}

// نمودارها
const bands=close=>close.map((_,i)=>{if(i<19)return null;const w=close.slice(i-19,i+1),m=mean(w),d=Math.sqrt(mean(w.map(v=>(v-m)**2)));return[m+2*d,m-2*d]});
function signals(c){const close=c.rows.map(r=>r.c),p=c.price,b=bands(close).at(-1),s=c.short.at(-1),l=c.long.at(-1);
 return[['RSI',c.rsi>70?-1:c.rsi<30?1:0],['MACD',Math.sign(c.hist.at(-1))],['قیمت و میانگین ۷ روز',Math.sign(p-s)],['قیمت و میانگین ۲۵ روز',Math.sign(p-l)],['ترتیب دو میانگین',Math.sign(s-l)],['باند بولینگر',p>b[0]?-1:p<b[1]?1:0]]}
function signalBox(c){const all=signals(c),count=v=>all.filter(x=>x[1]===v).length;
 return `<div class="sub"><span>نشانه‌های فنی</span></div><div class="votes"><b class="pos"><big>${n(count(1))}</big><span>مثبت</span></b><b><big>${n(count(0))}</big><span>خنثی</span></b><b class="neg"><big>${n(count(-1))}</big><span>منفی</span></b></div>`+
  all.map(([name,v])=>`<div class="sig"><span>${name}</span><em class="${v>0?'pos':v<0?'neg':''}">${v>0?'مثبت':v<0?'منفی':'خنثی'}</em></div>`).join('')}
const big=v=>v>=1e12?`${n(v/1e12,2)} <span>تریلیون دلار</span>`:v>=1e9?`${n(v/1e9,1)} <span>میلیارد دلار</span>`:`${n(v/1e6,1)} <span>میلیون دلار</span>`;
const box=(label,value)=>`<div class="stat"><span>${label}</span><b>${value}</b></div>`;
const toman=v=>{let r=0;try{r=+JSON.parse(localStorage.getItem('money-rates'))?.USD}catch{}return r>0?`${n(v*r)} <span>تومان</span>`:''};
let amount='100',day={},world=null;
const digits=s=>Number(String(s).replace(/[۰-۹]/g,d=>'۰۱۲۳۴۵۶۷۸۹'.indexOf(d)).replace(/[٠-٩]/g,d=>'٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/[^0-9.]/g,''))||0;
function drawMarket(){const rank=[...coins].sort((a,b)=>b.week-a.week),top=Math.max(...rank.map(c=>Math.abs(c.week)),1);
 set('botmarket',(world?`<section class="card"><div class="sub"><span>کل بازار ارز دیجیتال</span></div><div class="stats">${box('ارزش کل بازار',big(world.total_market_cap.usd))}${box('تغییر ۲۴ ساعت',pct(world.market_cap_change_percentage_24h_usd))}${box('سهم بیت‌کوین',n(world.market_cap_percentage.btc,1)+(BLANG==='en'?'%':'٪'))}${box('معاملهٔ ۲۴ ساعت',big(world.total_volume.usd))}</div></section>`:'')+
 (rank.length?`<section class="card"><div class="sub"><span>مقایسهٔ ۷ روز</span></div>${rank.map(c=>`<div class="perf"><b data-raw>${esc(c.sym)}</b><i><u style="width:${Math.abs(c.week)/top*100}%;background:${c.week<0?RED:GREEN}"></u></i>${pct(c.week)}</div>`).join('')}</section>`:''))}
// همبستگی تغییرهای روزانه با بیت‌کوین، بیشترین ریزش و حجم
function extras(c){const moves=x=>{const r=x.rows.slice(-31);return r.slice(1).map((v,i)=>v.c/r[i].c-1)},btc=coins.find(x=>x.sym==='BTC');
 let link=null;if(btc&&c!==btc){const a=moves(c),b=moves(btc),m=Math.min(a.length,b.length),ma=mean(a),mb=mean(b);let top=0,x=0,y=0;for(let i=0;i<m;i++){top+=(a[i]-ma)*(b[i]-mb);x+=(a[i]-ma)**2;y+=(b[i]-mb)**2}if(x&&y)link=Math.round(top/Math.sqrt(x*y)*100)}
 let peak=0,fall=0;for(const r of c.rows.slice(-90)){peak=Math.max(peak,r.c);fall=Math.min(fall,r.c/peak-1)}
 const done=c.rows.slice(-22,-1),volume=done.length>1?(done.at(-1).v/mean(done.slice(0,-1).map(r=>r.v))-1)*100:null;
 return box('بیشترین ریزش ۹۰ روز',pct(fall*100))+box('فاصله از میانگین ۲۵ روز',pct((c.price/c.long.at(-1)-1)*100))+(volume!=null&&Number.isFinite(volume)?box('حجم دیروز نسبت به معمول',pct(volume)):'')+(link!=null?box('همراهی با بیت‌کوین',`<bdi dir="ltr">${n(link)}${BLANG==='en'?'%':'٪'}</bdi>`):'')}
function details(c){const d=day[c.sym],all=c.rows.slice(-90),low=Math.min(...all.map(r=>r.l)),high=Math.max(...all.map(r=>r.h)),at=Math.min(100,Math.max(0,((c.shown??c.price)-low)/(high-low||1)*100)),
  back=k=>c.rows.length>k?pct((c.price/c.rows.at(-1-k).c-1)*100):'–',t=toman(c.shown??c.price);
 return `<div class="part" data-p="chart"><div class="sub"><span>جزئیات بیشتر</span></div><div class="stats">${d?box('بیشترین ۲۴ ساعت',money(+d.highPrice))+box('کمترین ۲۴ ساعت',money(+d.lowPrice))+box('معاملهٔ ۲۴ ساعت',big(+d.quoteVolume))+box('تعداد معامله‌ها',n(d.count)):''}${box('۳۰ روز',back(30))}${box('۹۰ روز',back(90))}${box('فاصله از سقف ۹۰ روز',pct(((c.shown??c.price)/high-1)*100))}${t?box('قیمت به تومان',t):''}${extras(c)}</div>`+
  `<div class="mut">جای قیمت بین کف و سقف ۹۰ روز</div><div class="range" dir="ltr"><u style="left:${at}%"></u></div><div class="between mut" dir="ltr"><span>${money(low)}</span><span>${money(high)}</span></div><div id="botdepth"></div></div>`+
  `<div class="part" data-p="hold"><div class="sub"><span>دارایی من</span></div><label class="mut" for="botqty">چقدر از این ارز دارم:</label><input id="botqty" inputmode="decimal" value="${esc(holds[c.sym]?.[0]??'')}"><label class="mut" for="botbuy">قیمت خرید هر واحد (دلار):</label><input id="botbuy" inputmode="decimal" value="${esc(holds[c.sym]?.[1]??'')}"><div id="bothold"></div></div>`+
  `<div class="part" data-p="risk"><div class="sub"><span>ماشین‌حساب ریسک</span></div><label class="mut" for="botamount">اگر این مقدار دلار بخرم:</label><input id="botamount" inputmode="decimal" value="${esc(amount)}"><div id="botcalc"></div></div>`}
function calc(){const c=coins[pick],el=$('botcalc');if(!c||!el)return;const a=digits(amount),p=c.shown??c.price,
  line=(label,change)=>`<div class="sig"><span>${label}</span><em class="${change<0?'neg':'pos'}" dir="ltr">${change<0?'−':'+'}$${n(Math.abs(a*change),2)}</em></div>`;
 el.innerHTML=`<div class="sig"><span>مقدار ارزی که می‌گیرید</span><em dir="ltr">${n(a/p,6)} <span data-raw>${esc(c.sym)}</span></em></div>`+line('اگر ۱۰٪ پایین بیاید',-.1)+line('اگر ۳۰٪ پایین بیاید',-.3)+line('اگر به کف ۳۰ روز برسد',Math.min(c.low,p)/p-1)+line('اگر به سقف ۳۰ روز برسد',Math.max(c.high,p)/p-1)}
let holds={};try{holds=JSON.parse(localStorage.getItem('money-bot-hold'))||{}}catch{}
function hold(){const c=coins[pick],el=$('bothold');if(!c||!el)return;let value=0,cost=0;
 const line=(label,v,p)=>`<div class="sig"><span>${label}</span><em class="${p<0?'neg':'pos'}" dir="ltr">${v}</em></div>`,signed=v=>`${v<0?'−':'+'}$${n(Math.abs(v),2)}`;
 for(const k of coins){const h=holds[k.sym],q=h&&digits(h[0]),buy=h&&digits(h[1]);if(q>0&&buy>0){value+=q*(k.shown??k.price);cost+=q*buy}}
 const h=holds[c.sym],q=h&&digits(h[0]),buy=h&&digits(h[1]),now=c.shown??c.price;
 el.innerHTML=(q>0&&buy>0?line('ارزش امروز',`$${n(q*now,2)}`,0)+line('سود یا ضرر',signed(q*(now-buy)),now-buy)+line('درصد',pct((now/buy-1)*100),now-buy):'')+
  (cost>0?line('سود یا ضرر همهٔ ارزها',signed(value-cost),value-cost):'')}
const books={};
async function depth(){const c=coins[pick];if(!c)return;const sym=c.sym;
 try{if(!books[sym]||Date.now()-books[sym].at>30000){const d=await get('https://data-api.binance.vision/api/v3/depth?limit=100&symbol='+sym+'USDT'),sum=x=>x.reduce((s,[p,q])=>s+p*q,0),b=sum(d.bids),s=sum(d.asks);if(!(b+s>0))return;books[sym]={at:Date.now(),buy:b/(b+s)*100}}
  const el=$('botdepth'),v=books[sym].buy;if(!el||coins[pick]?.sym!==sym)return;
  el.innerHTML=`<div class="sub"><span>سفارش‌های همین لحظه</span></div><div class="press"><u style="width:${v}%"></u></div><div class="between mut"><span><span>خریداران</span> <b class="pos">${n(v)}${BLANG==='en'?'%':'٪'}</b></span><span><span>فروشندگان</span> <b class="neg">${n(100-v)}${BLANG==='en'?'%':'٪'}</b></span></div>`}catch{}}
const guide=[['RSI چیست؟','سرعت بالا یا پایین رفتن قیمت را از ۰ تا ۱۰۰ نشان می‌دهد. بالای ۷۰ یعنی تند بالا رفته و زیر ۳۰ یعنی تند پایین آمده.'],['MACD چیست؟','دو میانگین قیمت را مقایسه می‌کند تا ببیند فشار خرید بیشتر است یا فشار فروش.'],['شمع‌ها چه می‌گویند؟','هر شمع یک روز است. سبز یعنی قیمت آخر روز بالاتر از اول روز بوده و سرخ یعنی پایین‌تر.'],['باند بولینگر چیست؟','محدودهٔ عادی حرکت قیمت است. بیرون رفتن از آن یعنی حرکت غیرعادی بوده است.'],['چند قانون ایمنی','با پول قرضی یا پول خرج خانه وارد بازار نشوید. رمز و کد تأیید خود را به هیچ‌کس ندهید. هر کس سود تضمینی وعده بدهد، احتمالاً کلاهبردار است.']];
const dayOf=c=>{const v=parseFloat(day[c.sym]?.priceChangePercent);return Number.isFinite(v)?v:c.day};
// در اندروید اپ بایننس باز می‌شود؛ اگر نصب نباشد، سایت آن
const android=/Android/i.test(navigator.userAgent);
const binanceLink=sym=>{const path=`www.binance.com/en/trade/${sym}_USDT`;return android?`intent://app.binance.com/markets/markets#Intent;scheme=bnc;package=com.binance.dev;S.browser_fallback_url=${encodeURIComponent('https://'+path)};end`:'https://'+path};
const money=v=>'$'+n(v,v<10?4:v<1000?2:0);
const pct=v=>`<span dir="ltr" class="${v<0?'neg':'pos'}">${v<0?'▼':'▲'} ${n(Math.abs(v),1)}%</span>`;
const GREEN='#2ee6a6',RED='#ff5d7a',GOLD='#ffc44d',BLUE='#5aa9ff';
const scale=(min,max,top,bottom)=>v=>bottom-(v-min)/(max-min||1)*(bottom-top);
const path=(values,x,y)=>{let pen=false;return values.map((v,i)=>{if(v==null){pen=false;return''}const c=(pen?'L':'M')+x(i).toFixed(1)+' '+y(v).toFixed(1);pen=true;return c}).join('')};
function spark(values,color){const x=i=>i*100/(values.length-1),y=scale(Math.min(...values),Math.max(...values),2,26);
 return `<svg viewBox="0 0 100 28" preserveAspectRatio="none" class="spark" aria-hidden="true"><path d="${path(values,x,y)}" fill="none" stroke="${color}" stroke-width="1.8" vector-effect="non-scaling-stroke"/></svg>`}
function gauge(value,color){const a=Math.PI*(1-value/100),x=100+64*Math.cos(a),y=100-64*Math.sin(a),
  arc=(from,to,c)=>{const p=v=>`${100+80*Math.cos(Math.PI*(1-v/100))} ${100-80*Math.sin(Math.PI*(1-v/100))}`;return `<path d="M${p(from)}A80 80 0 0 1 ${p(to)}" fill="none" stroke="${c}" stroke-width="14"/>`};
 return `<svg viewBox="0 0 200 112" class="gauge" aria-hidden="true">${arc(0,32,RED)}${arc(34,66,GOLD)}${arc(68,100,GREEN)}<line class="needle" x1="100" y1="100" x2="${x}" y2="${y}" stroke="${color}" stroke-width="4" stroke-linecap="round"/><circle cx="100" cy="100" r="7" fill="${color}"/></svg>`}
const W=340;
function chart(c,days,kind,showBands){const from=c.rows.length-Math.min(days,c.rows.length),rows=c.rows.slice(from),cut=a=>a.slice(from),step=(W-8)/rows.length,x=i=>4+step*(i+.5),
  bb=cut(bands(c.rows.map(r=>r.c))),min=Math.min(...rows.map(r=>r.l),...(showBands?bb.filter(Boolean).map(v=>v[1]):[])),max=Math.max(...rows.map(r=>r.h),...(showBands?bb.filter(Boolean).map(v=>v[0]):[])),y=scale(min,max,8,168),vol=Math.max(...rows.map(r=>r.v))||1,w=Math.max(1,step*.65);
 let svg=`<svg viewBox="0 0 ${W} 214" class="chart" id="price" direction="ltr">`+
  [0,.25,.5,.75,1].map(f=>{const v=min+(max-min)*f;return `<line x1="0" x2="${W}" y1="${y(v)}" y2="${y(v)}" class="grid"/><text x="${W-2}" y="${y(v)-2}" text-anchor="end">${money(v)}</text>`}).join('')+
  rows.map((r,i)=>`<rect x="${x(i)-w/2}" y="${212-r.v/vol*36}" width="${w}" height="${r.v/vol*36}" fill="${r.c>=r.o?GREEN:RED}" opacity=".35"/>`).join('');
 if(kind==='line'){const d=path(rows.map(r=>r.c),x,y);svg+=`<defs><linearGradient id="fade" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${BLUE}" stop-opacity=".45"/><stop offset="1" stop-color="${BLUE}" stop-opacity="0"/></linearGradient></defs><path d="${d}L${x(rows.length-1)} 172L${x(0)} 172Z" fill="url(#fade)"/><path d="${d}" fill="none" stroke="${BLUE}" stroke-width="2.2" class="draw" pathLength="1"/>`}
 else svg+=rows.map((r,i)=>{const col=r.c>=r.o?GREEN:RED;return `<line x1="${x(i)}" x2="${x(i)}" y1="${y(r.h)}" y2="${y(r.l)}" stroke="${col}"/><rect x="${x(i)-w/2}" y="${y(Math.max(r.o,r.c))}" width="${w}" height="${Math.max(1,Math.abs(y(r.o)-y(r.c)))}" fill="${col}"/>`}).join('');
 const ma=(a,col)=>`<path d="${path(cut(a).map(v=>v==null?null:Math.min(max,Math.max(min,v))),x,y)}" fill="none" stroke="${col}" stroke-width="1.3" class="draw" pathLength="1"/>`;
 if(showBands)svg+=[0,1].map(j=>`<path d="${path(bb.map(v=>v&&v[j]),x,y)}" fill="none" stroke="#7fe3ff" stroke-width="1" stroke-dasharray="4 3"/>`).join('');
 // کف و سقف ۳۰ روز
 svg+=[[c.high,RED],[c.low,GREEN]].map(([v,col])=>`<line x1="0" x2="${W}" y1="${y(v)}" y2="${y(v)}" stroke="${col}" stroke-dasharray="2 4" opacity=".6"/>`).join('');
 svg+=ma(c.short,GOLD)+ma(c.long,'#c58bff')+`<line id="cross" x1="0" x2="0" y1="0" y2="214" hidden/></svg>`;
 const rsi=cut(c.rsiAll),ry=scale(0,100,4,56),hist=cut(c.hist),hm=Math.max(...hist.map(Math.abs))||1;
 const under=`<div class="sub"><span>RSI</span><b>${n(c.rsi)}</b></div><svg viewBox="0 0 ${W} 60" class="chart" direction="ltr"><rect x="0" width="${W}" y="${ry(70)}" height="${ry(30)-ry(70)}" fill="#ffffff0a"/>`+
  [30,70].map(v=>`<line x1="0" x2="${W}" y1="${ry(v)}" y2="${ry(v)}" class="grid"/><text x="${W-2}" y="${ry(v)-2}" text-anchor="end">${n(v)}</text>`).join('')+
  `<path d="${path(rsi,x,ry)}" fill="none" stroke="${BLUE}" stroke-width="1.6" class="draw" pathLength="1"/></svg>`+
  `<div class="sub"><span>MACD</span><b class="${hist.at(-1)<0?'neg':'pos'}">${hist.at(-1)<0?'فشار فروش':'فشار خرید'}</b></div><svg viewBox="0 0 ${W} 50" class="chart" direction="ltr">`+
  hist.map((v,i)=>`<rect x="${x(i)-w/2}" y="${v>0?25-v/hm*23:25}" width="${w}" height="${Math.abs(v)/hm*23}" fill="${v>0?GREEN:RED}"/>`).join('')+'</svg>';
 return{svg,under,rows,x,step}}

let coins=[],list=null,fear=[],pick=0,days=30,kind='candle',band=0,filter=0,updated='';
const chips=(name,now,items)=>`<div class="seg" data-seg="${name}">${items.map(([v,t])=>`<button type="button" data-v="${v}" aria-pressed="${v===now}">${t}</button>`).join('')}</div>`;
// ── جمع‌بندی بازار ──
const clamp=v=>Math.max(-1,Math.min(1,v));
// چهار عاملی که فقط از قیمت‌ها حساب می‌شوند، در روز دلخواه (۰ یعنی امروز)
function priceParts(back){const at=coins.map(c=>({c,i:c.rows.length-1-back})).filter(x=>x.i>=26);if(!at.length)return null;
 const close=(x,k=0)=>x.c.rows[x.i-k].c,avg=f=>mean(at.map(f));
 return{trend:avg(x=>{const p=close(x),s=x.c.short[x.i],l=x.c.long[x.i];return p>s&&s>l?1:p<s&&s<l?-1:0}),
  momentum:clamp(avg(x=>(close(x)/close(x,7)-1)*100)/10),
  breadth:avg(x=>Math.sign(back?close(x)-close(x,1):dayOf(x.c))),
  macd:avg(x=>Math.sign(x.c.hist[x.i])),
  rsi:clamp((avg(x=>x.c.rsiAll[x.i])-50)/20)}}
const WEIGHTS={trend:25,momentum:20,breadth:15,macd:10,rsi:10,news:20};
function scoreOf(parts){let sum=0,all=0;for(const k in parts){sum+=parts[k]*WEIGHTS[k];all+=WEIGHTS[k]}return all?Math.round(50+50*sum/all):50}
const labelOf=s=>s>=65?'مثبت':s>=56?'کمی مثبت':s>44?'خنثی':s>35?'کمی منفی':'منفی';
const tone=s=>s>=56?'pos':s<=44?'neg':'';
// خبر تازه اثر بیشتری از خبر کهنه دارد
function newsPart(){if(!list?.length)return null;let good=0,bad=0,all=0;for(const a of list){const w=a.weight*(Number.isFinite(a.age)?Math.max(.2,1-a.age/72):.5);all+=w;if(a.dir>0)good+=w;else if(a.dir<0)bad+=w}return(good-bad)/(all+6)}
function summary(){const price=priceParts(0),news=newsPart();if(!price&&news==null)return null;
 const parts={...price};if(news!=null)parts.news=news;const score=scoreOf(parts),way=score>=56?1:score<=44?-1:0,
  agree=Object.values(parts).filter(v=>way?Math.sign(v)===way&&Math.abs(v)>.1:Math.abs(v)<=.25).length;
 return{score,parts,agree,of:Object.keys(parts).length,label:labelOf(score)}}
// امتیاز هر ارز، فقط از قیمت خودش
const coinScore=c=>scoreOf({trend:c.trend,momentum:clamp(c.week/10),breadth:Math.sign(dayOf(c)),macd:Math.sign(c.hist.at(-1)),rsi:clamp((c.rsi-50)/20)});
const NAMES={trend:['روند قیمت','قیمت نسبت به میانگین ۷ و ۲۵ روز'],momentum:['شتاب هفته','تغییر قیمت در ۷ روز'],breadth:['پهنای بازار','چند ارز امروز بالا رفته‌اند'],macd:['فشار خرید و فروش','از روی MACD'],rsi:['قدرت حرکت','از روی RSI'],news:['حال خبرها','خبرهای تازه اثر بیشتری دارند']};
function factor(k,v){const w=Math.abs(v)*50;return `<div class="factor"><div class="between"><b>${NAMES[k][0]}</b><em class="${v>.1?'pos':v<-.1?'neg':''}">${v>.1?'مثبت':v<-.1?'منفی':'خنثی'}</em></div><i dir="ltr"><u style="left:${v<0?50-w:50}%;width:${Math.max(1,w)}%;background:${v>.1?GREEN:v<-.1?RED:GOLD}"></u></i><small class="mut">${NAMES[k][1]}</small></div>`}
const head=t=>`<div class="sub"><span>${t}</span></div>`;
function drawVerdict(){const s=summary();if(!s){set('verdict','');return}
 const past=[...Array(30)].map((_,i)=>priceParts(29-i)).filter(Boolean).map(scoreOf),
  then=k=>past.length>k?past.at(-1-k):null,
  rank=coins.map((c,i)=>({c,i,v:coinScore(c)})).sort((a,b)=>b.v-a.v),
  up=coins.filter(c=>dayOf(c)>0).length,swing=coins.length?mean(coins.map(c=>c.swing)):null,
  top=(list||[]).slice(0,3),good=(list||[]).filter(a=>a.dir>0).length,bad=(list||[]).filter(a=>a.dir<0).length;
 set('verdict',`<section class="card verdict">${head('امتیاز بازار')}${gauge(Math.min(98,Math.max(2,s.score)),'currentColor')}<strong class="${tone(s.score)}"><span dir="ltr">${n(s.score)}</span> · <span>${s.label}</span></strong>`+
  `<div class="stats">${box('نشانه‌های هم‌جهت',`<bdi dir="ltr">${n(s.agree)} / ${n(s.of)}</bdi>`)}${swing!=null?box('نوسان بازار',swing>6?'زیاد':swing>3?'متوسط':'کم'):''}${coins.length?box('امروز رو به بالا',`<bdi dir="ltr">${n(up)} / ${n(coins.length)}</bdi>`):''}${fear.length?box('ترس و طمع',`${n(fear.at(-1))} · <span>${moodName(fear.at(-1))}</span>`):''}${then(1)!=null?box('دیروز (فقط قیمت)',n(then(1))):''}${then(7)!=null?box('هفتهٔ پیش (فقط قیمت)',n(then(7))):''}</div>`+
  `<div class="explain">${s.score>=56?'خبرها یا روند قیمت فعلاً به سمت بالا اشاره دارند. این تضمین ادامهٔ رشد نیست.':s.score<=44?'خبرها یا روند قیمت فعلاً به سمت پایین اشاره دارند. عجله نکنید.':'نشانه‌ها با هم نمی‌خوانند. صبر کردن هم یک تصمیم است.'}</div>`+
  head('این امتیاز از کجا آمد؟')+Object.entries(s.parts).map(([k,v])=>factor(k,v)).join('')+
  (past.length>1?head('۳۰ روز گذشته')+spark(past,BLUE)+`<div class="mut">این نمودار فقط از قیمت‌ها حساب شده است، بدون خبرها.</div>`:'')+
  (rank.length?head('رتبهٔ ارزها')+`<div class="mut">برای دیدن تحلیل کامل، روی ارز بزنید.</div>`+rank.map(({c,i,v})=>`<button type="button" class="rank" data-coin="${i}" data-goto="coins"><b data-raw>${esc(c.sym)}</b><span><small>۲۴ ساعت</small>${pct(dayOf(c))}</span><span><small>۷ روز</small>${pct(c.week)}</span><span><small>RSI</small>${n(c.rsi)}</span><em class="${tone(v)}">${n(v)}</em></button>`).join(''):'')+
  (top.length?head('مهم‌ترین خبرها')+`<div class="mut">خبرها: ${n(good)} مثبت، ${n(bad)} منفی</div>`+top.map(card).join(''):'')+
  `<div class="mut note2">این امتیاز فقط خلاصهٔ داده‌ها است؛ پیش‌بینی یا توصیهٔ خرید و فروش نیست.</div></section>`)}
function drawCoins(){if(!coins.length){set('coins',msg('قیمت‌ها گرفته نشد.'));return}
 const scrolled=$('coins').querySelector('.tiles')?.scrollLeft||0;
 pick=Math.min(pick,coins.length-1);const c=coins[pick];
 $('binance').href=binanceLink(c.sym);$('binance').querySelector('bdi').textContent=c.sym;
 const g=chart(c,days,kind,band),
  stat=(label,value)=>`<div class="stat"><span>${label}</span>${value}</div>`;
 if(!set('coins',`<div class="tiles">${coins.map((k,i)=>`<button type="button" class="tile" data-coin="${i}" aria-pressed="${i===pick}"><b data-raw>${esc(k.sym)}</b><span data-chg="${esc(k.sym)}">${pct(dayOf(k))}</span><small dir="ltr" data-live="${esc(k.sym)}">${money(k.shown??k.price)}</small>${spark(k.rows.slice(-30).map(r=>r.c),k.week<0?RED:GREEN)}</button>`).join('')}</div>`+
  `<section class="card pro"><div class="seg picks" data-raw>${coins.map((k,i)=>`<button type="button" data-coin="${i}" aria-pressed="${i===pick}">${esc(k.sym)}</button>`).join('')}</div><div class="between"><b class="sym" data-raw>${esc(c.sym)} / USDT</b><b class="big" dir="ltr" data-live="${esc(c.sym)}">${money(c.shown??c.price)}</b></div>`+
  `<div class="between">${chips('days',days,[[30,'۳۰ روز'],[90,'۹۰ روز']])}${chips('kind',kind,[['candle','شمعی'],['line','خطی']])}${chips('band',band,[[0,'بدون باند'],[1,'باند بولینگر']])}</div>`+
  `<div class="tip" id="tip">برای دیدن جزئیات هر روز، روی نمودار انگشت بکشید.</div>${g.svg}<div class="legend"><span style="--c:${RED}">سقف ۳۰ روز</span><span style="--c:${GREEN}">کف ۳۰ روز</span><span style="--c:${GOLD}">میانگین ۷ روز</span><span style="--c:#c58bff">میانگین ۲۵ روز</span></div>${g.under}`+
  `<div class="stats">${stat('۲۴ ساعت',`<span data-chg="${esc(c.sym)}">${pct(dayOf(c))}</span>`)}${stat('۷ روز',pct(c.week))}${stat('روند',`<b class="${c.trend>0?'pos':c.trend<0?'neg':''}">${c.trend>0?'صعودی':c.trend<0?'نزولی':'بدون روند روشن'}</b>`)}${stat('نوسان روزانه',`<b>${c.swing>6?'زیاد':c.swing>3?'متوسط':'کم'}</b>`)}${stat('کف ۳۰ روز',`<b dir="ltr">${money(c.low)}</b>`)}${stat('سقف ۳۰ روز',`<b dir="ltr">${money(c.high)}</b>`)}</div>`+
  `<div class="explain">${c.rsi>70?'خیلی سریع بالا رفته است؛ احتمال برگشت یا توقف هست.':c.rsi<30?'خیلی سریع پایین آمده است؛ احتمال برگشت یا توقف هست.':'سرعت حرکت قیمت عادی است.'}</div><div class="part" data-p="signals">${signalBox(c)}</div>${details(c)}</section>`))return;
 $('botamount').oninput=e=>{amount=e.target.value;calc()};calc();
 $('botqty').oninput=$('botbuy').oninput=()=>{holds[c.sym]=[$('botqty').value,$('botbuy').value];try{localStorage.setItem('money-bot-hold',JSON.stringify(holds))}catch{}hold()};hold();depth();
 const svg=$('price'),cross=svg.querySelector('#cross');
 const strip=$('coins').querySelector('.tiles');strip.scrollLeft=scrolled;
 const move=e=>{const b=svg.getBoundingClientRect(),i=Math.max(0,Math.min(g.rows.length-1,Math.floor(((e.clientX-b.left)/b.width*W-4)/g.step))),r=g.rows[i];
  cross.removeAttribute('hidden');cross.setAttribute('x1',g.x(i));cross.setAttribute('x2',g.x(i));
  $('tip').innerHTML=`<bdi>${new Date(r.t).toLocaleDateString((BLANG==='fa'?cal:BLOC)+'-u-ca-persian',{day:'numeric',month:'short'})}</bdi> <span>باز</span> <b>${money(r.o)}</b> <span>بسته</span> <b class="${r.c<r.o?'neg':'pos'}">${money(r.c)}</b> <span>بالا</span> <b>${money(r.h)}</b> <span>پایین</span> <b>${money(r.l)}</b>`};
 let at=0,frame=0;
 svg.onpointerdown=svg.onpointermove=e=>{at=e.clientX;frame||=requestAnimationFrame(()=>{frame=0;move({clientX:at})})}}
const moodName=v=>v<25?'ترس شدید':v<45?'ترس':v<56?'خنثی':v<75?'طمع':'طمع شدید';
function drawMood(){const v=fear.at(-1);$('mood').hidden=v==null;if(v==null)return;
 set('mood',`<div class="sub"><span>شاخص ترس و طمع</span></div>${gauge(v,'currentColor')}<strong>${n(v)} · <span>${moodName(v)}</span></strong>`+(fear.length>1?`<div class="mut">۳۰ روز گذشته</div>${spark(fear,BLUE)}`:''))}
const ago=h=>!Number.isFinite(h)?'':h<1?'همین حالا':h<24?`${n(Math.floor(h))} ساعت پیش`:`${n(Math.floor(h/24))} روز پیش`;
const card=a=>`<a class="card news ${a.dir>0?'up':a.dir<0?'down':''}" href="${esc(a.link)}" target="_blank" rel="noopener"><span class="tags"><em class="${a.dir>0?'pos':a.dir<0?'neg':''}">${a.dir>0?'▲ احتمال اثر مثبت':a.dir<0?'▼ احتمال اثر منفی':'● اثر نامشخص'}</em><em>${a.weight>=7?'اهمیت بالا':'اهمیت متوسط'}</em>${a.coins.map(c=>`<em data-raw>${esc(c)}</em>`).join('')}</span><b data-raw dir="ltr">${esc(a.title)}</b><small class="mut"><bdi data-raw>${esc(a.source)}</bdi> · <bdi>${ago(a.age)}</bdi></small></a>`;
function drawNews(){if(!list){set('news',msg('خبرها گرفته نشد. اینترنت را بررسی کنید و دوباره باز کنید.'));return}
 const shown=list.filter(a=>!filter||a.dir===filter);
 set('news',`<div class="sub"><span>خبرهای مهم</span></div>${chips('filter',filter,[[0,'همه'],[1,'مثبت'],[-1,'منفی']])}`+(shown.map(card).join('')||msg('فعلاً خبر اثرگذاری پیدا نشد.')))}
// سرعت: آخرین داده‌ها فوراً نشان داده می‌شوند و هر بخش جداگانه، به محض رسیدن، تازه می‌شود
const store={};
const keep=(k,v)=>{store[k]=v;try{localStorage.setItem('money-bot',JSON.stringify(store))}catch{}};
try{Object.assign(store,JSON.parse(localStorage.getItem('money-bot'))||{})}catch{}
function useNews(items){list=items.filter(a=>/^https:/.test(a.link)).map(rate).filter(a=>a.weight>=4).sort((a,b)=>b.rank-a.rank).slice(0,15)}
function useCandles(all){coins=all.flatMap(([sym,k])=>{const c=study(k);return c?[{...c,sym}]:[]})}
const useTicks=t=>{day=Object.fromEntries(t.map(x=>[x.symbol.replace('USDT',''),x]))};
const useFear=d=>{fear=d.map(x=>Number(x.value)).filter(Number.isFinite).reverse()};
const typing=()=>['botamount','botqty','botbuy'].includes(document.activeElement?.id);
function prices(){drawVerdict();drawMarket();if(!typing())drawCoins()}
function stampTime(){if(store.at)$('when').innerHTML=`<span>آخرین تحلیل</span> <bdi>${new Date(store.at).toLocaleTimeString(BLOC,{hour:'2-digit',minute:'2-digit'})}</bdi>`}
function warn(failed){const old=store.at&&Date.now()-store.at>18e5,el=$('stale');el.hidden=!(failed||old);
 if(!el.hidden)el.innerHTML=`<b>⚠️ داده‌ها تازه نیستند.</b><div>${failed?'بعضی منابع جواب ندادند. اینترنت را بررسی کنید.':'در حال گرفتن دادهٔ تازه…'}</div>`+(store.at?`<div><span>آخرین دریافت کامل</span> <bdi>${new Date(store.at).toLocaleString((BLANG==='fa'?cal:BLOC)+'-u-ca-persian',{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'})}</bdi></div>`:'')}
setInterval(()=>{if(!document.hidden&&document.body.dataset.page==='crypto'&&!typing())crypto_()},60000);
$('binance').href=binanceLink('BTC');if(android)$('binance').removeAttribute('target');
$('botguide').innerHTML='<div class="sub"><span>این‌ها یعنی چه؟</span></div>'+guide.map(([q,a])=>`<details><summary>${q}</summary><p>${a}</p></details>`).join('');
// نمایش فوری از حافظه
try{if(store.candles){useCandles(store.candles);useTicks(store.ticks||[]);world=store.world||null;if(store.news)useNews(store.news);if(store.fear)useFear(store.fear);
 prices();drawMood();if(list)drawNews();stampTime();warn()}}catch{coins=[];list=null}
async function crypto_(force){if(busy||!force&&Date.now()-got<12e4)return;busy=true;$('refresh').disabled=true;$('p-crypto').classList.add('loading');
 if(!coins.length)set('coins',msg('در حال تحلیل…'));if(!list)set('news',msg('در حال تحلیل…'));
 const symbols=encodeURIComponent(JSON.stringify(BOTS.coins)),api='https://data-api.binance.vision/api/v3/';
 let fresh=0;
 const NAMES=['قیمت‌ها','۲۴ ساعت','خبرها','ترس و طمع','کل بازار'];
 const jobs=[
  Promise.allSettled(BOTS.coins.map(async s=>[s.replace('USDT',''),(await get(api+'klines?interval=1d&limit=120&symbol='+s)).map(c=>c.slice(0,6))])).then(r=>{const all=r.flatMap(x=>x.status==='fulfilled'?[x.value]:[]);
   if(all.length){keep('candles',all);useCandles(all);fresh++}prices();return all.length===BOTS.coins.length}),
  get(api+'ticker/24hr?symbols='+symbols).then(t=>{const small=t.map(({symbol,highPrice,lowPrice,quoteVolume,count,priceChangePercent})=>({symbol,highPrice,lowPrice,quoteVolume,count,priceChangePercent}));keep('ticks',small);useTicks(small);if(coins.length&&!typing())drawCoins()}),
  headlines(part=>{if(!list){useNews(part);drawNews();drawVerdict()}}).then(items=>{const small=items.slice(0,60).map(a=>({...a,description:a.description.slice(0,300)}));keep('news',small);useNews(small);fresh++;drawNews();drawVerdict()},()=>{if(!list){list=null;drawNews()}return false}),
  get('https://api.alternative.me/fng/?limit=30').then(d=>{keep('fear',d.data||[]);useFear(d.data||[]);drawMood();drawVerdict()}),
  get('https://api.coingecko.com/api/v3/global').then(d=>{if(d.data?.total_market_cap){world=d.data;keep('world',world);drawMarket()}})];
 const state=NAMES.map(()=>0),sync=()=>{$('sync').innerHTML=NAMES.map((t,i)=>`<span class="${['wait','ok','bad'][state[i]]}"><i>${['⟳','✓','✕'][state[i]]}</i><span>${t}</span></span>`).join('')};
 sync();jobs.forEach((j,i)=>j.then(ok=>{state[i]=ok===false?2:1;sync()},()=>{state[i]=2;sync()}));
 await Promise.allSettled(jobs);
 if(fresh===2){keep('at',Date.now());stampTime()}
 warn(fresh<2);
 if(fresh===2)got=Date.now();busy=false;$('refresh').disabled=false;$('p-crypto').classList.remove('loading')}
// آماده‌سازی در پس‌زمینه، تا با باز کردن ربات همه‌چیز حاضر باشد
setTimeout(()=>{if(navigator.onLine&&!document.hidden)crypto_()},1500);
$('p-crypto').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;
 if(b.dataset.coin){pick=+b.dataset.coin;drawCoins()}
 else if(b.parentElement.dataset.seg){const k=b.parentElement.dataset.seg,v=b.dataset.v;
  if(k==='days'){days=+v;drawCoins()}else if(k==='kind'){kind=v;drawCoins()}else if(k==='band'){band=+v;drawCoins()}else{filter=+v;drawNews()}}
 else if(b.dataset.lang&&b.dataset.lang!==BLANG)setLang(b.dataset.lang,'money-bot-lang')});
$('refresh').onclick=()=>crypto_(true);
const here=()=>!document.hidden&&document.body.dataset.page==='crypto';
document.addEventListener('visibilitychange',()=>{if(here())crypto_()});
addEventListener('online',()=>{if(here())crypto_(true)});
let pull=null;
$('p-crypto').addEventListener('touchstart',e=>{pull=scrollY<=0&&!document.body.classList.contains('boxed')&&!e.target.closest('input,svg.chart')?e.touches[0].clientY:null},{passive:true});
$('p-crypto').addEventListener('touchend',e=>{if(pull!=null&&e.changedTouches[0].clientY-pull>110)crypto_(true);pull=null},{passive:true});
// داده‌ها برای صفحه‌های تمام‌صفحه
window.botData=()=>({at:store.at,summary,coins,list,fear,world,pick:coins[pick],day:dayOf,big,money,pct,n});

// انیمیشن ورود فقط بار اول؛ بعد از آن همه‌چیز آرام و بدون تکرار
const calm=()=>setTimeout(()=>$('p-crypto').classList.add('calm'),900);
$('opencrypto').onclick=()=>{go('crypto');crypto_();calm()};

// قیمت زنده هر ۱۰ ثانیه، فقط وقتی همین صفحه باز است
async function live(){if(document.hidden||document.body.dataset.page!=='crypto'||!coins.length)return;
 try{const d=await get('https://data-api.binance.vision/api/v3/ticker/24hr?symbols='+encodeURIComponent(JSON.stringify(BOTS.coins)));
  for(const t of d){const sym=t.symbol.replace('USDT',''),c=coins.find(x=>x.sym===sym),v=+t.lastPrice;
   if(t.priceChangePercent!=null){day[sym]={...day[sym],...t};document.querySelectorAll(`#coins [data-chg="${sym}"]`).forEach(e=>{const h=pct(+t.priceChangePercent);if(e.dataset.h!==h){e.dataset.h=h;e.innerHTML=h}})}if(!c||!(v>0)||v===c.shown)continue;
   const way=v>(c.shown??c.price)?'flash-up':'flash-down';c.shown=v;
   const last=c.rows.at(-1);if(Date.now()-last.t<864e5){last.c=v;last.h=Math.max(last.h,v);last.l=Math.min(last.l,v);Object.assign(c,study(c.rows.map(r=>[r.t,r.o,r.h,r.l,r.c,r.v])))}
   document.querySelectorAll(`#coins [data-live="${sym}"]`).forEach(e=>{e.textContent=money(v);e.classList.remove('flash-up','flash-down');void e.offsetWidth;e.classList.add(way)})}
  calc();hold();depth();if(++beat%3===0){drawVerdict();drawMarket()}}catch{}}
let beat=0;
setInterval(live,10000);
const bar=document.querySelector('meta[name=theme-color]'),plain=bar?.content;
if(bar)new MutationObserver(()=>bar.content=document.body.dataset.page==='crypto'?(document.body.dataset.look==='light'?'#eef1fb':'#0a0f1f'):plain).observe(document.body,{attributeFilter:['data-page','data-look']});

// حالت شب و روز ربات
function setLook(v){document.body.dataset.look=v;$('look').textContent=v==='light'?'🌙 شب':'☀️ روز';try{localStorage.setItem('money-bot-look',v)}catch{}}
let look='dark';try{if(localStorage.getItem('money-bot-look')==='light')look='light'}catch{}
setLook(look);$('look').onclick=()=>setLook(document.body.dataset.look==='light'?'dark':'light');

// بعد از رفرش یا تغییر زبان روی همان صفحه بمان
if(window.resume?.()==='crypto'){crypto_();calm()}
})();
