// چند زبان: متن اصلی برنامه فارسی است و برای انگلیسی و پشتو روی صفحه ترجمه می‌شود
const LANG=(()=>{try{const l=localStorage.getItem('money-lang');return l==='en'||l==='ps'?l:'fa'}catch{return'fa'}})();
// ربات زبان خودش را دارد؛ تا وقتی انتخاب نشده، همان زبان برنامه است
const BLANG=(()=>{try{const l=localStorage.getItem('money-bot-lang');return l==='en'||l==='ps'||l==='fa'?l:LANG}catch{return LANG}})();
const BLOC={fa:'fa-IR',en:'en-US',ps:'fa-AF'}[BLANG];
const LOC={fa:'fa-IR',en:'en-US',ps:'fa-AF'}[LANG];
document.documentElement.lang=LANG;document.documentElement.dir=LANG==='en'?'ltr':'rtl';
function startI18n(){
if(LANG==='fa'&&BLANG==='fa')return;
// هر سطر: فارسی | انگلیسی | پشتو ؛ {} جای عدد یا نام است
const D=`
کیف پول من|My Wallet|زما بټوه
کیف {}|{} wallet|د {} بټوه
کیف‌های من|My wallets|زما بټوې
کیف‌ها|Wallets|بټوې
همهٔ کیف‌ها|All wallets|ټولې بټوې
برای ارز بعدی صفحه را بکشید|Swipe for the next currency|د بلې اسعارو لپاره وښویوئ
تومان|Toman|تومان
افغانی|Afghani|افغانۍ
دالر|Dollar|ډالر
یورو|Euro|یورو
پول موجود در حساب|Available balance|په حساب کې موجودې پیسې
پنهان‌کردن مبلغ‌ها|Hide amounts|مبلغونه پټ کړئ
امروز: +{} وارده  •  −{} مصرف|Today: +{} in  •  −{} out|نن: +{} راغلي  •  −{} مصرف
تومان ایران|Iranian toman|ایراني تومان
در حال بارگذاری…|Loading…|بارېږي…
کل پول وارده|Total in|ټول راغلي
کل مصرف|Total out|ټول مصرف
پس‌انداز|Savings|سپما
پول آمد|Money in|پیسې راغلې
خرج کردم|I spent|خرڅ مې کړ
قرض و طلب|Debts|پورونه
آخرین ثبت‌ها|Latest entries|وروستۍ ثبتونې
همه|All|ټول
هنوز چیزی ثبت نشده. از دکمهٔ ➕ شروع کنید|Nothing yet. Start with the ➕ button|تر اوسه هیڅ نشته. له ➕ تڼۍ پیل وکړئ
هنوز چیزی ثبت نشده. اولین پول وارده‌تان را بالا ثبت کنید|Nothing recorded yet.|تر اوسه هیڅ ثبت شوي نه دي
هنوز چیزی ثبت نشده است|Nothing recorded yet|تر اوسه هیڅ ثبت شوي نه دي
ثبت تراکنش|New transaction|نوې راکړه ورکړه
ثبت جدید|New entry|نوې ثبتونه
ویرایش|Edit|سمول
درآمد|Income|عاید
مصرف|Spending|مصرف
مبلغ|Amount|مبلغ
دسته|Category|ډله
تاریخ|Date|نېټه
توضیح (اختیاری)|Note (optional)|یادښت (اختیاري)
توضیح (اختیاری|Note (optional)|یادښت (اختیاري)
توضیح|Note|یادښت
ثبت کن|Save|ثبت یې کړئ
ذخیره تغییرات|Save changes|بدلونونه خوندي کړئ
انصراف از ویرایش|Cancel editing|سمول لغوه کړئ
≈ {} میلیون تومان|≈ {} million toman|≈ {} میلیونه تومان
لطفاً مبلغ و تاریخ را وارد کنید|Please enter an amount and date|مهرباني وکړئ مبلغ او نېټه ولیکئ
حقوق / مزد|Salary / wage|معاش / مزدوري
کار روزانه|Daily work|ورځنی کار
حواله / کمک|Transfer / help|حواله / مرسته
فروش|Sales|خرڅلاو
سایر|Other|نور
خوراک|Food|خواړه
کرایه خانه|Rent|د کور کرایه
رفت‌وآمد|Transport|تګ راتګ
موبایل و اینترنت|Phone & internet|موبایل او انټرنېټ
لباس|Clothing|جامې
دوا و درمان|Health|درمل او درملنه
خانواده|Family|کورنۍ
پس‌انداز عمومی|General savings|عمومي سپما
برای خانه|For a home|د کور لپاره
برای سفر|For travel|د سفر لپاره
روز مبادا|Rainy day|د سختۍ ورځ
برداشت از پس‌انداز|Withdraw savings|له سپما ایستل
داشبورد|Dashboard|ډشبورډ
ماه قبل|Previous month|تېره میاشت
ماه بعد|Next month|راتلونکې میاشت
درآمد ماه|Month income|د میاشتې عاید
مصرف ماه|Month spending|د میاشتې مصرف
پس‌انداز ماه|Month savings|د میاشتې سپما
میانگین مصرف روزانه|Average daily spending|ورځنی منځنی مصرف
تقسیم مصرف ماه|Monthly spending split|د میاشتې د مصرف وېش
از درآمد خرج شده|of income spent|له عاید څخه مصرف شوی
در این ماه مصرفی ثبت نشده|No spending this month|دا میاشت مصرف نشته
شش ماه اخیر|Last six months|وروستۍ شپږ میاشتې
هدف پس‌انداز|Savings goal|د سپما موخه
هنوز هدفی تعیین نشده است|No goal set yet|تر اوسه موخه نه ده ټاکل شوې
{} از {} {} ({}٪)|{} of {} {} ({}%)|{} له {} {} ({}٪)
{} از {} {} ({}٪) 🎉 به هدف رسیدید!|{} of {} {} ({}%) 🎉 Goal reached!|{} له {} {} ({}٪) 🎉 موخې ته ورسېدئ!
مبلغ هدف|Goal amount|د موخې مبلغ
ذخیره|Save|خوندي کړئ
هفت روز اخیر|Last seven days|وروستۍ اووه ورځې
مصرف‌ها در کجا رفته؟|Where did it go?|مصرف چېرته شوی؟
هنوز مصرفی ثبت نشده است|No spending yet|تر اوسه مصرف نشته
بودجهٔ مصرف این ماه|This month's budget|د دې میاشتې بودیجه
سقف مصرف ماهانه|Monthly limit|میاشتنی حد
سقف مصرف ماه را تعیین کنید|Set a monthly limit|د میاشتې حد وټاکئ
{} {} بیشتر از بودجه خرج شده|{} {} over budget|{} {} له بودیجې زیات مصرف شوي
{} {} باقی مانده از {}|{} {} left of {}|{} {} پاتې له {}
تحلیل هوشمند|Smart insights|هوښیاره شننه
مصرف نسبت به ماه قبل {}٪ بیشتر است|Spending is {}% higher than last month|مصرف له تېرې میاشتې {}٪ زیات دی
مصرف نسبت به ماه قبل {}٪ کمتر است|Spending is {}% lower than last month|مصرف له تېرې میاشتې {}٪ کم دی
بزرگ‌ترین مصرف: {}، {} {}|Biggest expense: {}, {} {}|تر ټولو لوی مصرف: {}، {} {}
مصرف این ماه از درآمد بیشتر شده|You spent more than you earned this month|دا میاشت مصرف له عاید زیات شو
{}٪ درآمد این ماه پس‌انداز شده|{}% of this month's income saved|د دې میاشتې {}٪ عاید سپما شوی
بعد از چند ثبت، تحلیل اینجا می‌آید|Insights appear after a few entries|له څو ثبتونو وروسته شننه دلته راځي
طلب من|Owed to me|زما طلب
قرض من|I owe|زما پور
نام شخص|Person's name|د شخص نوم
مبلغ به {}|Amount in {}|مبلغ په {}
نوع|Type|ډول
او به من بدهکار است|They owe me|هغه زما پوروړی دی
من به او بدهکارم|I owe them|زه د هغه پوروړی یم
من بدهکارم|I owe|زه پوروړی یم
به من بدهکار است|Owes me|زما پوروړی دی
ثبت|Save|ثبت
تسویه|Settle|تصفیه
حذف|Delete|ړنګول
حذف؟|Delete?|ړنګ شي؟
حذف شد|Deleted|ړنګ شو
برگرداندن|Undo|بېرته راوړل
هیچ قرض یا طلبی ثبت نشده است|No debts recorded|هیڅ پور ثبت شوی نه دی
این مبلغ‌ها در موجودی حساب نمی‌شوند|Debts are not counted in the balance|پورونه په موجودۍ کې نه شمېرل کېږي
تاریخچه|History|تاریخچه
جستجو در توضیح و دسته|Search notes and categories|په یادښت او ډله کې لټون
جستجو|Search|لټون
فیلتر|Filter|فلټر
تنظیمات|Settings|امستنې
پوسته|Theme|بڼه
ظاهر|Appearance|بڼه
زبان|Language|ژبه
روز|Light|ورځ
شب|Dark|شپه
خودکار|Auto|اتومات
حالت شب و روز|Light or dark|د ورځې او شپې حالت
امنیت|Security|امنیت
معلومات و پشتیبان|Data and backup|معلومات او بک‌اپ
تقویم|Calendar|جنتري
برنامه|App|اپلیکېشن
گذاشتن رمز|Set PIN|پټنوم کېږدئ
برداشتن رمز|Remove PIN|پټنوم لرې کړئ
قفل کن|Lock now|اوس یې قفل کړئ
نصب اپ|Install app|اپ نصب کړئ
دانلود پشتیبان|Download backup|بک‌اپ ډاونلوډ کړئ
بازگرداندن پشتیبان|Restore backup|بک‌اپ بېرته راوړئ
خروجی Excel|Export to Excel|Excel ته صادرول
ماه‌ها: ایرانی|Month names: Iranian|د میاشتو نومونه: ایراني
ماه‌ها: افغانی|Month names: Afghan|د میاشتو نومونه: افغاني
فعال کردن اثر انگشت|Turn on fingerprint|د ګوتې نښه فعاله کړئ
خاموش کردن اثر انگشت|Turn off fingerprint|د ګوتې نښه بنده کړئ
اثر انگشت|Fingerprint|د ګوتې نښه
اثر انگشت فعال شد|Fingerprint is on|د ګوتې نښه فعاله شوه
اثر انگشت خاموش شد|Fingerprint is off|د ګوتې نښه بنده شوه
اثر انگشت فعال نشد|Couldn't turn on fingerprint|د ګوتې نښه فعاله نه شوه
اثر انگشت تأیید نشد. دوباره بزنید یا رمز را بنویسید|Fingerprint not confirmed. Try again or enter your PIN|د ګوتې نښه تایید نه شوه. بیا هڅه وکړئ یا پټنوم ولیکئ
باز کردن با اثر انگشت|Unlock with fingerprint|په ګوتې نښه پرانیستل
معلومات فقط روی همین گوشی ذخیره می‌شود. گاهی پشتیبان بگیرید|Data is stored only on this phone. Back it up now and then|معلومات یوازې په همدې موبایل کې دي. کله ناکله بک‌اپ واخلئ
پشتیبان بگیرید|Back up your data|بک‌اپ واخلئ
ثبت‌ها فقط روی همین گوشی است. اگر گوشی گم شود، از بین می‌رود|Entries exist only on this phone. If it is lost, they are gone|ثبتونه یوازې په دې موبایل کې دي. که ورک شي، له منځه ځي
صفحه‌ها|Pages|پاڼې
خانه|Home|کور
صبح بخیر|Good morning|سهار مو پخیر
روز بخیر|Good day|ورځ مو پخیر
شب بخیر|Good evening|ماښام مو پخیر
ذخیره فقط در همین دستگاه|Saved on this device only|یوازې په همدې وسیله کې خوندي
ذخیره خصوصی در حساب شما|Saved privately in your account|ستاسو په حساب کې خوندي
اتصال کند است…|Slow connection…|اړیکه ورو ده…
ذخیره نشد. اینترنت را بررسی کنید و دوباره امتحان کنید|Not saved. Check your internet and try again|خوندي نه شو. انټرنېټ وګورئ
ذخیره نشد|Not saved|خوندي نه شو
این مرورگر معلومات را نگه نمی‌دارد|This browser doesn't keep data|دا براوزر معلومات نه ساتي
پشتیبان بازگردانده شد|Backup restored|بک‌اپ بېرته راغی
این فایل خوانده نشد|Couldn't read this file|دا فایل ونه لوستل شو
تغییر ذخیره شد|Change saved|بدلون خوندي شو
ثبت شد|Saved|ثبت شو
نرخ ارز|Exchange rates|د اسعارو نرخ
نرخ|Rate|نرخ
ذخیرهٔ دستی|Save manually|په لاس خوندي کړئ
نرخ فعلی|Current rates|اوسنی نرخ
نرخ بازار آزاد از tgju (priceto.day). افغانی از نرخ جهانی دالر حساب می‌شود|Free-market rate from tgju (priceto.day). Afghani uses the global dollar rate|د ازاد بازار نرخ له tgju. افغانۍ د ډالر له نړیوال نرخه
نرخ بازار آزاد از tgju (priceto.day)، {}. افغانی از نرخ جهانی دالر حساب می‌شود|Free-market rate from tgju (priceto.day), {}. Afghani uses the global dollar rate|د ازاد بازار نرخ له tgju، {}. افغانۍ د ډالر له نړیوال نرخه
نرخ دستی، آخرین تغییر: {}|Manual rates, last changed: {}|لاسي نرخ، وروستی بدلون: {}
نرخ روز از اینترنت گرفته می‌شود|Today's rates are fetched online|د ورځې نرخ له انټرنېټ اخیستل کېږي
نرخ {} · منبع: tgju|Rate of {} · source: tgju|د {} نرخ · سرچینه: tgju
دیدن نرخ‌ها در سایت tgju|See rates on tgju|نرخونه په tgju کې وګورئ
در حال گرفتن نرخ…|Fetching rates…|نرخ اخیستل کېږي…
نرخ گرفته نشد. بعداً دوباره امتحان کنید|Couldn't get rates. Try again later|نرخ وانخیستل شو. وروسته بیا هڅه وکړئ
نرخ‌ها تازه شد|Rates updated|نرخونه تازه شول
بعضی نرخ‌ها گرفته نشد|Some rates were not fetched|ځینې نرخونه وانخیستل شول
نرخ‌ها ذخیره شد|Rates saved|نرخونه خوندي شول
برای دیدن مجموع، نرخ {} را در تنظیمات وارد کنید|Enter the {} rate in Settings to see the total|د ټولټال لپاره د {} نرخ په امستنو کې ولیکئ
برای دیدن جمع همه، نرخ {} را در تنظیمات وارد کنید|Enter the {} rate in Settings to see the total|د ټولټال لپاره د {} نرخ په امستنو کې ولیکئ
{} و {}|{} and {}|{} او {}
مجموع همهٔ ارزها ≈|All currencies ≈|ټول اسعار ≈
با پس‌انداز ≈|With savings ≈|له سپما سره ≈
جمع همهٔ کیف‌ها (بدون پس‌انداز)|All wallets (without savings)|ټولې بټوې (پرته له سپما)
جمع همهٔ کیف‌ها (بدون پس‌انداز|All wallets (without savings)|ټولې بټوې (پرته له سپما)
خالی|Empty|خالي
{} ثبت|Entries: {}|{} ثبتونه
عکس‌ها از Wikimedia Commons|Photos from Wikimedia Commons|عکسونه له Wikimedia Commons
در Safari دکمهٔ اشتراک‌گذاری را بزنید، بعد «Add to Home Screen»|In Safari tap Share, then “Add to Home Screen”|په Safari کې Share او بیا «Add to Home Screen» ووهئ
در Chrome منوی سه‌نقطه ⋮ را باز کنید و «نصب برنامه» یا «Add to Home screen» را بزنید. اگر قبلاً نصب کرده‌اید، آیکن آن در فهرست برنامه‌های گوشی است|In Chrome open the ⋮ menu and tap “Install app” or “Add to Home screen”. If already installed, find its icon among your apps|په Chrome کې ⋮ مینو خلاصه کړئ او «Add to Home screen» ووهئ
رمز|PIN|پټنوم
رمز ورود|Enter PIN|پټنوم ولیکئ
رمز تازه بسازید|Create a new PIN|نوی پټنوم جوړ کړئ
رمز را دوباره بنویسید|Repeat the PIN|پټنوم بیا ولیکئ
رمز فعلی را بنویسید|Enter your current PIN|اوسنی پټنوم ولیکئ
۴ تا ۱۲ رقم. آن را فراموش نکنید|4 to 12 digits. Don't forget it|۴ تر ۱۲ عدده. هېر یې نه کړئ
رمز باید ۴ تا ۱۲ رقم باشد|The PIN must be 4 to 12 digits|پټنوم باید ۴ تر ۱۲ عدده وي
دو رمز یکی نبود. دوباره بسازید|PINs didn't match. Try again|پټنومونه یو شان نه وو
رمز ذخیره نشد|PIN not saved|پټنوم خوندي نه شو
چند بار اشتباه شد. ۳۰ ثانیه صبر کنید|Too many tries. Wait 30 seconds|ډېرې غلطۍ. ۳۰ ثانیې صبر وکړئ
رمز اشتباه است|Wrong PIN|پټنوم غلط دی
تأیید|Confirm|تایید
انصراف|Cancel|لغوه
رمز را فراموش کرده‌ام|I forgot my PIN|پټنوم مې هېر شوی
همهٔ ثبت‌ها پاک می‌شود. برای تأیید دوباره بزنید|All entries will be erased. Tap again to confirm|ټول ثبتونه پاکېږي. د تایید لپاره بیا ووهئ
تخت جمشید|Persepolis|تخت جمشید
میدان نقش جهان|Naqsh-e Jahan Square|د نقش جهان میدان
برج آزادی|Azadi Tower|د ازادۍ برج
مسجد نصیرالملک|Nasir-ol-Molk Mosque|د نصیرالملک جومات
ارگ بم|Arg-e Bam|د بم کلا
کاخ گلستان|Golestan Palace|د ګلستان ماڼۍ
آرامگاه کوروش|Tomb of Cyrus|د کوروش مقبره
منار جام|Minaret of Jam|د جام منار
روضهٔ مزار شریف|Blue Mosque, Mazar|د مزار شریف روضه
ارگ هرات|Herat Citadel|د هرات کلا
بند امیر|Band-e Amir|بند امیر
قصر دارالامان|Darul Aman Palace|دارالامان ماڼۍ
باغ بابر|Gardens of Babur|د بابر باغ
مسجد جامع هرات|Great Mosque of Herat|د هرات جامع جومات
بامیان|Bamyan|بامیان
مجسمهٔ آزادی|Statue of Liberty|د ازادۍ مجسمه
کوه راشمور|Mount Rushmore|د راشمور غر
کاخ سفید|White House|سپینه ماڼۍ
تالار استقلال|Independence Hall|د خپلواکۍ تالار
پل گلدن گیت|Golden Gate Bridge|ګولډن ګېټ پل
کنگرهٔ آمریکا|US Capitol|د امریکا کانګرس
یادبود لینکلن|Lincoln Memorial|د لینکلن یادګار
کولوسئوم|Colosseum|کولوسیوم
برج ایفل|Eiffel Tower|ایفل برج
پارتنون|Parthenon|پارتنون
دروازهٔ براندنبورگ|Brandenburg Gate|د براندنبورګ دروازه
الحمرا|Alhambra|الحمرا
ساگرادا فامیلیا|Sagrada Família|ساګرادا فامیلیا
برج پیزا|Tower of Pisa|د پیزا برج
اسکناس ایران|Iranian banknote|ایراني بانک نوټ
اسکناس افغانی|Afghani banknote|افغانۍ بانک نوټ
اسکناس دالر|Dollar banknote|د ډالر بانک نوټ
اسکناس یورو|Euro banknote|د یورو بانک نوټ
ربات تحلیل بازار|Market analysis bot|د بازار شننې روبوټ
تحلیل هوشمند بازار مالی در به‌روزرسانی‌های بعدی اضافه می‌شود|Smart market analysis will arrive in a future update|د مالي بازار هوښیاره شننه به په راتلونکو تازه‌ګانو کې راشي
به‌زودی|Coming soon|ژر راځي
نرخ دستی|Manual rates|لاسي نرخ
ربات خبر ارز دیجیتال|Crypto news bot|د کریپټو خبرونو روبوټ
خبرهای اثرگذار بر بازار، قیمت و حال‌وهوای بازار|Market-moving news, prices and mood|اغېزناک خبرونه، بیې او د بازار حالت
در حال تحلیل…|Analyzing…|شننه روانه ده…
شاخص ترس و طمع|Fear & Greed index|د وېرې او حرص شاخص
ترس شدید|Extreme fear|سخته وېره
ترس|Fear|وېره
خنثی|Neutral|بې‌طرفه
طمع|Greed|حرص
طمع شدید|Extreme greed|سخت حرص
احتمال اثر مثبت|Likely positive|ښايي مثبت اغېز
احتمال اثر منفی|Likely negative|ښايي منفي اغېز
اثر نامشخص|Unclear effect|نامعلوم اغېز
اهمیت بالا|High impact|لوړ اهمیت
اهمیت متوسط|Medium impact|منځنی اهمیت
فعلاً خبر اثرگذاری پیدا نشد.|No impactful news right now.|اوس مهم خبر نشته.
خبرها گرفته نشد. اینترنت را بررسی کنید و دوباره باز کنید.|Couldn't load news. Check your internet and reopen.|خبرونه وانخیستل شول.
منبع داده|Data source|د معلوماتو سرچینه
تحلیل از روی قیمت گذشته و کلمه‌های خبر ساخته می‌شود و ممکن است اشتباه باشد. این توصیهٔ مالی نیست.|The analysis is built from past prices and news keywords and may be wrong. This is not financial advice.|شننه د تېرو بیو او د خبر له کلمو جوړېږي او ښايي غلطه وي. دا مالي مشوره نه ده.
تازه‌سازی تحلیل|Refresh analysis|شننه تازه کړئ
۲۴ ساعت|24 hours|۲۴ ساعته
۷ روز|7 days|۷ ورځې
روند|Trend|لوری
صعودی|Rising|پورته
نزولی|Falling|ښکته
بدون روند روشن|No clear trend|روښانه لوری نشته
قدرت حرکت (RSI)|Momentum (RSI)|د حرکت ځواک (RSI)
خیلی سریع بالا رفته است؛ احتمال برگشت یا توقف هست.|It rose very fast; a pullback or pause is possible.|ډېر ژر پورته شوی؛ ښايي بېرته راشي یا ودرېږي.
خیلی سریع پایین آمده است؛ احتمال برگشت یا توقف هست.|It fell very fast; a bounce or pause is possible.|ډېر ژر ښکته شوی؛ ښايي بېرته راشي یا ودرېږي.
سرعت حرکت قیمت عادی است.|The price is moving at a normal pace.|د بیې حرکت عادي دی.
کف ۳۰ روز|30-day low|د ۳۰ ورځو ټیټه بیه
سقف ۳۰ روز|30-day high|د ۳۰ ورځو لوړه بیه
نوسان روزانه|Daily swing|ورځنی بدلون
زیاد|High|ډېر
متوسط|Medium|منځنی
کم|Low|لږ
جمع‌بندی بازار|Market summary|د بازار لنډیز
بیشتر مثبت|Mostly positive|ډېر مثبت
بیشتر منفی|Mostly negative|ډېر منفي
نامشخص|Unclear|نامعلوم
خبرها: {} مثبت، {} منفی|News: {} positive, {} negative|خبرونه: {} مثبت، {} منفي
روند قیمت: {} صعودی، {} نزولی|Price trend: {} rising, {} falling|د بیې لوری: {} پورته، {} ښکته
خبرها یا روند قیمت فعلاً به سمت بالا اشاره دارند. این تضمین ادامهٔ رشد نیست.|News or price trends point upward for now. This does not guarantee further gains.|خبرونه یا د بیې لوری اوس پورته خوا ښيي. دا د نورې ودې تضمین نه دی.
خبرها یا روند قیمت فعلاً به سمت پایین اشاره دارند. عجله نکنید.|News or price trends point downward for now. Don't rush.|خبرونه یا د بیې لوری اوس ښکته خوا ښيي. بیړه مه کوئ.
نشانه‌ها با هم نمی‌خوانند. صبر کردن هم یک تصمیم است.|The signals disagree. Waiting is also a decision.|نښې سره نه سمېږي. انتظار هم یوه پرېکړه ده.
همین حالا|Just now|همدا اوس
{} ساعت پیش|{} h ago|{} ساعته مخکې
{} روز پیش|{} d ago|{} ورځې مخکې
قیمت‌ها گرفته نشد.|Couldn't load prices.|بیې وانخیستل شوې.
تحلیلگر بازار|Market analyst|د بازار شنونکی
آخرین تحلیل|Last analysis|وروستۍ شننه
حال خبرها|News mood|د خبرونو حالت
روند قیمت|Price trend|د بیې لوری
۳۰ روز|30 days|۳۰ ورځې
۹۰ روز|90 days|۹۰ ورځې
شمعی|Candles|شمعې
خطی|Line|کرښه
برای دیدن جزئیات هر روز، روی نمودار انگشت بکشید.|Slide your finger on the chart to see each day.|د هرې ورځې معلوماتو لپاره په ګراف ګوته کش کړئ.
میانگین ۷ روز|7-day average|د ۷ ورځو اوسط
میانگین ۲۵ روز|25-day average|د ۲۵ ورځو اوسط
فشار خرید|Buying pressure|د پېرلو فشار
فشار فروش|Selling pressure|د پلورلو فشار
باز|Open|پرانیستل
بسته|Close|تړل
بالا|High|لوړه
پایین|Low|ټیټه
۳۰ روز گذشته|Last 30 days|تېرې ۳۰ ورځې
خبرهای مهم|Important news|مهم خبرونه
مثبت|Positive|مثبت
منفی|Negative|منفي
قیمت و میانگین ۷ روز|Price vs 7-day average|بیه او د ۷ ورځو اوسط
قیمت و میانگین ۲۵ روز|Price vs 25-day average|بیه او د ۲۵ ورځو اوسط
ترتیب دو میانگین|Order of the two averages|د دوو اوسطونو ترتیب
باند بولینگر|Bollinger bands|د بولینګر بانډ
بدون باند|No bands|بې بانډه
نشانه‌های فنی|Technical signals|تخنیکي نښې
تریلیون دلار|trillion USD|تریلیون ډالر
میلیارد دلار|billion USD|میلیارد ډالر
میلیون دلار|million USD|میلیون ډالر
کل بازار ارز دیجیتال|Whole crypto market|ټول کریپټو بازار
ارزش کل بازار|Total market value|د بازار ټول ارزښت
تغییر ۲۴ ساعت|24h change|د ۲۴ ساعتو بدلون
سهم بیت‌کوین|Bitcoin share|د بټکوین برخه
معاملهٔ ۲۴ ساعت|24h volume|د ۲۴ ساعتو معاملې
مقایسهٔ ۷ روز|7-day comparison|د ۷ ورځو پرتله
جزئیات بیشتر|More details|نور جزئیات
بیشترین ۲۴ ساعت|24h high|د ۲۴ ساعتو لوړه بیه
کمترین ۲۴ ساعت|24h low|د ۲۴ ساعتو ټیټه بیه
تعداد معامله‌ها|Number of trades|د معاملو شمېر
فاصله از سقف ۹۰ روز|From 90-day high|د ۹۰ ورځو له لوړې کچې واټن
قیمت به تومان|Price in toman|بیه په تومان
جای قیمت بین کف و سقف ۹۰ روز|Price position in the 90-day range|د ۹۰ ورځو په لړ کې د بیې ځای
ماشین‌حساب ریسک|Risk calculator|د خطر حسابګر
اگر این مقدار دلار بخرم:|If I buy this many dollars:|که دومره ډالر واخلم:
مقدار ارزی که می‌گیرید|Coins you would get|هغه اسعار چې ترلاسه کوئ
اگر ۱۰٪ پایین بیاید|If it falls 10%|که ۱۰٪ ښکته شي
اگر ۳۰٪ پایین بیاید|If it falls 30%|که ۳۰٪ ښکته شي
اگر به کف ۳۰ روز برسد|If it hits the 30-day low|که د ۳۰ ورځو ټیټې ته ورسي
اگر به سقف ۳۰ روز برسد|If it hits the 30-day high|که د ۳۰ ورځو لوړې ته ورسي
سفارش‌های همین لحظه|Orders right now|همدا اوس سپارښتنې
خریداران|Buyers|پېرودونکي
فروشندگان|Sellers|پلورونکي
این‌ها یعنی چه؟|What do these mean?|دا څه معنا لري؟
RSI چیست؟|What is RSI?|RSI څه دی؟
سرعت بالا یا پایین رفتن قیمت را از ۰ تا ۱۰۰ نشان می‌دهد. بالای ۷۰ یعنی تند بالا رفته و زیر ۳۰ یعنی تند پایین آمده.|It shows how fast the price is rising or falling, from 0 to 100. Above 70 means a sharp rise, below 30 a sharp fall.|د بیې د پورته یا ښکته کېدو سرعت له ۰ تر ۱۰۰ ښيي. له ۷۰ پورته ګړندی لوړېدل او له ۳۰ ښکته ګړندی لوېدل دي.
MACD چیست؟|What is MACD?|MACD څه دی؟
دو میانگین قیمت را مقایسه می‌کند تا ببیند فشار خرید بیشتر است یا فشار فروش.|It compares two price averages to see whether buying or selling pressure is stronger.|دوه اوسطې بیې پرتله کوي چې د پېرلو فشار ډېر دی که د پلورلو.
شمع‌ها چه می‌گویند؟|What do candles say?|شمعې څه وايي؟
هر شمع یک روز است. سبز یعنی قیمت آخر روز بالاتر از اول روز بوده و سرخ یعنی پایین‌تر.|Each candle is one day. Green means it closed above its opening price, red means below.|هره شمع یوه ورځ ده. شنه یعنی د ورځې پای بیه له پیل لوړه وه او سره یعنی ټیټه.
باند بولینگر چیست؟|What are Bollinger bands?|د بولینګر بانډ څه دی؟
محدودهٔ عادی حرکت قیمت است. بیرون رفتن از آن یعنی حرکت غیرعادی بوده است.|They mark the normal range of price movement. Leaving it means the move was unusual.|د بیې د عادي حرکت حد دی. ترې وتل غیرعادي حرکت دی.
چند قانون ایمنی|A few safety rules|څو امنیتي اصول
با پول قرضی یا پول خرج خانه وارد بازار نشوید. رمز و کد تأیید خود را به هیچ‌کس ندهید. هر کس سود تضمینی وعده بدهد، احتمالاً کلاهبردار است.|Don't trade with borrowed money or household money. Never give anyone your password or verification code. Anyone promising guaranteed profit is probably a scammer.|په پور یا د کور په خرڅ پیسو معامله مه کوئ. خپل پټنوم او تایید کوډ چا ته مه ورکوئ. هر څوک چې تضمیني ګټه ژمنه کړي، ښايي ټګ وي.
🌙 شب|🌙 Night|🌙 شپه
☀️ روز|☀️ Day|☀️ ورځ
باز کردن اپ بایننس|Open the Binance app|د بایننس اپ پرانیستل
دارایی من|My holdings|زما شتمني
چقدر از این ارز دارم:|How much of this coin I have:|له دې اسعارو څومره لرم:
قیمت خرید هر واحد (دلار):|Buy price per coin (USD):|د هر واحد د پېرلو بیه (ډالر):
ارزش امروز|Value today|نننی ارزښت
سود یا ضرر|Profit or loss|ګټه یا تاوان
درصد|Percent|سلنه
سود یا ضرر همهٔ ارزها|Profit or loss, all coins|د ټولو اسعارو ګټه یا تاوان
⚠️ داده‌ها تازه نیستند.|⚠️ The data is not current.|⚠️ معلومات تازه نه دي.
بعضی منابع جواب ندادند. اینترنت را بررسی کنید.|Some sources did not respond. Check your internet.|ځینو سرچینو ځواب ورنه کړ. انټرنېټ وګورئ.
در حال گرفتن دادهٔ تازه…|Getting fresh data…|تازه معلومات اخیستل کېږي…
آخرین دریافت کامل|Last full update|وروستی بشپړ تازه کول
© ۲۰۲۶ sohrabhaidari90-del. همهٔ حقوق محفوظ است.|© 2026 sohrabhaidari90-del. All rights reserved.|© ۲۰۲۶ sohrabhaidari90-del. ټول حقونه خوندي دي.
چند بار اشتباه شد. کمی صبر کنید.|Too many wrong attempts. Wait a while.|څو ځله غلط شو. لږ صبر وکړئ.
ابزارهای پیشرفته|Advanced tools|پرمختللي وسایل
تبدیل پول بین کیف‌ها و ثبت خودکار ماهانه|Convert between wallets and automatic monthly entries|د بټوو ترمنځ تبادله او میاشتنی اتومات ثبت
تبدیل و انتقال|Convert and transfer|تبادله او لېږد
از کیف|From wallet|له بټوې
به کیف|To wallet|بټوې ته
موجودی:|Balance:|موجودي:
مبلغی که می‌رسد (قابل تغییر)|Amount received (editable)|رسېدونکې اندازه (بدلېدای شي)
انتقال بده|Transfer|ولېږدوه
نرخ ارز ثبت نشده است. مبلغ رسیده را خودتان بنویسید.|No exchange rate saved. Enter the received amount yourself.|نرخ ثبت نه دی. رسېدلې اندازه پخپله ولیکئ.
دو کیف متفاوت را انتخاب کنید.|Choose two different wallets.|دوه بېلې بټوې وټاکئ.
مبلغ را درست بنویسید.|Enter a valid amount.|سمه اندازه ولیکئ.
موجودی این کیف کافی نیست.|Not enough money in this wallet.|په دې بټوه کې پیسې کافي نه دي.
انتقال ثبت شد.|Transfer saved.|لېږد ثبت شو.
انتقال|Transfer|لېږد
برای تغییر انتقال، آن را حذف و دوباره ثبت کنید.|To change a transfer, delete it and enter it again.|د لېږد بدلولو لپاره یې ړنګ او بیا ثبت کړئ.
ثبت خودکار ماهانه|Automatic monthly entries|میاشتنی اتومات ثبت
ماهانه|Monthly|میاشتنی
روز ماه (۱ تا ۳۱)|Day of month (1 to 31)|د میاشتې ورځ (۱ تر ۳۱)
روز ماه|Day of month|د میاشتې ورځ
افزودن|Add|زیاتول
هر ماه وقتی اپ را باز کنید ثبت می‌شود.|Recorded each month when you open the app.|هره میاشت چې اپ پرانیزئ ثبتېږي.
دارایی کل|Total net worth|ټوله شتمني
ارزهای بدون نرخ در مجموع حساب نشده‌اند.|Currencies without a rate are not in the total.|بې نرخه اسعار په ټولګه کې نشته.
نمرهٔ سلامت مالی|Financial health score|د مالي روغتیا نمره
پس‌انداز این ماه|Savings this month|د دې میاشتې سپما
مصرف کمتر از درآمد|Spending below income|لګښت له عاید لږ
رعایت بودجه|Staying in budget|بودیجې مراعات
ذخیرهٔ روز مبادا|Emergency reserve|بېړنۍ زېرمه
برای نمرهٔ کامل، بودجهٔ ماهانه تعیین کنید.|Set a monthly budget to get a full score.|د بشپړې نمرې لپاره میاشتنۍ بودیجه وټاکئ.
پیش‌بینی آخر ماه|Month-end forecast|د میاشتې پای اټکل
مصرف تا امروز|Spent so far|تر نن پورې لګښت
با همین سرعت، مصرف کل ماه|Month total at this pace|په همدې سرعت ټول لګښت
باقی‌ماندهٔ درآمد در آخر ماه|Income left at month end|د میاشتې پای کې پاتې عاید
سقف مصرف روزانه تا آخر ماه|Daily limit until month end|تر پایه ورځنی حد
روند موجودی|Balance trend|د موجودۍ لوری
۱۸۰ روز|180 days|۱۸۰ ورځې
روی نمودار انگشت بکشید.|Slide your finger on the chart.|په ګراف ګوته کش کړئ.
نقشهٔ مصرف ۳۵ روز|35-day spending map|د ۳۵ ورځو د لګښت نقشه
خانهٔ پررنگ‌تر یعنی مصرف بیشتر.|A stronger square means more spending.|تېز خانه یعنې ډېر لګښت.
در اول ماه این پیش‌بینی دقیق نیست.|This forecast is rough early in the month.|د میاشتې په پیل کې دا اټکل دقیق نه دی.
✕ بستن|✕ Close|✕ بندول
بستن|Close|بندول
نگاه کلی ربات به خبرها و قیمت‌ها|The bot's overview of news and prices|د خبرونو او بیو عمومي کتنه
اندازه و حال تمام بازار|Size and mood of the whole market|د ټول بازار اندازه او حالت
کدام ارز جلوتر است|Which coin is ahead|کوم اسعار مخکې دي
تحلیل ارز|Coin analysis|د اسعارو شننه
قیمت، نمودار و نشانه‌ها|Price, chart and signals|بیه، ګراف او نښې
حال‌وهوای بازار|Market mood|د بازار حالت
ترس و طمع معامله‌گران|Traders' fear and greed|د سوداګرو وېره او حرص
راهنمای ساده|Simple guide|ساده لارښود
معنی کلمه‌ها و اصول ایمنی|Terms and safety rules|د کلمو معنا او امنیتي اصول
در یک نگاه|At a glance|په یوه نظر
قوی‌ترین این هفته|Strongest this week|د دې اونۍ تر ټولو قوي
ضعیف‌ترین این هفته|Weakest this week|د دې اونۍ تر ټولو کمزوری
میانگین RSI|Average RSI|اوسط RSI
بالاتر از میانگین ۲۵ روز|Above 25-day average|د ۲۵ ورځو له اوسط پورته
خبرهای پراهمیت|High-impact news|ډېر مهم خبرونه
سهم اتریوم|Ethereum share|د ایتریم برخه
سهم بقیه|Others' share|د نورو برخه
نسبت معامله به ارزش|Volume to value ratio|د معاملې او ارزښت نسبت
میانگین هفته|Weekly average|د اونۍ اوسط
ارزهای رو به بالا|Coins going up|پورته تلونکي اسعار
روزهای سبز در ۳۰ روز|Green days in 30|په ۳۰ ورځو کې شنې ورځې
روزهای پیاپی صعودی|Rising days in a row|پرله پسې د لوړېدو ورځې
روزهای پیاپی نزولی|Falling days in a row|پرله پسې د ټیټېدو ورځې
بهترین روز ماه|Best day this month|د میاشتې غوره ورځ
بدترین روز ماه|Worst day this month|د میاشتې بده ورځ
میانگین قیمت ۳۰ روز|30-day average price|د ۳۰ ورځو اوسط بیه
فاصله تا کف ۳۰ روز|Distance to 30-day low|د ۳۰ ورځو تر ټیټې واټن
دیروز|Yesterday|پرون
کمترین ماه|Month low|د میاشتې ټیټ
بیشترین ماه|Month high|د میاشتې لوړ
قبلی|Previous|پخوانی
بعدی|Next|بل
ارز در روند صعودی|coins trending up|اسعار پورته روان دي
بیشتر ارزها رو به بالا هستند. باز هم با احتیاط.|Most coins are heading up. Still, be careful.|ډېری اسعار پورته روان دي. بیا هم احتیاط وکړئ.
بیشتر ارزها رو به پایین هستند. عجله نکنید.|Most coins are heading down. Don't rush.|ډېری اسعار ښکته روان دي. بیړه مه کوئ.
بازار هنوز جهت روشنی ندارد.|The market has no clear direction yet.|بازار لا روښانه لوری نه لري.
کل بازار امروز کمی پایین آمده است.|The whole market is down today.|ټول بازار نن ښکته شوی دی.
کل بازار امروز رو به بالا است.|The whole market is up today.|ټول بازار نن پورته دی.
بهترین ارز این هفته|Best coin this week|د دې اونۍ غوره اسعار
این هفته حتی بهترین ارز هم پایین آمده است.|This week even the best coin is down.|دا اونۍ غوره اسعار هم ښکته شوي.
گذشتهٔ خوب، تضمین آینده نیست.|A good past does not guarantee the future.|ښه تېر د راتلونکي تضمین نه دی.
قیمت همین لحظه|Price right now|همدا اوس بیه
روند این ارز فعلاً صعودی است.|This coin is trending up for now.|دا اسعار اوس پورته روان دي.
روند این ارز فعلاً نزولی است.|This coin is trending down for now.|دا اسعار اوس ښکته روان دي.
روند این ارز فعلاً روشن نیست.|This coin has no clear trend for now.|د دې اسعارو لوری اوس روښانه نه دی.
از ۱۰۰|out of 100|له ۱۰۰ څخه
معامله‌گران ترسیده‌اند. تصمیم عجولانه نگیرید.|Traders are fearful. Don't make rushed decisions.|سوداګر وېرېدلي. بیړنۍ پرېکړه مه کوئ.
طمع در بازار زیاد است. مراقب باشید.|Greed is high in the market. Be careful.|په بازار کې حرص ډېر دی. پام وکړئ.
بازار فعلاً آرام است.|The market is calm for now.|بازار اوس آرام دی.
اول بفهمید، بعد تصمیم بگیرید.|Understand first, then decide.|لومړی پوه شئ، بیا پرېکړه وکړئ.
امروز|Today|نن
مثبت، خنثی و منفی|Positive, neutral, negative|مثبت، بې طرفه او منفي
سود و ضرر ارزهای شما|Profit and loss on your coins|ستاسو د اسعارو ګټه او زیان
پیش از خرید حساب کنید|Work it out before you buy|له پېرلو مخکې حساب وکړئ
خبرهای اثرگذار بر بازار|News that moves the market|پر بازار اغېزناک خبرونه
منابع داده|Data sources|د معلوماتو سرچینې
معلومات از کجا می‌آید|Where the data comes from|معلومات له کومه راځي
ارز انتخاب‌شده|Selected coin|ټاکل شوې اسعار
هیچ نشانه‌ای به تنهایی کافی نیست.|No single signal is enough on its own.|هیڅ نښه یوازې بس نه ده.
مقدار و قیمت خرید را بنویسید تا سود و ضرر را حساب کنم.|Enter your amount and buy price and I will work out profit and loss.|مقدار او د پېرلو بیه ولیکئ چې ګټه او زیان حساب کړم.
فقط پولی را خرج کنید که طاقت از دست دادنش را دارید.|Only spend money you can afford to lose.|یوازې هغه پیسې ولګوئ چې له لاسه ورکول یې زغملی شئ.
خبر اثرگذار|key news items|مهم خبرونه
تیتر خبر را باز کنید و خودتان هم بخوانید.|Open the headline and read it yourself too.|سرلیک پرانیزئ او خپله یې هم ولولئ.
همیشه معلومات را از منبع اصلی هم بررسی کنید.|Always check the information at the original source too.|معلومات تل په اصلي سرچینه کې هم وګورئ.
امتیاز بازار|Market score|د بازار نمره
کمی مثبت|Slightly positive|لږ مثبت
کمی منفی|Slightly negative|لږ منفي
نشانه‌های هم‌جهت|Signals in agreement|همغږې نښې
نوسان بازار|Market volatility|د بازار نوسان
امروز رو به بالا|Up today|نن پورته
ترس و طمع|Fear and greed|وېره او حرص
دیروز (فقط قیمت)|Yesterday (price only)|پرون (یوازې بیه)
هفتهٔ پیش (فقط قیمت)|Last week (price only)|تېره اونۍ (یوازې بیه)
این امتیاز از کجا آمد؟|Where does this score come from?|دا نمره له کومه راغله؟
قیمت نسبت به میانگین ۷ و ۲۵ روز|Price against the 7 and 25 day averages|بیه د ۷ او ۲۵ ورځو اوسط په پرتله
شتاب هفته|Weekly momentum|د اونۍ چټکتیا
تغییر قیمت در ۷ روز|Price change over 7 days|په ۷ ورځو کې د بیې بدلون
پهنای بازار|Market breadth|د بازار پراخوالی
چند ارز امروز بالا رفته‌اند|How many coins rose today|نن څو اسعار پورته شوي
فشار خرید و فروش|Buying and selling pressure|د پېرلو او پلورلو فشار
از روی MACD|From MACD|له MACD څخه
قدرت حرکت|Strength of movement|د حرکت ځواک
از روی RSI|From RSI|له RSI څخه
خبرهای تازه اثر بیشتری دارند|Recent news counts for more|نوي خبرونه ډېر اغېز لري
این نمودار فقط از قیمت‌ها حساب شده است، بدون خبرها.|This chart is worked out from prices only, without news.|دا ګراف یوازې له بیو حساب شوی، له خبرونو پرته.
رتبهٔ ارزها|Coin ranking|د اسعارو درجه بندي
برای دیدن تحلیل کامل، روی ارز بزنید.|Tap a coin to see its full analysis.|د بشپړې څېړنې لپاره په اسعارو ټک ورکړئ.
مهم‌ترین خبرها|Most important news|ډېر مهم خبرونه
این امتیاز فقط خلاصهٔ داده‌ها است؛ پیش‌بینی یا توصیهٔ خرید و فروش نیست.|This score only summarises the data; it is not a forecast or advice to buy or sell.|دا نمره یوازې د معلوماتو لنډیز دی؛ وړاندوینه یا د پېرلو او پلورلو مشوره نه ده.
بیشتر نشانه‌ها رو به بالا هستند. باز هم با احتیاط.|Most signals point up. Still, be careful.|ډېری نښې پورته ښيي. بیا هم احتیاط وکړئ.
بیشتر نشانه‌ها رو به پایین هستند. عجله نکنید.|Most signals point down. Don't rush.|ډېری نښې ښکته ښيي. بیړه مه کوئ.
قیمت‌ها|Prices|بیې
خبرها|News|خبرونه
کل بازار|Whole market|ټول بازار
بیشترین ریزش ۹۰ روز|Biggest fall in 90 days|په ۹۰ ورځو کې تر ټولو ډېره ټیټېدنه
فاصله از میانگین ۲۵ روز|Distance from 25 day average|له ۲۵ ورځو اوسط څخه واټن
حجم دیروز نسبت به معمول|Yesterday's volume vs usual|د پرون حجم د معمول په پرتله
همراهی با بیت‌کوین|Moves with Bitcoin|له بېټکوین سره ملګرتیا
کلید|Key|کیلي
هوش مصنوعی|Artificial intelligence|مصنوعي ځیرکتیا
هنوز دادهٔ بازار نرسیده است. اینترنت را بررسی کنید و ⟳ را بزنید.|Market data has not arrived yet. Check the internet and tap ⟳.|د بازار معلومات لا نه دي رسېدلي. انټرنېټ وګورئ او ⟳ ووهئ.
قیمت|Price|بیه
امتیاز از ۱۰۰|Score out of 100|له ۱۰۰ څخه نمره
پرنوسان‌ترین ارز|Most volatile coin|تر ټولو نوسان لرونکی اسعار
هشدار قیمت|Price alerts|د بیې خبرتیا
وقتی قیمت رسید، خبرتان می‌کنم|I tell you when the price is reached|چې بیه ورسېږي، خبروم مو
مبدل ارز|Converter|اسعار بدلونکی
به دالر، تومان و افغانی|Into dollars, toman and afghani|په ډالرو، تومان او افغانیو
مقایسهٔ دو ارز|Compare two coins|د دوو اسعارو پرتله
نمودار کنار هم|Charts side by side|ګرافونه څنګ په څنګ
خرید هفتگی|Weekly buying|اونیز پېرل
اگر هر هفته می‌خریدم|If I had bought every week|که مې هره اونۍ پېرلي وای
هشدار قیمت تازه|New price alert|نوې خبرتیا
ارز|Coin|اسعار
قیمت هدف (دلار)|Target price (USD)|د هدف بیه (ډالر)
ساختن هشدار|Create alert|خبرتیا جوړه کړئ
هشدارهای من|My alerts|زما خبرتیاوې
هشدار فقط وقتی برنامه باز است کار می‌کند.|Alerts only work while the app is open.|خبرتیا یوازې هغه وخت کار کوي چې اپ خلاص وي.
تبدیل ارز دیجیتال|Crypto conversion|د کرېپټو بدلون
مقدار|Amount|مقدار
دو ارز را کنار هم بگذارید|Put two coins side by side|دوه اسعار څنګ په څنګ کېږدئ
ارز اول|First coin|لومړی اسعار
ارز دوم|Second coin|دویم اسعار
هر هفته چند دلار|Dollars each week|هره اونۍ څو ډالر
رسید|reached|ورسېده
هنوز هشداری نساخته‌اید.|You have no alerts yet.|لا مو هیڅ خبرتیا نه ده جوړه کړې.
مقدار را بنویسید.|Enter an amount.|مقدار ولیکئ.
به بیت‌کوین|In Bitcoin|په بېټکوین
برای تومان و افغانی، نرخ ارز را در تنظیمات وارد کنید.|For toman and afghani, enter exchange rates in Settings.|د تومان او افغانیو لپاره په تنظیماتو کې نرخ ولیکئ.
جلوتر در این مدت|Ahead over this period|په دې موده کې مخکې
فاصلهٔ دو ارز|Gap between them|د دواړو ترمنځ واټن
نوسان ارز اول|First coin's daily swing|د لومړي اسعار نوسان
نوسان ارز دوم|Second coin's daily swing|د دویم اسعار نوسان
مجموع خرید|Total bought|ټول پېرل
مدت|Period|موده
این حساب گذشته است و دربارهٔ آینده چیزی نمی‌گوید. کارمزد حساب نشده است.|This is past data and says nothing about the future. Fees are not included.|دا د تېر حساب دی او د راتلونکي په اړه څه نه وایي. فیس نه دی حساب شوی.
نقشهٔ ۲۴ ساعت|24 hour map|د ۲۴ ساعتو نقشه
پاک کردن|Delete|پاک کړئ
قیمت هدف را بنویسید؛ من مراقب می‌مانم.|Enter a target price; I will keep watch.|د هدف بیه ولیکئ؛ زه یې څارم.
مقدار را بنویسید تا ارزش آن را بگویم.|Enter an amount and I will tell you its value.|مقدار ولیکئ چې ارزښت یې درته ووایم.
گذشتهٔ بهتر، آیندهٔ بهتر را تضمین نمی‌کند.|A better past does not guarantee a better future.|ښه تېر د ښه راتلونکي تضمین نه دی.
خرید کم و منظم، خطر زمان‌بندی را کم می‌کند، اما ضرر را ناممکن نمی‌کند.|Small regular buys reduce timing risk, but losses are still possible.|لږ او منظم پېرل د وخت خطر کموي، خو زیان بیا هم شونی دی.
بازار|Market|بازار
تحلیل|Analysis|څېړنه
ابزارهای من|My tools|زما وسایل
آموزش و تنظیمات|Learning and settings|زده کړه او تنظیمات
برنده‌ها و بازنده‌ها|Gainers and losers|ګټونکي او بایلونکي
۲۴ ساعت، هفته و ماه|Day, week and month|ورځ، اونۍ او میاشت
سطح‌های قیمت|Price levels|د بیې کچې
حمایت و مقاومت|Support and resistance|ملاتړ او مقاومت
همراهی ارزها|Coin correlation|د اسعارو ملګرتیا
جدول همبستگی|Correlation table|د اړیکې جدول
رتبهٔ خطر|Risk ranking|د خطر درجه
نوسان و ریزش|Swings and falls|نوسان او ټیټېدنه
دفتر معاملات|Trade journal|د معاملو کتابچه
خرید، فروش و سود|Buys, sells and profit|پېرل، پلورل او ګټه
سود و کارمزد|Profit and fees|ګټه او فیس
قیمت سربه‌سر|Break-even price|بې ګټې او تاوان بیه
آزمون دانش|Knowledge quiz|د پوهې ازموینه
شش سؤال ایمنی|Six safety questions|شپږ امنیتي پوښتنې
تنظیمات ربات|Bot settings|د روبوټ تنظیمات
زبان، ظاهر و اعلان|Language, theme, alerts|ژبه، بڼه او خبرتیا
سطح‌های مهم قیمت|Important price levels|د بیې مهمې کچې
مقاومت دوم|Second resistance|دویم مقاومت
مقاومت اول|First resistance|لومړی مقاومت
نقطهٔ میانی|Pivot|منځنۍ نقطه
حمایت اول|First support|لومړی ملاتړ
حمایت دوم|Second support|دویم ملاتړ
حمایت جایی است که قیمت شاید از افت بازبماند و مقاومت جایی که شاید از رشد بازبماند. این‌ها حدس حسابی‌اند، نه قطعی.|Support is where a fall may pause and resistance where a rise may pause. They are calculated guesses, not certainties.|ملاتړ هغه ځای دی چې ټیټېدنه ښايي ودرېږي او مقاومت هغه چې لوړېدنه ښايي ودرېږي. دا حسابي اټکلونه دي، قطعي نه دي.
همراهی ارزها در ۳۰ روز|How coins moved together over 30 days|په ۳۰ ورځو کې د اسعارو ملګرتیا
عدد نزدیک ۱۰۰ یعنی دو ارز تقریباً با هم بالا و پایین می‌روند؛ پس خریدن هر دو، خطر را زیاد کم نمی‌کند.|A number near 100 means two coins move almost together, so buying both does not reduce risk much.|۱۰۰ ته نږدې عدد یعنې دوه اسعار تقریباً یوځای خوځي؛ نو د دواړو پېرل خطر ډېر نه کموي.
ارزها از پرخطر تا کم‌خطر|Coins from riskier to calmer|اسعار له ډېر خطر نه تر لږ خطره
کم‌خطرترین ارز دیجیتال هم می‌تواند خیلی پایین بیاید.|Even the calmest coin can fall a long way.|تر ټولو آرام اسعار هم ډېر ښکته کېدای شي.
ثبت معامله|Record a trade|معامله ثبت کړئ
خریدم|I bought|ومې پېرل
فروختم|I sold|ومې پلورل
قیمت هر واحد (دلار)|Price per unit (USD)|د هر واحد بیه (ډالر)
ثبت در دفتر|Save to journal|په کتابچه کې ثبت کړئ
دفتر فقط روی همین دستگاه می‌ماند و در فایل پشتیبان نیست.|The journal stays on this device only and is not in the backup file.|کتابچه یوازې په همدې دستګاه کې پاتې کېږي او په بېک اپ کې نشته.
میانگین خرید|Average buy|د پېرلو اوسط
سود باز (هنوز نفروخته)|Open profit (not sold)|خلاصه ګټه (لا نه ده پلورل شوې)
سود قطعی (فروخته)|Realised profit (sold)|قطعي ګټه (پلورل شوې)
معامله‌ها|Trades|معاملې
خرید|Buy|پېرل
هنوز معامله‌ای ثبت نکرده‌اید.|No trades yet.|لا مو معامله نه ده ثبت کړې.
مقدار و قیمت را درست بنویسید.|Enter a valid amount and price.|مقدار او بیه سم ولیکئ.
بیشتر از مقداری که خریده‌اید نمی‌توانید بفروشید.|You cannot sell more than you bought.|له پېرل شوي مقدار څخه ډېر نه شئ پلورلی.
اول معاملهٔ فروشِ پس از آن را پاک کنید.|Delete the later sell first.|لومړی ورپسې پلور پاک کړئ.
سود و ضرر با کارمزد|Profit and loss with fees|د فیس سره ګټه او زیان
چند دلار می‌خرم|Dollars to buy|په څو ډالرو پېرم
قیمت خرید|Buy price|د پېرلو بیه
قیمت فروش|Sell price|د پلورلو بیه
کارمزد هر معامله (درصد)|Fee per trade (percent)|د هرې معاملې فیس (سلنه)
مقدار دلار، قیمت خرید و قیمت فروش را بنویسید.|Enter the dollar amount, buy price and sell price.|ډالر، د پېرلو او پلورلو بیه ولیکئ.
پس از فروش می‌ماند|Left after selling|له پلور وروسته پاتې
دانش خود را بسنجید|Test what you know|خپله پوهه وازمویئ
جواب درست|Correct answers|سم ځوابونه
از نو|Start again|له سره
سؤال بعدی|Next question|بله پوښتنه
اگر کسی سود تضمینی وعده بدهد، چه کنیم؟|Someone promises guaranteed profit. What do we do?|که څوک تضمیني ګټه ووایي، څه وکړو؟
باور نکنیم|Don't believe it|باور ونه کړو
زود پول بفرستیم|Send money quickly|ژر پیسې ولېږو
به دوستان معرفی کنیم|Recommend it to friends|ملګرو ته یې وښیو
رمز و کد تأیید را به چه کسی بدهیم؟|Who do we give passwords and codes to?|پټنوم او تاییدي کوډ چا ته ورکړو؟
به هیچ‌کس|Nobody|هیچا ته
به پشتیبانی|Support staff|ملاتړ ټیم ته
به دوست نزدیک|A close friend|نږدې ملګري ته
RSI بالای ۷۰ یعنی چه؟|What does RSI above 70 mean?|له ۷۰ پورته RSI څه معنا لري؟
قیمت تند بالا رفته است|The price rose fast|بیه ژر پورته شوې
قیمت حتماً بالاتر می‌رود|The price will surely rise|بیه خامخا نوره پورته کېږي
ارز جعلی است|The coin is fake|اسعار جعلي دي
با کدام پول وارد بازار شویم؟|Which money should we invest?|په کومو پیسو بازار ته ننوځو؟
پولی که طاقت از دست دادنش را داریم|Money we can afford to lose|هغه پیسې چې له لاسه ورکول یې زغملی شو
پول کرایهٔ خانه|Rent money|د کور کرایه
پول قرضی|Borrowed money|پور شوې پیسې
گذشتهٔ خوب یک ارز یعنی چه؟|What does a coin's good past mean?|د اسعارو ښه تېر څه معنا لري؟
آینده را تضمین نمی‌کند|It guarantees nothing|راتلونکی نه تضمینوي
حتماً ادامه دارد|It will surely continue|خامخا دوام کوي
بی‌خطر است|It is risk free|بې خطره دی
حد ضرر برای چیست؟|What is a stop-loss for?|د زیان حد د څه لپاره دی؟
محدود کردن زیان|Limiting losses|زیان محدودول
زیاد کردن سود|Increasing profit|ګټه زیاتول
پنهان کردن معامله|Hiding a trade|معامله پټول
زبان ربات|Bot language|د روبوټ ژبه
اعلان هشدارها|Alert notifications|د خبرتیا خبرونه
اجازهٔ اعلان|Allow notifications|د خبرتیا اجازه
دادهٔ ذخیره‌شده|Saved data|خوندي معلومات
پاک کردن دادهٔ موقت ربات|Clear the bot's temporary data|د روبوټ لنډمهاله معلومات پاک کړئ
اعلان فعال است.|Notifications are on.|خبرتیاوې فعالې دي.
اعلان در تنظیمات مرورگر بسته است.|Notifications are blocked in browser settings.|خبرتیاوې د براوزر په تنظیماتو کې بندې دي.
هنوز اجازه داده نشده است.|Permission not given yet.|اجازه لا نه ده ورکړل شوې.
این دستگاه اعلان را پشتیبانی نمی‌کند.|This device does not support notifications.|دا دستګاه خبرتیا نه ملاتړ کوي.
کل پس‌انداز:|Total savings:|ټوله سپما:
در این ماه چیزی ثبت نشده. از دکمهٔ ➕ شروع کنید|Nothing recorded this month. Start with the ➕ button|په دې میاشت کې څه نه دي ثبت شوي. د ➕ تڼۍ نه پیل وکړئ
واحد پول|Currency|اسعار
گزارش|Report|راپور
قرض|Loans|پور
قرض دادم|I lent|پور مې ورکړ
قرض گرفتم|I borrowed|پور مې واخیست
موعد پس دادن (اختیاری)|Due date (optional)|د بېرته ورکولو نېټه (اختیاري)
تسویه شد|Settled|تصفیه شو
⚠️ وقتش گذشته:|⚠️ Overdue:|⚠️ وخت یې تېر دی:
موعد:|Due:|نېټه:
پرداخت قسطی|Part payment|قسط
✅ تسویه|✅ Settle|✅ تصفیه
✏️ ویرایش|✏️ Edit|✏️ سمون
🗑️ حذف|🗑️ Delete|🗑️ ړنګول
مبلغ پرداخت‌شده|Amount paid|ورکړل شوی مبلغ
✅ پرداخت ثبت شد|✅ Payment saved|✅ ورکړه ثبت شوه
🧮 بودجهٔ مصرف این ماه|🧮 This month's budget|🧮 د دې میاشتې بودیجه
⚠️ از بودجه بیشتر خرج شده:|⚠️ Over budget by:|⚠️ له بودیجې زیات:
باقی مانده:|Left:|پاتې:
✅ بودجه ذخیره شد|✅ Budget saved|✅ بودیجه خوندي شوه
🧾 مصرف‌ها در کجا رفته؟|🧾 Where the money went|🧾 پیسې چېرته ولاړې؟
📊 شش ماه اخیر|📊 Last six months|📊 وروستۍ شپږ میاشتې
🎨 شخصی‌سازی|🎨 Personalise|🎨 شخصي کول
نام شما|Your name|ستاسو نوم
اختیاری|Optional|اختیاري
فونت فارسی و پښتو|Persian and Pashto font|د فارسي او پښتو فونټ
فونت انگلیسی|English font|انګلیسي فونټ
وزیر|Vazir|وزیر
نوتو|Noto|نوتو
نسخ|Naskh|نسخ
شبنم|Shabnam|شبنم
ساحل|Sahel|ساحل
اندازهٔ نوشته|Text size|د لیک اندازه
کوچک|Small|کوچنی
بزرگ|Large|لوی
گوشه‌ها|Corners|کنجونه
تیز|Sharp|تېز
گرد|Round|ګرد
پس‌زمینه|Background|شالید
ملایم|Soft|نرم
گرم|Warm|ګرم
سرد|Cool|سوړ
ساده|Plain|ساده
حرکت و افکت|Motion and effects|حرکت او اغېزې
تمام‌صفحه|Full screen|بشپړه پرده
روشن|On|روښانه
خاموش|Off|بند
آبی|Blue|آبي
بنفش|Purple|ارغواني
سبز|Green|شین
فیروزه‌ای|Teal|فیروزه یي
گلابی|Rose|ګلابي
طلایی|Gold|زرین
قفل بعد از خروج|Lock after leaving|له وتلو وروسته قفل
فوری|Immediately|سمدستي
۳۰ ثانیه|30 seconds|۳۰ ثانیې
۵ دقیقه|5 minutes|۵ دقیقې
محو شدن در پس‌زمینه|Blur in background|په شالید کې تیاره کول
رمز پشتیبان (اختیاری)|Backup password (optional)|د بیک اپ رمز (اختیاري)
رمز پشتیبان|Backup password|د بیک اپ رمز
⚠️ رمز پشتیبان دست‌کم ۶ حرف باشد|⚠️ Use at least 6 characters|⚠️ رمز لږ تر لږه ۶ توري وي
⚠️ اول رمز این پشتیبان را بنویسید، بعد دوباره فایل را انتخاب کنید|⚠️ Type the backup password first, then choose the file again|⚠️ لومړی د بیک اپ رمز ولیکئ، بیا فایل وټاکئ
⚠️ این فایل خوانده نشد. رمز و فایل را بررسی کنید|⚠️ Could not read the file. Check the password and file|⚠️ فایل ونه لوستل شو
✅ معلومات در حافظهٔ گوشی محفوظ نگه داشته می‌شود|✅ Data is kept safely in phone storage|✅ معلومات د موبایل په حافظه کې خوندي ساتل کېږي
معلومات در حافظهٔ گوشی ذخیره می‌شود. گاهی پشتیبان بگیرید|Data is stored on your phone. Back up now and then|معلومات په موبایل کې خوندي کېږي. کله کله بیک اپ واخلئ
⏱ کار ساعتی|⏱ Hourly work|⏱ ساعتي کار
کار ساعتی|Hourly work|ساعتي کار
درآمد این ماه از کار|Work income this month|د دې میاشتې د کار عاید
شروع و ختم|Start and end|پیل او پای
مدت کار|Duration|د کار موده
شروع|Start|پیل
ختم|End|پای
استراحت بدون مزد (دقیقه)|Unpaid break (minutes)|بې مزده دمه (دقیقې)
ساعت|Hours|ساعتونه
دقیقه|Minutes|دقیقې
مزد هر ساعت|Pay per hour|د هر ساعت مزد
ساعت کار|Hours worked|د کار ساعتونه
ساعت کار:|Hours:|ساعتونه:
درآمد این شیفت|This shift pays|د دې شفټ مزد
ثبت شیفت|Save shift|شفټ ثبت کړئ
درآمد این ماه|Income this month|د دې میاشتې عاید
روزهای کار|Days worked|د کار ورځې
ثبت جمع ماه در درآمد کیف|Add month total to wallet income|د میاشتې ټولټال بټوې ته ولیکئ
در این ماه شیفتی ثبت نشده است|No shifts this month|په دې میاشت کې شفټ نشته
⚠️ در این ماه شیفتی ثبت نشده|⚠️ No shifts this month|⚠️ په دې میاشت کې شفټ نشته
⚠️ تاریخ، ساعت کار و مزد هر ساعت را درست وارد کنید|⚠️ Enter the date, hours and hourly pay correctly|⚠️ نېټه، ساعتونه او مزد سم ولیکئ
✅ درآمد این ماه در کیف ثبت شد|✅ Month income added to wallet|✅ د میاشتې عاید بټوې ته ثبت شو
درآمد امروز|Today's pay|د نن مزد
میانگین هر روز|Daily average|ورځنی اوسط
شیفت در جریان نیست|No shift running|شفټ روان نه دی
در حال کار|Working|په کار بوخت
▶ شروع کار|▶ Start work|▶ کار پیل کړئ
■ ختم کار|■ Finish work|■ کار پای ته ورسوئ
ثبت شیفت دستی|Add a shift by hand|شفټ په لاس ولیکئ
⚠️ اول مزد هر ساعت را بنویسید|⚠️ Enter your hourly pay first|⚠️ لومړی د ساعت مزد ولیکئ
کمتر از یک دقیقه بود و ثبت نشد|Under a minute, not saved|له یوې دقیقې کم و، ثبت نه شو
⚠️ بیشتر از ۲۴ ساعت گذشته؛ این شیفت را دستی ثبت کنید|⚠️ Over 24 hours passed; add this shift by hand|⚠️ له ۲۴ ساعتونو زیات تېر شوي؛ شفټ په لاس ولیکئ
ماه|Month|میاشت
💸 همین حالا درآورده‌اید|💸 Earned so far|💸 تر اوسه مو ګټلي
هر دقیقه:|Every minute:|هره دقیقه:
🎯 هدف درآمد این ماه|🎯 This month's earning goal|🎯 د دې میاشتې د عاید موخه
هدف‌تان را بنویسید تا بگویم چند شیفت دیگر مانده|Set a goal to see how many shifts are left|خپله موخه ولیکئ چې پاتې شفټونه ووینئ
مانده:|To go:|پاتې:
ساعت دیگر|Hours to go|پاتې ساعتونه
تقریباً چند شیفت|About how many shifts|شاوخوا څو شفټه
🎉 به هدف این ماه رسیدید!|🎉 Monthly goal reached!|🎉 د میاشتې موخې ته ورسېدئ!
✅ هدف ذخیره شد|✅ Goal saved|✅ موخه خوندي شوه
📤 گزارش ماه به‌صورت عکس|📤 Month report as a picture|📤 د میاشتې راپور د عکس په بڼه
⚠️ عکس ساخته نشد|⚠️ Could not make the picture|⚠️ عکس جوړ نه شو
✅ عکس گزارش دانلود شد|✅ Report picture downloaded|✅ د راپور عکس ډاونلوډ شو
تازه‌سازی|Refresh|تازه کول
✅ تازه شد|✅ Refreshed|✅ تازه شو
📴 بدون اینترنت؛ معلومات شما روی گوشی تازه شد|📴 Offline; your data was reloaded from the phone|📴 انټرنېټ نشته؛ معلومات له موبایله تازه شول
📴 بدون اینترنت — برنامه کار می‌کند|📴 Offline — the app still works|📴 انټرنېټ نشته — ایپ کار کوي
✨ نسخهٔ تازه آماده است|✨ A new version is ready|✨ نوې بڼه چمتو ده
تازه کن|Update|تازه یې کړئ
گزارش و قرض|Report and loans|راپور او پور
نوار پایین|Bottom bar|لاندې پټه
کارت موجودی|Balance card|د موجودۍ کارت
انتخاب ماه|Month picker|د میاشتې ټاکنه
درآمد و مصرف ماه|Month totals|د میاشتې ټولټال
لیست ثبت‌ها و جستجو|Entries and search|ثبتونه او لټون
دکمهٔ ربات|Bot button|د ربات تڼۍ
دکمهٔ کار ساعتی|Hourly work button|د ساعتي کار تڼۍ
بودجه|Budget|بودیجه
دسته‌های مصرف|Spending categories|د مصرف ډلې
نمودار شش ماه|Six-month chart|د شپږو میاشتو ګراف
جمع قرض و طلب|Loan totals|د پور ټولټال
فرم قرض|Loan form|د پور فورمه
دکمهٔ گزارش|Report button|د راپور تڼۍ
دکمهٔ قرض|Loans button|د پور تڼۍ
کادرهای صفحهٔ کار|Work page sections|د کار پاڼې برخې
چهار کاشی آمار|Four stat tiles|څلور شمېرنې
پول زنده|Live earnings|ژوندۍ پیسې
شروع و ختم کار|Start and finish|د کار پیل او پای
هدف ماه|Monthly goal|د میاشتې موخه
نمودار هفته|Week chart|د اوونۍ ګراف
ثبت دستی|Manual entry|لاسي ثبت
گزارش و لیست ماه|Month report and list|د میاشتې لیست
✏️ ثبت شیفت دستی|✏️ Add a shift by hand|✏️ شفټ په لاس ولیکئ
تنظیمات کار|Work settings|د کار امستنې
💰 مزد|💰 Pay|💰 مزد
اضافه‌کاری بعد از|Overtime after|اضافه کاري وروسته له
ندارم|None|نشته
۸ ساعت|8 hours|۸ ساعته
۹ ساعت|9 hours|۹ ساعته
۱۰ ساعت|10 hours|۱۰ ساعته
۱۲ ساعت|12 hours|۱۲ ساعته
ضریب اضافه‌کاری|Overtime rate|د اضافه کارۍ ضریب
۱٫۲۵ برابر|1.25×|۱٫۲۵ برابره
۱٫۴ برابر|1.4×|۱٫۴ برابره
۱٫۵ برابر|1.5×|۱٫۵ برابره
۲ برابر|2×|۲ برابره
مزد روز جمعه|Friday pay|د جمعې مزد
عادی|Normal|عادي
🕒 ساعت‌ها|🕒 Hours|🕒 ساعتونه
شروع همیشگی|Usual start|تل پیل
ختم همیشگی|Usual end|تل پای
استراحت همیشگی (دقیقه)|Usual break (minutes)|تل دمه (دقیقې)
گرد کردن دقیقه‌ها|Round minutes|دقیقې ګردول
دقیق|Exact|دقیق
۱۵ دقیقه|15 minutes|۱۵ دقیقې
۳۰ دقیقه|30 minutes|۳۰ دقیقې
ریختن سکه|Falling coins|سکې
🧩 نمایش کادرها|🧩 Show sections|🧩 د برخو ښودل
⚙ رفتار برنامه|⚙ App behaviour|⚙ د ایپ چلند
صفحهٔ شروع|Start page|د پیل پاڼه
نوع پیش‌فرض ثبت|Default entry type|د ثبت اصلي ډول
لرزش هنگام ثبت|Vibrate on save|د ثبت پر وخت لړزه
✅ تنظیمات کار ذخیره شد|✅ Work settings saved|✅ د کار امستنې خوندي شوې
یادآوری‌ها|Reminders|یادونې
تحلیل ماه و اکسل|Month insight and Excel|د میاشتې تحلیل او اکسل
مزد دریافت‌شده|Pay received|ترلاسه شوی مزد
📤 یادآوری|📤 Remind|📤 یادونه
✅ متن کاپی شد|✅ Text copied|✅ متن کاپي شو
🔁 هر ماه خودکار ثبت شود|🔁 Repeat every month|🔁 هره میاشت پخپله ثبت شي
🔁 ثبت‌های ماهانه اضافه شد|🔁 Monthly entries added|🔁 میاشتني ثبتونه زیات شول
⚠️ موعد گذشته|⚠️ Overdue|⚠️ نېټه تېره شوې
⏰ موعد نزدیک|⏰ Due soon|⏰ نېټه نږدې ده
🚨 از سقف امروز گذشتید|🚨 Over today's limit|🚨 د نن له حد څخه واوښتئ
🎯 مانده از سقف امروز|🎯 Left of today's limit|🎯 د نن پاتې حد
🔎 تحلیل ماه|🔎 Month insight|🔎 د میاشتې تحلیل
📄 خروجی اکسل از همهٔ ثبت‌ها|📄 Export all entries to Excel|📄 ټول ثبتونه اکسل ته
⚠️ چیزی برای خروجی نیست.|⚠️ Nothing to export.|⚠️ د ایستلو څه نشته.
میانگین مصرف هر روز|Average spending per day|د ورځې اوسط مصرف
پیش‌بینی مصرف تا آخر ماه|Forecast to month end|د میاشتې تر پایه اټکل
نسبت به ماه قبل|Compared with last month|د تېرې میاشتې په پرتله
از درآمد باقی‌مانده|Left from income|له عاید څخه پاتې
بزرگ‌ترین مصرف|Biggest expense|ترټولو لوی مصرف
💵 مزد دریافت‌شدهٔ این ماه|💵 Pay received this month|💵 د دې میاشتې ترلاسه شوی مزد
مبلغی که گرفتید|Amount you received|هغه مبلغ چې واخیست
پاک کردن دریافتی این ماه|Clear this month's received|د دې میاشتې ترلاسه پاک کړئ
گرفته‌اید|Received|اخیستي مو
اضافه گرفته‌اید|Over-received|زیات مو اخیستي
طلب شما|Still owed to you|ستاسو پاتې
⭐ امکانات حرفه‌ای|⭐ Pro features|⭐ مسلکي ځانګړنې
سقف مصرف روزانه|Daily spending limit|د ورځې د مصرف حد
پرسیدن پیش از حذف|Ask before deleting|له حذف مخکې پوښتنه
🔁 ثبت‌های ماهانه|🔁 Monthly entries|🔁 میاشتني ثبتونه
📈 آمار برنامه|📈 App statistics|📈 د ایپ شمېرنې
🧨 پاک کردن همهٔ معلومات|🧨 Erase all data|🧨 ټول معلومات پاک کړئ
هنوز ندارید. هنگام ثبت، «هر ماه خودکار ثبت شود» را روشن کنید.|None yet. Turn on “Repeat every month” when adding.|لا نشته. د ثبت پر وخت «هره میاشت» روښانه کړئ.
تعداد ثبت‌ها|Entries|د ثبتونو شمېر
تعداد شیفت‌ها|Shifts|د شفټونو شمېر
تعداد قرض‌ها|Loans|د پورونو شمېر
سقف دسته‌ها|Category limits|د ډلو حدونه
هدف‌های پس‌انداز|Savings goals|د سپما موخې
🏷️ دسته‌ها و سقف‌ها|🏷️ Categories and limits|🏷️ ډلې او حدونه
نام دستهٔ تازه|New category name|د نوې ډلې نوم
افزودن دسته|Add category|ډله زیاته کړئ
سقف ماهانهٔ هر دسته|Monthly limit per category|د هرې ډلې میاشتنی حد
سقف|Limit|حد
ذخیرهٔ سقف|Save limit|حد خوندي کړئ
⚠️ این دسته هست.|⚠️ This category exists.|⚠️ دا ډله شته.
✅ دسته اضافه شد|✅ Category added|✅ ډله زیاته شوه
✅ سقف ذخیره شد|✅ Limit saved|✅ حد خوندي شو
✅ سقف برداشته شد|✅ Limit removed|✅ حد لرې شو
🚦 سقف دسته‌ها|🚦 Category limits|🚦 د ډلو حدونه
سقف دسته‌ها را از تنظیمات بگذارید.|Set category limits in Settings.|د ډلو حدونه له امستنو وټاکئ.
🏆 هدف‌های پس‌انداز|🏆 Savings goals|🏆 د سپما موخې
برای چه؟ مثلاً خانه|What for? e.g. a house|د څه لپاره؟ لکه کور
نام هدف|Goal name|د موخې نوم
ساختن هدف|Create goal|موخه جوړه کړئ
این مبلغ‌ها جدا شمرده می‌شوند و موجودی را تغییر نمی‌دهند.|These amounts are tracked separately and do not change your balance.|دا پیسې جلا شمېرل کېږي او موجودي نه بدلوي.
🎉 به هدف رسیدید!|🎉 Goal reached!|🎉 موخې ته ورسېدئ!
⚠️ نام و مبلغ هدف را بنویسید.|⚠️ Enter the goal name and amount.|⚠️ د موخې نوم او مبلغ ولیکئ.
✅ هدف ساخته شد|✅ Goal created|✅ موخه جوړه شوه
↕️ ترتیب کادرهای خانه|↕️ Home card order|↕️ د کور د کادرونو ترتیب
ترتیب اصلی|Default order|اصلي ترتیب
⬇️ نسخهٔ برنامه|⬇️ App version|⬇️ د ایپ نسخه
نسخهٔ شما|Your version|ستاسو نسخه
دریافت آخرین نسخه|Get the latest version|وروستۍ نسخه ترلاسه کړئ
⚠️ برای تازه‌سازی به اینترنت نیاز است.|⚠️ Internet is needed to update.|⚠️ د تازه کولو لپاره انټرنټ پکار دی.
نسبت به همین روزهای ماه قبل|Compared with the same days last month|د تېرې میاشتې له همدې ورځو سره
برای دیدن حساب‌تان رمز را بنویسید|Enter your PIN to see your account|د خپل حساب لیدلو لپاره رمز ولیکئ
🛡️ معلومات شما فقط روی همین گوشی است|🛡️ Your data stays on this phone only|🛡️ ستاسو معلومات یوازې په همدې موبایل کې دي
🧊 شیشه|🧊 Glass|🧊 ښيښه
شفافیت شیشه|Glass transparency|د ښيښې شفافیت
در حال بررسی نسخه…|Checking the version…|نسخه کتل کېږي…
در حال دریافت فایل‌ها…|Downloading files…|فایلونه ترلاسه کېږي…
در حال آماده‌سازی…|Getting ready…|چمتو کېږي…
✅ آماده شد|✅ Ready|✅ چمتو شو
تازه‌سازی برنامه|Updating the app|ایپ تازه کېږي
{}: {}٪|{}: {}%|{}: {}٪`;
// هسته: از اولین تا آخرین حرف؛ نشانه‌ها و عددهای دو طرف دست نمی‌خورند
const core=s=>s.match(/^([^\p{L}]*)([\s\S]*?\p{L}\p{M}*|)([^\p{L}\p{M}]*)$/u);
const dict=at=>{const exact={},patterns=[];
for(const line of D.trim().split('\n')){const p=line.split('|');
 if(p[0].includes('{}'))patterns.push([new RegExp('^'+p[0].replace(/[.*+?^$()|[\]\\]/g,'\\$&').replace(/\{\}/g,'([\\s\\S]+?)').replace(/\s+/g,'\\s+')+'$'),p[at]]);
 else{const k=core(p[0])[2],v=core(p[at])[2];exact[p[0]]=p[at];if(!(k in exact))exact[k]=v}}
patterns.sort((a,b)=>b[0].source.length-a[0].source.length);return{exact,patterns}};
const DICT={en:dict(1),ps:dict(2)};
const langOf=el=>el?.closest('#p-crypto')?BLANG:LANG;
const latin=(s,l)=>l==='en'?s.replace(/[۰-۹]/g,d=>'۰۱۲۳۴۵۶۷۸۹'.indexOf(d)).replace(/٪/g,'%').replace(/،/g,',').replace(/[←→]/g,a=>a==='←'?'→':'←'):s;
function tr(text,l,deep=0){const s=text.trim();if(!s||l==='fa')return text;
 const {exact,patterns}=DICT[l];
 let out=exact[s];
 // جمله‌های عدددار پیش از تک‌کلمه‌ها، تا «۲ ثبت» با دکمهٔ «ثبت» اشتباه نشود
 if(out===undefined&&deep<2)for(const [re,to] of patterns){const m=s.replace(/^[^\p{L}\p{N}≈+−-]+/u,'').replace(/\.$/,'').match(re);
  if(m){let k=1;out=to.replace(/\{\}/g,()=>latin(tr(m[k++],l,deep+1),l));break}}
 if(out===undefined){const m=core(s);if(m&&m[2]&&exact[m[2]]!==undefined)out=latin(m[1],l)+exact[m[2]]+latin(m[3],l)}
 return out===undefined?text:text.replace(s,()=>out)}
function node(n){const p=n.parentElement;if(!p||p.closest('script,style,svg,[data-raw]'))return;
 const mid=p.closest('.mid'),l=langOf(p);if(l==='fa')return;let out;
 // نام اشخاص و توضیح‌های خود کاربر ترجمه نمی‌شود
 if(mid&&p===mid){if(p.closest('.debt'))return;const [c,...rest]=n.data.split(' · ');out=[tr(c,l),...rest].join(' · ')}
 else{if(p.tagName==='OPTION'&&!p.hasAttribute('value'))p.value=p.textContent;out=tr(n.data,l)}
 if(out!==n.data)n.data=out}
const ATTR=['placeholder','aria-label','title'];
function walk(root){if(root.nodeType===3)return node(root);if(root.nodeType!==1)return;
 const w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT),all=[];while(w.nextNode())all.push(w.currentNode);all.forEach(node);
 for(const el of [root,...root.querySelectorAll('[placeholder],[aria-label],[title]')])for(const a of ATTR){const v=el.getAttribute(a);if(v){const t=tr(v,langOf(el));if(t!==v)el.setAttribute(a,t)}}}
walk(document.body);document.title=tr(document.title,LANG);
new MutationObserver(l=>l.forEach(r=>{if(r.type==='childList')r.addedNodes.forEach(n=>n.isConnected&&walk(n));else if(r.type==='characterData')node(r.target);else walk(r.target)}))
 .observe(document.body,{childList:true,subtree:true,characterData:true,attributes:true,attributeFilter:ATTR});
}
