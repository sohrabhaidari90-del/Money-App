render();startI18n();

// صفحهٔ شروع: تا آماده شدن قفل و خط‌ها می‌ماند، دست‌کم ۰٫۶ ثانیه تا انیمیشن نیمه‌کاره نماند
(()=>{const s=$('splash');if(!s)return;
Promise.race([document.fonts.ready,new Promise(r=>setTimeout(r,800))]).then(()=>setTimeout(()=>{s.classList.add('done');setTimeout(()=>{s.remove();if(!$('lock').hidden)$('pin').focus();dispatchEvent(new Event('splashdone'))},400)},Math.max(0,600-performance.now())))})();
