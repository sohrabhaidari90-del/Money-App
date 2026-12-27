// شخصی‌سازی ظاهر و رفتار برنامه
(()=>{
const root=document.documentElement,dq=matchMedia('(prefers-color-scheme:dark)');
const ACCENT={blue:['#56699c','#9aabd8'],purple:['#6b4cc4','#b3a0ee'],green:['#2f7d62','#7fc7a9'],teal:['#1f7a8c','#7cc6d6'],rose:['#a8486a','#e59ab4'],amber:['#96621b','#dcb272']};
const get=(k,d)=>pref(k)||d;
function apply(){const dark=(root.dataset.theme||(dq.matches?'dark':'light'))==='dark';
 const a=ACCENT[get('money-accent','blue')]||ACCENT.blue;root.style.setProperty('--acc',a[dark?1:0]);
 root.dataset.round=get('money-round','mid');root.dataset.size=get('money-size','mid');root.dataset.bg=get('money-bg','soft');root.dataset.motion=get('money-motion','on');
 const font=LANG==='en'?get('money-font-en','inter'):get('money-font-fa','vazir');
 root.style.setProperty('--font',font==='vazir'?'VazirApp':'F-'+font);
 document.body.classList.toggle('hide',get('money-hide','0')==='1');
 const name=get('money-name','');$('hello').textContent=name;
 document.querySelectorAll('[data-sw]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.sw===get('money-accent','blue')))}
for(const b of document.querySelectorAll('[data-sw]')){b.style.setProperty('--sw',ACCENT[b.dataset.sw][0]);b.onclick=()=>{pref('money-accent',b.dataset.sw);apply()}}
for(const el of document.querySelectorAll('[data-pref]')){const k=el.dataset.pref;el.value=get(k,el.dataset.d||el.options?.[0].value||'');
 el.onchange=el.oninput=()=>{pref(k,el.value);apply()}}
$('eye').onclick=()=>{pref('money-hide',get('money-hide','0')==='1'?'0':'1');apply();document.querySelector('[data-pref=money-hide]').value=get('money-hide','0')};
new MutationObserver(apply).observe(root,{attributeFilter:['data-theme']});dq.addEventListener('change',apply);
// وقتی برنامه در پس‌زمینه است، مبلغ‌ها محو می‌شوند
document.addEventListener('visibilitychange',()=>document.body.classList.toggle('veil',document.hidden&&get('money-veil','1')==='1'));
// معلومات در حافظهٔ گوشی بماند و خودبه‌خود پاک نشود
const note=ok=>$('persist').textContent=ok?'✅ معلومات در حافظهٔ گوشی محفوظ نگه داشته می‌شود.':'معلومات در حافظهٔ گوشی ذخیره می‌شود. گاهی پشتیبان بگیرید.';
note(false);navigator.storage?.persist?.().then(note).catch(()=>{});
apply();
})();
