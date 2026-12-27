// قرض دادن و گرفتن؛ روی همین گوشی در money-debts
const goodDebt=x=>x&&/^\w+$/.test(x.id)&&typeof x.name==='string'&&Number.isFinite(x.amount)&&['owe','owed'].includes(x.kind);
const day=s=>/^\d{4}-\d\d-\d\d$/.test(s)?s:'';
// فقط بخش‌های شناخته‌شده نگه داشته می‌شوند (برای امنیت پشتیبان‌ها)
const cleanDebts=l=>(Array.isArray(l)?l:[]).filter(goodDebt).map(x=>({id:x.id,name:x.name.slice(0,40),amount:x.amount,kind:x.kind,cur:CUR[x.cur]?x.cur:'T',done:!!x.done,date:day(x.date),due:day(x.due),note:String(x.note||'').slice(0,80),paid:Number(x.paid)>0?Number(x.paid):0}));
(()=>{
let debts=cleanDebts(load('money-debts',[])),editing=null,kind='owed';
const keep=()=>{save('money-debts',debts);render()};
const left=x=>x.done?0:Math.max(0,x.amount-x.paid);
const setKind=k=>{kind=k;document.querySelectorAll('[data-k]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.k===k))};
const reset=()=>{editing=null;$('dform').reset();$('dcur').value=cur;setKind(kind);$('dgo').textContent='ثبت کن'};
document.querySelectorAll('[data-k]').forEach(b=>b.onclick=()=>setKind(b.dataset.k));
$('damount').oninput=e=>{const n=num(e.target.value,$('dcur').value);if(!/[.٫]\d?0?$/.test(e.target.value))e.target.value=n?fa(n,$('dcur').value):''};
$('dform').onsubmit=e=>{e.preventDefault();const amount=num($('damount').value,$('dcur').value),name=$('dname').value.trim();if(!amount||!name)return;
 const old=debts.find(x=>x.id===editing);
 const x={paid:0,done:false,date:ago(0),...old,id:editing||Date.now().toString(36),name,amount,kind,cur:$('dcur').value,due:$('ddue').value,note:$('dnote').value.trim()};
 debts=old?debts.map(y=>y.id===x.id?x:y):[x,...debts];reset();keep();$('status').textContent='✅ ثبت شد'};
$('dlist').onclick=e=>{const b=e.target.closest('button');if(!b)return;const x=debts.find(y=>y.id===b.closest('.debtrow').dataset.id);
 if(b.dataset.a==='done'){x.done=!x.done;keep()}
 else if(b.dataset.a==='edit'){editing=x.id;setKind(x.kind);$('dcur').value=x.cur;$('dname').value=x.name;$('damount').value=fa(x.amount,x.cur);$('ddue').value=x.due;$('dnote').value=x.note;$('dgo').textContent='ذخیره تغییرات';scrollTo(0,0)}
 else if(b.dataset.a==='pay'){const i=b.closest('.debtrow').querySelector('input'),n=num(i.value,x.cur);if(!n){i.closest('.line').hidden=false;i.focus();return}x.paid+=n;if(x.paid>=x.amount)x.done=true;keep();$('status').textContent='✅ پرداخت ثبت شد'}
 else if(b.dataset.a==='open'){const l=b.closest('.debtrow').querySelector('.line');l.hidden=!l.hidden}
 else if(b.dataset.a==='share'){const text=x.name+'\n'+(x.kind==='owe'?'قرضی که باید به شما بدهم: ':'یادآوری قرض: ')+fa(left(x),x.cur)+' '+CUR[x.cur].n+(x.due?'\nموعد: '+shDate(x.due):'');
  if(navigator.share)navigator.share({text}).catch(()=>{});else navigator.clipboard?.writeText(text).then(()=>$('status').textContent='✅ متن کاپی شد').catch(()=>{})}
 else if(b.dataset.a==='del'){const at=debts.indexOf(x);debts.splice(at,1);keep();toast('🗑️ حذف شد','برگرداندن',()=>{debts.splice(at,0,x);keep()})}};
hooks.push(()=>{
 for(const [k,id] of [['owed','owed'],['owe','owe']]){const sums={};debts.filter(x=>x.kind===k).forEach(x=>sums[x.cur]=(sums[x.cur]||0)+left(x));
  $(id).innerHTML=Object.entries(sums).filter(s=>s[1]).map(([c,v])=>`<div>${fa(v,c)} <small>${CUR[c].n}</small></div>`).join('')||fa(0)}
 const today=ago(0);
 $('dlist').innerHTML=[...debts].sort((a,b)=>a.done-b.done||(a.due||'9').localeCompare(b.due||'9')).map(x=>`<div class="debtrow${x.done?' done':''}" data-id="${x.id}" style="--c:var(--${x.kind==='owe'?'out':'in'})">
<div class="head"><div><b data-raw>${esc(x.name)}</b><div class="mut">${x.done?'تسویه شد':x.kind==='owe'?'من بدهکارم':'به من بدهکار است'}</div>${x.note?`<div class="mut" data-raw>${esc(x.note)}</div>`:''}${x.due&&!x.done?`<div class="mut${x.due<today?' late':''}"><span>${x.due<today?'⚠️ وقتش گذشته:':'موعد:'}</span> <span>${shDate(x.due)}</span></div>`:''}</div>
<div style="text-align:end"><span class="amt">${fa(x.done?x.amount:left(x),x.cur)}</span><div class="mut">${CUR[x.cur].n}</div></div></div>
<div class="acts">${x.done?'':'<button type="button" data-a="open">پرداخت قسطی</button><button type="button" data-a="share">📤 یادآوری</button>'}<button type="button" data-a="done">${x.done?'برگرداندن':'✅ تسویه'}</button><button type="button" data-a="edit">✏️ ویرایش</button><button type="button" data-a="del">🗑️ حذف</button></div>
<div class="line" hidden style="margin-top:8px"><input class="field" inputmode="decimal" placeholder="مبلغ پرداخت‌شده" aria-label="مبلغ پرداخت‌شده"><button type="button" class="go" data-a="pay">ثبت</button></div></div>`).join('')||'<div class="mut">هیچ قرض یا طلبی ثبت نشده است.</div>';
 $('dlist').querySelectorAll('.line[hidden]').forEach(l=>l.style.display='none');
});
// سطر پرداخت با دکمه باز و بسته می‌شود
new MutationObserver(l=>l.forEach(r=>{if(r.target.classList?.contains('line'))r.target.style.display=r.target.hidden?'none':''})).observe($('dlist'),{subtree:true,attributeFilter:['hidden']});
window.reloadDebts=()=>{debts=cleanDebts(load('money-debts',[]));render()};
reset();
})();
