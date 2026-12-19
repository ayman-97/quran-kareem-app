/* قوالب عرض فيديو الآيات (مستوحاة من أسلوب «الفكرة المرئية الواحدة»):
   - sent: الجمل المرقّمة: الآية مقسّمة إلى جمل حسب الوقوف، رقم كبير داخل قوس، والجملة الجارية في بطاقة
   - evo: الرمز المتطوّر: رمز من ذرات في المنتصف يتحوّل مع الكلمات المفتاحية، وشريط مراحل ومقياس جانبي
   وأنماط الألوان الثلاثة (ليلي، ورقي، ترابي)، والعنوان الافتتاحي لكل الأنماط. */
(function () {
  'use strict';
  const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
  const ease = (p) => p * p * (3 - 2 * p);
  const mix = (a, b, p) => a + (b - a) * p;
  const hx = (h) => { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; };
  const mixC = (a, b, p) => { const A = hx(a), B = hx(b); return `rgb(${Math.round(mix(A[0], B[0], p))},${Math.round(mix(A[1], B[1], p))},${Math.round(mix(A[2], B[2], p))})`; };
  function rnd(seed) { let s = seed >>> 0; return () => { s = (s + 0x6d2b79f5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

  /* ———— أنماط الألوان ———— */
  const PAL = {
    night: { name: 'ليلي ذهبي', bg: ['#081128', '#0f1f45', '#152a57'], panel: '#0e2150', card: '#f7f0dd', ink: '#1d2a44', on: '#ffffff', gold: '#e8c56a', gold2: '#b98a2c', muted: '#93a4c8', soft: 'rgba(255,255,255,.08)', glow: true },
    paper: { name: 'ورقي كريمي', bg: ['#f8f2e2', '#f3ead3', '#efe3c6'], panel: '#1f5b44', card: '#ffffff', ink: '#1f3a2e', on: '#1f3a2e', gold: '#b88a2e', gold2: '#8a6418', muted: '#8a7d62', soft: 'rgba(31,91,68,.08)', glow: false },
    ramadan: { name: 'رمضاني', bg: ['#0f0a28', '#22134a', '#35205e'], panel: '#2a1650', card: '#f8f0dc', ink: '#2a1650', on: '#ffffff', gold: '#f3c969', gold2: '#b88a2e', muted: '#b9a9dc', soft: 'rgba(255,255,255,.08)', glow: true, deco: 'lantern' },
    eid: { name: 'العيد', bg: ['#04221f', '#083a36', '#0e534b'], panel: '#0b4a43', card: '#fbf6e6', ink: '#0b3b36', on: '#ffffff', gold: '#f6d27a', gold2: '#c39a33', muted: '#a8d6cc', soft: 'rgba(255,255,255,.08)', glow: true, deco: 'eid' },
    earth: { name: 'طبيعي ترابي', bg: ['#8fbfe0', '#cfe2ec', '#efe6d0'], panel: '#3b2a1e', card: 'rgba(28,20,14,.72)', ink: '#fff7e6', on: '#ffffff', gold: '#f2c14e', gold2: '#c9962f', muted: '#e9dcc3', soft: 'rgba(0,0,0,.12)', glow: false, earth: true },
  };

  /* ———— المناسبة حسب التاريخ الهجري (أم القرى): رمضان، وعيد الفطر، ويوم عرفة وعيد الأضحى ———— */
  function occasion(d) {
    try {
      const p = new Intl.DateTimeFormat('en-u-ca-islamic-umalqura-nu-latn', { month: 'numeric', day: 'numeric' }).formatToParts(d || new Date());
      const m = +p.find((x) => x.type === 'month').value, dd = +p.find((x) => x.type === 'day').value;
      if (m === 9) return 'ramadan';
      if ((m === 10 && dd <= 3) || (m === 12 && dd >= 9 && dd <= 13)) return 'eid';
    } catch {}
    return null;
  }

  /* ———— أسماء الله الحسنى الواردة في الآيات ومعانيها المختصرة ———— */
  const NAMES = [
    ['رحمن', 'الرحمن', 'ذو الرحمة الواسعة التي وسعت كل شيء'], ['رحيم', 'الرحيم', 'الرحيم بعباده المؤمنين'], ['ملك', 'الملك', 'المالك لكل شيء المتصرف فيه'], ['قدوس', 'القدوس', 'المنزّه عن كل نقص'],
    ['سلام', 'السلام', 'السالم من كل عيب'], ['مهيمن', 'المهيمن', 'الرقيب الحافظ لكل شيء'], ['عزيز', 'العزيز', 'الغالب الذي لا يُغلب'], ['جبار', 'الجبار', 'القاهر الذي يجبر الكسير'],
    ['متكبر', 'المتكبر', 'المتعالي عن صفات الخلق'], ['خالق', 'الخالق', 'موجد الأشياء بعد عدمها'], ['باري', 'البارئ', 'المبدع للخلق على غير مثال'], ['مصور', 'المصوّر', 'الذي صوّر الخلق على صور مختلفة'],
    ['غفور', 'الغفور', 'كثير المغفرة لعباده'], ['غفار', 'الغفّار', 'الذي يغفر الذنوب مرة بعد مرة'], ['قهار', 'القهّار', 'الغالب لكل شيء'], ['وهاب', 'الوهّاب', 'كثير العطاء بلا عوض'],
    ['رزاق', 'الرزّاق', 'المتكفّل بأرزاق الخلق'], ['فتاح', 'الفتّاح', 'الذي يفتح أبواب الرحمة ويحكم بالحق'], ['عليم', 'العليم', 'المحيط علمه بكل شيء'], ['سميع', 'السميع', 'الذي يسمع كل صوت'],
    ['بصير', 'البصير', 'الذي يرى كل شيء'], ['حكيم', 'الحكيم', 'الذي يضع الأشياء في مواضعها'], ['لطيف', 'اللطيف', 'العالم بدقائق الأمور، الرفيق بعباده'], ['خبير', 'الخبير', 'العالم ببواطن الأمور'],
    ['حليم', 'الحليم', 'الذي لا يعجل بالعقوبة'], ['عظيم', 'العظيم', 'ذو العظمة والجلال'], ['كريم', 'الكريم', 'كثير الخير والعطاء'], ['ودود', 'الودود', 'المحبّ لعباده الصالحين'],
    ['مجيد', 'المجيد', 'الواسع الكرم والشرف'], ['حميد', 'الحميد', 'المحمود في كل أفعاله'], ['وكيل', 'الوكيل', 'الكافي المتولي أمور عباده'], ['قوي', 'القوي', 'التام القوة'],
    ['متين', 'المتين', 'الشديد القوة'], ['ولي', 'الولي', 'الناصر المتولي أمر المؤمنين'], ['قيوم', 'القيوم', 'القائم بنفسه، المقيم لغيره'], ['صمد', 'الصمد', 'الذي تقصده الخلائق في حاجاتها'],
    ['قدير', 'القدير', 'التام القدرة على كل شيء'], ['تواب', 'التوّاب', 'الذي يقبل التوبة عن عباده'], ['رءوف', 'الرؤوف', 'شديد الرأفة بعباده'], ['غني', 'الغني', 'المستغني عن كل أحد'],
    ['شكور', 'الشكور', 'الذي يثيب على القليل بالكثير'], ['علي', 'العلي', 'العالي فوق خلقه'], ['حفيظ', 'الحفيظ', 'الحافظ لكل شيء'], ['رقيب', 'الرقيب', 'المطّلع على كل شيء'],
    ['قريب', 'القريب', 'القريب من عباده بعلمه وإجابته'], ['مجيب', 'المجيب', 'الذي يجيب دعاء الداعين'], ['واسع', 'الواسع', 'الواسع العطاء والعلم'], ['شهيد', 'الشهيد', 'الحاضر الذي لا يغيب عنه شيء'],
    ['حسيب', 'الحسيب', 'الكافي المحاسب لعباده'], ['احد', 'الأحد', 'المتفرّد بكماله'], ['واحد', 'الواحد', 'الذي لا شريك له'],
  ];
  // تُقبل الصيغ: الاسم، وبـ«ال»، وبتنوين الفتح (عليماً)، وبعد حروف العطف والجر
  function nameOf(w, hit) { for (const n of NAMES) if (hit(w, '=' + n[0]) || hit(w, '=' + n[0] + 'ا') || hit(w, '=ال' + n[0])) return n; return null; }

  /* ———— المعجم الكلمات المفتاحية للرمز المتطوّر ———— */
  // [جذر, الرمز, اللون, قيمة المقياس (اختياري), معنى قصير]
  const LEX = [
    ['سلاله', 'swirl', '#c8a27a', null, 'خلاصةٌ استُلّت من الطين', 1], ['=طين', 'swirl', '#a57a52', null, 'ترابٌ مخلوطٌ بماء', 1], ['تراب', 'swirl', '#b08860', null, 'أصل الخلق', 1],
    ['نطفه', 'drop', '#f3f0ea', null, 'قطرةٌ من ماء', 1], ['علقه', 'crescent', '#c0303c', null, 'دمٌ جامدٌ عالق', 1], ['مضغه', 'lump', '#c76a5c', null, 'قطعةُ لحمٍ بقدر ما يُمضغ', 1],
    ['=العظام', 'bones', '#eee3cc', null, 'تكوّن الهيكل', 1], ['=عظاما', 'bones', '#eee3cc', null, 'تكوّن الهيكل', 1], ['=لحما', 'ring', '#cf7f6c', null, 'كُسيت العظام لحماً', 1], ['~خلقااخر', 'burst', '#ffd98a', null, 'نُفخت فيه الروح', 1],
    ['=ضعف', 'seed', '#8fbf6a', 0.18, 'ضعف الطفولة', 1], ['=قوه', 'tree', '#3f9b4a', 1, 'قوة الشباب', 1], ['=ضعفا', 'treeW', '#ece6da', 0.35, 'ضعف الكِبَر', 1], ['شيبه', 'treeW', '#ece6da', 0.3, 'الشيب', 1],
    ['شمس', 'sun', '#ffcf5a', null, 'الشمس'], ['=الضحي', 'sun', '#ffd77a', null, 'وقت الضحى'], ['=الضحا', 'sun', '#ffd77a', null, 'وقت الضحى'], ['نهار', 'sun', '#ffd77a', null, 'النهار'],
    ['قمر', 'moon', '#f3e6b8', null, 'القمر'], ['=ليل', 'moon', '#dfe6ff', null, 'الليل'], ['=الليل', 'moon', '#dfe6ff', null, 'الليل'], ['نجم', 'star', '#fff1b8', null, 'النجم'], ['نجوم', 'star', '#fff1b8', null, 'النجوم'], ['كواكب', 'star', '#fff1b8', null, 'الكواكب'],
    ['=ماء', 'drop', '#8fd0f0', null, 'الماء'], ['=ماءا', 'drop', '#8fd0f0', null, 'الماء'], ['مطر', 'drop', '#8fd0f0', null, 'المطر'], ['سحاب', 'cloud', '#e3ebf3', null, 'السحاب'],
    ['جبال', 'mountain', '#c2a37f', null, 'الجبال'], ['=جبل', 'mountain', '#c2a37f', null, 'الجبل'], ['بحر', 'wave', '#5fb4d9', null, 'البحر'], ['موج', 'wave', '#5fb4d9', null, 'الموج'],
    ['شجر', 'tree', '#4caf50', null, 'الشجر'], ['نخل', 'tree', '#4f9a3e', null, 'النخل'], ['=جنات', 'tree', '#4caf50', null, 'الجنات'], ['=الجنه', 'tree', '#4caf50', null, 'الجنة'],
    ['سنابل', 'grain', '#e8c35a', null, 'السنابل'], ['سنبله', 'grain', '#e8c35a', null, 'السنبلة'], ['=حبه', 'grain', '#e8c35a', null, 'الحبّة'],
    ['=نور', 'burst', '#ffe7a6', null, 'النور'], ['=النور', 'burst', '#ffe7a6', null, 'النور'], ['مصباح', 'lamp', '#ffd98a', null, 'المصباح'], ['ظلمات', 'ring', '#5b6a8e', null, 'الظلمات'],
    ['كتاب', 'book', '#e6d3a3', null, 'الكتاب'], ['=القران', 'book', '#e6d3a3', null, 'القرآن'], ['ميزان', 'scale', '#e8c56a', null, 'الميزان'], ['موازين', 'scale', '#e8c56a', null, 'الموازين'],
    ['ابواب', 'door', '#d9b25a', null, 'الأبواب'], ['=باب', 'door', '#d9b25a', null, 'الباب'], ['=النار', 'flame', '#ff8a3d', null, 'النار'], ['=نار', 'flame', '#ff8a3d', null, 'النار'], ['جحيم', 'flame', '#ff7a2e', null, 'الجحيم'],
    ['سماوات', 'globe', '#9ec0ff', null, 'السماوات'], ['=الارض', 'globe', '#6fae6a', null, 'الأرض'], ['=قلوب', 'heart', '#e57373', null, 'القلوب'], ['قلبه', 'heart', '#e57373', null, 'القلب'], ['صراط', 'path', '#e8c56a', null, 'الصراط'],
    ['=اعين', 'eye', '#cfe3ff', null, 'الأعين'], ['=بصير', 'eye', '#cfe3ff', null, 'البصير'],
  ];
  const SCENE_SYM = { night: 'moon', rain: 'drop', revive: 'seed', light: 'lamp', dawn: 'sun', sun: 'sun', sea: 'wave', garden: 'tree', mountains: 'mountain', desert: 'swirl', storm: 'cloud', cosmos: 'globe', hereafter: 'flame', kaaba: 'door', valley: 'mountain', aqsa: 'door', tur: 'mountain', yusuf: 'drop', kahf: 'ring', fil: 'star', calm: 'glow' };

  /* ———— أشكال الرموز: تُرسم على لوحة صغيرة ثم تؤخذ منها نقاط الذرات ———— */
  const SHAPES = {
    glow(c) { c.beginPath(); c.arc(128, 128, 70, 0, 7); c.fill(); },
    swirl(c) { c.lineWidth = 9; c.lineCap = 'round'; for (let k = 0; k < 5; k++) { c.beginPath(); for (let i = 0; i < 60; i++) { const a = k * 1.256 + i * 0.09, r = 10 + i * 1.75; i ? c.lineTo(128 + Math.cos(a) * r, 128 + Math.sin(a) * r) : c.moveTo(128 + Math.cos(a) * r, 128 + Math.sin(a) * r); } c.stroke(); } },
    drop(c) { c.beginPath(); c.moveTo(128, 30); c.bezierCurveTo(170, 95, 200, 140, 180, 180); c.arc(128, 165, 55, 0.3, Math.PI - 0.3); c.bezierCurveTo(56, 140, 86, 95, 128, 30); c.fill(); },
    crescent(c) { c.beginPath(); c.arc(128, 128, 95, 0.35, Math.PI * 2 - 0.35); c.arc(150, 128, 70, Math.PI * 2 - 0.5, 0.5, true); c.closePath(); c.fill(); },
    lump(c) { c.beginPath(); for (let i = 0; i <= 40; i++) { const a = i / 40 * Math.PI * 2, r = 80 + Math.sin(a * 5) * 9 + Math.sin(a * 3 + 1) * 7; c.lineTo(128 + Math.cos(a) * r, 128 + Math.sin(a) * r * 0.85); } c.fill(); c.globalCompositeOperation = 'destination-out'; c.beginPath(); c.arc(160, 128, 34, 0, 7); c.fill(); },
    bones(c) { for (let i = 0; i < 14; i++) { const a = 0.45 + i / 13 * (Math.PI * 2 - 0.9); c.save(); c.translate(128 + Math.cos(a) * 84, 128 + Math.sin(a) * 84); c.rotate(a); c.beginPath(); c.roundRect(-12, -9, 24, 18, 5); c.fill(); c.restore(); } },
    ring(c) { c.beginPath(); c.arc(128, 128, 96, 0.4, Math.PI * 2 - 0.4); c.arc(128, 128, 62, Math.PI * 2 - 0.4, 0.4, true); c.closePath(); c.fill(); },
    burst(c) { c.beginPath(); for (let i = 0; i < 32; i++) { const a = i / 32 * Math.PI * 2, r = i % 2 ? 46 : 112; c.lineTo(128 + Math.cos(a) * r, 128 + Math.sin(a) * r); } c.fill(); c.beginPath(); c.arc(128, 128, 50, 0, 7); c.fill(); },
    seed(c) { c.beginPath(); c.ellipse(128, 200, 70, 18, 0, 0, 7); c.fill(); c.fillRect(124, 140, 8, 60); c.beginPath(); c.ellipse(104, 140, 26, 11, -0.5, 0, 7); c.fill(); c.beginPath(); c.ellipse(152, 132, 26, 11, 0.5, 0, 7); c.fill(); },
    tree(c) { c.fillRect(116, 120, 24, 105); c.beginPath(); [[128, 85, 62], [80, 110, 44], [176, 110, 44], [100, 62, 40], [156, 62, 40]].forEach(([x, y, r]) => { c.moveTo(x + r, y); c.arc(x, y, r, 0, 7); }); c.fill(); },
    treeW(c) { SHAPES.tree(c); },
    sun(c) { c.beginPath(); c.arc(128, 128, 56, 0, 7); c.fill(); for (let i = 0; i < 12; i++) { c.save(); c.translate(128, 128); c.rotate(i * Math.PI / 6); c.fillRect(70, -6, 40, 12); c.restore(); } },
    moon(c) { c.beginPath(); c.arc(128, 128, 90, 0, 7); c.fill(); c.globalCompositeOperation = 'destination-out'; c.beginPath(); c.arc(165, 105, 80, 0, 7); c.fill(); },
    star(c) { c.beginPath(); for (let i = 0; i < 16; i++) { const a = -Math.PI / 2 + i * Math.PI / 8, r = i % 2 ? 50 : 112; c.lineTo(128 + Math.cos(a) * r, 128 + Math.sin(a) * r); } c.fill(); },
    mountain(c) { c.beginPath(); c.moveTo(10, 215); c.lineTo(90, 70); c.lineTo(130, 140); c.lineTo(170, 45); c.lineTo(246, 215); c.fill(); },
    wave(c) { c.lineWidth = 16; c.lineCap = 'round'; for (let k = 0; k < 3; k++) { c.beginPath(); for (let i = 0; i <= 40; i++) { const xx = 20 + i * 5.4, yy = 85 + k * 45 + Math.sin(i / 40 * Math.PI * 3 + k) * 16; i ? c.lineTo(xx, yy) : c.moveTo(xx, yy); } c.stroke(); } },
    cloud(c) { c.beginPath(); [[90, 140, 45], [140, 115, 58], [185, 145, 40], [128, 160, 45]].forEach(([x, y, r]) => { c.moveTo(x + r, y); c.arc(x, y, r, 0, 7); }); c.fill(); },
    grain(c) { c.fillRect(125, 90, 6, 140); for (let k = 0; k < 6; k++) [-1, 1].forEach((s) => { c.beginPath(); c.ellipse(128 + s * 18, 60 + k * 24, 11, 20, s * 0.5, 0, 7); c.fill(); }); c.beginPath(); c.ellipse(128, 38, 10, 20, 0, 0, 7); c.fill(); },
    book(c) { c.beginPath(); c.moveTo(128, 80); c.quadraticCurveTo(80, 60, 25, 75); c.lineTo(25, 195); c.quadraticCurveTo(80, 180, 128, 200); c.quadraticCurveTo(176, 180, 231, 195); c.lineTo(231, 75); c.quadraticCurveTo(176, 60, 128, 80); c.fill(); c.globalCompositeOperation = 'destination-out'; c.fillRect(125, 80, 6, 120); },
    scale(c) { c.fillRect(124, 50, 8, 165); c.fillRect(70, 210, 116, 10); c.fillRect(40, 70, 176, 8); [[56, 150], [200, 150]].forEach(([x, y]) => { c.beginPath(); c.moveTo(x - 36, y); c.lineTo(x + 36, y); c.lineTo(x + 22, y + 22); c.lineTo(x - 22, y + 22); c.fill(); c.fillRect(x - 2, 74, 4, y - 74); }); },
    door(c) { c.beginPath(); c.moveTo(60, 225); c.lineTo(60, 110); c.quadraticCurveTo(60, 35, 128, 30); c.quadraticCurveTo(196, 35, 196, 110); c.lineTo(196, 225); c.fill(); c.globalCompositeOperation = 'destination-out'; c.beginPath(); c.moveTo(85, 225); c.lineTo(85, 115); c.quadraticCurveTo(85, 60, 128, 56); c.quadraticCurveTo(171, 60, 171, 115); c.lineTo(171, 225); c.fill(); },
    flame(c) { c.beginPath(); c.moveTo(128, 25); c.bezierCurveTo(190, 100, 200, 150, 180, 190); c.quadraticCurveTo(128, 240, 76, 190); c.bezierCurveTo(56, 150, 80, 110, 105, 90); c.quadraticCurveTo(110, 130, 125, 135); c.quadraticCurveTo(110, 80, 128, 25); c.fill(); },
    globe(c) { c.lineWidth = 8; c.beginPath(); c.arc(128, 128, 96, 0, 7); c.stroke(); [0.35, 0.7].forEach((k) => { c.beginPath(); c.ellipse(128, 128, 96 * k, 96, 0, 0, 7); c.stroke(); }); [-48, 0, 48].forEach((dy) => { const r = Math.sqrt(96 * 96 - dy * dy); c.beginPath(); c.moveTo(128 - r, 128 + dy); c.lineTo(128 + r, 128 + dy); c.stroke(); }); },
    heart(c) { c.beginPath(); c.moveTo(128, 215); c.bezierCurveTo(20, 140, 40, 45, 128, 85); c.bezierCurveTo(216, 45, 236, 140, 128, 215); c.fill(); },
    path(c) { c.beginPath(); c.moveTo(40, 235); c.lineTo(120, 30); c.lineTo(136, 30); c.lineTo(216, 235); c.fill(); c.globalCompositeOperation = 'destination-out'; c.beginPath(); c.moveTo(80, 235); c.lineTo(126, 40); c.lineTo(130, 40); c.lineTo(176, 235); c.fill(); },
    lamp(c) { c.fillRect(124, 10, 8, 40); c.beginPath(); c.moveTo(100, 50); c.lineTo(156, 50); c.lineTo(176, 80); c.lineTo(80, 80); c.fill(); c.beginPath(); c.ellipse(128, 135, 62, 55, 0, 0, 7); c.fill(); c.fillRect(90, 190, 76, 12); },
    eye(c) { c.beginPath(); c.moveTo(20, 128); c.quadraticCurveTo(128, 30, 236, 128); c.quadraticCurveTo(128, 226, 20, 128); c.fill(); c.globalCompositeOperation = 'destination-out'; c.beginPath(); c.arc(128, 128, 44, 0, 7); c.fill(); c.globalCompositeOperation = 'source-over'; c.beginPath(); c.arc(128, 128, 24, 0, 7); c.fill(); },
  };
  const N = 760, ptCache = {}, maskCache = {};
  function shapeMask(id) {
    if (maskCache[id]) return maskCache[id];
    const cv = document.createElement('canvas'); cv.width = cv.height = 256; const c = cv.getContext('2d'); c.fillStyle = '#fff'; c.strokeStyle = '#fff';
    (SHAPES[id] || SHAPES.glow)(c); return (maskCache[id] = cv);
  }
  // نقاط الشكل مرتبة بالزاوية حول المركز حتى يبدو التحوّل متصلاً لا عشوائياً
  function shapePts(id) {
    if (ptCache[id]) return ptCache[id];
    const cv = shapeMask(id), d = cv.getContext('2d').getImageData(0, 0, 256, 256).data, cand = [];
    for (let y = 0; y < 256; y += 2) for (let x = 0; x < 256; x += 2) if (d[(y * 256 + x) * 4 + 3] > 128) cand.push([x, y]);
    const R = rnd(id.length * 977 + id.charCodeAt(0)), pts = [];
    for (let i = 0; i < N; i++) { const p = cand.length ? cand[Math.floor(R() * cand.length)] : [128, 128]; pts.push([(p[0] + (R() - 0.5) * 2 - 128) / 128, (p[1] + (R() - 0.5) * 2 - 128) / 128]); }
    pts.sort((a, b) => Math.atan2(a[1], a[0]) - Math.atan2(b[1], b[0]));
    return (ptCache[id] = pts);
  }
  const tintCache = {};
  function tinted(id, col) { const k = id + col; if (tintCache[k]) return tintCache[k]; const m = shapeMask(id), cv = document.createElement('canvas'); cv.width = cv.height = 256; const c = cv.getContext('2d'); c.drawImage(m, 0, 0); c.globalCompositeOperation = 'source-in'; c.fillStyle = col; c.fillRect(0, 0, 256, 256); return (tintCache[k] = cv); }

  /* ———— تقسيم الآيات إلى جمل حسب علامات الوقف، مع ضبط الطول ———— */
  const WAQF = /[ۖ-ۜ]/;
  function sentences(segs) {
    const out = [];
    for (const g of segs) {
      let cur = [];
      const words = () => cur.filter((t) => !t.num && !/^[ۖ-ۜ]+$/.test(t.t)).length;
      const push = () => { if (cur.length && words()) out.push({ g, toks: cur }); cur = []; };
      g.toks.forEach((tk) => { cur.push(tk); if (!tk.num && WAQF.test(tk.t) && words() >= 3) push(); });
      push();
    }
    // الجمل الطويلة تُقسم إلى أجزاء متقاربة (نحو ٨ كلمات)
    const res = [];
    for (const s of out) {
      const ws = s.toks.filter((t) => !t.num), n = ws.length;
      if (n <= 10) { res.push(s); continue; }
      const parts = Math.ceil(n / 8), per = Math.ceil(n / parts); let cur = [], c = 0;
      s.toks.forEach((tk) => { cur.push(tk); if (!tk.num) c++; if (c >= per && !tk.num) { res.push({ g: s.g, toks: cur }); cur = []; c = 0; } });
      if (cur.length) { if (cur.every((t) => t.num) && res.length) res[res.length - 1].toks.push(...cur); else res.push({ g: s.g, toks: cur }); }
    }
    res.forEach((s, i) => { const ws = s.toks.filter((t) => !t.num); s.t0 = (ws[0] ? ws[0].at : s.g.start) - 0.2; s.i = i; });
    return res;
  }

  /* ———— المراحل للرمز المتطوّر ———— */
  function stagesOf(segs, QS) {
    const out = [], hit = QS && QS.hit, norm = QS && QS.norm;
    if (hit) for (const g of segs) {
      const words = g.toks.filter((t) => !t.num), ws = words.map((t) => norm(t.t).replace(/\s+/g, '')); // بعض الكلمات ملتصقة بعلامة الوقف بمسافة غير مرئية
      words.forEach((tk, i) => {
        let e = LEX.find(([k]) => k[0] !== '~' && hit(ws[i], k));
        // عبارة من كلمتين (مثل «خلقاً آخر»): تُطابق مع الكلمة التالية
        if (i + 1 < ws.length) { const pair = ws[i] + ws[i + 1], e2 = LEX.find(([k]) => k[0] === '~' && k.slice(1) === pair); if (e2) e = e2; }
        if (!e) return;
        const last = out[out.length - 1]; if (last && last.sym === e[1]) return;
        out.push({ sym: e[1], col: e[2], val: e[3], gloss: e[4], stage: !!e[5], tk, at: tk.at, g });
      });
    }
    if (!out.length) segs.forEach((g) => {
      let sym = 'glow'; try { const r = QS.rank([{ text: g.toks.map((t) => t.t).join(' '), s: g.s }])[0]; if (r && r.v > 0.6) sym = SCENE_SYM[r.id] || 'glow'; } catch {}
      const last = out[out.length - 1];
      if (last && last.sym === sym) return;
      out.push({ sym, col: '#ffd98a', val: null, gloss: '', tk: null, label: 'الآية ' + g.a, at: g.start, g });
    });
    return out;
  }

  /* ———— العنوان الافتتاحي المقترح ———— */
  function suggestHook(list, QS, texts) {
    const has = (s, a) => list.some(([x, y]) => x === s && (a == null || y === a));
    if (has(2, 255)) return 'أعظم آية في كتاب الله';
    if (has(112)) return 'سورة تعدل ثلث القرآن';
    if (has(2, 285) || has(2, 286)) return 'خواتيم سورة البقرة';
    if (has(23, 12) || has(23, 13) || has(23, 14) || has(22, 5)) return 'مراحل خلقك في آية';
    if (has(30, 54)) return 'حياتك كلها في آية واحدة';
    if (has(1)) return 'أمّ الكتاب';
    const M = { night: 'سرّ الليل في القرآن', rain: 'كيف يُحيي الله الأرض؟', revive: 'حياةٌ بعد موت', light: 'من الظلمات إلى النور', dawn: 'نورُ الفجر', sun: 'آية الشمس', sea: 'آيات الله في البحر', garden: 'صفة الجنة كما في القرآن', mountains: 'الجبال أوتاداً', desert: 'عبرةُ الأقوام', storm: 'الرعد يسبّح بحمده', cosmos: 'عظمة الخلق في آية', hereafter: 'مشهدٌ من يوم القيامة', kaaba: 'البيت الحرام', aqsa: 'المسجد الأقصى', tur: 'جبل الطور', yusuf: 'من قصة يوسف', kahf: 'أصحاب الكهف', fil: 'قصة أصحاب الفيل' };
    try { const r = QS.rank(texts)[0]; if (r && r.v >= 1.2 && M[r.id]) return M[r.id]; } catch {}
    return 'تأمّل هذه الآية';
  }

  /* ———— المصنع: يعيد دالة رسم الإطار للقالب المختار ———— */
  function make(o) {
    const { x, W, H, u, land, segs, mode, pal: palK, fontOf, AR, sName, reciter, intro, hook, hookSub, END, layoutTok } = o;
    const occ = o.occ ? occasion() : null, P = PAL[occ || palK] || PAL.night, cx = W / 2, QS = window.QScenes;
    const sents = sentences(segs), stages = mode === 'evo' ? stagesOf(segs, QS) : [];
    const TXT = (fs) => `${fs}px AmiriQ, "Noto Naskh Arabic", serif`;
    const UI = (fs) => `${fs}px Plex, sans-serif`;

    function bg(t) {
      const g = x.createLinearGradient(0, 0, 0, H); P.bg.forEach((c, i) => g.addColorStop(i / (P.bg.length - 1), c)); x.fillStyle = g; x.fillRect(0, 0, W, H);
      if (P.earth) { // سماء وأرض
        x.fillStyle = 'rgba(255,255,255,.75)'; [[0.2, 0.14, 1], [0.75, 0.2, 0.8]].forEach(([a, b, s], i) => { const xx = ((a * W + t * 8 * u * (i + 1)) % (W * 1.3)) - W * 0.15, yy = b * H, r = 50 * u * s; x.beginPath(); x.arc(xx, yy, r, 0, 7); x.arc(xx + r, yy + r * 0.2, r * 0.75, 0, 7); x.arc(xx - r, yy + r * 0.25, r * 0.65, 0, 7); x.fill(); });
        x.fillStyle = '#9cbf86'; x.beginPath(); x.moveTo(0, H * 0.7); for (let i = 0; i <= 20; i++) x.lineTo(i / 20 * W, H * 0.7 - Math.sin(i / 20 * 6 + 1) * 18 * u); x.lineTo(W, H); x.lineTo(0, H); x.fill();
        const gg = x.createLinearGradient(0, H * 0.74, 0, H); gg.addColorStop(0, '#5a3d27'); gg.addColorStop(1, '#2e1f14'); x.fillStyle = gg; x.fillRect(0, H * 0.74, W, H * 0.26);
        // ظلّ داكن أعلى الشاشة حتى يُقرأ النص فوق السماء الفاتحة
        const ts = x.createLinearGradient(0, 0, 0, H * 0.34); ts.addColorStop(0, 'rgba(22,16,10,.72)'); ts.addColorStop(0.75, 'rgba(22,16,10,.4)'); ts.addColorStop(1, 'rgba(22,16,10,0)'); x.fillStyle = ts; x.fillRect(0, 0, W, H * 0.34);
      } else {
        const r = x.createRadialGradient(cx, H * 0.42, 0, cx, H * 0.42, W * 0.9); r.addColorStop(0, P.glow ? 'rgba(232,197,106,.16)' : 'rgba(184,138,46,.08)'); r.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = r; x.fillRect(0, 0, W, H);
        if (P.glow) { x.fillStyle = '#fff'; const R = rnd(7); for (let i = 0; i < 70; i++) { const px = R() * W, py = R() * H * 0.6, z = R(); x.globalAlpha = 0.25 + 0.5 * (0.5 + 0.5 * Math.sin(t * (1 + z * 2) + z * 9)); x.fillRect(px, py, 1.6 * u, 1.6 * u); } x.globalAlpha = 1; }
        if (P.deco === 'lantern') { // فوانيس معلّقة تتمايل وهلال
          x.save(); x.fillStyle = P.gold; x.beginPath(); x.arc(W * 0.86, H * 0.17, 30 * u, 0, 7); x.fill(); x.fillStyle = P.bg[1]; x.beginPath(); x.arc(W * 0.875, H * 0.162, 26 * u, 0, 7); x.fill();
          [[0.1, 0.11, 0], [0.22, 0.07, 1.3], [0.78, 0.06, 2.1]].forEach(([fx, fy, ph]) => { const sw = Math.sin(t * 1.4 + ph) * 0.06, lx = W * fx, ly = H * fy; x.save(); x.translate(lx, 0); x.rotate(sw); x.strokeStyle = P.gold; x.lineWidth = 1.2 * u; x.beginPath(); x.moveTo(0, 0); x.lineTo(0, ly); x.stroke();
            const r = 16 * u; x.fillStyle = P.gold2; x.beginPath(); x.moveTo(-r * 0.6, ly); x.lineTo(r * 0.6, ly); x.lineTo(r, ly + r * 0.7); x.lineTo(r * 0.75, ly + r * 2.2); x.lineTo(-r * 0.75, ly + r * 2.2); x.lineTo(-r, ly + r * 0.7); x.fill();
            const gl = x.createRadialGradient(0, ly + r * 1.4, 0, 0, ly + r * 1.4, r * 3); gl.addColorStop(0, 'rgba(255,214,120,.55)'); gl.addColorStop(1, 'rgba(255,214,120,0)'); x.fillStyle = gl; x.fillRect(-r * 3, ly - r, r * 6, r * 6);
            x.fillStyle = '#ffe9a8'; x.fillRect(-r * 0.4, ly + r * 0.8, r * 0.8, r * 1.1); x.restore(); });
          x.restore();
        } else if (P.deco === 'eid') { // شريط رايات صغيرة ونجوم متلألئة
          x.save(); const cols = [P.gold, '#ffffff', '#7fd1c1'], n = 14; x.strokeStyle = 'rgba(255,255,255,.4)'; x.lineWidth = 1 * u; x.beginPath(); x.moveTo(0, H * 0.02); x.quadraticCurveTo(cx, H * 0.075, W, H * 0.02); x.stroke();
          for (let k = 0; k < n; k++) { const f = (k + 0.5) / n, px = f * W, py = H * 0.02 + (1 - (2 * f - 1) ** 2) * H * 0.0275, sw = Math.sin(t * 2 + k) * 2 * u; x.fillStyle = cols[k % 3]; x.beginPath(); x.moveTo(px - 12 * u, py); x.lineTo(px + 12 * u, py); x.lineTo(px + sw, py + 24 * u); x.fill(); }
          x.restore();
        }
        else { x.strokeStyle = 'rgba(184,138,46,.22)'; x.lineWidth = 1.2 * u; const m = 26 * u; x.strokeRect(m, m, W - 2 * m, H - 2 * m); x.strokeRect(m + 8 * u, m + 8 * u, W - 2 * m - 16 * u, H - 2 * m - 16 * u); }
      }
    }
    function footer(t) {
      x.textAlign = 'center'; x.textBaseline = 'middle'; x.direction = 'rtl';
      x.fillStyle = P.earth ? 'rgba(255,247,230,.92)' : P.muted; x.font = UI(24 * u);
      x.fillText(`بصوت ${reciter}  ·  القرآن الكريم`, cx, H * (land ? 0.95 : 0.955));
      const pr = clamp(t / END), y = H - (land ? 18 : 30) * u; x.fillStyle = P.soft; x.fillRect(80 * u, y, W - 160 * u, 3 * u); x.fillStyle = P.gold; x.fillRect(80 * u, y, (W - 160 * u) * pr, 3 * u);
    }
    // نص جملة في سطور ضمن عرض محدد، مع إبراز الكلمة الجارية وتأطير الكلمة المفتاحية
    // علامات الوقف تُلصق بالكلمة التي قبلها حتى لا تظهر معلّقة وحدها
    const dispCache = new Map();
    function disp(toks) {
      if (dispCache.has(toks)) return dispCache.get(toks);
      const out = [];
      for (const tk of toks) {
        if (!tk.num && /^[\u06D6-\u06DC\u06E9]+$/.test(tk.t) && out.length && !tk.fam) { const p = out[out.length - 1]; out[out.length - 1] = Object.assign({}, p, { t: p.t + tk.t }); continue; }
        out.push(Object.assign({}, tk, { src: tk }));
      }
      dispCache.set(toks, out); return out;
    }
    function drawPhrase(toks0, t, box, o2) {
      const toks = disp(toks0);
      const { fsMax, fsMin, maxLines, color, cur, past, fut, keyTk } = o2;
      let fs = fsMax, L;
      for (;;) { L = layoutTok(toks, fs, box.w); if (L.lines.length <= maxLines || fs <= fsMin) break; fs -= 2 * u; }
      const lh = fs * 1.75, y0 = box.y + box.h / 2 - (L.lines.length * lh) / 2 + lh / 2;
      x.textBaseline = 'middle'; x.direction = 'rtl'; x.textAlign = 'right';
      L.lines.forEach((ln, li) => {
        let xr = box.x + box.w / 2 + ln.w / 2;
        ln.ws.forEach((wd) => {
          const tk = wd.tk, y = y0 + li * lh, said = tk.num ? true : t >= tk.at - 0.05, now = !tk.num && said && t < (tk.end || tk.at + 0.6);
          if (keyTk && tk.src === keyTk) { x.save(); x.strokeStyle = P.gold; x.lineWidth = 2.5 * u; x.fillStyle = P.gold + '22'; x.beginPath(); x.roundRect(xr - wd.w - 8 * u, y - fs * 0.72, wd.w + 16 * u, fs * 1.44, 8 * u); x.fill(); x.stroke(); x.restore(); }
          x.font = fontOf(tk, fs); x.fillStyle = now ? cur : said ? past : fut; x.globalAlpha = said || tk.num ? 1 : 0.38;
          x.fillText(tk.t, xr, y); x.globalAlpha = 1; xr -= wd.w + L.sp;
        });
      });
    }
    // مدة كل كلمة حتى بداية التالية، لإبراز الكلمة الجارية
    segs.forEach((g) => { const ws = g.toks.filter((t) => !t.num); ws.forEach((w, i) => { w.end = ws[i + 1] ? ws[i + 1].at : g.start + g.dur; }); });
    const sentAt = (t) => { let i = 0; for (let k = 0; k < sents.length; k++) if (t >= sents[k].t0) i = k; return i; };

    /* ——— قالب الجمل المرقّمة ——— */
    function arch(ax, ay, aw, ah) {
      x.beginPath(); x.moveTo(ax, ay + ah); x.lineTo(ax, ay + aw * 0.42); x.quadraticCurveTo(ax, ay, ax + aw / 2, ay - aw * 0.06); x.quadraticCurveTo(ax + aw, ay, ax + aw, ay + aw * 0.42); x.lineTo(ax + aw, ay + ah); x.closePath();
    }
    function frameSent(t) {
      bg(t);
      const i = sentAt(t), S = sents[i], n = sents.length;
      const A = land ? { x: W * 0.06, y: H * 0.16, w: W * 0.3, h: H * 0.66 } : { x: W * 0.2, y: H * 0.16, w: W * 0.6, h: H * 0.34 };
      const C = land ? { x: W * 0.41, y: H * 0.2, w: W * 0.53, h: H * 0.58 } : { x: W * 0.07, y: H * 0.56, w: W * 0.86, h: H * 0.3 };
      // العنوان
      x.textAlign = 'center'; x.textBaseline = 'middle'; x.direction = 'rtl';
      const f = segs[0], l = segs[segs.length - 1];
      x.fillStyle = P.gold; x.font = TXT(46 * u); x.fillText(hook || `سورة ${sName(f.s)}`, cx, H * (land ? 0.07 : 0.075));
      x.fillStyle = P.muted; x.font = UI(22 * u); x.fillText(`سورة ${sName(f.s)} · ${f === l ? 'الآية ' + AR(f.a) : 'الآيات ' + AR(f.a) + '–' + AR(l.a)}`, cx, H * (land ? 0.12 : 0.115));
      // القوس والرقم
      x.save(); arch(A.x, A.y, A.w, A.h); x.fillStyle = P.panel; x.fill(); x.strokeStyle = P.gold; x.lineWidth = 3 * u; x.stroke();
      x.translate(A.x + A.w / 2, A.y + A.h / 2); x.scale(0.93, 0.95); x.translate(-(A.x + A.w / 2), -(A.y + A.h / 2)); arch(A.x, A.y, A.w, A.h); x.globalAlpha = 0.5; x.lineWidth = 1.2 * u; x.stroke(); x.restore();
      const ncx = A.x + A.w / 2, ny = A.y + A.h * (land ? 0.46 : 0.5);
      x.fillStyle = '#ffffffcc'; x.font = UI(22 * u); x.fillText('الجملة', ncx, A.y + A.h * (land ? 0.2 : 0.16));
      const tr = clamp((t - S.t0) / 0.45);
      x.save(); x.beginPath(); x.rect(A.x, ny - 90 * u, A.w, 180 * u); x.clip();
      x.fillStyle = '#ffffff'; x.font = TXT(130 * u);
      if (i > 0 && tr < 1) { x.globalAlpha = 1 - ease(tr); x.fillText(AR(i), ncx, ny - ease(tr) * 80 * u); x.globalAlpha = ease(tr); x.fillText(AR(i + 1), ncx, ny + (1 - ease(tr)) * 80 * u); }
      else x.fillText(AR(i + 1), ncx, ny);
      x.restore(); x.globalAlpha = 1;
      x.fillStyle = P.gold; x.font = UI(26 * u); x.fillText('من ' + AR(n), ncx, ny + 82 * u);
      // نقاط التقدّم داخل القوس
      const dy = A.y + A.h * 0.9, dw = Math.min(A.w * 0.8, n * 22 * u), step = n > 1 ? dw / (n - 1) : 0;
      for (let k = 0; k < n; k++) { x.beginPath(); x.arc(ncx + dw / 2 - k * step, dy, (k === i ? 6 : 3.5) * u, 0, 7); x.fillStyle = k <= i ? P.gold : 'rgba(255,255,255,.3)'; x.fill(); }
      // البطاقة
      x.save(); x.shadowColor = 'rgba(0,0,0,.25)'; x.shadowBlur = 24 * u; x.fillStyle = P.card; x.beginPath(); x.roundRect(C.x, C.y, C.w, C.h, 22 * u); x.fill(); x.restore();
      x.strokeStyle = P.gold; x.lineWidth = 2 * u; x.beginPath(); x.roundRect(C.x + 8 * u, C.y + 8 * u, C.w - 16 * u, C.h - 16 * u, 16 * u); x.stroke();
      const pill = `الجملة ${AR(i + 1)} من ${AR(n)}`; x.font = UI(20 * u); const pw = x.measureText(pill).width + 34 * u;
      x.fillStyle = P.panel; x.beginPath(); x.roundRect(cx - pw / 2 + (land ? C.x + C.w / 2 - cx : 0), C.y - 16 * u, pw, 32 * u, 16 * u); x.fill(); x.fillStyle = P.gold; x.textAlign = 'center'; x.fillText(pill, C.x + C.w / 2, C.y);
      const fade = i > 0 ? clamp((t - S.t0) / 0.35) : 1; x.globalAlpha = fade;
      drawPhrase(S.toks, t, { x: C.x + 30 * u, y: C.y + 22 * u, w: C.w - 60 * u, h: C.h - 40 * u }, { fsMax: 58 * u, fsMin: 30 * u, maxLines: 3, cur: P.gold2, past: P.ink, fut: P.ink });
      x.globalAlpha = 1;
      footer(t);
    }

    /* ——— قالب الرمز المتطوّر ——— */
    const stageAt = (t) => { let i = 0; for (let k = 0; k < stages.length; k++) if (t >= stages[k].at - 0.25) i = k; return i; };
    const scatter = (() => { const R = rnd(99); return Array.from({ length: N }, () => [(R() - 0.5) * 3, (R() - 0.5) * 3]); })();
    const hasMeter = stages.filter((s) => s.val != null).length >= 2;
    function particles(t, i, R0, ccx, ccy) {
      const S = stages[i], prev = stages[i - 1], MT = 1.3;
      const p = ease(clamp((t - (S.at - 0.25)) / MT));
      const A = prev ? shapePts(prev.sym) : scatter, B = shapePts(S.sym);
      const p0 = i === 0 ? ease(clamp((t - Math.max(0, S.at - 1.6)) / 1.4)) : p;
      const colA = prev ? prev.col : S.col, col = p0 < 1 ? mixC(colA[0] === '#' ? colA : '#ffd98a', S.col, p0) : S.col;
      // ظلّ الشكل يتلاشى من القديم إلى الجديد لكي يبدو صلباً
      const sz = R0 * 2.1;
      x.save();
      if (prev && p0 < 1) { x.globalAlpha = (1 - p0) * 0.38; x.drawImage(tinted(prev.sym, prev.col), ccx - sz / 2, ccy - sz / 2, sz, sz); }
      x.globalAlpha = p0 * 0.38; x.drawImage(tinted(S.sym, S.col), ccx - sz / 2, ccy - sz / 2, sz, sz);
      x.restore();
      if (P.glow) x.globalCompositeOperation = 'lighter';
      x.fillStyle = col;
      for (let k = 0; k < N; k++) {
        const a = A[k], b = B[k], ph = k * 1.37;
        const w = Math.sin(p0 * Math.PI) * 0.22, nx = Math.sin(ph + t * 0.9) * 0.012 + Math.cos(ph * 2 + t * 1.3) * w * 0.4, ny = Math.cos(ph + t * 0.8) * 0.012 + Math.sin(ph * 3 + t) * w * 0.4;
        const px = ccx + (mix(a[0], b[0], p0) + nx) * R0, py = ccy + (mix(a[1], b[1], p0) + ny) * R0, s = (1.4 + (k % 5) * 0.35) * u;
        x.globalAlpha = 0.55 + 0.45 * Math.sin(ph * 5 + t * 2) ** 2; x.fillRect(px - s / 2, py - s / 2, s, s);
      }
      x.globalAlpha = 1; x.globalCompositeOperation = 'source-over';
      // تأثيرات خاصة: أوراق تتساقط من الشجرة البيضاء، وأشعة للنور
      if (S.sym === 'treeW' && p0 > 0.5) { x.fillStyle = '#e8b35a'; const R = rnd(5); for (let k = 0; k < 22; k++) { const ox = (R() - 0.5) * R0 * 1.4, sp = 0.15 + R() * 0.2, ph = R(); const yy = ccy - R0 * 0.3 + (((t * sp + ph) % 1) * R0 * 1.6); x.globalAlpha = 0.8; x.beginPath(); x.ellipse(ccx + ox + Math.sin(t * 2 + k) * 10 * u, yy, 5 * u, 3 * u, k, 0, 7); x.fill(); } x.globalAlpha = 1; }
      if (S.sym === 'burst' && p0 > 0.3) { const g = x.createRadialGradient(ccx, ccy, 0, ccx, ccy, R0 * 2.2); g.addColorStop(0, `rgba(255,225,150,${0.45 * p0})`); g.addColorStop(1, 'rgba(255,225,150,0)'); x.fillStyle = g; x.fillRect(ccx - R0 * 2.2, ccy - R0 * 2.2, R0 * 4.4, R0 * 4.4); }
    }
    function frameEvo(t) {
      bg(t);
      if (!stages.length) { footer(t); return; }
      const i = stageAt(t), S = stages[i], n = stages.length;
      x.textAlign = 'center'; x.textBaseline = 'middle'; x.direction = 'rtl';
      // شريط المراحل في الأعلى (نافذة حول المرحلة الحالية)
      const vis = 5, a0 = Math.max(0, Math.min(n - vis, i - 2)), shown = stages.slice(a0, a0 + vis), cw = Math.min(W * 0.18, (W - 120 * u) / shown.length), by = H * 0.055;
      shown.forEach((s, j) => {
        const k = a0 + j, xx = cx + ((shown.length - 1) / 2 - j) * (cw + 8 * u), lab = s.tk ? (s.tk.fam ? s.gloss : s.tk.t.replace(/[ۖ-ۜ]/g, '')) : s.label;
        x.beginPath(); x.roundRect(xx - cw / 2, by - 17 * u, cw, 34 * u, 17 * u);
        if (k === i) { x.fillStyle = P.gold; x.fill(); } else { x.strokeStyle = k < i ? P.gold : P.soft.replace(/[\d.]+\)$/, '.35)'); x.lineWidth = 1.5 * u; x.stroke(); }
        x.fillStyle = k === i ? (P.glow ? '#1b1405' : '#fff') : k < i ? P.gold : P.muted; x.font = k === i || !s.tk || s.tk.fam ? UI(17 * u) : fontOf(s.tk, 22 * u);
        x.fillText(`${AR(k + 1)}. ${lab}`.slice(0, 22), xx, by + 1 * u);
      });
      // الجملة الجارية في الأعلى
      const si = sentAt(t), SS = sents[si];
      x.save(); x.globalAlpha = si > 0 ? clamp((t - SS.t0) / 0.35) : 1;
      drawPhrase(SS.toks, t, { x: 50 * u, y: H * (land ? 0.1 : 0.09), w: W - 100 * u, h: H * (land ? 0.16 : 0.15) }, { fsMax: 44 * u, fsMin: 26 * u, maxLines: land ? 2 : 3, cur: P.gold, past: P.on, fut: P.on, keyTk: S.tk });
      x.restore();
      // الرمز
      const R0 = Math.min(W, H) * (land ? 0.2 : 0.26), ccx = cx, ccy = H * (land ? 0.5 : 0.47);
      particles(t, i, R0, ccx, ccy);
      // الكلمة المفتاحية كبيرة، ورقم المرحلة، ومعناها
      const kin = ease(clamp((t - (S.at - 0.1)) / 0.6)), ky = H * (land ? 0.77 : 0.73);
      x.globalAlpha = kin; x.textAlign = 'center';
      if (S.tk) { x.font = fontOf(S.tk, 78 * u); x.fillStyle = P.gold; x.shadowColor = P.glow ? 'rgba(232,197,106,.6)' : 'transparent'; x.shadowBlur = 20 * u; x.fillText(S.tk.t.replace(/[ۖ-ۜ]/g, ''), cx, ky); x.shadowBlur = 0; }
      x.fillStyle = P.earth ? '#fff7e6' : P.muted; x.font = UI(20 * u); x.fillText(`المرحلة ${AR(i + 1)} من ${AR(n)}${S.gloss ? '  ·  ' + S.gloss : ''}`, cx, ky + 60 * u);
      x.globalAlpha = 1;
      // المقياس الجانبي
      if (hasMeter) {
        const mx = W - 54 * u, m0 = H * 0.3, m1 = H * 0.6; let v = 0;
        for (let k = 0; k <= i; k++) if (stages[k].val != null) { const pv = v; v = mix(pv, stages[k].val, k === i ? ease(clamp((t - stages[k].at) / 1.2)) : 1); }
        x.fillStyle = P.soft.replace(/[\d.]+\)$/, '.35)'); x.beginPath(); x.roundRect(mx - 7 * u, m0, 14 * u, m1 - m0, 7 * u); x.fill();
        x.fillStyle = P.gold; const hh = (m1 - m0) * v; x.beginPath(); x.roundRect(mx - 7 * u, m1 - hh, 14 * u, hh, 7 * u); x.fill();
        x.save(); x.translate(mx, m0 - 26 * u); x.fillStyle = P.earth ? '#fff' : P.muted; x.font = UI(18 * u); x.fillText('القوة', 0, 0); x.restore();
      }
      footer(t);
    }
    /* ——— عناصر مشتركة للقوالب الجديدة ——— */
    function header(t, title) {
      x.textAlign = 'center'; x.textBaseline = 'middle'; x.direction = 'rtl';
      const f = segs[0], l = segs[segs.length - 1];
      x.fillStyle = P.earth ? '#fff3cf' : P.gold; x.font = TXT(44 * u); x.fillText(title || hook || `سورة ${sName(f.s)}`, cx, H * 0.07);
      x.fillStyle = P.earth ? '#f1e6cf' : P.muted; x.font = UI(21 * u); x.fillText(`سورة ${sName(f.s)} · ${f === l ? 'الآية ' + AR(f.a) : 'الآيات ' + AR(f.a) + '–' + AR(l.a)}`, cx, H * 0.11);
    }
    const words = (toks) => toks.filter((tk) => !tk.num);
    const firstAt = (toks) => { const w = words(toks)[0]; return w ? w.at : 0; };
    function card(xx, yy, ww, hh, on, r) {
      x.save(); x.shadowColor = 'rgba(0,0,0,.22)'; x.shadowBlur = on ? 18 * u : 8 * u; x.fillStyle = P.card; x.beginPath(); x.roundRect(xx, yy, ww, hh, r || 16 * u); x.fill(); x.restore();
      x.strokeStyle = on ? P.gold : 'rgba(0,0,0,0)'; x.lineWidth = 2.5 * u; if (on) { x.beginPath(); x.roundRect(xx, yy, ww, hh, r || 16 * u); x.stroke(); }
    }
    function pill(txt, px, py, bgc, fg) { x.font = UI(19 * u); const w = x.measureText(txt).width + 28 * u; x.fillStyle = bgc; x.beginPath(); x.roundRect(px - w / 2, py - 15 * u, w, 30 * u, 15 * u); x.fill(); x.fillStyle = fg; x.textAlign = 'center'; x.fillText(txt, px, py + 1 * u); }
    const hit = QS && QS.hit, nrm = (tk) => (QS ? QS.norm(tk.t).replace(/\s+/g, '') : tk.t);

    /* ——— القائمة المرقّمة: كل عنصر يظهر بطاقةً مرقّمة لحظة نطقه ———
       العناصر: إن تعدّدت في الجملة معطوفاتٌ قصيرة بالواو (٣ فأكثر) صار كل معطوف عنصراً، وإلا فالجملة كلها عنصر */
    const listItems = (() => {
      const out = [];
      for (const S of sents) {
        const ws = words(S.toks), parts = []; let cur = [];
        S.toks.forEach((tk) => { const n = tk.num ? '' : nrm(tk); if (!tk.num && cur.length && n.length > 3 && n[0] === 'و' && words(cur).length >= 1) { parts.push(cur); cur = []; } cur.push(tk); });
        if (cur.length) parts.push(cur);
        const ok = parts.length >= 3 && parts.every((p) => words(p).length <= 6);
        (ok ? parts : [S.toks]).forEach((p) => { if (words(p).length) out.push({ toks: p, at: firstAt(p) - 0.15 }); else if (out.length) out[out.length - 1].toks.push(...p); });
      }
      out.forEach((it) => { const ws = words(it.toks); for (const w of ws) { const e = LEX.find(([k]) => k[0] !== '~' && hit && hit(nrm(w), k)); if (e) { it.sym = e[1]; it.col = e[2]; break; } } });
      return out;
    })();
    function frameList(t) {
      bg(t); header(t);
      const n = listItems.length; let cur = 0; for (let k = 0; k < n; k++) if (t >= listItems[k].at) cur = k;
      const top = H * 0.15, bot = H * 0.9, gap = 14 * u, ch = Math.min(150 * u, (bot - top) / Math.min(n, land ? 4 : 6) - gap), x0 = W * 0.06, cw = W * 0.88;
      const cap = Math.max(1, Math.floor((bot - top + gap) / (ch + gap))), first = Math.max(0, cur - cap + 1);
      // تمرير ناعم حين تمتلئ الشاشة
      const it = listItems[cur], sc = first > 0 ? ease(clamp((t - it.at) / 0.5)) : 1;
      for (let k = Math.max(0, first - 1); k <= cur; k++) {
        const L = listItems[k], row = k - first + (first > 0 ? 1 - sc : 0), y = top + row * (ch + gap);
        const a = ease(clamp((t - L.at) / 0.45)); if (a <= 0 || y < top - ch * 0.8) continue;
        x.save(); x.globalAlpha = a * (y < top ? clamp(1 - (top - y) / ch) : 1); x.translate((1 - a) * 40 * u, 0);
        card(x0, y, cw, ch, k === cur);
        const nx = x0 + cw - 44 * u, ny = y + ch / 2;
        x.fillStyle = k === cur ? P.gold : P.panel; x.beginPath(); x.arc(nx, ny, 26 * u, 0, 7); x.fill();
        x.fillStyle = k === cur ? (P.glow ? '#1b1405' : '#fff') : '#fff'; x.font = TXT(30 * u); x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(AR(k + 1), nx, ny + 2 * u);
        if (L.sym) { const sz = ch * 0.62; x.globalAlpha *= 0.85; x.drawImage(tinted(L.sym, P.earth || !P.glow ? P.gold2 : L.col), x0 + 18 * u, ny - sz / 2, sz, sz); x.globalAlpha = a; }
        drawPhrase(L.toks, t, { x: x0 + (L.sym ? ch * 0.7 : 24 * u), y: y + 6 * u, w: cw - (L.sym ? ch * 0.7 : 24 * u) - 90 * u, h: ch - 12 * u }, { fsMax: 44 * u, fsMin: 24 * u, maxLines: 2, cur: P.gold2, past: P.ink, fut: P.ink });
        x.restore();
      }
      footer(t);
    }

    /* ——— الدائرة: أسماء الله الحسنى الواردة في الآيات حول نجمة مثمّنة، والاسم الجاري في الوسط ——— */
    const names = (() => {
      const out = [];
      if (hit) for (const g of segs) for (const tk of words(g.toks)) { const n = nameOf(nrm(tk), hit); if (n && !out.some((z) => z.n === n)) out.push({ n, tk, at: tk.at }); }
      return out;
    })();
    function star8(px, py, r, fill, stroke) {
      x.beginPath(); for (let k = 0; k < 16; k++) { const a = -Math.PI / 2 + k * Math.PI / 8, rr = k % 2 ? r * 0.78 : r; x.lineTo(px + Math.cos(a) * rr, py + Math.sin(a) * rr); } x.closePath();
      if (fill) { x.fillStyle = fill; x.fill(); } if (stroke) { x.strokeStyle = stroke; x.lineWidth = 2.5 * u; x.stroke(); }
    }
    // دائرة الجمل: إن لم تكفِ أسماء الله الحسنى، تدور جمل الآيات حول نجمة والجملة الجارية في الوسط
    function frameCircleS(t) {
      bg(t); header(t);
      const n = sents.length, i = sentAt(t), S = sents[i], ccx = cx, ccy = H * (land ? 0.52 : 0.47), R = Math.min(W, H) * (land ? 0.33 : 0.4);
      x.strokeStyle = P.gold; x.globalAlpha = 0.45; x.lineWidth = 1.5 * u; x.beginPath(); x.arc(ccx, ccy, R, 0, 7); x.stroke(); x.globalAlpha = 1;
      const rot = t * 0.04; x.save(); x.translate(ccx, ccy); x.rotate(rot); x.translate(-ccx, -ccy); star8(ccx, ccy, R * 0.86, P.panel, P.gold); star8(ccx, ccy, R * 0.74, null, P.gold); x.restore();
      // تقدّم الدائرة مع الجمل
      x.strokeStyle = P.gold; x.lineWidth = 4 * u; x.beginPath(); x.arc(ccx, ccy, R, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * ((i + clamp((t - S.t0) / Math.max(1, (sents[i + 1] ? sents[i + 1].t0 : END) - S.t0))) / n)); x.stroke();
      sents.forEach((Q, k) => {
        const a = -Math.PI / 2 + (k / n) * Math.PI * 2, px = ccx + Math.cos(a) * R, py = ccy + Math.sin(a) * R, seen = t >= Q.t0;
        x.fillStyle = k === i ? P.gold : seen ? P.panel : P.soft.replace(/[\d.]+\)$/, '.25)'); x.beginPath(); x.arc(px, py, (k === i ? 30 : 24) * u, 0, 7); x.fill();
        x.strokeStyle = P.gold; x.lineWidth = 1.5 * u; x.stroke();
        x.fillStyle = k === i ? (P.glow ? '#1b1405' : '#fff') : '#fff'; x.font = TXT((k === i ? 30 : 24) * u); x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(AR(k + 1), px, py + 2 * u);
      });
      const pin = ease(clamp((t - S.t0) / 0.5));
      x.save(); x.globalAlpha = pin; const bw = R * 1.25;
      drawPhrase(S.toks, t, { x: ccx - bw / 2, y: ccy - R * 0.5, w: bw, h: R }, { fsMax: 46 * u, fsMin: 24 * u, maxLines: 4, cur: P.gold, past: '#ffffff', fut: '#ffffff', keyTk: names[0] && names[0].tk });
      x.restore();
      x.fillStyle = P.earth ? '#fff7e6' : P.muted; x.font = UI(20 * u); x.textAlign = 'center'; x.fillText(`الجملة ${AR(i + 1)} من ${AR(n)}`, cx, ccy + R + 46 * u);
      footer(t);
    }
    function frameCircle(t) {
      if (names.length < 3) return frameCircleS(t);
      bg(t); header(t, hook || 'أسماء الله الحسنى في الآيات');
      const n = names.length; let i = 0; for (let k = 0; k < n; k++) if (t >= names[k].at - 0.2) i = k;
      const N0 = names[i], ccx = cx, ccy = H * (land ? 0.5 : 0.43), R = Math.min(W, H) * (land ? 0.3 : 0.36);
      // حلقة الأسماء
      x.strokeStyle = P.gold; x.globalAlpha = 0.5; x.lineWidth = 1.5 * u; x.beginPath(); x.arc(ccx, ccy, R, 0, 7); x.stroke(); x.globalAlpha = 1;
      names.forEach((m, k) => {
        const a = -Math.PI / 2 + (k / Math.max(n, 6)) * Math.PI * 2, px = ccx + Math.cos(a) * R, py = ccy + Math.sin(a) * R, seen = t >= m.at - 0.2;
        x.fillStyle = k === i ? P.gold : seen ? P.panel : P.soft.replace(/[\d.]+\)$/, '.25)'); x.beginPath(); x.arc(px, py, 30 * u, 0, 7); x.fill();
        if (seen) { x.strokeStyle = P.gold; x.lineWidth = 1.5 * u; x.stroke(); }
        x.fillStyle = k === i ? (P.glow ? '#1b1405' : '#fff') : seen ? '#fff' : P.muted; x.font = TXT(15 * u); x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(m.n[1], px, py + 1 * u);
      });
      // النجمة والاسم الجاري
      const rot = t * 0.05; x.save(); x.translate(ccx, ccy); x.rotate(rot); x.translate(-ccx, -ccy); star8(ccx, ccy, R * 0.72, P.panel, P.gold); star8(ccx, ccy, R * 0.6, null, P.gold); x.restore();
      const pin = ease(clamp((t - (N0.at - 0.2)) / 0.6));
      x.save(); x.globalAlpha = pin; x.translate(ccx, ccy); x.scale(0.85 + 0.15 * pin, 0.85 + 0.15 * pin); x.translate(-ccx, -ccy);
      x.fillStyle = '#fff'; x.font = TXT(30 * u); x.fillText(AR(i + 1), ccx, ccy - R * 0.36);
      x.fillStyle = P.gold; x.font = TXT(78 * u); x.shadowColor = P.glow ? 'rgba(232,197,106,.6)' : 'transparent'; x.shadowBlur = 18 * u; x.fillText(N0.n[1], ccx, ccy + 4 * u); x.shadowBlur = 0;
      x.fillStyle = 'rgba(255,255,255,.75)'; x.font = UI(18 * u); x.fillText(`الاسم ${AR(i + 1)} من ${AR(n)}`, ccx, ccy + R * 0.34);
      x.restore();
      // المعنى والجملة الجارية
      const by = H * (land ? 0.86 : 0.75);
      x.fillStyle = P.earth ? '#fff7e6' : P.on; x.font = UI(24 * u); x.globalAlpha = pin; x.fillText(N0.n[2], cx, by); x.globalAlpha = 1;
      const si = sentAt(t), SS = sents[si];
      if (!land) drawPhrase(SS.toks, t, { x: 50 * u, y: H * 0.78, w: W - 100 * u, h: H * 0.13 }, { fsMax: 38 * u, fsMin: 24 * u, maxLines: 2, cur: P.gold, past: P.earth ? '#fff' : P.on, fut: P.earth ? '#fff' : P.on, keyTk: N0.tk });
      footer(t);
    }

    /* ——— العمودان: حوار الفاتحة (قال العبد / قال الله)، أو مقارنة بين فريقين تذكرهما الآيات ——— */
    const FATIHA = { 2: 'حمدني عبدي', 3: 'أثنى عليّ عبدي', 4: 'مجّدني عبدي', 5: 'هذا بيني وبين عبدي، ولعبدي ما سأل', 6: 'هذا لعبدي، ولعبدي ما سأل', 7: 'هذا لعبدي، ولعبدي ما سأل' };
    const G1 = ['~الذينامنوا', '=المومنين', '=المومنون', '=المتقين', '=المتقون', '~اصحابالجنه', '~اصحابالميمنه', '~اصحاباليمين', '=الابرار', '=المحسنين', '=الصابرين', '=المفلحون'];
    const G2 = ['~الذينكفروا', '=الكافرين', '=الكافرون', '=المنافقين', '=المنافقون', '~اصحابالنار', '~اصحابالمشامه', '~اصحابالشمال', '=الفجار', '=الظالمين', '=الظالمون', '=المجرمين', '=المجرمون', '=المكذبين'];
    const cols = (() => {
      if (segs.every((g) => g.s === 1)) {
        const rows = segs.filter((g) => FATIHA[g.a]).map((g) => ({ r: words(g.toks).length ? g.toks : [], at: firstAt(g.toks) - 0.15, l: FATIHA[g.a], lat: g.start + g.dur - 0.2 }));
        return rows.length ? { kind: 'fatiha', titles: ['قال العبد', 'قال الله'], rows } : null;
      }
      const grp = (toks) => {
        const ns = words(toks).map(nrm), j = ns.join('');
        // يعيد كلمة البداية وعنواناً من الكلمتين (مثل «الذين آمنوا»)؛ وتُقبل واو العطف أو فاؤه قبل العبارة
        const f = (L) => { for (const k of L) { if (k[0] === '~') { const ph = k.slice(1), i = ns.findIndex((w, q) => { const jj = ns.slice(q).join(''); return jj.startsWith(ph) || (/^[وف]/.test(jj) && jj.slice(1).startsWith(ph)); }); if (i >= 0) { const ws = words(toks); return { tk: ws[i], title: ws.slice(i, i + 2).map((w) => w.t).join(' ') }; } } else { const i = ns.findIndex((w) => hit && hit(w, k)); if (i >= 0) { const w = words(toks)[i]; return { tk: w, title: w.t }; } } } return null; };
        return [f(G1), f(G2)];
      };
      let side = 0, any = false; const heads = [null, null], items = [];
      for (const S of sents) {
        const [a, b] = grp(S.toks);
        if (a && !b) side = 0; else if (b && !a) side = 1; else if (a && b) side = 0;
        if (a && !heads[0]) heads[0] = a; if (b && !heads[1]) heads[1] = b; if (a || b) any = true;
        items.push({ toks: S.toks, side, at: S.t0 });
      }
      if (!any || !heads[0] || !heads[1]) return null;
      return { kind: 'cmp', titles: heads.map((h) => h.title.replace(/[\u06D6-\u06DC]/g, '').replace(/^[وف][\u064B-\u0652]*(?=[ٱا])/, '')), heads: heads.map((h) => h.tk), items };
    })();
    function frameCols(t) {
      if (!cols) return frameList(t);
      bg(t); header(t, hook || (cols.kind === 'fatiha' ? 'حوارٌ بينك وبين ربك' : null));
      const top = H * 0.17, bot = H * 0.88, colW = (W - 3 * 30 * u) / 2, xr = W - 30 * u - colW, xl = 30 * u;
      // عنوانا العمودين
      [[xr, 0], [xl, 1]].forEach(([xx, k]) => { x.fillStyle = k ? P.gold : P.panel; x.beginPath(); x.roundRect(xx, top - 34 * u, colW, 48 * u, 24 * u); x.fill(); x.fillStyle = k ? (P.glow ? '#1b1405' : '#fff') : '#fff'; x.textAlign = 'center'; x.textBaseline = 'middle';
        const h = cols.kind === 'cmp' ? cols.heads[k] : null; x.font = h ? fontOf(h, 28 * u) : TXT(28 * u); x.fillText(cols.titles[k], xx + colW / 2, top - 10 * u); });
      if (cols.kind === 'fatiha') {
        const rows = cols.rows, rh = Math.min(150 * u, (bot - top - 20 * u) / rows.length - 12 * u);
        rows.forEach((R, k) => {
          const y = top + 30 * u + k * (rh + 12 * u), a = ease(clamp((t - R.at) / 0.45)), b = ease(clamp((t - R.lat) / 0.5)); if (a <= 0) return;
          const on = t >= R.at && (k === rows.length - 1 || t < rows[k + 1].at);
          x.save(); x.globalAlpha = a; card(xr, y, colW, rh, on); drawPhrase(R.r, t, { x: xr + 14 * u, y: y + 6 * u, w: colW - 28 * u, h: rh - 12 * u }, { fsMax: 36 * u, fsMin: 20 * u, maxLines: 3, cur: P.gold2, past: P.ink, fut: P.ink }); x.restore();
          if (b > 0) { x.save(); x.globalAlpha = b; x.fillStyle = P.panel; x.beginPath(); x.roundRect(xl, y, colW, rh, 16 * u); x.fill(); x.strokeStyle = P.gold; x.lineWidth = 1.5 * u; x.stroke();
            x.fillStyle = P.gold; x.font = TXT(Math.min(34 * u, colW / Math.max(8, R.l.length) * 1.7)); x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(R.l, xl + colW / 2, y + rh / 2); x.restore();
            // خط يصل بين الدعاء والجواب
            x.save(); x.globalAlpha = b; x.strokeStyle = P.gold; x.setLineDash([4 * u, 5 * u]); x.lineWidth = 1.5 * u; x.beginPath(); x.moveTo(xr, y + rh / 2); x.lineTo(xl + colW, y + rh / 2); x.stroke(); x.restore(); }
        });
        x.fillStyle = P.earth ? '#fff' : P.muted; x.font = UI(18 * u); x.textAlign = 'center'; x.fillText('من حديث قدسي، رواه مسلم: «قسمتُ الصلاة بيني وبين عبدي نصفين…»', cx, bot + 22 * u);
      } else {
        const its = cols.items; let cur = 0; for (let k = 0; k < its.length; k++) if (t >= its[k].at) cur = k;
        [0, 1].forEach((sd) => {
          const mine = its.map((it, k) => ({ it, k })).filter((z) => z.it.side === sd && t >= z.it.at - 0.05), xx = sd ? xl : xr, vis = mine.slice(-3);
          const rh = Math.min(200 * u, (bot - top - 30 * u) / 3 - 12 * u);
          vis.forEach(({ it, k }, j) => { const y = top + 30 * u + j * (rh + 12 * u), a = ease(clamp((t - it.at) / 0.45)); x.save(); x.globalAlpha = a; card(xx, y, colW, rh, k === cur); drawPhrase(it.toks, t, { x: xx + 14 * u, y: y + 6 * u, w: colW - 28 * u, h: rh - 12 * u }, { fsMax: 34 * u, fsMin: 20 * u, maxLines: 4, cur: P.gold2, past: P.ink, fut: P.ink, keyTk: cols.heads[sd] }); x.restore(); });
        });
      }
      footer(t);
    }

    /* ——— السؤال والجواب: يظهر السؤال كبيراً ثم يأتي الجواب في بطاقة ——— */
    const QW = ['سالك', 'سالوك', 'سالتهم', 'سالتم', '=هل', '=كيف', '=ماذا', '=متي', '=اين', '=ايان', 'يسالونك', 'يسلونك', 'يستفتونك', '=ارءيت', '=ارءيتم', '=افرءيتم', '=افرءيت', '=اءله', '=ءاله', '=افلا', '=اولم', '=افمن', '=افرايتم', '=ارايتم', '=ارايت', '~ماادراك', '=اانتم', '=اليس'];
    const qa = (() => {
      const isQ = (S) => { const ws = words(S.toks).slice(0, 4).map(nrm), j = ws.join(''); if (S.g.a === 1 && ws[0] === 'الم') return false; return QW.some((k) => (k[0] === '~' ? j.includes(k.slice(1)) : ws.some((w) => hit && hit(w, k)))) || (ws[0] === 'الم' && S.g.a > 1); };
      // إن جاء الجواب في الجملة نفسها («وإذا سألك عبادي عني فإني قريب»، «يسألونك… قل…») يُفصل عندها
      const cut = (S) => {
        const ws = words(S.toks); let k = -1;
        for (let i = 2; i < ws.length; i++) { const n = nrm(ws[i]); if (n === 'قل' || (n.length > 2 && n[0] === 'ف')) { k = i; break; } }
        if (k < 0) return [S, null];
        const ti = S.toks.indexOf(ws[k]);
        return [{ g: S.g, toks: S.toks.slice(0, ti), t0: S.t0, i: S.i }, { g: S.g, toks: S.toks.slice(ti), t0: ws[k].at - 0.2, i: S.i }];
      };
      const pairs = []; let p = null;
      for (const S of sents) { if (isQ(S)) { const [q, a] = cut(S); p = { q, a: a ? [a] : [] }; pairs.push(p); } else if (p) p.a.push(S); }
      if (pairs.length) return pairs;
      // لا سؤال في الآيات: أول جملة «مقدّمة» وما بعدها «تتمّة»، حتى يظهر القالب كما اختاره المستخدم
      if (!sents.length) return null;
      if (sents.length > 1) return Object.assign([{ q: sents[0], a: sents.slice(1) }], { fake: 1 });
      const S = sents[0], ws = words(S.toks); if (ws.length < 4) return null;
      const [q, a] = cut(S); if (a) return Object.assign([{ q, a: [a] }], { fake: 1 });
      const ti = S.toks.indexOf(ws[Math.ceil(ws.length / 2)]);
      return Object.assign([{ q: { g: S.g, toks: S.toks.slice(0, ti), t0: S.t0 }, a: [{ g: S.g, toks: S.toks.slice(ti), t0: S.toks[ti].at - 0.2 }] }], { fake: 1 });
    })();
    function frameQA(t) {
      if (!qa) return frameSent(t);
      bg(t); header(t);
      let i = 0; for (let k = 0; k < qa.length; k++) if (t >= qa[k].q.t0) i = k;
      const Pq = qa[i], fin = i > 0 ? ease(clamp((t - Pq.q.t0) / 0.5)) : 1;
      x.save(); x.globalAlpha = fin;
      // السؤال
      const qy = H * (land ? 0.18 : 0.17), qh = H * (land ? 0.3 : 0.26);
      pill(qa.fake ? 'تأمّل' : qa.length > 1 ? `السؤال ${AR(i + 1)} من ${AR(qa.length)}` : 'سؤال', cx, qy, P.gold, P.glow ? '#1b1405' : '#fff');
      x.fillStyle = P.panel; x.beginPath(); x.roundRect(W * 0.07, qy + 24 * u, W * 0.86, qh, 26 * u); x.fill();
      x.beginPath(); x.moveTo(cx - 20 * u, qy + 24 * u + qh); x.lineTo(cx + 20 * u, qy + 24 * u + qh); x.lineTo(cx, qy + 24 * u + qh + 26 * u); x.fill();
      x.fillStyle = P.gold; x.font = TXT(140 * u); x.textAlign = 'center'; x.globalAlpha = fin * 0.15; if (!qa.fake) x.fillText('؟', W * 0.16, qy + 24 * u + qh * 0.55); x.globalAlpha = fin;
      drawPhrase(Pq.q.toks, t, { x: W * 0.1, y: qy + 34 * u, w: W * 0.8, h: qh - 20 * u }, { fsMax: 52 * u, fsMin: 28 * u, maxLines: 3, cur: P.gold, past: '#ffffff', fut: '#ffffff' });
      // الجواب
      const ay = qy + qh + 80 * u, ah = H * 0.88 - ay;
      if (Pq.a.length) {
        const A0 = Pq.a[0], ain = ease(clamp((t - A0.t0) / 0.5));
        if (ain > 0) {
          let ai = 0; for (let k = 0; k < Pq.a.length; k++) if (t >= Pq.a[k].t0) ai = k;
          x.globalAlpha = fin * ain; pill(qa.fake ? 'ثم' : 'الجواب', cx, ay, P.panel, '#fff'); card(W * 0.07, ay + 24 * u, W * 0.86, ah - 24 * u, true, 22 * u);
          drawPhrase(Pq.a[ai].toks, t, { x: W * 0.1, y: ay + 34 * u, w: W * 0.8, h: ah - 44 * u }, { fsMax: 50 * u, fsMin: 26 * u, maxLines: 4, cur: P.gold2, past: P.ink, fut: P.ink });
        }
      }
      x.restore();
      footer(t);
    }

    // العنوان الافتتاحي (لكل القوالب)
    function drawHookCard(t, col, sub) {
      if (!intro || t > intro) return false;
      const a = Math.min(ease(clamp(t / 0.45)), 1 - ease(clamp((t - (intro - 0.5)) / 0.5)));
      x.save(); x.globalAlpha = a; x.textAlign = 'center'; x.textBaseline = 'middle'; x.direction = 'rtl';
      const ws = hook.split(/\s+/), half = Math.ceil(ws.length / 2), lines = ws.length > 3 ? [ws.slice(0, half).join(' '), ws.slice(half).join(' ')] : [hook];
      const fs = Math.min(84 * u, (W - 120 * u) / Math.max(...lines.map((l) => l.length)) * 2.2), y0 = H * 0.44 - (lines.length - 1) * fs * 0.6;
      lines.forEach((l, k) => { x.font = TXT(fs); x.fillStyle = k === lines.length - 1 ? col.gold : col.on; x.fillText(l, cx, y0 + k * fs * 1.25 + (1 - a) * 20 * u); });
      x.strokeStyle = col.gold; x.lineWidth = 1.5 * u; const ly = y0 + lines.length * fs * 1.25 - fs * 0.2; x.beginPath(); x.moveTo(cx - 90 * u, ly); x.lineTo(cx + 90 * u, ly); x.stroke();
      x.fillStyle = col.muted; x.font = UI(24 * u); x.fillText(sub, cx, ly + 36 * u);
      x.restore(); return true;
    }
    const frame = (t) => {
      x.setTransform(1, 0, 0, 1, 0, 0); x.globalAlpha = 1; x.shadowBlur = 0;
      if (intro && t < intro) { bg(t); drawHookCard(t, P, hookSub); footer(t); return; }
      if (mode === 'evo') frameEvo(t); else if (mode === 'list') frameList(t); else if (mode === 'circle') frameCircle(t); else if (mode === 'cols') frameCols(t); else if (mode === 'qa') frameQA(t); else frameSent(t);
      if (intro && t < intro + 0.5) { /* تلاشي العنوان مكتمل؛ لا شيء */ }
    };
    return { frame, drawHookCard, stages, sents, listItems, names, cols, qa, P, occ };
  }
  /* ———— المخرج التلقائي: يقرأ الآيات ويختار طريقة العرض الأنسب لمعناها ————
     الترتيب: حوار الفاتحة، ثم سؤال له جواب، ثم مقارنة بين فريقين، ثم مراحل متتابعة (٣ رموز مختلفة فأكثر)،
     ثم تعداد (٤ عناصر فأكثر)، ثم أسماء الله الحسنى (٣ فأكثر)، ثم مشاهد تتبع المعنى، ثم جمل مرقّمة للآيات الطويلة. */
  const MODE_NAME = { text: 'نص الآيات فقط', sent: 'الجمل المرقّمة', evo: 'الرمز المتطوّر', list: 'القائمة المرقّمة', circle: 'الدائرة (أسماء الله الحسنى)', cols: 'العمودان', qa: 'السؤال والجواب' };
  const DARK = new Set(['night', 'cosmos', 'hereafter', 'light', 'kaaba', 'aqsa', 'tur', 'storm', 'calm', 'kahf']);
  function direct(segs) {
    const QS = window.QScenes;
    const A = make({ x: null, W: 720, H: 1280, u: 1, land: false, segs, mode: 'sent', pal: 'night', fontOf: () => '', AR: String, sName: String, reciter: '', intro: 0, hook: '', hookSub: '', END: 1, layoutTok: null });
    // الرمز المتطوّر للمراحل الحقيقية فقط (أطوار الخلق، الضعف والقوة)؛ وصف الطبيعة تتولاه المشاهد
    const stg = stagesOf(segs, QS).filter((z) => z.tk && z.stage), syms = new Set(stg.map((z) => z.sym));
    const enumN = A.listItems.length > A.sents.length ? A.listItems.length : 0;
    const shots = QS ? QS.shots(segs, 'full') : [], strong = shots.filter((z) => z.id !== 'calm');
    const dom = (() => { const c = {}; shots.forEach((z) => { c[z.id] = (c[z.id] || 0) + z.text.split(' ').length; }); return Object.keys(c).sort((a, b) => c[b] - c[a])[0] || 'calm'; })();
    // سؤال حقيقي له جواب: «يسألونك/يستفتونك»، أو جواب يبدأ بـ«قل»؛ أما الاستفهام البلاغي (هل في ذلك قسم…) فلا يغلب المشاهد
    const nq = (S) => S.toks.filter((t) => !t.num).map((t) => (QS ? QS.norm(t.t).replace(/\s+/g, '') : t.t));
    const qaReal = !!(A.qa && A.qa.some((q) => { const w = nq(q.q); return q.a.length && (w.some((x) => /^(و|ف)?(يسالونك|يسلونك|يستفتونك)/.test(x)) || nq(q.a[0])[0] === 'قل'); }));
    let mode, why;
    // القوالب حسب بناء الآيات، وإلا نص الآيات بتصميم المستخدم
    if (A.cols && A.cols.kind === 'fatiha') { mode = 'cols'; why = 'حوار الفاتحة بين العبد وربه'; }
    else if (qaReal) { mode = 'qa'; why = 'في الآيات سؤال يتبعه جواب'; }
    else if (A.cols) { mode = 'cols'; why = `مقارنة بين «${A.cols.titles[0]}» و«${A.cols.titles[1]}»`; }
    else if (syms.size >= 3) { mode = 'evo'; why = 'مراحل متتابعة: ' + stg.map((z) => z.tk.t.replace(/[ۖ-ۜ]/g, '')).join(' ← '); }
    else if (A.qa && A.qa.some((q) => q.a.length)) { mode = 'qa'; why = 'في الآيات سؤال يتبعه جواب'; }
    else if (enumN >= 4 && enumN >= segs.length * 2) { mode = 'list'; why = `تعداد من ${enumN} عناصر`; }
    else if (A.names.length >= 5) { mode = 'circle'; why = 'أسماء الله الحسنى: ' + A.names.map((n) => n.n[1]).join('، '); }
    else if (A.sents.length >= 3 && segs.length <= 3) { mode = 'sent'; why = `آية طويلة تُعرض في ${A.sents.length} جمل`; }
    else { mode = 'text'; why = 'نص الآيات بالتصميم الذي تختاره'; }
    const nature = !DARK.has(dom);
    const pal = mode === 'evo' ? (nature ? 'earth' : 'night') : DARK.has(dom) ? 'night' : 'paper';
    return { mode, why, pal, name: MODE_NAME[mode], shots, ana: A, stages: stg };
  }
  window.QTpl = { make, PAL, suggestHook, sentences, LEX, stagesOf, occasion, NAMES, direct, MODE_NAME };
})();
