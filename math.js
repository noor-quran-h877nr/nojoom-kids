'use strict';
/* Math + shapes + clock */
const dg = n => S.ind ? String(n).replace(/\d/g, d => '٠١٢٣٤٥٦٧٨٩'[d]) : String(n);
const numSnd = n => (n >= 0 && n <= 100 && D.nums[n] ? 'num:' + n : null);
const seqNums = (...a) => a.every(x => typeof x === 'string' ? true : numSnd(x)) ? a.map(x => typeof x === 'string' ? x : numSnd(x)) : null;
const MG = () => ({ kg: { max: 10, add: 5, sub: 5, mul: 0, div: 0, clk: 0 }, pre: { max: 20, add: 10, sub: 10, mul: 0, div: 0, clk: 0 }, g1: { max: 100, add: 20, sub: 20, mul: 0, div: 0, clk: 0 },
  g2: { max: 100, add: 100, sub: 100, mul: 5, div: 0, clk: 1 }, g3: { max: 1000, add: 1000, sub: 1000, mul: 9, div: 1, clk: 2 }, g4: { max: 10000, add: 10000, sub: 10000, mul: 12, div: 1, clk: 3 } }[P().grade]);
function numCh(ans, lo = 0, span = 4) {
  const s = new Set([ans]); let g = 0;
  while (s.size < 4 && g++ < 60) { const d = ans + (rnd(span * 2 + 1) - span); if (d >= lo && d !== ans) s.add(d); }
  let k = 1; while (s.size < 4) s.add(ans + k++);
  return shuffle([...s]);
}
const numChoices = (ans, lo, span) => CHOICES(numCh(ans, lo, span), x => dg(x), x => numSnd(x) ? [numSnd(x)] : null);
function viewMath() {
  const p = P(), c = MG();
  const T = [['#/m/nums', '🔢', 'الأرقام', 'تعلّم الأرقام بالصوت', '#4cc9f0'], ['#/m/count', '🍎', 'عدّ معانا', 'عدّ الصور', '#ff8a5c'], ['#/m/cmp', '⚖️', 'أكبر وأصغر', 'قارن الأعداد', '#b388eb'],
    ['#/m/add', '➕', 'جمع', 'اجمع بالصور والأعداد', '#2fc77a'], ['#/m/sub', '➖', 'طرح', 'اطرح بالصور والأعداد', '#ff5fa2'], ['#/m/seq', '🧩', 'العدد الناقص', 'كمّل المتتالية', '#ffa51a'],
    ['#/m/shapes', '🔷', 'الأشكال', 'دائرة ومربع ومثلث', '#12a39a']];
  if (c.mul) T.push(['#/m/mul', '✖️', 'جدول الضرب', 'تعلّم وتدرب', '#6c63ff']);
  if (c.div) T.push(['#/m/div', '➗', 'القسمة', 'قسمة بسيطة', '#e0457b']);
  if (c.clk) T.push(['#/m/clock', '🕒', 'الساعة', 'اقرأ الساعة', '#38a9ff']);
  T.push(['#/games/math', '🎮', 'ألعاب حساب', 'سباق وصح وخطأ', '#ffc21a']);
  view(`${topbar('#/home')}<h2>🔢 الحساب <span class="tag">${GRADES[GI(p.grade)].n}</span></h2><div class="grid">
  ${T.map(t => `<button class="tile" style="background:${t[4]}" data-go="${t[0]}"><span class="em">${t[1]}</span>${t[2]}<small>${t[3]}</small></button>`).join('')}</div>`);
  bind();
}
function viewNums() {
  const c = MG(), mx = c.max <= 10 ? 10 : 20;
  view(`${topbar('#/math')}<h2>🔢 الأرقام</h2><div class="card q"><div class="big" id="nb" style="font-size:90px">0</div><div id="nem" style="font-size:34px;min-height:44px"></div></div>
  <div class="grid4">${Array.from({ length: mx + 1 }, (_, i) => `<button class="lt" data-n="${i}">${dg(i)}<small>${D.nums[i]}</small></button>`).join('')}</div>`);
  bind();
  $$('[data-n]').forEach(b => b.onclick = async () => { const n = +b.dataset.n; SFX.pop(); $('#nb').textContent = dg(n); const em = pick(['🍎', '⭐', '🐟', '🎈', '🍪', '🚗']); $('#nem').textContent = em.repeat(n); say(['num:' + n]); });
  $('[data-n="1"]').click();
}
function genMath(kind) {
  const c = MG();
  return i => {
    if (kind === 'count') { const m = c.max <= 10 ? 10 : 20, n = 1 + rnd(m), em = pick(['🍎', '⭐', '🐟', '🎈', '🍪', '🚗', '🐥']); return { prompt: 'كام واحد؟', snd: ['ph:m_howmany'], big: em.repeat(n), bigCls: 's', choices: numChoices(n, 0, 3), ans: n, after: [numSnd(n)] }; }
    if (kind === 'cmp') {
      const hi = Math.min(c.max, 1000), bigger = rnd(2) === 0, s = new Set(); while (s.size < 3) s.add(rnd(hi) + 1); const a = [...s];
      return { prompt: bigger ? 'أي عدد هو الأكبر؟' : 'أي عدد هو الأصغر؟', snd: [bigger ? 'ph:m_bigger' : 'ph:m_smaller'], big: '⚖️', choices: CHOICES(a, x => dg(x), x => numSnd(x) ? [numSnd(x)] : null), ans: bigger ? Math.max(...a) : Math.min(...a) };
    }
    if (kind === 'add' || kind === 'sub') {
      const mx = kind === 'add' ? c.add : c.sub; let a, b, ans, sym;
      if (kind === 'add') { a = rnd(Math.min(mx, 9999) + 1); b = rnd(Math.min(mx - a, mx) + 1); if (mx >= 100) { a = Math.max(1, rnd(mx)); b = Math.max(1, rnd(mx)); } ans = a + b; sym = '+'; }
      else { a = rnd(mx) + 1; b = rnd(a + 1); ans = a - b; sym = '−'; }
      const pic = mx <= 20 && a <= 10 && b <= 10 && i % 2 === 0;
      const big = pic ? '<div style="font-size:36px">' + '🍎'.repeat(a) + (kind === 'add' ? ' ➕ ' + '🍏'.repeat(b) : '<br>❌ ' + '🍎'.repeat(b)) + '</div><div class="big t" style="min-height:0">' + dg(a) + ' ' + sym + ' ' + dg(b) + '</div>' : dg(a) + ' ' + sym + ' ' + dg(b);
      return { prompt: 'الناتج كام؟', snd: seqNums(a, kind === 'add' ? 'ph:m_plus' : 'ph:m_minus', b, 'ph:m_result') || ['ph:m_result'], big, bigCls: pic ? '' : 't', choices: numChoices(ans, 0, mx > 100 ? 12 : 4), ans, after: [numSnd(ans)].filter(Boolean) };
    }
    if (kind === 'mul') {
      const t = c.mul, a = 2 + rnd(Math.min(t, 12) - 1), b = 1 + rnd(10), ans = a * b;
      return { prompt: 'الناتج كام؟', snd: seqNums(a, 'ph:m_times', b, 'ph:m_equals') || [], big: dg(a) + ' × ' + dg(b), bigCls: 't', choices: numChoices(ans, 0, 8), ans, after: [numSnd(ans)].filter(Boolean) };
    }
    if (kind === 'div') {
      const b = 2 + rnd(Math.min(c.mul, 9) - 1), ans = 1 + rnd(10), a = b * ans;
      return { prompt: 'الناتج كام؟', snd: [], big: dg(a) + ' ÷ ' + dg(b), bigCls: 't', choices: numChoices(ans, 0, 4), ans };
    }
    if (kind === 'seq') {
      const step = c.max <= 10 ? 1 : pick([1, 2, 5, 10]), st = rnd(Math.max(1, Math.min(c.max, 100) / 2)) , arr = [0, 1, 2, 3, 4].map(k => st + k * step), h = 1 + rnd(3), ans = arr[h];
      return { prompt: 'إيه العدد الناقص؟', snd: ['ph:m_missing'], big: arr.map((x, k) => k === h ? '＿' : dg(x)).join(' ، '), bigCls: 't s', choices: numChoices(ans, 0, 3), ans };
    }
  };
}
/* tables */
function viewMul() {
  const c = MG();
  view(`${topbar('#/math')}<h2>✖️ جدول الضرب</h2><div class="grid4">${Array.from({ length: Math.min(c.mul, 12) - 1 }, (_, i) => `<button class="lt" data-go="#/m/table/${i + 2}">${dg(i + 2)}<small>× جدول</small></button>`).join('')}</div>
  <div class="card" style="margin-top:14px;text-align:center"><button class="btn g" id="pq">اختبار الضرب 🎯</button></div>`);
  bind(); $('#pq').onclick = () => runQuiz({ subject: 'math', n: 8, back: '#/m/mul', gen: genMath('mul') });
}
function viewTable(t) {
  t = +t;
  view(`${topbar('#/m/mul')}<h2>جدول ${dg(t)}</h2><div class="card">${Array.from({ length: 10 }, (_, i) => `<button class="wcard" data-r="${i + 1}"><b style="font-size:28px">${dg(t)} × ${dg(i + 1)} = ${dg(t * (i + 1))}</b><span style="margin-inline-start:auto">🔊</span></button>`).join('')}</div>
  <div style="text-align:center"><button class="btn p" id="all">▶️ اسمع الجدول</button> <button class="btn g" id="pq">تدرب ✏️</button></div>`);
  bind();
  const sn = r => seqNums(t, 'ph:m_times', r, 'ph:m_equals', t * r) || [];
  $$('[data-r]').forEach(b => b.onclick = () => { SFX.pop(); say(sn(+b.dataset.r)); });
  $('#all').onclick = async () => { for (let r = 1; r <= 10; r++) await say([...sn(r), 400]); };
  $('#pq').onclick = () => runQuiz({ subject: 'math', n: 6, back: '#/m/table/' + t, gen: i => { const b = 1 + rnd(10), ans = t * b; return { prompt: 'الناتج كام؟', snd: seqNums(t, 'ph:m_times', b, 'ph:m_equals') || [], big: dg(t) + ' × ' + dg(b), bigCls: 't', choices: numChoices(ans, 0, 8), ans, after: [numSnd(ans)].filter(Boolean) }; } });
}
/* shapes */
const SHP = {
  circle: '<circle cx="50" cy="50" r="40"/>', square: '<rect x="12" y="12" width="76" height="76"/>', triangle: '<polygon points="50,10 92,88 8,88"/>', rect: '<rect x="6" y="26" width="88" height="48"/>',
  star: '<polygon points="50,6 62,38 96,38 68,58 79,92 50,72 21,92 32,58 4,38 38,38"/>', heart: '<path d="M50 88 C10 56 6 30 26 20 C40 14 50 26 50 32 C50 26 60 14 74 20 C94 30 90 56 50 88Z"/>',
  diamond: '<polygon points="50,6 92,50 50,94 8,50"/>', oval: '<ellipse cx="50" cy="50" rx="44" ry="28"/>'
};
const shapeSvg = (k, col) => `<svg viewBox="0 0 100 100" width="130" height="130" fill="${col}" stroke="#26284a" stroke-width="3">${SHP[k]}</svg>`;
const SCOL = ['#ff7a59', '#2bb7f0', '#2fc77a', '#7c5cff', '#ff5fa2', '#ffc21a'];
function genShape(i) {
  const s = pick(D.shapes), os = sample(D.shapes, 3, [s]);
  return { prompt: 'إيه اسم الشكل ده؟', snd: ['ph:m_shape'], big: shapeSvg(s.k, pick(SCOL)), choices: shuffle(CHOICES([s, ...os].map(x => x.k), k => D.shapes.find(x => x.k === k).n, k => ['sh:' + k])).map(c => (c.cls = 'sm', c)), ans: s.k, after: ['sh:' + s.k] };
}
/* clock */
function clockSvg(h, m) {
  const ha = ((h % 12) + m / 60) * 30, ma = m * 6;
  let t = ''; for (let i = 1; i <= 12; i++) { const a = i * 30 * Math.PI / 180; t += `<text x="${100 + 76 * Math.sin(a)}" y="${106 - 76 * Math.cos(a)}" text-anchor="middle" font-size="18" font-weight="800" fill="#26284a">${i}</text>`; }
  return `<svg class="clock" viewBox="0 0 200 200"><circle cx="100" cy="100" r="94" fill="#fff" stroke="#7c5cff" stroke-width="6"/>${t}
  <line x1="100" y1="100" x2="${100 + 46 * Math.sin(ha * Math.PI / 180)}" y2="${100 - 46 * Math.cos(ha * Math.PI / 180)}" stroke="#ff5fa2" stroke-width="8" stroke-linecap="round"/>
  <line x1="100" y1="100" x2="${100 + 70 * Math.sin(ma * Math.PI / 180)}" y2="${100 - 70 * Math.cos(ma * Math.PI / 180)}" stroke="#2bb7f0" stroke-width="5" stroke-linecap="round"/><circle cx="100" cy="100" r="6" fill="#26284a"/></svg>`;
}
function genClock() {
  const lvl = MG().clk, h = 1 + rnd(12), m = lvl === 1 ? pick([0, 30]) : lvl === 2 ? pick([0, 15, 30, 45]) : pick([0, 5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 55]);
  const f = (a, b) => dg(a) + ':' + (b < 10 ? '0' : '') + dg(b), ans = f(h, m), s = new Set([ans]);
  while (s.size < 4) s.add(f(1 + rnd(12), lvl === 1 ? pick([0, 30]) : pick([0, 15, 30, 45])));
  return { prompt: 'الساعة كام؟', snd: ['ph:m_time'], big: clockSvg(h, m), bigCls: 's', choices: shuffle([...s].map(v => ({ v, l: v }))), ans, dir: 'ltr' };
}
function mathRoute(sub, arg) {
  const back = '#/math';
  const run = (kind, n = 6, gen) => runQuiz({ subject: 'math', n, back, gen: gen || genMath(kind) });
  switch (sub) {
    case 'nums': return viewNums();
    case 'count': case 'cmp': case 'add': case 'sub': case 'seq': case 'div': return run(sub, 8);
    case 'mul': return viewMul();
    case 'table': return viewTable(arg);
    case 'shapes': return run('', 6, genShape);
    case 'clock': return run('', 6, genClock);
  }
  viewMath();
}
