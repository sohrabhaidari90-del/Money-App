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
 for(const [id,i] of [['asym',0],['vsym',0],['c1',0],['c2',1],['dsym',0],['lsym',0],['jsym',0]]){const el=$(id);if(el.options.length===list.length)continue;const was=el.value;el.innerHTML=list.map(c=>`<option>${c.sym}</option>`).join('');el.value=was||list[Math.min(i,list.length-1)].sym}}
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
// ── برنده‌ها و بازنده‌ها ──
const mv=card('lab-movers',head('برنده‌ها و بازنده‌ها')+'<div class="seg"><button type="button" data-span="1" aria-pressed="true">۲۴ ساعت</button><button type="button" data-span="7" aria-pressed="false">۷ روز</button><button type="button" data-span="30" aria-pressed="false">۳۰ روز</button></div><div id="mvout"></div>');
let span=1;
const change=(c,k)=>k===1?window.botData().day(c):(price(c)/c.rows.at(-1-Math.min(k,c.rows.length-1)).c-1)*100;
const bars=rows=>{const max=Math.max(...rows.map(r=>Math.abs(r[1])),.1);return rows.map(([sym,v,label])=>`<div class="hbar"><b data-raw>${sym}</b><i dir="ltr"><u style="width:${Math.max(3,Math.abs(v)/max*100)}%;background:var(--${v<0?'out':'in'})"></u></i><em>${label??pct(v)}</em></div>`).join('')};
function drawMovers(){set($('mvout'),bars(window.botData().coins.map(c=>[c.sym,change(c,span)]).sort((a,b)=>b[1]-a[1])))}
// ── سطح‌های قیمت ──
const lv=card('lab-levels',head('سطح‌های مهم قیمت')+select('lsym','ارز')+'<div id="lout"></div>');
function drawLevels(){const c=find($('lsym').value);if(!c)return;const y=c.rows.at(-2),mid=(y.h+y.l+y.c)/3,p=price(c),
  list=[['مقاومت دوم',mid+y.h-y.l,'neg'],['مقاومت اول',2*mid-y.l,'neg'],['نقطهٔ میانی',mid,''],['حمایت اول',2*mid-y.h,'pos'],['حمایت دوم',mid-y.h+y.l,'pos'],['سقف ۳۰ روز',c.high,'neg'],['کف ۳۰ روز',c.low,'pos']].sort((a,b)=>b[1]-a[1]),at=list.findIndex(x=>x[1]<p);
 const rows=list.map(([t,v,tone])=>`<div class="sig"><span class="${tone}">${t}</span><em><bdi dir="ltr">${money(v)}</bdi> <small>${pct((v/p-1)*100)}</small></em></div>`);
 rows.splice(at<0?rows.length:at,0,`<div class="sig now"><span>قیمت همین لحظه</span><em dir="ltr">${money(p)}</em></div>`);
 set($('lout'),rows.join('')+'<div class="mut">حمایت جایی است که قیمت شاید از افت بازبماند و مقاومت جایی که شاید از رشد بازبماند. این‌ها حدس حسابی‌اند، نه قطعی.</div>')}
// ── همبستگی ──
const cr=card('lab-corr',head('همراهی ارزها در ۳۰ روز')+'<div id="rout"></div>');
function drawCorr(){const {coins}=window.botData(),moves=coins.map(c=>{const r=c.rows.slice(-31);return r.slice(1).map((x,i)=>x.c/r[i].c-1)}),avg=a=>a.reduce((s,v)=>s+v,0)/a.length;
 const rel=(a,b)=>{const m=Math.min(a.length,b.length),x=avg(a),y=avg(b);let t=0,p=0,q=0;for(let i=0;i<m;i++){t+=(a[i]-x)*(b[i]-y);p+=(a[i]-x)**2;q+=(b[i]-y)**2}return p&&q?t/Math.sqrt(p*q):0};
 set($('rout'),`<div class="corr" dir="ltr" data-raw><span></span>${coins.map(c=>`<b>${c.sym}</b>`).join('')}${coins.map((c,i)=>`<b>${c.sym}</b>`+coins.map((d,j)=>{const v=rel(moves[i],moves[j]);return `<span style="--a:${Math.round(Math.abs(v)*85)}%;--c:var(--${v<0?'out':'acc'})">${Math.round(v*100)}</span>`}).join('')).join('')}</div><div class="mut">عدد نزدیک ۱۰۰ یعنی دو ارز تقریباً با هم بالا و پایین می‌روند؛ پس خریدن هر دو، خطر را زیاد کم نمی‌کند.</div>`)}
// ── رتبهٔ خطر ──
const dg=card('lab-danger',head('ارزها از پرخطر تا کم‌خطر')+'<div id="gout"></div>');
function drawDanger(){const list=window.botData().coins.map(c=>{let peak=0,fall=0;for(const r of c.rows.slice(-90)){peak=Math.max(peak,r.c);fall=Math.min(fall,r.c/peak-1)}return{c,fall:fall*100}}).sort((a,b)=>b.c.swing-a.c.swing);
 set($('gout'),head('نوسان روزانه')+bars(list.map(x=>[x.c.sym,-x.c.swing,`${n(x.c.swing,1)}${BLANG==='en'?'%':'٪'}`]))+head('بیشترین ریزش ۹۰ روز')+bars([...list].sort((a,b)=>a.fall-b.fall).map(x=>[x.c.sym,x.fall]))+'<div class="mut">کم‌خطرترین ارز دیجیتال هم می‌تواند خیلی پایین بیاید.</div>')}
// ── دفتر معاملات ──
const JOURNAL='money-bot-journal';
const jr=card('lab-journal',head('ثبت معامله')+'<div class="seg"><button type="button" data-side="buy" aria-pressed="true">خریدم</button><button type="button" data-side="sell" aria-pressed="false">فروختم</button></div>'+select('jsym','ارز')+'<div class="two2">'+input('jqty','مقدار')+input('jprice','قیمت هر واحد (دلار)')+'</div><button type="button" class="go" data-do="trade">ثبت در دفتر</button><div id="jmsg" class="neg"></div><div id="jsum"></div><div id="jlist"></div><div class="mut">دفتر فقط روی همین دستگاه می‌ماند و در فایل پشتیبان نیست.</div>');
let side='buy';
// میانگین قیمت خرید و سود قطعی هر ارز
function book(list){const b={};for(const t of list){const x=b[t.sym]||={qty:0,cost:0,done:0};if(t.side==='buy'){x.qty+=t.qty;x.cost+=t.qty*t.price}else{const avg=x.qty?x.cost/x.qty:0,q=Math.min(t.qty,x.qty);x.done+=q*(t.price-avg);x.qty-=q;x.cost-=q*avg}}return b}
function drawJournal(){const list=load(JOURNAL,[]),rows=Object.entries(book(list));let open=0,done=0;
 const held=rows.map(([sym,x])=>{const c=find(sym);done+=x.done;if(!c||x.qty<1e-9)return'';const gain=x.qty*price(c)-x.cost;open+=gain;return `<div class="sig"><span><bdi data-raw>${sym}</bdi> <bdi dir="ltr">${n(x.qty,6)}</bdi> <small><span>میانگین خرید</span> <bdi dir="ltr">${money(x.cost/x.qty)}</bdi></small></span><em>${pct(gain/x.cost*100)}</em></div>`}).join('');
 const signed=v=>`<bdi dir="ltr" class="${v<0?'neg':'pos'}">${v<0?'−':'+'}${money(Math.abs(v))}</bdi>`;
 set($('jsum'),list.length?`<div class="stats">${stat('سود باز (هنوز نفروخته)',signed(open))}${stat('سود قطعی (فروخته)',signed(done))}</div>${held}`:'');
 set($('jlist'),list.length?head('معامله‌ها')+list.map((t,i)=>`<div class="sig"><span><span>${t.side==='buy'?'خرید':'فروش'}</span> <bdi data-raw>${t.sym}</bdi> <bdi dir="ltr">${n(t.qty,6)} × ${money(t.price)}</bdi></span><em><button type="button" data-cut="${i}" aria-label="پاک کردن">✕</button></em></div>`).reverse().join(''):'<div class="mut">هنوز معامله‌ای ثبت نکرده‌اید.</div>')}
function trade(){const sym=$('jsym').value,q=num($('jqty').value),p=num($('jprice').value),list=load(JOURNAL,[]);set($('jmsg'),'');
 if(!sym||!(q>0)||!(p>0))return set($('jmsg'),'مقدار و قیمت را درست بنویسید.');
 if(side==='sell'&&q>(book(list)[sym]?.qty||0)+1e-9)return set($('jmsg'),'بیشتر از مقداری که خریده‌اید نمی‌توانید بفروشید.');
 save(JOURNAL,[...list,{sym,side,qty:q,price:p,at:Date.now()}]);$('jqty').value=$('jprice').value='';drawJournal()}
// ── سود و ضرر با کارمزد ──
const pf=card('lab-profit',head('سود و ضرر با کارمزد')+input('pmoney','چند دلار می‌خرم','100')+input('pbuy','قیمت خرید')+input('psell','قیمت فروش')+input('pfee','کارمزد هر معامله (درصد)','0.1')+'<div id="pout"></div>');
function drawProfit(){const m=num($('pmoney').value),a=num($('pbuy').value),z=num($('psell').value),f=num($('pfee').value)/100;
 if(!(m>0&&a>0&&z>0&&f>=0&&f<1))return set($('pout'),'<div class="mut">مقدار دلار، قیمت خرید و قیمت فروش را بنویسید.</div>');
 const back=m*(1-f)/a*z*(1-f),even=a/(1-f)**2;
 set($('pout'),`<div class="stats">${stat('پس از فروش می‌ماند',money(back))}${stat('سود یا ضرر',`<bdi dir="ltr" class="${back<m?'neg':'pos'}">${back<m?'−':'+'}${money(Math.abs(back-m))}</bdi>`)}${stat('درصد',pct((back/m-1)*100))}${stat('قیمت سربه‌سر',money(even))}</div>`)}
// ── آزمون ──
const QUIZ=[['اگر کسی سود تضمینی وعده بدهد، چه کنیم؟',['باور نکنیم','زود پول بفرستیم','به دوستان معرفی کنیم'],0],['رمز و کد تأیید را به چه کسی بدهیم؟',['به هیچ‌کس','به پشتیبانی','به دوست نزدیک'],0],['RSI بالای ۷۰ یعنی چه؟',['قیمت تند بالا رفته است','قیمت حتماً بالاتر می‌رود','ارز جعلی است'],0],['با کدام پول وارد بازار شویم؟',['پولی که طاقت از دست دادنش را داریم','پول کرایهٔ خانه','پول قرضی'],0],['گذشتهٔ خوب یک ارز یعنی چه؟',['آینده را تضمین نمی‌کند','حتماً ادامه دارد','بی‌خطر است'],0],['حد ضرر برای چیست؟',['محدود کردن زیان','زیاد کردن سود','پنهان کردن معامله'],0]];
const qz=card('lab-quiz',head('دانش خود را بسنجید')+'<div id="qout"></div>');
let at=0,score=0,picked=null;
function drawQuiz(){if(at>=QUIZ.length)return set($('qout'),`<div class="stats">${stat('جواب درست',`<bdi dir="ltr">${n(score)} / ${n(QUIZ.length)}</bdi>`)}</div><button type="button" class="go" data-do="again">از نو</button>`);
 const [q,answers]=QUIZ[at],order=answers.map((_,i)=>(i+at)%answers.length);
 set($('qout'),`<div class="mut"><bdi dir="ltr">${n(at+1)} / ${n(QUIZ.length)}</bdi></div><h3>${q}</h3>`+order.map(i=>`<button type="button" class="ans${picked!=null&&i===0?' ok':picked===i?' bad':''}" data-ans="${i}">${answers[i]}</button>`).join('')+(picked!=null?'<button type="button" class="go" data-do="next">سؤال بعدی</button>':''))}
// ── تنظیمات ربات ──
const st=card('lab-settings',head('زبان ربات')+'<div id="slang"></div>'+head('ظاهر')+'<div id="slook"></div>'+head('اعلان هشدارها')+'<button type="button" class="go" data-do="notify">اجازهٔ اعلان</button><div id="snote" class="mut"></div>'+head('دادهٔ ذخیره‌شده')+'<button type="button" class="ans" data-do="wipe">پاک کردن دادهٔ موقت ربات</button>');
$('slang').append(page.querySelector('.bar'));$('slook').append($('look'));
function drawSettings(){const p=window.Notification?.permission;set($('snote'),p==='granted'?'اعلان فعال است.':p==='denied'?'اعلان در تنظیمات مرورگر بسته است.':p?'هنوز اجازه داده نشده است.':'این دستگاه اعلان را پشتیبانی نمی‌کند.')}
function extraClick(b){const d=b.dataset;
 if(d.span){span=+d.span;press(b);drawMovers()}
 else if(d.side){side=d.side;press(b)}
 else if(d.do==='trade')trade();
 else if(d.cut!=null){const list=load(JOURNAL,[]),next=list.filter((_,i)=>i!==+d.cut);
  if(Object.keys(book(next)).some(sym=>next.reduce((q,t)=>t.sym!==sym?q:q<-1e-9?q:q+(t.side==='buy'?t.qty:-t.qty),0)<-1e-9))return set($('jmsg'),'اول معاملهٔ فروشِ پس از آن را پاک کنید.');
  save(JOURNAL,next);drawJournal()}
 else if(d.ans!=null&&picked==null){picked=+d.ans;if(!picked)score++;drawQuiz()}
 else if(d.do==='next'){at++;picked=null;drawQuiz()}
 else if(d.do==='again'){at=score=0;picked=null;drawQuiz()}
 else if(d.do==='notify'){try{Notification.requestPermission().then(drawSettings)}catch{}}
 else if(d.do==='wipe'){try{localStorage.removeItem('money-bot')}catch{}location.reload()}}
const press=b=>b.parentElement.querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',x===b));
for(const el of [lv,pf])for(const t of ['input','change'])el.addEventListener(t,()=>draw());
// زمان آخرین داده در بالای هر صفحه
function ago(){const at=window.botData().at;for(const b of page.querySelectorAll('.full>.banner')){let el=b.querySelector('.ago');if(!el){el=document.createElement('div');el.className='ago';el.innerHTML='<span></span><i><u></u></i>';b.append(el)}
 if(at){set(el.firstChild,`<span>آخرین تحلیل</span> <bdi>${new Date(at).toLocaleTimeString(BLOC,{hour:'2-digit',minute:'2-digit'})}</bdi>`);el.querySelector('u').style.width=Math.min(100,(Date.now()-at)/1200)+'%'}}}
function draw(){if(document.body.dataset.page!=='crypto'||document.hidden)return;drawQuiz();drawSettings();const d=window.botData();if(!d.coins.length)return;
 selects();drawHeat();drawAlerts();drawConvert();drawCompare();drawDca();drawMovers();drawLevels();drawCorr();drawDanger();drawJournal();drawProfit();ago();check(Object.fromEntries(d.coins.map(c=>[c.sym,price(c)])))}
page.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;
 extraClick(b);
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
