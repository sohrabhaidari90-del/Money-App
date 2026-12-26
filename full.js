// لمس هر کادر ربات آن را تمام‌صفحه می‌کند؛ با «بستن» یا دکمهٔ برگشت گوشی بسته می‌شود
(()=>{
const page=document.getElementById('p-crypto');if(!page)return;
const HOSTS='#verdict,#botmarket,#coins,#news,#botguide';
// این‌ها کار خودشان را دارند و کادر را باز نمی‌کنند
const OWN='button,a,input,select,label,summary,details,svg.chart,.tiles';
let open=null,y=0;
history.scrollRestoration='manual';
const boxes=host=>[...host.querySelectorAll('.card')];
const usable=c=>!c.matches('.mut,.src,.stale');
const find=()=>{if(!open)return null;const host=document.getElementById(open.id);return !host?null:open.i<0?host:boxes(host)[open.i]};
// هر بخش رنگ، نشان، افکت و جزئیات خودش را دارد
const icon={radar:'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="4"/><path d="M12 12l7-6"/>',globe:'<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c-6 6-6 12 0 18M12 3c6 6 6 12 0 18"/>',bars:'<path d="M5 20v-7M12 20V4M19 20v-11"/>',coin:'<circle cx="12" cy="12" r="9"/><path d="M9 8h4a2 2 0 010 4H9h5a2 2 0 010 4H9zM11 6v12"/>',pulse:'<path d="M2 13h5l2-7 4 13 3-9 2 3h4"/>',book:'<path d="M4 5c3-1 5-1 8 1 3-2 5-2 8-1v14c-3-1-5-1-8 1-3-2-5-2-8-1zM12 6v14"/>'};
const THEMES={verdict:['#8b6bff','radar','جمع‌بندی بازار','نگاه کلی ربات به خبرها و قیمت‌ها'],
 market:['#22b8cf','globe','کل بازار ارز دیجیتال','اندازه و حال تمام بازار'],
 week:['#f59f00','bars','مقایسهٔ ۷ روز','کدام ارز جلوتر است'],
 coins:['#3b82f6','coin','تحلیل ارز','قیمت، نمودار و نشانه‌ها'],
 mood:['#f06595','pulse','حال‌وهوای بازار','ترس و طمع معامله‌گران'],
 botguide:['#20c997','book','راهنمای ساده','معنی کلمه‌ها و اصول ایمنی']};
const kind=()=>open.id==='botmarket'?(open.i===0&&window.botData().world?'market':'week'):open.id;
const particles=()=>Array.from({length:12},(_,i)=>`<i style="--i:${i};--x:${(i*37)%100}%;--y:${(i*53)%90}%"></i>`).join('');
const box=(label,value)=>`<div class="stat"><span>${label}</span><b>${value}</b></div>`;
function details(k){const d=window.botData(),{coins,list,fear,world,pick,n,pct,big,money}=d,avg=x=>x.reduce((a,v)=>a+v,0)/x.length,
  unit=LANG==='en'?'%':'٪',
  sym=c=>`<span data-raw>${c.sym}</span> ${pct(c.week)}`,rank=[...coins].sort((a,b)=>b.week-a.week);
 let out=[];
 if(k==='verdict'&&coins.length)out=[box('قوی‌ترین این هفته',sym(rank[0])),box('ضعیف‌ترین این هفته',sym(rank.at(-1))),box('میانگین RSI',n(avg(coins.map(c=>c.rsi)))),box('بالاتر از میانگین ۲۵ روز',`${n(coins.filter(c=>c.price>c.long.at(-1)).length)} / ${n(coins.length)}`),list?box('خبرهای مهم',n(list.length)):'',list?box('خبرهای پراهمیت',n(list.filter(a=>a.weight>=7).length)):''];
 if(k==='market'&&world){const share=world.market_cap_percentage,rest=100-share.btc-(share.eth||0);
  return `<div class="ring" style="--a:${share.btc}%;--b:${share.btc+(share.eth||0)}%"></div><div class="stats">${box('سهم بیت‌کوین',n(share.btc,1)+unit)}${share.eth?box('سهم اتریوم',n(share.eth,1)+unit):''}${box('سهم بقیه',n(rest,1)+unit)}${box('نسبت معامله به ارزش',n(world.total_volume.usd/world.total_market_cap.usd*100,1)+unit)}</div>`}
 if(k==='week'&&coins.length)out=[box('میانگین هفته',pct(avg(coins.map(c=>c.week)))),box('ارزهای رو به بالا',`${n(coins.filter(c=>c.week>0).length)} / ${n(coins.length)}`),...rank.map(c=>box(`<bdi data-raw>${c.sym}</bdi> · <bdi>۲۴ ساعت</bdi>`,pct(d.day(c))))];
 if(k==='coins'&&pick){const month=pick.rows.slice(-30),close=pick.rows.map(r=>r.c);let run=0;const way=Math.sign(close.at(-1)-close.at(-2));for(let i=close.length-1;i>0&&way&&Math.sign(close[i]-close[i-1])===way;i--)run++;
  out=[box('روزهای سبز در ۳۰ روز',n(month.filter(r=>r.c>=r.o).length)),box(way<0?'روزهای پیاپی نزولی':'روزهای پیاپی صعودی',n(run)),box('بهترین روز ماه',pct(Math.max(...month.map(r=>(r.c/r.o-1)*100)))),box('بدترین روز ماه',pct(Math.min(...month.map(r=>(r.c/r.o-1)*100)))),box('میانگین قیمت ۳۰ روز',money(avg(month.map(r=>r.c)))),box('فاصله تا کف ۳۰ روز',pct((pick.low/pick.price-1)*100))]}
 if(k==='mood'&&fear.length){const week=fear.slice(-7);out=[fear.length>1?box('دیروز',n(fear.at(-2))):'',box('میانگین هفته',n(avg(week))),box('کمترین ماه',n(Math.min(...fear))),box('بیشترین ماه',n(Math.max(...fear)))]
  return `<div class="stats">${out.join('')}</div><div class="scale"><u style="left:${fear.at(-1)}%"></u></div><div class="between mut" dir="ltr"><span>ترس</span><span>طمع</span></div>`}
 return out.length?`<div class="stats">${out.join('')}</div>`:''}
function apply(){const card=find();if(!card||card.querySelector(':scope>.fx'))return;
 const k=kind(),[color,pic,title,sub]=THEMES[k]||THEMES.verdict;card.classList.add('full');card.dataset.kind=k;card.style.setProperty('--tone',color);
 card.insertAdjacentHTML('afterbegin',`<button type="button" class="fx">✕ بستن</button><div class="banner"><div class="sky">${particles()}</div><span class="badge"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${icon[pic]}</svg></span><b>${title}</b><small>${sub}</small></div>`);
 const extra=details(k);if(extra)card.insertAdjacentHTML('beforeend',`<div class="more"><div class="sub"><span>در یک نگاه</span></div>${extra}</div>`)}
function shut(){if(!open)return;open=null;document.body.classList.remove('boxed');page.querySelectorAll('.full').forEach(c=>{c.classList.remove('full');delete c.dataset.kind;c.querySelectorAll(':scope>.fx,:scope>.banner,:scope>.more').forEach(e=>e.remove())})}
page.addEventListener('click',e=>{
 if(e.target.closest('.fx'))return history.back();
 const card=e.target.closest('.card');if(open||!card||!usable(card)||e.target.closest(OWN))return;
 const host=card.parentElement.closest(HOSTS);
 open=host?{id:host.id,i:boxes(host).indexOf(card)}:{id:card.id,i:-1};
 if(!open.id){open=null;return}
 y=scrollY;history.pushState({...history.state,full:true},'');document.body.classList.add('boxed');apply()});
addEventListener('popstate',()=>{if(open){shut();scrollTo(0,y);requestAnimationFrame(()=>scrollTo(0,y))}});
// اگر کادر با دادهٔ تازه دوباره ساخته شد، تمام‌صفحه بماند
new MutationObserver(apply).observe(page,{childList:true,subtree:true});
})();
