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
    if (h >= 4 && h < 12) return ['', 'صباح الخير', 'sabah', 'أذكار الصباح'];
    if (h >= 12 && h < 15) return ['', 'طاب يومك', 'salah', 'أذكار بعد الصلاة'];
    if (h >= 15 && h < 20) return ['', 'مساء الخير', 'masaa', 'أذكار المساء'];
    return ['', 'مساء النور', 'nawm', 'أذكار النوم'];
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
    } catch { el.querySelector('.tx').textContent = 'يظهر نص آية اليوم بعد تنزيل نص المصحف (اضغط «نص» في المصحف مرة واحدة وأنت متصل بالإنترنت).'; el.querySelector('.tx').classList.add('small'); }
  }

  function recentHtml() {
    const r = store.get('recent', []).filter((x) => C.surahs[x.s - 1]);
    if (!r.length) return '';
    const ago = (t) => { const m = Math.round((Date.now() - t) / 60000); if (m < 1) return 'الآن'; if (m < 60) return `قبل ${AR(m)} دقيقة`; const h = Math.round(m / 60); if (h < 24) return `قبل ${AR(h)} ساعة`; return `قبل ${AR(Math.round(h / 24))} يوم`; };
    return `<h3 class="hh-h3">آخر ما قرأت</h3>${r.map((x) => `<div class="hh-row" data-go="page:${x.p}"><div><b>سورة ${C.surahs[x.s - 1].name}</b><span>${ago(x.t)}</span></div><em>ص ${AR(x.p)}</em></div>`).join('')}`;
  }
  window.renderHome = function () {
    if (typeof C === 'undefined' || !C || !C.ok) return;
    const [gi, gt, adk, adkName] = greeting();
    const { hijri, greg } = dates();
    const ss = pageSurahs[page] || [1];
    const tc = todayCount(), pct = Math.round(wird.pos / 604 * 100);
    const due = window.hifzDueCount ? window.hifzDueCount() : 0, hc = window.hifzCount ? window.hifzCount() : 0;
    const T = (k) => TILES.find((x) => x[0] === k);
    const it = ([k, icn, t, d], sub) => `<button class="hh-it" data-go="${k}">${ic(icn)}<span><b>${t}</b>${sub ? `<small>${sub}</small>` : ''}</span></button>`;
    const MAIN = ['hifz', 'adhkar', 'tafsir', 'prayer', 'vidmaker', 'tajweed'].map(T);
    const rest = TILES.filter((x) => !MAIN.includes(x) && x[0] !== 'mushaf');
    const pn = window.prayerNext ? prayerNext() : null, rm = window.ramadanInfo && ramadanInfo();
    const row = (go, t, s, v) => `<div class="hh-row" data-go="${go}"><div><b>${t}</b><span>${s}</span></div><em>${v}</em></div>`;
    $('#homeRoot').classList.add('hh');
    $('#homeRoot').innerHTML = `
      <section class="hh-top">
        <p class="hh-lbl">آية اليوم</p>
        <div id="hmAyah" data-go="ayah"><p class="hh-ayah tx">…</p><p class="hh-ref ref"></p></div>
        <div class="hh-acts"><button class="hh-go" data-go="continue">تابع القراءة · ص ${AR(page)}</button><button class="hh-listen" data-go="audio">استمع</button></div>
      </section>
      <section class="hh-dark">
        <h2>إلى أين اليوم؟</h2>
        <div class="hh-grid">${MAIN.map((x) => it(x)).join('')}</div>
        <div class="hh-grid hh-all" id="hhAll">${rest.map((x) => it(x)).join('')}</div>
        <button class="hh-more" id="hhMore">كل الأقسام (${AR(TILES.length)})</button>
        <h3 class="hh-h3">يومك</h3>
        ${rm && rm.inR ? row('ramadan', `اليوم ${AR(rm.day)} من رمضان`, rm.left ? 'بقي على الإفطار ' + rm.left : 'تقبّل الله صيامك', rm.iftar) : ''}
        ${row('wird', 'ورد اليوم', `الختمة ${AR(pct)}٪${streak() ? ' · ' + AR(streak()) + ' يوم متتالٍ' : ''}`, `${AR(tc)} من ${AR(wird.daily)}`)}
        ${row('review', 'مراجعة الحفظ', hc ? AR(hc) + ' صفحة محفوظة' : 'لوّن ما تحفظه ليُرتَّب لك المراجعة', due ? AR(due) + ' صفحة' : hc ? 'لا مراجعة' : 'ابدأ')}
        ${row('adhkar:' + adk, adkName, gt + '، اذكر الله يذكرك', 'ابدأ')}
        ${pn ? row('prayer', 'الصلاة القادمة: ' + pn.name, 'بعد ' + pn.left + ' · ' + pn.city, pn.at) : ''}
        ${recentHtml()}
        <p class="hh-foot">اللهم اجعل القرآن ربيع قلوبنا ونور صدورنا</p>
      </section>`;
    $('#hhMore').onclick = (e) => { e.stopPropagation(); const a = $('#hhAll'), o = a.classList.toggle('open'); e.target.textContent = o ? 'أقسام أقل' : `كل الأقسام (${AR(TILES.length)})`; };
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
