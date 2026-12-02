'use strict';
/* Games (14) */
const GAMES = [
  { id: 'bal-ar', s: 'ar', e: '🎈', n: 'بالونات الحروف', d: 'اضرب البالونة اللي عليها الحرف' },
  { id: 'trace', s: 'ar', e: '✍️', n: 'تتبع الحرف', d: 'امشي بإصبعك على الحرف' },
  { id: 'mem-ar', s: 'ar', e: '🃏', n: 'ذاكرة الحروف', d: 'حرف وصورته' },
  { id: 'whack-ar', s: 'ar', e: '🔨', n: 'اضرب الحرف', d: 'اسمع واضرب الحرف' },
  { id: 'listen-ar', s: 'ar', e: '👂', n: 'اسمع واختار', d: 'كلمات وصور' },
  { id: 'odd-ar', s: 'ar', e: '🧐', n: 'اختار المختلف', d: 'حركات مختلفة' },
  { id: 'race', s: 'math', e: '🏁', n: 'سباق الحساب', d: '60 ثانية، كام سؤال تحل؟' },
  { id: 'tf', s: 'math', e: '✅', n: 'صح ولا غلط', d: 'اختار بسرعة' },
  { id: 'sort', s: 'math', e: '🔢', n: 'رتّب الأعداد', d: 'من الأصغر للأكبر' },
  { id: 'bal-math', s: 'math', e: '🎈', n: 'بالونات الأرقام', d: 'اضرب الناتج الصح' },
  { id: 'mem-en', s: 'en', e: '🃏', n: 'Memory Match', d: 'Word and picture' },
  { id: 'bal-en', s: 'en', e: '🎈', n: 'Letter Balloons', d: 'Pop the letter' },
  { id: 'whack-en', s: 'en', e: '🔨', n: 'Whack the Letter', d: 'Listen and tap' },
  { id: 'color', s: 'all', e: '🎨', n: 'لوّن الصورة', d: 'اختار لون وسبّح بالألوان' }
];
function viewGames(sub) {
  const l = GAMES.filter(g => sub === 'all' || !sub || g.s === sub || g.s === 'all');
  view(`${topbar(sub && sub !== 'all' ? '#/' + ({ ar: 'ar', math: 'math', en: 'en' }[sub] || 'home') : '#/home')}<h2>🎮 الألعاب</h2><div class="grid">
  ${l.map((g, i) => `<button class="tile" style="background:${['#ff8a5c', '#38a9ff', '#2fc77a', '#ff6bb0', '#7c5cff', '#ffa51a'][i % 6]}" data-go="#/g/${g.id}"><span class="em">${g.e}</span>${g.n}<small>${g.d}</small></button>`).join('')}</div>`);
  bind();
}
function gameRoute(id) {
  const m = { 'bal-ar': () => balloons('ar'), 'bal-en': () => balloons('en'), 'bal-math': () => balloons('math'), trace, 'mem-ar': () => memory('ar'), 'mem-en': () => memory('en'), 'whack-ar': () => whack('ar'), 'whack-en': () => whack('en'), race, tf, sort, color,
    'listen-ar': () => runQuiz({ subject: 'ar', n: 8, back: '#/games/ar', gen: genWordQ }), 'odd-ar': () => { const L = pick(LESSONS); runQuiz({ subject: 'ar', n: 6, back: '#/games/ar', gen: i => genHar(L, pick(LET()))(3) }); } };
  (m[id] || (() => viewGames('all')))();
}
function gameShell(title, back, inner, sub = '') { view(`${topbar(back)}<h2>${title}</h2>${sub}${inner}`); bind(); }
function gameEnd(back, score, stars, again, msg) {
  confetti(innerWidth / 2, innerHeight / 3, 90); SFX.fan(); if (stars) addStars(stars, back.includes('math') ? 'math' : back.includes('/en') ? 'en' : 'ar', $('#starcount'));
  view(`${topbar(back)}<div class="card q"><div class="big">${stars >= 3 ? '🏆' : '🎉'}</div><h2>${msg || 'خلصت اللعبة!'}</h2><p class="prompt">النتيجة: ${dg(score)}</p><div class="stars">${'⭐'.repeat(Math.min(stars, 7)) || '✨'}</div>
  <button class="btn g" id="again">نلعب تاني</button> <button class="btn alt" data-go="${back}">رجوع</button></div>`);
  bind(); $('#again').onclick = again; say(praiseSeq('ok'));
}
/* balloons */
function balloons(kind) {
  const back = kind === 'ar' ? '#/games/ar' : kind === 'en' ? '#/games/en' : '#/games/math';
  let score = 0, lives = 3, running = true, target, spawned = 0; const cols = ['#ff5252', '#2bb7f0', '#2fc77a', '#ff9f1a', '#b388eb', '#ff5fa2'];
  const newT = () => {
    if (kind === 'ar') { const c = pick(LET()); target = { v: c, prompt: 'اضرب حرف ' + LN(c).n, snd: ['ln:' + c], vals: () => pick(LET()), lbl: x => x }; }
    else if (kind === 'en') { const c = pick(D.enl); target = { v: c, prompt: 'Pop the letter ' + c, snd: ['el:' + c], vals: () => pick(D.enl), lbl: x => x }; }
    else { const a = 1 + rnd(9), b = 1 + rnd(9); target = { v: a + b, prompt: dg(a) + ' + ' + dg(b) + ' = ؟', snd: seqNums(a, 'ph:m_plus', b) || [], vals: () => 2 + rnd(17), lbl: x => dg(x) }; }
    const pt = $('#tp'); if (pt) pt.textContent = target.prompt; say(target.snd);
  };
  gameShell(kind === 'en' ? 'Letter Balloons' : '🎈 بالونات', back, `<div class="row" style="justify-content:space-between"><div class="pill" id="tp"></div><div class="pill" id="sc">0 ⭐ · ❤️❤️❤️</div></div><div class="balloons" id="bf"></div>`);
  newT(); const field = $('#bf');
  const upd = () => { $('#sc').textContent = dg(score) + ' ⭐ · ' + '❤️'.repeat(Math.max(lives, 0)); };
  const spawn = () => {
    if (!running) return; spawned++;
    const val = spawned % 3 === 0 ? target.v : target.vals(), b = document.createElement('button'); b.className = 'bl'; b.textContent = target.lbl(val);
    b.style.cssText = `left:${6 + rnd(78)}%;bottom:-100px;background:${pick(cols)};animation-duration:${6 + rnd(3)}s`; field.appendChild(b);
    b.onclick = () => { if (!running) return; if (val === target.v) { score++; SFX.pop(); confetti(b.getBoundingClientRect().x, b.getBoundingClientRect().y, 14); b.classList.add('pop-out'); setTimeout(() => b.remove(), 250); if (score % 3 === 0) newT(); } else { lives--; SFX.bad(); b.classList.add('pop-out'); setTimeout(() => b.remove(), 250); if (lives <= 0) finish(); } upd(); };
    setTimeout(() => b.remove(), 9500);
  };
  const iv = setInterval(spawn, 950), t0 = Date.now();
  const finish = () => { running = false; clearInterval(iv); gameEnd(back, score, Math.min(5, Math.floor(score / 2)), () => balloons(kind)); };
  const chk = setInterval(() => { if (!document.body.contains(field)) { running = false; clearInterval(iv); clearInterval(chk); } else if (Date.now() - t0 > 40000 && running) { clearInterval(chk); finish(); } }, 500);
  upd();
}
/* memory */
function memory(kind) {
  const back = kind === 'ar' ? '#/games/ar' : '#/games/en';
  let pairs;
  if (kind === 'ar') { const ls = sample(LET(), 6); pairs = ls.map(c => [c, pick(wordsOf(c)).e, ['ln:' + c]]); }
  else pairs = sample(D.enw, 6).map(w => [w.w, w.e, ['ew:' + w.w]]);
  const cards = shuffle(pairs.flatMap((p, i) => [{ i, t: p[0], s: p[2] }, { i, t: p[1], s: p[2] }]));
  gameShell(kind === 'ar' ? '🃏 ذاكرة الحروف' : 'Memory Match', back, `<div class="pill" id="mv" style="margin-bottom:10px;display:inline-flex">0</div><div class="grid3" style="grid-template-columns:repeat(3,1fr)">${cards.map((c, k) => `<button class="mc" data-k="${k}">❓</button>`).join('')}</div>`);
  let open = [], lock = false, found = 0, moves = 0;
  $$('.mc').forEach(b => b.onclick = async () => {
    const k = +b.dataset.k; if (lock || b.classList.contains('open') || b.classList.contains('done')) return;
    b.classList.add('open'); b.textContent = cards[k].t; SFX.tap(); open.push(k);
    if (open.length === 2) {
      lock = true; moves++; $('#mv').textContent = dg(moves); const [x, y] = open; open = [];
      if (cards[x].i === cards[y].i) { await sleep(300); [x, y].forEach(z => { const el = $$('.mc')[z]; el.classList.add('done'); }); SFX.ok(); say(cards[x].s); found++; lock = false; if (found === 6) setTimeout(() => gameEnd(back, moves, moves <= 9 ? 4 : moves <= 12 ? 3 : 2, () => memory(kind), 'برافو!'), 900); }
      else { await sleep(800); [x, y].forEach(z => { const el = $$('.mc')[z]; el.classList.remove('open'); el.textContent = '❓'; }); lock = false; }
    }
  });
}
/* whack */
function whack(kind) {
  const back = kind === 'ar' ? '#/games/ar' : '#/games/en'; let score = 0, running = true, target;
  gameShell(kind === 'ar' ? '🔨 اضرب الحرف' : 'Whack the Letter', back, `<div class="row" style="justify-content:space-between"><div class="pill" id="tp">اسمع...</div><div class="pill" id="sc">0 ⭐</div></div><div class="grid3" id="wg" style="grid-template-columns:repeat(3,1fr);margin-top:10px">${Array.from({ length: 9 }, (_, i) => `<button class="mi" data-h="${i}" style="min-height:90px;background:#d9c7ff"></button>`).join('')}</div>`);
  const pool = kind === 'ar' ? LET() : D.enl, newT = () => { target = pick(pool); $('#tp').textContent = kind === 'ar' ? 'حرف ' + LN(target).n : 'Find ' + target; say([kind === 'ar' ? 'ln:' + target : 'el:' + target]); };
  newT(); const hs = $$('[data-h]');
  hs.forEach(h => h.onclick = () => { const v = h.dataset.v; if (!v || !running) return; if (v === target) { score++; SFX.ok(); h.textContent = '💥'; h.dataset.v = ''; $('#sc').textContent = dg(score) + ' ⭐'; if (score % 3 === 0) newT(); } else { SFX.bad(); h.classList.add('bad'); setTimeout(() => h.classList.remove('bad'), 300); } });
  const t0 = Date.now(), iv = setInterval(() => {
    if (!document.body.contains($('#wg'))) { clearInterval(iv); running = false; return; }
    if (Date.now() - t0 > 35000) { clearInterval(iv); running = false; return gameEnd(back, score, Math.min(5, Math.floor(score / 2)), () => whack(kind)); }
    hs.forEach(h => { h.textContent = ''; h.dataset.v = ''; }); const n = 2 + rnd(2);
    sample([...hs], n).forEach((h, j) => { const v = j === 0 && rnd(3) ? target : pick(pool); h.textContent = v; h.dataset.v = v; });
  }, 1400);
}
/* tracing */
function trace() {
  let c = pick(LET()), strokes = [], drawing = false;
  const W = 320, go = () => {
    c = pick(LET());
    gameShell('✍️ تتبع الحرف', '#/games/ar', `<div class="card q"><div class="prompt">امشي بإصبعك على حرف ${LN(c).n}</div><canvas class="cv" id="cv" width="${W}" height="${W}"></canvas><div style="margin-top:8px"><button class="btn alt sm" id="clr">مسح</button> <button class="btn g sm" id="done">خلصت ✔️</button> <button class="btn p sm" id="nx2">حرف تاني</button></div><div class="pill" id="cov" style="margin:8px auto;display:inline-flex">0%</div></div>`);
    say(['ln:' + c]); const cv = $('#cv'), x = cv.getContext('2d'); let mask;
    let tot = 1; const buildMask = () => { const m = document.createElement('canvas'); m.width = m.height = W; const mx = m.getContext('2d'); mx.font = '800 250px Cairo,Tahoma,sans-serif'; mx.textAlign = 'center'; mx.textBaseline = 'middle'; mx.fillText(c, W / 2, W / 2 + 15); mask = mx.getImageData(0, 0, W, W).data; let n = 0; for (let i = 3; i < mask.length; i += 4) if (mask[i] > 128) n++; tot = n || 1; }; buildMask();
    const u = document.createElement('canvas'); u.width = u.height = W; const ux = u.getContext('2d'); ux.lineWidth = 30; ux.lineCap = 'round'; ux.strokeStyle = '#000';
    const draw = () => { x.globalCompositeOperation = 'source-over'; x.clearRect(0, 0, W, W); x.font = '800 250px Cairo,Tahoma,sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = '#d9d2f2'; x.fillText(c, W / 2, W / 2 + 15); x.drawImage(u, 0, 0); };
    ux.strokeStyle = '#7c5cff'; draw(); let last = null;
    try { document.fonts.load('800 250px Cairo', c).then(() => { buildMask(); draw(); }).catch(() => { }); } catch (_) { }
    const pos = e => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) * W / r.width, (e.clientY - r.top) * W / r.height]; };
    cv.onpointerdown = e => { e.preventDefault(); drawing = true; last = pos(e); try { cv.setPointerCapture(e.pointerId); } catch (_) { } ux.beginPath(); ux.moveTo(last[0], last[1]); ux.lineTo(last[0] + .1, last[1]); ux.stroke(); draw(); };
    cv.onpointermove = e => { if (!drawing) return; e.preventDefault(); const p = pos(e); ux.beginPath(); ux.moveTo(last[0], last[1]); ux.lineTo(p[0], p[1]); ux.stroke(); last = p; draw(); };
    cv.onpointerup = cv.onpointercancel = () => { if (!drawing) return; drawing = false; cov(); };
    const cov = () => { const ud = ux.getImageData(0, 0, W, W).data; let hit = 0; for (let i = 3; i < mask.length; i += 4) if (mask[i] > 128 && ud[i] > 128) hit++; const pc = Math.round(hit / tot * 100); $('#cov').textContent = dg(pc) + '%'; return pc; };
    $('#clr').onclick = () => { ux.clearRect(0, 0, W, W); draw(); $('#cov').textContent = '0%'; };
    $('#nx2').onclick = go;
    $('#done').onclick = () => { const pc = cov(); if (pc >= 55) { confetti(); SFX.fan(); addStars(pc >= 75 ? 2 : 1, 'ar', $('#done')); say([400].concat(praiseSeq('ok'))); setTimeout(go, 3200); } else { SFX.bad(); say(praiseSeq('retry')); } };
  };
  go();
}
/* race */
function race() {
  const back = '#/games/math'; let score = 0, t = 60, ok = true; const kinds = MG().mul ? ['add', 'sub', 'mul'] : ['add', 'sub'];
  const ask = () => {
    const q = genMath(pick(kinds))(1);
    $('#rq').innerHTML = `<div class="big t" style="min-height:0">${q.big.includes('<') ? q.big.replace(/<[^>]+>/g, ' ') : q.big}</div><div class="choices">${q.choices.map((c, i) => `<button class="ch" data-i="${i}">${c.l}</button>`).join('')}</div>`;
    $$('#rq .ch').forEach(b => b.onclick = () => { if (q.choices[+b.dataset.i].v === q.ans) { score++; SFX.ok(); b.classList.add('ok'); } else { SFX.bad(); b.classList.add('bad'); } $('#rs').textContent = dg(score) + ' ✔️'; setTimeout(ask, 250); });
  };
  gameShell('🏁 سباق الحساب', back, `<div class="row" style="justify-content:space-between"><div class="pill" id="rt">⏱️ 60</div><div class="pill" id="rs">0 ✔️</div></div><div class="card q" id="rq"></div>`); say(['ph:go']);
  ask(); const iv = setInterval(() => { if (!document.body.contains($('#rq'))) return clearInterval(iv); t--; $('#rt').textContent = '⏱️ ' + dg(t); if (t <= 0) { clearInterval(iv); gameEnd(back, score, Math.min(7, Math.floor(score / 3)), race, 'خلص الوقت!'); } }, 1000);
}
function tf() {
  const back = '#/games/math'; let i = 0, ok = 0; const c = MG();
  const one = () => {
    if (i >= 10) return gameEnd(back, ok, Math.floor(ok / 2), tf);
    const a = 1 + rnd(Math.min(c.add, 20)), b = 1 + rnd(Math.min(c.add, 20)), real = a + b, wrong = rnd(2) === 0, shown = wrong ? real + pick([-2, -1, 1, 2, 3]) : real;
    gameShell('✅ صح ولا غلط', back, `<div class="bar" style="margin-bottom:10px"><i style="width:${i * 10}%"></i></div><div class="card q"><div class="big t">${dg(a)} + ${dg(b)} = ${dg(shown)}</div><div class="seg"><button id="yes">✔️ صح</button><button id="no">✖️ غلط</button></div></div>`);
    say(seqNums(a, 'ph:m_plus', b, 'ph:m_equals', shown) || []);
    const ans = v => { const good = v === !wrong; if (good) { ok++; SFX.ok(); addStars(1, 'math', $(v ? '#yes' : '#no')); } else SFX.bad(); i++; setTimeout(one, 600); };
    $('#yes').onclick = () => ans(true); $('#no').onclick = () => ans(false);
  }; one();
}
function sort() {
  const back = '#/games/math'; let round = 0, ok = 0; const mx = Math.min(MG().max, 100);
  const one = () => {
    if (round >= 4) return gameEnd(back, ok, ok + 1, sort);
    const nums = sample(Array.from({ length: mx }, (_, i) => i + 1), 5), want = [...nums].sort((a, b) => a - b); let k = 0;
    gameShell('🔢 رتّب الأعداد', back, `<div class="card q"><div class="prompt">اضغط الأعداد من الأصغر للأكبر</div><div class="tiles" style="direction:ltr">${nums.map(n => `<button class="tl" data-n="${n}" style="min-width:70px;font-size:36px">${dg(n)}</button>`).join('')}</div></div>`);
    $$('.tl').forEach(b => b.onclick = () => { if (b.classList.contains('used')) return; if (+b.dataset.n === want[k]) { b.classList.add('used'); SFX.pop(); say(numSnd(want[k]) ? [numSnd(want[k])] : []); k++; if (k === 5) { ok++; SFX.ok(); confetti(); setTimeout(() => { round++; one(); }, 900); } } else { SFX.bad(); b.classList.add('bad'); setTimeout(() => b.classList.remove('bad'), 300); } });
  }; one();
}
/* coloring */
const SCENES = [
  ['🏠 البيت', '<rect data-p x="40" y="110" width="140" height="100"/><polygon data-p points="30,110 110,40 190,110"/><rect data-p x="95" y="150" width="30" height="60"/><circle data-p cx="170" cy="50" r="22"/>'],
  ['🐟 السمكة', '<ellipse data-p cx="100" cy="110" rx="70" ry="42"/><polygon data-p points="165,110 210,75 210,145"/><circle data-p cx="65" cy="100" r="9"/><polygon data-p points="95,70 120,45 135,75"/>'],
  ['🌸 الزهرة', '<circle data-p cx="100" cy="70" r="26"/><circle data-p cx="60" cy="95" r="26"/><circle data-p cx="140" cy="95" r="26"/><circle data-p cx="100" cy="120" r="26"/><circle data-p cx="100" cy="95" r="16"/><rect data-p x="94" y="150" width="12" height="70"/>'],
  ['🚀 الصاروخ', '<ellipse data-p cx="100" cy="100" rx="36" ry="76"/><polygon data-p points="64,140 30,190 76,170"/><polygon data-p points="136,140 170,190 124,170"/><circle data-p cx="100" cy="85" r="16"/><polygon data-p points="86,175 114,175 100,215"/>']
];
function color() {
  const sc = pick(SCENES), cols = ['#ff5252', '#ff9f1a', '#ffd93d', '#2fc77a', '#2bb7f0', '#7c5cff', '#ff5fa2', '#8b5a2b']; let cur = cols[0];
  gameShell('🎨 لوّن ' + sc[0], '#/games/all', `<div class="card q"><svg id="sv" viewBox="0 0 230 230" width="100%" style="max-height:340px" fill="#fff" stroke="#26284a" stroke-width="3">${sc[1]}</svg><div class="pal">${cols.map((c, i) => `<button data-c="${c}" style="background:${c}" class="${i ? '' : 'on'}"></button>`).join('')}</div><button class="btn alt sm" id="nx3">صورة تانية</button></div>`);
  $$('.pal button').forEach(b => b.onclick = () => { cur = b.dataset.c; $$('.pal button').forEach(x => x.classList.toggle('on', x === b)); SFX.tap(); });
  const parts = $$('[data-p]'); let done = false;
  parts.forEach(p => p.onclick = () => { p.setAttribute('fill', cur); SFX.pop(); if (!done && parts.every(x => x.getAttribute('fill') && x.getAttribute('fill') !== '#fff')) { done = true; confetti(); SFX.fan(); addStars(2, 'ar', $('#sv')); say(praiseSeq('ok')); } });
  $('#nx3').onclick = color;
}
