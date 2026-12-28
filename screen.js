// تمام‌صفحه برای برنامه و ربات، و هم‌رنگ شدن نوار بالای گوشی با صفحه
(()=>{
// برنامه نباید داخل سایت دیگری نمایش داده شود
if(self!==top){document.body.innerHTML='';return}
const root=document.documentElement,body=document.body,bar=document.querySelector('meta[name=theme-color]');
const dq=matchMedia('(prefers-color-scheme:dark)');
function paint(){const dark=(root.dataset.theme||(dq.matches?'dark':'light'))==='dark';
 const c=body.dataset.page==='crypto'?(body.dataset.look==='light'?'#eef1fb':'#0a0f1f'):body.dataset.page==='work'?(body.dataset.wlook==='light'?'#eef1fb':'#0a0f1f'):(dark?'#121318':'#f1f1f5');
 if(bar.content!==c)bar.content=c;
 root.style.backgroundColor=c}
const wanted=()=>pref('money-full')!=='off';
// مرورگر فقط بعد از لمس اجازهٔ تمام‌صفحه می‌دهد
document.addEventListener('click',e=>{if(wanted()&&!document.fullscreenElement&&root.requestFullscreen&&!e.target.closest('a,input,select,label,[data-pref],#lock'))root.requestFullscreen({navigationUI:'hide'}).catch(()=>{})},true);
document.querySelector('[data-pref=money-full]').addEventListener('change',e=>{if(e.target.value==='off'&&document.fullscreenElement)document.exitFullscreen().catch(()=>{})});
new MutationObserver(paint).observe(body,{attributeFilter:['data-page','data-look','data-wlook']});
new MutationObserver(paint).observe(root,{attributeFilter:['data-theme']});
dq.addEventListener('change',paint);paint();
})();
