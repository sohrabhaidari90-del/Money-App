// چیدمان گروهی تنظیمات و انتخاب زبان
// تغییر زبان، با ماندن روی همان صفحه
function setLang(l){try{localStorage.setItem('money-lang',l);sessionStorage.setItem('money-open','1');sessionStorage.setItem('money-away',Date.now())}catch{}location.reload()}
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
