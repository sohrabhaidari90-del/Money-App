// کار ساعتی: هر شیفت با مزد همان روز در money-shifts نگه داشته می‌شود
const goodShift=x=>x&&/^\w+$/.test(x.id)&&/^\d{4}-\d\d-\d\d$/.test(x.date)&&Number.isInteger(x.min)&&x.min>0&&x.min<=1440&&Number.isFinite(x.rate)&&x.rate>0;
const clock=s=>/^\d\d:\d\d$/.test(s)?s:'';
const cleanShifts=l=>(Array.isArray(l)?l:[]).filter(goodShift).map(x=>({id:x.id,date:x.date,from:clock(x.from),to:clock(x.to),rest:Number(x.rest)>0?Math.floor(x.rest):0,min:x.min,rate:x.rate,oh:+x.oh||0,ox:+x.ox>0?+x.ox:1,fx:+x.fx>0?+x.fx:1,cur:CUR[x.cur]?x.cur:'T',note:String(x.note||'').slice(0,80)}));
// مزد یک شیفت با اضافه‌کاری و جمعه‌کاری (ضریب‌ها همان وقت ثبت ذخیره شده‌اند)
function shiftPay(x){const over=x.oh>0?Math.max(0,x.min-x.oh*60):0,fri=new Date(x.date+'T12:00').getDay()===5;
 return (x.min-over+over*(x.ox||1))/60*x.rate*(fri?x.fx||1:1)}
const workSet=()=>load('money-work-set',{});
const extra_=()=>{const s=workSet();return{oh:+s.oh||0,ox:+s.ox||1.5,fx:+s.fx||1}};
const rounded=m=>{const r=+workSet().round||0;return r?Math.max(r,Math.round(m/r)*r):m};
(()=>{
let shifts=cleanShifts(load('money-shifts',[])),editing=null,mode='time';
const keep=()=>{save('money-shifts',shifts);render()};
const hm=m=>Math.floor(m/60).toLocaleString(LOC)+':'+(m%60).toLocaleString(LOC,{minimumIntegerDigits:2});
const pay=x=>{const v=shiftPay(x);return CUR[x.cur].d?Math.round(v*100)/100:Math.round(v)};
const whole=id=>Number(latin($(id).value).replace(/[^\d]/g,''))||0;
const toMin=s=>{const [h,m]=s.split(':');return h*60+ +m};
// شیفتی که از نیمه‌شب بگذرد هم درست حساب می‌شود
function minutes(){
 if(mode==='span')return whole('whour')*60+whole('wmin');
 const a=$('wfrom').value,b=$('wto').value;if(!a||!b||a===b)return 0;
 return (toMin(b)-toMin(a)+1440)%1440-whole('wrest')}
function preview(){const m=minutes(),rate=num($('wrate').value,$('wcur').value),ok=m>0&&m<=1440;
 $('wtime').textContent=ok?hm(rounded(m)):'—';$('wpay').textContent=ok&&rate?fa(pay({min:rounded(m),rate,cur:$('wcur').value,date:$('wdate').value,...extra_()}),$('wcur').value)+' ':'—';$('wunit').textContent=ok&&rate?CUR[$('wcur').value].n:''}
function setMode(v){mode=v;document.querySelectorAll('[data-m]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.m===v));$('bytime').hidden=v!=='time';$('byspan').hidden=v!=='span';preview()}
document.querySelectorAll('[data-m]').forEach(b=>b.onclick=()=>setMode(b.dataset.m));
for(const id of ['wfrom','wto','wrest','whour','wmin','wcur'])$(id).oninput=preview;
$('wrate').oninput=e=>{const c=$('wcur').value,n=num(e.target.value,c);if(!/[.٫]\d?0?$/.test(e.target.value))e.target.value=n?fa(n,c):'';preview()};
// تقویم خورشیدی؛ تاریخ انتخاب‌شده در wdate می‌ماند
let page=0;
const dayNo=d=>parseInt(part(d,{day:'numeric'}));
function daysOf(off){const d=monthDate(off),key=mkey(d),out=[];d.setDate(d.getDate()-dayNo(d)+1);
 while(mkey(d)===key){out.push(new Date(d));d.setDate(d.getDate()+1)}return out}
function drawCal(){
 const l=daysOf(page),today=ago(0),picked=$('wdate').value,worked={};shifts.forEach(x=>worked[x.date]=(worked[x.date]||0)+x.min);
 $('ctitle').textContent=jalali(l[0],{month:'long'})+' '+jalali(l[0],{year:'numeric'}).replace(/\s*(AP|هـ\.ش\.|ه\.ش\.).*$/,'');
 $('cpicked').textContent=picked?new Date(picked+'T12:00').toLocaleDateString(LOC,{weekday:'long'})+(LANG==='en'?', ':'، ')+jalali(new Date(picked+'T12:00'),{day:'numeric',month:'long'}):'';
 $('cnext').disabled=!page;
 // هفته از شنبه شروع می‌شود
 const head=Array.from({length:7},(_,i)=>`<span>${new Date(2026,11,26+i,12).toLocaleDateString(LOC,{weekday:'narrow'})}</span>`).join('');
 $('cgrid').innerHTML=head+'<i></i>'.repeat((l[0].getDay()+1)%7)+l.map(d=>{const k=iso(d);return `<button type="button" data-d="${k}" class="${[k===today?'today':'',d.getDay()===5?'fri':'',worked[k]?'worked':''].join(' ')}" aria-pressed="${k===picked}"${k>today?' disabled':''}><b>${jalali(d,{day:'numeric'})}</b><small>${worked[k]?hm(worked[k]):''}</small></button>`}).join('');
 document.querySelectorAll('[data-day]').forEach(b=>b.setAttribute('aria-pressed',ago(+b.dataset.day)===picked))}
function setDay(date){const key=mkey(new Date(date+'T12:00'));page=0;
 for(let off=0;off<120;off++)if(mkey(monthDate(off))===key){page=off;break}
 $('wdate').value=date;drawCal()}
// با عوض‌کردن ماه، همان روز از ماه تازه انتخاب می‌شود
function turn(step){const no=dayNo(new Date($('wdate').value+'T12:00'));page=Math.max(0,page+step);
 const l=daysOf(page).filter(d=>iso(d)<=ago(0));$('wdate').value=iso(l[Math.min(no,l.length)-1]);drawCal()}
$('cprev').onclick=()=>{turn(1);preview()};$('cnext').onclick=()=>{turn(-1);preview()};
$('cgrid').onclick=e=>{const b=e.target.closest('[data-d]');if(b){$('wdate').value=b.dataset.d;drawCal();preview()}};
document.querySelectorAll('[data-day]').forEach(b=>b.onclick=()=>{setDay(ago(+b.dataset.day));preview()});
// مزد ساعت و ساعت‌های آخر به یاد می‌ماند
function reset(){editing=null;const last=load('money-wage',{});$('wform').reset();setDay(ago(0));$('wcur').value=CUR[last.cur]?last.cur:cur;$('wrate').value=last.rate>0?fa(last.rate,$('wcur').value):'';const s=workSet();$('wfrom').value=clock(s.from)||clock(last.from);$('wto').value=clock(s.to)||clock(last.to);$('wrest').value=s.rest||'';$('wgo').textContent='ثبت شیفت';setMode('time')}
$('wform').onsubmit=e=>{e.preventDefault();const min=minutes(),rate=num($('wrate').value,$('wcur').value);
 if(!$('wdate').value||!(min>0&&min<=1440)||!rate){$('status').textContent='⚠️ تاریخ، ساعت کار و مزد هر ساعت را درست وارد کنید.';return}
 const before=shifts.find(y=>y.id===editing),t=mode==='time',x={id:editing||Date.now().toString(36),date:$('wdate').value,from:t?$('wfrom').value:'',to:t?$('wto').value:'',rest:t?whole('wrest'):0,min:editing?min:rounded(min),...(before?{oh:before.oh,ox:before.ox,fx:before.fx}:extra_()),rate,cur:$('wcur').value,note:$('wnote').value.trim()};
 shifts=shifts.filter(y=>y.id!==x.id).concat(x);save('money-wage',{rate,cur:x.cur,from:x.from,to:x.to});keep();reset();$('status').textContent='✅ ثبت شد'};
$('slist').onclick=e=>{const b=e.target.closest('button');if(!b)return;const x=shifts.find(y=>y.id===b.closest('.debtrow').dataset.id);
 if(b.dataset.a==='edit'){reset();$('wmanual').open=true;editing=x.id;setDay(x.date);$('wcur').value=x.cur;$('wrate').value=fa(x.rate,x.cur);$('wnote').value=x.note;
  if(x.from){$('wfrom').value=x.from;$('wto').value=x.to;$('wrest').value=x.rest||''}else{setMode('span');$('whour').value=Math.floor(x.min/60);$('wmin').value=x.min%60}
  $('wgo').textContent='ذخیره تغییرات';preview();scrollTo(0,0)}
 else if(b.dataset.a==='del'){shifts=shifts.filter(y=>y!==x);keep();toast('🗑️ حذف شد','برگرداندن',()=>{shifts.push(x);keep()})}};
const monthList=off=>{const k=mkey(monthDate(off));return shifts.filter(x=>mkey(new Date(x.date+'T12:00'))===k).sort((a,b)=>b.date.localeCompare(a.date))};
const sums=l=>{const s={};l.forEach(x=>s[x.cur]=(s[x.cur]||0)+pay(x));return Object.entries(s)};
const money=l=>sums(l).map(([c,v])=>`<div>${fa(v,c)} <small>${CUR[c].n}</small></div>`).join('')||fa(0);
// جمع ماه را یک‌بار در درآمدهای کیف می‌نویسد؛ دوباره زدن همان را تازه می‌کند
$('wsend').onclick=()=>{const l=monthList(moff);if(!l.length){$('status').textContent='⚠️ در این ماه شیفتی ثبت نشده.';return}
 const month='shift-'+mkey(monthDate(moff)).replace(/\D+/g,'-'),date=l[0].date;
 for(const [c,v] of sums(l)){const id=month+c,old=all.find(x=>x.id===id);all=all.filter(x=>x.id!==id).concat({id,type:'in',amount:v,cur:c,cat:'حقوق / مزد',date,note:'',at:old?.at||Date.now()})}
 keep_wallet();$('status').textContent='✅ درآمد این ماه در کیف ثبت شد'};
const keep_wallet=()=>{save('money',{...load('money',{}),items:all});render()};
hooks.push(()=>{
 if($('wdate').value)drawCal();
 const l=monthList(moff);
 $('wname').textContent=$('mname').textContent;$('wnext').disabled=!moff;
 $('wsum').innerHTML=money(l);$('wcard').innerHTML=money(monthList(0));$('wname2').textContent=$('mname').textContent;
 const days=new Set(l.map(x=>x.date)).size,today=ago(0);
 $('wtoday').innerHTML=money(shifts.filter(x=>x.date===today));
 $('wavg').innerHTML=sums(l).map(([c,v])=>`<div>${fa(v/days,c)} <small>${CUR[c].n}</small></div>`).join('')||fa(0);
 // حلقه: سهم روزهای کار از روزهای گذشتهٔ ماه
 const passed=moff?30:parseInt(part(new Date(),{day:'numeric'}));$('wring').style.setProperty('--p',Math.min(100,days/passed*100));
 const week=[6,5,4,3,2,1,0].map(n=>{const d=ago(n);return{d,m:shifts.filter(x=>x.date===d).reduce((a,x)=>a+x.min,0)}}),max=Math.max(60,...week.map(w=>w.m));
 $('wweek').innerHTML=week.map(w=>`<div><small>${w.m?hm(w.m):''}</small><i style="height:${w.m/max*100}%"></i><span>${new Date(w.d+'T12:00').toLocaleDateString(LOC,{weekday:'narrow'})}</span></div>`).join('');
 $('whours').textContent=hm(l.reduce((a,x)=>a+x.min,0));$('wdays').textContent=new Set(l.map(x=>x.date)).size.toLocaleString(LOC);
 $('slist').innerHTML=l.map(x=>`<div class="debtrow" data-id="${x.id}" style="--c:var(--in)"><div class="head"><div><b>${shDate(x.date)}</b>${x.from?`<div class="mut" dir="ltr">${x.from} – ${x.to}</div>`:''}<div class="mut"><span>ساعت کار:</span> <b>${hm(x.min)}</b></div>${x.note?`<div class="mut" data-raw>${esc(x.note)}</div>`:''}</div><div style="text-align:end"><span class="amt">${fa(pay(x),x.cur)}</span><div class="mut">${CUR[x.cur].n}</div></div></div><div class="acts"><button type="button" data-a="edit">✏️ ویرایش</button><button type="button" data-a="del">🗑️ حذف</button></div></div>`).join('')||'<div class="mut">در این ماه شیفتی ثبت نشده است.</div>';
});
// شروع و ختم زنده؛ اگر برنامه بسته شود هم ساعت شروع می‌ماند
const running=()=>{const s=Number(load('money-shift-live',0));return s>0?s:0};
const hhmm=d=>String(d.getHours()).padStart(2,'0')+':'+String(d.getMinutes()).padStart(2,'0');
function tick(){const s=running();$('wpunch').textContent=s?'■ ختم کار':'▶ شروع کار';$('wpunch').classList.toggle('stop',!!s);$('wstate').textContent=s?'در حال کار':'شیفت در جریان نیست';
 const t=s?Math.max(0,Math.floor((Date.now()-s)/1000)):0;$('wlive').textContent=[t/3600,t/60%60,t%60].map(v=>String(Math.floor(v)).padStart(2,'0')).join(':')}
$('wpunch').onclick=()=>{const s=running(),rate=num($('wrate').value,$('wcur').value);
 if(!rate){$('status').textContent='⚠️ اول مزد هر ساعت را بنویسید.';$('wrate').scrollIntoView({block:'center'});$('wrate').focus();return}
 if(!s){save('money-shift-live',Date.now());save('money-wage',{...load('money-wage',{}),rate,cur:$('wcur').value});tick();return}
 const min=Math.round((Date.now()-s)/60000),a=new Date(s);
 if(min<1||min>1440){localStorage.removeItem('money-shift-live');tick();$('status').textContent=min<1?'کمتر از یک دقیقه بود و ثبت نشد.':'⚠️ بیشتر از ۲۴ ساعت گذشته؛ این شیفت را دستی ثبت کنید.';return}
 shifts.push({id:Date.now().toString(36),date:iso(a),from:hhmm(a),to:hhmm(new Date()),rest:0,min:rounded(min),...extra_(),rate,cur:$('wcur').value,note:''});
 localStorage.removeItem('money-shift-live');keep();tick();$('status').textContent='✅ ثبت شد'};
setInterval(()=>{if(!document.hidden&&document.body.dataset.page==='work')tick()},1000);tick();
$('wprev').onclick=()=>$('prevm').click();$('wnext').onclick=()=>$('nextm').click();
$('gowork').onclick=()=>{reset();go('work')};
$('cal').addEventListener('click',drawCal);
window.resetShift=reset;
window.reloadShifts=()=>{shifts=cleanShifts(load('money-shifts',[]));render()};
reset();
})();
