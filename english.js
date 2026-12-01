'use strict';
/* English: ABC, words, listen, spell */
const ENW = () => { const g = P().grade; const ws = D.enw.filter(x => !x.w.includes('-')); return (g === 'kg' || g === 'pre') ? ws.filter(x => x.w.length <= 6 && !x.w.includes(' ')) : ws; };
function viewEnglish() {
  view(`${topbar('#/home')}<h2>🅰️ English</h2><div class="grid">
  <button class="tile" style="background:linear-gradient(#2fc77a,#12a39a)" data-go="#/en/abc"><span class="em">🔠</span>ABC<small>Tap a letter and listen</small></button>
  <button class="tile" style="background:linear-gradient(#ff8a5c,#ff5252)" data-go="#/en/words"><span class="em">🍎</span>Words<small>Flashcards with sound</small></button>
  <button class="tile" style="background:linear-gradient(#38a9ff,#6c63ff)" data-go="#/en/listen"><span class="em">👂</span>Listen &amp; Choose<small>Hear a word, pick it</small></button>
  <button class="tile" style="background:linear-gradient(#ff6bb0,#c04cf4)" data-go="#/en/pic"><span class="em">🖼️</span>Picture Quiz<small>Word ↔ picture</small></button>
  <button class="tile" style="background:linear-gradient(#ffd24d,#ffa51a)" data-go="#/en/spell"><span class="em">✏️</span>Spell It<small>Build the word</small></button>
  <button class="tile" style="background:linear-gradient(#7c5cff,#4b36c9)" data-go="#/vid/en"><span class="em">🎬</span>ABC Video<small>Animated letters</small></button>
  <button class="tile" style="background:linear-gradient(#e0457b,#ff7a59)" data-go="#/games/en"><span class="em">🎮</span>English Games<small>Memory, balloons</small></button></div>`);
  bind();
}
function viewAbc() {
  view(`${topbar('#/en')}<div class="card q"><div class="big" id="al" style="font-size:110px;direction:ltr">Aa</div><div id="aw" style="font-size:60px">🍎</div><div class="prompt" id="at" dir="ltr">Tap a letter</div></div>
  <div class="grid4" dir="ltr">${D.enl.map(c => `<button class="lt" data-c="${c}">${c}${c.toLowerCase()}</button>`).join('')}</div>`);
  bind();
  $$('[data-c]').forEach(b => b.onclick = () => {
    const c = b.dataset.c, w = D.enw.find(x => x.w[0].toUpperCase() === c); SFX.pop();
    $('#al').textContent = c + c.toLowerCase(); $('#aw').textContent = w ? w.e : ''; $('#at').textContent = w ? c + ' is for ' + w.w : c;
    say(['el:' + c, 200, ...(w ? ['ew:' + w.w] : [])]);
  });
}
function viewEnWords() {
  const ws = ENW(); let i = 0;
  view(`${topbar('#/en')}<div class="card q"><div class="big" id="fe">${ws[0].e}</div><div class="big t" id="fw" dir="ltr" style="min-height:0">${ws[0].w}</div>
  <button class="btn p" id="fh">🔊 Listen</button></div><div style="text-align:center;display:flex;gap:12px;justify-content:center"><button class="btn alt" id="pv">→ Prev</button><button class="btn g" id="nx">Next ←</button></div><p class="small" id="fc" dir="ltr">1 / ${ws.length}</p>`);
  bind();
  const show = () => { const w = ws[i]; $('#fe').textContent = w.e; $('#fw').textContent = w.w; $('#fc').textContent = (i + 1) + ' / ' + ws.length; say('ew:' + w.w); };
  $('#nx').onclick = () => { i = (i + 1) % ws.length; show(); }; $('#pv').onclick = () => { i = (i - 1 + ws.length) % ws.length; show(); }; $('#fh').onclick = show; show();
}
const enGen = type => i => {
  const ws = ENW(), w = pick(ws);
  if (type === 'listen') return { prompt: 'Listen and choose', snd: ['ew:' + w.w], big: '🔊', dir: 'ltr', choices: shuffle(CHOICES([w.w, ...sample(ws.map(x => x.w), 3, [w.w])])).map(c => (c.cls = 'sm', c)), ans: w.w };
  if (type === 'pic') return i % 2 ? { prompt: 'Find the picture', snd: ['ew:' + w.w], big: w.w, bigCls: 't', dir: 'ltr', choices: shuffle(CHOICES([w.e, ...sample(ws.map(x => x.e), 3, [w.e])])), ans: w.e } :
    { prompt: 'What is this?', snd: ['ep:whatis', 'ew:' + w.w], big: w.e, dir: 'ltr', choices: shuffle(CHOICES([w.w, ...sample(ws.map(x => x.w), 3, [w.w])])).map(c => (c.cls = 'sm', c)), ans: w.w };
  if (type === 'spell') { const sw = pick(ws.filter(x => !x.w.includes(' ') && x.w.length <= 7)); return { type: 'tiles', prompt: 'Spell the word', snd: ['ew:' + sw.w], big: sw.e, word: sw.w.split('') }; }
  const c = w.w[0].toUpperCase(); return { prompt: 'Starts with?', snd: ['ew:' + w.w], big: w.e, dir: 'ltr', choices: shuffle(CHOICES([c, ...sample(D.enl, 3, [c])])), ans: c };
};
function enRoute(sub) {
  if (sub === 'abc') return viewAbc(); if (sub === 'words') return viewEnWords();
  if (sub === 'listen' || sub === 'pic' || sub === 'spell') return runQuiz({ subject: 'en', n: 6, back: '#/en', gen: enGen(sub) });
  viewEnglish();
}
