'use strict';
/* Arabic: letters, harakat lessons, words, reading */
const LESSONS = [
  { id: 1, n: 'الفتحة', kinds: ['a'], ex: 'بَ', ph: 'ph:fatha', g: 'pre', col: '#ff7a59' },
  { id: 2, n: 'الضمة', kinds: ['u'], ex: 'بُ', ph: 'ph:damma', g: 'pre', col: '#2bb7f0' },
  { id: 3, n: 'الكسرة', kinds: ['i'], ex: 'بِ', ph: 'ph:kasra', g: 'pre', col: '#2fc77a' },
  { id: 4, n: 'السكون', kinds: ['s'], ex: 'بْ', ph: 'ph:sukun', g: 'g1', col: '#b388eb' },
  { id: 5, n: 'التنوين', kinds: ['tf', 'tu', 'ti'], ex: 'بٌ', ph: 'ph:tanwin', g: 'g2', col: '#ff5fa2' },
  { id: 6, n: 'المد', kinds: ['ma', 'mu', 'mi'], ex: 'با', ph: 'ph:madd', g: 'g1', col: '#ffa51a' }
];
const KL = { a: 'فتحة', u: 'ضمة', i: 'كسرة', s: 'سكون', tf: 'تنوين فتح', tu: 'تنوين ضم', ti: 'تنوين كسر', ma: 'مد بالألف', mu: 'مد بالواو', mi: 'مد بالياء' };
const LET = () => D.letters.map(l => l.c);
const LN = c => D.letters.find(l => l.c === c);
const wordsOf = c => D.words.filter(w => w.l === c);
const progS = key => (P().prog[key] || 0);
const forms = c => { const nc = LN(c).nc; return { iso: c, ini: nc ? c : c + 'ـ', mid: nc ? 'ـ' + c : 'ـ' + c + 'ـ', fin: 'ـ' + c }; };
const gradeLen = () => { const g = P().grade; return g === 'kg' ? 4 : g === 'pre' ? 5 : 8; };
const sylId = (c, k) => 'sy:' + c + ':' + k;
const mix = (n, ex) => sample(LET(), n, ex);

function viewArabic() {
  view(`${topbar('#/home')}<h2>🔤 اللغة العربية</h2><div class="grid">
  <button class="tile" style="background:linear-gradient(#ff8a5c,#ff5252)" data-go="#/ar/letters"><span class="em">🔤</span>الحروف<small>28 حرف بالصوت والصور</small></button>
  <button class="tile" style="background:linear-gradient(#38a9ff,#6c63ff)" data-go="#/ar/har"><span class="em">🕌</span>الحركات<small>6 دروس لكل حرف</small></button>
  <button class="tile" style="background:linear-gradient(#2fc77a,#12a39a)" data-go="#/ar/words"><span class="em">📝</span>الكلمات<small>${D.words.length} كلمة بصورها</small></button>
  <button class="tile" style="background:linear-gradient(#ff6bb0,#c04cf4)" data-go="#/ar/read"><span class="em">📖</span>قراءة وحكايات<small>جمل وقصص وأسئلة</small></button>
  <button class="tile" style="background:linear-gradient(#ffd24d,#ffa51a)" data-go="#/games/ar"><span class="em">🎮</span>ألعاب عربي<small>بالونات وذاكرة وتتبع</small></button>
  <button class="tile" style="background:linear-gradient(#7c5cff,#4b36c9)" data-go="#/vid/ar"><span class="em">🎬</span>فيديو الحروف<small>حروف متحركة بالصوت</small></button></div>`);
  bind();
}
function viewLetters() {
  const p = P();
  view(`${topbar('#/ar')}<h2>🔤 الحروف</h2><p class="small" style="margin:0 0 8px">اضغط على الحرف عشان تسمعه وتتعلمه</p>
  <div class="grid4">${D.letters.map(l => `<button class="lt ${progS('l:' + l.c) ? 'done' : ''}" data-go="#/ar/letter/${encodeURIComponent(l.c)}">${l.c}<small>${l.n}</small>${progS('l:' + l.c) ? `<span class="st">${stars3(progS('l:' + l.c))}</span>` : ''}</button>`).join('')}</div>`);
  bind();
}
function viewLetter(c) {
  const l = LN(c), f = forms(c), ws = wordsOf(c);
  view(`${topbar('#/ar/letters')}<div class="card q"><div class="syl" id="bl" style="color:var(--a)">${c}</div><h2>حرف ${l.n}</h2>
  <div class="forms"><span>${f.iso}</span><span>${f.ini}</span><span>${f.mid}</span><span>${f.fin}</span></div>
  <p class="small" style="margin-top:4px">منفصل · أول · وسط · آخر</p>
  <button class="btn p" id="hear">🔊 اسمع الحرف</button></div>
  <div class="card"><h3>كلمات بحرف ${l.n}</h3>${ws.map(w => `<button class="wcard" data-w="${w.w}"><span class="e">${w.e}</span><b>${w.w}</b><span style="margin-inline-start:auto">🔊</span></button>`).join('')}</div>
  <div style="text-align:center"><button class="btn g" id="prac">يلا نتدرب ✏️</button> <button class="btn alt" data-go="#/ar/har/1/${encodeURIComponent(c)}">الحركات 🕌</button></div>`);
  bind();
  const hear = () => say(['ln:' + c, 300, ...(ws[0] ? ['w:' + ws[0].w] : [])]); $('#hear').onclick = hear; setTimeout(hear, 400);
  $('#bl').onclick = () => { SFX.pop(); say('ln:' + c); };
  $$('[data-w]').forEach(b => b.onclick = () => { SFX.pop(); say('w:' + b.dataset.w); });
  $('#prac').onclick = () => runQuiz({ subject: 'ar', n: 5, back: '#/ar/letter/' + encodeURIComponent(c), progKey: 'l:' + c, gen: genLetterQ(c) });
}
function genLetterQ(c) {
  return i => {
    const ws = wordsOf(c), w = pick(ws), t = i % 4;
    if (t === 0) { const o = mix(3, [c]); return { prompt: 'اسمع واختار الحرف', snd: ['ln:' + c], big: '🔊', choices: shuffle(CHOICES([c, ...o], x => x, x => ['ln:' + x])), ans: c }; }
    if (t === 1) { const o = mix(3, [c]); return { prompt: 'الكلمة تبدأ بأي حرف؟', snd: ['w:' + w.w], big: w.e, choices: shuffle(CHOICES([c, ...o])), ans: c, after: ['ln:' + c] }; }
    if (t === 2) { const os = sample(D.words.filter(x => x.l !== c), 3); return { prompt: 'أي صورة تبدأ بحرف ' + LN(c).n + '؟', snd: ['ph:pic_letter'], big: c, bigCls: 't', choices: shuffle(CHOICES([w.e, ...os.map(x => x.e)], x => x)), ans: w.e, after: ['w:' + w.w] }; }
    const ww = pick(ws.filter(x => Array.from(x.w).length <= 5).concat([]).length ? ws.filter(x => Array.from(x.w).length <= 5) : ws); return { type: 'tiles', rtl: 1, prompt: 'رتّب حروف الكلمة', snd: ['w:' + ww.w], big: ww.e, word: Array.from(ww.w) };
  };
}
/* ---- harakat ---- */
function viewHar() {
  const p = P(), gi = GI(p.grade);
  view(`${topbar('#/ar')}<h2>🕌 دروس الحركات</h2><div class="grid">
  ${LESSONS.map(L => { const done = D.letters.filter(l => progS('h' + L.id + ':' + l.c) >= 2).length; return `<button class="tile" style="background:${L.col}" data-go="#/ar/har/${L.id}"><span class="em" style="font-size:44px;font-weight:800">${L.ex}</span>${L.n}<small>${done} / 28 حرف${gi >= GI(L.g) ? ' · لصفك ✓' : ''}</small></button>`; }).join('')}</div>`);
  bind();
}
function viewHarLesson(id) {
  const L = LESSONS.find(x => x.id === +id);
  view(`${topbar('#/ar/har')}<h2>${L.ex} ${L.n}</h2><div class="grid4">
  ${D.letters.map(l => { const s = progS('h' + L.id + ':' + l.c); return `<button class="lt ${s ? 'done' : ''}" data-go="#/ar/har/${L.id}/${encodeURIComponent(l.c)}">${D.syl[L.kinds[0]][l.c]}<small>${l.n}</small>${s ? `<span class="st">${stars3(s)}</span>` : ''}</button>`; }).join('')}</div>`);
  bind();
}
function viewHarLetter(id, c) {
  const L = LESSONS.find(x => x.id === +id), l = LN(c);
  const idx = LET().indexOf(c), nxt = LET()[(idx + 1) % 28];
  view(`${topbar('#/ar/har/' + L.id)}<div class="card q"><h3>${L.n} · حرف ${l.n}</h3>
  ${L.kinds.map(k => `<button class="wcard" data-k="${k}" style="justify-content:center"><b class="syl" style="font-size:74px;color:${L.col}">${D.syl[k][c]}</b><span style="font-size:18px;font-weight:700">${KL[k]}</span><span>🔊</span></button>`).join('')}
  <button class="btn p" id="hear">🔊 اسمع</button></div>
  <div style="text-align:center"><button class="btn g" id="prac">تدرب (7 تمارين) ✏️</button><br><br><button class="btn alt sm" data-go="#/ar/har/${L.id}/${encodeURIComponent(nxt)}">الحرف اللي بعده ←</button></div>`);
  bind();
  const seq = () => say([L.ph, 150, ...L.kinds.flatMap(k => [sylId(c, k), 250])]);
  $('#hear').onclick = seq; setTimeout(seq, 350);
  $$('[data-k]').forEach(b => b.onclick = () => { SFX.pop(); say(sylId(c, b.dataset.k)); });
  $('#prac').onclick = () => runQuiz({ subject: 'ar', n: 7, back: '#/ar/har/' + L.id + '/' + encodeURIComponent(c), progKey: 'h' + L.id + ':' + c, gen: genHar(L, c) });
}
function genHar(L, c) {
  const pool = L.kinds.length > 1 ? L.kinds : L.id === 4 ? ['s', 'a', 'u'] : ['a', 'u', 'i'];
  const S_ = (k, x) => D.syl[k][x];
  return i => {
    const k = pick(L.kinds);
    switch (i) {
      case 0: { const o = mix(3, [c]); return { prompt: 'اسمع واختار', snd: [sylId(c, k)], big: '🔊', choices: shuffle(CHOICES([c, ...o], x => S_(k, x), x => [sylId(x, k)])), ans: c }; }
      case 1: { const o = mix(3, [c]); return { prompt: 'أي حرف هذا؟', snd: [sylId(c, k)], big: S_(k, c), choices: shuffle(CHOICES([c, ...o])), ans: c }; }
      case 2: { const ks = pool.length > 3 ? pool : pool; return { prompt: 'أي حركة هذه؟', snd: [sylId(c, k)], big: S_(k, c), choices: shuffle(CHOICES(ks, x => KL[x])).map(x => (x.cls = 'sm', x)), ans: k }; }
      case 3: { const o = pick(pool.filter(x => x !== k) .concat(pool.length === 1 ? ['a'] : [])); const ls = mix(4, []); const odd = ls[0];
        const ch = [{ v: 'x', l: S_(o, odd), snd: [sylId(odd, o)] }, ...ls.slice(1).map(x => ({ v: x, l: S_(k, x), snd: [sylId(x, k)] }))];
        return { prompt: 'اختار المختلف', snd: ['ph:odd_one'], big: '🧐', choices: shuffle(ch), ans: 'x' }; }
      case 4: { const w = pick(wordsOf(c)), o = mix(3, [c]); return { prompt: 'الكلمة تبدأ بأي حرف؟', snd: ['w:' + w.w], big: w.e, choices: shuffle(CHOICES([c, ...o])), ans: c, after: ['ln:' + c, 100, sylId(c, k)] }; }
      case 5: { const ls = [c, ...mix(3, [c])], pairs = ls.map(x => [S_(k, x), pick(wordsOf(x)).e]); return { type: 'match', prompt: 'وصّل كل حرف بصورة كلمة بتبدأ بيه', snd: ['ph:match'], pairs, sndOf: ls.map(x => [sylId(x, k)]) }; }
      default: { const ws = wordsOf(c).filter(x => Array.from(x.w).length <= 5), w = pick(ws.length ? ws : wordsOf(c)); return { type: 'tiles', rtl: 1, prompt: 'رتّب حروف الكلمة', snd: ['w:' + w.w], big: w.e, word: Array.from(w.w) }; }
    }
  };
}
/* ---- words ---- */
function viewWords() {
  view(`${topbar('#/ar')}<h2>📝 الكلمات</h2><div class="card"><button class="btn g" id="wq" style="width:100%">اختبار كلمات 🎯</button></div>
  <div class="grid4">${D.letters.map(l => `<button class="lt" data-go="#/ar/words/${encodeURIComponent(l.c)}">${l.c}<small>${wordsOf(l.c).length} كلمة</small></button>`).join('')}</div>`);
  bind();
  $('#wq').onclick = () => runQuiz({ subject: 'ar', n: 8, back: '#/ar/words', gen: genWordQ });
}
function genWordQ(i) {
  const maxL = gradeLen(), pool = D.words.filter(w => Array.from(w.w).length <= maxL), w = pick(pool), t = i % 3;
  if (t === 0) return { prompt: 'إيه اسم الصورة؟', snd: ['w:' + w.w], big: w.e, choices: shuffle(CHOICES([w.w, ...sample(pool.map(x => x.w), 3, [w.w])])), ans: w.w, dir: 'rtl' };
  if (t === 1) return { prompt: 'اسمع واختار الصورة', snd: ['w:' + w.w], big: '🔊', choices: shuffle(CHOICES([w.e, ...sample(pool.map(x => x.e), 3, [w.e])])), ans: w.e };
  return { type: 'tiles', rtl: 1, prompt: 'رتّب حروف الكلمة', snd: ['w:' + w.w], big: w.e, word: Array.from(w.w) };
}
function viewWordLetter(c) {
  view(`${topbar('#/ar/words')}<h2>كلمات حرف ${LN(c).n} ${c}</h2>${wordsOf(c).map(w => `<button class="wcard" data-w="${w.w}"><span class="e">${w.e}</span><b>${w.w}</b><span style="margin-inline-start:auto">🔊</span></button>`).join('')}`);
  bind(); $$('[data-w]').forEach(b => b.onclick = () => { SFX.pop(); say('w:' + b.dataset.w); });
  say(['w:' + wordsOf(c)[0].w]);
}
/* ---- reading ---- */
const SENT = [
  ['القطة تشرب ___', 'الحليب', ['الحليب', 'الحجر', 'الباب'], 1], ['نأكل الخبز في ___', 'الصباح', ['الصباح', 'البحر', 'القمر'], 1],
  ['الشمس في ___', 'السماء', ['السماء', 'الكتاب', 'الشنطة'], 1], ['السمكة تعيش في ___', 'الماء', ['الماء', 'الشجرة', 'السيارة'], 1],
  ['أكتب بـ ___', 'القلم', ['القلم', 'الكرسي', 'الحذاء'], 1], ['العصفور يطير في ___', 'الجو', ['الجو', 'البحر', 'الأرض'], 1],
  ['ألبس ___ في قدمي', 'حذاء', ['حذاء', 'قبعة', 'قميص'], 1], ['القمر يظهر في ___', 'الليل', ['الليل', 'الظهر', 'الصباح'], 1],
  ['الأسد ملك ___', 'الغابة', ['الغابة', 'البيت', 'المدرسة'], 1], ['المطر ينزل من ___', 'السحاب', ['السحاب', 'الأرض', 'الشجرة'], 1],
  ['أغسل أسناني بـ ___', 'الفرشاة', ['الفرشاة', 'المقص', 'الملعقة'], 2], ['نذهب إلى ___ لنتعلم', 'المدرسة', ['المدرسة', 'المطبخ', 'الحديقة'], 2],
  ['الطبيب يعالج ___', 'المرضى', ['المرضى', 'الكتب', 'السيارات'], 2], ['البقرة تعطينا ___', 'اللبن', ['اللبن', 'الورق', 'الصوف'], 2],
  ['نستخدم ___ لنقطع الورق', 'المقص', ['المقص', 'الملعقة', 'المسطرة'], 2], ['الفصل الذي تتساقط فيه أوراق الشجر هو ___', 'الخريف', ['الخريف', 'الصيف', 'الربيع'], 3],
  ['أطول حيوان في العالم هو ___', 'الزرافة', ['الزرافة', 'القط', 'الأرنب'], 3], ['عاصمة مصر هي ___', 'القاهرة', ['القاهرة', 'مسقط', 'الرياض'], 3],
  ['عاصمة سلطنة عُمان هي ___', 'مسقط', ['مسقط', 'القاهرة', 'دبي'], 3], ['الماء يتجمد عند درجة ___', 'الصفر', ['الصفر', 'المئة', 'الخمسين'], 4],
  ['الكلمة المضادة لكلمة (كبير) هي ___', 'صغير', ['صغير', 'طويل', 'ثقيل'], 4], ['جمع كلمة (كتاب) هو ___', 'كتب', ['كتب', 'كتابات', 'كاتبون'], 4],
  ['مفرد كلمة (أقلام) هو ___', 'قلم', ['قلم', 'قلمان', 'أقلم'], 4], ['الحيوان الذي يعطينا العسل هو ___', 'النحلة', ['النحلة', 'الذبابة', 'الفراشة'], 4]
];
function viewRead() {
  view(`${topbar('#/ar')}<h2>📖 قراءة وحكايات</h2><div class="card"><button class="btn g" id="sq" style="width:100%">كمّل الجملة ✏️</button></div>
  <h3>حكايات</h3>${D.stories.map((s, i) => `<button class="wcard" data-go="#/ar/story/${i}"><span class="e">📚</span><b style="font-size:22px">${s.t}</b><span style="margin-inline-start:auto">${progS('s:' + i) ? stars3(progS('s:' + i)) : '🔊'}</span></button>`).join('')}`);
  bind();
  $('#sq').onclick = () => { const gi = Math.max(1, Math.min(4, GI(P().grade) - 1)); const pool = SENT.filter(s => s[3] <= gi); const qs = shuffle(pool).slice(0, 6);
    runQuiz({ subject: 'ar', n: qs.length, back: '#/ar/read', gen: i => { const s = qs[i]; return { prompt: s[0].replace('___', '＿＿＿'), big: '📝', dir: 'rtl', choices: shuffle(CHOICES(s[2])).map(c => (c.cls = 'sm', c)), ans: s[1] }; } }); };
}
function viewStory(i) {
  const s = D.stories[+i];
  view(`${topbar('#/ar/read')}<div class="card"><h2>📚 ${s.t}</h2>${s.ls.map((l, j) => `<button class="ay" style="font-family:inherit;font-size:24px" data-l="${j}">${l}</button>`).join('')}
  <div style="text-align:center"><button class="btn p" id="pl">▶️ اسمع القصة</button> <button class="btn g" id="qz">الأسئلة ✏️</button></div></div>`);
  bind();
  const hl = j => $$('[data-l]').forEach(b => b.classList.toggle('on', +b.dataset.l === j));
  $$('[data-l]').forEach(b => b.onclick = () => { hl(+b.dataset.l); say('st:' + i + ':' + b.dataset.l); });
  $('#pl').onclick = async () => { for (let j = 0; j < s.ls.length; j++) { hl(j); await say(['st:' + i + ':' + j, 400]); } hl(-1); };
  $('#qz').onclick = () => runQuiz({ subject: 'ar', n: s.qs.length, back: '#/ar/story/' + i, progKey: 's:' + i, gen: k => { const q = s.qs[k]; return { prompt: q.q, big: '🤔', dir: 'rtl', choices: shuffle(CHOICES(q.c)).map(c => (c.cls = 'sm', c)), ans: q.a }; } });
}
