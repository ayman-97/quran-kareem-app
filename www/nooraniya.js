'use strict';
/* القاعدة النورانية: دروس متدرجة من الحروف إلى قراءة الآيات، وكل مثال كلمة قرآنية بصوت القارئ (تلاوة كلمة كلمة) */
(function () {
  // الأمثلة مستخرجة آلياً من نص المصحف، ومُطابقة مواضعها كلمةً كلمة مع بيانات منصة القرآن الكريم
  const D = {"letters": [["ا", "ألف", 96, 7, 1, "أَن"], ["ب", "باء", 89, 17, 2, "بَل"], ["ت", "تاء", 105, 1, 2, "تَرَ"], ["ث", "ثاء", 101, 6, 3, "ثَقُلَتْ"], ["ج", "جيم", 106, 4, 4, "جُوعٍ"], ["ح", "حاء", 113, 5, 5, "حَسَدَ"], ["خ", "خاء", 113, 2, 4, "خَلَقَ"], ["د", "دال", 110, 2, 5, "دِينِ"], ["ذ", "ذال", 90, 14, 5, "ذِى"], ["ر", "راء", 83, 14, 3, "رَانَ"], ["ز", "زاي", 102, 2, 2, "زُرْتُمُ"], ["س", "سين", 102, 3, 2, "سَوْفَ"], ["ش", "شين", 97, 3, 6, "شَهْرٍ"], ["ص", "صاد", 87, 19, 1, "صُحُفِ"], ["ض", "ضاد", 100, 1, 2, "ضَبْحًا"], ["ط", "طاء", 84, 19, 4, "طَبَقٍ"], ["ظ", "ظاء", 94, 3, 3, "ظَهْرَكَ"], ["ع", "عين", 107, 5, 3, "عَن"], ["غ", "غين", 95, 6, 8, "غَيْرُ"], ["ف", "فاء", 114, 5, 3, "فِى"], ["ق", "قاف", 114, 1, 1, "قُلْ"], ["ك", "كاف", 111, 2, 6, "كَسَبَ"], ["ل", "لام", 112, 3, 1, "لَمْ"], ["م", "ميم", 114, 4, 1, "مِن"], ["ن", "نون", 110, 1, 3, "نَصْرُ"], ["ه", "هاء", 112, 1, 2, "هُوَ"], ["و", "واو", 113, 3, 1, "وَمِن"], ["ي", "ياء", 112, 3, 2, "يَلِدْ"]], "muq": [[2, 1, 1, "الٓمٓ"], [7, 1, 1, "الٓمٓصٓ"], [10, 1, 1, "الٓرۚ"], [13, 1, 1, "الٓمٓرۚ"], [19, 1, 1, "كٓهيعٓصٓ"], [26, 1, 1, "طسٓمٓ"], [27, 1, 1, "طسٓۚ"], [36, 1, 1, "يسٓ"], [38, 1, 1, "صٓۚ"], [40, 1, 1, "حمٓ"], [42, 2, 1, "عٓسٓقٓ"], [50, 1, 1, "قٓۚ"], [68, 1, 1, "نٓۚ"]], "harakat": [[114, 2, 1, "مَلِكِ"], [113, 3, 5, "وَقَبَ"], [109, 6, 3, "وَلِىَ"], [105, 1, 4, "فَعَلَ"], [104, 2, 2, "جَمَعَ"], [101, 7, 1, "فَهُوَ"], [98, 1, 2, "يَكُنِ"], [98, 8, 20, "خَشِىَ"], [96, 12, 2, "أَمَرَ"]], "tanween": [[79, 12, 3, "إِذًا"], [79, 16, 6, "طُوًى"], [112, 4, 4, "كُفُوًا"], [112, 1, 4, "أَحَدٌ"], [111, 5, 3, "حَبْلٌ"], [104, 1, 1, "وَيْلٌ"], [111, 1, 4, "لَهَبٍ"], [104, 9, 2, "عَمَدٍ"], [103, 2, 4, "خُسْرٍ"]], "madd": [[113, 2, 3, "مَا"], [96, 19, 2, "لَا"], [90, 15, 2, "ذَا"], [85, 15, 1, "ذُو"], [114, 1, 2, "أَعُوذُ"], [114, 5, 4, "صُدُورِ"], [98, 5, 15, "دِينُ"], [79, 43, 1, "فِيمَ"], [78, 3, 3, "فِيهِ"]], "sukun": [[107, 5, 2, "هُمْ"], [102, 5, 2, "لَوْ"], [101, 8, 2, "مَنْ"], [98, 1, 5, "مِنْ"], [96, 12, 1, "أَوْ"], [91, 9, 1, "قَدْ"]], "shadda": [[114, 4, 2, "شَرِّ"], [111, 5, 4, "مِّن"], [109, 4, 4, "مَّا"], [108, 3, 1, "إِنَّ"], [106, 3, 2, "رَبَّ"], [104, 3, 2, "أَنَّ"]]};
  const WBW = (s, a, p) => `https://audio.qurancdn.com/wbw/${String(s).padStart(3, '0')}_${String(a).padStart(3, '0')}_${String(p).padStart(3, '0')}.mp3`;
  const sName = (s) => C.surahs[s - 1].name;
  const clusters = (w) => (w.match(/[ء-يٱ][ً-ٰٟۖ-ۭ]*/g) || [w]);
  const LESSONS = [
    { id: 'letters', t: 'الحروف الهجائية', ic: 'type', d: 'حروف العربية ثمانية وعشرون حرفاً. اضغط على الحرف لتسمع كلمة قرآنية تبدأ به، وانتبه إلى صوت الحرف في أولها، ثم ردّده.' },
    { id: 'muq', t: 'الحروف المقطّعة', ic: 'sparkles', d: 'حروف في أوائل بعض السور تُقرأ بأسمائها لا بأصواتها: «الٓمٓ» تُقرأ «ألِف لام ميم»، و«يسٓ» تُقرأ «يا سين». استمع إليها وردّدها.' },
    { id: 'harakat', t: 'الحركات القصيرة', ic: 'pen-line', d: 'الفتحة ( ـَ ) فوق الحرف تُنطق بفتح الفم، والكسرة ( ـِ ) تحته بخفض الفك، والضمة ( ـُ ) فوقه بضمّ الشفتين. اسمع الكلمة، ثم اقرأها حرفاً حرفاً كما هي مقطّعة تحتها.' },
    { id: 'tanween', t: 'التنوين', ic: 'circle-dot', d: 'التنوين نون ساكنة تُلفظ في آخر الكلمة ولا تُكتب: تنوين الفتح ( ـً ) يُنطق «ـَنْ»، وتنوين الضم ( ـٌ ) «ـُنْ»، وتنوين الكسر ( ـٍ ) «ـِنْ».' },
    { id: 'madd', t: 'حروف المد', ic: 'move-horizontal', d: 'إذا جاءت الألف بعد فتحة، أو الواو الساكنة بعد ضمة، أو الياء الساكنة بعد كسرة، امتدّ الصوت بمقدار حركتين، كأنك تقول الحرف مرتين.' },
    { id: 'sukun', t: 'السكون', ic: 'circle', d: 'السكون ( ـْ ) يعني أن الحرف لا حركة له، فيُنطق ثابتاً متصلاً بالحرف الذي قبله: «قَدْ» تُقرأ قَ + دْ.' },
    { id: 'shadda', t: 'الشدّة', ic: 'zap', d: 'الشدّة ( ـّ ) تعني أن الحرف مكرّر مرتين: الأول ساكن والثاني متحرك، فيُضغط عليه في النطق: «رَبَّ» = رَبْ + بَ.' },
    { id: 'apply', t: 'التطبيق على قصار السور', ic: 'book-open', d: 'الآن اقرأ آيات كاملة بما تعلّمته: اضغط على الآية لتسمعها بصوت القارئ، ثم اقرأها وحدك.' }
  ];
  const APPLY = [[1, [1, 2, 3, 4, 5, 6, 7]], [112, [1, 2, 3, 4]], [108, [1, 2, 3]], [103, [1, 2, 3]]];
  let done = store.get('noorDone', []), cur = null, au = null;
  function play(url, btn) {
    try { if (au) au.pause(); } catch {}
    $$('#noorRoot .playing').forEach((x) => x.classList.remove('playing'));
    au = new Audio(url); if (btn) btn.classList.add('playing');
    au.onended = au.onerror = () => { if (btn) btn.classList.remove('playing'); };
    au.play().catch(() => { if (btn) btn.classList.remove('playing'); toast('تعذّر تشغيل الصوت، تأكد من الاتصال بالإنترنت'); });
  }
  const wordCard = ([s, a, p, w], big) => `<button class="nr-w" data-u="${WBW(s, a, p)}"><b>${w}</b><span class="nr-cl">${clusters(w).join(' ')}</span><small>${sName(s)} ${AR(a)}</small></button>`;
  function lessonBody(L) {
    if (L.id === 'letters') return `<div class="nr-grid letters">${D.letters.map(([l, n, s, a, p, w]) => `<button class="nr-l" data-u="${WBW(s, a, p)}"><b>${l}</b><span>${n}</span><small>${w}</small></button>`).join('')}</div>`;
    if (L.id === 'muq') return `<div class="nr-grid">${D.muq.map(([s, a, p, w]) => `<button class="nr-w" data-u="${WBW(s, a, p)}"><b>${w}</b><small>أول سورة ${sName(s)}</small></button>`).join('')}</div>`;
    if (L.id === 'tanween') { const g = [['تنوين الفتح', 0], ['تنوين الضم', 3], ['تنوين الكسر', 6]]; return g.map(([t, i]) => `<h4 class="nr-sub">${t}</h4><div class="nr-grid">${D.tanween.slice(i, i + 3).map((x) => wordCard(x)).join('')}</div>`).join(''); }
    if (L.id === 'madd') { const g = [['الألف بعد الفتحة', 0], ['الواو بعد الضمة', 3], ['الياء بعد الكسرة', 6]]; return g.map(([t, i]) => `<h4 class="nr-sub">${t}</h4><div class="nr-grid">${D.madd.slice(i, i + 3).map((x) => wordCard(x)).join('')}</div>`).join(''); }
    if (L.id === 'apply') return APPLY.map(([s, as]) => `<h4 class="nr-sub">سورة ${sName(s)}</h4><div class="nr-ayat">${as.map((a) => `<button class="nr-ay" data-ay="${s}:${a}"><span class="nr-tx" data-tx="${s}:${a}">…</span> <i>﴿${AR(a)}﴾</i></button>`).join('')}</div>`).join('');
    return `<div class="nr-grid">${(D[L.id] || []).map((x) => wordCard(x)).join('')}</div>`;
  }
  function render() {
    const root = $('#noorRoot'); if (!root) return;
    if (!cur) {
      const n = done.length;
      root.innerHTML = `<div class="nr-head"><h2>القاعدة النورانية</h2><p>تعلّم قراءة القرآن من الحروف إلى الآيات، خطوة خطوة، وكل مثال كلمة قرآنية بصوت القارئ.</p>
        <div class="nr-prog"><i style="width:${n / LESSONS.length * 100}%"></i></div><small>أتممت ${AR(n)} من ${AR(LESSONS.length)} دروس</small></div>
        <div class="nr-list">${LESSONS.map((L, i) => `<button class="nr-it${done.includes(L.id) ? ' ok' : ''}" data-l="${L.id}"><span class="nr-n">${AR(i + 1)}</span><span class="nr-t"><b>${L.t}</b><small>${L.d.split('.')[0]}.</small></span>${done.includes(L.id) ? ic('check') : ic('chevron-left')}</button>`).join('')}</div>
        <p class="hint">أصوات الكلمات: تلاوة كلمة كلمة من منصة القرآن الكريم (quran.com)، وتحتاج إلى الإنترنت.</p>`;
      return;
    }
    const i = LESSONS.findIndex((x) => x.id === cur), L = LESSONS[i];
    root.innerHTML = `<div class="nr-bar"><button data-back>${ic('chevron-right')} الدروس</button><span>الدرس ${AR(i + 1)} من ${AR(LESSONS.length)}</span></div>
      <div class="nr-lesson"><h2>${L.t}</h2><p class="nr-d">${L.d}</p>${lessonBody(L)}
      <div class="nr-foot">${i > 0 ? `<button data-l="${LESSONS[i - 1].id}">${ic('chevron-right')} السابق</button>` : '<span></span>'}
        <button class="primary" data-done="${L.id}">${ic('check')} ${done.includes(L.id) ? 'أتممته' : 'أتممت الدرس'}</button>
        ${i < LESSONS.length - 1 ? `<button data-l="${LESSONS[i + 1].id}">التالي ${ic('chevron-left')}</button>` : '<span></span>'}</div></div>`;
    if (L.id === 'apply') fillAyat();
  }
  async function fillAyat() {
    for (const el of $$('#noorRoot [data-tx]')) {
      const [s, a] = el.dataset.tx.split(':').map(Number);
      try { const x = await window.getAyahText(s, a); el.textContent = x.plain; } catch { el.textContent = `سورة ${sName(s)} — الآية ${AR(a)}`; }
    }
  }
  document.addEventListener('viewshown', (e) => { if (e.detail === 'nooraniya') render(); });
  $('#noorRoot').addEventListener('click', (e) => {
    const u = e.target.closest('[data-u]'); if (u) { play(u.dataset.u, u); return; }
    const ay = e.target.closest('[data-ay]');
    if (ay) {
      const [s, a] = ay.dataset.ay.split(':').map(Number);
      let off = 0; for (let k = 0; k < s - 1; k++) off += C.surahs[k].pages.length;
      play(window.verseAudioUrl(store.get('verseEd', 'ar.alafasy'), s, a, off + a), ay); return;
    }
    if (e.target.closest('[data-back]')) { cur = null; render(); $('#view-nooraniya').scrollTop = 0; return; }
    const d = e.target.closest('[data-done]'); if (d) { if (!done.includes(d.dataset.done)) { done.push(d.dataset.done); store.set('noorDone', done); toast('أحسنت! أتممت الدرس'); } const i = LESSONS.findIndex((x) => x.id === cur); cur = i < LESSONS.length - 1 ? LESSONS[i + 1].id : null; render(); $('#view-nooraniya').scrollTop = 0; return; }
    const l = e.target.closest('[data-l]'); if (l) { cur = l.dataset.l; render(); $('#view-nooraniya').scrollTop = 0; }
  });
  window.noorStats = () => ({ done: done.length, total: LESSONS.length });
})();
