// زیر دکمهٔ بایننس، هر بخش یک کاشی است و صفحهٔ جدای خودش را دارد
(()=>{
const page=document.getElementById('p-crypto');if(!page)return;
let open=null,y=0,read=0;
history.scrollRestoration='manual';
if(history.state?.full)history.back();
const q=s=>page.querySelector(s),coinCard=()=>q('#coins .card.pro');
// کلید هر صفحه و کادری که نشان می‌دهد
const ALL={verdict:()=>q('#verdict .card'),market:()=>window.botData().world?q('#botmarket .card:first-child'):null,week:()=>window.botData().coins.length?q('#botmarket .card:last-child'):null,
 coins:coinCard,signals:coinCard,hold:coinCard,risk:coinCard,mood:()=>q('#mood'),news:()=>q('#news'),alerts:()=>q('#lab-alerts'),convert:()=>q('#lab-convert'),compare:()=>q('#lab-compare'),dca:()=>q('#lab-dca'),botguide:()=>q('#botguide'),sources:()=>q('.card.src')};
// دسته‌ها؛ ترتیب ورق زدن هم همین است
const GROUPS=[['بازار',['verdict','market','week','movers','mood','news']],['تحلیل',['coins','signals','levels','compare','corr','danger']],['ابزارهای من',['hold','journal','alerts','convert','profit','risk','dca']],['آموزش و تنظیمات',['botguide','quiz','sources','settings']]];
const lab=k=>()=>q('#lab-'+k);
for(const k of ['movers','levels','corr','danger','journal','profit','quiz','settings'])ALL[k]=lab(k);
const SEC=Object.fromEntries(GROUPS.flatMap(g=>g[1]).map(k=>[k,ALL[k]]));
const SUB=['signals','hold','risk'];
const find=()=>open?SEC[open]():null;
// هر بخش رنگ، نشان، افکت و جزئیات خودش را دارد
const icon={rocket:'<path d="M12 3c4 2 5 7 3 12H9C7 10 8 5 12 3zM9 15l-3 4M15 15l3 4M12 17v4"/>',layers:'<path d="M12 4l9 5-9 5-9-5zM3 14l9 5 9-5"/>',grid:'<path d="M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z"/>',shield:'<path d="M12 3l8 3v6c0 5-4 8-8 9-4-1-8-4-8-9V6zM12 8v5M12 16h.01"/>',note:'<path d="M6 3h12v18H6zM9 8h6M9 12h6M9 16h3"/>',percent:'<path d="M6 18L18 6M8 9a2 2 0 100-4 2 2 0 000 4zM16 19a2 2 0 100-4 2 2 0 000 4z"/>',cap:'<path d="M2 9l10-5 10 5-10 5zM6 11v5c4 3 8 3 12 0v-5"/>',gear:'<circle cx="12" cy="12" r="3"/><path d="M12 3v3M12 18v3M3 12h3M18 12h3M6 6l2 2M16 16l2 2M6 18l2-2M16 8l2-2"/>',bell:'<path d="M6 17V11a6 6 0 0112 0v6l2 2H4zM10 21h4"/>',swap:'<path d="M4 8h15l-4-4M20 16H5l4 4"/>',versus:'<path d="M4 19l5-8 4 4 7-10M4 5l5 6 4-2 7 8"/>',calendar:'<rect x="4" y="5" width="16" height="15" rx="3"/><path d="M4 10h16M8 3v4M16 3v4M8 15h3"/>',flag:'<path d="M5 21V4h11l-2 4 2 4H5"/>',bag:'<path d="M5 8h14l1 12H4zM9 8a3 3 0 016 0"/>',calc:'<rect x="5" y="3" width="14" height="18" rx="3"/><path d="M8 7h8M8 12h1M12 12h1M15 12h1M8 16h1M12 16h1M15 16h1"/>',paper:'<path d="M5 4h14v16H5zM8 8h8M8 12h8M8 16h5"/>',link:'<path d="M10 14a4 4 0 006 0l3-3a4 4 0 00-6-6l-1 1M14 10a4 4 0 00-6 0l-3 3a4 4 0 006 6l1-1"/>',radar:'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="4"/><path d="M12 12l7-6"/>',globe:'<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c-6 6-6 12 0 18M12 3c6 6 6 12 0 18"/>',bars:'<path d="M5 20v-7M12 20V4M19 20v-11"/>',coin:'<circle cx="12" cy="12" r="9"/><path d="M9 8h4a2 2 0 010 4H9h5a2 2 0 010 4H9zM11 6v12"/>',pulse:'<path d="M2 13h5l2-7 4 13 3-9 2 3h4"/>',book:'<path d="M4 5c3-1 5-1 8 1 3-2 5-2 8-1v14c-3-1-5-1-8 1-3-2-5-2-8-1zM12 6v14"/>'};
const THEMES={movers:['#f76707','rocket','برنده‌ها و بازنده‌ها','۲۴ ساعت، هفته و ماه'],
 levels:['#0ca678','layers','سطح‌های قیمت','حمایت و مقاومت'],
 corr:['#7048e8','grid','همراهی ارزها','جدول همبستگی'],
 danger:['#e03131','shield','رتبهٔ خطر','نوسان و ریزش'],
 journal:['#1c7ed6','note','دفتر معاملات','خرید، فروش و سود'],
 profit:['#2f9e44','percent','سود و کارمزد','قیمت سربه‌سر'],
 quiz:['#d6336c','cap','آزمون دانش','شش سؤال ایمنی'],
 settings:['#868e96','gear','تنظیمات ربات','زبان، ظاهر و اعلان'],
 alerts:['#fab005','bell','هشدار قیمت','وقتی قیمت رسید، خبرتان می‌کنم'],
 convert:['#12b886','swap','مبدل ارز','به دالر، تومان و افغانی'],
 compare:['#6366f1','versus','مقایسهٔ دو ارز','نمودار کنار هم'],
 dca:['#e8590c','calendar','خرید هفتگی','اگر هر هفته می‌خریدم'],
 verdict:['#8b6bff','radar','جمع‌بندی بازار','نگاه کلی ربات به خبرها و قیمت‌ها'],
 market:['#22b8cf','globe','کل بازار ارز دیجیتال','اندازه و حال تمام بازار'],
 week:['#f59f00','bars','مقایسهٔ ۷ روز','کدام ارز جلوتر است'],
 coins:['#3b82f6','coin','تحلیل ارز','قیمت، نمودار و نشانه‌ها'],
 mood:['#f06595','pulse','حال‌وهوای بازار','ترس و طمع معامله‌گران'],
 signals:['#a855f7','flag','نشانه‌های فنی','مثبت، خنثی و منفی'],
 hold:['#10b981','bag','دارایی من','سود و ضرر ارزهای شما'],
 risk:['#ef4444','calc','ماشین‌حساب ریسک','پیش از خرید حساب کنید'],
 news:['#0ea5e9','paper','خبرهای مهم','خبرهای اثرگذار بر بازار'],
 botguide:['#20c997','book','راهنمای ساده','معنی کلمه‌ها و اصول ایمنی'],
 sources:['#94a3b8','link','منابع داده','معلومات از کجا می‌آید']};
const THEME_FX={movers:'week',levels:'verdict',corr:'market',danger:'mood',journal:'week',profit:'botguide',quiz:'botguide',settings:'botguide',alerts:'mood',convert:'week',compare:'market',dca:'botguide',signals:'verdict',hold:'week',risk:'mood',news:'market',sources:'botguide'};
const particles=()=>Array.from({length:12},(_,i)=>`<i style="--i:${i};--x:${(i*37)%100}%;--y:${(i*53)%90}%"></i>`).join('');
const box=(label,value)=>`<div class="stat"><span>${label}</span><b>${value}</b></div>`;
function details(k){const d=window.botData(),{coins,list,fear,world,pick,n,pct,big,money}=d,avg=x=>x.reduce((a,v)=>a+v,0)/x.length,
  unit=BLANG==='en'?'%':'٪',
  sym=c=>`<span data-raw>${c.sym}</span> ${pct(c.week)}`,rank=[...coins].sort((a,b)=>b.week-a.week);
 let out=[];
 if(k==='market'&&world){const share=world.market_cap_percentage,rest=100-share.btc-(share.eth||0);
  return `<div class="ring" style="--a:${share.btc}%;--b:${share.btc+(share.eth||0)}%"></div><div class="stats">${box('سهم بیت‌کوین',n(share.btc,1)+unit)}${share.eth?box('سهم اتریوم',n(share.eth,1)+unit):''}${box('سهم بقیه',n(rest,1)+unit)}${box('نسبت معامله به ارزش',n(world.total_volume.usd/world.total_market_cap.usd*100,1)+unit)}</div>`}
 if(k==='week'&&coins.length)out=[box('میانگین هفته',pct(avg(coins.map(c=>c.week)))),box('ارزهای رو به بالا',`${n(coins.filter(c=>c.week>0).length)} / ${n(coins.length)}`),...rank.map(c=>box(`<bdi data-raw>${c.sym}</bdi> · <bdi>۲۴ ساعت</bdi>`,pct(d.day(c))))];
 if(k==='coins'&&pick){const month=pick.rows.slice(-30),close=pick.rows.map(r=>r.c);let run=0;const way=Math.sign(close.at(-1)-close.at(-2));for(let i=close.length-1;i>0&&way&&Math.sign(close[i]-close[i-1])===way;i--)run++;
  out=[box('روزهای سبز در ۳۰ روز',n(month.filter(r=>r.c>=r.o).length)),box(way<0?'روزهای پیاپی نزولی':'روزهای پیاپی صعودی',n(run)),box('بهترین روز ماه',pct(Math.max(...month.map(r=>(r.c/r.o-1)*100)))),box('بدترین روز ماه',pct(Math.min(...month.map(r=>(r.c/r.o-1)*100)))),box('میانگین قیمت ۳۰ روز',money(avg(month.map(r=>r.c)))),box('فاصله تا کف ۳۰ روز',pct((pick.low/pick.price-1)*100))]}
 if(k==='mood'&&fear.length){const week=fear.slice(-7);out=[fear.length>1?box('دیروز',n(fear.at(-2))):'',box('میانگین هفته',n(avg(week))),box('کمترین ماه',n(Math.min(...fear))),box('بیشترین ماه',n(Math.max(...fear)))]
  return `<div class="stats">${out.join('')}</div><div class="scale"><u style="left:${fear.at(-1)}%"></u></div><div class="between mut" dir="ltr"><span>ترس</span><span>طمع</span></div>`}
 return out.length?`<div class="stats">${out.join('')}</div>`:''}
// صفحه‌هایی که الان داده دارند، به ترتیب
const pages=()=>Object.keys(SEC).filter(k=>{const c=SEC[k]();return c&&!c.hidden&&c.childElementCount});
function strip(card){card.classList.remove('full','still');if(card.id==='news')card.classList.remove('card');delete card.dataset.kind;delete card.dataset.sub;card.querySelectorAll(':scope>.fx,:scope>.banner,:scope>.more,:scope>.dots').forEach(e=>e.remove())}
function show(k){open=k;read=0;apply();const c=find();if(c)c.scrollTop=0}
function step(way){const list=pages(),i=list.indexOf(open);if(i<0||list.length<2)return;const old=find();if(old)strip(old);show(list[(i+way+list.length)%list.length])}
// عدد اصلی و حرف ربات برای هر صفحه
function story(k){const {coins,list,fear,world,pick,n,pct,big,money}=window.botData();
 const s=k==='verdict'&&window.botData().summary();
 if(s)return[n(s.score),s.label,s.score>=56?'بیشتر نشانه‌ها رو به بالا هستند. باز هم با احتیاط.':s.score<=44?'بیشتر نشانه‌ها رو به پایین هستند. عجله نکنید.':'بازار هنوز جهت روشنی ندارد.'];
 if(k==='market'&&world)return[big(world.total_market_cap.usd),'ارزش کل بازار',world.market_cap_change_percentage_24h_usd<0?'کل بازار امروز کمی پایین آمده است.':'کل بازار امروز رو به بالا است.'];
 if(k==='week'&&coins.length){const best=[...coins].sort((a,b)=>b.week-a.week)[0];return[`<bdi data-raw>${best.sym}</bdi> ${pct(best.week)}`,'بهترین ارز این هفته',best.week<0?'این هفته حتی بهترین ارز هم پایین آمده است.':'گذشتهٔ خوب، تضمین آینده نیست.']}
 if(k==='coins'&&pick)return[money(pick.shown??pick.price),'قیمت همین لحظه',pick.trend>0?'روند این ارز فعلاً صعودی است.':pick.trend<0?'روند این ارز فعلاً نزولی است.':'روند این ارز فعلاً روشن نیست.'];
 if(k==='mood'&&fear.length){const v=fear.at(-1);return[n(v),'از ۱۰۰',v<45?'معامله‌گران ترسیده‌اند. تصمیم عجولانه نگیرید.':v>55?'طمع در بازار زیاد است. مراقب باشید.':'بازار فعلاً آرام است.']}
 if(k==='signals'&&pick)return[`<bdi data-raw>${pick.sym}</bdi>`,'ارز انتخاب‌شده','هیچ نشانه‌ای به تنهایی کافی نیست.'];
 if(k==='hold'&&pick)return['','','مقدار و قیمت خرید را بنویسید تا سود و ضرر را حساب کنم.'];
 if(k==='risk'&&pick)return['','','فقط پولی را خرج کنید که طاقت از دست دادنش را دارید.'];
 if(k==='news'&&list)return[n(list.length),'خبر اثرگذار','تیتر خبر را باز کنید و خودتان هم بخوانید.'];
 if(k==='alerts')return['','','قیمت هدف را بنویسید؛ من مراقب می‌مانم.'];
 if(k==='convert')return['','','مقدار را بنویسید تا ارزش آن را بگویم.'];
 if(k==='compare')return['','','گذشتهٔ بهتر، آیندهٔ بهتر را تضمین نمی‌کند.'];
 if(k==='dca')return['','','خرید کم و منظم، خطر زمان‌بندی را کم می‌کند، اما ضرر را ناممکن نمی‌کند.'];
 if(k==='sources')return['','','همیشه معلومات را از منبع اصلی هم بررسی کنید.'];
 return['','','اول بفهمید، بعد تصمیم بگیرید.']}
function apply(){const card=find();if(!card||card.querySelector(':scope>.fx'))return;
 const k=open,[color,pic,title,sub]=THEMES[k];card.classList.add('card','full');card.dataset.kind=THEME_FX[k]||k;if(SUB.includes(k))card.dataset.sub=k;card.style.setProperty('--tone',color);
 const [value,note,words]=story(k);
 card.insertAdjacentHTML('afterbegin',`<div class="fx"><button type="button" data-step="-1" aria-label="قبلی">${BLANG==='en'?'‹':'›'}</button><button type="button" data-close>✕ بستن</button><button type="button" data-refresh aria-label="تازه‌سازی تحلیل"><b>⟳</b></button><button type="button" data-step="1" aria-label="بعدی">${BLANG==='en'?'›':'‹'}</button></div><div class="banner"><div class="sky">${particles()}</div><span class="badge">${svg(pic)}</span><b>${title}</b><small>${sub}</small>${value?`<div class="key"><strong dir="auto">${value}</strong><small>${note}</small></div>`:''}</div><div class="dots"><bdi dir="ltr" class="count">${window.botData().n(pages().indexOf(k)+1)} / ${window.botData().n(pages().length)}</bdi></div><div class="dots say"><img src="art/robot.png" alt="" width="40" height="40"><p>${words}</p></div>`);
 const extra=details(k);if(extra)card.insertAdjacentHTML('beforeend',`<div class="more"><div class="sub"><span>در یک نگاه</span></div>${extra}</div>`);return true}
// کاشی‌ها
const svg=p=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${icon[p]}</svg>`;
const menu=document.createElement('div');menu.id='botmenu';
menu.innerHTML=GROUPS.map(([name,keys])=>`<h3>${name}</h3>`+keys.map((k,i)=>{const [color,pic,title,sub]=THEMES[k];return `<button type="button" data-open="${k}" style="--tone:${color};--i:${i}"><span class="ico3">${svg(pic)}</span><b>${title}</b><small>${sub}</small><em dir="auto"></em></button>`}).join('')).join('');
q('#binance').after(menu);
// عدد زنده روی هر کاشی
function fresh(){for(const b of menu.querySelectorAll('button')){const k=b.dataset.open,value=['hold','risk','sources','botguide','alerts','convert','compare','dca','movers','levels','corr','danger','journal','profit','quiz','settings'].includes(k)?'':story(k)[0];const em=b.querySelector('em');if(em.dataset.h!==value){em.dataset.h=value;em.innerHTML=value}}}
function shut(){if(!open)return;open=null;document.body.classList.remove('boxed');page.querySelectorAll('.full').forEach(strip)}
page.addEventListener('click',e=>{
 const turn=e.target.closest('[data-step]');if(turn)return step(+turn.dataset.step);
 if(e.target.closest('[data-close]'))return history.back();
 if(e.target.closest('[data-refresh]'))return document.getElementById('refresh').click();
 if(e.target.closest('.fx'))return;
 const goto=e.target.closest('[data-goto]');if(goto&&open){const old=find();if(old)strip(old);return show(goto.dataset.goto)}
 const tile=e.target.closest('[data-open]');if(!tile||open||!SEC[tile.dataset.open]())return;
 y=scrollY;history.pushState({...history.state,full:true},'');document.body.classList.add('boxed');show(tile.dataset.open)});
// کشیدن انگشت به چپ یا راست: صفحهٔ بعدی یا قبلی
let from=null;
page.addEventListener('touchstart',e=>{from=open&&e.touches.length===1&&!e.target.closest('svg.chart,.cmp,.tiles,input,select,.seg')?[e.touches[0].clientX,e.touches[0].clientY]:null},{passive:true});
page.addEventListener('touchend',e=>{if(!from||!open)return;const dx=e.changedTouches[0].clientX-from[0],dy=e.changedTouches[0].clientY-from[1];from=null;
 if(Math.abs(dx)>70&&Math.abs(dx)>Math.abs(dy)*1.8)step((dx>0)===(BLANG!=='en')?1:-1)},{passive:true});
addEventListener('popstate',()=>{if(open){shut();scrollTo(0,y);requestAnimationFrame(()=>scrollTo(0,y))}});
// اگر کادر با دادهٔ تازه دوباره ساخته شد، تمام‌صفحه بماند
page.addEventListener('scroll',e=>{if(e.target.classList?.contains('full'))read=e.target.scrollTop},true);
new MutationObserver(()=>{if(apply()){const c=find();c.classList.add('still');c.scrollTop=read}if(window.botData)fresh()}).observe(page,{childList:true,subtree:true});
if(window.botData)fresh();
})();
