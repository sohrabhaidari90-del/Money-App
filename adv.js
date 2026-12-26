// امکانات پیشرفته: تبدیل بین کیف‌ها، ثبت‌های ماهانه و تحلیل مالی
(()=>{
const load=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))??d}catch{return d}};
const save=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch{}};
const newId=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,7);
const rate=c=>c==='T'?1:Number(load('money-rates',{})[c])||0;
const fmt=(v,c)=>(CUR[c].d?Math.round(v*100)/100:Math.round(v)).toLocaleString(LOC,{maximumFractionDigits:2});
const read=v=>{const s=String(v).replace(/[۰-۹]/g,d=>'۰۱۲۳۴۵۶۷۸۹'.indexOf(d)).replace(/[٠-٩]/g,d=>'٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/٫/g,'.').replace(/[^\d.]/g,'');return Number(s)||0};
const value=x=>x.type==='in'?x.amount:x.type==='out'?-x.amount:-signed(x);
const balanceOf=c=>all.filter(x=>x.cur===c).reduce((a,x)=>a+value(x),0);
const options=Object.entries(CUR).map(([k,c])=>`<option value="${k}">${c.n}</option>`).join('');
const pday=d=>parseInt(pf(d,{day:'numeric'}));
const monthLength=()=>{const d=monthDate(0);let last=pday(d);for(;;){d.setDate(d.getDate()+1);const n=pday(d);if(n<last)return last;last=n}};

// صفحهٔ ابزارها
document.getElementById('wrates').insertAdjacentHTML('afterend','<button type="button" class="card botcard" id="opentools"><span class="toolicon">⇄</span><span class="botx"><b>ابزارهای پیشرفته</b><small>تبدیل پول بین کیف‌ها و ثبت خودکار ماهانه</small></span></button>');
document.querySelector('main').insertAdjacentHTML('beforeend',`<div class="page" id="p-tools" hidden><h1>ابزارهای پیشرفته</h1>
<form class="card" id="mform" autocomplete="off"><h2>تبدیل و انتقال</h2><label class="mut" for="mfrom">از کیف</label><select class="field" id="mfrom">${options}</select><div class="mut"><span>موجودی:</span> <b id="mhave"></b></div><input class="field" id="mamount" inputmode="decimal" placeholder="مبلغ" aria-label="مبلغ" required><label class="mut" for="mto">به کیف</label><select class="field" id="mto">${options}</select><label class="mut" for="mgot">مبلغی که می‌رسد (قابل تغییر)</label><input class="field" id="mgot" inputmode="decimal" required><div class="mut" id="mmsg" role="status"></div><button class="go">انتقال بده</button></form>
<form class="card" id="rcform" autocomplete="off"><h2>ثبت خودکار ماهانه</h2><select class="field" id="rctype" aria-label="نوع"><option value="in">درآمد</option><option value="out">مصرف</option></select><select class="field" id="rccur" aria-label="واحد پول">${options}</select><select class="field" id="rccat" aria-label="دسته"></select><input class="field" id="rcamount" inputmode="decimal" placeholder="مبلغ" aria-label="مبلغ" required><input class="field" id="rcday" inputmode="numeric" placeholder="روز ماه (۱ تا ۳۱)" aria-label="روز ماه" required><button class="go">افزودن</button><div id="rclist"></div><div class="mut">هر ماه وقتی اپ را باز کنید ثبت می‌شود.</div></form></div>`);
$('mto').value='AFN';
const suggest=()=>{const f=$('mfrom').value,t=$('mto').value,a=read($('mamount').value);$('mhave').textContent=fmt(balanceOf(f),f);
 $('mmsg').textContent='';if(rate(f)&&rate(t))$('mgot').value=a?fmt(a*rate(f)/rate(t),t):'';else $('mmsg').textContent='نرخ ارز ثبت نشده است. مبلغ رسیده را خودتان بنویسید.'};
$('mfrom').onchange=$('mto').onchange=$('mamount').oninput=suggest;
$('mform').onsubmit=async e=>{e.preventDefault();const f=$('mfrom').value,t=$('mto').value,a=read($('mamount').value),got=read($('mgot').value),say=m=>$('mmsg').textContent=m;
 if(!store||f===t)return say('دو کیف متفاوت را انتخاب کنید.');if(!(a>0&&got>0))return say('مبلغ را درست بنویسید.');if(a>balanceOf(f))return say('موجودی این کیف کافی نیست.');
 const move=newId(),base={cat:'انتقال',date:iso(new Date()),move,at:Date.now(),note:CUR[f].n+' → '+CUR[t].n};
 await store.put({...base,id:move+'-a',type:'out',cur:f,amount:a});await store.put({...base,id:move+'-b',type:'in',cur:t,amount:got});
 $('mamount').value=$('mgot').value='';suggest();say('انتقال ثبت شد.')};

// ثبت‌های ماهانه
const good=r=>r&&/^\w+$/.test(r.id)&&['in','out'].includes(r.type)&&CUR[r.cur]&&r.amount>0&&r.day>=1&&r.day<=31&&typeof r.cat==='string';
let plans=load('money-recurring',[]).filter(good);
const thisMonth=()=>mkey(new Date()).replace(/\D+/g,'-');
async function applyPlans(){const m=thisMonth(),today=pday(new Date()),len=monthLength();
 for(const r of plans){if(!store||r.last===m||today<Math.min(r.day,len))continue;r.last=m;save('money-recurring',plans);
  await store.put({id:'r'+r.id+'-'+m,type:r.type,cur:r.cur,cat:r.cat,amount:r.amount,date:iso(new Date()),note:'ماهانه',at:Date.now()})}}
const cats=()=>$('rccat').innerHTML=CATS[$('rctype').value].map(c=>`<option>${c}</option>`).join('');
const list=()=>$('rclist').innerHTML=plans.map(r=>`<div class="sig"><span><span>${esc(r.cat)}</span> · <bdi>${fmt(r.amount,r.cur)}</bdi> <span>${CUR[r.cur].n}</span> · <span>روز</span> ${r.day.toLocaleString(LOC)}</span><button type="button" data-del="${r.id}">حذف</button></div>`).join('');
$('rctype').onchange=cats;cats();list();
$('rcform').onsubmit=async e=>{e.preventDefault();const amount=read($('rcamount').value),day=Math.floor(read($('rcday').value));if(!amount||day<1||day>31)return;
 const r={id:newId(),type:$('rctype').value,cur:$('rccur').value,cat:$('rccat').value,amount,day};
 // اگر روز این ماه گذشته است، از ماه بعد شروع می‌شود
 if(day<pday(new Date()))r.last=thisMonth();
 plans.push(r);save('money-recurring',plans);$('rcamount').value=$('rcday').value='';list();await applyPlans()};
$('rclist').onclick=e=>{const b=e.target.closest('[data-del]');if(!b)return;plans=plans.filter(r=>r.id!==b.dataset.del);save('money-recurring',plans);list()};

// تحلیل‌های پیشرفته در داشبورد
document.querySelector('#p-dash .kpis').insertAdjacentHTML('afterend','<div id="advdash"></div>');
let range=30;
function analytics(){const real=items.filter(x=>!x.move),key=mkey(monthDate(0)),month=real.filter(x=>mkey(new Date(x.date+'T12:00'))===key),
 total=t=>month.filter(x=>x.type===t).reduce((a,x)=>a+signed(x),0),inc=total('in'),out=total('out'),saved=total('save'),day=pday(new Date()),len=monthLength(),
 balance=items.reduce((a,x)=>a+value(x),0),limit=load('money-budget',{})[cur]||0,forecast=out/day*len;
 let html='';
 // دارایی کل
 const have=Object.keys(CUR).map(c=>[c,balanceOf(c)+all.filter(x=>x.cur===c&&x.type==='save').reduce((a,x)=>a+signed(x),0)]).filter(([,v])=>v>0);
 if(have.length){const known=have.filter(([c])=>rate(c)),sum=known.reduce((a,[c,v])=>a+v*rate(c),0),colors={T:'#6e6a9e',AFN:'#557f70',USD:'#587595',EUR:'#97805c'};
  html+=`<section class="card"><h2>دارایی کل</h2>${sum?`<div class="worth"><b>${fmt(sum,'T')}</b> <span>تومان</span></div><div class="stack">${known.map(([c,v])=>`<i style="width:${v*rate(c)/sum*100}%;background:${colors[c]}"></i>`).join('')}</div>`:''}${have.map(([c,v])=>`<div class="sig"><span><i class="dot" style="background:${colors[c]}"></i><span>${CUR[c].n}</span></span><b>${fmt(v,c)}</b></div>`).join('')}${known.length<have.length?'<div class="mut">ارزهای بدون نرخ در مجموع حساب نشده‌اند.</div>':''}</section>`}
 // نمرهٔ سلامت مالی
 if(inc||out){const parts=[['پس‌انداز این ماه',inc?Math.min(1,Math.max(0,saved/inc)/.2):0,35],['مصرف کمتر از درآمد',inc?Math.min(1,Math.max(0,1-out/inc)/.2):0,35],['رعایت بودجه',limit?(forecast<=limit?1:Math.max(0,1-(forecast/limit-1)*2)):0,15],['ذخیرهٔ روز مبادا',out?Math.min(1,Math.max(0,balance)/(forecast*3||1)):1,15]],
   score=Math.round(parts.reduce((a,[,v,w])=>a+v*w,0)),color=score>=70?'var(--in)':score>=40?'var(--save)':'var(--out)';
  html+=`<section class="card"><h2>نمرهٔ سلامت مالی</h2><div class="score" style="--p:${score};--col:${color}"><b>${score.toLocaleString(LOC)}</b></div>${parts.map(([l,v])=>`<div class="meter2"><span>${l}</span><i><u style="width:${v*100}%;background:${color}"></u></i></div>`).join('')}${limit?'':'<div class="mut">برای نمرهٔ کامل، بودجهٔ ماهانه تعیین کنید.</div>'}</section>`}
 // پیش‌بینی آخر ماه
 if(out){html+=`<section class="card"><h2>پیش‌بینی آخر ماه</h2><div class="sig"><span>مصرف تا امروز</span><b>${fa(out)}</b></div><div class="sig"><span>با همین سرعت، مصرف کل ماه</span><b>${fa(forecast)}</b></div>${inc?`<div class="sig"><span>باقی‌ماندهٔ درآمد در آخر ماه</span><b class="${inc-forecast<0?'bad':'fine'}" dir="ltr">${fa(inc-forecast)}</b></div>`:''}${limit&&limit>out&&len>day?`<div class="sig"><span>سقف مصرف روزانه تا آخر ماه</span><b>${fa((limit-out)/(len-day))}</b></div>`:''}${day<8?'<div class="mut">در اول ماه این پیش‌بینی دقیق نیست.</div>':''}</section>`}
 if(items.length){
  // روند موجودی
  const dates=[...Array(range)].map((_,k)=>{const d=new Date();d.setHours(12);d.setDate(d.getDate()-range+1+k);return d}),
   points=dates.map(d=>{const k=iso(d);return items.reduce((a,x)=>x.date<=k?a+value(x):a,0)}),min=Math.min(0,...points),max=Math.max(1,...points),
   px=i=>i/(range-1)*320,py=v=>112-(v-min)/(max-min)*104,line=points.map((v,i)=>(i?'L':'M')+px(i).toFixed(1)+' '+py(v).toFixed(1)).join('');
  html+=`<section class="card"><h2>روند موجودی</h2><div class="tabs">${[[30,'۳۰ روز'],[90,'۹۰ روز'],[180,'۱۸۰ روز']].map(([v,t])=>`<button type="button" class="tab" data-range="${v}" aria-pressed="${v===range}">${t}</button>`).join('')}</div><div class="mut" id="trendtip">روی نمودار انگشت بکشید.</div><svg viewBox="0 0 320 120" class="trend" id="trend" direction="ltr"><line x1="0" x2="320" y1="${py(0)}" y2="${py(0)}" stroke="var(--line)"/><path d="${line}L320 ${py(0)}L0 ${py(0)}Z" fill="var(--acc)" opacity=".18"/><path d="${line}" fill="none" stroke="var(--acc)" stroke-width="2.5"/><circle id="trenddot" r="4" cx="320" cy="${py(points.at(-1))}" fill="var(--acc)"/></svg></section>`;
  // تقویم مصرف
  const spend=[...Array(35)].map((_,k)=>{const d=new Date();d.setDate(d.getDate()-34+k);const key=iso(d);return{d,v:real.filter(x=>x.type==='out'&&x.date===key).reduce((a,x)=>a+x.amount,0)}}),top=Math.max(1,...spend.map(x=>x.v));
  html+=`<section class="card"><h2>نقشهٔ مصرف ۳۵ روز</h2><div class="heat">${spend.map(x=>`<i style="opacity:${x.v?.25+.75*x.v/top:.08}" title="${fa(x.v)}">${pday(x.d).toLocaleString(LOC)}</i>`).join('')}</div><div class="mut">خانهٔ پررنگ‌تر یعنی مصرف بیشتر.</div></section>`;
  $('advdash').innerHTML=html;
  const svg=$('trend');svg.onpointerdown=svg.onpointermove=e=>{const b=svg.getBoundingClientRect(),i=Math.max(0,Math.min(range-1,Math.round((e.clientX-b.left)/b.width*(range-1))));
   $('trenddot').setAttribute('cx',px(i));$('trenddot').setAttribute('cy',py(points[i]));$('trendtip').innerHTML=`<bdi>${shDate(iso(dates[i]))}</bdi> · <b dir="ltr">${fa(points[i])}</b>`}}
 else $('advdash').innerHTML=html}
$('advdash').onclick=e=>{const b=e.target.closest('[data-range]');if(b){range=+b.dataset.range;analytics()}};
const prev=extra;extra=()=>{prev();analytics()};
$('opentools').onclick=()=>{suggest();go('tools')};
suggest();render();applyPlans();
document.addEventListener('visibilitychange',()=>{if(!document.hidden)applyPlans()});
})();
