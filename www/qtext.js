'use strict';
/* نص المصحف العثماني برواية حفص (data/uthmani.json)
   المصدر: quran.com (text_uthmani)، وقد طوبقت حروفه آليّاً مع النص الرسمي لمجمع الملك فهد (text_qpc_hafs)
   فتطابقت الآيات كلها (٦٢٣٦ آية) حرفاً حرفاً. يُستعمل للنسخ والفيديو والبحث وصورة الآية،
   أما العرض للقراءة فبخطوط المجمّع نفسها (qpc.js). */
(function () {
  let idx = null, byPage = null, all = null, P = null;
  function load() {
    if (all) return Promise.resolve(all);
    return P || (P = fetch('data/uthmani.json').then((r) => { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); }).then((d) => {
      idx = {}; byPage = {};
      for (const x of d) { idx[x.s + ':' + x.a] = x; (byPage[x.p] = byPage[x.p] || []).push(x); }
      all = d; return d;
    }).catch((e) => { P = null; throw e; }));
  }
  window.QT = {
    load,
    get: async (s, a) => { await load(); return idx[s + ':' + a] || null; },
    getSync: (s, a) => (idx ? idx[s + ':' + a] || null : null),
    page: async (p) => { await load(); return byPage[p] || []; },
    // النص مع حذف علامة الحزب ۞ في أول بعض الآيات
    plain: async (s, a) => { await load(); const x = idx[s + ':' + a]; return x ? x.t.replace(/^۞\s*/, '') : ''; }
  };
  load().catch(() => {});
})();
