// عکسی که باز نشود پنهان می‌شود (بدون کد داخل HTML، به‌خاطر سیاست امنیتی)
addEventListener('error',e=>{const f=e.target?.dataset?.fail;if(f==='hide')e.target.hidden=true;else if(f==='remove')e.target.remove()},true);
(()=>{
const load=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))??d}catch{return d}};
const save=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v));return true}catch{$('status').textContent='⚠️ ذخیره نشد.';return false}};
const goodDebt=x=>x&&/^\w+$/.test(x.id)&&typeof x.name==='string'&&Number.isFinite(x.amount)&&['owe','owed'].includes(x.kind);
let allDebts=load('money-debts',[]).filter(goodDebt).map(x=>({...x,cur:CUR[x.cur]?x.cur:'T'})),debts=[],lastGoal=null,budgets=load('money-budget',{}),budget=0;
if(typeof budgets!=='object')budgets={T:Number(budgets)||0};
const view2=()=>{debts=allDebts.filter(x=>x.cur===cur);budget=budgets[cur]||0};view2();
const add=(sel,where,html)=>document.querySelector(sel).insertAdjacentHTML(where,html);

add('#hint','afterend','<div class="chips" id="chips"></div>');
const QUICK={T:[10000,50000,100000,500000,1000000],AFN:[100,500,1000,5000],USD:[5,10,50,100],EUR:[5,10,50,100]};
const chips=()=>$('chips').innerHTML=QUICK[cur].map(v=>`<button type="button" data-v="${v}">+ ${fa(v)}</button>`).join('');
$('chips').onclick=e=>{const b=e.target.closest('button');if(!b)return;$('amount').value=fa(num($('amount').value)+Number(b.dataset.v));$('amount').dispatchEvent(new Event('input'))};

document.querySelector('.quick').classList.add('four');
add('.quick','beforeend','<button id="todebt" style="--c:var(--acc)">🤝<span>قرض و طلب</span></button>');
add('.quick','afterend','<section class="card"><h2>🧮 بودجهٔ مصرف این ماه</h2><div class="track"><div class="fill" id="bfill"></div></div><div class="mut" id="btext"></div><div style="display:flex;gap:8px;margin-top:8px"><input class="field" id="budget" inputmode="numeric" placeholder="سقف مصرف ماهانه" aria-label="سقف مصرف ماهانه" style="margin:0"><button class="go" id="setbudget" style="width:auto;padding:8px 18px">ذخیره</button></div></section>');
add('.kpis','afterend','<section class="card"><h2>✨ تحلیل هوشمند</h2><div id="tips"></div></section>');
add('main','beforeend',`<div class="page" id="p-debt" hidden><h1>قرض و طلب</h1>
<div class="kpis"><div class="kpi" style="--g:linear-gradient(135deg,#0b9d6c,#34d9a0)"><span>طلب من</span><b id="owed"></b></div><div class="kpi" style="--g:linear-gradient(135deg,#e0456b,#ff8fa8)"><span>قرض من</span><b id="owe"></b></div></div>
<form class="card" id="dform" autocomplete="off"><input class="field" id="dname" placeholder="نام شخص" aria-label="نام شخص" maxlength="40" required><input class="field" id="damount" inputmode="numeric" placeholder="مبلغ به تومان" aria-label="مبلغ" required><select class="field" id="dkind" aria-label="نوع"><option value="owed">او به من بدهکار است</option><option value="owe">من به او بدهکارم</option></select><button class="go">ثبت ✨</button></form>
<section class="card"><div id="dlist" class="mut"></div><div class="mut" style="margin-top:8px">قرض و طلب در موجودی حساب نمی‌شود.</div></section></div>`);
add('#export','afterend','<button id="csv">📊 خروجی Excel</button>');

function debtsView(){
 const tot=k=>debts.filter(x=>x.kind===k&&!x.done).reduce((a,x)=>a+x.amount,0);$('owed').textContent=fa(tot('owed'));$('owe').textContent=fa(tot('owe'));
 $('dlist').innerHTML=debts.length?debts.map(x=>`<div class="row debt${x.done?' done':''}" style="--c:var(--${x.kind==='owe'?'out':'in'})"><div class="mid">${esc(x.name)}<div class="mut">${x.kind==='owe'?'من بدهکارم':'به من بدهکار است'}</div></div><span class="amt">${fa(x.amount)}</span><button data-ok="${x.id}" aria-label="تسویه">✅</button><button data-rm="${x.id}" aria-label="حذف">🗑️</button></div>`).join(''):'هیچ قرض یا طلبی ثبت نشده است.'}
const keepDebts=()=>{allDebts=allDebts.filter(x=>x.cur!==cur).concat(debts);save('money-debts',allDebts);debtsView()};
$('damount').oninput=$('budget').oninput=e=>{const n=num(e.target.value);if(!typing(e.target.value))e.target.value=n?fa(n):''};
$('dform').onsubmit=e=>{e.preventDefault();const amount=num($('damount').value),name=$('dname').value.trim();if(!amount||!name)return;debts.unshift({id:Date.now().toString(36),name,amount,kind:$('dkind').value,done:false,cur});e.target.reset();keepDebts()};
$('dlist').onclick=e=>{const b=e.target.closest('button');if(!b)return;
 if(b.dataset.ok){const x=debts.find(y=>y.id===b.dataset.ok);x.done=!x.done}
 else if(!b.dataset.sure){b.dataset.sure=1;b.textContent='حذف؟';setTimeout(()=>{delete b.dataset.sure;b.textContent='🗑️'},3000);return}
 else debts=debts.filter(x=>x.id!==b.dataset.rm);keepDebts()};
$('todebt').onclick=()=>go('debt');
$('setbudget').onclick=()=>{budget=num($('budget').value);$('budget').value='';budgets[cur]=budget;save('money-budget',budgets);render()};

function confetti(){for(let n=0;n<70;n++){const c=document.createElement('i');c.className='conf';c.style.cssText=`left:${Math.random()*100}%;background:hsl(${Math.random()*360} 90% 60%);animation-delay:${Math.random()*.8}s`;document.body.append(c);setTimeout(()=>c.remove(),3600)}}
const monthOf=off=>{const k=mkey(monthDate(off));return items.filter(x=>real(x)&&mkey(new Date(x.date+'T12:00'))===k)};
const total=(l,t)=>l.filter(x=>x.type===t).reduce((a,x)=>a+signed(x),0);
function pro(){
 const now=monthOf(0),spent=total(now,'out');
 $('bfill').style.width=budget?Math.min(100,spent/budget*100)+'%':'0';$('bfill').classList.toggle('over',!!budget&&spent>budget);
 $('btext').textContent=!budget?'سقف مصرف ماه را تعیین کنید.':spent>budget?'⚠️ '+fa(spent-budget)+' '+unit()+' بیشتر از بودجه خرج شده.':fa(budget-spent)+' '+unit()+' باقی مانده از '+fa(budget);
 const sel=monthOf(moff),prev=monthOf(moff+1),a=total(sel,'out'),b=total(prev,'out'),i=total(sel,'in'),tips=[];
 if(b)tips.push(a>b?'📊 مصرف نسبت به ماه قبل '+fa((a-b)/b*100)+'٪ بیشتر است.':'✅ مصرف نسبت به ماه قبل '+fa((b-a)/b*100)+'٪ کمتر است.');
 const big=sel.filter(x=>x.type==='out').sort((x,y)=>y.amount-x.amount)[0];if(big)tips.push('🛒 بزرگ‌ترین مصرف: '+big.cat+'، '+fa(big.amount)+' '+unit());
 if(i)tips.push(a>i?'⚠️ مصرف این ماه از درآمد بیشتر شده.':'🏦 '+fa(total(sel,'save')/i*100)+'٪ درآمد این ماه پس‌انداز شده.');
 $('tips').innerHTML=tips.length?tips.map(t=>`<div class="tip">${esc(t)}</div>`).join(''):'<div class="mut">بعد از چند ثبت، تحلیل اینجا می‌آید.</div>';
 $('remind').hidden=!(items.length>=3&&Date.now()-load('money-backup-at',0)>7*864e5);
 // تاریخچه، گروه‌بندی بر اساس روز
 let last='';document.querySelectorAll('#list .row').forEach(r=>{const d=r.querySelector('.mid .mut'),t=d.textContent;d.hidden=true;if(t!==last){last=t;const h=document.createElement('div');h.className='day-h';h.textContent=t;r.before(h)}});
 const reached=goal>0&&sum('save')>=goal;if(lastGoal===false&&reached)confetti();lastGoal=reached;
}
const base=extra;extra=()=>{base();pro()};

const file=(filename,data)=>downloads&&downloads.save({filename,data}).catch(()=>{});
$('export').onclick=async()=>{try{await downloads.save({filename:'money-backup-'+iso(new Date())+'.json',data:JSON.stringify({items:all,goals,debts:allDebts,budgets,rates:load('money-rates',{})})});save('money-backup-at',Date.now());render()}catch{}};
$('csv').onclick=()=>{const q=v=>'"'+String(v).replace(/^[=+\-@]/,"'$&").replace(/"/g,'""')+'"',N={in:'درآمد',out:'مصرف',save:'پس‌انداز'};
 file('money-'+iso(new Date())+'.csv','\ufeff'+['تاریخ,تاریخ شمسی,نوع,دسته,مبلغ,ارز,توضیح',...[...all].sort((a,b)=>a.date.localeCompare(b.date)).map(x=>[q(x.date),q(shDate(x.date)),q(N[x.type]),q(x.cat),signed(x),q(CUR[x.cur].n),q(x.note||'')].join(','))].join('\r\n'))};
$('import').onchange=async e=>{try{const d=JSON.parse(await e.target.files[0].text());for(const x of d.items.filter(valid))await store.put({...x,cur:CUR[x.cur]?x.cur:'T'});
 for(const [c,n] of Object.entries(d.goals||{T:d.goal||0}))if(CUR[c]&&Number.isFinite(n))await store.goal(n,c);
 if(Array.isArray(d.debts)){allDebts=d.debts.filter(goodDebt).map(x=>({...x,cur:CUR[x.cur]?x.cur:'T'}));save('money-debts',allDebts)}
 budgets=d.budgets||(Number.isFinite(d.budget)?{T:d.budget}:budgets);save('money-budget',budgets);if(d.rates&&typeof d.rates==='object')setRates(d.rates);view2();debtsView();render();$('status').textContent='✅ پشتیبان بازگردانده شد.'}catch{$('status').textContent='⚠️ این فایل خوانده نشد.'}e.target.value=''};

// خلاصهٔ درآمد و مصرف داخل کارت موجودی
document.querySelector('.hero').append(document.querySelector('.stats'));
let timer;
function toast(text,label,act){$('toast')?.remove();clearTimeout(timer);const t=document.createElement('div');t.id='toast';t.setAttribute('role','status');const m=document.createElement('span');m.textContent=text;t.append(m);
 if(label){const b=document.createElement('button');b.textContent=label;b.onclick=()=>{t.remove();act()};t.append(b)}document.body.append(t);timer=setTimeout(()=>t.remove(),6000)}
new MutationObserver(()=>{const m=$('status').textContent;if(m)toast(m)}).observe($('status'),{childList:true});
const submit=$('form').onsubmit;
$('form').onsubmit=e=>{const ok=store&&num($('amount').value)&&$('date').value,was=editing;submit(e);if(ok){toast(was?'✅ تغییر ذخیره شد':'✅ ثبت شد');go('home')}};
// حذف فوری با امکان برگرداندن
const listClick=$('list').onclick;
$('list').onclick=e=>{const b=e.target.closest('button');if(!b)return;if(!b.dataset.d)return listClick(e);
 const x=items.find(y=>y.id===b.dataset.d);if(!x)return;if(editing===x.id)reset();
 // دو طرف یک انتقال با هم حذف و برگردانده می‌شوند
 const pair=x.move?all.filter(y=>y.move===x.move):[x];(async()=>{for(const y of pair)await store.del(y.id)})();toast('🗑️ حذف شد','برگرداندن',async()=>{for(const y of pair)await store.put(y)})};
add('.quick','afterend','<section class="card" id="remind" hidden><h2>💾 پشتیبان بگیرید</h2><div class="mut">ثبت‌ها فقط روی همین گوشی است. اگر گوشی گم شود، از بین می‌رود.</div><button class="go" id="bnow" style="margin-top:8px">دانلود پشتیبان</button></section>');
$('bnow').onclick=()=>$('export').click();
// اسکرول انتخاب ارز
add('main','afterbegin','<div id="curs" role="group" aria-label="واحد پول">'+Object.entries(CUR).map(([k,c])=>`<button type="button" data-c="${k}"><b>${c.s}</b>${c.n}</button>`).join('')+'</div>');
function showCur(){$('unit').textContent=unit();document.querySelectorAll('#curs button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.c===cur));
 for(const id of ['amount','damount','budget','goal'])$(id).inputMode=CUR[cur].d?'decimal':'numeric';chips()}
function setCur(k){if(k===cur)return;cur=k;try{localStorage.setItem('money-cur',cur)}catch{}
 view();view2();lastGoal=null;reset();for(const id of ['damount','budget','goal'])$(id).value='';for(const id in shown)delete shown[id];for(const id of ['balance','tin','tout','tsave'])$(id).textContent=fa(0);showCur();debtsView();render()}
$('curs').onclick=e=>{const b=e.target.closest('button');if(b)setCur(b.dataset.c)};
// نرخ‌ها را کاربر وارد می‌کند: هر واحد چند تومان
let rates=load('money-rates',{});
const latin=v=>String(v).replace(/[۰-۹]/g,d=>'۰۱۲۳۴۵۶۷۸۹'.indexOf(d)).replace(/[٠-٩]/g,d=>'٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/٫/g,'.');
const rateOf=c=>c==='T'?1:Number(rates[c])>0?Number(rates[c]):0;
const others=Object.keys(CUR).filter(c=>c!=='T');
add('.hero #today','afterend','<div id="total"></div>');
add('#p-set h1','afterend','<form class="card" id="rform" autocomplete="off"><h2>💱 نرخ ارز</h2>'+others.map(c=>`<label class="rate"><span>۱ ${CUR[c].n} =</span><input class="field" id="r${c}" inputmode="decimal" placeholder="نرخ"><span>تومان</span></label>`).join('')+'<button class="go">ذخیرهٔ دستی</button><button type="button" class="go" id="rnet" style="margin-top:8px">🔄 نرخ فعلی</button><div class="mut" id="rdate"></div><a class="sitebtn" href="https://www.tgju.org/" target="_blank" rel="noopener" aria-label="دیدن نرخ‌ها در سایت tgju" title="دیدن نرخ‌ها در سایت tgju"><svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="#fff" stroke-width="1.8" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><ellipse cx="12" cy="12" rx="4" ry="9"/><path d="M3 12h18"/></svg></a></form>');
function rateFields(){for(const c of others)$('r'+c).value=rateOf(c)?Number(rates[c]).toLocaleString(LOC,{maximumFractionDigits:4}):'';
 $('rdate').textContent=rates.auto?'نرخ بازار آزاد از tgju (priceto.day)'+(rates.src?'، '+shDate(rates.src):'')+'. افغانی از نرخ جهانی دالر حساب می‌شود.':rates.at?'نرخ دستی، آخرین تغییر: '+shDate(rates.at):'نرخ روز از اینترنت گرفته می‌شود.'}
function total_(){
 const bal={};for(const x of all){const v=x.type==='in'?x.amount:x.type==='out'?-x.amount:-signed(x);bal[x.cur]=(bal[x.cur]||0)+v}
 const saved={};for(const x of all)if(x.type==='save')saved[x.cur]=(saved[x.cur]||0)+signed(x);
 const used=Object.keys(CUR).filter(c=>bal[c]||saved[c]),box=$('total');
 if(!used.some(c=>c!==cur)){box.textContent='';return}
 const missing=[...new Set([...used,cur])].filter(c=>!rateOf(c));
 if(missing.length){box.textContent='برای دیدن مجموع، نرخ '+missing.map(c=>CUR[c].n).join(' و ')+' را در تنظیمات وارد کنید.';return}
 const conv=o=>used.reduce((a,c)=>a+(o[c]||0)*rateOf(c),0)/rateOf(cur),b=conv(bal);
 box.innerHTML=`<div>مجموع همهٔ ارزها ≈ <b class="amt" style="--c:var(--ink)">${fa(b)}</b> ${unit()}</div><div>با پس‌انداز ≈ <span class="amt" style="--c:var(--ink)">${fa(b+conv(saved))}</span> ${unit()}</div>`}
$('rform').onsubmit=e=>{e.preventDefault();const next={at:iso(new Date())};
 for(const c of others){const n=Number(latin($('r'+c).value).replace(/[^\d.]/g,''));if(n>0)next[c]=n}
 rates=next;if(save('money-rates',rates)){rateFields();render();$('status').textContent='✅ نرخ‌ها ذخیره شد'}};
const prevExtra=extra;extra=()=>{prevExtra();total_()};
// صفحهٔ کیف‌ها؛ هر ارز صفحهٔ خودش را دارد
add('main','afterbegin','<div class="page" id="p-wallets" hidden><div class="whead"><h1>کیف‌های من</h1></div><div id="wlist"></div><div id="dots"></div><div class="card sum" id="wsum" hidden></div><div class="card" id="wrates"></div></div>');
const money=(n,c)=>(CUR[c].d?Math.round(n*100)/100:Math.round(n)).toLocaleString(LOC,{maximumFractionDigits:2});
// عکس جاهای تاریخی هر سرزمین از ویکی‌پدیا؛ هیچ عکسی بین دو کیف تکرار نمی‌شود
const PLACES={
 T:[['Persepolis','تخت جمشید'],['Naqsh-e Jahan Square','میدان نقش جهان'],['Azadi Tower','برج آزادی'],['Nasir-ol-Molk Mosque','مسجد نصیرالملک'],['Arg-e Bam','ارگ بم'],['Golestan Palace','کاخ گلستان'],['Tomb of Cyrus','آرامگاه کوروش']],
 AFN:[['Minaret of Jam','منار جام'],['Blue Mosque, Mazar-i-Sharif','روضهٔ مزار شریف'],['Herat Citadel','ارگ هرات'],['Band-e Amir National Park','بند امیر'],['Darul Aman Palace','قصر دارالامان'],['Gardens of Babur','باغ بابر'],['Great Mosque of Herat','مسجد جامع هرات'],['Buddhas of Bamyan','بامیان']],
 USD:[['Statue of Liberty','مجسمهٔ آزادی'],['Mount Rushmore','کوه راشمور'],['White House','کاخ سفید'],['Independence Hall','تالار استقلال'],['Golden Gate Bridge','پل گلدن گیت'],['United States Capitol','کنگرهٔ آمریکا'],['Lincoln Memorial','یادبود لینکلن']],
 EUR:[['Colosseum','کولوسئوم'],['Eiffel Tower','برج ایفل'],['Parthenon','پارتنون'],['Brandenburg Gate','دروازهٔ براندنبورگ'],['Alhambra','الحمرا'],['Sagrada Família','ساگرادا فامیلیا'],['Leaning Tower of Pisa','برج پیزا']]};
const NOTES={T:'Iranian rial',AFN:'Afghan afghani',USD:'United States one-hundred-dollar bill',EUR:'100 euro note'},NOTE_NAMES={T:'اسکناس ایران',AFN:'اسکناس افغانی',USD:'اسکناس دالر',EUR:'اسکناس یورو'};
let ratesHtml='',turn=0,photos=load('money-places2',{}),loading=false;
const ready=c=>PLACES[c].filter(([t])=>photos[t]);
const photoOf=c=>{const l=ready(c);if(!l.length)return null;const [t,name]=l[turn%l.length];return{url:photos[t].url,name}};
const setPhoto=w=>{const p=photoOf(w.dataset.w);if(!p)return;const img=w.querySelector('img');img.hidden=false;img.src=p.url;w.querySelector('.place').textContent=p.name};
const credits=()=>{const l=Object.values(photos);$('credits').hidden=!l.length;
 $('credits').querySelector('div').innerHTML=[...Object.values(PLACES).flat(),...Object.keys(NOTES).map(c=>[NOTES[c],NOTE_NAMES[c]])].filter(([t])=>photos[t]?.file).map(([t,n])=>`<a href="https://commons.wikimedia.org/wiki/File:${encodeURIComponent(photos[t].file)}" target="_blank" rel="noopener">${n}</a>`).join('، ')};
add('#p-wallets','beforeend','<details id="credits" class="mut" hidden><summary aria-label="عکس‌ها از Wikimedia Commons" title="عکس‌ها از Wikimedia Commons">عکس‌ها از Wikimedia Commons</summary><div></div></details>');
async function getPhotos(){
 const titles=[...Object.values(PLACES).flat().map(p=>p[0]),...Object.values(NOTES)];
 if(loading||titles.every(t=>photos[t]))return;loading=true;
 try{const q=(await getJSON('https://en.wikipedia.org/w/api.php?action=query&format=json&origin=*&redirects=1&prop=pageimages&piprop=thumbnail|name&pithumbsize=960&pilimit=50&titles='+encodeURIComponent(titles.join('|')))).query;
  const moved=Object.fromEntries([...(q.normalized||[]),...(q.redirects||[])].map(r=>[r.from,r.to]));
  const pages=Object.fromEntries(Object.values(q.pages).map(p=>[p.title,p])),used=new Set();
  for(const t of titles){let n=t;for(let i=0;i<3&&moved[n];i++)n=moved[n];const p=pages[n],url=p?.thumbnail?.source;
   if(url&&!used.has(url)){used.add(url);photos[t]={url,file:p.pageimage}}}
  save('money-places2',photos);document.querySelectorAll('.wallet').forEach(setPhoto);credits();render()}
 catch{}loading=false}
setInterval(()=>{if(document.hidden||$('p-wallets').hidden)return;turn++;
 document.querySelectorAll('.wallet').forEach((w,k)=>{const p=photoOf(w.dataset.w);if(!p)return;const next=new Image();next.crossOrigin='anonymous';
  next.onload=()=>setTimeout(()=>{setPhoto(w);w.querySelector('img').animate?.([{opacity:0,transform:'scale(1.15)'},{opacity:1,transform:'scale(1)'}],{duration:600,easing:'ease-out'})},k*150);
  next.src=p.url})},5000);
credits();addEventListener('online',getPhotos);
function wallets(){
 const data=Object.keys(CUR).map(c=>{const l=all.filter(x=>x.cur===c),t=k=>l.filter(x=>x.type===k).reduce((a,x)=>a+signed(x),0),i=t('in'),o=t('out'),v=t('save');return{c,i,o,v,b:i-o-v,n:l.length}});
 const cards=data.map(w=>{const p=photoOf(w.c);return `<button type="button" class="wallet" data-w="${w.c}"><span class="photo"><em>${CUR[w.c].s}</em><img crossorigin="anonymous" alt="" ${p?`src="${p.url}"`:'hidden'} data-fail="hide"><i>${CUR[w.c].s}</i><span class="place">${p?p.name:''}</span></span><span class="corner"><span class="wname">${CUR[w.c].n}</span><b class="amt" dir="ltr">${money(w.b,w.c)}</b><small>${w.v?`پس‌انداز <span class="amt">${money(w.v,w.c)}</span>`:w.n?w.n.toLocaleString(LOC)+' ثبت':'خالی'}</small></span></button>`});
 // فقط متن‌ها تازه می‌شود تا جای سواپ و عکس نپرد
 const box0=$('wlist');if(!box0.children.length){box0.innerHTML=cards.join('');$('dots').innerHTML=cards.map(()=>'<i></i>').join('');mark()}
 else{const t=document.createElement('template');t.innerHTML=cards.join('');[...box0.children].forEach((el,k)=>el.querySelector('.corner').replaceWith(t.content.children[k].querySelector('.corner')))}
 // تابلوی نرخ با عکس اسکناس هر کشور
 const note=c=>{const p=photos[NOTES[c]];return `<span class="note"><em>${CUR[c].s}</em>${p?`<img crossorigin="anonymous" alt="" src="${p.url}" data-fail="remove">`:''}</span>`};
 const html=`<div class="rhead">${note('T')}<span><b>نرخ ارز</b><small>${rates.auto&&rates.src?`نرخ ${shDate(rates.src)} · منبع: tgju`:rates.at?'نرخ دستی':'نرخ روز از اینترنت گرفته می‌شود.'}</small></span>`+'<a class="sitebtn" href="https://www.tgju.org/" target="_blank" rel="noopener" aria-label="دیدن نرخ‌ها در سایت tgju" title="دیدن نرخ‌ها در سایت tgju"><svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="#fff" stroke-width="1.8" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><ellipse cx="12" cy="12" rx="4" ry="9"/><path d="M3 12h18"/></svg></a>'+`</div>`+others.map((c,k)=>`<div class="rrow" data-w="${c}" style="--n:${k}">${note(c)}<span class="rname">${(1).toLocaleString(LOC)} ${CUR[c].n}</span><span class="rval"><b>${rateOf(c)?money(rateOf(c),'T'):'—'}</b><small>تومان</small></span></div>`).join('');
 // فقط وقتی چیزی عوض شده، تا انیمیشن از سر شروع نشود
 if(html!==ratesHtml){ratesHtml=html;$('wrates').innerHTML=html}
 const used=data.filter(w=>w.b),box=$('wsum');box.hidden=!used.some(w=>w.c!=='T');
 if(box.hidden)return;
 const missing=used.filter(w=>!rateOf(w.c));
 box.innerHTML=missing.length?'<div class="mut">برای دیدن جمع همه، نرخ '+missing.map(w=>CUR[w.c].n).join(' و ')+' را در تنظیمات وارد کنید.</div>':'<div class="mut">جمع همهٔ کیف‌ها (بدون پس‌انداز)</div><b class="amt">'+money(used.reduce((a,w)=>a+w.b*rateOf(w.c),0),'T')+'</b> تومان'}
// کارتی که دیده می‌شود، ارز فعال است
const seenCard=()=>{const l=$('wlist'),mid=l.getBoundingClientRect().left+l.clientWidth/2;return[...l.children].findIndex(c=>{const r=c.getBoundingClientRect();return r.left<=mid&&r.right>=mid})};
const mark=(k=Object.keys(CUR).indexOf(cur))=>[...$('dots').children].forEach((d,n)=>d.classList.toggle('on',n===k));
let settle;$('wlist').addEventListener('scroll',()=>{const k=seenCard();if(k<0)return;mark(k);clearTimeout(settle);settle=setTimeout(()=>{if(!$('p-wallets').hidden)setCur($('wlist').children[seenCard()]?.dataset.w||cur)},200)},{passive:true});
const toCard=()=>{const c=$('wlist').querySelector(`[data-w="${cur}"]`);if(c)c.scrollIntoView({inline:'center',block:'nearest',behavior:'instant'});mark()};
$('wlist').onclick=e=>{const b=e.target.closest('[data-w]');if(!b)return;setCur(b.dataset.w);go('home')};
const walletExtra=extra;extra=()=>{walletExtra();wallets()};
document.querySelector('#p-home .top h1').id='wtitle';
add('#p-home','afterbegin','<button type="button" id="back">→ همهٔ کیف‌ها</button>');
$('back').onclick=()=>go('wallets');
const homeBtn=document.querySelector('nav [data-go=home]');homeBtn.dataset.go='wallets';homeBtn.onclick=()=>go('wallets');
homeBtn.querySelector('span').textContent='کیف‌ها';
// دکمهٔ برگشت گوشی: یک صفحه عقب، نه خروج از برنامه
const baseGo=go,show=p=>{baseGo(p);document.body.dataset.page=p;if(p==='wallets')toCard()};
const kept=history.state?.s;let stack=['wallets'];history.replaceState({s:stack},'');
go=p=>{const at=stack.indexOf(p);show(p);
 if(at<0){stack=[...stack,p];history.pushState({s:stack},'')}
 else if(at<stack.length-1){const n=stack.length-1-at;stack=stack.slice(0,at+1);history.go(-n)}};
addEventListener('popstate',e=>{const was=document.body.dataset.page;stack=e.state?.s||['wallets'];const p=stack[stack.length-1];if(was==='add'&&p!=='add'&&editing)reset();show(p)});
const baseShow=showCur;showCur=()=>{baseShow();document.body.dataset.cur=cur;$('wtitle').textContent='کیف '+unit();
 $('damount').placeholder='مبلغ به '+unit()};
// نرخ آنلاین: دالر و یورو از بازار آزاد (ریال)، افغانی از نسبت جهانی آن به دالر
const getJSON=async u=>{const r=await fetch(u,{signal:AbortSignal.timeout(10000),cache:'no-store'});if(!r.ok)throw 0;return r.json()};
const good=n=>Number.isFinite(n)&&n>0;
let busy=false;
async function online(manual){if(busy)return;busy=true;
 const API='https://api.priceto.day/v1/latest/irr/';
 const [u,e,w]=await Promise.allSettled([getJSON(API+'usd'),getJSON(API+'euro'),getJSON('https://cdn.jsdelivr.net/npm/@fawazahmed0/currency-api@latest/v1/currencies/usd.json')]);
 const toman=r=>r.status==='fulfilled'&&good(r.value.price)?r.value.price/10:0;
 const usd=toman(u),eur=toman(e),afn=w.status==='fulfilled'?Number(w.value.usd?.afn):0;busy=false;
 // اگر در این فاصله نرخ دستی ذخیره شده، دست نمی‌خورد
 if(!manual&&rates.at&&!rates.auto)return;
 if(!usd){if(manual)$('status').textContent='⚠️ نرخ گرفته نشد. بعداً دوباره امتحان کنید.';return}
 rates={...rates,USD:usd,at:iso(new Date()),auto:true,got:Date.now()};
 const t=new Date(u.value.time);if(!isNaN(t))rates.src=iso(t);
 if(eur)rates.EUR=eur;if(good(afn))rates.AFN=Math.round(usd/afn*100)/100;
 save('money-rates',rates);rateFields();render();
 if(manual)$('status').textContent=eur&&good(afn)?'✅ نرخ‌ها تازه شد':'⚠️ بعضی نرخ‌ها گرفته نشد.'}
$('rnet').onclick=()=>{$('status').textContent='⏳ در حال گرفتن نرخ…';online(true)};
// خودکار، حداکثر ساعتی یک بار؛ نرخ دستی شما عوض نمی‌شود
const auto=()=>{if((!rates.at||rates.auto)&&!(Date.now()-rates.got<36e5))online(false)};
document.addEventListener('visibilitychange',()=>{if(!document.hidden)auto()});
auto();getPhotos();
rateFields();window.setRates=r=>{rates=r;save('money-rates',rates);rateFields()};
showCur();debtsView();render();go('wallets');
// بعد از رفرش روی همان صفحه بمان (پس از ساخته‌شدن همهٔ صفحه‌ها صدا زده می‌شود)
window.resume=()=>{const p=kept?.[kept.length-1];if(!p||!document.getElementById('p-'+p))return;stack=kept;history.replaceState({s:stack},'');show(p);return p};
})();

// دکمهٔ نصب در صفحهٔ اول؛ اگر مرورگر پنجرهٔ نصب ندهد، راه دستی را نشان می‌دهد
(()=>{const btn=document.getElementById('install'),help=document.createElement('div');
help.className='card mut';help.hidden=true;
document.querySelector('.whead').append(btn);document.querySelector('.whead').after(help);
const installed=()=>matchMedia('(display-mode: standalone)').matches||navigator.standalone;
btn.hidden=installed();
btn.onclick=async()=>{if(prompt_){const p=prompt_;prompt_=null;p.prompt();if((await p.userChoice).outcome==='accepted')btn.hidden=help.hidden=true;return}
 help.hidden=false;help.textContent=/iphone|ipad/i.test(navigator.userAgent)?'در Safari دکمهٔ اشتراک‌گذاری را بزنید، بعد «Add to Home Screen».':'در Chrome منوی سه‌نقطه ⋮ را باز کنید و «نصب برنامه» یا «Add to Home screen» را بزنید. اگر قبلاً نصب کرده‌اید، آیکن آن در فهرست برنامه‌های گوشی است.'};
addEventListener('appinstalled',()=>{btn.hidden=help.hidden=true})})();
