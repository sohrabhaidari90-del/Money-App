const DLOC=()=>LANG==='fa'?cal:LOC;
const $=id=>document.getElementById(id);
const CATS={in:['حقوق / مزد','کار روزانه','حواله / کمک','فروش','سایر'],out:['خوراک','کرایه خانه','رفت‌وآمد','موبایل و اینترنت','لباس','دوا و درمان','خانواده','سایر'],save:['پس‌انداز عمومی','برای خانه','برای سفر','روز مبادا','برداشت از پس‌انداز']};
const ICON={in:'📥',out:'🛒',save:'🏦'};
let items=[],goal=0,type='in',editing=null,store=null,cal='fa-IR',seen=null,downloads=null;
const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const CUR={T:{n:'تومان',s:'ت'},AFN:{n:'افغانی',s:'؋'},USD:{n:'دالر',s:'$',d:1},EUR:{n:'یورو',s:'€',d:1}};
let cur='T',all=[],goals={};try{const c=localStorage.getItem('money-cur');if(CUR[c])cur=c}catch{}
const unit=()=>CUR[cur].n;
const fa=n=>(CUR[cur].d?Math.round(n*100)/100:Math.round(n)).toLocaleString(LOC,{maximumFractionDigits:2});
const num=v=>{let t=String(v).replace(/[۰-۹]/g,d=>'۰۱۲۳۴۵۶۷۸۹'.indexOf(d)).replace(/[٠-٩]/g,d=>'٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/٫/g,'.');
 if(!CUR[cur].d)return Number(t.replace(/[^\d]/g,''));const m=t.replace(/[^\d.]/g,'').match(/^\d*(\.\d{0,2})?/);return Number(m[0])||0};
// هنگام نوشتن اعشار، متن دست‌نخورده می‌ماند
const typing=v=>CUR[cur].d&&/[.٫][0-9۰-۹]?0?$/.test(v);
const iso=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
const shDate=s=>new Date(s+'T12:00').toLocaleDateString(DLOC()+'-u-ca-persian',{day:'numeric',month:'long',year:'numeric'});
const valid=x=>x&&['in','out','save'].includes(x.type)&&Number.isFinite(x.amount)&&/^\d{4}-\d\d-\d\d$/.test(x.date)&&/^[\w-]+$/.test(x.id);
// برداشت از پس‌انداز مقدار منفی پس‌انداز است
const signed=x=>x.type==='save'&&x.cat==='برداشت از پس‌انداز'?-x.amount:x.amount;
const sum=(t,f=()=>true)=>items.filter(x=>x.type===t&&f(x)).reduce((a,x)=>a+signed(x),0);
const real=x=>!x.move;
const shown={};
function count(id,to){const el=$(id),from=shown[id]||0;shown[id]=to;if(from===to){el.textContent=fa(to);return}
 const t0=performance.now();(function step(t){if(shown[id]!==to)return;const p=Math.min(1,(t-t0)/900);el.textContent=fa(from+(to-from)*(1-(1-p)**3));if(p<1)requestAnimationFrame(step)})(t0);
 setTimeout(()=>{if(shown[id]===to)el.textContent=fa(to)},1000)}
function render(){
 const i=sum('in',real),o=sum('out',real),s=sum('save'),td=iso(new Date());
 count('balance',sum('in')-sum('out')-s);count('tin',i);count('tout',o);count('tsave',s);
 $('today').textContent='امروز: +'+fa(sum('in',x=>real(x)&&x.date===td))+' وارده  •  −'+fa(sum('out',x=>real(x)&&x.date===td))+' مصرف';
 const pct=goal?Math.max(0,Math.min(100,s/goal*100)):0;$('goalfill').style.width=pct+'%';
 $('goaltext').textContent=goal?fa(s)+' از '+fa(goal)+' '+unit()+' ('+fa(pct)+'٪)'+(pct>=100?' 🎉 به هدف رسیدید!':''):'هنوز هدفی تعیین نشده است.';
 const days=[...Array(7)].map((_,k)=>{const d=new Date();d.setDate(d.getDate()-6+k);const key=iso(d);return{d,a:sum('in',x=>real(x)&&x.date===key),b:sum('out',x=>real(x)&&x.date===key)}});
 const max=Math.max(1,...days.flatMap(d=>[d.a,d.b]));
 if(!$('bars').children.length)$('bars').innerHTML=days.map(d=>'<div class="day"><div class="pair"><i style="background:var(--in)"></i><i style="background:var(--out)"></i></div><span></span></div>').join('');
 requestAnimationFrame(()=>days.forEach((d,k)=>{const c=$('bars').children[k],b=c.querySelectorAll('i');b[0].style.height=d.a/max*100+'%';b[1].style.height=d.b/max*100+'%';b[0].title=fa(d.a);b[1].title=fa(d.b);c.querySelector('span').textContent=d.d.toLocaleDateString(LOC,{weekday:'narrow'})}));
 const by={};items.filter(x=>x.type==='out'&&real(x)).forEach(x=>by[x.cat]=(by[x.cat]||0)+x.amount);
 const e=Object.entries(by).sort((a,b)=>b[1]-a[1]);
 $('cats').innerHTML=e.length?e.map(([k,v])=>`<div class="cr">${esc(k)} — ${fa(v)} ${unit()}<div class="track"><div class="fill" style="width:${v/o*100}%"></div></div></div>`).join(''):'هنوز مصرفی ثبت نشده است.';
 const f=$('filter').value,l=items.filter(x=>(!f||x.type===f)&&(x.cat+' '+(x.note||'')).includes($('q').value.trim())).sort((a,b)=>b.date.localeCompare(a.date)||b.at-a.at);
 $('list').innerHTML=l.length?l.map(x=>`<div class="row${seen&&!seen.has(x.id)?' new':''}" style="--c:var(--${x.type})"><span style="font-size:22px">${ICON[x.type]}</span><div class="mid">${esc(x.cat)}${x.note?' · '+esc(x.note):''}<div class="mut">${shDate(x.date)}</div></div><span class="amt">${x.type==='out'||signed(x)<0?'−':'+'}${fa(x.amount)}</span><button data-e="${x.id}" aria-label="ویرایش">✏️</button><button data-d="${x.id}" aria-label="حذف">🗑️</button></div>`).join(''):'هنوز چیزی ثبت نشده است.';
 extra();seen=new Set(items.map(x=>x.id));
}
let moff=0;
const PC=['#6e6a9e','#a86b76','#b0935f','#557f70','#587595','#a97a63','#85709a','#6b7280'];
const pf=(d,o)=>d.toLocaleDateString('en-US-u-ca-persian',o);
const mkey=d=>pf(d,{year:'numeric',month:'numeric'});
function monthDate(off){const d=new Date();d.setHours(12);for(let k=0;k<off;k++)d.setDate(d.getDate()-parseInt(pf(d,{day:'numeric'})));return d}
function extra(){
 const d=monthDate(moff),key=mkey(d),m=items.filter(x=>real(x)&&mkey(new Date(x.date+'T12:00'))===key);
 const tot=t=>m.filter(x=>x.type===t).reduce((a,x)=>a+signed(x),0),i=tot('in'),o=tot('out');
 $('mname').textContent=d.toLocaleDateString(DLOC()+'-u-ca-persian',{month:'long',year:'numeric'});$('nextm').disabled=!moff;
 $('min').textContent=fa(i);$('mout').textContent=fa(o);$('msave').textContent=fa(tot('save'));
 $('mavg').textContent=fa(o/Math.max(1,parseInt(pf(d,{day:'numeric'}))));
 const by={};m.filter(x=>x.type==='out').forEach(x=>by[x.cat]=(by[x.cat]||0)+x.amount);
 let at=0;const e=Object.entries(by).sort((a,b)=>b[1]-a[1]);
 const stops=e.map(([k,v],n)=>`${PC[n%8]} ${at}% ${at+=v/o*100}%`);
 $('donut').style.background=e.length?`conic-gradient(${stops})`:'var(--line)';
 $('dpct').textContent=i?fa(o/i*100)+'٪':'—';
 $('legend').innerHTML=e.length?e.map(([k,v],n)=>`<div><i style="background:${PC[n%8]}"></i>${esc(k)}: ${fa(v/o*100)}٪</div>`).join(''):'در این ماه مصرفی ثبت نشده.';
 const ms=[5,4,3,2,1,0].map(n=>{const d=monthDate(n),k=mkey(d),l=items.filter(x=>real(x)&&mkey(new Date(x.date+'T12:00'))===k),t=y=>l.filter(x=>x.type===y).reduce((a,x)=>a+x.amount,0);return{n:d.toLocaleDateString(DLOC()+'-u-ca-persian',{month:'short'}),a:t('in'),b:t('out')}});
 const max=Math.max(1,...ms.flatMap(x=>[x.a,x.b]));
 $('mbars').innerHTML=ms.map(x=>`<div class="day"><div class="pair"><i style="background:var(--in);height:${x.a/max*100}%"></i><i style="background:var(--out);height:${x.b/max*100}%"></i></div>${x.n}</div>`).join('');
 const r=[...items].sort((a,b)=>b.date.localeCompare(a.date)||b.at-a.at).slice(0,4);
 $('recent').innerHTML=r.length?r.map(x=>`<div class="row" style="--c:var(--${x.type})"><span style="font-size:22px">${ICON[x.type]}</span><div class="mid">${esc(x.cat)}<div class="mut">${shDate(x.date)}</div></div><span class="amt">${x.type==='out'||signed(x)<0?'−':'+'}${fa(x.amount)}</span></div>`).join(''):'هنوز چیزی ثبت نشده. از دکمهٔ ➕ شروع کنید.';
 const h=new Date().getHours();$('hello').textContent=h<12?'صبح بخیر':h<17?'روز بخیر':'شب بخیر';
 $('nowdate').textContent=new Date().toLocaleDateString(DLOC()+'-u-ca-persian',{weekday:'long',day:'numeric',month:'long'});
}
function go(p){document.querySelectorAll('.page').forEach(e=>e.hidden=e.id!=='p-'+p);
 document.querySelectorAll('nav button').forEach(b=>b.dataset.go===p?b.setAttribute('aria-current','page'):b.removeAttribute('aria-current'));scrollTo(0,0)}
document.querySelectorAll('[data-go]').forEach(b=>b.onclick=()=>{if(b.dataset.go==='add'&&!editing)reset();go(b.dataset.go)});
document.querySelectorAll('[data-add]').forEach(b=>b.onclick=()=>{reset();setType(b.dataset.add);go('add')});
$('prevm').onclick=()=>{moff++;render()};$('nextm').onclick=()=>{moff--;render()};$('q').oninput=()=>render();
const pref=(k,v)=>{try{if(v===undefined)return localStorage.getItem(k);localStorage.setItem(k,v)}catch{}};
const dq=matchMedia('(prefers-color-scheme:dark)');
function theme(t){const root=document.documentElement;if(t==='light'||t==='dark')root.dataset.theme=t;else delete root.dataset.theme;
 const dark=(root.dataset.theme||(dq.matches?'dark':'light'))==='dark';
 $('themeq').textContent=dark?'☀':'🌙';
 document.querySelectorAll('[data-th]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.th===(root.dataset.theme||'auto')))}
const pick=t=>{pref('theme',t);theme(t)};
document.querySelectorAll('[data-th]').forEach(b=>b.onclick=()=>pick(b.dataset.th));
$('themeq').onclick=()=>pick((document.documentElement.dataset.theme||(dq.matches?'dark':'light'))==='dark'?'light':'dark');
dq.onchange=()=>theme(pref('theme'));theme(pref('theme'));
document.body.classList.toggle('blur',pref('blur')==='1');
$('eye').onclick=()=>pref('blur',document.body.classList.toggle('blur')?'1':'0');
go('home');
function setType(t){type=t;document.querySelectorAll('.tab[data-t]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.t===t));$('cat').innerHTML=CATS[t].map(c=>`<option>${c}</option>`).join('')}
function reset(){editing=null;$('amount').value=$('note').value=$('hint').textContent='';$('date').value=iso(new Date());$('ftitle').textContent='➕ ثبت جدید';$('cancel').hidden=true;$('go').textContent='ثبت کن ✨'}
const fail=()=>{$('status').textContent='⚠️ ذخیره نشد. اینترنت را بررسی کنید و دوباره امتحان کنید.'};
function burst(t){const r=$('go').getBoundingClientRect();for(let k=0;k<12;k++){const c=document.createElement('span');c.className='coin';c.textContent=t==='out'?'💸':t==='save'?'⭐':'🪙';c.style.cssText=`left:${r.left+r.width/2}px;top:${r.top}px;--x:${(Math.random()-.5)*280}px;--y:${-60-Math.random()*220}px`;document.body.append(c);setTimeout(()=>c.remove(),1000)}}
document.querySelectorAll('.tab[data-t]').forEach(b=>b.onclick=()=>setType(b.dataset.t));
$('amount').oninput=$('goal').oninput=e=>{const n=num(e.target.value);if(!typing(e.target.value))e.target.value=n?fa(n):'';if(e.target.id==='amount')$('hint').textContent=!n?'':cur==='T'&&n>=1e6?'≈ '+(n/1e6).toLocaleString(LOC,{maximumFractionDigits:3})+' میلیون تومان':fa(n)+' '+unit()};
$('form').onsubmit=async e=>{e.preventDefault();const amount=num($('amount').value);
 if(!store)return;if(!amount||!$('date').value){$('hint').textContent='لطفاً مبلغ و تاریخ را وارد کنید.';return}
 const old=items.find(x=>x.id===editing);
 const x={id:editing||Date.now().toString(36)+Math.random().toString(36).slice(2,7),type,amount,cat:$('cat').value,date:$('date').value,note:$('note').value.trim(),at:old?old.at:Date.now()};
 burst(type);reset();try{await store.put(x)}catch{fail()}};
$('cancel').onclick=reset;$('filter').onchange=render;
$('list').onclick=async e=>{const b=e.target.closest('button');if(!b)return;
 if(b.dataset.e){const x=items.find(y=>y.id===b.dataset.e);if(x.move){$('status').textContent='برای تغییر انتقال، آن را حذف و دوباره ثبت کنید.';return}editing=x.id;setType(x.type);$('cat').value=x.cat;$('amount').value=fa(x.amount);$('date').value=x.date;$('note').value=x.note||'';$('ftitle').textContent='✏️ ویرایش';$('go').textContent='ذخیره تغییرات';$('cancel').hidden=false;go('add')}
 else if(!b.dataset.sure){b.dataset.sure=1;b.textContent='حذف؟';setTimeout(()=>{delete b.dataset.sure;b.textContent='🗑️'},3000)}
 else{if(editing===b.dataset.d)reset();const move=items.find(y=>y.id===b.dataset.d)?.move;try{if(move){await store.del(move+'-a');await store.del(move+'-b')}else await store.del(b.dataset.d)}catch{fail()}}};
$('setgoal').onclick=async()=>{const n=num($('goal').value);$('goal').value='';try{await store.goal(n)}catch{fail()}};
$('cal').onclick=()=>{cal=cal==='fa-IR'?'fa-AF':'fa-IR';try{localStorage.setItem('cal',cal)}catch{}$('cal').textContent='📅 ماه‌ها: '+(cal==='fa-IR'?'ایرانی':'افغانی');render()};
$('export').onclick=()=>downloads.save({filename:'money-backup-'+iso(new Date())+'.json',data:JSON.stringify({items,goal})}).catch(()=>{});
$('import').onchange=async e=>{try{const d=JSON.parse(await e.target.files[0].text());for(const x of d.items.filter(valid))await store.put(x);if(Number.isFinite(d.goal))await store.goal(d.goal);$('status').textContent='✅ پشتیبان بازگردانده شد.'}catch{$('status').textContent='⚠️ این فایل خوانده نشد.'}e.target.value=''};
function ready(msg){$('status').textContent=msg;$('go').disabled=$('setgoal').disabled=false}
function view(){items=all.filter(x=>x.cur===cur);goal=goals[cur]||0}
function local(){let d={items:[]};try{d=JSON.parse(localStorage.getItem('money'))||d}catch{}
 all=d.items.filter(valid).map(x=>({...x,cur:CUR[x.cur]?x.cur:'T'}));goals=d.goals||{T:d.goal||0};view();
 const keep=()=>{view();try{localStorage.setItem('money',JSON.stringify({items:all,goals}))}catch{$('status').textContent='⚠️ این مرورگر معلومات را نگه نمی‌دارد.'}render()};
 store={put:async x=>{x.cur=x.cur||cur;all=all.filter(y=>y.id!==x.id).concat(x);keep()},del:async id=>{all=all.filter(y=>y.id!==id);keep()},goal:async(n,c=cur)=>{goals[c]=n;keep()}};
 ready('📱 ذخیره فقط در همین دستگاه');render()}
async function start(){
 try{cal=localStorage.getItem('cal')==='fa-AF'?'fa-AF':'fa-IR'}catch{}
 $('cal').textContent='📅 ماه‌ها: '+(cal==='fa-IR'?'ایرانی':'افغانی');
 setType('in');reset();render();
 const c=window.claude;if(!c?.use){downloads={save:async({filename,data})=>{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([data],{type:'application/json'}));a.download=filename;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)}};$('export').hidden=false;return local()}
 c.use('downloads').then(d=>{downloads=d;$('export').hidden=!d});
 const [db,user]=await Promise.all([c.use('db'),c.use('user')]);
 const uid=user&&await user.id();if(!db||!uid)return local();
 const col=db.collection('data/users/'+uid);
 const slow=setTimeout(()=>$('status').textContent='⏳ اتصال کند است…',10000);
 col.onSnapshot(s=>{clearTimeout(slow);const all=s.docs.map(d=>d.data());items=all.filter(valid);goal=all.find(x=>x.kind==='goal')?.goal||0;
  store={put:x=>col.doc(x.id).set(x),del:id=>col.doc(id).delete(),goal:n=>col.doc('goal').set({kind:'goal',goal:n})};
  ready('☁️ ذخیره خصوصی در حساب شما');render()},()=>{clearTimeout(slow);fail()});
}
start();
if('serviceWorker' in navigator)navigator.serviceWorker.register('sw.js').catch(()=>{});
let prompt_;addEventListener('beforeinstallprompt',e=>{e.preventDefault();prompt_=e;$('install').hidden=false});
$('install').onclick=async()=>{prompt_.prompt();await prompt_.userChoice;$('install').hidden=true};
