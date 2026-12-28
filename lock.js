(()=>{
const KEY='money-pin';
const digits=s=>s.replace(/[۰-۹]/g,d=>'۰۱۲۳۴۵۶۷۸۹'.indexOf(d)).replace(/[٠-٩]/g,d=>'٠١٢٣٤٥٦٧٨٩'.indexOf(d));
const get=()=>{try{return JSON.parse(localStorage.getItem(KEY))}catch{return null}};
const hex=buf=>[...new Uint8Array(buf)].map(b=>b.toString(16).padStart(2,'0')).join('');
const enc=t=>new TextEncoder().encode(t);
const hash=async(pin,salt)=>hex(await crypto.subtle.deriveBits({name:'PBKDF2',hash:'SHA-256',salt:enc(salt),iterations:200000},await crypto.subtle.importKey('raw',enc(pin),'PBKDF2',false,['deriveBits']),256));
// رمزهای قدیمی با روش ساده‌تر ذخیره شده‌اند و با اولین ورود درست تبدیل می‌شوند
const matches=async(p,v)=>p.v===2?await hash(v,p.salt)===p.hash:hex(await crypto.subtle.digest('SHA-256',enc(p.salt+v)))===p.hash;
const save=async v=>{const salt=crypto.randomUUID();localStorage.setItem(KEY,JSON.stringify({v:2,salt,hash:await hash(v,salt),len:v.length}))};
const TRY='money-try';
const tries=()=>{try{return JSON.parse(localStorage.getItem(TRY))||{n:0,until:0}}catch{return{n:0,until:0}}};
const setTries=t=>{try{t?localStorage.setItem(TRY,JSON.stringify(t)):localStorage.removeItem(TRY)}catch{}};
// هر ۵ اشتباه، انتظار طولانی‌تر: ۳۰ ثانیه، ۱ دقیقه، ۲ دقیقه، تا ۱۵ دقیقه
const miss=()=>{const t=tries();t.n++;if(t.n%5===0)t.until=Date.now()+Math.min(9e5,3e4*2**(t.n/5-1));setTries(t)};
let mode,first,away=0,sure=false,checking=false;
const rest=on=>[...document.body.children].forEach(e=>{if(e.id!=='lock'&&e.tagName!=='SCRIPT')e.inert=on});
// اثر انگشت: قفل خود گوشی (WebAuthn). رمز همیشه راه دوم است
const BIO='money-bio';let canBio=false,asking=false;
const bioId=()=>{try{return localStorage.getItem(BIO)}catch{return null}};
const rnd=()=>crypto.getRandomValues(new Uint8Array(32));
const verified=buf=>!!(new Uint8Array(buf)[32]&4);
async function bioOn(){
 const c=await navigator.credentials.create({publicKey:{challenge:rnd(),rp:{name:'کیف پول من'},user:{id:rnd(),name:'کیف پول من',displayName:'کیف پول من'},pubKeyCredParams:[{type:'public-key',alg:-7},{type:'public-key',alg:-257}],authenticatorSelection:{authenticatorAttachment:'platform',userVerification:'required',residentKey:'discouraged'},timeout:60000}});
 localStorage.setItem(BIO,btoa(String.fromCharCode(...new Uint8Array(c.rawId))))}
async function bioUnlock(){const id=bioId();if(!id||asking||mode!=='unlock'||$('lock').hidden)return;asking=true;
 try{const a=await navigator.credentials.get({publicKey:{challenge:rnd(),allowCredentials:[{type:'public-key',id:Uint8Array.from(atob(id),c=>c.charCodeAt(0))}],userVerification:'required',timeout:60000}});
  if(mode==='unlock'&&verified(a.response.authenticatorData)){setTries();close()}}
 catch{$('lockmsg').textContent='اثر انگشت تأیید نشد. دوباره بزنید یا رمز را بنویسید.'}asking=false}
const paint=()=>{const p=get();$('biobtn').hidden=!(p&&canBio);$('biobtn').textContent=bioId()?'👆 خاموش کردن اثر انگشت':'👆 فعال کردن اثر انگشت';$('pinbtn').textContent=p?'🔓 برداشتن رمز':'🔒 گذاشتن رمز';$('locknow').hidden=!p};
// بعد از رفرش دوباره قفل نشود؛ بستن برنامه یا ۳۰ ثانیه دوری قفل می‌کند
const ss=(k,v)=>{try{if(v===undefined)return sessionStorage.getItem(k);v===null?sessionStorage.removeItem(k):sessionStorage.setItem(k,v)}catch{return null}};
const refreshed=()=>performance.getEntriesByType('navigation')[0]?.type==='reload'&&ss('money-open')==='1'&&Date.now()-Number(ss('money-away')||0)<Math.max(3000,Number(localStorage.getItem('money-lockdelay')??30000));
const dots=()=>{const n=$('pin').value.length,len=(mode==='unlock'||mode==='off')&&get()?.len||Math.max(4,n);
 $('pindots').innerHTML=Array.from({length:len},(_,i)=>`<i${i<n?' class="on"':''}></i>`).join('')};
function press(k){const p=$('pin');if(checking)return;const v=k==='del'?p.value.slice(0,-1):(p.value+k).slice(0,12);if(v===p.value)return;p.value=v;p.dispatchEvent(new Event('input'))}
// فشار انگشت همان لحظه ثبت می‌شود، بدون انتظار برای برداشتن انگشت
$('keys').onpointerdown=e=>{const b=e.target.closest('button');if(!b)return;e.preventDefault();press(b.dataset.k);b.classList.add('tap');setTimeout(()=>b.classList.remove('tap'),110)};
$('keys').onclick=e=>{const b=e.target.closest('button');if(b&&!e.detail)press(b.dataset.k)};
$('pin').addEventListener('input',dots);
function open(m){if(m==='unlock')ss('money-open',null);mode=m;sure=false;$('lock').hidden=false;rest(true);$('pin').value='';
 $('locktitle').textContent={unlock:'رمز ورود',new:'رمز تازه بسازید',again:'رمز را دوباره بنویسید',off:'رمز فعلی را بنویسید'}[m];
 $('lockmsg').textContent=m==='new'?'۴ تا ۱۲ رقم. آن را فراموش نکنید.':'';
 $('biokey').hidden=!(m==='unlock'&&canBio&&bioId());$('lockcancel').hidden=m==='unlock';$('forgot').hidden=m!=='unlock';$('forgot').textContent='رمز را فراموش کرده‌ام';$('lockok').hidden=m==='unlock'||m==='off';dots();$('pin').focus()}
function close(){ss('money-open','1');$('lock').hidden=true;rest(false);paint()}
function bad(t){$('lockmsg').textContent=t;$('pin').value='';dots();const f=$('lockform');f.classList.remove('shake');void f.offsetWidth;f.classList.add('shake')}
$('lockform').onsubmit=async e=>{e.preventDefault();const v=digits($('pin').value);
 if(mode==='new'){if(!/^\d{4,12}$/.test(v))return bad('رمز باید ۴ تا ۱۲ رقم باشد.');first=v;return open('again')}
 if(mode==='again'){if(v!==first){open('new');return bad('دو رمز یکی نبود. دوباره بسازید.')}
  try{await save(v)}catch{return bad('رمز ذخیره نشد.')}return close()}
 if(Date.now()<tries().until)return bad('چند بار اشتباه شد. کمی صبر کنید.');
 if(checking)return;checking=true;
 try{const p=get();if(p){if(!await matches(p,v)){miss();return bad('رمز اشتباه است.')}if(p.v!==2||!p.len)await save(v).catch(()=>{})}
  setTries();if(mode==='off'){localStorage.removeItem(KEY);localStorage.removeItem(BIO)}close()}finally{checking=false}};
// باز شدن خودکار، بدون دکمهٔ تأیید
$('pin').oninput=async()=>{if(mode!=='unlock'&&mode!=='off')return;const typed=$('pin').value,v=digits(typed),p=get();if(!p)return;
 if(p.len){if(v.length===p.len)$('lockform').requestSubmit($('lockok'));return}
 // رمزهای قدیمی که طولشان ثبت نشده: بی‌صدا بررسی می‌شود
 if(v.length<4||Date.now()<tries().until||!await matches(p,v)||$('pin').value!==typed)return;
 $('lockform').requestSubmit()};
$('forgot').onclick=()=>{if(!sure){sure=true;$('forgot').textContent='⚠️ همهٔ ثبت‌ها پاک می‌شود. برای تأیید دوباره بزنید';return}
 localStorage.removeItem(KEY);localStorage.removeItem(BIO);setTries();['money','money-debts','money-budget','money-bot-hold','money-bot-journal','money-shifts','money-wage','money-shift-live','money-work-goal','money-recur','money-paid','money-limit','money-cats','money-catlimit','money-sgoals','money-order'].forEach(k=>localStorage.removeItem(k));location.reload()};
$('lockcancel').onclick=close;
$('pinbtn').onclick=()=>open(get()?'off':'new');
$('locknow').onclick=()=>open('unlock');
$('biokey').onclick=bioUnlock;
$('biobtn').onclick=async()=>{try{if(bioId()){localStorage.removeItem(BIO);$('status').textContent='اثر انگشت خاموش شد'}else{await bioOn();$('status').textContent='✅ اثر انگشت فعال شد'}}catch{$('status').textContent='⚠️ اثر انگشت فعال نشد.'}paint()};
window.PublicKeyCredential?.isUserVerifyingPlatformAuthenticatorAvailable().then(ok=>{canBio=ok;paint();if(ok&&mode==='unlock'&&!$('lock').hidden&&bioId()){$('biokey').hidden=false;$('splash')?addEventListener('splashdone',bioUnlock,{once:true}):bioUnlock()}});
// قفل دوباره اگر اپ بیش از ۳۰ ثانیه در پس‌زمینه بماند
document.addEventListener('visibilitychange',()=>{if(document.hidden){away=Date.now();ss('money-away',away);if(get())document.body.classList.add('away')}else{if(get()&&away&&Date.now()-away>=Number(localStorage.getItem('money-lockdelay')??30000)){open('unlock');bioUnlock()}document.body.classList.remove('away')}});
paint();if(get()&&!refreshed())open('unlock');
})();
