// لمس هر کادر ربات آن را تمام‌صفحه می‌کند؛ با «بستن» یا دکمهٔ برگشت گوشی بسته می‌شود
(()=>{
const page=document.getElementById('p-crypto');if(!page)return;
const HOSTS='#verdict,#botmarket,#coins,#news,#botguide';
// این‌ها کار خودشان را دارند و کادر را باز نمی‌کنند
const OWN='button,a,input,select,label,summary,details,svg.chart,.tiles';
let open=null,y=0;
history.scrollRestoration='manual';
const boxes=host=>[...host.querySelectorAll('.card')];
const usable=c=>!c.matches('.mut,.src,.stale');
const find=()=>{if(!open)return null;const host=document.getElementById(open.id);return !host?null:open.i<0?host:boxes(host)[open.i]};
function apply(){const card=find();if(!card||card.classList.contains('full'))return;card.classList.add('full');
 const x=document.createElement('button');x.type='button';x.className='fx';x.textContent='✕ بستن';card.prepend(x)}
function shut(){if(!open)return;open=null;document.body.classList.remove('boxed');page.querySelectorAll('.full').forEach(c=>{c.classList.remove('full');c.querySelector(':scope>.fx')?.remove()})}
page.addEventListener('click',e=>{
 if(e.target.closest('.fx'))return history.back();
 const card=e.target.closest('.card');if(open||!card||!usable(card)||e.target.closest(OWN))return;
 const host=card.parentElement.closest(HOSTS);
 open=host?{id:host.id,i:boxes(host).indexOf(card)}:{id:card.id,i:-1};
 if(!open.id){open=null;return}
 y=scrollY;history.pushState({...history.state,full:true},'');document.body.classList.add('boxed');apply()});
addEventListener('popstate',()=>{if(open){shut();scrollTo(0,y);requestAnimationFrame(()=>scrollTo(0,y))}});
// اگر کادر با دادهٔ تازه دوباره ساخته شد، تمام‌صفحه بماند
new MutationObserver(apply).observe(page,{childList:true,subtree:true});
})();
