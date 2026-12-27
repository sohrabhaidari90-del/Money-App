// چیدمان گروهی تنظیمات و انتخاب زبان
// تغییر زبان، با ماندن روی همان صفحه
function setLang(l,key='money-lang'){try{localStorage.setItem(key,l);sessionStorage.setItem('money-open','1');sessionStorage.setItem('money-away',Date.now())}catch{}location.reload()}
(()=>{
const page=document.getElementById('p-set'),el=id=>document.getElementById(id);
const group=(title,...nodes)=>{const s=document.createElement('section');s.className='group';const h=document.createElement('h2');h.textContent=title;const box=document.createElement('div');box.className='card';box.append(...nodes);s.append(h,box);return s};
const themes=page.querySelector('[data-th]').parentElement;
const oldThemes=themes.closest('.card'),oldTools=el('pinbtn').closest('.card'),note=page.querySelector('section.card.mut');
const langs=document.createElement('div');langs.className='tabs';langs.dataset.raw='';
langs.innerHTML=[['fa','فارسی'],['en','English'],['ps','پښتو']].map(([k,n])=>`<button type="button" class="tab" data-lang="${k}" aria-pressed="${k===LANG}" lang="${k}">${n}</button>`).join('');
langs.onclick=e=>{const b=e.target.closest('button');if(!b||b.dataset.lang===LANG)return;try{localStorage.setItem('money-lang',b.dataset.lang)}catch{return}setLang(b.dataset.lang)};
const rows=(...n)=>{const d=document.createElement('div');d.className='tools list';d.append(...n);return d};
const restore=el('import').closest('label'),rates=el('rform');rates.querySelector('h2').remove();
const rg=group('💱 نرخ ارز');rg.querySelector('.card').replaceWith(rates);
page.append(
 group('🌙 ظاهر',themes),
 group('🌐 زبان',langs),
 group('🔒 امنیت',rows(el('pinbtn'),el('biobtn'),el('locknow'))),
 rg,
 group('💾 معلومات و پشتیبان',rows(el('export'),restore,el('csv'))),
 group('📅 تقویم',rows(el('cal'))),
 note);
// منبع عکس‌ها در پایین تنظیمات
const credits=el('credits');credits.className='card mut';page.append(credits);
const rights=document.createElement('p');rights.className='card mut';rights.id='rights';rights.textContent='© ۲۰۲۶ sohrabhaidari90-del. همهٔ حقوق محفوظ است.';page.append(rights);
oldThemes.remove();oldTools.remove();
})();
// تاریخچه: فیلتر دکمه‌ای و جمع نتیجه‌ها
(()=>{
const el=id=>document.getElementById(id),list=el('list'),filter=el('filter');
const chips=document.createElement('div');chips.className='fchips';
chips.innerHTML=[['','همه'],['in','درآمد'],['out','مصرف'],['save','پس‌انداز']].map(([k,n])=>`<button type="button" data-f="${k}">${n}</button>`).join('');
chips.onclick=e=>{const b=e.target.closest('button');if(!b)return;filter.value=b.dataset.f;render()};
const totals=document.createElement('div');totals.className='fsum';
filter.after(chips,totals);
function update(){
 chips.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.f===filter.value));
 const q=el('q').value.trim(),f=filter.value,l=items.filter(x=>(!f||x.type===f)&&(x.cat+' '+(x.note||'')).includes(q)&&real(x));
 const total=t=>l.filter(x=>x.type===t).reduce((a,x)=>a+signed(x),0);
 totals.hidden=!l.length;
 totals.innerHTML=[['in','درآمد'],['out','مصرف'],['save','پس‌انداز']].map(([t,n])=>`<div style="--c:var(--${t})">${n}<b>${fa(total(t))}</b></div>`).join('');
}
new MutationObserver(update).observe(list,{childList:true});update();
// ثبت: امروز و دیروز با یک لمس، و تاریخ شمسی
const date=el('date'),days=document.createElement('div');days.className='days';
days.innerHTML='<button type="button" data-ago="0">امروز</button><button type="button" data-ago="1">دیروز</button><span></span>';
date.closest('.two').after(days);
const ago=n=>{const d=new Date();d.setDate(d.getDate()-n);return iso(d)};
function mark(){days.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',date.value===ago(+b.dataset.ago)));days.querySelector('span').textContent=date.value?shDate(date.value):''}
days.onclick=e=>{const b=e.target.closest('button');if(!b)return;date.value=ago(+b.dataset.ago);mark()};
date.addEventListener('input',mark);
new MutationObserver(mark).observe(el('ftitle'),{childList:true,characterData:true,subtree:true});mark();
})();
