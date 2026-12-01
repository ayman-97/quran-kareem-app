'use strict';
/* صفة الصلاة والوضوء · صلاة الاستخارة · سجود السهو · مشاركة التطبيق */
(function () {
  /* صور حقيقية: نورمحمد شمس، ويكيميديا كومنز، رخصة CC BY-SA 4.0 */
  const IMG = { qiyam: 'niyya', niyyah: 'niyya', itidal: 'niyya', takbir: 'takbir', hands: 'qiyam', ruku: 'ruku', sujud: 'sujud', sujud2: 'sujud', jalsa: 'jalsa', tashahhud: 'jalsa', tash: 'jalsa', tasleem: 'salamR', salamL: 'salamL' };
  const src = (k) => `img/salah/${IMG[k] || k}.webp`;
  const pic = (k) => `<img src="${src(k)}" alt="" loading="lazy" draggable="false">`;
  /* عرض الركعة كاملة */
  const SEQ = [['niyyah', 'القيام', 'النية واستقبال القبلة'], ['takbir', 'تكبيرة الإحرام', 'الله أكبر'], ['hands', 'القيام والقراءة', 'الفاتحة وما تيسّر'], ['ruku', 'الركوع', 'سبحان ربي العظيم'], ['itidal', 'الرفع من الركوع', 'سمع الله لمن حمده'], ['sujud', 'السجود', 'سبحان ربي الأعلى'], ['jalsa', 'الجلوس بين السجدتين', 'ربّ اغفر لي'], ['sujud2', 'السجدة الثانية', 'سبحان ربي الأعلى'], ['tash', 'التشهد', 'التحيات لله…'], ['tasleem', 'التسليم يميناً', 'السلام عليكم ورحمة الله'], ['salamL', 'التسليم يساراً', 'السلام عليكم ورحمة الله']];
  let seqI = 0, seqOn = true, seqT = null;
  function seqShow(j) {
    const st = $('#slStage'); if (!st) return;
    seqI = j = (j + SEQ.length) % SEQ.length;
    const frs = st.querySelectorAll('.sl-fr'); frs.forEach((f, k) => f.classList.toggle('on', k === j));
    const [, t, z] = SEQ[j];
    $('#slCap').innerHTML = `<b>${t}</b><span>${z}</span>`;
    $('#slDots').innerHTML = SEQ.map((_, k) => `<i class="${k === j ? 'on' : ''}" data-j="${k}"></i>`).join('');
  }
  function seqRun() {
    $('#slPlay') && ($('#slPlay').innerHTML = ic(seqOn ? 'pause' : 'play'));
    clearInterval(seqT); seqT = null;
    if (seqOn) seqT = setInterval(() => {
      const st = $('#slStage');
      if (!st || !document.body.contains(st)) { clearInterval(seqT); seqT = null; return; }
      if (st.offsetParent && !document.hidden) seqShow(seqI + 1);
    }, 3000);
  }
  function seqInit() {
    const st = $('#slStage'); if (!st) return;
    st.innerHTML = SEQ.map(([k]) => `<div class="sl-fr">${pic(k).replace(' loading="lazy"', '')}</div>`).join('');
    seqShow(seqI); seqRun();
  }
  const PRAY = [
    ['qiyam', 'النية واستقبال القبلة', 'تقف مستقبلاً القبلة، وتنوي بقلبك الصلاة التي تريدها، كالظهر أو العصر. ولا يُشرع التلفّظ بالنية.', ''],
    ['takbir', 'تكبيرة الإحرام', 'ترفع يديك حذو منكبيك أو إلى فروع أذنيك، وتقول:', 'الله أكبر'],
    ['hands', 'القيام والقراءة', 'تضع يدك اليمنى على اليسرى على صدرك، وتنظر إلى موضع سجودك، وتقرأ دعاء الاستفتاح، ثم تستعيذ وتبسمل وتقرأ الفاتحة، ثم ما تيسّر من القرآن في الركعتين الأوليين.', 'سبحانك اللهم وبحمدك، وتبارك اسمك، وتعالى جدّك، ولا إله غيرك'],
    ['ruku', 'الركوع', 'تكبّر رافعاً يديك، ثم تنحني وتضع يديك على ركبتيك، وظهرك مستوٍ ورأسك محاذٍ لظهرك، وتقول ثلاثاً:', 'سبحان ربي العظيم'],
    ['itidal', 'الرفع من الركوع', 'ترفع رأسك رافعاً يديك قائلاً «سمع الله لمن حمده» (إماماً أو منفرداً)، فإذا استويت قائماً قلت:', 'ربنا ولك الحمد، حمداً كثيراً طيباً مباركاً فيه'],
    ['sujud', 'السجود', 'تكبّر وتسجد على الأعضاء السبعة: الجبهة مع الأنف، والكفين، والركبتين، وأطراف القدمين، وتجافي عضديك عن جنبيك، وتقول ثلاثاً، وتكثر من الدعاء:', 'سبحان ربي الأعلى'],
    ['jalsa', 'الجلوس بين السجدتين', 'تكبّر وترفع رأسك وتجلس مفترشاً رجلك اليسرى وناصباً اليمنى، ويداك على فخذيك، وتقول:', 'ربّ اغفر لي، ربّ اغفر لي'],
    ['sujud', 'السجدة الثانية', 'تكبّر وتسجد كالسجدة الأولى. ثم تقوم للركعة الثانية مكبّراً، وتصلّيها كالأولى دون دعاء الاستفتاح.', 'سبحان ربي الأعلى'],
    ['tashahhud', 'التشهد الأول', 'في الصلاة الثلاثية والرباعية تجلس بعد الركعة الثانية مفترشاً، وتشير بسبّابتك اليمنى، وتقرأ التشهد ثم تقوم مكبّراً:', 'التحيات لله والصلوات والطيبات، السلام عليك أيها النبي ورحمة الله وبركاته، السلام علينا وعلى عباد الله الصالحين، أشهد أن لا إله إلا الله، وأشهد أن محمداً عبده ورسوله'],
    ['tashahhud', 'التشهد الأخير', 'في الركعة الأخيرة تجلس (متورّكاً في الثلاثية والرباعية)، وتقرأ التشهد ثم الصلاة الإبراهيمية، ثم تستعيذ من أربع وتدعو بما شئت:', 'اللهم صلّ على محمد وعلى آل محمد كما صليت على إبراهيم وعلى آل إبراهيم إنك حميد مجيد، اللهم بارك على محمد وعلى آل محمد كما باركت على إبراهيم وعلى آل إبراهيم إنك حميد مجيد'],
    ['tasleem', 'التسليم', 'تلتفت إلى اليمين قائلاً، ثم إلى اليسار كذلك، وبه تنتهي الصلاة:', 'السلام عليكم ورحمة الله']
  ];
  const RAKAT = [['الفجر', 2, 'جهرية'], ['الظهر', 4, 'سرية'], ['العصر', 4, 'سرية'], ['المغرب', 3, 'جهرية في الأوليين'], ['العشاء', 4, 'جهرية في الأوليين']];
  const WUDU = [
    ['النية والتسمية', 'تنوي الوضوء بقلبك، وتقول: «بسم الله».'],
    ['غسل الكفين', 'تغسل كفيك ثلاث مرات.'],
    ['المضمضة والاستنشاق', 'تتمضمض وتستنشق الماء ثم تستنثره، ثلاث مرات، من غرفة واحدة أو أكثر.'],
    ['غسل الوجه', 'تغسل وجهك ثلاثاً: طولاً من منابت شعر الرأس إلى أسفل الذقن، وعرضاً من الأذن إلى الأذن.'],
    ['غسل اليدين', 'تغسل يديك من أطراف الأصابع إلى المرفقين، اليمنى ثم اليسرى، ثلاثاً ثلاثاً، وتدخل المرفقين.'],
    ['مسح الرأس', 'تمسح رأسك مرة واحدة: تبدأ بمقدمه إلى قفاه، ثم تردّ يديك إلى المكان الذي بدأت منه.'],
    ['مسح الأذنين', 'تمسح أذنيك: تدخل السبّابتين في الأذنين، وتمسح ظاهرهما بالإبهامين.'],
    ['غسل الرجلين', 'تغسل رجليك إلى الكعبين، اليمنى ثم اليسرى، ثلاثاً، وتخلّل بين الأصابع.'],
    ['الدعاء بعده', '«أشهد أن لا إله إلا الله وحده لا شريك له، وأشهد أن محمداً عبده ورسوله» — رواه مسلم.']
  ];
  let slTab = 'pray';
  function renderSalah() {
    const head = `<div class="ex-head"><h2>${ic('mosque')} صفة الصلاة</h2><span class="sub">الصلاة والوضوء خطوة بخطوة كما وردت في السنة.</span></div>
      <div class="seg sl-tabs" id="slTabs"><button data-t="pray" class="${slTab === 'pray' ? 'on' : ''}">الصلاة</button><button data-t="wudu" class="${slTab === 'wudu' ? 'on' : ''}">الوضوء</button></div>`;
    if (slTab === 'wudu') {
      $('#salahRoot').innerHTML = head + `<div class="sl-list">${WUDU.map(([t, d], i) => `<div class="sl-step w"><div class="sl-n">${AR(i + 1)}</div><div class="sl-b"><b>${t}</b><p>${d}</p></div></div>`).join('')}</div>
        <div class="pr-card sl-note"><h3>${ic('info')} نواقض الوضوء</h3><p>ينتقض الوضوء بالخارج من السبيلين (البول والغائط والريح)، وبالنوم المستغرق، وبزوال العقل بإغماء ونحوه.</p><p class="muted">ومما اختلف فيه العلماء: مسّ الفرج باليد، وأكل لحم الإبل، ولمس المرأة.</p></div>`;
      return;
    }
    $('#salahRoot').innerHTML = head + `<div class="pr-card sl-show"><div class="sl-stage" id="slStage"></div><div class="sl-ctl"><button class="sl-btn" id="slPrev" title="السابق">${ic('chevron-right')}</button><div class="sl-cap" id="slCap"></div><button class="sl-btn" id="slPlay" title="تشغيل/إيقاف"></button><button class="sl-btn" id="slNext" title="التالي">${ic('chevron-left')}</button></div><div class="sl-dots" id="slDots"></div></div>
      <div class="sl-rakat">${RAKAT.map(([n, r, j]) => `<div><b>${n}</b><span>${AR(r)} ركعات</span><small>${j}</small></div>`).join('')}</div>
      <div class="sl-list">${PRAY.map(([f, t, d, z], i) => `<div class="sl-step"><div class="sl-pic">${pic(f)}</div><div class="sl-b"><div class="sl-n2">الخطوة ${AR(i + 1)}</div><b>${t}</b><p>${d}</p>${z ? `<div class="sl-z">${z}</div>` : ''}</div></div>`).join('')}</div>
      <p class="hint">هذه صفة الصلاة على المشهور من السنة، وفي بعض التفاصيل خلاف يسير بين المذاهب.</p>
      <p class="hint sl-credit">الصور: نورمحمد شمس — ويكيميديا كومنز، برخصة المشاع الإبداعي (CC BY-SA 4.0).</p>`;
    seqInit();
  }
  $('#salahRoot').addEventListener('click', (e) => {
    const b = e.target.closest('[data-t]'); if (b) { slTab = b.dataset.t; renderSalah(); return; }
    const d = e.target.closest('#slDots i'); if (d) { seqShow(+d.dataset.j); seqRun(); return; }
    if (e.target.closest('#slPlay')) { seqOn = !seqOn; seqRun(); return; }
    if (e.target.closest('#slNext')) { seqShow(seqI + 1); seqRun(); return; }
    if (e.target.closest('#slPrev')) { seqShow(seqI - 1); seqRun(); return; }
    if (e.target.closest('#slStage')) { seqOn = !seqOn; seqRun(); }
  });

  /* ---------- صلاة الاستخارة ---------- */
  const IST = (m) => `اللهم إني أستخيرك بعلمك، وأستقدرك بقدرتك، وأسألك من فضلك العظيم، فإنك تقدر ولا أقدر، وتعلم ولا أعلم، وأنت علّام الغيوب. اللهم إن كنت تعلم أن ${m} خيرٌ لي في ديني ومعاشي وعاقبة أمري — أو قال: عاجل أمري وآجله — فاقدُره لي ويسّره لي، ثم بارك لي فيه. وإن كنت تعلم أن ${m} شرٌّ لي في ديني ومعاشي وعاقبة أمري — أو قال: في عاجل أمري وآجله — فاصرفه عني واصرفني عنه، واقدُر لي الخير حيث كان، ثم أرضني به.`;
  function renderIst() {
    const m = store.get('istMatter', '');
    const ins = m ? `<mark>${m.replace(/</g, '&lt;')}</mark>` : '<mark>هذا الأمر</mark>';
    $('#istRoot').innerHTML = `<div class="ex-head"><h2>${ic('compass')} صلاة الاستخارة</h2><span class="sub">عن جابر رضي الله عنه: كان النبي ﷺ يعلّمنا الاستخارة في الأمور كلها كما يعلّمنا السورة من القرآن — رواه البخاري.</span></div>
      <div class="sl-list">${[
        ['الوضوء', 'تتوضأ وضوءك للصلاة.'],
        ['ركعتان', 'تصلي ركعتين من غير الفريضة، في غير أوقات النهي، تقرأ فيهما ما تيسّر.'],
        ['الدعاء', 'بعد الصلاة تدعو بدعاء الاستخارة، وتسمّي حاجتك في موضعها من الدعاء.'],
        ['المضيّ', 'تمضي في الأمر مع الأخذ بالأسباب واستشارة أهل الخبرة، فما يسّره الله فهو الخير.']
      ].map(([t, d], i) => `<div class="sl-step w"><div class="sl-n">${AR(i + 1)}</div><div class="sl-b"><b>${t}</b><p>${d}</p></div></div>`).join('')}</div>
      <div class="pr-card ist-card">
        <label class="ist-in">ما الأمر الذي تستخير فيه؟ <input id="istM" value="${m.replace(/"/g, '&quot;')}" placeholder="مثلاً: سفري إلى بغداد للعمل"></label>
        <div class="ist-dua" id="istDua">${IST(ins)}</div>
        <div class="md-btns"><button id="istCopy">${ic('copy')} نسخ الدعاء</button></div>
        <p class="hint">يُسمّى الأمر في الموضعين المظلّلين، كأن تقول: «اللهم إن كنت تعلم أن سفري إلى بغداد خيرٌ لي…».</p>
      </div>`;
    $('#istM').oninput = (e) => { store.set('istMatter', e.target.value.trim()); const v = e.target.value.trim(); $('#istDua').innerHTML = IST(v ? `<mark>${v.replace(/</g, '&lt;')}</mark>` : '<mark>هذا الأمر</mark>'); };
    $('#istCopy').onclick = () => { const t = IST(store.get('istMatter', '') || 'هذا الأمر'); try { navigator.clipboard.writeText(t); toast('نُسخ الدعاء'); } catch { toast('تعذّر النسخ'); } };
  }

  /* ---------- سجود السهو ---------- */
  const SAHW = [
    ['add', 'زدتُ في صلاتي', 'ركعة أو ركوعاً أو سجوداً زائداً سهواً', 'after', 'إن تذكّرت أثناء الزيادة رجعت فوراً. وتسجد للسهو بعد السلام.', 'صلّى النبي ﷺ الظهر خمساً، فلما أُخبر سجد سجدتين بعدما سلّم — متفق عليه.'],
    ['salam', 'سلّمتُ قبل أن تتم صلاتي', 'كأن سلّمت من ثلاث في الرباعية', 'after', 'إن تذكّرت قريباً تقوم فتأتي بما بقي من صلاتك، ثم تسلّم، ثم تسجد للسهو وتسلّم.', 'حديث ذي اليدين: سلّم النبي ﷺ من ركعتين فأتمّ صلاته ثم سجد بعد السلام — متفق عليه.'],
    ['wajib', 'نسيتُ التشهد الأول', 'أو واجباً آخر كتسبيح الركوع والسجود', 'before', 'إن تذكّرته قبل أن تستتم قائماً رجعت فجلست، وإن استتممت قائماً فلا ترجع، وتسجد للسهو قبل السلام.', 'قام النبي ﷺ من اثنتين ولم يجلس، فلما قضى صلاته سجد سجدتين قبل أن يسلّم — متفق عليه.'],
    ['rukn', 'نسيتُ ركناً', 'كالركوع أو إحدى السجدتين', 'after', 'إن تذكّرته قبل أن تصل إلى موضعه من الركعة التالية رجعت فأتيت به وبما بعده. وإن وصلت إلى موضعه بطلت الركعة التي تركته منها وقامت التي بعدها مقامها. وتسجد للسهو بعد السلام.', 'على تفصيل الحنابلة ومن وافقهم.'],
    ['doubt1', 'شككتُ في عدد الركعات ولم يترجّح شيء', 'لا تدري: أثلاثاً صلّيت أم أربعاً', 'before', 'تبني على الأقل لأنه المتيقَّن، فتأتي بركعة، ثم تسجد للسهو قبل السلام.', 'إذا شكّ أحدكم في صلاته فلم يدر كم صلّى… فليطرح الشك وليبنِ على ما استيقن، ثم يسجد سجدتين قبل أن يسلّم — رواه مسلم.'],
    ['doubt2', 'شككتُ وترجّح عندي أحد الأمرين', 'يغلب على ظنك أنك صليت أربعاً مثلاً', 'after', 'تعمل بما ترجّح عندك وتتمّ صلاتك عليه، ثم تسجد للسهو بعد السلام.', 'فليتحرَّ الصواب فليتمّ عليه، ثم ليسلّم، ثم يسجد سجدتين — متفق عليه.'],
    ['many', 'الشكّ يتكرّر معي كثيراً', 'في أغلب صلواتي', 'none', 'كثرة الشك من الوسوسة؛ لا تلتفت إليها ولا تسجد لها، وأكمل صلاتك على ما ظهر لك.', ''],
    ['after', 'شككتُ بعد أن سلّمت', 'انتهت الصلاة ثم جاءني الشك', 'none', 'لا تلتفت إلى الشك بعد الفراغ من الصلاة، إلا أن تتيقّن النقص.', '']
  ];
  let sahwCur = null;
  function renderSahw() {
    const W = { before: ['قبل السلام', 'b'], after: ['بعد السلام', 'a'], none: ['لا سجود', 'n'] };
    const x = sahwCur && SAHW.find((s) => s[0] === sahwCur);
    $('#sahwRoot').innerHTML = `<div class="ex-head"><h2>${ic('refresh-cw')} سجود السهو</h2><span class="sub">ماذا حدث في صلاتك؟ اختر الحالة لتعرف ما تفعل.</span></div>
      <div class="sh-grid">${SAHW.map(([k, t, d, w]) => `<button class="sh-c ${sahwCur === k ? 'on' : ''}" data-sh="${k}"><b>${t}</b><small>${d}</small><span class="sh-w ${W[w][1]}">${W[w][0]}</span></button>`).join('')}</div>
      ${x ? `<div class="pr-card sh-ans"><div class="sh-w big ${W[x[3]][1]}">${W[x[3]][0]}</div><h3>${x[1]}</h3><p>${x[4]}</p>${x[5] ? `<p class="sh-dl">${ic('book-open-text')} ${x[5]}</p>` : ''}</div>` : ''}
      <div class="pr-card sl-note"><h3>${ic('info')} صفة سجود السهو</h3><p>سجدتان كسجود الصلاة، تكبّر عند كل سجدة وعند الرفع منها، وتقول فيهما ما تقول في سجود الصلاة. فإن كان بعد السلام سلّمت بعدهما مرة أخرى.</p>
        <p class="muted">التفصيل بين ما قبل السلام وما بعده هو قول الحنابلة ومن وافقهم. وعند الحنفية يكون السجود كله بعد السلام، وعند الشافعية كله قبله، وعند المالكية ما كان عن نقص فقبله وما كان عن زيادة فبعده، والأمر في ذلك واسع.</p></div>`;
  }
  $('#sahwRoot').addEventListener('click', (e) => { const b = e.target.closest('[data-sh]'); if (b) { sahwCur = b.dataset.sh; renderSahw(); setTimeout(() => $('#sahwRoot .sh-ans')?.scrollIntoView({ behavior: 'smooth', block: 'nearest' }), 50); } });

  /* ---------- مشاركة التطبيق برمز QR ---------- */
  const APP_URL = 'https://github.com/ayman-97/quran-kareem-app/releases/latest/download/QuranKareem.apk';
  window.openShareApp = () => {
    let svg = '';
    try { const q = qrcode(0, 'M'); q.addData(APP_URL); q.make(); svg = q.createSvgTag({ cellSize: 6, margin: 2, scalable: true }); } catch {}
    let o = $('#qrOverlay');
    if (!o) { o = document.createElement('div'); o.className = 'overlay'; o.id = 'qrOverlay'; document.body.appendChild(o); }
    o.classList.remove('hidden');
    o.innerHTML = `<div class="dialog qr-dlg"><div class="sd-head"><h2>شارك تطبيق القرآن الكريم</h2><button id="qrX">✕</button></div>
      <p>يمسح صديقك هذا الرمز بكاميرا هاتفه، فيُنزَّل التطبيق مباشرة (لأجهزة أندرويد).</p>
      <div class="qr-box">${svg}</div>
      <div class="qr-url" dir="ltr">${APP_URL}</div>
      <div class="row"><button class="primary" id="qrShare">${ic('share-2')} مشاركة الرابط</button><button id="qrCopy">${ic('copy')} نسخ الرابط</button></div></div>`;
    $('#qrX').onclick = () => o.classList.add('hidden');
    o.onclick = (e) => { if (e.target === o) o.classList.add('hidden'); };
    $('#qrCopy').onclick = () => { try { navigator.clipboard.writeText(APP_URL); toast('نُسخ الرابط'); } catch {} };
    $('#qrShare').onclick = async () => {
      const text = 'تطبيق القرآن الكريم: مصحف وتفسير وتلاوات وحفظ وأذكار ومواقيت الصلاة\n' + APP_URL;
      const Sh = window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.Share;
      try { if (Sh && window.IS_NATIVE) await Sh.share({ title: 'تطبيق القرآن الكريم', text }); else if (navigator.share) await navigator.share({ title: 'تطبيق القرآن الكريم', text }); else { navigator.clipboard.writeText(text); toast('نُسخت رسالة المشاركة'); } } catch {}
    };
  };

  document.addEventListener('viewshown', (e) => {
    if (e.detail === 'salah') renderSalah();
    if (e.detail === 'istikhara') renderIst();
    if (e.detail === 'sahw') renderSahw();
    if (e.detail === 'settings') setTimeout(() => {
      const root = $('#view-settings .settings') || $('#view-settings > div'); if (!root || $('#shareSec')) return;
      const sec = document.createElement('div'); sec.className = 'set-sec'; sec.id = 'shareSec';
      sec.innerHTML = `<h3>${ic('share-2')} شارك التطبيق</h3><div class="set-row"><div class="lb"><b>رمز QR لتنزيل تطبيق الهاتف</b><span>يمسحه صديقك فيصل إلى رابط التنزيل</span></div><button id="shareApp">${ic('share-2')} عرض الرمز</button></div>`;
      root.appendChild(sec); $('#shareApp').onclick = openShareApp;
    }, 80);
  });
})();
