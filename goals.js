// هدف‌های پس‌انداز، دسته‌های دلخواه و سقف هر دسته
(()=>{
const el=h=>{const d=document.createElement('div');d.innerHTML=h.trim();return d.firstChild};
const list=k=>{const l=load(k,[]);return Array.isArray(l)?l:[]};
const obj=k=>{const o=load(k,{});return o&&typeof o==='object'?o:{}};
const amountInput=(i,c=()=>cur)=>i.oninput=()=>{const n=num(i.value,c());if(!/[.٫]\d?0?$/.test(i.value))i.value=n?fa(n,c()):''};

// ── دسته‌های دلخواه ──
const base={in:[...CATS.in],out:[...CATS.out]};
function useCats(){const own=obj('money-cats');for(const t of ['in','out'])CATS[t]=[...base[t],...(Array.isArray(own[t])?own[t]:[]).filter(c=>typeof c==='string'&&!base[t].includes(c))]}
const cats=el('<section class="group"><h2>🏷️ دسته‌ها و سقف‌ها</h2><div class="card"><div class="two"><select class="field" id="ctype" aria-label="نوع"><option value="out">مصرف</option><option value="in">درآمد</option></select><input class="field" id="cname" maxlength="24" placeholder="نام دستهٔ تازه" aria-label="نام دستهٔ تازه"></div><button type="button" class="go" id="cadd">افزودن دسته</button><div id="clist"></div><h3>سقف ماهانهٔ هر دسته</h3><div class="two"><select class="field" id="lcat" aria-label="دسته"></select><input class="field" id="lval" inputmode="decimal" placeholder="سقف" aria-label="سقف"></div><button type="button" class="go" id="ladd">ذخیرهٔ سقف</button></div></section>');
document.querySelector('#frames').closest('.group').before(cats);
amountInput($('lval'));
function drawCats(){const own=obj('money-cats'),keep=$('lcat').value;
 $('clist').innerHTML=['out','in'].flatMap(t=>(own[t]||[]).map(c=>`<div class="ins"><span><span data-raw>${esc(c)}</span> · <span>${TYPES[t].n}</span></span><button type="button" data-c="${esc(c)}" data-t2="${t}" aria-label="حذف">🗑️</button></div>`)).join('');
 $('lcat').innerHTML=CATS.out.map(c=>`<option value="${esc(c)}">${esc(c)}</option>`).join('');if(CATS.out.includes(keep))$('lcat').value=keep}
const changed=()=>{useCats();setType(type);drawCats();render()};
$('cadd').onclick=()=>{const t=$('ctype').value,n=$('cname').value.trim();if(!n)return;
 if(CATS[t].includes(n)){$('status').textContent='⚠️ این دسته هست.';return}
 const own=obj('money-cats');own[t]=[...(own[t]||[]),n];if(save('money-cats',own)){$('cname').value='';changed();$('status').textContent='✅ دسته اضافه شد'}};
$('clist').onclick=e=>{const b=e.target.closest('[data-c]');if(!b)return;const t=b.dataset.t2,n=b.dataset.c,own=obj('money-cats');own[t]=(own[t]||[]).filter(c=>c!==n);save('money-cats',own);changed();
 toast('🗑️ حذف شد','برگرداندن',()=>{const o=obj('money-cats');o[t]=[...(o[t]||[]),n];save('money-cats',o);changed()})};
$('ladd').onclick=()=>{const l=obj('money-catlimit'),k=cur+'|'+$('lcat').value,n=num($('lval').value);if(n)l[k]=n;else delete l[k];
 if(save('money-catlimit',l)){$('lval').value='';render();$('status').textContent=n?'✅ سقف ذخیره شد':'✅ سقف برداشته شد'}};

const lim=el('<section data-frame="report.limits" class="card"><h2>🚦 سقف دسته‌ها</h2><div id="lims"></div></section>');
document.querySelector('[data-frame="report.cats"]').after(lim);
function drawLimits(){const k=mkey(monthDate(moff)),spent={};
 all.filter(x=>x.cur===cur&&x.type==='out'&&!x.move&&mkey(new Date(x.date+'T12:00'))===k).forEach(x=>spent[x.cat]=(spent[x.cat]||0)+x.amount);
 $('lims').innerHTML=Object.entries(obj('money-catlimit')).filter(([key,v])=>key.startsWith(cur+'|')&&v>0).map(([key,v])=>{const c=key.slice(key.indexOf('|')+1),s=spent[c]||0;
  return`<div class="catbar"><div><span>${esc(c)}</span><b><span class="amt">${fa(s)}</span> / <span class="amt">${fa(v)}</span></b></div><div class="track"><div class="fill${s>v?' over':''}" style="width:${Math.min(100,s/v*100)}%"></div></div></div>`}).join('')||'<div class="mut">سقف دسته‌ها را از تنظیمات بگذارید.</div>'}

// ── هدف‌های پس‌انداز ──
const goals=()=>list('money-sgoals').filter(g=>g&&/^\w+$/.test(g.id)&&typeof g.name==='string'&&g.target>0&&CUR[g.cur]);
const sec=el('<section data-frame="report.goals" class="card"><h2>🏆 هدف‌های پس‌انداز</h2><div id="glist"></div><div class="two"><input class="field" id="sgname" maxlength="30" placeholder="برای چه؟ مثلاً خانه" aria-label="نام هدف"><input class="field" id="sgtarget" inputmode="decimal" placeholder="مبلغ هدف" aria-label="مبلغ هدف"></div><button type="button" class="go" id="sgadd">ساختن هدف</button><p class="mut">این مبلغ‌ها جدا شمرده می‌شوند و موجودی را تغییر نمی‌دهند.</p></section>');
lim.after(sec);
amountInput($('sgtarget'));
const put=l=>{save('money-sgoals',l);drawGoals()};
function drawGoals(){$('glist').innerHTML=goals().map(g=>{const have=+g.have||0,p=Math.min(100,have/g.target*100);
 return`<div class="goalrow" data-id="${g.id}"><div class="ins"><b data-raw>${esc(g.name)}</b><span><span class="amt">${fa(have,g.cur)}</span> / <span class="amt">${fa(g.target,g.cur)}</span> <span>${CUR[g.cur].n}</span></span></div><div class="track"><div class="fill" style="width:${p}%"></div></div>${p>=100?'<p>🎉 به هدف رسیدید!</p>':''}<div class="line"><input class="field" inputmode="decimal" placeholder="مبلغ" aria-label="مبلغ"><button type="button" class="go" data-a="plus">➕</button><button type="button" class="go" data-a="minus">➖</button><button type="button" data-a="del" aria-label="حذف">🗑️</button></div></div>`}).join('')}
$('sgadd').onclick=()=>{const name=$('sgname').value.trim(),target=num($('sgtarget').value);if(!name||!target){$('status').textContent='⚠️ نام و مبلغ هدف را بنویسید.';return}
 put([...goals(),{id:Date.now().toString(36),name,target,have:0,cur}]);$('sgname').value=$('sgtarget').value='';$('status').textContent='✅ هدف ساخته شد'};
$('glist').onclick=e=>{const b=e.target.closest('[data-a]');if(!b)return;const l=goals(),g=l.find(x=>x.id===b.closest('.goalrow').dataset.id);
 if(b.dataset.a==='del'){const at=l.indexOf(g);l.splice(at,1);put(l);toast('🗑️ حذف شد','برگرداندن',()=>{const n=goals();n.splice(at,0,g);put(n)});return}
 const i=b.closest('.line').querySelector('input'),n=num(i.value,g.cur);if(!n){i.focus();return}
 g.have=Math.max(0,(+g.have||0)+(b.dataset.a==='plus'?n:-n));put(l)};

useCats();setType(type);
hooks.push(()=>{drawCats();drawLimits();drawGoals()});
})();
