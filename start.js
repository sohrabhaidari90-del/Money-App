render();startI18n();

// صفحهٔ شروع: تا آماده شدن قفل و خط‌ها می‌ماند، دست‌کم ۱٫۲ ثانیه تا انیمیشن نیمه‌کاره نماند
(()=>{const s=$('splash');if(!s)return;
Promise.race([document.fonts.ready,new Promise(r=>setTimeout(r,3000))]).then(()=>setTimeout(()=>{s.classList.add('done');setTimeout(()=>{s.remove();if(!$('lock').hidden)$('pin').focus()},400)},Math.max(0,1200-performance.now())))})();
