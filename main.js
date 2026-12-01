'use strict';
/* main: boot, router, registration, home */
async function boot() {
  view('<div class="card q"><div class="big">⭐</div><h2>نجوم الصغار</h2><p>لحظة...</p></div>');
  try { const r = await fetch('data.json'); Object.assign(D, await r.json()); }
  catch (e) { view('<div class="card q"><h2>😕 مفيش إنترنت</h2><p>افتح الموقع مرة تانية مع الإنترنت.</p></div>'); return; }
  D.nmap = {}; [...D.boys, ...D.girls].forEach(n => { D.nmap[norm(n)] = n; });
  addEventListener('hashchange', route);
  route();
}
function route() {
  stopAll(); stopQ && stopQ();
  const h = (location.hash || '#/home').replace(/^#\/?/, ''), parts = h.split('/').map(decodeURIComponent), p = P();
  if (!p && parts[0] !== 'reg') { if (S.players.length) return viewPlayers(); return viewReg(); }
  const [a, b, c, d] = parts;
  switch (a) {
    case 'reg': return viewReg();
    case 'players': return viewPlayers();
    case 'ar':
      if (!b) return viewArabic(); if (b === 'letters') return viewLetters(); if (b === 'letter') return viewLetter(c);
      if (b === 'har') return !c ? viewHar() : !d ? viewHarLesson(c) : viewHarLetter(c, d);
      if (b === 'words') return c ? viewWordLetter(c) : viewWords(); if (b === 'read') return viewRead(); if (b === 'story') return viewStory(c); return viewArabic();
    case 'math': return viewMath();
    case 'm': return mathRoute(b, c);
    case 'en': return enRoute(b);
    case 'quran': return viewQuran();
    case 'q': return quranRoute(b, c);
    case 'games': return viewGames(b);
    case 'g': return gameRoute(b);
    case 'vid': return viewVid(b);
    case 'stickers': return viewStickers();
    case 'parents': return parentGate();
    default: return viewHome();
  }
}
function viewPlayers() {
  view(`${topbar(null)}<h2>مين اللي هيلعب؟</h2>${S.players.map(p => `<button class="pl" data-p="${p.id}"><span style="font-size:40px">${p.av}</span><span style="flex:1">${esc(p.name)}</span><span>⭐ ${p.stars}</span></button>`).join('')}
  <button class="btn g" data-go="#/reg" style="width:100%;margin-top:8px">➕ لاعب جديد</button>`);
  bind(); $$('[data-p]').forEach(b => b.onclick = () => { S.cur = b.dataset.p; save(); ctx(); loadAudio(); location.hash = '#/home'; if (location.hash === '#/home') route(); });
}
function viewReg() {
  let g = 'm', av = AVS.m[0], grade = 'kg';
  const dl = '<datalist id="nl">' + [...D.boys, ...D.girls].map(n => `<option value="${n}">`).join('') + '</datalist>';
  const draw = () => {
    const nm = ($('#nm') || {}).value || '';
    view(`${topbar(S.players.length ? '#/players' : null)}<div class="card q"><div class="mascot" style="font-size:70px">${av}</div><h2>أهلاً بيك في نجوم الصغار!</h2>
    <input id="nm" list="nl" placeholder="اكتب اسمك" maxlength="20" value="${esc(nm)}">${dl}<div class="small" id="hint" style="margin:4px 0"></div>
    <div class="seg"><button data-g="m" class="${g === 'm' ? 'on' : ''}">👦 ولد</button><button data-g="f" class="${g === 'f' ? 'on' : ''}">👧 بنت</button></div>
    <div class="avs">${AVS[g].map(a => `<button data-a="${a}" class="${a === av ? 'on' : ''}">${a}</button>`).join('')}</div>
    <h3>في أي صف؟</h3><div class="chips" style="justify-content:center">${GRADES.map(x => `<button class="chip ${x.id === grade ? 'on' : ''}" data-gr="${x.id}">${x.e} ${x.n}</button>`).join('')}</div>
    <button class="btn g" id="go" style="margin-top:12px">يلا نبدأ! 🚀</button></div>`);
    bind(); const inp = $('#nm');
    const hint = () => { const k = nameClip(inp.value); $('#hint').textContent = !inp.value.trim() ? '' : k ? '✅ هنقولك اسمك بالصوت' : 'هنقولك "يا بطل/يا بطلة" (الاسم هيظهر مكتوب)'; };
    inp.oninput = hint; hint();
    $$('[data-g]').forEach(b => b.onclick = () => { g = b.dataset.g; av = AVS[g][0]; draw(); });
    $$('[data-a]').forEach(b => b.onclick = () => { av = b.dataset.a; draw(); });
    $$('[data-gr]').forEach(b => b.onclick = () => { grade = b.dataset.gr; draw(); });
    $('#go').onclick = () => { const n = inp.value.trim(); if (!n) { SFX.bad(); inp.focus(); return; } const p = newPlayer(n, g, av, grade); S.players.push(p); S.cur = p.id; save(); ctx(); loadAudio(); location.hash = '#/home'; route(); setTimeout(() => say(hi(p)), 400); };
  };
  draw();
}
function viewHome() {
  const p = P(), t = today(p), pc = Math.min(100, Math.round(t.s / p.goal * 100)), st = streak(p), gr = GRADES[GI(p.grade)];
  const hr = new Date().getHours(), gt = hr < 12 ? 'صباح الخير' : hr < 18 ? 'أهلاً' : 'مساء الخير';
  const T = [['#/ar', '🔤', 'عربي', 'حروف وحركات وكلمات', '#ff7a59'], ['#/math', '🔢', 'حساب', 'أرقام وجمع وطرح', '#2bb7f0'], ['#/en', '🅰️', 'English', 'ABC and words', '#2fc77a'], ['#/quran', '📖', 'قرآن', 'جزء عمّ بالصوت', '#7c5cff'],
    ['#/games/all', '🎮', 'ألعاب', GAMES.length + ' لعبة', '#ff5fa2'], ['#/vid/ar', '🎬', 'فيديو', 'دروس متحركة', '#ffa51a'], ['#/stickers', '🌟', 'الملصقات', Math.min(20, Math.floor(p.stars / STICKER_EVERY)) + ' / 20', '#12a39a'], ['#/parents', '👨‍👩‍👧', 'الأهل', 'متابعة التقدم', '#6c63ff']];
  view(`${topbar(null, `<button class="pill" data-go="#/players">🔄</button>`)}
  <div class="hero"><div class="mascot" id="ms">${p.av}</div><div><b>${gt} يا ${esc(p.name)}!</b><div style="font-size:14px;margin-top:3px">${gr.e} ${gr.n} · 🔥 ${dg(st)} يوم</div>
  <div class="bar" style="margin-top:8px;background:#fff4"><i style="width:${pc}%"></i></div><div style="font-size:12px;margin-top:3px">هدف النهارده: ${dg(Math.min(t.s, p.goal))} / ${dg(p.goal)} نجمة</div></div></div>
  <div class="chips" style="justify-content:center;margin-bottom:10px">${GRADES.map(x => `<button class="chip ${x.id === p.grade ? 'on' : ''}" data-gr="${x.id}">${x.e} ${x.n}</button>`).join('')}</div>
  <div class="grid">${T.map(x => `<button class="tile" style="background:${x[4]}" data-go="${x[0]}"><span class="em">${x[1]}</span>${x[2]}<small>${x[3]}</small></button>`).join('')}</div>
  <p class="small">مجاني بالكامل · من غير إعلانات · التقدم محفوظ على جهازك</p>`);
  bind();
  $$('[data-gr]').forEach(b => b.onclick = () => { p.grade = b.dataset.gr; save(); SFX.pop(); viewHome(); });
  $('#ms').onclick = () => { SFX.pop(); say(hi(p)); };
}
if ('serviceWorker' in navigator) addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => { }));
boot();
