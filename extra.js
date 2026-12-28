// امکانات حرفه‌ای: تکرار ماهانه، مبلغ سریع، یادآوری، تحلیل ماه، خروجی اکسل، مزد دریافت‌شده
(()=>{
const T=(fa_,en,ps)=>({fa:fa_,en,ps})[LANG]||fa_;
const el=(html)=>{const d=document.createElement('div');d.innerHTML=html.trim();return d.firstChild};
const pday=d=>parseInt(part(d,{day:'numeric'}));
const rules=()=>{const l=load('money-recur',[]);return(Array.isArray(l)?l:[]).filter(r=>r&&/^\w+$/.test(r.id)&&TYPES[r.type]&&r.amount>0&&CUR[r.cur]&&r.day>=1&&r.day<=31)};
const money=(n,c=cur)=>fa(n,c)+' '+CUR[c].n;

// ── ۱) ثبت‌های تکراری ماهانه ──
$('go').before(el('<label class="opt" id="rrow"><span>🔁 هر ماه خودکار ثبت شود</span><input type="checkbox" class="sw" id="rec"></label>'));
document.addEventListener('submit',e=>{
 if(e.target.id!=='form'||editing||!$('rec').checked)return;
 const amount=num($('amount').value),date=$('date').value;if(!amount||!date)return;
 const d=new Date(date+'T12:00');
 save('money-recur',[...rules(),{id:Date.now().toString(36),type,cat:$('cat').value,amount,cur,note:$('note').value.trim().slice(0,80),day:pday(d),last:mkey(d)}]);
 $('rec').checked=false;setTimeout(render)},true);
function runRules(){
 const now=new Date();now.setHours(12);const key=mkey(now),td=pday(now),next=new Date(now);next.setDate(next.getDate()+1);const end=pday(next)===1;
 const l=rules(),due=l.filter(r=>r.last!==key&&(td>=r.day||end));if(!due.length)return;
 for(const r of due){const id='r-'+r.id+'-'+key.replace(/\W/g,'');r.last=key;
  if(!all.some(x=>x.id===id))all.push({id,type:r.type,cat:r.cat,amount:r.amount,cur:r.cur,note:r.note,date:ago(Math.max(0,td-r.day)),at:Date.now()})}
 save('money-recur',l);keep();$('status').textContent='🔁 ثبت‌های ماهانه اضافه شد'}

// ── ۲) دکمه‌های مبلغ سریع ──
const chips=el('<div class="chips" id="qchips" data-raw></div>');$('hint').after(chips);
const STEPS={T:[10000,100000,1000000],AFN:[100,500,1000],USD:[1,10,100],EUR:[1,10,100]};
chips.onclick=e=>{const b=e.target.closest('button');if(!b)return;const n=+b.dataset.v?num($('amount').value)+Number(b.dataset.v):0;$('amount').value=n?fa(n):'';$('amount').dispatchEvent(new Event('input'))};

// ── ۳) یادآوری در خانه: سررسید قرض و سقف مصرف روز ──
const alerts=el('<div data-frame="home.alert" id="halert"></div>');document.querySelector('[data-frame="home.month"]').before(alerts);
function drawAlerts(){
 const soon=ago(-3),today=ago(0),due=cleanDebts(load('money-debts',[])).filter(x=>!x.done&&x.due&&x.due<=soon);
 const limit=Number(load('money-limit',{})[cur])||0,spent=total(all.filter(x=>x.cur===cur&&!x.move&&x.date===today),'out');
 alerts.innerHTML=due.map(x=>`<button type="button" class="card alert${x.due<today?' bad':''}" data-a="debt"><span>${x.due<today?'⚠️ موعد گذشته':'⏰ موعد نزدیک'}</span><b data-raw>${esc(x.name)}</b><span class="amt">${fa(x.amount-x.paid,x.cur)}</span></button>`).join('')
 +(limit?`<div class="card alert${spent>limit?' bad':''}"><span>${spent>limit?'🚨 از سقف امروز گذشتید':'🎯 مانده از سقف امروز'}</span><b class="amt">${money(Math.abs(limit-spent))}</b></div>`:'')}
alerts.onclick=e=>{if(e.target.closest('[data-a=debt]'))go('debt')};

// ── ۴) تحلیل ماه و خروجی اکسل ──
const ins=el('<section data-frame="report.insight" class="card"><h2>🔎 تحلیل ماه</h2><div id="ins"></div><button type="button" class="go" id="csv">📄 خروجی اکسل از همهٔ ثبت‌ها</button></section>');
document.querySelector('[data-frame="report.cats"]').before(ins);
const ofMonth=off=>{const k=mkey(monthDate(off));return all.filter(x=>x.cur===cur&&!x.move&&mkey(new Date(x.date+'T12:00'))===k)};
function drawInsight(){
 const m=ofMonth(moff),out=total(m,'out'),inn=total(m,'in'),d=monthDate(moff),days=pday(d),
 // ماه جاری با همان روزهای ماه قبل مقایسه می‌شود، نه با کل ماه
 prev=total(ofMonth(moff+1).filter(x=>moff||pday(new Date(x.date+'T12:00'))<=days),'out'),saved=total(m,'save'),
 // کرایه و ثبت‌های ماهانه یک‌بار پرداخت می‌شوند و در پیش‌بینی ضرب نمی‌شوند
 fixed=total(m.filter(x=>x.cat==='کرایه خانه'||x.id.startsWith('r-')),'out');
 let len=days;if(!moff){const t=new Date(d);do{t.setDate(t.getDate()+1);if(pday(t)===1)break;len++}while(len<31)}
 const big=m.filter(x=>x.type==='out').sort((a,b)=>b.amount-a.amount)[0],avg=out/days,row=(k,v,c='')=>`<div class="ins ${c}"><span>${k}</span><b>${v}</b></div>`;
 $('ins').innerHTML=row('میانگین مصرف هر روز',money(avg))
 +(!moff?row('پیش‌بینی مصرف تا آخر ماه',money(fixed+(out-fixed)/days*len)):'')
 +(prev?row(moff?'نسبت به ماه قبل':'نسبت به همین روزهای ماه قبل',(out>=prev?'▲ ':'▼ ')+Math.abs(Math.round((out-prev)/prev*100)).toLocaleString(LOC)+(LANG==='en'?'%':'٪'),out>prev?'bad':'good'):'')
 +(inn?row('از درآمد باقی‌مانده',money(inn-out-saved),inn>=out+saved?'good':'bad'):'')
 +(big?row('بزرگ‌ترین مصرف',`<span>${esc(big.cat)}</span> · <span class="amt">${fa(big.amount)}</span>`):'')}
$('csv').onclick=()=>{
 if(!all.length){$('status').textContent='⚠️ چیزی برای خروجی نیست.';return}
 // خانه‌هایی که با = + - @ شروع شوند در اکسل فرمول حساب می‌شوند
 const cell=v=>{let s=String(v??'');if(/^[=+\-@\t\r]/.test(s))s="'"+s;return'"'+s.replace(/"/g,'""')+'"'};
 const rows=[['تاریخ','تاریخ میلادی','نوع','دسته','مبلغ','واحد','توضیح'],...[...all].sort((a,b)=>b.date.localeCompare(a.date)).map(x=>[shDate(x.date),x.date,TYPES[x.type].n,x.cat,x.amount,CUR[x.cur].n,x.note||''])];
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['\ufeff'+rows.map(r=>r.map(cell).join(',')).join('\r\n')],{type:'text/csv;charset=utf-8'}));a.download='money-'+ago(0)+'.csv';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),5000)};

// ── ۵) کار: مزد دریافت‌شده و باقی‌مانده ──
const paid=el('<section data-frame="work.paid" class="card goal"><h2>💵 مزد دریافت‌شدهٔ این ماه</h2><div id="pinfo"></div><div class="line"><input class="field" id="pinput" inputmode="decimal" placeholder="مبلغی که گرفتید" aria-label="مبلغی که گرفتید"><button type="button" class="go" id="padd">ثبت</button></div><button type="button" class="link" id="pundo">پاک کردن دریافتی این ماه</button></section>');
document.querySelector('[data-frame="work.goal"]').after(paid);
const pkey=()=>mkey(monthDate(moff))+'|'+cur;
function drawPaid(){
 const k=mkey(monthDate(moff)),earned=cleanShifts(load('money-shifts',[])).filter(x=>x.cur===cur&&mkey(new Date(x.date+'T12:00'))===k).reduce((a,x)=>a+shiftPay(x),0),got=Number(load('money-paid',{})[pkey()])||0;
 $('pinfo').innerHTML=`<div class="result"><div><span class="mut">گرفته‌اید</span><b class="amt">${fa(got)}</b></div><div><span class="mut">${got>earned?'اضافه گرفته‌اید':'طلب شما'}</span><b class="amt">${fa(Math.abs(earned-got))}</b></div></div>`;
 $('pundo').hidden=!got}
$('pinput').oninput=e=>{const n=num(e.target.value);if(!/[.٫]\d?0?$/.test(e.target.value))e.target.value=n?fa(n):''};
$('padd').onclick=()=>{const n=num($('pinput').value);if(!n)return;const p=load('money-paid',{});p[pkey()]=(Number(p[pkey()])||0)+n;if(save('money-paid',p)){$('pinput').value='';render();$('status').textContent='✅ ثبت شد'}};
$('pundo').onclick=()=>{const p=load('money-paid',{}),old=p[pkey()],k=pkey();delete p[k];save('money-paid',p);render();toast('🗑️ حذف شد','برگرداندن',()=>{save('money-paid',{...load('money-paid',{}),[k]:old});render()})};

// ── ۶) تنظیمات تازه ──
const sec=el('<section class="group"><h2>⭐ امکانات حرفه‌ای</h2><div class="card"><label class="opt"><span>سقف مصرف روزانه</span><input id="dlimit" inputmode="decimal" placeholder="ندارم"></label><label class="opt"><span>پرسیدن پیش از حذف</span><select data-app="money-confirm"><option value="off">خاموش</option><option value="on">روشن</option></select></label><h3>🔁 ثبت‌های ماهانه</h3><div id="rlist"></div><h3>📈 آمار برنامه</h3><div id="astat"></div><button type="button" class="link danger" id="wipe">🧨 پاک کردن همهٔ معلومات</button></div></section>');
document.querySelector('#frames').closest('.group').before(sec);
$('dlimit').oninput=e=>{const n=num(e.target.value);e.target.value=n?fa(n):'';const l=load('money-limit',{});l[cur]=n;save('money-limit',l);drawAlerts()};
function drawSettings(){
 const lim=Number(load('money-limit',{})[cur])||0;if(document.activeElement!==$('dlimit'))$('dlimit').value=lim?fa(lim):'';
 $('rlist').innerHTML=rules().map(r=>`<div class="ins"><span><span>${esc(r.cat)}</span> · <span class="amt">${money(r.amount,r.cur)}</span> · <span>روز</span> ${r.day.toLocaleString(LOC)}</span><button type="button" data-r="${r.id}" aria-label="حذف">🗑️</button></div>`).join('')||'<p class="mut">هنوز ندارید. هنگام ثبت، «هر ماه خودکار ثبت شود» را روشن کنید.</p>';
 $('astat').innerHTML=[['تعداد ثبت‌ها',all.length],['تعداد شیفت‌ها',cleanShifts(load('money-shifts',[])).length],['تعداد قرض‌ها',cleanDebts(load('money-debts',[])).length]].map(([k,v])=>`<div class="ins"><span>${k}</span><b>${v.toLocaleString(LOC)}</b></div>`).join('')}
$('rlist').onclick=e=>{const b=e.target.closest('[data-r]');if(!b)return;const l=rules(),x=l.find(r=>r.id===b.dataset.r);save('money-recur',l.filter(r=>r!==x));drawSettings();toast('🗑️ حذف شد','برگرداندن',()=>{save('money-recur',[...rules(),x]);drawSettings()})};
document.addEventListener('click',e=>{
 if(pref('money-confirm')!=='on'||!e.target.closest('#list [data-d],#slist [data-a=del],#dlist [data-a=del]'))return;
 if(!confirm(T('حذف شود؟','Delete?','حذف شي؟'))){e.stopPropagation();e.preventDefault()}},true);
$('wipe').onclick=()=>{
 if(!confirm(T('همهٔ معلومات برنامه پاک شود؟ اول پشتیبان بگیرید.','Erase all app data? Back up first.','ټول معلومات پاک شي؟ لومړی بیک اپ واخلئ.'))||!confirm(T('مطمئن هستید؟ برگشت ندارد.','Are you sure? This cannot be undone.','ډاډه یاست؟ بېرته نه راځي.')))return;
 Object.keys(localStorage).filter(k=>k.startsWith('money')||k==='cal'||k==='theme').forEach(k=>localStorage.removeItem(k));location.reload()};

hooks.push(()=>{
 chips.innerHTML=STEPS[cur].map(v=>`<button type="button" data-v="${v}">+${fa(v)}</button>`).join('')+'<button type="button" data-v="0" aria-label="C">⌫</button>';
 $('rrow').hidden=!!editing;
 drawAlerts();drawInsight();drawPaid();drawSettings()});
document.addEventListener('visibilitychange',()=>{if(!document.hidden)runRules()});
addEventListener('load',()=>{runRules();render()});
document.querySelectorAll('[data-go],#gowork,[data-e]').forEach(b=>b.addEventListener('click',()=>{$('rec').checked=false;$('rrow').hidden=!!editing;if(b.dataset.go==='set')drawSettings()}));
$('list').addEventListener('click',()=>$('rrow').hidden=!!editing);
})();
