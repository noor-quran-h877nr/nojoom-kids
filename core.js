'use strict';
/* نجوم الصغار v2 - core: state, audio, effects, quiz engine */
const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];
const rnd = n => Math.floor(Math.random() * n);
const pick = a => a[rnd(a.length)];
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = rnd(i + 1);[a[i], a[j]] = [a[j], a[i]]; } return a; };
const sample = (a, k, ex = []) => shuffle(a.filter(x => !ex.includes(x))).slice(0, k);
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const sleep = ms => new Promise(r => setTimeout(r, ms));
const D = { };               // loaded content
let DATA_READY = null;

const GRADES = [
  { id: 'kg', n: 'الروضة', e: '🧸', c: ['#ff8a5c', '#ff5252'] },
  { id: 'pre', n: 'التمهيدي', e: '🎈', c: ['#ffd24d', '#ffa51a'] },
  { id: 'g1', n: 'الصف الأول', e: '🚀', c: ['#38a9ff', '#6c63ff'] },
  { id: 'g2', n: 'الصف الثاني', e: '🌈', c: ['#ff6bb0', '#c04cf4'] },
  { id: 'g3', n: 'الصف الثالث', e: '🦉', c: ['#2fc77a', '#12a39a'] },
  { id: 'g4', n: 'الصف الرابع', e: '🏆', c: ['#7c5cff', '#4b36c9'] }
];
const GI = id => Math.max(0, GRADES.findIndex(g => g.id === id));
const AVS = { m: ['🦁', '🐻', '🐯', '🐵', '🐼', '🚀', '🦊', '🐸'], f: ['🦄', '🐰', '🐱', '🐼', '🦋', '🌸', '🐥', '🐨'] };

/* ---------- storage ---------- */
let S;
try { S = JSON.parse(localStorage.getItem('nj2') || 'null'); } catch (e) { S = null; }
if (!S) S = { players: [], cur: null, mute: false, pin: '' };
const save = () => { try { localStorage.setItem('nj2', JSON.stringify(S)); } catch (e) { } };
const P = () => S.players.find(p => p.id === S.cur);
const dayKey = (d = new Date()) => new Date(d.getTime() - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 10);
function newPlayer(name, g, av, grade) {
  return { id: 'p' + Date.now(), name, g, av, grade, stars: 0, sub: {}, acc: {}, days: {}, prog: {}, stk: 0, last: '', goal: 10, perfect: 0, quran: {}, rec: 'Alafasy_128kbps', created: Date.now() };
}
function today(p) { const k = dayKey(); p.days[k] = p.days[k] || { s: 0, t: 0 }; return p.days[k]; }
function streak(p) {
  let n = 0; const d = new Date();
  if (!p.days[dayKey(d)] || !p.days[dayKey(d)].s) d.setDate(d.getDate() - 1);
  while (p.days[dayKey(d)] && p.days[dayKey(d)].s) { n++; d.setDate(d.getDate() - 1); }
  return n;
}
/* active time tracker: counts seconds while the user interacted in the last 45s */
let lastTouch = 0;
addEventListener('pointerdown', () => { lastTouch = Date.now(); });
setInterval(() => { const p = P(); if (p && document.visibilityState === 'visible' && Date.now() - lastTouch < 45000) { today(p).t += 5; save(); } }, 5000);

/* ---------- stickers ---------- */
const STICKERS = ['🦁', '🐼', '🦄', '🐙', '🦋', '🐬', '🚀', '🌈', '🍉', '🎨', '🎸', '⚽', '🏰', '🚂', '🦖', '🐢', '🌻', '🍦', '🎈', '👑'];
const STICKER_EVERY = 8;

/* ---------- audio ---------- */
const A = { ctx: null, bufs: {}, ready: false, token: 0, loading: null };
const SPR = { ar: 'snd-ar.mp3', names: 'snd-names.mp3', en: 'snd-en.mp3', dua: 'snd-dua.mp3', gm: 'snd-gm.mp3', g2: '4-snd-g2.mp3' };
const SPRG2 = { g2b: '5-snd-g2b.mp3', g2g: '6-snd-g2g.mp3' };
const SPRG = { nb: 'snd-nb.mp3', ng: 'snd-ng.mp3' };
function sprOf(id) { return id.startsWith('sb:') ? 'nb' : id.startsWith('sg:') ? 'ng' : id.startsWith('n:') ? 'names' : /^(el|ew|ep):/.test(id) ? 'en' : /^(d|st):/.test(id) ? 'dua' : 'ar'; }
function ctx() {
  if (!A.ctx) { try { A.ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { } }
  if (A.ctx && A.ctx.state === 'suspended') A.ctx.resume();
  return A.ctx;
}
function loadOne(k, f) {
  const c = ctx(); A.pend = A.pend || {}; if (!c || A.bufs[k]) return Promise.resolve(); if (A.pend[k]) return A.pend[k];
  return A.pend[k] = (async () => {
    try { const r = await fetch(f); if (!r.ok) return; const ab = await r.arrayBuffer(); A.bufs[k] = await new Promise((res, rej) => c.decodeAudioData(ab, res, rej)); }
    catch (e) { console.warn('audio', k, e); }
  })();
}
function loadAudio() {
  const c = ctx(); if (!c) return Promise.resolve();
  const p = P(), gk = p ? (p.g === 'f' ? 'ng' : 'nb') : null;
  const jobs = Object.entries(SPR).map(([k, f]) => loadOne(k, f));
  if (gk) { jobs.push(loadOne(gk, SPRG[gk])); const g2k = p.g === 'f' ? 'g2g' : 'g2b'; jobs.push(loadOne(g2k, SPRG2[g2k])); }
  A.loading = Promise.all(jobs).then(() => { A.ready = true; });
  return A.loading;
}
addEventListener('pointerdown', () => { ctx(); loadAudio(); }, { once: false });
function g2of(id) { return id.startsWith('sb:') ? 'g2b' : id.startsWith('sg:') ? 'g2g' : 'g2'; }
function clip(id) { const gm = D.man && D.man.gm && D.man.gm[id]; if (gm && A.bufs.gm) return { b: A.bufs.gm, s: gm[0], d: gm[1] }; const k2 = g2of(id), g2 = D.man && D.man[k2] && D.man[k2][id]; if (g2 && A.bufs[k2]) return { b: A.bufs[k2], s: g2[0], d: g2[1] }; const m = D.man && D.man[sprOf(id)]; const b = A.bufs[sprOf(id)]; return m && b && m[id] ? { b, s: m[id][0], d: m[id][1] } : null; }
function hasClip(id) { if (D.man && D.man.gm && D.man.gm[id]) return true; const k2 = g2of(id); if (D.man && D.man[k2] && D.man[k2][id]) return true; return !!(D.man && D.man[sprOf(id)] && D.man[sprOf(id)][id]); }
/* say(['ln:ب', 300, 'w:بطة']) plays clips in order; resolves when done; a new say() cancels the old one */
async function say(seq, o = {}) {
  if (S.mute) return;
  const tok = ++A.token; stopAll();
  if (!Array.isArray(seq)) seq = [seq];
  if (!A.ready) { try { await Promise.race([loadAudio(), sleep(2500)]); } catch (e) { } if (tok !== A.token) return; }
  const c = ctx(); if (!c) return;
  const mas = $('.mascot'); if (mas && o.talk !== false) mas.classList.add('talk');
  for (const it of seq) {
    if (tok !== A.token) return;
    if (typeof it === 'number') { await sleep(it); continue; }
    if (it && it.t) { await speakText(it.t, it.l); continue; }
    if (it && it.u) { await playUrl(it.u); continue; }
    const cl = clip(it); if (!cl) continue;
    await new Promise(res => {
      const src = c.createBufferSource(); src.buffer = cl.b; src.connect(c.destination);
      A.cur = src; src.onended = res; src.start(0, Math.max(0, cl.s - 0.02), cl.d + 0.05);
      setTimeout(res, (cl.d + 0.3) * 1000);
    });
    await sleep(40);
  }
  if (mas) mas.classList.remove('talk');
}
function stopAll() { try { if (A.cur) { A.cur.onended = null; A.cur.stop(); } } catch (e) { } A.cur = null; try { speechSynthesis.cancel(); } catch (e) { } }
function speakText(t, l = 'ar-SA') {
  return new Promise(res => {
    try {
      if (!('speechSynthesis' in window)) return res();
      const u = new SpeechSynthesisUtterance(t); u.lang = l; u.rate = .85; u.onend = res; u.onerror = res;
      speechSynthesis.speak(u); setTimeout(res, 6000);
    } catch (e) { res(); }
  });
}
/* sound effects (synth) */
function tone(f, t0, d, type = 'triangle', v = .15) {
  const c = ctx(); if (!c || S.mute) return;
  const o = c.createOscillator(), g = c.createGain(); o.type = type; o.frequency.value = f; o.connect(g); g.connect(c.destination);
  const t = c.currentTime + t0; g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.001, t + d); o.start(t); o.stop(t + d + .02);
}
const SFX = {
  ok() { tone(660, 0, .15); tone(880, .1, .2); tone(1175, .2, .25); },
  bad() { tone(200, 0, .25, 'sawtooth', .1); tone(150, .12, .3, 'sawtooth', .1); },
  tap() { tone(520, 0, .06, 'sine', .1); },
  star() { tone(988, 0, .12, 'sine'); tone(1319, .08, .2, 'sine'); },
  fan() { [523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, i * .1, .3)); },
  pop() { tone(300, 0, .08, 'square', .06); tone(700, .04, .08, 'square', .05); }
};
/* names */
const norm = s => (s || '').replace(/[\u064b-\u065f\u0670\u0640]/g, '').replace(/[أإآٱ]/g, 'ا').replace(/ى/g, 'ي').replace(/\s+/g, '').trim();
function nameClip(name) {
  const k = norm(name);
  const key = D.nmap && D.nmap[k];
  return key ? 'n:' + key : null;
}
function sline(kind) {
  const p = P(); if (!p) return null; const g = p.g === 'f' ? 'f' : 'm', nm = D.nmap && D.nmap[norm(p.name)];
  if (!nm || (D[g === 'f' ? 'girls' : 'boys'] || []).indexOf(nm) < 0) return null;
  const id = 's' + (g === 'f' ? 'g' : 'b') + ':' + nm + ':' + kind; return hasClip(id) ? id : null;
}
function praiseSeq(kind) {
  const p = P(); if (!p) return [];
  const sl = kind === 'ok' ? sline(['ok0', 'ok1'][rnd(2)]) : kind === 'retry' ? sline('rt') : null; if (sl) return [sl];
  const g = p.g === 'f' ? 'f' : 'm', nc = nameClip(p.name);
  const base = kind === 'ok' ? 'p' + g + rnd(6) : kind === 'retry' ? 'r' + g + rnd(2) : null;
  if (!base) return [];
  return nc ? [base, nc] : [base, kind === 'ok' ? 'ph:g_' + g : 'ph:g_' + g];
}
const hi = p => sline('wel') ? [sline('wel')] : nameClip(p.name) ? ['ph:welcome', nameClip(p.name)] : ['ph:welcome', 'ph:g_' + (p.g === 'f' ? 'f' : 'm')];

/* ---------- effects ---------- */
let fxc, fxx, parts = [], fxOn = false;
function fxInit() {
  if (fxc) return;
  fxc = document.createElement('canvas'); fxc.id = 'fx'; document.body.appendChild(fxc); fxx = fxc.getContext('2d');
  const rs = () => { fxc.width = innerWidth; fxc.height = innerHeight; }; rs(); addEventListener('resize', rs);
}
function confetti(x = innerWidth / 2, y = innerHeight / 3, n = 60) {
  fxInit(); const cols = ['#ff7a59', '#ffc21a', '#2fc77a', '#2bb7f0', '#7c5cff', '#ff5fa2'];
  for (let i = 0; i < n; i++) parts.push({ x, y, vx: (Math.random() - .5) * 12, vy: -Math.random() * 12 - 3, r: 4 + Math.random() * 5, c: pick(cols), life: 70 + rnd(40), rot: Math.random() * 6 });
  if (!fxOn) { fxOn = true; requestAnimationFrame(fxLoop); }
}
function fxLoop() {
  fxx.clearRect(0, 0, fxc.width, fxc.height);
  parts = parts.filter(p => p.life > 0);
  for (const p of parts) { p.x += p.vx; p.y += p.vy; p.vy += .35; p.vx *= .99; p.life--; p.rot += .2; fxx.save(); fxx.translate(p.x, p.y); fxx.rotate(p.rot); fxx.fillStyle = p.c; fxx.fillRect(-p.r, -p.r / 2, p.r * 2, p.r); fxx.restore(); }
  if (parts.length) requestAnimationFrame(fxLoop); else { fxOn = false; fxx.clearRect(0, 0, fxc.width, fxc.height); }
}
function flyStar(from) {
  const to = $('#starcount'); if (!to) return;
  const a = (from || document.body).getBoundingClientRect(), b = to.getBoundingClientRect();
  const s = document.createElement('div'); s.className = 'fly'; s.textContent = '⭐';
  s.style.left = (a.left + a.width / 2 - 15) + 'px'; s.style.top = (a.top + a.height / 2 - 15) + 'px'; document.body.appendChild(s);
  requestAnimationFrame(() => { s.style.left = (b.left) + 'px'; s.style.top = (b.top) + 'px'; s.style.transform = 'scale(.5)'; s.style.opacity = '.4'; });
  setTimeout(() => s.remove(), 900);
}
function toast(html, ms = 2200) {
  const m = document.createElement('div'); m.className = 'mod'; m.innerHTML = '<div class="pop">' + html + '</div>'; m.onclick = () => m.remove(); document.body.appendChild(m); setTimeout(() => m.remove(), ms);
}

/* ---------- rewards ---------- */
function addStars(n, subj, from) {
  const p = P(); if (!p || !n) return;
  const before = Math.floor(p.stars / STICKER_EVERY);
  p.stars += n; p.sub[subj] = (p.sub[subj] || 0) + n;
  const t = today(p), hadGoal = t.s >= p.goal; t.s += n; p.last = dayKey(); p.stk = streak(p); save();
  const el = $('#starcount'); if (el) { el.textContent = p.stars; el.parentNode.classList.remove('pop'); void el.offsetWidth; el.parentNode.classList.add('pop'); }
  SFX.star(); flyStar(from);
  const after = Math.floor(p.stars / STICKER_EVERY);
  if (after > before && after <= STICKERS.length) setTimeout(() => newSticker(after - 1), 900);
  else if (!hadGoal && t.s >= p.goal) setTimeout(() => { confetti(); SFX.fan(); toast('<div style="font-size:60px">🎯</div><h2>هدف النهارده خلص!</h2>'); say(['ph:daily_goal', ...hi(p).slice(1)]); }, 900);
}
function newSticker(i) {
  confetti(innerWidth / 2, innerHeight / 2, 100); SFX.fan();
  toast(`<div style="font-size:90px">${STICKERS[i]}</div><h2>ملصق جديد!</h2><p>ضفناه في ألبومك</p>`, 3000); say(['ph:new_sticker']);
}
function logAcc(subj, ok, total) { const p = P(); if (!p) return; const a = p.acc[subj] || [0, 0]; a[0] += ok; a[1] += total; p.acc[subj] = a; save(); }

/* ---------- common UI ---------- */
const view = html => { const a = $('#app'); a.innerHTML = '<div class="view">' + html + '</div>'; window.scrollTo(0, 0); };
function topbar(back, extra = '') {
  const p = P();
  return `<div class="top">${back ? `<button class="back" data-go="${back}" aria-label="رجوع">→</button>` : `<div style="font-size:24px;font-weight:800;color:var(--a)">⭐ نجوم الصغار</div>`}
  <div class="topr">${extra}<button class="pill" id="mute" aria-label="الصوت">${S.mute ? '🔇' : '🔊'}</button>${p ? `<div class="pill"><span>${p.av}</span><b id="starcount">${p.stars}</b>⭐</div>` : ''}</div></div>`;
}
function bind() {
  $$('[data-go]').forEach(b => b.onclick = () => { SFX.tap(); location.hash = b.dataset.go; });
  const m = $('#mute'); if (m) m.onclick = () => { S.mute = !S.mute; save(); m.textContent = S.mute ? '🔇' : '🔊'; if (S.mute) stopAll(); };
}
function stars3(n) { return '⭐'.repeat(n) + '☆'.repeat(Math.max(0, 3 - n)); }

/* ---------- quiz engine ----------
 q: {type:'choice'|'tiles'|'match', prompt, snd:[ids], big, bigCls, choices:[{v,l,snd,cls}], ans,
     word:[chars] (tiles), rtl, pairs:[[l,r]] (match), after:[ids]}
*/
let RUN = null;
function runQuiz(cfg) {
  RUN = Object.assign({ i: 0, ok: 0, n: 5, back: '#/home', subject: 'ar', mistakes: 0 }, cfg);
  nextQ();
}
function nextQ() {
  const r = RUN, p = P();
  if (r.i >= r.n) return endQuiz();
  r.first = true; r.q = r.gen(r.i);
  const q = r.q;
  let body = '';
  if (q.type === 'tiles') {
    r.built = 0; r.tl = shuffle(q.word.map((c, i) => [c, i]));
    const OA = q.orderAyah; r.tl = OA ? shuffle(q.word.map((c, i) => [c, i])) : r.tl;
    body = `<div class="big ${OA ? 's' : 't'}" id="built" dir="${q.rtl ? 'rtl' : 'ltr'}" style="${OA ? 'font-size:24px;font-family:Amiri,serif' : ''}">${OA ? '＿' : '＿'.repeat(q.word.length)}</div>
    <div class="tiles" dir="${q.rtl ? 'rtl' : 'ltr'}" style="${OA ? 'display:block' : ''}">${r.tl.map(([c, i]) => `<button class="tl" data-c="${esc(c)}" style="${OA ? 'font-size:20px;font-family:Amiri,serif;height:auto;padding:8px;min-width:0;width:100%;line-height:1.9' : ''}">${esc(c)}</button>`).join('')}</div>`;
  } else if (q.type === 'match') {
    r.mleft = shuffle(q.pairs.map((x, i) => [x[0], i])); r.mright = shuffle(q.pairs.map((x, i) => [x[1], i])); r.mdone = 0; r.msel = null;
    body = `<div class="mt"><div class="col">${r.mleft.map(([l, i]) => `<button class="mi" data-s="L" data-i="${i}">${l}</button>`).join('')}</div>
    <div class="col">${r.mright.map(([l, i]) => `<button class="mi" data-s="R" data-i="${i}">${l}</button>`).join('')}</div></div>`;
  } else {
    body = `<div class="choices" ${q.dir ? `dir="${q.dir}"` : ''}>${q.choices.map((c, i) => `<button class="ch ${c.cls || ''}" data-i="${i}">${c.l}</button>`).join('')}</div>`;
  }
  view(`${topbar(r.back)}<div class="bar" style="margin-bottom:10px"><i style="width:${r.i / r.n * 100}%"></i></div>
  <div class="card q"><div class="prompt" ${q.dir ? `dir="${q.dir}"` : ''}>${q.prompt || ''}</div>
  ${q.big ? `<div class="big ${q.bigCls || ''}" id="bigq">${q.big}</div>` : ''}
  <button class="pill" id="say" style="margin:0 auto">🔊 اسمع</button>${body}</div>`);
  bind();
  const sayQ = () => { if (q.snd) say(q.snd); };
  $('#say').onclick = sayQ; setTimeout(sayQ, 350);
  if (q.type === 'tiles') wireTiles(); else if (q.type === 'match') wireMatch(); else wireChoice();
}
function qDone(el, ok) {
  const r = RUN;
  if (ok) {
    if (r.first) { r.ok++; addStars(1, r.subject, el); }
    SFX.ok(); confetti(el ? el.getBoundingClientRect().x + 30 : undefined, el ? el.getBoundingClientRect().y : undefined, 28);
    const mas = $('.mascot');
    const seq = praiseSeq('ok');
    if (r.q.after) say([...(r.q.after || []), 200, ...seq]); else say(seq);
    r.i++; setTimeout(nextQ, 1800);
  }
}
function wireChoice() {
  const r = RUN, q = r.q; let done = false;
  $$('.ch').forEach(b => b.onclick = () => {
    if (done) return; const c = q.choices[+b.dataset.i];
    if (c.v === q.ans) { done = true; b.classList.add('ok'); qDone(b, true); }
    else {
      b.classList.add('bad'); b.disabled = true; r.first = false; r.mistakes++; SFX.bad();
      if (c.snd) say(c.snd); else if (r.mistakes % 2 === 0) say(praiseSeq('retry'));
    }
  });
}
function wireTiles() {
  const r = RUN, q = r.q;
  $$('.tl').forEach(t => t.onclick = () => {
    if (t.classList.contains('used')) return;
    if (t.dataset.c === q.word[r.built]) {
      SFX.pop(); t.classList.add('used'); r.built++;
      const J = q.orderAyah ? ' ' : '';
      $('#built').textContent = q.word.slice(0, r.built).join(J) + (q.orderAyah ? ' ＿' : '＿'.repeat(q.word.length - r.built));
      if (r.built === q.word.length) { $('#built').textContent = q.word.join(J); qDone(t, true); }
    } else { SFX.bad(); r.first = false; r.mistakes++; t.classList.add('bad'); setTimeout(() => t.classList.remove('bad'), 300); }
  });
}
function wireMatch() {
  const r = RUN, q = r.q;
  $$('.mi').forEach(b => b.onclick = () => {
    if (b.classList.contains('done')) return; SFX.tap();
    const s = b.dataset.s, i = +b.dataset.i;
    if (!r.msel) { r.msel = { s, i, b }; b.classList.add('sel'); if (q.sndOf && s === 'L') say(q.sndOf[i]); return; }
    const m = r.msel;
    if (m.s === s) { m.b.classList.remove('sel'); r.msel = { s, i, b }; b.classList.add('sel'); return; }
    m.b.classList.remove('sel'); r.msel = null;
    if (m.i === i) {
      m.b.classList.add('done'); b.classList.add('done'); SFX.ok(); r.mdone++;
      if (r.mdone === q.pairs.length) qDone(b, true);
    } else { SFX.bad(); r.first = false; r.mistakes++;[m.b, b].forEach(x => { x.classList.add('bad'); setTimeout(() => x.classList.remove('bad'), 350); }); }
  });
}
function endQuiz() {
  const r = RUN, p = P(), perfect = r.ok === r.n;
  const key = r.progKey;
  if (perfect) { addStars(2, r.subject, $('#starcount')); p.perfect++; }
  logAcc(r.subject, r.ok, r.n);
  if (key) { const st = r.ok === r.n ? 3 : r.ok >= r.n - 2 ? 2 : r.ok >= 1 ? 1 : 0; p.prog[key] = Math.max(p.prog[key] || 0, st); save(); }
  confetti(innerWidth / 2, innerHeight / 3, perfect ? 140 : 70); SFX.fan();
  const msg = perfect ? 'جولة كاملة! 💯' : r.ok >= r.n / 2 ? 'برافو عليك!' : 'حاول تاني وهتبقى أحسن!';
  const gain = r.ok + (perfect ? 2 : 0);
  view(`${topbar(r.back)}<div class="card q"><div class="big">${perfect ? '🏆' : r.ok >= r.n / 2 ? '🎉' : '💪'}</div><h2>${msg}</h2>
  <div class="stars">${Array.from({ length: Math.min(gain, 7) }, (_, i) => `<span style="animation-delay:${i * .12}s">⭐</span>`).join('') || '✨'}</div>
  <p class="prompt">جبت ${r.ok} من ${r.n} من أول مرة وكسبت ${gain} نجمة</p>
  <button class="btn g" id="again">نلعب تاني</button> <button class="btn alt" data-go="${r.back}">رجوع</button></div>`);
  bind(); $('#again').onclick = () => runQuiz(Object.assign({}, r, { i: 0, ok: 0, mistakes: 0 }));
  const g = P().g === 'f' ? 'f' : 'm', nc = nameClip(P().name);
  say(perfect ? ['ph:round_done' + (g === 'f' ? '_f' : ''), nc || 'ph:g_' + g] : praiseSeq('ok'));
  if (r.onDone) r.onDone(r);
}
/* simple data helpers */
const CHOICES = (vals, lfn = x => x, sfn) => vals.map(v => ({ v, l: lfn(v), snd: sfn ? sfn(v) : null }));
