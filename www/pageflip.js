'use strict';
/* تقليب الصفحة كورقة المصحف: الصفحة الحالية ترتفع من طرفها وتنقلب حول الكعب (الطرف الأيمن) */
(function () {
  const orig = window.setPage; if (typeof orig !== 'function') return;
  const DUR = 520;
  window.setPage = function (p, initial) {
    const n = +p, cur = typeof page === 'number' ? page : n;
    const stage = $('#pageStage'), fr = stage && stage.querySelector('.page-frame');
    const ok = !initial && store.get('pageFlip', true) && $('#view-mushaf').classList.contains('active') && fr && fr.offsetWidth > 40
      && n !== cur && Math.abs(n - cur) <= 2 && !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!ok) return orig.apply(this, arguments);
    const fwd = n > cur;
    const r = fr.getBoundingClientRect(), sr = stage.getBoundingClientRect();
    // نسخة ثابتة من الصفحة الحالية
    const sheet = document.createElement('div');
    sheet.className = 'flip-sheet';
    sheet.style.cssText = `left:${r.left - sr.left + stage.scrollLeft}px;top:${r.top - sr.top + stage.scrollTop}px;width:${r.width}px;height:${r.height}px`;
    const cl = fr.cloneNode(true); cl.removeAttribute('id'); cl.querySelectorAll('[id]').forEach((e) => e.removeAttribute('id'));
    cl.style.margin = '0'; cl.style.width = '100%'; cl.style.height = '100%';
    sheet.appendChild(cl);
    const shade = document.createElement('i'); shade.className = 'flip-shade'; sheet.appendChild(shade);
    stage.appendChild(sheet);
    window.qpcPending = null;
    const res = orig.apply(this, arguments);
    fr.classList.remove('turn-next', 'turn-prev');   // حركة الانزلاق القديمة تتعارض مع التقليب
    const done = () => { sheet.remove(); fr.classList.remove('flip-in'); };
    const start = () => requestAnimationFrame(() => requestAnimationFrame(() => {
      if (fwd) {
        // التالية: الورقة الحالية تُقلب فوق الصفحة الجديدة
        sheet.classList.add('flip-out');
      } else {
        // السابقة: الورقة السابقة تعود فتغطي الحالية
        sheet.classList.add('flip-under');
        fr.classList.remove('flip-in'); void fr.offsetWidth; fr.classList.add('flip-in');
      }
      setTimeout(done, DUR + 60);
    }));
    // ننتظر رسم الصفحة الجديدة (عادةً لحظة لأنها مُحمّلة مسبقاً) حتى لا يُثقل الرسمُ الحركةَ، بحد أقصى ٣٥٠ ملّي ثانية
    const pend = window.qpcPending;
    if (pend && pend.then) Promise.race([pend, new Promise((r) => setTimeout(r, 350))]).then(start, start); else start();
    return res;
  };
})();
