'use strict';
/* Quran: Juz Amma + full mushaf with reciter audio (everyayah.com), duas */
let QD = null;
const RECS = [['Alafasy_128kbps', 'مشاري العفاسي'], ['Husary_Muallim_128kbps', 'الحصري (معلّم)'], ['Minshawy_Teacher_128kbps', 'المنشاوي (معلّم)']];
async function loadQuran() { if (QD) return QD; const r = await fetch('quran.json'); QD = await r.json(); return QD; }
const pad = (n, k = 3) => String(n).padStart(k, '0');
const ayUrl = (s, a) => `https://everyayah.com/data/${P().rec || RECS[0][0]}/${pad(s)}${pad(a)}.mp3`;
let QA = new Audio(); QA.preload = 'auto';
function playUrl(u) {
  return new Promise(res => {
    try { QA.pause(); } catch (e) { }
    QA = new Audio(u); let done = false; const fin = () => { if (!done) { done = true; res(); } };
    QA.onended = fin; QA.onerror = () => { toast('<div style="font-size:50px">📶</div><p>محتاج إنترنت عشان تسمع التلاوة</p>'); fin(); };
    QA.play().catch(fin);
  });
}
function stopQ() { try { QA.pause(); } catch (e) { } QA.onended = null; }
function viewQuran() {
  const p = P();
  view(`${topbar('#/home')}<h2>📖 القرآن الكريم</h2><div class="grid">
  <button class="tile" style="background:linear-gradient(#2fc77a,#12a39a)" data-go="#/q/juz"><span class="em">🌙</span>جزء عمّ<small>37 سورة: استماع وتكرار وحفظ</small></button>
  <button class="tile" style="background:linear-gradient(#38a9ff,#6c63ff)" data-go="#/q/mushaf"><span class="em">📖</span>المصحف<small>114 سورة بالصوت</small></button>
  <button class="tile" style="background:linear-gradient(#ff8a5c,#ff5252)" data-go="#/q/duas"><span class="em">🤲</span>أدعية وأحاديث<small>أذكار قصيرة بالصوت</small></button>
  <button class="tile" style="background:linear-gradient(#ffd24d,#ffa51a)" data-go="#/q/quiz"><span class="em">🎯</span>اختبار سريع<small>من جزء عمّ</small></button></div>
  <div class="card" style="margin-top:14px"><h3>🎧 القارئ</h3><div class="chips">${RECS.map(r => `<button class="chip ${p.rec === r[0] ? 'on' : ''}" data-rec="${r[0]}">${r[1]}</button>`).join('')}</div><p class="small" style="text-align:right">التلاوة من موقع everyayah.com وتحتاج إنترنت.</p></div>`);
  bind(); $$('[data-rec]').forEach(b => b.onclick = () => { p.rec = b.dataset.rec; save(); viewQuran(); });
}
async function viewSurahList(mode) {
  view(topbar('#/quran') + '<div class="card q">⏳</div>'); bind();
  const q = await loadQuran(), list = mode === 'juz' ? q.filter(s => s.n >= 78) : q, p = P();
  view(`${topbar('#/quran')}<h2>${mode === 'juz' ? '🌙 جزء عمّ' : '📖 المصحف'}</h2>${list.map(s => { const st = p.quran[s.n] || 0; return `<button class="wcard" data-go="#/q/s/${s.n}"><span class="tag" style="font-size:15px">${s.n}</span><b style="font-family:Amiri,'Noto Naskh Arabic',serif">سورة ${s.name}</b><span style="margin-inline-start:auto;font-size:13px">${s.ay.length} آية ${st ? stars3(st) : ''}</span></button>`; }).join('')}`);
  bind();
}
const words = t => t.split(' ').filter(Boolean);
function hideSet(si, ai, lvl, nw) { const k = lvl === 1 ? .3 : lvl === 2 ? .6 : 1; const idx = shuffle([...Array(nw).keys()]).slice(0, Math.max(lvl ? 1 : 0, Math.round(nw * k))); return new Set(idx); }
async function viewSurah(n) {
  n = +n; view(topbar('#/q/mushaf') + '<div class="card q">⏳</div>'); bind();
  const q = await loadQuran(), s = q[n - 1], p = P(); let lvl = 0, playing = false, cur = -1, rep = 1;
  const render = () => {
    view(`${topbar(n >= 78 ? '#/q/juz' : '#/q/mushaf')}<h2 style="font-family:Amiri,'Noto Naskh Arabic',serif">سورة ${s.name}</h2>
    <div class="card"><div class="row" style="flex-wrap:wrap;gap:8px"><button class="btn g sm" id="pa">▶️ استماع للسورة</button><button class="btn alt sm" id="st">⏹️ إيقاف</button><button class="btn p sm" id="qz">🎯 اختبار</button></div>
    <div class="chips"><span class="chip">تكرار الآية:</span>${[1, 3, 5].map(x => `<button class="chip ${rep === x ? 'on' : ''}" data-rep="${x}">${x}×</button>`).join('')}</div>
    <div class="chips"><span class="chip">إخفاء الكلمات:</span>${['بدون', 'قليل', 'كثير', 'كل الآية'].map((x, i) => `<button class="chip ${lvl === i ? 'on' : ''}" data-lv="${i}">${x}</button>`).join('')}</div></div>
    ${s.ay.map((a, i) => { const ws = words(a), hs = lvl ? hideSet(n, i, lvl, ws.length) : new Set(); return `<button class="ay ${cur === i ? 'on' : ''}" data-a="${i}"><span class="no">${dg(i + 1)}</span>${ws.map((w, j) => hs.has(j) ? `<span class="hid" data-h="1">${w}</span>` : w).join(' ')}</button>`; }).join('')}`);
    bind();
    $$('[data-lv]').forEach(b => b.onclick = () => { stopQ(); lvl = +b.dataset.lv; render(); });
    $$('[data-rep]').forEach(b => b.onclick = () => { rep = +b.dataset.rep; render(); });
    $$('[data-a]').forEach(b => b.onclick = async e => { const h = e.target.closest('[data-h]'); if (h) { h.classList.remove('hid'); h.removeAttribute('data-h'); h.style.color = ''; return; } playing = false; cur = +b.dataset.a; mark(); for (let r = 0; r < rep; r++) await playUrl(ayUrl(n, cur + 1)); });
    $('#pa').onclick = async () => { playing = true; for (let i = 0; i < s.ay.length && playing; i++) { cur = i; mark(); for (let r = 0; r < rep && playing; r++) await playUrl(ayUrl(n, i + 1)); } if (playing) { playing = false; p.quran[n] = Math.max(p.quran[n] || 0, 1); save(); addStars(1, 'quran', $('#pa')); } };
    $('#st').onclick = () => { playing = false; stopQ(); };
    $('#qz').onclick = () => { stopQ(); playing = false; runQuiz({ subject: 'quran', n: Math.min(6, Math.max(3, s.ay.length)), back: '#/q/s/' + n, gen: surahGen(s), onDone: r => { const st = r.ok === r.n ? 3 : r.ok >= r.n - 2 ? 2 : 1; p.quran[n] = Math.max(p.quran[n] || 0, st); save(); } }); };
  };
  const mark = () => $$('.ay').forEach(b => { const on = +b.dataset.a === cur; b.classList.toggle('on', on); if (on) b.scrollIntoView({ block: 'center', behavior: 'smooth' }); });
  render();
}
function surahGen(s) {
  const A = s.ay, all = A.flatMap(a => words(a));
  return i => {
    const t = i % 3, k = rnd(A.length);
    if (t === 0) { const ch = [k, ...sample([...Array(A.length).keys()], Math.min(2, A.length - 1), [k])]; return { prompt: 'اسمع الآية واختار هي إيه', snd: [{ u: ayUrl(s.n, k + 1) }], big: '🎧', dir: 'rtl', choices: shuffle(CHOICES(ch, x => '<span style="font-size:22px;font-family:Amiri,serif">' + A[x] + '</span>')).map(c => (c.cls = 'sm', c)), ans: k };
    }
    if (t === 1) { const cand = A.map((a, j) => [a, j]).filter(x => words(x[0]).length >= 3), [a] = cand.length ? pick(cand) : [A[k]], ws = words(a), h = rnd(ws.length), ans = ws[h];
      const opts = [ans, ...sample([...new Set(all)], 3, [ans])]; return { prompt: 'إيه الكلمة الناقصة؟', snd: ['ph:q_missing'], big: '<span style="font-size:32px;font-family:Amiri,serif;line-height:2">' + ws.map((w, j) => j === h ? '＿＿＿' : w).join(' ') + '</span>', bigCls: 's', choices: shuffle(CHOICES(opts, x => '<span style="font-family:Amiri,serif">' + x + '</span>')).map(c => (c.cls = 'sm', c)), ans, dir: 'rtl' }; }
    const st = A.length > 4 ? rnd(A.length - 3) : 0, seg = A.slice(st, st + Math.min(4, A.length));
    return { type: 'tiles', rtl: 1, prompt: 'رتّب الآيات', snd: ['ph:q_order'], big: '🔢', word: seg, orderAyah: 1 };
  };
}
async function viewQuizQ() {
  const q = await loadQuran(), pool = q.filter(s => s.n >= 78 && s.ay.length >= 3);
  runQuiz({ subject: 'quran', n: 6, back: '#/quran', gen: i => surahGen(pick(pool))(i) });
}
function viewDuas() {
  view(`${topbar('#/quran')}<h2>🤲 أدعية وأحاديث</h2><div class="card"><button class="btn g" id="dq" style="width:100%">اختبار سريع 🎯</button></div>
  ${D.duas.map(d => `<button class="ay" data-d="${d.id}" style="font-size:24px"><span class="tag" style="font-family:Cairo">${d.ty} · ${d.t}</span><br>${d.x}</button>`).join('')}
  <p class="small">النصوص قصيرة ومشهورة، ويفضل مراجعتها مع المعلم أو الأهل.</p>`);
  bind(); $$('[data-d]').forEach(b => b.onclick = () => { SFX.pop(); $$('[data-d]').forEach(x => x.classList.toggle('on', x === b)); say('d:' + b.dataset.d); });
  $('#dq').onclick = () => runQuiz({ subject: 'quran', n: 5, back: '#/q/duas', gen: i => { const d = pick(D.duas), os = sample(D.duas, 2, [d]); return { prompt: 'اسمع واختار الدعاء أو الحديث', snd: ['d:' + d.id], big: '🎧', dir: 'rtl', choices: shuffle(CHOICES([d.id, ...os.map(x => x.id)], x => '<span style="font-size:20px;font-family:Amiri,serif">' + D.duas.find(y => y.id === x).x + '</span>')).map(c => (c.cls = 'sm', c)), ans: d.id }; } });
}
function quranRoute(a, b) {
  if (a === 'juz' || a === 'mushaf') return viewSurahList(a);
  if (a === 's') return viewSurah(b);
  if (a === 'duas') return viewDuas();
  if (a === 'quiz') return viewQuizQ();
  viewQuran();
}
