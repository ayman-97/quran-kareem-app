'use strict';
/* صفة الصلاة والوضوء · صلاة الاستخارة · سجود السهو · مشاركة التطبيق */
(function () {
  /* ---------- صور أوضاع الصلاة (صور واقعية، منظر جانبي) ---------- */
  const IMG = { qiyam: 'qiyam', takbir: 'takbir', itidal: 'qiyam', sujud: 'sujud', jalsa: 'tashahhud', tashahhud: 'tashahhud', tasleem: 'tasleem' };
  /* الركوع مرسوم بنفس ألوان الصور إلى أن تتوفر صورة صحيحة له */
  const RUKU = `<svg viewBox="0 0 100 100" class="sl-fig" preserveAspectRatio="xMidYMid slice"><defs><linearGradient id="slW" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f1ece3"/><stop offset="1" stop-color="#e4ddcf"/></linearGradient><linearGradient id="slR" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#e9e7e2"/></linearGradient><linearGradient id="slL" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#f4f3ef"/><stop offset=".6" stop-color="#ffffff"/><stop offset="1" stop-color="#e2e0da"/></linearGradient><filter id="slS" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="1.2"/></filter></defs><rect width="100" height="100" fill="url(#slW)"/><rect y="86.5" width="100" height="13.5" fill="#a47d59"/><rect x="10" y="84.6" width="76" height="5.4" rx=".8" fill="#1f5b3d"/><ellipse cx="64" cy="85.5" rx="13" ry="1.6" fill="#0d2e1f" opacity=".35" filter="url(#slS)"/><path d="M57.5 43 Q58.5 64 56.8 83.2 L74.8 83.6 Q74 63 74.6 42 Z" fill="url(#slL)" stroke="#cdc8bd" stroke-width=".45"/><path d="M65 83 L65.6 60" stroke="#d9d5cc" stroke-width=".5" fill="none"/><path d="M75 36.5 Q78 44 74.2 49.5 Q60 51.2 34 50.6 Q30.5 46 31.5 40.4 Q50 35.6 75 36.5 Z" fill="url(#slR)" stroke="#cdc8bd" stroke-width=".45"/><path d="M35.5 47.5 Q38 45.4 41 46.2 L62.6 64.6 Q61.4 68 58.6 67.4 Z" fill="#f7f6f2" stroke="#cdc8bd" stroke-width=".45"/><path d="M57 66 Q60.5 63.6 63.6 66.2 Q63.2 69.4 59.6 69.6 Q57 68.8 57 66 Z" fill="#c79a76"/><path d="M53.6 84.4 Q57 82.6 61.8 83.4 Q63 85.2 61 85.8 L54 85.8 Z" fill="#c69874"/><path d="M63.4 84.6 Q67 83 71.8 83.8 Q73 85.6 71 86.2 L64 86.2 Z" fill="#bd8d68"/><path d="M33 41.4 Q32 46 33.6 49.6" stroke="#e5e2db" stroke-width="1.4" fill="none"/><ellipse cx="26.2" cy="46" rx="5.6" ry="5.2" fill="#c99b77"/><path d="M22.4 49.4 Q25.6 53.6 30.4 50.6 Q30.6 47.8 28.2 48.2 Q25 49.6 22.4 49.4 Z" fill="#2a201a"/><path d="M21 44.2 Q22.6 39.6 27.6 40.6 L25.6 46.6 Z" fill="#fbfbfa" stroke="#d3cdc1" stroke-width=".4"/><path d="M28.6 43.4 Q30.4 43.6 31.4 45" stroke="#2a201a" stroke-width=".8" fill="none"/></svg>`;
  const pic = (k) => k === 'ruku' ? RUKU : `<img src="img/salah/${IMG[k]}.webp" alt="" loading="lazy" draggable="false">`;
  /* مشهد الركعة المتحرك */
  const SEQ = [['qiyam', 'القيام', 'النية واستقبال القبلة'], ['takbir', 'تكبيرة الإحرام', 'الله أكبر'], ['qiyam', 'القيام والقراءة', 'الفاتحة وما تيسّر'], ['ruku', 'الركوع', 'سبحان ربي العظيم'], ['itidal', 'الرفع من الركوع', 'سمع الله لمن حمده'], ['sujud', 'السجود', 'سبحان ربي الأعلى'], ['jalsa', 'الجلوس بين السجدتين', 'ربّ اغفر لي'], ['sujud', 'السجدة الثانية', 'سبحان ربي الأعلى'], ['tashahhud', 'التشهد', 'التحيات لله…'], ['tasleem', 'التسليم', 'السلام عليكم ورحمة الله']];
  let seqI = 0, seqT = null, seqOn = true;
  function seqShow(i) {
    const st = $('#slStage'); if (!st) { clearInterval(seqT); seqT = null; return; }
    seqI = (i + SEQ.length) % SEQ.length;
    const [k, t, z] = SEQ[seqI];
    const old = st.querySelector('.sl-fr.on');
    const fr = document.createElement('div'); fr.className = 'sl-fr'; fr.innerHTML = pic(k); st.appendChild(fr);
    requestAnimationFrame(() => requestAnimationFrame(() => fr.classList.add('on')));
    if (old) { old.classList.remove('on'); setTimeout(() => old.remove(), 900); }
    $('#slCap').innerHTML = `<b>${t}</b><span>${z}</span>`;
    $('#slDots').innerHTML = SEQ.map((_, j) => `<i class="${j === seqI ? 'on' : ''}" data-j="${j}"></i>`).join('');
  }
  function seqRun() {
    clearInterval(seqT); seqT = null;
    $('#slPlay') && ($('#slPlay').innerHTML = ic(seqOn ? 'pause' : 'play'));
    if (seqOn) seqT = setInterval(() => { const st = $('#slStage'); if (!st || !st.offsetParent) { clearInterval(seqT); seqT = null; return; } if (!document.hidden) seqShow(seqI + 1); }, 2600);
  }
  const PRAY = [
    ['qiyam', 'النية واستقبال القبلة', 'تقف مستقبلاً القبلة، وتنوي بقلبك الصلاة التي تريدها، كالظهر أو العصر. ولا يُشرع التلفّظ بالنية.', ''],
    ['takbir', 'تكبيرة الإحرام', 'ترفع يديك حذو منكبيك أو إلى فروع أذنيك، وتقول:', 'الله أكبر'],
    ['qiyam', 'القيام والقراءة', 'تضع يدك اليمنى على اليسرى على صدرك، وتنظر إلى موضع سجودك، وتقرأ دعاء الاستفتاح، ثم تستعيذ وتبسمل وتقرأ الفاتحة، ثم ما تيسّر من القرآن في الركعتين الأوليين.', 'سبحانك اللهم وبحمدك، وتبارك اسمك، وتعالى جدّك، ولا إله غيرك'],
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
      <p class="hint">هذه صفة الصلاة على المشهور من السنة، وفي بعض التفاصيل خلاف يسير بين المذاهب.</p>`;
    seqShow(seqI); seqRun();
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
