(()=>{
const load=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))??d}catch{return d}};
const save=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v));return true}catch{$('status').textContent='⚠️ ذخیره نشد.';return false}};
const goodDebt=x=>x&&/^\w+$/.test(x.id)&&typeof x.name==='string'&&Number.isFinite(x.amount)&&['owe','owed'].includes(x.kind);
let debts=load('money-debts',[]).filter(goodDebt),budget=Number(load('money-budget',0))||0,lastGoal=null;
const add=(sel,where,html)=>document.querySelector(sel).insertAdjacentHTML(where,html);

document.body.insertAdjacentHTML('afterbegin','<div class="aurora" aria-hidden="true"><i></i><i></i><i></i>'+[...Array(14)].map((_,n)=>`<b style="left:${n*7+3}%;animation-delay:${-n*1.7}s;animation-duration:${11+n%5*2}s"></b>`).join('')+'</div>');
if(!sessionStorage.getItem('splash')){sessionStorage.setItem('splash','1');document.body.insertAdjacentHTML('beforeend','<div id="splash" aria-hidden="true"><img src="icon-192.png" alt=""><b style="font-size:24px">کیف پول من</b></div>');setTimeout(()=>$('splash').remove(),1800)}

add('#hint','afterend','<div class="chips" id="chips">'+[[10000,'۱۰ هزار'],[50000,'۵۰ هزار'],[100000,'۱۰۰ هزار'],[500000,'۵۰۰ هزار'],[1000000,'۱ میلیون']].map(([v,t])=>`<button type="button" data-v="${v}">+ ${t}</button>`).join('')+'</div>');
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
const keepDebts=()=>{save('money-debts',debts);debtsView()};
$('damount').oninput=$('budget').oninput=e=>{const n=num(e.target.value);e.target.value=n?fa(n):''};
$('dform').onsubmit=e=>{e.preventDefault();const amount=num($('damount').value),name=$('dname').value.trim();if(!amount||!name)return;debts.unshift({id:Date.now().toString(36),name,amount,kind:$('dkind').value,done:false});e.target.reset();keepDebts()};
$('dlist').onclick=e=>{const b=e.target.closest('button');if(!b)return;
 if(b.dataset.ok){const x=debts.find(y=>y.id===b.dataset.ok);x.done=!x.done}
 else if(!b.dataset.sure){b.dataset.sure=1;b.textContent='حذف؟';setTimeout(()=>{delete b.dataset.sure;b.textContent='🗑️'},3000);return}
 else debts=debts.filter(x=>x.id!==b.dataset.rm);keepDebts()};
$('todebt').onclick=()=>go('debt');
$('setbudget').onclick=()=>{budget=num($('budget').value);$('budget').value='';save('money-budget',budget);render()};

function confetti(){for(let n=0;n<70;n++){const c=document.createElement('i');c.className='conf';c.style.cssText=`left:${Math.random()*100}%;background:hsl(${Math.random()*360} 90% 60%);animation-delay:${Math.random()*.8}s`;document.body.append(c);setTimeout(()=>c.remove(),3600)}}
const monthOf=off=>{const k=mkey(monthDate(off));return items.filter(x=>mkey(new Date(x.date+'T12:00'))===k)};
const total=(l,t)=>l.filter(x=>x.type===t).reduce((a,x)=>a+signed(x),0);
function pro(){
 const now=monthOf(0),spent=total(now,'out');
 $('bfill').style.width=budget?Math.min(100,spent/budget*100)+'%':'0';$('bfill').classList.toggle('over',!!budget&&spent>budget);
 $('btext').textContent=!budget?'سقف مصرف ماه را تعیین کنید.':spent>budget?'⚠️ '+fa(spent-budget)+' تومان بیشتر از بودجه خرج شده.':fa(budget-spent)+' تومان باقی مانده از '+fa(budget);
 const sel=monthOf(moff),prev=monthOf(moff+1),a=total(sel,'out'),b=total(prev,'out'),i=total(sel,'in'),tips=[];
 if(b)tips.push(a>b?'📊 مصرف نسبت به ماه قبل '+fa((a-b)/b*100)+'٪ بیشتر است.':'✅ مصرف نسبت به ماه قبل '+fa((b-a)/b*100)+'٪ کمتر است.');
 const big=sel.filter(x=>x.type==='out').sort((x,y)=>y.amount-x.amount)[0];if(big)tips.push('🛒 بزرگ‌ترین مصرف: '+big.cat+'، '+fa(big.amount)+' تومان');
 if(i)tips.push(a>i?'⚠️ مصرف این ماه از درآمد بیشتر شده.':'🏦 '+fa(total(sel,'save')/i*100)+'٪ درآمد این ماه پس‌انداز شده.');
 $('tips').innerHTML=tips.length?tips.map(t=>`<div class="tip">${esc(t)}</div>`).join(''):'<div class="mut">بعد از چند ثبت، تحلیل اینجا می‌آید.</div>';
 const reached=goal>0&&sum('save')>=goal;if(lastGoal===false&&reached)confetti();lastGoal=reached;
}
const base=extra;extra=()=>{base();pro()};

const file=(filename,data)=>downloads&&downloads.save({filename,data}).catch(()=>{});
$('export').onclick=()=>file('money-backup-'+iso(new Date())+'.json',JSON.stringify({items,goal,debts,budget}));
$('csv').onclick=()=>{const q=v=>'"'+String(v).replace(/^[=+\-@]/,"'$&").replace(/"/g,'""')+'"',N={in:'درآمد',out:'مصرف',save:'پس‌انداز'};
 file('money-'+iso(new Date())+'.csv','\ufeff'+['تاریخ,تاریخ شمسی,نوع,دسته,مبلغ (تومان),توضیح',...[...items].sort((a,b)=>a.date.localeCompare(b.date)).map(x=>[q(x.date),q(shDate(x.date)),q(N[x.type]),q(x.cat),signed(x),q(x.note||'')].join(','))].join('\r\n'))};
$('import').onchange=async e=>{try{const d=JSON.parse(await e.target.files[0].text());for(const x of d.items.filter(valid))await store.put(x);if(Number.isFinite(d.goal))await store.goal(d.goal);
 if(Array.isArray(d.debts)){debts=d.debts.filter(goodDebt);keepDebts()}if(Number.isFinite(d.budget)){budget=d.budget;save('money-budget',budget)}render();$('status').textContent='✅ پشتیبان بازگردانده شد.'}catch{$('status').textContent='⚠️ این فایل خوانده نشد.'}e.target.value=''};

addEventListener('pointerdown',e=>{if(!e.target.closest('button'))return;const r=document.createElement('i');r.className='rip';r.style.left=e.clientX+'px';r.style.top=e.clientY+'px';document.body.append(r);setTimeout(()=>r.remove(),600)});
const hero=document.querySelector('.hero');
hero.onpointermove=e=>{const r=hero.getBoundingClientRect();hero.style.transform=`perspective(700px) rotateY(${((e.clientX-r.left)/r.width-.5)*8}deg) rotateX(${(.5-(e.clientY-r.top)/r.height)*8}deg)`};
hero.onpointerleave=hero.onpointerup=hero.onpointercancel=()=>hero.style.transform='';
debtsView();render();
})();
