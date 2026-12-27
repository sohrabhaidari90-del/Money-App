// چیزهایی فراتر از جدول: پول زنده، هدف ماه و گزارش عکسی
(()=>{
const hm=m=>Math.floor(m/60).toLocaleString(LOC)+':'+Math.round(m%60).toLocaleString(LOC,{minimumIntegerDigits:2});
const shifts=()=>cleanShifts(load('money-shifts',[]));
const wage=()=>{const w=load('money-wage',{});return{rate:w.rate>0?w.rate:0,cur:CUR[w.cur]?w.cur:'T'}};
const pay=shiftPay;
const month=off=>{const k=mkey(monthDate(off));return shifts().filter(x=>mkey(new Date(x.date+'T12:00'))===k).sort((a,b)=>a.date.localeCompare(b.date))};
const sumIn=(l,c)=>l.filter(x=>x.cur===c).reduce((a,x)=>a+pay(x),0);

// ── پول زنده ──
let lastCoin=0;
function live(){const start=Number(load('money-shift-live',0)),{rate,cur:c}=wage(),on=start>0&&rate>0;
 $('lmoney').hidden=!on;if(!on)return;
 const earned=shiftPay({min:(Date.now()-start)/6e4,rate,date:iso(new Date(start)),...(s=>({oh:+s.oh||0,ox:+s.ox||1.5,fx:+s.fx||1}))(load('money-work-set',{}))});
 $('lsum').textContent=fa(earned,c);$('lunit').textContent=CUR[c].n;
 $('lmin').textContent=fa(rate/60,c);
 if(Date.now()-lastCoin>2500&&document.documentElement.dataset.motion!=='off'&&load('money-work-set',{}).coins!=='off'){lastCoin=Date.now();const s=document.createElement('i');s.className='drop';s.style.left=15+Math.random()*70+'%';$('lmoney').append(s);setTimeout(()=>s.remove(),1800)}}
setInterval(()=>{if(!document.hidden&&document.body.dataset.page==='work')live()},200);
$('wpunch').addEventListener('click',()=>setTimeout(live,0));

// ── هدف ماه ──
function goal(){const {rate,cur:c}=wage(),target=Number(load('money-work-goal',{})[c])||0,l=month(0),done=sumIn(l,c),left=target-done;
 $('gbar').style.width=target?Math.min(100,done/target*100)+'%':'0';
 $('gpct').textContent=target?Math.floor(Math.min(999,done/target*100)).toLocaleString(LOC)+(LANG==='en'?'%':'٪'):'';
 const need=target&&left>0&&rate;
 $('gneed').hidden=!need;$('gdone').hidden=!(target&&left<=0);$('gask').hidden=!!target;
 if(need){const hours=left/rate,mine=l.filter(x=>x.cur===c),avg=mine.length?mine.reduce((a,x)=>a+x.min,0)/mine.length/60:12;
  $('gleft').textContent=fa(left,c)+' '+CUR[c].n;$('ghours').textContent=hm(hours*60);$('gshifts').textContent=Math.ceil(hours/avg).toLocaleString(LOC)}}
$('gset').onclick=()=>{const c=wage().cur,v=num($('ginput').value,c),g=load('money-work-goal',{});g[c]=v;save('money-work-goal',g);$('ginput').value='';goal();$('status').textContent='✅ هدف ذخیره شد'};
$('ginput').oninput=e=>{const n=num(e.target.value,wage().cur);e.target.value=n?fa(n,wage().cur):''};
hooks.push(()=>{goal();live()});

// ── گزارش عکسی ──
const T={fa:['گزارش ساعت کار','تاریخ','ساعت','مزد','جمع ساعت','روز کاری','جمع درآمد','ثبت‌شده در کیف پول من'],
 en:['Work hours report','Date','Hours','Pay','Total hours','Days','Total pay','Recorded in My Wallet'],
 ps:['د کار د ساعتونو راپور','نېټه','ساعت','مزد','ټول ساعتونه','کاري ورځې','ټول عاید','په زما بټوه کې ثبت شوی']}[LANG];
async function picture(){
 const l=month(moff);if(!l.length){$('status').textContent='⚠️ در این ماه شیفتی ثبت نشده.';return}
 const font=getComputedStyle(document.body).fontFamily,rtl=LANG!=='en';
 await Promise.all([400,800].map(w=>document.fonts.load(w+' 40px '+font.split(',')[0],'گزارش Ab ۱۲'))).catch(()=>{});
 const W=1080,row=64,top=560,H=top+l.length*row+170,cv=document.createElement('canvas');cv.width=W;cv.height=H;
 const g=cv.getContext('2d');g.direction=rtl?'rtl':'ltr';
 const bg=g.createLinearGradient(0,0,W,H);bg.addColorStop(0,'#1d2257');bg.addColorStop(.4,'#0e1330');bg.addColorStop(1,'#0a0f1f');g.fillStyle=bg;g.fillRect(0,0,W,H);
 const glow=g.createRadialGradient(W,0,0,W,0,700);glow.addColorStop(0,'#8b6bff66');glow.addColorStop(1,'#8b6bff00');g.fillStyle=glow;g.fillRect(0,0,W,H);
 const text=(s,x,y,size,color,weight=400,align='center')=>{g.font=`${weight} ${size}px ${font}`;g.fillStyle=color;g.textAlign=align;g.fillText(s,x,y)};
 const box=(x,y,w,h,fill)=>{g.fillStyle=fill;g.beginPath();g.roundRect?g.roundRect(x,y,w,h,28):g.rect(x,y,w,h);g.fill()};
 const name=(pref('money-name')||'').slice(0,30);
 text(T[0],W/2,95,54,'#eef1ff',800);
 text((name?name+' · ':'')+$('mname').textContent,W/2,150,32,'#8f99bd');
 const totals={};l.forEach(x=>totals[x.cur]=(totals[x.cur]||0)+pay(x));
 box(60,190,960,180,'#ffffff12');text(T[6],W/2,245,30,'#8f99bd');
 text(Object.entries(totals).map(([c,v])=>fa(v,c)+' '+CUR[c].n).join('  +  '),W/2,330,Object.keys(totals).length>1?46:72,'#2ee6a6',800);
 for(const [x,label,value] of [[60,T[4],hm(l.reduce((a,x)=>a+x.min,0))],[550,T[5],new Set(l.map(x=>x.date)).size.toLocaleString(LOC)]]){box(x,390,470,120,'#ffffff0d');text(label,x+235,435,26,'#8f99bd');text(value,x+235,488,44,'#eef1ff',800)}
 const cols=rtl?[900,540,200]:[180,540,880];
 [T[1],T[2],T[3]].forEach((s,i)=>text(s,cols[i],top-8,26,'#5aa9ff',800));
 l.forEach((x,i)=>{const y=top+i*row;if(i%2===0)box(60,y+12,960,row-8,'#ffffff0a');
  text(jalali(new Date(x.date+'T12:00'),{day:'numeric',month:'long'}),cols[0],y+52,30,'#eef1ff');text(hm(x.min),cols[1],y+52,30,'#eef1ff');text(fa(pay(x),x.cur),cols[2],y+52,30,'#2ee6a6',800)});
 text(T[7],W/2,H-50,26,'#8f99bd');
 const blob=await new Promise(r=>cv.toBlob(r,'image/png'));if(!blob){$('status').textContent='⚠️ عکس ساخته نشد.';return}
 const file=new File([blob],'work-report-'+l[0].date+'.png',{type:'image/png'});
 if(navigator.canShare?.({files:[file]})){try{await navigator.share({files:[file]});return}catch(e){if(e.name==='AbortError')return}}
 const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=file.name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000);$('status').textContent='✅ عکس گزارش دانلود شد'}
$('wshare').onclick=picture;
goal();live();
})();
