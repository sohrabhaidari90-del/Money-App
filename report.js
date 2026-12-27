// صفحهٔ گزارش: بودجه، دسته‌های مصرف و شش ماه اخیر
(()=>{
$('setbudget').onclick=()=>{const b=load('money-budget',{});b[cur]=num($('budget').value);if(save('money-budget',b)){$('budget').value='';render();$('status').textContent='✅ بودجه ذخیره شد'}};
$('budget').oninput=e=>{const n=num(e.target.value);e.target.value=n?fa(n):''};
const ofMonth=off=>{const k=mkey(monthDate(off));return all.filter(x=>x.cur===cur&&!x.move&&mkey(new Date(x.date+'T12:00'))===k)};
hooks.push(()=>{
 const month=ofMonth(moff),out=month.filter(x=>x.type==='out'),spent=total(month,'out'),budget=Number(load('money-budget',{})[cur])||0,now=total(ofMonth(0),'out');
 $('rname').textContent=$('mname').textContent;$('rnext').disabled=!moff;
 $('bfill').style.width=budget?Math.min(100,now/budget*100)+'%':'0';$('bfill').classList.toggle('over',!!budget&&now>budget);
 $('btext').textContent=!budget?'سقف مصرف ماه را تعیین کنید.':now>budget?'⚠️ از بودجه بیشتر خرج شده:':'باقی مانده:';
 $('bleft').textContent=budget?fa(Math.abs(budget-now))+' '+CUR[cur].n:'';
 const by={};out.forEach(x=>by[x.cat]=(by[x.cat]||0)+x.amount);
 $('cats').innerHTML=Object.entries(by).sort((a,b)=>b[1]-a[1]).map(([k,v])=>`<div class="catbar"><div><span>${esc(k)}</span><b>${fa(v)}</b></div><div class="track"><div class="fill" style="width:${v/spent*100}%"></div></div></div>`).join('')||'<div class="mut">در این ماه مصرفی ثبت نشده.</div>';
 const months=[5,4,3,2,1,0].map(n=>{const l=ofMonth(n);return{n:jalali(monthDate(n),{month:'short'}),a:total(l,'in'),b:total(l,'out')}}),max=Math.max(1,...months.flatMap(m=>[m.a,m.b]));
 $('mbars').innerHTML=months.map(m=>`<div class="day"><div class="pair"><i style="background:var(--in);height:${m.a/max*100}%"></i><i style="background:var(--out);height:${m.b/max*100}%"></i></div>${m.n}</div>`).join('');
});
$('rprev').onclick=()=>$('prevm').click();$('rnext').onclick=()=>$('nextm').click();
})();
