// لیست شیشه‌ای سبک اپل به‌جای لیست خشک خود گوشی، برای همهٔ انتخاب‌ها
(()=>{
const css=document.createElement('style');css.textContent=`
#gl{position:fixed;inset:0;z-index:60;display:flex;align-items:flex-end;justify-content:center;padding:12px 12px calc(12px + env(safe-area-inset-bottom));background:#0b102240;-webkit-backdrop-filter:blur(6px);backdrop-filter:blur(6px);animation:glfade .2s ease}
#gl .sheet{width:100%;max-width:480px;max-height:75vh;display:flex;flex-direction:column;padding:10px;border-radius:30px;color:var(--ink);background:color-mix(in srgb,var(--bg) 62%,transparent);-webkit-backdrop-filter:blur(30px) saturate(190%);backdrop-filter:blur(30px) saturate(190%);border:1px solid #ffffff66;box-shadow:inset 0 1px 0 #ffffff99,0 20px 50px #0005;animation:glup .35s cubic-bezier(.2,1,.3,1)}
#gl .grab{width:40px;height:5px;border-radius:5px;background:var(--mute);opacity:.4;margin:2px auto 8px;flex:none}
#gl h3{text-align:center;font-size:13px;color:var(--mute);margin-bottom:8px}
#gl .opts{overflow-y:auto;overscroll-behavior:contain;border-radius:22px;background:color-mix(in srgb,var(--card,#fff) 45%,transparent);flex:0 1 auto;min-height:0}
#gl .opts button{display:flex;align-items:center;gap:12px;width:100%;min-height:54px;padding:8px 14px;text-align:start;border-bottom:1px solid color-mix(in srgb,var(--mute) 18%,transparent)}
#gl .opts button:last-child{border:0}#gl .opts button:active{background:#7a62d026}
#gl .gi{flex:none;width:36px;height:36px;display:grid;place-items:center;border-radius:11px;background:linear-gradient(145deg,#ffffffb0,#7a62d033);box-shadow:inset 0 1px 0 #fff9;font-size:19px}
#gl .gt{flex:1}#gl [aria-selected=true]{font-weight:700;color:#7a62d0}#gl [aria-selected=true]::after{content:"✓";font-size:18px}
#gl .cancel{flex:none;width:100%;min-height:50px;margin-top:8px;border-radius:22px;font-weight:700;background:color-mix(in srgb,var(--card,#fff) 70%,transparent)}
@keyframes glfade{from{opacity:0}}@keyframes glup{from{transform:translateY(100%)}}
@media(prefers-reduced-motion:reduce){#gl,#gl .sheet{animation:none}}`;
// صفحهٔ تنظیمات شیشه‌ای: لکه‌های رنگی نرم پشت کارت‌های نیمه‌شفاف
css.textContent+=`
body[data-page=set]{isolation:isolate}
body[data-page=set]::before{content:"";position:fixed;inset:0;z-index:-1;pointer-events:none;background:radial-gradient(circle at 12% 12%,#7a62d066,transparent 38%),radial-gradient(circle at 92% 38%,#3fa9f555,transparent 40%),radial-gradient(circle at 15% 72%,#ff7eb34d,transparent 40%),radial-gradient(circle at 85% 95%,#34d9a04d,transparent 38%)}
#p-set .card{border-radius:26px!important;background:linear-gradient(150deg,color-mix(in srgb,var(--card,#fff) 62%,transparent),color-mix(in srgb,var(--card,#fff) 32%,transparent))!important;-webkit-backdrop-filter:blur(24px) saturate(180%);backdrop-filter:blur(24px) saturate(180%);border:1px solid color-mix(in srgb,#fff 45%,transparent)!important;box-shadow:inset 0 1px 0 color-mix(in srgb,#fff 60%,transparent),0 10px 30px #1c183826!important}
#p-set .group .card{padding:6px 14px 12px}
#p-set .opt,#p-set .ins,#p-set .tools.list>*{min-height:52px;border-bottom-color:color-mix(in srgb,var(--mute) 20%,transparent)!important}
#p-set .opt:last-child,#p-set .ins:last-child,#p-set .tools.list>:last-child{border-bottom:0!important}
#p-set select,#p-set input:not(.sw):not([type=checkbox]){background:color-mix(in srgb,var(--card,#fff) 55%,transparent);border:1px solid color-mix(in srgb,var(--mute) 22%,transparent);border-radius:14px;box-shadow:inset 0 1px 0 color-mix(in srgb,#fff 50%,transparent)}`;
document.head.append(css);
const ICON={'حقوق / مزد':'💼','کار روزانه':'🛠️','حواله / کمک':'💸','فروش':'🏷️','سایر':'✨','خوراک':'🍲','کرایه خانه':'🏠','رفت‌وآمد':'🚌','موبایل و اینترنت':'📱','لباس':'👕','دوا و درمان':'💊','خانواده':'👨‍👩‍👧','پس‌انداز عمومی':'🏦','برای خانه':'🏡','برای سفر':'✈️','روز مبادا':'☂️','برداشت از پس‌انداز':'📤','تومان':'﷼','افغانی':'؋','دالر':'$','یورو':'€'};
let box=null,done=null;
const shut=()=>{box?.remove();box=null};
// دکمهٔ برگشت گوشی فقط همین لیست را می‌بندد
addEventListener('popstate',e=>{if(!box&&!done)return;e.stopImmediatePropagation();shut();const f=done;done=null;f?.()},true);
const close=after=>{done=after||(()=>{});shut();history.back()};
function open(sel){
 const make=(tag,cls,text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text!=null)n.textContent=text;return n};
 box=make('div');box.id='gl';box.setAttribute('data-raw','');
 const sheet=make('div','sheet'),list=make('div','opts');
 sheet.setAttribute('role','dialog');sheet.setAttribute('aria-modal','true');
 const title=sel.closest('label')?.querySelector('span')?.textContent||sel.getAttribute('aria-label')||'';
 sheet.append(make('div','grab'),make('h3','',title),list);
 for(const o of sel.options){if(o.hidden||o.disabled)continue;
  const b=make('button');b.type='button';b.setAttribute('role','option');b.setAttribute('aria-selected',o.selected);
  // نام فارسی اصلی (value) برای آیکن؛ متن ممکن است ترجمه شده باشد
  const icon=ICON[o.value]||ICON[o.textContent];if(icon)b.append(make('span','gi',icon));
  b.append(make('span','gt',o.textContent));
  b.onclick=()=>{const v=o.value,changed=sel.value!==v;close(()=>{if(!changed)return;sel.value=v;sel.dispatchEvent(new Event('input',{bubbles:true}));sel.dispatchEvent(new Event('change',{bubbles:true}))})};
  list.append(b)}
 const c=make('button','cancel','انصراف');c.type='button';c.onclick=()=>close();sheet.append(c);
 box.append(sheet);box.onclick=e=>{if(e.target===box)close()};
 history.pushState(history.state,'');document.body.append(box);
 list.querySelector('[aria-selected=true]')?.scrollIntoView({block:'nearest'})}
// لمس خود select دیگر لیست گوشی را باز نمی‌کند؛ لمس به کادر دورش می‌رسد
css.textContent+='select:not([multiple]){pointer-events:none}';
document.addEventListener('click',e=>{if(box||!e.clientX&&!e.clientY)return;
 const t=e.target,inside=s=>{const r=s.getBoundingClientRect();return r.width&&e.clientX>=r.left&&e.clientX<=r.right&&e.clientY>=r.top&&e.clientY<=r.bottom};
 const s=t.closest('button,a,input')?null:[...t.querySelectorAll('select')].find(inside)||t.closest('label')?.querySelector('select');
 if(s&&!s.disabled){e.preventDefault();open(s)}},true);
})();

// ولوم شفافیت شیشه: ۰ پُررنگ، ۱۰۰ بسیار شفاف
(()=>{
const css=document.createElement('style');css.textContent=`
#p-set .card,body .card,body .quick button{background:linear-gradient(150deg,color-mix(in srgb,var(--card,#fff) calc(var(--ga) + 12%),transparent),color-mix(in srgb,var(--card,#fff) calc(var(--ga) - 8%),transparent))!important;-webkit-backdrop-filter:blur(var(--gb)) saturate(180%);backdrop-filter:blur(var(--gb)) saturate(180%)}
body:not([data-page=set]) .card{-webkit-backdrop-filter:none!important;backdrop-filter:none!important}
#gl .sheet{background:color-mix(in srgb,var(--bg) calc(var(--ga) + 12%),transparent);-webkit-backdrop-filter:blur(var(--gb)) saturate(190%);backdrop-filter:blur(var(--gb)) saturate(190%)}
#p-set #glvol{border:0;background:none;box-shadow:none;padding:0}
#glvol{width:100%;height:36px;accent-color:#7a62d0;touch-action:pan-y;cursor:pointer}`;
document.head.append(css);
const root=document.documentElement.style,saved=pref('money-glass'),start=saved==null||saved===''?50:Math.min(100,Math.max(0,Number(saved)||0));
const sec=document.createElement('section');sec.className='group';
sec.innerHTML='<h2>🧊 شیشه</h2><div class="card"><div class="ins"><span>شفافیت شیشه</span><b id="glnum"></b></div><input type="range" id="glvol" min="0" max="100" step="5" aria-label="شفافیت شیشه"></div>';
const set=v=>{root.setProperty('--ga',(90-v*.8)+'%');root.setProperty('--gb',(30-v*.22)+'px');$('glnum').textContent=(v/100).toLocaleString(LOC,{style:'percent'})};
const groups=document.querySelectorAll('#p-set .group');groups.length?groups[0].after(sec):$('p-set').append(sec);
const vol=$('glvol');vol.value=start;set(start);
vol.oninput=()=>set(Number(vol.value));vol.onchange=()=>pref('money-glass',vol.value);
})();
