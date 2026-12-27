// کیف پول من — هستهٔ سادهٔ برنامه
// ترتیب فایل: ۱) ابزارها  ۲) معلومات  ۳) صفحه‌ها  ۴) ثبت  ۵) تنظیمات  ۶) رفتن بین صفحه‌ها
const $=id=>document.getElementById(id);
const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const load=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))??d}catch{return d}};
const save=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v));return true}catch{$('status').textContent='⚠️ ذخیره نشد.';return false}};
const pref=(k,v)=>{try{if(v===undefined)return localStorage.getItem(k);localStorage.setItem(k,v)}catch{}};
// تغییر زبان، با ماندن روی همان صفحه (ربات هم از این استفاده می‌کند)
function setLang(l,key='money-lang'){try{localStorage.setItem(key,l);sessionStorage.setItem('money-open','1');sessionStorage.setItem('money-away',Date.now())}catch{}location.reload()}

// ── معلومات ──
const CUR={T:{n:'تومان'},AFN:{n:'افغانی'},USD:{n:'دالر',d:1},EUR:{n:'یورو',d:1}};
const TYPES={in:{n:'درآمد',i:'📥'},out:{n:'مصرف',i:'🛒'},save:{n:'پس‌انداز',i:'🏦'}};
const CATS={in:['حقوق / مزد','کار روزانه','حواله / کمک','فروش','سایر'],out:['خوراک','کرایه خانه','رفت‌وآمد','موبایل و اینترنت','لباس','دوا و درمان','خانواده','سایر'],save:['پس‌انداز عمومی','برای خانه','برای سفر','روز مبادا','برداشت از پس‌انداز']};
let cal=pref('cal')==='fa-AF'?'fa-AF':'fa-IR';
let cur=CUR[pref('money-cur')]?pref('money-cur'):'T';
const valid=x=>x&&TYPES[x.type]&&Number.isFinite(x.amount)&&/^\d{4}-\d\d-\d\d$/.test(x.date)&&/^[\w-]+$/.test(x.id);
const clean=l=>(Array.isArray(l)?l:[]).filter(valid).map(x=>({...x,cur:CUR[x.cur]?x.cur:'T'}));
let all=clean(load('money',{}).items);
// بخش‌های دیگر فایل ذخیره (مثل هدف) دست‌نخورده می‌مانند
const keep=()=>{save('money',{...load('money',{}),items:all});render()};
// برداشت از پس‌انداز مقدار منفی پس‌انداز است
const signed=x=>x.type==='save'&&x.cat==='برداشت از پس‌انداز'?-x.amount:x.amount;
const total=(l,t)=>l.filter(x=>x.type===t).reduce((a,x)=>a+signed(x),0);

// ── عدد و تاریخ ──
const fa=n=>(CUR[cur].d?Math.round(n*100)/100:Math.round(n)).toLocaleString(LOC,{maximumFractionDigits:2});
const latin=v=>String(v).replace(/[۰-۹]/g,d=>'۰۱۲۳۴۵۶۷۸۹'.indexOf(d)).replace(/[٠-٩]/g,d=>'٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/٫/g,'.');
const num=v=>{const t=latin(v);if(!CUR[cur].d)return Number(t.replace(/[^\d]/g,''));return Number(t.replace(/[^\d.]/g,'').match(/^\d*(\.\d{0,2})?/)[0])||0};
const iso=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
const jalali=(d,o)=>d.toLocaleDateString((LANG==='fa'?cal:LOC)+'-u-ca-persian',o);
const shDate=s=>jalali(new Date(s+'T12:00'),{day:'numeric',month:'long',year:'numeric'});
const part=(d,o)=>d.toLocaleDateString('en-US-u-ca-persian',o);
const mkey=d=>part(d,{year:'numeric',month:'numeric'});
function monthDate(off){const d=new Date();d.setHours(12);for(let k=0;k<off;k++)d.setDate(d.getDate()-parseInt(part(d,{day:'numeric'})));return d}

// ── صفحهٔ اول ──
let moff=0;
function render(){
 const mine=all.filter(x=>x.cur===cur);
 $('balance').textContent=fa(total(mine,'in')-total(mine,'out')-total(mine,'save'));
 $('unit').textContent=CUR[cur].n;document.body.dataset.cur=cur;
 $('saved').textContent=fa(total(mine,'save'));
 // دکمه‌های ارز فقط وقتی که بیشتر از یک ارز دارید
 const used=Object.keys(CUR).filter(c=>c===cur||all.some(x=>x.cur===c));
 $('cpick').hidden=used.length<2;
 $('cpick').innerHTML=used.map(c=>`<button type="button" class="tab" data-c="${c}" style="--c:var(--acc)" aria-pressed="${c===cur}">${CUR[c].n}</button>`).join('');
 const d=monthDate(moff),key=mkey(d),m=mine.filter(x=>mkey(new Date(x.date+'T12:00'))===key).sort((a,b)=>b.date.localeCompare(a.date)||b.at-a.at);
 $('mname').textContent=jalali(d,{month:'long',year:'numeric'});$('nextm').disabled=!moff;
 const real=m.filter(x=>!x.move);
 for(const t of ['in','out','save'])$('t'+t).textContent=fa(total(real,t));
 $('list').innerHTML=m.length?m.map(x=>`<div class="row" style="--c:var(--${x.type})"><span style="font-size:22px">${TYPES[x.type].i}</span><div class="mid">${esc(x.cat)}${x.note?' · '+esc(x.note):''}<div class="mut">${shDate(x.date)}</div></div><span class="amt">${x.type==='out'||signed(x)<0?'−':'+'}${fa(x.amount)}</span><button data-e="${x.id}" aria-label="ویرایش">✏️</button><button data-d="${x.id}" aria-label="حذف">🗑️</button></div>`).join(''):'<div class="mut">در این ماه چیزی ثبت نشده. از دکمهٔ ➕ شروع کنید.</div>';
}
$('prevm').onclick=()=>{moff++;render()};$('nextm').onclick=()=>{moff--;render()};
function setCur(c){cur=c;pref('money-cur',c);render()}
$('cpick').onclick=e=>{const b=e.target.closest('button');if(b)setCur(b.dataset.c)};

// ── ثبت و ویرایش ──
let type='out',editing=null;
function setType(t){type=t;document.querySelectorAll('[data-t]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.t===t));$('cat').innerHTML=CATS[t].map(c=>`<option>${c}</option>`).join('')}
const ago=n=>{const d=new Date();d.setDate(d.getDate()-n);return iso(d)};
function markDay(){document.querySelectorAll('[data-ago]').forEach(b=>b.setAttribute('aria-pressed',$('date').value===ago(+b.dataset.ago)));$('jdate').textContent=$('date').value?shDate($('date').value):''}
function reset(){editing=null;$('amount').value=$('note').value=$('hint').textContent='';$('date').value=ago(0);$('cur').value=cur;setType(type);$('ftitle').textContent='ثبت جدید';$('go').textContent='ثبت کن';markDay()}
document.querySelectorAll('[data-t]').forEach(b=>b.onclick=()=>setType(b.dataset.t));
document.querySelectorAll('[data-ago]').forEach(b=>b.onclick=()=>{$('date').value=ago(+b.dataset.ago);markDay()});
$('date').oninput=markDay;
$('cur').onchange=()=>{setCur($('cur').value);$('amount').value=''};
$('amount').oninput=e=>{const v=e.target.value,n=num(v);
 if(!(CUR[cur].d&&/[.٫][0-9۰-۹]?0?$/.test(v)))e.target.value=n?fa(n):'';
 $('hint').textContent=!n?'':cur==='T'&&n>=1e6?'≈ '+(n/1e6).toLocaleString(LOC,{maximumFractionDigits:3})+' میلیون تومان':fa(n)+' '+CUR[cur].n};
$('form').onsubmit=e=>{e.preventDefault();const amount=num($('amount').value);
 if(!amount||!$('date').value){$('hint').textContent='لطفاً مبلغ و تاریخ را وارد کنید.';return}
 const old=all.find(x=>x.id===editing);
 const x={...old,id:editing||Date.now().toString(36)+Math.random().toString(36).slice(2,7),type,amount,cur,cat:$('cat').value,date:$('date').value,note:$('note').value.trim(),at:old?old.at:Date.now()};
 all=all.filter(y=>y.id!==x.id).concat(x);keep();
 $('status').textContent=old?'✅ تغییر ذخیره شد':'✅ ثبت شد';reset();go('home')};
$('list').onclick=e=>{const b=e.target.closest('button');if(!b)return;
 if(b.dataset.e){const x=all.find(y=>y.id===b.dataset.e);if(x.move){$('status').textContent='برای تغییر انتقال، آن را حذف و دوباره ثبت کنید.';return}
  type=x.type;reset();editing=x.id;$('cat').value=x.cat;$('amount').value=fa(x.amount);$('date').value=x.date;$('note').value=x.note||'';$('ftitle').textContent='ویرایش';$('go').textContent='ذخیره تغییرات';markDay();go('add')}
 else{const x=all.find(y=>y.id===b.dataset.d);
  // دو طرف یک انتقال با هم حذف و برگردانده می‌شوند
  const gone=x.move?all.filter(y=>y.move===x.move):[x];all=all.filter(y=>!gone.includes(y));keep();
  toast('🗑️ حذف شد','برگرداندن',()=>{all=all.concat(gone);keep()})}};

// ── پیام کوتاه پایین صفحه ──
let timer;
function toast(text,label,act){$('toast')?.remove();clearTimeout(timer);const t=document.createElement('div');t.id='toast';t.setAttribute('role','status');const m=document.createElement('span');m.textContent=text;t.append(m);
 if(label){const b=document.createElement('button');b.textContent=label;b.onclick=()=>{t.remove();act()};t.append(b)}document.body.append(t);timer=setTimeout(()=>t.remove(),5000)}
new MutationObserver(()=>{const m=$('status').textContent;if(m){toast(m);$('status').textContent=''}}).observe($('status'),{childList:true});

// ── تنظیمات ──
const dq=matchMedia('(prefers-color-scheme:dark)');
function theme(t){const root=document.documentElement;if(t==='light'||t==='dark')root.dataset.theme=t;else delete root.dataset.theme;
 $('themeq').textContent=(root.dataset.theme||(dq.matches?'dark':'light'))==='dark'?'☀':'🌙';
 document.querySelectorAll('[data-th]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.th===(root.dataset.theme||'auto')))}
const pickTheme=t=>{pref('theme',t);theme(t)};
document.querySelectorAll('[data-th]').forEach(b=>b.onclick=()=>pickTheme(b.dataset.th));
$('themeq').onclick=()=>pickTheme((document.documentElement.dataset.theme||(dq.matches?'dark':'light'))==='dark'?'light':'dark');
dq.onchange=()=>theme(pref('theme'));
document.querySelectorAll('#langs [data-lang]').forEach(b=>{b.setAttribute('aria-pressed',b.dataset.lang===LANG);b.onclick=()=>{if(b.dataset.lang!==LANG)setLang(b.dataset.lang)}});
const calLabel=()=>$('cal').textContent='📅 ماه‌ها: '+(cal==='fa-IR'?'ایرانی':'افغانی');
$('cal').onclick=()=>{cal=cal==='fa-IR'?'fa-AF':'fa-IR';pref('cal',cal);calLabel();render()};

// پشتیبان: همهٔ معلومات پول، حتی بخش‌هایی که فعلاً در برنامه نیست (مثل قرض‌ها)
$('export').onclick=()=>{const money=load('money',{});
 const data={items:all,goals:money.goals,debts:load('money-debts',[]),budgets:load('money-budget',{}),rates:load('money-rates',{})};
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(data)],{type:'application/json'}));a.download='money-backup-'+ago(0)+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)};
$('import').onchange=async e=>{try{const d=JSON.parse(await e.target.files[0].text());
 const found=clean(d.items),ids=new Set(found.map(x=>x.id));all=all.filter(x=>!ids.has(x.id)).concat(found);
 if(d.goals)save('money',{...load('money',{}),goals:d.goals});
 if(Array.isArray(d.debts))save('money-debts',d.debts);
 if(d.budgets)save('money-budget',d.budgets);
 keep();$('status').textContent='✅ پشتیبان بازگردانده شد.'}catch{$('status').textContent='⚠️ این فایل خوانده نشد.'}e.target.value=''};

// ── رفتن بین صفحه‌ها؛ دکمهٔ برگشت گوشی یک صفحه عقب می‌رود ──
function show(p){document.querySelectorAll('.page').forEach(e=>e.hidden=e.id!=='p-'+p);
 document.querySelectorAll('nav button').forEach(b=>b.dataset.go===p?b.setAttribute('aria-current','page'):b.removeAttribute('aria-current'));document.body.dataset.page=p;scrollTo(0,0)}
const kept=history.state?.s;let stack=['home'];history.replaceState({s:stack},'');
function go(p){const at=stack.indexOf(p);show(p);
 if(at<0){stack=[...stack,p];history.pushState({s:stack},'')}
 else if(at<stack.length-1){const n=stack.length-1-at;stack=stack.slice(0,at+1);history.go(-n)}}
addEventListener('popstate',e=>{stack=e.state?.s||['home'];show(stack[stack.length-1])});
// بعد از رفرش روی همان صفحه بمان (ربات بعد از ساختن صفحهٔ خودش صدا می‌زند)
window.resume=()=>{const p=kept?.[kept.length-1];if(!p||!$('p-'+p))return;stack=kept;history.replaceState({s:stack},'');show(p);return p};
document.querySelectorAll('[data-go]').forEach(b=>b.onclick=()=>{if(b.dataset.go==='add')reset();go(b.dataset.go)});

theme(pref('theme'));calLabel();setType(type);reset();render();show('home');
if('serviceWorker' in navigator)navigator.serviceWorker.register('sw.js').catch(()=>{});
