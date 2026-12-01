'use strict';
/* صفة الصلاة والوضوء · صلاة الاستخارة · سجود السهو · مشاركة التطبيق */
(function () {
  /* ---------- شخص متحرك يؤدي أوضاع الصلاة (منظر جانبي، الوجه نحو القبلة) ---------- */
  const J = ['H', 'N', 'S', 'E', 'W', 'X', 'P', 'K', 'F', 'T'];
  const BASE = { H: [60, 19], N: [60, 30], S: [60, 33], E: [62, 51], W: [62, 68], X: [62, 68], P: [60, 69], K: [60, 88], F: [60, 107], T: [69, 108], turn: 0 };
  const mk = (o) => Object.assign({}, BASE, o);
  const POSE = {
    stand: mk({}),
    qiyam: mk({ E: [61, 50], W: [69, 45], X: [69, 45] }),
    takbir: mk({ E: [70, 36], W: [70, 21], X: [70, 21] }),
    ruku: mk({ H: [96, 62], N: [86, 65], S: [84, 65], E: [70, 76], W: [57, 87], X: [57, 87], P: [52, 66], K: [54, 87], F: [52, 107], T: [61, 108] }),
    kneel: mk({ H: [66, 48], N: [63, 58], S: [63, 60], E: [70, 74], W: [78, 92], X: [78, 92], P: [56, 88], K: [66, 106], F: [44, 106], T: [39, 108] }),
    sujud: mk({ H: [89, 99], N: [78, 93], S: [77, 93], E: [70, 102], W: [83, 107], X: [83, 107], P: [48, 78], K: [55, 106], F: [37, 104], T: [33, 108] }),
    jalsa: mk({ H: [53, 51], N: [52, 61], S: [52, 64], E: [57, 83], W: [72, 96], X: [72, 96], P: [50, 98], K: [77, 102], F: [50, 107], T: [43, 108] })
  };
  POSE.tash = Object.assign({}, POSE.jalsa, { W: [73, 95], X: [80, 89] });
  POSE.tR = Object.assign({}, POSE.jalsa, { turn: 1 });
  POSE.tL = Object.assign({}, POSE.jalsa, { turn: -1 });
  // مشاهد كل خطوة: [الوضع، مدة الانتقال، مدة الثبات]
  const CLIP = {
    niyyah: [['stand', 500, 900], ['qiyam', 700, 1600]],
    takbir: [['qiyam', 500, 600], ['takbir', 600, 1200], ['qiyam', 600, 900]],
    qiyam: [['qiyam', 400, 2600]],
    ruku: [['stand', 500, 500], ['takbir', 500, 400], ['ruku', 900, 1700]],
    itidal: [['ruku', 400, 700], ['takbir', 900, 400], ['stand', 600, 1400]],
    sujud: [['stand', 400, 600], ['kneel', 800, 100], ['sujud', 700, 1700]],
    jalsa: [['sujud', 400, 700], ['jalsa', 900, 1600]],
    sujud2: [['jalsa', 400, 700], ['sujud', 900, 1600]],
    tash: [['sujud', 400, 600], ['jalsa', 900, 500], ['tash', 500, 1800]],
    tasleem: [['tash', 400, 600], ['tR', 700, 1100], ['jalsa', 500, 200], ['tL', 700, 1100], ['jalsa', 500, 600]]
  };
  const STEP_CLIP = ['niyyah', 'takbir', 'qiyam', 'ruku', 'itidal', 'sujud', 'jalsa', 'sujud2', 'tash', 'tash', 'tasleem'];
  const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
  const lerpPose = (a, b, t) => { const o = { turn: a.turn + (b.turn - a.turn) * t }; for (const k of J) o[k] = [a[k][0] + (b[k][0] - a[k][0]) * t, a[k][1] + (b[k][1] - a[k][1]) * t]; return o; };
  function figSvg(cls) {
    return `<svg viewBox="0 0 120 120" class="sl-fig ${cls || ''}" preserveAspectRatio="xMidYMid meet">
      <defs><linearGradient id="slBg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f4efe4"/><stop offset="1" stop-color="#e6dcc6"/></linearGradient></defs>
      <rect width="120" height="120" fill="url(#slBg)"/>
      <g opacity=".22" stroke="#c9a24b" fill="none"><path d="M86 12 a14 14 0 0 1 28 0 v26 h-28z"/></g>
      <rect x="104" y="92" width="11" height="11" rx="1" fill="#2b2b2b"/><rect x="104" y="94.5" width="11" height="1.6" fill="#c9a24b"/>
      <rect x="18" y="108" width="84" height="5" rx="1.5" fill="#1f5b3d"/><rect x="18" y="113" width="84" height="7" fill="#a47d59" opacity=".35"/>
      <g class="fg" fill="none" stroke="#14533f" stroke-width="6.5" stroke-linecap="round" stroke-linejoin="round">
        <path data-b="leg"/><path data-b="body" stroke-width="8"/><path data-b="arm" stroke="#2f8a6b" stroke-width="4.6"/><path data-b="fing" stroke="#2f8a6b" stroke-width="2.6"/>
      </g>
      <circle data-b="head" r="8.6" fill="#14533f"/><g data-b="eyes" fill="#f4efe4"></g>
    </svg>`;
  }
  function draw(svg, p) {
    const q = (k) => p[k][0].toFixed(1) + ' ' + p[k][1].toFixed(1);
    svg.querySelector('[data-b=leg]').setAttribute('d', `M${q('P')} L${q('K')} L${q('F')} L${q('T')}`);
    svg.querySelector('[data-b=body]').setAttribute('d', `M${q('N')} L${q('P')}`);
    svg.querySelector('[data-b=arm]').setAttribute('d', `M${q('S')} L${q('E')} L${q('W')}`);
    const fx = p.X[0] - p.W[0], fy = p.X[1] - p.W[1];
    svg.querySelector('[data-b=fing]').setAttribute('d', Math.hypot(fx, fy) > 1 ? `M${q('W')} L${q('X')}` : '');
    const h = svg.querySelector('[data-b=head]'); h.setAttribute('cx', p.H[0]); h.setAttribute('cy', p.H[1]);
    // العينان: جانبي، أو نحو الناظر (التفات يمين)، أو بعيداً (التفات يسار)
    const dx = p.H[0] - p.N[0], dy = p.H[1] - p.N[1], L = Math.hypot(dx, dy) || 1, ux = dx / L, uy = dy / L;
    let eyes = '';
    if (p.turn > 0.5) eyes = `<circle cx="${p.H[0] - 2.8}" cy="${p.H[1] - 1}" r="1.3"/><circle cx="${p.H[0] + 2.8}" cy="${p.H[1] - 1}" r="1.3"/>`;
    else if (p.turn > -0.5) eyes = `<circle cx="${p.H[0] + 4.4 * -uy + 1.5 * ux}" cy="${p.H[1] + 4.4 * ux + 1.5 * uy}" r="1.3"/>`;
    svg.querySelector('[data-b=eyes]').innerHTML = eyes;
  }
  /* محرّك الحركة: إطار واحد لكل الرسوم الظاهرة */
  const ANIMS = new Set();
  function Anim(svg, frames, o) {
    const a = { svg, frames, i: 0, t0: performance.now(), from: POSE[frames[0][0]], cur: POSE[frames[0][0]], paused: false, visible: true, loop: true, onFrame: null, ...o };
    a.goto = (i) => { a.from = a.cur; a.i = (i + a.frames.length) % a.frames.length; a.t0 = performance.now(); a.onFrame && a.onFrame(a.i); };
    a.tick = (now) => {
      const [pk, mv, hold] = a.frames[a.i], to = POSE[pk], el = now - a.t0;
      a.cur = el < mv ? lerpPose(a.from, to, ease(el / mv)) : to;
      draw(a.svg, a.cur);
      if (el >= mv + hold) { if (a.i + 1 < a.frames.length || a.loop) a.goto(a.i + 1); }
    };
    draw(svg, a.cur); ANIMS.add(a);
    if ('IntersectionObserver' in window) new IntersectionObserver((es) => es.forEach((e) => { a.visible = e.isIntersecting; if (a.visible) { a.t0 = performance.now() - 1; } })).observe(svg);
    return a;
  }
  let rafOn = false;
  function loop(now) {
    let any = false;
    ANIMS.forEach((a) => { if (!a.svg.isConnected) { ANIMS.delete(a); return; } if (!a.paused && a.visible && !document.hidden && a.svg.parentElement && a.svg.parentElement.offsetParent) { a.tick(now); any = true; } });
    if (ANIMS.size) requestAnimationFrame(loop); else rafOn = false;
  }
  const startLoop = () => { if (!rafOn) { rafOn = true; requestAnimationFrame(loop); } };
  const pic = () => figSvg();
  /* مشهد الركعة كاملة */
  const SEQ = [['niyyah', 'القيام', 'النية واستقبال القبلة'], ['takbir', 'تكبيرة الإحرام', 'الله أكبر'], ['qiyam', 'القيام والقراءة', 'الفاتحة وما تيسّر'], ['ruku', 'الركوع', 'سبحان ربي العظيم'], ['itidal', 'الرفع من الركوع', 'سمع الله لمن حمده'], ['sujud', 'السجود', 'سبحان ربي الأعلى'], ['jalsa', 'الجلوس بين السجدتين', 'ربّ اغفر لي'], ['sujud2', 'السجدة الثانية', 'سبحان ربي الأعلى'], ['tash', 'التشهد', 'التحيات لله…'], ['tasleem', 'التسليم', 'السلام عليكم ورحمة الله']];
  const SEQ_FRAMES = [], SEQ_START = [];
  SEQ.forEach(([c], j) => { SEQ_START.push(SEQ_FRAMES.length); CLIP[c].forEach((f) => SEQ_FRAMES.push([...f, j])); });
  let seqI = 0, seqOn = true, seqA = null;
  function seqCap(j) {
    if (j === seqI && $('#slCap').innerHTML) return;
    seqI = j; const [, t, z] = SEQ[j];
    $('#slCap').innerHTML = `<b>${t}</b><span>${z}</span>`;
    $('#slDots').innerHTML = SEQ.map((_, k) => `<i class="${k === j ? 'on' : ''}" data-j="${k}"></i>`).join('');
  }
  function seqShow(j) {
    if (!seqA) return; j = (j + SEQ.length) % SEQ.length; seqA.goto(SEQ_START[j]); seqCap(j);
  }
  function seqRun() {
    $('#slPlay') && ($('#slPlay').innerHTML = ic(seqOn ? 'pause' : 'play'));
    if (seqA) seqA.paused = !seqOn;
  }
  function seqInit() {
    const st = $('#slStage'); if (!st) return;
    st.innerHTML = figSvg('big'); seqA = Anim(st.querySelector('svg'), SEQ_FRAMES, { onFrame: (i) => seqCap(SEQ_FRAMES[i][3]) });
    seqCap(0); seqA.paused = !seqOn; seqRun(); startLoop();
  }
  function cardsInit() {
    $$('#salahRoot .sl-step .sl-pic').forEach((el, i) => { const svg = el.querySelector('svg'); if (svg) Anim(svg, CLIP[STEP_CLIP[i]] || CLIP.qiyam); });
    startLoop();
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
    seqInit(); cardsInit();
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
