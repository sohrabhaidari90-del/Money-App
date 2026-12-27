// پشتیبان؛ اگر رمز بنویسید، فایل رمزگذاری می‌شود (AES)
(()=>{
const b64=u=>btoa(Array.from(new Uint8Array(u),c=>String.fromCharCode(c)).join('')),bytes=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
const key=async(pass,salt)=>crypto.subtle.deriveKey({name:'PBKDF2',hash:'SHA-256',salt,iterations:310000},await crypto.subtle.importKey('raw',new TextEncoder().encode(pass),'PBKDF2',false,['deriveKey']),{name:'AES-GCM',length:256},false,['encrypt','decrypt']);
$('export').onclick=async()=>{const money=load('money',{}),pass=$('bpass').value;
 let text=JSON.stringify({items:all,goals:money.goals,debts:load('money-debts',[]),budgets:load('money-budget',{}),rates:load('money-rates',{}),shifts:load('money-shifts',[]),recur:load('money-recur',[]),paid:load('money-paid',{}),limit:load('money-limit',{}),cats:load('money-cats',{}),catlimit:load('money-catlimit',{}),sgoals:load('money-sgoals',[])});
 if(pass){if(pass.length<6){$('status').textContent='⚠️ رمز پشتیبان دست‌کم ۶ حرف باشد.';return}
  const salt=crypto.getRandomValues(new Uint8Array(16)),iv=crypto.getRandomValues(new Uint8Array(12));
  text=JSON.stringify({enc:1,salt:b64(salt),iv:b64(iv),data:b64(await crypto.subtle.encrypt({name:'AES-GCM',iv},await key(pass,salt),new TextEncoder().encode(text)))})}
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([text],{type:'application/json'}));a.download='money-backup-'+ago(0)+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)};
$('import').onchange=async e=>{try{const f=e.target.files[0];if(f.size>5e6)throw 0;let d=JSON.parse(await f.text());
 if(d.enc){const pass=$('bpass').value;if(!pass){$('status').textContent='⚠️ اول رمز این پشتیبان را بنویسید، بعد دوباره فایل را انتخاب کنید.';return}
  d=JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:bytes(d.iv)},await key(pass,bytes(d.salt)),bytes(d.data))))}
 const found=clean(d.items),ids=new Set(found.map(x=>x.id));all=all.filter(x=>!ids.has(x.id)).concat(found);
 const numbers=o=>Object.fromEntries(Object.entries(o||{}).filter(([c,v])=>CUR[c]&&Number.isFinite(v)));
 if(d.goals)save('money',{...load('money',{}),goals:numbers(d.goals)});
 if(d.budgets)save('money-budget',numbers(d.budgets));
 if(Array.isArray(d.debts))save('money-debts',cleanDebts(d.debts));
 if(Array.isArray(d.shifts))save('money-shifts',cleanShifts(d.shifts));
 if(Array.isArray(d.recur))save('money-recur',d.recur);
 if(Array.isArray(d.sgoals))save('money-sgoals',d.sgoals);
 if(d.cats&&typeof d.cats==='object')save('money-cats',d.cats);
 for(const k of ['paid','limit','catlimit'])if(d[k]&&typeof d[k]==='object')save('money-'+k,Object.fromEntries(Object.entries(d[k]).filter(e=>Number.isFinite(e[1]))));
 keep();reloadDebts();reloadShifts();$('status').textContent='✅ پشتیبان بازگردانده شد.'}catch{$('status').textContent='⚠️ این فایل خوانده نشد. رمز و فایل را بررسی کنید.'}e.target.value=''};
})();
