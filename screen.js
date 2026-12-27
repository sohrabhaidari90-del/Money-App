// تمام‌صفحه برای ربات، و هم‌رنگ شدن نوار بالای گوشی (آنتن و باتری) با صفحه
(()=>{
const root=document.documentElement,body=document.body,bar=document.querySelector('meta[name=theme-color]');
const dq=matchMedia('(prefers-color-scheme:dark)');
const inBot=()=>body.dataset.page==='crypto';
function paint(){const dark=(root.dataset.theme||(dq.matches?'dark':'light'))==='dark';
 const c=inBot()?(body.dataset.look==='light'?'#eef1fb':'#0a0f1f'):(dark?'#121318':'#f1f1f5');
 if(bar.content!==c)bar.content=c;
 root.style.background=c}
function full(){if(document.fullscreenElement||!root.requestFullscreen)return;root.requestFullscreen({navigationUI:'hide'}).catch(()=>{})}
// مرورگر فقط بعد از لمس اجازهٔ تمام‌صفحه می‌دهد
document.addEventListener('click',e=>{if(e.target.closest('#opencrypto')||inBot()&&!e.target.closest('nav,a,input,select,label'))full()},true);
new MutationObserver(()=>{paint();if(!inBot()&&document.fullscreenElement)document.exitFullscreen().catch(()=>{})}).observe(body,{attributeFilter:['data-page','data-look']});
new MutationObserver(paint).observe(root,{attributeFilter:['data-theme']});
dq.addEventListener('change',paint);paint();
})();
