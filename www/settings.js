'use strict';
(function () {
  const PREF_KEYS = ['lineMode', 'readBg', 'theme', 'black', 'legendOpen', 'night', 'textMode', 'tajColors', 'textSize', 'spread', 'zoom', 'tafsir', 'tfSize', 'tfCmp', 'tfSrc2', 'reciter', 'verseEd', 'vol', 'adhkarFont', 'startView', 'cardTheme', 'searchMode', 'sideTafsir'];
  const sw = (id, on) => `<label class="sw"><input type="checkbox" id="${id}"${on ? ' checked' : ''}><i></i></label>`;
  const row = (title, sub, ctrl) => `<div class="set-row"><div class="lb"><b>${title}</b>${sub ? `<span>${sub}</span>` : ''}</div>${ctrl}</div>`;
  const stepper = (id, val, unit) => `<div class="stepper"><button data-step="${id}" data-d="-1">−</button><b id="${id}">${AR(val)}${unit || ''}</b><button data-step="${id}" data-d="1">+</button></div>`;

  window.renderSettings = function () {
    const night = document.body.classList.contains('night');
    const tm = !!window.textMode, ps = window.IS_MOBILE ? 'qpc' : store.get('pageStyle', 'qpc');
    const taj = store.get('tajColors', true);
    const startV = store.get('startView', 'home');
    const recOpts = $('#reciterSel').innerHTML;
    const verseEd = store.get('verseEd', 'ar.alafasy');
    $('#settingsRoot').innerHTML = `
      <h1>${ic('settings')} الإعدادات</h1>

      <div class="set-sec"><h3>${ic('palette')} المظهر</h3>
        ${row('لون البرنامج', window.IS_NATIVE ? 'اللون الأساسي للواجهة، وتتغير أيقونة التطبيق إلى اللون نفسه بعد الخروج من التطبيق' : 'اللون الأساسي للواجهة', `<div class="swatches" id="stTheme">${[['green', '#14533f', 'أخضر وذهبي'], ['blue', '#1d4a7a', 'أزرق هادئ'], ['burgundy', '#7a2335', 'عنابي'], ['sepia', '#6f4e2f', 'بني ورقي']].map(([k, c, n]) => `<span class="swatch${store.get('theme', 'green') === k ? ' on' : ''}" data-th="${k}" title="${n}" style="background:${c}"></span>`).join('')}</div>`)}
        ${row('خلفية القراءة', 'لون الورق في المصحف النصي وحول صفحات المصحف', readBgSwatches('stBg'))}
        ${row('الوضع الليلي', 'خلفية داكنة مريحة للعين في الليل', sw('stNight', night))}
        ${row('أسود تماماً في الوضع الليلي', 'أشد سواداً، مناسب للشاشات الحديثة وللقراءة في الظلام', sw('stBlack', store.get('black', false)))}
        ${row('صفحة البدء', 'ما يظهر عند فتح البرنامج', `<div class="seg" id="stStart"><button data-v="home" class="${startV === 'home' ? 'on' : ''}">الرئيسية</button><button data-v="mushaf" class="${startV === 'mushaf' ? 'on' : ''}">المصحف (آخر صفحة)</button></div>`)}
      </div>

      <div class="set-sec"><h3>${ic('book-open')} المصحف</h3>
        ${window.IS_MOBILE ? row('عرض المصحف', 'صفحة كاملة كالمصحف الورقي، أو نص بألوان التجويد يمكن تكبيره ونسخه', `<div class="seg" id="stMode"><button data-v="qpc" class="${tm ? '' : 'on'}">${ic('book-open')}صفحة كاملة</button><button data-v="text" class="${tm ? 'on' : ''}">${ic('type')}نص</button></div>`) : row('طريقة العرض', 'صفحة المصحف بخط مجمع الملك فهد الملوّن بالتجويد، أو الصورة القديمة، أو نص قابل للتحديد والنسخ', `<div class="seg" id="stMode"><button data-v="qpc" class="${!tm && ps === 'qpc' ? 'on' : ''}">${ic('book-open')}صفحة المصحف</button><button data-v="img" class="${!tm && ps === 'img' ? 'on' : ''}">${ic('image')}صورة</button><button data-v="text" class="${tm ? 'on' : ''}">${ic('type')}نص</button></div>`)}
        ${row('ألوان التجويد', 'تلوين أحكام التجويد في وضع النص', sw('stTaj', taj))}
        ${row('حجم خط المصحف النصي', '', stepper('stTextSize', store.get('textSize', 27), ' px'))}
        ${window.IS_MOBILE ? '' : row('عرض صفحتين متقابلتين', 'كالمصحف الورقي المفتوح', sw('stSpread', spread))}
        ${row('شكل إطار الصفحة', 'في عرض صفحة المصحف', `<div class="mst" id="stFrame">${[['madina', 'المدينة', 'mframe.svg'], ['ottoman', 'عثماني', 'mframe-ottoman.svg'], ['maghribi', 'مغربي', 'mframe-maghribi.svg'], ['simple', 'بسيط', 'mframe-simple.svg']].map(([k, n, f]) => `<button type="button" data-fr="${k}" class="${store.get('mframe', 'madina') === k ? 'on' : ''}"><i style="border-image-source:url('${f}');${k === 'simple' ? 'border-image-slice:14;border-width:6px;' : ''}"></i><span>${n}</span></button>`).join('')}</div>`)}
        ${row('لون الورق', 'خلفية صفحة المصحف في الوضع النهاري', `<div class="mst" id="stPaper">${[['white', 'أبيض', '#ffffff'], ['cream', 'كريمي', '#fffbef'], ['antique', 'عتيق', '#ead7a8']].map(([k, n, c]) => `<button type="button" class="pp${store.get('mpaper', 'cream') === k ? ' on' : ''}" data-pp="${k}"><i style="background:${c}"></i><span>${n}</span></button>`).join('')}</div>`)}
        ${row('تقليب الصفحة كالورق', 'حركة تقليب ورقة المصحف عند الانتقال إلى الصفحة التالية أو السابقة', sw('stFlip', store.get('pageFlip', true)))}
      </div>

      <div class="set-sec"><h3>${ic('headphones')} التلاوة</h3>
        ${row('القارئ في زر «استماع»', 'القارئ الذي يبدأ به الاستماع من صفحة المصحف', `<select id="stReciter">${recOpts}</select>`)}
        ${row('قارئ الاستماع للآية', 'يُستعمل عند الضغط على آية ثم «استماع» وفي صفحة التفسير', `<select id="stVerse">${VERSE_RECITERS.map(([id, n]) => `<option value="${id}"${id === verseEd ? ' selected' : ''}>${n}</option>`).join('')}</select>`)}
        ${row('تلاوة متصلة بلا توقف', 'لقرّاء مختارين (العفاسي، الحصري، المنشاوي، عبد الباسط، السديس، الشريم، الشاطري، الرفاعي، الدوسري، الطنيجي): تُشغَّل السورة من تسجيل القارئ نفسه بوقفه ووصله، مع تتبّع الآية', sw('stCont', recCfg().cont))}
        ${row('تجاوز السكوت بين الآيات', 'لبقية القرّاء: تُجهَّز الآية التالية مسبقاً ويُتجاوز السكوت الزائد في أول كل آية وآخرها', sw('stTrim', recCfg().trim))}
        <div class="set-row dl-rec"><div class="lb"><b>تنزيل التلاوة للاستماع دون إنترنت</b><span>تُحفظ على جهازك وتُشغَّل منه تلقائياً، فلا تتأثر التلاوة ببطء الإنترنت</span></div>
          <div class="dl-ctl"><select id="stDlRec">${VERSE_RECITERS.map(([id, n]) => `<option value="${id}"${id === verseEd ? ' selected' : ''}>${n}</option>`).join('')}</select>
          <div class="seg" id="stDlScope"><button data-v="surah" class="on">${esc('سورة ' + C.surahs[((pageSurahs[page] || [1])[0]) - 1].name)}</button><button data-v="juz">الجزء ${AR(juzOf(page))}</button><button data-v="all">المصحف كاملاً</button></div>
          <button id="stDlGo">تنزيل</button><span id="stDlSt" class="dl-st"></span></div></div>
        ${row('متابعة الصفحات أثناء التلاوة', 'تنتقل صفحة المصحف مع القارئ', sw('stFollow', $('#followChk').checked))}
        ${row('مستوى الصوت', '', `<input type="range" id="stVol" min="0" max="1" step="0.05" value="${$('#pVol').value}" style="width:220px;direction:ltr;accent-color:var(--gold)">`)}
      </div>

      <div class="set-sec"><h3>${ic('book-open-text')} التفسير</h3>
        ${row('التفسير الافتراضي', 'يظهر في صفحة التفسير وبجانب المصحف وعند الضغط على آية', `<select id="stTafsir">${tafsirOptions(tafsirId)}</select>`)}
        ${row('حجم خط التفسير', '', stepper('stTfSize', store.get('tfSize', 19), ' px'))}
      </div>

      <div class="set-sec"><h3>${ic('target')} الورد والأذكار</h3>
        ${row('المقدار اليومي للورد', '', `<select id="stDaily">${[[2, 'صفحتان'], [5, '٥ صفحات'], [10, 'نصف جزء (١٠ صفحات)'], [20, 'جزء واحد (٢٠ صفحة)'], [40, 'جزءان (٤٠ صفحة)'], [60, 'ثلاثة أجزاء (٦٠ صفحة)']].map(([v, t]) => `<option value="${v}"${v === wird.daily ? ' selected' : ''}>${t}</option>`).join('')}</select>`)}
        ${row('حجم خط الأذكار', '', stepper('stAdhkar', window.getAdhkarFont ? getAdhkarFont() : 24, ' px'))}
      </div>

      <div class="set-sec${window.IS_MOBILE ? ' hidden' : ''}"><h3>${ic('bell')} التشغيل في الخلفية</h3>
        ${row('البقاء في الخلفية عند إغلاق النافذة', 'يبقى البرنامج أيقونة بجانب الساعة لتصلك تنبيهات الأذان والسحور والإفطار', sw('stTray', true))}
        ${row('التشغيل مع ويندوز', 'يفتح البرنامج مصغّراً في الخلفية عند تشغيل الجهاز', sw('stLogin', false))}
      </div>

      <div class="set-sec"><h3>${ic('rotate-ccw')} إعادة الضبط</h3>
        ${row('إعادة الإعدادات الافتراضية', 'تُعيد خيارات المظهر والتلاوة والتفسير فقط؛ لا تمس علاماتك وملاحظاتك وورد يومك وحفظك', '<button id="stReset">إعادة الضبط</button>')}
      </div>

      <div class="set-sec"><h3>${ic('info')} حول البرنامج</h3>
        <div class="sadaqa">${ic('heart')}<div><b>صدقة جارية</b>هذا البرنامج صدقة جارية لوجه الله تعالى، لا يُباع ولا يُشترى. نسأل الله أن يتقبّله وينفع به، وأن يجعل أجره لكل من أسهم فيه أو نشره. لا تنسونا ووالدينا من صالح دعائكم.</div></div>
        <div class="credits">
          <b>القرآن الكريم</b> — الإصدار ٢٫٠<br>
          نص المصحف المجوَّد ونص البحث وتلاوة الآيات: Alquran.cloud و Islamic.network.<br>
          التفاسير الحديثة: Quran.com و QuranEnc.com · معاني الكلمات: السراج في بيان غريب القرآن.<br>
          قرّاء السور عبر الإنترنت: mp3quran.net · الأذكار: حصن المسلم · الخط: Amiri Quran.<br>
          صور صفة الصلاة: نورمحمد شمس، ويكيميديا كومنز (CC BY-SA 4.0).
        </div>
      </div>`;

    $('#stNight').onchange = (e) => applyNight(e.target.checked);
    if (window.api.bgGet) {
      window.refreshBgSettings = () => window.api.bgGet().then((r) => { if ($('#stTray')) { $('#stTray').checked = r.tray; $('#stLogin').checked = r.login; } });
      refreshBgSettings();
      $('#stTray').onchange = (e) => window.api.bgSet('tray', e.target.checked).then(() => toast(e.target.checked ? 'سيبقى البرنامج في الخلفية عند إغلاق النافذة' : 'سيُغلق البرنامج تماماً عند إغلاق النافذة'));
      $('#stLogin').onchange = (e) => window.api.bgSet('login', e.target.checked).then((r) => { $('#stLogin').checked = r.login; toast(r.login ? 'سيعمل البرنامج مع تشغيل ويندوز' : 'أُلغي التشغيل مع ويندوز'); });
    }
    bindReadBg('stBg');
    $('#stBlack').onchange = (e) => { store.set('black', e.target.checked); applyNight(document.body.classList.contains('night')); };
    $('#stTheme').onclick = (e) => { const b = e.target.closest('[data-th]'); if (!b) return; applyTheme(b.dataset.th); $$('#stTheme .swatch').forEach((x) => x.classList.toggle('on', x === b)); };
    $('#stStart').onclick = (e) => { const b = e.target.closest('[data-v]'); if (!b) return; store.set('startView', b.dataset.v); $$('#stStart button').forEach((x) => x.classList.toggle('on', x === b)); toast('سيُفتح البرنامج على هذه الصفحة من المرة القادمة'); };
    if ($('#stMode')) $('#stMode').onclick = (e) => { const b = e.target.closest('[data-v]'); if (!b) return; if (b.dataset.v !== 'text' && !window.IS_MOBILE) store.set('pageStyle', b.dataset.v); setTextMode(b.dataset.v === 'text'); $$('#stMode button').forEach((x) => x.classList.toggle('on', x === b)); };
    $('#stTaj').onchange = (e) => setTajColors(e.target.checked);
    if ($('#stSpread')) $('#stSpread').onchange = (e) => applySpread(e.target.checked);
    if ($('#stFlip')) $('#stFlip').onchange = (e) => store.set('pageFlip', e.target.checked);
    if ($('#stFrame')) $('#stFrame').onclick = (e) => { const b = e.target.closest('[data-fr]'); if (!b) return; store.set('mframe', b.dataset.fr); document.body.dataset.mframe = b.dataset.fr; $$('#stFrame button').forEach((x) => x.classList.toggle('on', x === b)); };
    if ($('#stPaper')) $('#stPaper').onclick = (e) => { const b = e.target.closest('[data-pp]'); if (!b) return; store.set('mpaper', b.dataset.pp); document.body.dataset.mpaper = b.dataset.pp; $$('#stPaper button').forEach((x) => x.classList.toggle('on', x === b)); };
    $('#stReciter').value = $('#reciterSel').value;
    $('#stReciter').onchange = (e) => { $('#reciterSel').value = e.target.value; store.set('reciter', e.target.value); };
    $('#stVerse').onchange = (e) => store.set('verseEd', e.target.value);
    const setRec = (k, v) => store.set('reciteCfg', Object.assign(recCfg(), { [k]: v }));
    $('#stCont').onchange = (e) => setRec('cont', e.target.checked);
    $('#stTrim').onchange = (e) => setRec('trim', e.target.checked);
    let dlScope = 'surah', dlBusy = false;
    $('#stDlScope').onclick = (e) => { const b = e.target.closest('[data-v]'); if (!b || dlBusy) return; dlScope = b.dataset.v; $$('#stDlScope button').forEach((x) => x.classList.toggle('on', x === b)); };
    $('#stDlGo').onclick = async () => {
      if (dlBusy) { window.reciteDlStop(); $('#stDlGo').disabled = true; return; }
      const ed = $('#stDlRec').value, ayat = [];
      const p0 = dlScope === 'juz' ? JUZ[juzOf(page) - 1] : 1, p1 = dlScope === 'juz' ? (juzOf(page) < 30 ? JUZ[juzOf(page)] - 1 : 604) : 604, s0 = (pageSurahs[page] || [1])[0];
      C.surahs.forEach((su) => su.pages.forEach((pg, i) => {
        if (dlScope === 'surah' ? su.n === s0 : pg >= p0 && pg <= p1) ayat.push([su.n, i + 1]);
      }));
      if (dlScope === 'all' && !window.confirm('تنزيل المصحف كاملاً بهذا الصوت يحتاج مساحة كبيرة (غالباً بين ٣٠٠ ميغابايت وأكثر من ١ غيغابايت) ووقتاً طويلاً. هل تريد المتابعة؟')) return;
      dlBusy = true; $('#stDlGo').textContent = 'إيقاف';
      const r = await window.reciteDownload(ed, ayat, (d, t, bad) => { if ($('#stDlSt')) $('#stDlSt').textContent = t ? `${AR(d)} من ${AR(t)}${bad ? ` (تعذّر ${AR(bad)})` : ''}` : ''; });
      dlBusy = false;
      if (!$('#stDlGo')) return;
      $('#stDlGo').disabled = false; $('#stDlGo').textContent = 'تنزيل';
      $('#stDlSt').textContent = r.stopped ? 'أُوقف التنزيل' : !r.total ? 'منزّلة من قبل ✓' : r.bad ? `تعذّر تنزيل ${AR(r.bad)} ملف؛ أعد المحاولة` : 'اكتمل التنزيل ✓';
    };
    $('#stFollow').onchange = (e) => { $('#followChk').checked = e.target.checked; $('#followChk').dispatchEvent(new Event('change')); };
    $('#stVol').oninput = (e) => { $('#pVol').value = e.target.value; $('#pVol').dispatchEvent(new Event('input')); };
    $('#stTafsir').onchange = (e) => { tafsirId = e.target.value; store.set('tafsir', tafsirId); const s2 = $('#sideTafsirSel'); if (s2) s2.value = tafsirId; $('#sideTafsirBody').dataset.key = ''; loadSideTafsir(); };
    $('#stDaily').onchange = (e) => { wird.daily = +e.target.value; saveWird(); setPage(page, true); };
    $('#settingsRoot').querySelectorAll('[data-step]').forEach((b) => (b.onclick = () => {
      const id = b.dataset.step, d = +b.dataset.d;
      if (id === 'stTextSize') { setTextSize(store.get('textSize', 27) + d * 2); $('#' + id).textContent = AR(store.get('textSize', 27)) + ' px'; }
      if (id === 'stTfSize') { setTafsirSize(store.get('tfSize', 19) + d); $('#' + id).textContent = AR(store.get('tfSize', 19)) + ' px'; }
      if (id === 'stAdhkar') { setAdhkarFont(getAdhkarFont() + d * 2); $('#' + id).textContent = AR(getAdhkarFont()) + ' px'; }
    }));
    $('#stReset').onclick = () => {
      if (!window.confirm('إعادة كل الإعدادات إلى وضعها الافتراضي؟')) return;
      PREF_KEYS.forEach((k) => { try { localStorage.removeItem('k_' + k); } catch {} });
      location.reload();
    };
  };
})();
