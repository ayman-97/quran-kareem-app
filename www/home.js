'use strict';
(function () {
  const DAILY_AYAT = [[2, 152], [2, 153], [2, 186], [3, 139], [3, 200], [8, 46], [9, 51], [13, 28], [14, 7], [16, 97], [18, 46], [20, 114], [21, 87],
    [29, 69], [33, 41], [39, 53], [40, 60], [49, 13], [55, 60], [64, 16], [65, 3], [93, 5], [94, 5], [94, 6], [2, 45], [3, 8], [12, 87], [17, 82], [25, 74], [94, 8]];
  const TILES = [
    ['mushaf', 'book-open', 'المصحف الشريف', 'صفحة المصحف بخط المجمع أو نصاً بألوان التجويد'],
    ['vidmaker', 'video', 'فيديو من آية', 'اختر آية فيكتب لها البرنامج سيناريو ومشاهد تصف معناها'],
    ['tafsir', 'book-open-text', 'التفسير والترجمة', 'السعدي والمختصر وابن كثير وغيرها، مع المقارنة والترجمات'],
    ['audio', 'headphones', 'التلاوات والصوتيات', 'مئات القرّاء وتتبّع الآية أثناء التلاوة'],
    ['adhkar', 'circle-dot', 'الأذكار والتسبيح', 'أذكار الصباح والمساء والنوم والسبحة'],
    ['hifz', 'brain', 'الحفظ والمراجعة', 'خريطة الحفظ وجدول المراجعة الذكي'],
    ['indexes', 'folder-tree', 'فهارس موضوعية', 'الأدعية القرآنية وقصص الأنبياء والأسماء الحسنى'],
    ['prayer', 'clock', 'مواقيت الصلاة', 'أوقات الصلاة لمدينتك مع الأذان واتجاه القبلة'],
    ['ramadan', 'lamp', 'رمضان', 'الإمساك والإفطار وختمة رمضان والعشر الأواخر'],
    ['mood', 'heart', 'آية لحالتك', 'آيات وأدعية تناسب ما تشعر به الآن'],
    ['garden', 'sprout', 'حديقتك', 'شجرة كل يوم تنمو بأعمالك'],
    ['thread', 'git-branch', 'خيط الآيات', 'تنقّل بين الآيات المرتبطة في المعنى'],
    ['salah', 'mosque', 'صفة الصلاة', 'الصلاة والوضوء خطوة بخطوة بالصور'],
    ['ruqya', 'shield', 'الرقية الشرعية', 'رقية من القرآن والسنة تناسب حالك'],
    ['maarifa', 'heart', 'اعرف ربك', 'من هو ربك، ولماذا خلقك، وكيف تعبده حق عبادته'],
    ['nooraniya', 'graduation-cap', 'القاعدة النورانية', 'تعلّم قراءة القرآن من الحروف إلى الآيات'],
    ['tajweed', 'mic', 'أحكام التجويد', 'دروس بأمثلة من المصحف ومخارج الحروف'],
    ['istikhara', 'compass', 'صلاة الاستخارة', 'طريقتها ودعاؤها مع اسم حاجتك'],
    ['sahw', 'refresh-cw', 'سجود السهو', 'ماذا حدث في صلاتك؟ اعرف ما تفعل'],
    ['@share', 'share-2', 'شارك التطبيق', 'رمز QR لتنزيل التطبيق على الهاتف'],
    ['growth', 'target', 'التحديات والمحاسبة', 'تحديات أسبوعية ومحاسبة يومية للنفس'],
    ['seerah', 'scroll-text', 'السيرة النبوية', 'من المولد إلى الوفاة مع الآيات المتصلة بكل حدث'],
    ['@search', 'search', 'البحث في القرآن', 'ابحث عن أي كلمة مع إحصاءات ورودها'],
    ['@marks', 'bookmark', 'العلامات والملاحظات', 'صفحاتك المحفوظة وفوائدك المكتوبة'],
    ['@stats', 'chart-column', 'الإحصاءات', 'القراءة والصلاة والأذكار والتسبيح والاستماع في مكان واحد'],
    ['badges', 'star', 'أوسمتي وإنجازاتي', 'أوسمة تكسبها بالمداومة والحفظ والذكر'],
    ['@tasbeeh', 'circle-dot', 'السبحة الإلكترونية', 'عدّاد للتسبيح والاستغفار'],
    ['settings', 'settings', 'الإعدادات', 'الألوان والخطوط والقارئ والتفسير']
  ];
  window.dailyAyah = () => DAILY_AYAT[dayIndex() % DAILY_AYAT.length];
  const dayIndex = () => { const d = new Date(); return Math.floor((d - new Date(d.getFullYear(), 0, 0)) / 864e5) + d.getFullYear(); };
  function greeting() {
    const h = new Date().getHours();
    if (h >= 4 && h < 12) return ['🌅', 'صباح الخير', 'sabah', 'أذكار الصباح'];
    if (h >= 12 && h < 15) return ['☀️', 'طاب يومك', 'salah', 'أذكار بعد الصلاة'];
    if (h >= 15 && h < 20) return ['🌇', 'مساء الخير', 'masaa', 'أذكار المساء'];
    return ['🌙', 'مساء النور', 'nawm', 'أذكار النوم'];
  }
  function dates() {
    const now = new Date();
    let hijri = '';
    try { hijri = new Intl.DateTimeFormat('ar-SA-u-ca-islamic-umalqura', { day: 'numeric', month: 'long', year: 'numeric' }).format(now); } catch {}
    const greg = new Intl.DateTimeFormat('ar-IQ', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }).format(now);
    return { hijri, greg };
  }
  async function ayahOfDay() {
    const [s, a] = DAILY_AYAT[dayIndex() % DAILY_AYAT.length];
    const sur = C.surahs[s - 1];
    const el = $('#hmAyah');
    el.querySelector('.ref').textContent = `سورة ${sur.name} — الآية ${AR(a)}`;
    el.dataset.p = sur.pages[a - 1];
    try {
      const x = await window.getAyahText(s, a);
      el.querySelector('.tx').innerHTML = x.html;
    } catch { el.querySelector('.tx').textContent = 'يظهر نص آية اليوم بعد تنزيل نص المصحف (اضغط «🔤 نص» في المصحف مرة واحدة وأنت متصل بالإنترنت).'; el.querySelector('.tx').classList.add('small'); }
  }

  function recentHtml() {
    const r = store.get('recent', []).filter((x) => C.surahs[x.s - 1]);
    if (!r.length) return '';
    const ago = (t) => { const m = Math.round((Date.now() - t) / 60000); if (m < 1) return 'الآن'; if (m < 60) return `قبل ${AR(m)} دقيقة`; const h = Math.round(m / 60); if (h < 24) return `قبل ${AR(h)} ساعة`; return `قبل ${AR(Math.round(h / 24))} يوم`; };
    return `<div class="home-h2">${ic('book-marked')} آخر ما قرأت</div><div class="recent">${r.map((x) => `<div class="rc" data-go="page:${x.p}">${ic('book-open')}<div><b>سورة ${C.surahs[x.s - 1].name}</b><span>الصفحة ${AR(x.p)} · ${ago(x.t)}</span></div></div>`).join('')}</div>`;
  }
  window.renderHome = function () {
    if (typeof C === 'undefined' || !C || !C.ok) return;
    const [gi, gt, adk, adkName] = greeting();
    const { hijri, greg } = dates();
    const ss = pageSurahs[page] || [1];
    const tc = todayCount(), pct = Math.round(wird.pos / 604 * 100);
    const due = window.hifzDueCount ? window.hifzDueCount() : 0, hc = window.hifzCount ? window.hifzCount() : 0;
    $('#homeRoot').innerHTML = `
      <div class="hero">
        <div class="hero-pattern"></div>
        <img class="hero-logo" src="${(() => { const t = store.get('theme', 'green'); return t !== 'green' ? `logo-${t}.png` : 'logo.png'; })()}" alt="">
        <div class="hero-txt">
          <div class="hero-greet">${gi} ${gt}</div>
          <h1>القرآن الكريم</h1>
          <div class="hero-sub">﴿إِنَّ هَٰذَا الْقُرْآنَ يَهْدِي لِلَّتِي هِيَ أَقْوَمُ﴾</div>
        </div>
        <div class="hero-date"><div class="hj">${hijri}</div><div class="gr">${greg}</div><button class="hero-set" data-go="settings">${ic('settings')}الإعدادات</button></div>
      </div>

      <div class="home-cards">
        <div class="hcard c-read" data-go="continue">
          <div class="hc-ic">${ic('book-open')}</div><div class="hc-b"><div class="hc-k">تابع القراءة</div><div class="hc-v">سورة ${C.surahs[ss[0] - 1].name}</div><div class="hc-s">الصفحة ${AR(page)} · الجزء ${AR(juzOf(page))}</div></div><div class="hc-go">${ic('arrow-left')}</div></div>
        <div class="hcard c-wird" data-go="wird">
          <div class="hc-ic">${ic('target')}</div><div class="hc-b"><div class="hc-k">ورد اليوم</div><div class="hc-v">${AR(tc)} / ${AR(wird.daily)} صفحة</div>
          <div class="bar"><i style="width:${Math.min(100, tc / wird.daily * 100)}%"></i></div><div class="hc-s">الختمة: ${AR(pct)}٪${streak() ? ' · 🔥 ' + AR(streak()) + ' يوم متتالٍ' : ''}</div></div></div>
        <div class="hcard c-hifz" data-go="review">
          <div class="hc-ic">${ic('refresh-cw')}</div><div class="hc-b"><div class="hc-k">مراجعة الحفظ</div><div class="hc-v">${due ? AR(due) + ' صفحة اليوم' : hc ? 'لا مراجعة اليوم ✓' : 'ابدأ خريطة حفظك'}</div><div class="hc-s">${hc ? AR(hc) + ' صفحة محفوظة' : 'لوّن ما تحفظه ليُرتب لك المراجعة'}</div></div><div class="hc-go">${ic('arrow-left')}</div></div>
        <div class="hcard c-adhkar" data-go="adhkar:${adk}">
          <div class="hc-ic">${ic('circle-dot')}</div><div class="hc-b"><div class="hc-k">وقت الذكر</div><div class="hc-v">${adkName}</div><div class="hc-s">${gt}، اذكر الله يذكرك</div></div><div class="hc-go">${ic('arrow-left')}</div></div>
      </div>

      ${window.maarifaStrip ? maarifaStrip() : ''}
      ${(() => { const [n, t] = window.badgeSummary ? badgeSummary() : [0, 0]; return t ? `<div class="bd-strip" data-go="badges"><div class="medal">${ic('star')}</div><div class="bd-s-t"><b>أوسمتي</b><span>حصلت على ${AR(n)} من ${AR(t)} وساماً — اضغط لعرضها</span></div><div class="bar"><i style="width:${n / t * 100}%"></i></div></div>` : ''; })()}
      ${(() => { const r = window.ramadanInfo && ramadanInfo(); if (!r) return ''; if (r.inR) return `<div class="pr-strip rm-strip" data-go="ramadan"><div class="medal">${ic('lamp')}</div><div class="bd-s-t"><b>اليوم ${AR(r.day)} من رمضان — الإفطار ${r.iftar}</b><span>${r.left ? 'بقي على الإفطار ' + r.left : 'تقبّل الله صيامك'}</span></div><div class="hc-go">${ic('arrow-left')}</div></div>`; if (r.daysTo && r.daysTo <= 30) return `<div class="pr-strip rm-strip" data-go="ramadan"><div class="medal">${ic('lamp')}</div><div class="bd-s-t"><b>بقي ${AR(r.daysTo)} يوماً على رمضان</b><span>جهّز خطة الختمة وتنبيهات السحور والإفطار</span></div><div class="hc-go">${ic('arrow-left')}</div></div>`; return ''; })()}
      ${(() => { if (!window.prayerNext) return ''; const n = prayerNext(); return `<div class="pr-strip" data-go="prayer"><div class="medal">${ic('clock')}</div><div class="bd-s-t"><b>الصلاة القادمة: ${n.name} — ${n.at}</b><span>بعد ${n.left} · ${n.city}</span></div><div class="hc-go">${ic('arrow-left')}</div></div>`; })()}
      ${(() => { if (!window.gardenToday) return ''; const g = gardenToday(); return `<div class="pr-strip gd-strip" data-go="garden"><div class="gd-mini">${g.svg}</div><div class="bd-s-t"><b>حديقتك: شجرة اليوم ${g.name}</b><span>تنمو بقراءتك وصلاتك وأذكارك</span></div><div class="hc-go">${ic('arrow-left')}</div></div>`; })()}
      <div class="ayah-day" id="hmAyah" data-go="ayah"><div class="ad-lbl">آية اليوم</div><div class="tx">…</div><div class="ref"></div></div>

      <h2 class="home-h">أقسام البرنامج</h2>
      <div class="tiles">${TILES.map(([k, ic, t, d]) => `<div class="tile" data-go="${k}"><div class="t-ic">${window.ic(ic)}</div><div class="t-t">${t}</div><div class="t-d">${d}</div></div>`).join('')}</div>
      <div class="home-foot">اللهم اجعل القرآن ربيع قلوبنا ونور صدورنا</div>`;
    ayahOfDay();
  };

  $('#homeRoot').addEventListener('click', (e) => {
    const t = e.target.closest('[data-go]'); if (!t) return;
    const g = t.dataset.go;
    if (g === 'continue') { showView('mushaf'); return; }
    if (g.startsWith('page:')) { setPage(+g.slice(5)); showView('mushaf'); return; }
    if (g === 'wird') { showView('mushaf'); $('.side-tabs [data-list=wird]').click(); return; }
    if (g === 'review') { window.openHifzPanel(window.hifzCount() ? 'review' : 'map'); return; }
    if (g === 'ayah') { setPage(+t.dataset.p); showView('mushaf'); return; }
    if (g.startsWith('adhkar:')) { showView('adhkar'); const it = $(`#adhkarCats [data-k="${g.slice(7)}"]`); if (it) it.click(); return; }
    if (g === '@share') { if (window.openShareApp) openShareApp(); return; }
    if (g === '@search') { if (window.IS_MOBILE) { $('#qSearchBtn').click(); return; } $('#qSearch').focus(); toast('اكتب الكلمة في خانة البحث بالأعلى ثم اضغط Enter'); return; }
    if (g === '@marks') { showView('mushaf'); $('.side-tabs [data-list=marks]').click(); return; }
    if (g === '@stats') { showStats(); return; }
    if (g === '@tasbeeh') { showView('adhkar'); const it = $('#adhkarCats [data-k="tasbeeh"]'); if (it) it.click(); return; }
    const btn = document.querySelector(`#tabs button[data-view="${g}"]`);
    if (btn) btn.click(); else showView(g);
  });
  $('#brandHome').onclick = () => showView('home');
  const waitC = setInterval(() => {
    if (typeof C !== 'undefined' && C && C.ok) { clearInterval(waitC); if ($('#view-home').classList.contains('active')) window.renderHome(); }
  }, 100);
})();
