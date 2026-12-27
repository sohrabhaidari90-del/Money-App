// نرخ تومان دالر برای ربات؛ حداکثر ساعتی یک بار و بی‌صدا
(()=>{
const KEY='money-rates',read=()=>{try{return JSON.parse(localStorage.getItem(KEY))||{}}catch{return{}}};
const json=async u=>{const r=await fetch(u,{signal:AbortSignal.timeout(10000),cache:'no-store'});if(!r.ok)throw 0;return r.json()};
let busy=false;
async function refresh(){if(busy||Date.now()-read().got<36e5)return;busy=true;
 const API='https://api.priceto.day/v1/latest/irr/';
 const [u,e,w]=await Promise.allSettled([json(API+'usd'),json(API+'euro'),json('https://cdn.jsdelivr.net/npm/@fawazahmed0/currency-api@latest/v1/currencies/usd.json')]);
 busy=false;const toman=r=>r.status==='fulfilled'&&r.value.price>0?r.value.price/10:0,usd=toman(u);if(!usd)return;
 const next={...read(),USD:usd,auto:true,got:Date.now(),at:new Date().toISOString().slice(0,10)};
 if(toman(e))next.EUR=toman(e);const afn=w.status==='fulfilled'?Number(w.value.usd?.afn):0;if(afn>0)next.AFN=Math.round(usd/afn*100)/100;
 try{localStorage.setItem(KEY,JSON.stringify(next))}catch{}}
document.addEventListener('visibilitychange',()=>{if(!document.hidden)refresh()});
refresh();
})();
