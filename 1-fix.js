/* نجوم الصغار - fix v3: iOS-safe audio (sliced mp3 sprites, silent-switch unlock) + picture-based quizzes for non-readers */
(function () {
var SILENT = 'data:audio/mpeg;base64,SUQzBAAAAAAAI1RTU0UAAAAPAAADTGF2ZjYyLjEyLjEwMwAAAAAAAAAAAAAA/+M4wAAAAAAAAAAAAEluZm8AAAAPAAAABgAAAogAcXFxcXFxcXFxcXFxcXFxcY6Ojo6Ojo6Ojo6Ojo6Ojo6OqqqqqqqqqqqqqqqqqqqqqsfHx8fHx8fHx8fHx8fHx8fH4+Pj4+Pj4+Pj4+Pj4+Pj4+P/////////////////////AAAAAExhdmM2Mi4yOAAAAAAAAAAAAAAAACQDcAAAAAAAAAKIn9Uq5gAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA/+MYxAAAAANIAAAAAExBTUUzLjEwMFVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVMQU1FMy4xMDBVVVVVVVVVVVVV/+MYxDsAAANIAAAAAFVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVMQU1FMy4xMDBVVVVVVVVVVVVV/+MYxHYAAANIAAAAAFVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVV/+MYxLEAAANIAAAAAFVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVV/+MYxMQAAANIAAAAAFVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVV/+MYxMQAAANIAAAAAFVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVV';
var SPRF = { ar: 'snd-ar.mp3', names: 'snd-names.mp3', en: 'snd-en.mp3', dua: 'snd-dua.mp3', gm: 'snd-gm.mp3', g2: '4-snd-g2.mp3', g2b: '5-snd-g2b.mp3', g2g: '6-snd-g2g.mp3', nb: 'snd-nb.mp3', ng: 'snd-ng.mp3' };
var SKIP = 0.0460833, PRE = 0.16, POST = 0.30, PAD0 = 0.03, PAD1 = 0.06, CACHE_MAX = 160;
A.sp = {}; A.cb = new Map(); A.fail = 0; A.mode = 'buf'; A.h = null; A.sil = null;

/* ---- context + unlock (iOS: resume inside a real touch, bypass the silent switch) ---- */
window.ctx = function () {
  if (!A.ctx) { try { A.ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { } }
  if (A.ctx && A.ctx.state !== 'running') { try { var p = A.ctx.resume(); if (p && p.catch) p.catch(function () { }); } catch (e) { } }
  return A.ctx;
};
function unlockAudio() {
  try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch (e) { }
  var c = window.ctx();
  if (c && !A.kick) { try { var b = c.createBuffer(1, 1, 22050), s = c.createBufferSource(); s.buffer = b; s.connect(c.destination); s.start(0); A.kick = true; } catch (e) { } }
  try {
    if (!A.sil) { var a = new Audio(); a.src = SILENT; a.loop = true; a.preload = 'auto'; a.setAttribute('playsinline', ''); A.sil = a; }
    if (A.sil.paused) { var pp = A.sil.play(); if (pp && pp.catch) pp.catch(function () { }); }
  } catch (e) { }
  prefetch();
}
['touchstart', 'touchend', 'pointerup', 'click', 'keydown'].forEach(function (ev) { addEventListener(ev, unlockAudio, { capture: true, passive: true }); });
document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'visible') { A.kick = false; if (A.ctx && A.ctx.state !== 'running') { try { A.ctx.resume(); } catch (e) { } } } });

/* ---- mp3 sprite parsing + slicing (CBR): decode only the clip that is needed, not 1000 s of audio ---- */
var BR1 = [0, 32, 40, 48, 56, 64, 80, 96, 112, 128, 160, 192, 224, 256, 320], BR2 = [0, 8, 16, 24, 32, 40, 48, 56, 64, 80, 96, 112, 128, 144, 160], SRT = { 3: [44100, 48000, 32000], 2: [22050, 24000, 16000], 0: [11025, 12000, 8000] };
function parseMp3(ab) {
  var u = new Uint8Array(ab), p = 0;
  if (u[0] === 0x49 && u[1] === 0x44 && u[2] === 0x33) p = 10 + ((u[6] & 127) << 21 | (u[7] & 127) << 14 | (u[8] & 127) << 7 | (u[9] & 127));
  function hdr(q) {
    if (u[q] !== 255 || (u[q + 1] & 0xe0) !== 0xe0) return null;
    var v = (u[q + 1] >> 3) & 3, l = (u[q + 1] >> 1) & 3; if (l !== 1 || v === 1) return null;
    var bi = u[q + 2] >> 4, si = (u[q + 2] >> 2) & 3, pad = (u[q + 2] >> 1) & 1; if (!bi || bi === 15 || si === 3) return null;
    var br = (v === 3 ? BR1 : BR2)[bi] * 1000, sr = SRT[v][si];
    return { size: Math.floor((v === 3 ? 144 : 72) * br / sr) + pad, spf: v === 3 ? 1152 : 576, sr: sr };
  }
  while (p < u.length - 4 && !hdr(p)) p++;
  var h = hdr(p); if (!h) throw new Error('no mp3 frame');
  for (var i = p + 4; i < p + 64; i++) if ((u[i] === 73 && u[i + 1] === 110 && u[i + 2] === 102 && u[i + 3] === 111) || (u[i] === 88 && u[i + 1] === 105 && u[i + 2] === 110 && u[i + 3] === 103)) { p += h.size; h = hdr(p); break; }
  if (!h) throw new Error('no audio frame');
  return { ab: ab, start: p, fb: h.size, spf: h.spf, sr: h.sr };
}
function sprite(k) {
  if (A.sp[k]) return A.sp[k];
  return A.sp[k] = fetch(SPRF[k]).then(function (r) { if (!r.ok) throw new Error('http ' + r.status); return r.arrayBuffer(); }).then(parseMp3).catch(function (e) { delete A.sp[k]; throw e; });
}
function prefetch() {
  if (A.pf) return; A.pf = true;
  var p = null; try { p = P(); } catch (e) { }
  var order = ['g2', 'gm'].concat(p ? (p.g === 'f' ? ['g2g', 'ng'] : ['g2b', 'nb']) : ['g2b', 'nb', 'g2g', 'ng']).concat(['names', 'ar', 'dua', 'en']);
  (function next(i) { if (i >= order.length) return; sprite(order[i]).then(function () { next(i + 1); }, function () { setTimeout(function () { next(i + 1); }, 500); }); })(0);
}
window.loadAudio = function () { window.ctx(); prefetch(); return Promise.resolve(); };
function decode(ab) { var c = window.ctx(); return new Promise(function (res, rej) { var r = c.decodeAudioData(ab, res, rej); if (r && r.then) r.then(res, rej); }); }
window.clip = function (id) {
  var m = D.man || {}, e, k;
  if ((e = m.gm && m.gm[id])) k = 'gm';
  else { k = g2of(id); e = m[k] && m[k][id]; if (!e) { k = sprOf(id); e = m[k] && m[k][id]; } }
  return e ? { id: id, k: k, s: e[0], d: e[1] } : null;
};
function clipBuf(cl) {
  var hit = A.cb.get(cl.id); if (hit) { A.cb.delete(cl.id); A.cb.set(cl.id, hit); return Promise.resolve(hit); }
  return sprite(cl.k).then(function (sp) {
    var T = sp.spf / sp.sr, f0 = Math.max(0, Math.floor((cl.s + SKIP - PRE) / T)), f1 = Math.ceil((cl.s + SKIP + cl.d + POST) / T);
    var b0 = sp.start + f0 * sp.fb, b1 = Math.min(sp.ab.byteLength, sp.start + f1 * sp.fb);
    return decode(sp.ab.slice(b0, b1)).then(function (buf) {
      var it = { b: buf, off: cl.s + SKIP - f0 * T };
      A.cb.set(cl.id, it); if (A.cb.size > CACHE_MAX) A.cb.delete(A.cb.keys().next().value);
      return it;
    });
  });
}
function playHtml(cl, tok) {
  return new Promise(function (res) {
    var a = A.h || (A.h = new Audio()), iv, done = false;
    function fin() { if (done) return; done = true; clearInterval(iv); try { a.pause(); } catch (e) { } res(); }
    function go() {
      try { a.currentTime = Math.max(0, cl.s - 0.02); } catch (e) { }
      var pp = a.play(); if (pp && pp.catch) pp.catch(fin);
      iv = setInterval(function () { if (tok !== A.token || a.currentTime >= cl.s + cl.d + 0.05) fin(); }, 30);
    }
    try {
      if (a.dataset.k !== cl.k) { a.src = SPRF[cl.k]; a.dataset.k = cl.k; a.load(); }
      if (a.readyState >= 1) go(); else { a.onloadedmetadata = go; setTimeout(fin, 9000); }
    } catch (e) { fin(); }
  });
}
function playClip(cl, tok) {
  var c = window.ctx(), pre = Promise.resolve();
  if (c && c.state !== 'running') pre = Promise.race([c.resume(), sleep(500)]).catch(function () { });
  return pre.then(function () {
    if (!c || A.mode === 'html') return null;
    return clipBuf(cl).catch(function (e) { A.fail++; console.warn('slice decode failed', cl.id, e); if (A.fail >= 3) A.mode = 'html'; return null; });
  }).then(function (it) {
    if (tok !== A.token) return;
    if (it) return new Promise(function (res) {
      var src = c.createBufferSource(); src.buffer = it.b; src.connect(c.destination);
      A.cur = src; src.onended = res;
      try { src.start(0, Math.max(0, it.off - PAD0), cl.d + PAD0 + PAD1); } catch (e) { return res(); }
      setTimeout(res, (cl.d + 0.8) * 1000);
    });
    return playHtml(cl, tok);
  });
}
window.say = async function (seq, o) {
  o = o || {};
  if (S.mute) return;
  var tok = ++A.token; stopAll();
  if (!Array.isArray(seq)) seq = [seq];
  window.ctx(); prefetch();
  var mas = $('.mascot'); if (mas && o.talk !== false) mas.classList.add('talk');
  for (var i = 0; i < seq.length; i++) {
    var it = seq[i];
    if (tok !== A.token) return;
    if (typeof it === 'number') { await sleep(it); continue; }
    if (it && it.t) { await speakText(it.t, it.l); continue; }
    if (it && it.u) { await playUrl(it.u); continue; }
    var cl = window.clip(it); if (!cl) continue;
    await playClip(cl, tok);
    await sleep(40);
  }
  if (mas) mas.classList.remove('talk');
};
var _stop = window.stopAll;
window.stopAll = function () { _stop(); try { if (A.h) A.h.pause(); } catch (e) { } };

/* ---- picture-based quizzes for children who cannot read ---- */
var kg = function () { var p = P(); return !!p && (p.grade === 'kg' || p.grade === 'pre'); };
var picL = function (e, lb) { return '<span class="pic">' + e + '</span>' + (lb ? '<small class="lb">' + lb + '</small>' : ''); };
var DUAE = { food_before: '🍽️', food_after: '🥛😋', sleep: '😴🌙', wake: '☀️🥱', leave: '🚪🏠', sneeze: '🤧', sneeze_reply: '🤲🤧', salam: '👋🤝', h_smile: '😁', h_kind: '💬💛', h_mercy: '🐱❤️', h_love: '🤗👬' };
var EM = {
  'إلى البحر': '🏖️', 'إلى السوق': '🛒', 'إلى المدرسة': '🏫', 'الحليب': '🥛', 'العصير': '🧃', 'الماء': '💧', 'تحت السرير': '🛏️', 'في الحديقة': '🌳', 'في المطبخ': '🍳',
  'بذرة': '🌱', 'حجراً': '🪨', 'كتاباً': '📕', 'بالماء': '💧', 'بالحليب': '🥛', 'بالعصير': '🧃', 'خضراء': '🟩', 'حمراء': '🟥', 'زرقاء': '🟦',
  'جزرة كبيرة': '🥕', 'تفاحة': '🍎', 'موزة': '🍌', 'السنجاب': '🐿️', 'الفيل': '🐘', 'القط': '🐱', 'قسم الجزرة': '✂️🥕', 'هرب بالجزرة': '🏃🥕', 'رمى الجزرة': '🗑️🥕',
  'قلعة من الرمل': '🏰', 'بيتاً من الخشب': '🏠', 'جسراً': '🌉', 'عند الغروب': '🌇', 'في الصباح': '🌅', 'في منتصف الليل': '🌙',
  'قبل الجرس': '⏰', 'بعد الجرس': '🐢', 'في الإجازة': '🏝️', 'من يجتهد ينجح': '💪🏆', 'لا تتعب نفسك': '😴', 'العب فقط': '🎮',
  'من الأقوى': '💪', 'من الأجمل': '🌸', 'من الأسرع': '🏃', 'هبت بشدة': '🌬️', 'نامت': '😴', 'غنت': '🎤', 'الشمس': '☀️', 'الريح': '🌬️', 'المطر': '🌧️',
  'السماء': '🌤️', 'الكتاب': '📕', 'الشنطة': '🎒', 'الشجرة': '🌳', 'السيارة': '🚗', 'القلم': '✏️', 'الكرسي': '🪑', 'الحذاء': '👟', 'الجو': '☁️', 'البحر': '🌊', 'الأرض': '🌍',
  'حذاء': '👟', 'قبعة': '🧢', 'قميص': '👕', 'الليل': '🌙', 'الظهر': '☀️', 'الصباح': '🌅', 'الغابة': '🌲', 'البيت': '🏠', 'المدرسة': '🏫', 'السحاب': '☁️',
  'الفرشاة': '🪥', 'المقص': '✂️', 'الملعقة': '🥄', 'المطبخ': '🍳', 'الحديقة': '🌳', 'المرضى': '🤒', 'الكتب': '📚', 'السيارات': '🚗', 'اللبن': '🥛', 'الورق': '📄', 'الصوف': '🧶',
  'المسطرة': '📏', 'الخريف': '🍂', 'الصيف': '☀️', 'الربيع': '🌸', 'الزرافة': '🦒', 'الأرنب': '🐰', 'النحلة': '🐝', 'الذبابة': '🪰', 'الفراشة': '🦋'
};
function toPics(q, map, labelFn) {
  q.choices.forEach(function (c) { var e = map(c); c._v = c.v; c.l = picL(e, labelFn ? labelFn(c) : ''); c.cls = 'pic'; });
}
function kid(q) {
  if (!q || q._k) return q; q._k = 1;
  var pr = q.prompt, ch = q.choices;
  if (pr === 'اسمع واختار الدعاء أو الحديث' && ch) {
    toPics(q, function (c) { return DUAE[c.v] || '🤲'; }, function (c) { var d = D.duas.find(function (y) { return y.id === c.v; }); return d ? d.t : ''; });
    q.big = '🎧'; return q;
  }
  if (kg() && ch) {
    if (pr === 'إيه اسم الصورة؟') {
      var wm = function (w) { var x = D.words.find(function (y) { return y.w === w; }); return x ? x.e : '❓'; };
      ch.forEach(function (c) { c.v = wm(c.v); c.l = picL(c.v); c.cls = 'pic'; }); q.ans = wm(q.ans); q.prompt = 'اسمع واختار الصورة'; q.big = '🔊'; q.dir = undefined; return q;
    }
    if (pr === 'Listen and choose' || pr === 'What is this?') {
      var em = function (w) { var x = D.enw.find(function (y) { return y.w === w; }); return x ? x.e : '❓'; };
      ch.forEach(function (c) { c.v = em(c.v); c.l = picL(c.v); c.cls = 'pic'; }); q.ans = em(q.ans); q.prompt = 'Listen and choose'; q.big = '🔊'; return q;
    }
    if (pr === 'أي حركة هذه؟' && q.snd && q.snd[0]) {
      var L = String(q.snd[0]).split(':')[1];
      ch.forEach(function (c) { var k = c.v; c.l = (D.syl[k] && D.syl[k][L]) || c.l; c.cls = ''; c.snd = ['sy:' + L + ':' + k]; });
      q.prompt = 'اسمع واختار'; q.big = '🔊'; q.dir = undefined; return q;
    }
  }
  if (ch && ch.length && ch.every(function (c) { return typeof c.v === 'string' && EM[c.v]; }) && q.big !== '🎧') {
    toPics(q, function (c) { return EM[c.v]; }, function (c) { return c.v; });
  }
  return q;
}
var _runQuiz = window.runQuiz;
window.runQuiz = function (cfg) { var g = cfg.gen; cfg = Object.assign({}, cfg, { gen: function (i) { return kid(g(i)); } }); return _runQuiz(cfg); };
var _sg = window.surahGen;
window.surahGen = function (s) {
  var g = _sg(s);
  return function (i) {
    var k = kg(), q = g(k ? i - (i % 3) : i);
    if (k && q && q.choices && q.snd && q.snd[0] && q.snd[0].u) q.choices.forEach(function (c) { c.l = '<span class="hr" data-u="' + ayUrl(s.n, c.v + 1) + '">🔊</span>' + c.l; });
    return q;
  };
};
var _nq = window.nextQ;
window.nextQ = function () {
  _nq();
  try { $$('.hr').forEach(function (sp) { sp.addEventListener('click', function (e) { e.stopPropagation(); e.preventDefault(); say([{ u: sp.dataset.u }]); }); }); } catch (e) { }
};
var st = document.createElement('style');
st.textContent = '.ch.pic{font-size:20px;min-height:116px;padding:10px 6px;position:relative}.ch .pic{display:block;font-size:62px;line-height:1.15}.ch .lb{display:block;font-size:13px;color:#667;font-weight:600;margin-top:3px;font-family:Cairo,sans-serif}.ch .hr{display:inline-block;font-size:22px;background:#eef;border-radius:999px;padding:4px 12px;margin-bottom:6px}';
document.head.appendChild(st);
})();
