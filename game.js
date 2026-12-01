'use strict';
/* نجوم الصغار - لعبة تعليمية. كل البيانات تتخزن على جهاز الطفل فقط. */
const $app = document.getElementById('app');
const rnd = n => Math.floor(Math.random() * n);
const pick = a => a[rnd(a.length)];
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = rnd(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const sample = (a, k, ex = []) => shuffle(a.filter(x => !ex.includes(x))).slice(0, k);
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

/* ---------- data ---------- */
const LETTERS = [
 ['ا','ألف','أسد','🦁'],['ب','باء','بطة','🦆'],['ت','تاء','تمساح','🐊'],['ث','ثاء','ثعلب','🦊'],
 ['ج','جيم','جمل','🐪'],['ح','حاء','حصان','🐴'],['خ','خاء','خروف','🐑'],['د','دال','دجاجة','🐔'],
 ['ذ','ذال','ذرة','🌽'],['ر','راء','رمان','🍎'],['ز','زاي','زرافة','🦒'],['س','سين','سمكة','🐟'],
 ['ش','شين','شمس','☀️'],['ص','صاد','صاروخ','🚀'],['ض','ضاد','ضفدع','🐸'],['ط','طاء','طائرة','✈️'],
 ['ظ','ظاء','ظرف','✉️'],['ع','عين','عنب','🍇'],['غ','غين','غزال','🦌'],['ف','فاء','فيل','🐘'],
 ['ق','قاف','قمر','🌙'],['ك','كاف','كتاب','📖'],['ل','لام','ليمون','🍋'],['م','ميم','موز','🍌'],
 ['ن','نون','نجمة','⭐'],['ه','هاء','هاتف','📱'],['و','واو','وردة','🌹'],['ي','ياء','يد','✋']
];
LETTERS[9][2] = 'رجل'; LETTERS[9][3] = '🚶';
const LET = LETTERS.map(l => l[0]);
const ARWORDS = LETTERS.map(l => [l[2], l[3]]).concat([
 ['قطة','🐱'],['كلب','🐶'],['بيت','🏠'],['شجرة','🌳'],['سيارة','🚗'],['كرة','⚽'],['بقرة','🐄'],
 ['حليب','🥛'],['خبز','🍞'],['ماء','💧'],['نار','🔥'],['مطر','🌧️'],['تفاحة','🍎'],['قلم','✏️'],['ساعة','⏰']
]);
const ENWORDS = [
 ['apple','🍎'],['ball','⚽'],['cat','🐱'],['dog','🐶'],['egg','🥚'],['fish','🐟'],['grapes','🍇'],['hat','🎩'],
 ['ice cream','🍦'],['juice','🧃'],['kite','🪁'],['lion','🦁'],['moon','🌙'],['nose','👃'],['orange','🍊'],
 ['pizza','🍕'],['queen','👑'],['rabbit','🐰'],['sun','☀️'],['tree','🌳'],['umbrella','☂️'],['violin','🎻'],
 ['watch','⌚'],['zebra','🦓'],['car','🚗'],['bus','🚌'],['book','📖'],['star','⭐'],['bird','🐦'],['cow','🐄']
];
const SENT = [
 ['القطة تشرب ___','الحليب',['الحليب','الحجر','الباب']],
 ['نأكل الخبز في ___','الصباح',['الصباح','البحر','القمر']],
 ['الشمس في ___','السماء',['السماء','الكتاب','الشنطة']],
 ['السمكة تعيش في ___','الماء',['الماء','الشجرة','السيارة']],
 ['أكتب بـ ___','القلم',['القلم','الكرسي','الحذاء']],
 ['العصفور يطير في ___','الجو',['الجو','البحر','الأرض']],
 ['ألبس ___ في قدمي','حذاء',['حذاء','قبعة','قميص']],
 ['القمر يظهر في ___','الليل',['الليل','الظهر','الصباح']],
 ['أغسل يدي بـ ___','الماء والصابون',['الماء والصابون','الرمل','الورق']],
 ['الأسد ملك ___','الغابة',['الغابة','البيت','المدرسة']],
 ['أقرأ ___ في المكتبة','كتاباً',['كتاباً','سيارة','موزة']],
 ['المطر ينزل من ___','السحاب',['السحاب','الأرض','الشجرة']]
];
const AV = ['🦁','🐼','🦄','🐯','🐸','🚀','🐰','🦊'];
const SUBJ = {
 ar:{n:'حروف عربي',e:'🔤',c:'#ff7a59',d:'تعرّف على الحروف'},
 math:{n:'رياضيات',e:'🔢',c:'#4cc9f0',d:'عدّ واجمع واطرح'},
 en:{n:'English',e:'🅰️',c:'#7bd88f',d:'Words & letters'},
 read:{n:'قراءة',e:'📚',c:'#b388eb',d:'كلمات وجمل'}
};
const LEVELS = {k:'روضة',l:'أولى وتانية',u:'تالتة ورابعة'};

/* ---------- storage ---------- */
let S = JSON.parse(localStorage.getItem('nj1') || 'null') || { players: [], cur: null, mute: false };
const save = () => localStorage.setItem('nj1', JSON.stringify(S));
const todayKey = () => new Date().toISOString().slice(0, 10);
function addStars(n, k) {
  const p = me(); if (!p) return;
  p.stars += n; p.sub[k] = (p.sub[k] || 0) + n;
  const t = todayKey();
  if (!p.today || p.today.d !== t) {
    const y = new Date(Date.now() - 864e5).toISOString().slice(0, 10);
    p.streak = (p.today && p.today.d === y) ? (p.streak || 0) + 1 : 1;
    p.today = { d: t, n: 0 };
  }
  p.today.n += n; save();
  const el = document.getElementById('starcount'); if (el) { el.textContent = p.stars + ' ⭐'; el.classList.remove('pop'); void el.offsetWidth; el.classList.add('pop'); }
}
const me = () => S.players.find(p => p.id === S.cur);

/* ---------- sound ---------- */
let actx;
function beep(ok) {
  if (S.mute) return;
  try {
    actx = actx || new (window.AudioContext || window.webkitAudioContext)();
    const seq = ok ? [[660, 0], [880, .12]] : [[220, 0]];
    seq.forEach(([f, t]) => {
      const o = actx.createOscillator(), g = actx.createGain();
      o.frequency.value = f; o.type = 'triangle'; o.connect(g); g.connect(actx.destination);
      g.gain.setValueAtTime(.15, actx.currentTime + t); g.gain.exponentialRampToValueAtTime(.001, actx.currentTime + t + .2);
      o.start(actx.currentTime + t); o.stop(actx.currentTime + t + .22);
    });
  } catch (e) {}
}
function speak(text, lang) {
  if (S.mute || !('speechSynthesis' in window) || !text) return;
  try {
    speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text); u.lang = lang || 'ar-SA'; u.rate = .85;
    speechSynthesis.speak(u);
  } catch (e) {}
}

/* ---------- question generators ---------- */
const norm = c => c === 'أ' ? 'ا' : c;
function numChoices(ans, lo, hi) {
  const s = new Set([ans]);
  let guard = 0;
  while (s.size < 4 && guard++ < 50) { const d = ans + (rnd(7) - 3) || ans + 4; if (d >= Math.max(0, lo) && d <= hi + 5) s.add(d); }
  while (s.size < 4) s.add(ans + s.size + 1);
  return shuffle([...s]);
}
const GAMES = {
 ar: [
  {id:'ar1',t:'أول حرف',d:'الكلمة تبدأ بأي حرف؟',e:'🦁',gen(){const w=pick(LETTERS);return{big:w[3],prompt:'«'+w[2]+'» تبدأ بأي حرف؟',speak:w[2],ans:w[0],choices:shuffle([w[0],...sample(LET,3,[w[0]])])};}},
  {id:'ar2',t:'اسمع واختار',d:'اسمع اسم الحرف',e:'🔊',gen(){const w=pick(LETTERS);return{big:'🔊',prompt:'اضغط على الحرف: '+w[1],speak:w[1],ans:w[0],choices:shuffle([w[0],...sample(LET,3,[w[0]])])};}},
  {id:'ar3',t:'الحرف الناقص',d:'كمّل ترتيب الحروف',e:'🧩',gen(){const i=1+rnd(LET.length-2);return{big:LET[i-1]+' ، ＿ ، '+LET[i+1],cls:'txt',prompt:'أي حرف ييجي في النص؟',speak:'',ans:LET[i],choices:shuffle([LET[i],...sample(LET,3,[LET[i]])])};}},
  {id:'ar4',t:'الصورة والحرف',d:'اختار الصورة اللي تبدأ بالحرف',e:'🖼️',gen(){const w=pick(LETTERS);const o=sample(LETTERS,3,[w]);return{big:w[0],cls:'txt',prompt:'أي صورة تبدأ بالحرف '+w[1]+'؟',speak:'حرف '+w[1],ans:w[3],choices:shuffle([w[3],...o.map(x=>x[3])])};}}
 ],
 math: [
  {id:'m1',t:'عدّ معايا',d:'كام عدد؟',e:'🍎',gen(l){const n=1+rnd(l==='k'?5:10);const em=pick(['🍎','⭐','🐟','🎈','🍪','🚗']);return{big:em.repeat(n),prompt:'كام واحد؟',speak:'',ans:n,choices:numChoices(n,0,10)};}},
  {id:'m2',t:'جمع',d:'اجمع الأعداد',e:'➕',gen(l){let a,b;if(l==='k'){a=rnd(6);b=rnd(6);}else if(l==='l'){a=rnd(11)+3;b=rnd(11)+3;}else{a=10+rnd(90);b=10+rnd(90);}const s=a+b;return{big:a+' + '+b,cls:'txt',prompt:'الناتج كام؟',speak:'',ans:s,choices:numChoices(s,0,999)};}},
  {id:'m3',t:'طرح',d:'اطرح الأعداد',e:'➖',gen(l){let a,b;if(l==='k'){a=2+rnd(9);b=rnd(a+1);}else if(l==='l'){a=8+rnd(13);b=rnd(a+1);}else{a=30+rnd(90);b=rnd(a);}const s=a-b;return{big:a+' − '+b,cls:'txt',prompt:'الناتج كام؟',speak:'',ans:s,choices:numChoices(s,0,999)};}},
  {id:'m4',t:'ضرب',d:'جدول الضرب',e:'✖️',min:'l',gen(l){const a=l==='l'?pick([2,5,10]):2+rnd(8);const b=1+rnd(10);const s=a*b;return{big:a+' × '+b,cls:'txt',prompt:'الناتج كام؟',speak:'',ans:s,choices:numChoices(s,0,100)};}},
  {id:'m5',t:'أكبر عدد',d:'اختار العدد الأكبر',e:'⚖️',gen(l){const hi=l==='k'?10:l==='l'?100:1000;const s=new Set();while(s.size<3)s.add(rnd(hi)+1);const a=[...s];const mx=Math.max(...a);return{big:'🤔',prompt:'أي عدد هو الأكبر؟',speak:'',ans:mx,choices:shuffle(a)};}}
 ],
 en: [
  {id:'e1',t:'Picture → Word',d:'اختار الكلمة الصح',e:'🍎',gen(){const w=pick(ENWORDS);return{big:w[1],prompt:'What is this?',speak:w[0],lang:'en-US',ans:w[0],choices:shuffle([w[0],...sample(ENWORDS.map(x=>x[0]),3,[w[0]])]),en:1,small:1};}},
  {id:'e2',t:'First Letter',d:'أول حرف في الكلمة',e:'🔠',gen(){const w=pick(ENWORDS);const L='abcdefghijklmnopqrstuvwxyz'.split('');const c=w[0][0];return{big:w[1],prompt:'Starts with?',speak:w[0],lang:'en-US',ans:c,choices:shuffle([c,...sample(L,3,[c])]),en:1};}},
  {id:'e3',t:'Spell It',d:'رتّب الحروف',e:'✏️',gen(l){const ws=ENWORDS.filter(x=>!x[0].includes(' ')&&(l!=='k'||x[0].length<=4));const w=pick(ws);return{type:'tiles',big:w[1],prompt:'Spell the word',speak:w[0],lang:'en-US',word:w[0].split(''),en:1};}},
  {id:'e4',t:'Word → Picture',d:'اختار الصورة',e:'🖼️',gen(){const w=pick(ENWORDS);const o=sample(ENWORDS,3,[w]);return{big:w[0],cls:'txt',prompt:'Find the picture',speak:w[0],lang:'en-US',ans:w[1],choices:shuffle([w[1],...o.map(x=>x[1])])};}}
 ],
 read: [
  {id:'r1',t:'الصورة والكلمة',d:'اختار الكلمة الصح',e:'🐱',gen(){const w=pick(ARWORDS);return{big:w[1],prompt:'إيه اسم الصورة دي؟',speak:'',ans:w[0],choices:shuffle([w[0],...sample(ARWORDS.map(x=>x[0]),3,[w[0]])]),small:1};}},
  {id:'r2',t:'الحرف الناقص',d:'كمّل الكلمة',e:'🧩',gen(){const w=pick(ARWORDS.filter(x=>x[0].length>=3&&LET.includes(x[0][1])));const i=1;const c=norm(w[0][i]);return{big:w[1],prompt:w[0].slice(0,i)+'＿'+w[0].slice(i+1),promptCls:1,speak:w[0],ans:c,choices:shuffle([c,...sample(LET,3,[c])])};}},
  {id:'r3',t:'كوّن الكلمة',d:'رتّب الحروف',e:'🧱',gen(l){const ws=ARWORDS.filter(x=>x[0].length>=3&&x[0].length<=(l==='k'?4:6)&&!x[0].includes(' '));const w=pick(ws);return{type:'tiles',rtl:1,big:w[1],prompt:'رتّب الحروف',speak:w[0],word:w[0].split('')};}},
  {id:'r4',t:'كمّل الجملة',d:'اختار الكلمة المناسبة',e:'📝',gen(){const s=pick(SENT);return{big:'📝',prompt:s[0],promptCls:1,speak:s[0].replace('___',''),ans:s[1],choices:shuffle(s[2]),wide:1};}}
 ]
};
const ROUND = 5;

/* ---------- views ---------- */
function topbar(back) {
  const p = me();
  return `<div class="top">${back ? `<button class="btn alt" data-go="${back}" style="padding:8px 16px">→</button>` : `<div class="logo">⭐ نجوم الصغار</div>`}
  <div style="display:flex;gap:8px"><button class="pill" id="mute">${S.mute ? '🔇' : '🔊'}</button>${p ? `<div class="pill">${p.av} <span id="starcount">${p.stars} ⭐</span></div>` : ''}</div></div>`;
}
function bind() {
  document.querySelectorAll('[data-go]').forEach(b => b.onclick = () => { location.hash = b.dataset.go; });
  const m = document.getElementById('mute');
  if (m) m.onclick = () => { S.mute = !S.mute; save(); m.textContent = S.mute ? '🔇' : '🔊'; };
}
function viewWho() {
  let av = AV[0];
  $app.innerHTML = `${topbar()}
  <div class="card"><h2>مين اللي هيلعب؟</h2>
  ${S.players.map(p => `<button class="pl" data-pick="${p.id}"><span style="font-size:36px">${p.av}</span> ${esc(p.name)} <span style="margin-inline-start:auto">${p.stars} ⭐</span></button>`).join('')}
  </div>
  <div class="card"><h2>لاعب جديد</h2>
  <input id="nm" maxlength="14" placeholder="اكتب الاسم" autocomplete="off">
  <div class="avatars">${AV.map((a, i) => `<button data-av="${a}" class="${i === 0 ? 'sel' : ''}">${a}</button>`).join('')}</div>
  <div style="text-align:center"><button class="btn" id="add">يلا نبدأ</button></div></div>
  <p class="small">الاسم والنجوم بيتحفظوا على جهازك بس، من غير إيميل ولا تسجيل.</p>`;
  bind();
  document.querySelectorAll('[data-pick]').forEach(b => b.onclick = () => { S.cur = b.dataset.pick; save(); location.hash = '#/home'; });
  document.querySelectorAll('[data-av]').forEach(b => b.onclick = () => { av = b.dataset.av; document.querySelectorAll('[data-av]').forEach(x => x.classList.toggle('sel', x === b)); });
  document.getElementById('add').onclick = () => {
    const n = document.getElementById('nm').value.trim(); if (!n) { document.getElementById('nm').focus(); return; }
    const p = { id: 'p' + Date.now(), name: n, av, stars: 0, lvl: 'k', sub: {}, perfect: 0 };
    S.players.push(p); S.cur = p.id; save(); location.hash = '#/home';
  };
}
const BADGES = [
 ['🌱','أول 10 نجوم',p=>p.stars>=10],['🌟','50 نجمة',p=>p.stars>=50],['🏅','100 نجمة',p=>p.stars>=100],['🏆','250 نجمة',p=>p.stars>=250],
 ['💯','جولة كاملة',p=>p.perfect>=1],['🔤','بطل الحروف',p=>(p.sub.ar||0)>=25],['🔢','بطل الحساب',p=>(p.sub.math||0)>=25],
 ['🅰️','بطل English',p=>(p.sub.en||0)>=25],['📚','بطل القراءة',p=>(p.sub.read||0)>=25]
];
function viewHome() {
  const p = me(); if (!p) return viewWho();
  $app.innerHTML = `${topbar()}
  <div class="card" style="display:flex;align-items:center;gap:12px"><span style="font-size:46px">${p.av}</span>
   <div style="flex:1"><div style="font-size:22px;font-weight:800">أهلاً ${esc(p.name)}!</div>
   <div style="font-size:14px;opacity:.7">المستوى: ${Object.entries(LEVELS).map(([k, v]) => `<a href="#" data-lv="${k}" style="margin-inline-end:6px;${p.lvl === k ? 'font-weight:800;color:#ff7a59' : 'color:inherit'}">${v}</a>`).join('')}</div></div>
   <button class="pill" data-go="#/who">تغيير</button></div>
  ${(()=>{const n=(p.today&&p.today.d===todayKey())?p.today.n:0;const st=(p.today&&(p.today.d===todayKey()||new Date(Date.now()-864e5).toISOString().slice(0,10)===p.today.d))?(p.streak||0):0;return `<div class="card"><div style="display:flex;justify-content:space-between;font-weight:800"><span>هدف النهارده: ${Math.min(n,10)} من 10 ⭐</span><span>🔥 ${st} يوم</span></div><div class="bar" style="margin:8px 0 0"><i style="width:${Math.min(n,10)*10}%"></i></div>${n>=10?'<div style="text-align:center;margin-top:6px;font-weight:800">🎉 خلصت هدف النهارده!</div>':''}</div>`})()}
  <div class="grid">${Object.entries(SUBJ).map(([k, s]) => `<button class="subj" style="background:${s.c}" data-go="#/s/${k}"><span>${s.e}</span>${s.n}<small>${s.d}</small></button>`).join('')}</div>
  <div class="card" style="margin-top:14px"><h2>الأوسمة</h2><div class="badges">${BADGES.map(b => `<div class="badge ${b[2](p) ? '' : 'off'}">${b[0]} ${b[1]}</div>`).join('')}</div></div>
  <p class="small"><a href="#/parents" style="color:inherit">👨‍👩‍👧 للأهل: التقدم والخصوصية</a></p>`;
  bind();
  document.querySelectorAll('[data-lv]').forEach(a => a.onclick = e => { e.preventDefault(); p.lvl = a.dataset.lv; save(); viewHome(); });
}
function viewSubject(k) {
  const p = me(); if (!p) return viewWho();
  const s = SUBJ[k]; if (!s) return viewHome();
  const gs = GAMES[k].filter(g => !g.min || p.lvl !== 'k');
  $app.innerHTML = `${topbar('#/home')}<h2>${s.e} ${s.n}</h2><div class="games">
  ${gs.map(g => `<button class="game" data-go="#/p/${g.id}"><b>${g.e}</b><span>${g.t}<small>${g.d}</small></span></button>`).join('')}</div>`;
  bind();
}
let run = null;
function startGame(id) {
  const p = me(); if (!p) return viewWho();
  let k, g; for (const kk in GAMES) { const f = GAMES[kk].find(x => x.id === id); if (f) { k = kk; g = f; } }
  if (!g) return viewHome();
  run = { k, g, i: 0, ok: 0, first: true, back: '#/s/' + k };
  nextQ();
}
function nextQ() {
  const p = me(), r = run;
  if (r.i >= ROUND) return finish();
  r.q = r.g.gen(p.lvl); r.first = true; r.built = 0; r.used = {};
  const q = r.q, dir = r.k === 'en' ? 'ltr' : 'rtl';
  let body;
  if (q.type === 'tiles') {
    r.tiles = shuffle(q.word.map((c, i) => [c, i]));
    body = `<div class="big txt" id="built" dir="${q.rtl ? 'rtl' : 'ltr'}">${'＿'.repeat(q.word.length)}</div>
    <div class="tiles" dir="${q.rtl ? 'rtl' : 'ltr'}">${r.tiles.map(([c, i]) => `<button class="tile" data-t="${i}" data-c="${esc(c)}">${esc(c)}</button>`).join('')}</div>`;
  } else {
    body = `<div class="choices ${q.wide ? '' : ''}" ${q.en ? 'dir="ltr"' : ''}>${q.choices.map(c => `<button class="ch" data-a="${esc(c)}" style="${q.wide || String(c).length > 5 ? 'font-size:24px' : ''}">${esc(c)}</button>`).join('')}</div>`;
  }
  $app.innerHTML = `${topbar(r.back)}<div class="bar"><i style="width:${r.i / ROUND * 100}%"></i></div>
  <div class="card q"><div class="prompt" ${q.promptCls ? 'style="font-size:30px;font-weight:800"' : ''} ${q.en ? 'dir="ltr"' : ''}>${esc(q.prompt)}</div>
  ${q.type === 'tiles' ? `<div class="big" style="font-size:70px;min-height:80px">${q.big}</div>` : `<div class="big ${q.cls || ''}" ${q.small ? 'style="font-size:76px"' : ''}>${esc(q.big)}</div>`}
  <button class="pill" id="say" style="margin:0 auto">🔊 اسمع</button>${body}</div>`;
  bind();
  const say = () => speak(q.speak, q.lang);
  document.getElementById('say').onclick = say; setTimeout(say, 250);
  if (q.type === 'tiles') {
    document.querySelectorAll('.tile').forEach(t => t.onclick = () => {
      if (t.classList.contains('used')) return;
      const need = q.word[r.built];
      if (t.dataset.c === need) {
        beep(true); t.classList.add('used'); r.built++;
        document.getElementById('built').textContent = q.word.slice(0, r.built).join('') + '＿'.repeat(q.word.length - r.built);
        if (r.built === q.word.length) { if (r.first) { r.ok++; addStars(1, r.k); } r.i++; speak(q.speak, q.lang); setTimeout(nextQ, 900); }
      } else { beep(false); r.first = false; t.classList.add('bad'); setTimeout(() => t.classList.remove('bad'), 300); }
    });
  } else {
    let done = false;
    document.querySelectorAll('.ch').forEach(b => b.onclick = () => {
      if (done) return;
      if (b.dataset.a === String(q.ans)) {
        done = true; b.classList.add('ok'); beep(true); if (r.first) { r.ok++; addStars(1, r.k); } r.i++; setTimeout(nextQ, 800);
      } else { beep(false); r.first = false; b.classList.add('bad'); b.disabled = true; }
    });
  }
}
function finish() {
  const p = me(), r = run;
  const perfect = r.ok === ROUND, gain = r.ok + (perfect ? 2 : 0);
  if (perfect) { addStars(2, r.k); p.perfect++; }
  save();
  const msg = perfect ? 'ممتاز! جولة كاملة 💯' : r.ok >= 3 ? 'برافو عليك!' : 'حاول تاني وهتبقى أحسن!';
  $app.innerHTML = `${topbar(r.back)}<div class="card q pop"><div class="big">${perfect ? '🏆' : r.ok >= 3 ? '🎉' : '💪'}</div>
  <h2>${msg}</h2><div class="stars">${'⭐'.repeat(Math.max(1, Math.min(gain, 7)))}</div>
  <p class="prompt">جبت ${r.ok} من ${ROUND} من أول مرة، وكسبت ${gain} نجمة</p>
  <button class="btn" id="again">العب تاني</button> <button class="btn alt" data-go="${r.back}">رجوع</button></div>`;
  bind(); beep(true); speak(msg);
  document.getElementById('again').onclick = () => startGame(r.g.id);
}

function viewParents() {
  $app.innerHTML = `${topbar('#/home')}<h2>👨‍👩‍👧 صفحة الأهل</h2>
  ${S.players.length ? S.players.map(p => `<div class="card"><div style="font-size:22px;font-weight:800">${p.av} ${esc(p.name)} <small style="font-weight:500;opacity:.7">(${LEVELS[p.lvl] || ''})</small></div>
  <p style="margin:8px 0">إجمالي النجوم: <b>${p.stars}</b> ⭐ | جولات كاملة: <b>${p.perfect || 0}</b></p>
  ${Object.entries(SUBJ).map(([k, s]) => { const v = p.sub[k] || 0; return `<div style="display:flex;gap:8px;align-items:center;margin:4px 0"><span style="width:90px">${s.e} ${s.n}</span><div class="bar" style="flex:1;margin:0"><i style="width:${Math.min(100, v)}%;background:${s.c}"></i></div><b style="width:36px;text-align:left">${v}</b></div>`; }).join('')}
  <p class="small" style="text-align:right">أقل مادة نجوم: ${(() => { const e = Object.entries(SUBJ).map(([k, s]) => [s.n, p.sub[k] || 0]).sort((a, b) => a[1] - b[1])[0]; return e[0]; })()}، شجّعه عليها.</p>
  <button class="btn alt" data-reset="${p.id}" style="font-size:15px;padding:8px 14px">مسح تقدم ${esc(p.name)}</button></div>`).join('') : '<div class="card">لسه مفيش لاعبين.</div>'}
  <div class="card"><h2>🔒 الخصوصية</h2><p>الموقع مجاني ومن غير إعلانات. مفيش حسابات ولا إيميلات ولا تتبّع. الاسم والنجوم بيتحفظوا على الجهاز ده بس (في متصفحه)، ومش بيتبعتوا لأي سيرفر. لو مسحت بيانات المتصفح، التقدم بيتمسح.</p></div>`;
  bind();
  document.querySelectorAll('[data-reset]').forEach(b => b.onclick = () => {
    if (!confirm('متأكد؟ التقدم هيتمسح.')) return;
    const p = S.players.find(x => x.id === b.dataset.reset); p.stars = 0; p.sub = {}; p.perfect = 0; p.today = null; p.streak = 0; save(); viewParents();
  });
}

/* ---------- router ---------- */
function route() {
  const h = location.hash || '#/home';
  const m = h.split('/');
  if (!me() && h !== '#/who') return viewWho();
  if (h === '#/who') return viewWho();
  if (m[1] === 'parents') return viewParents();
  if (m[1] === 's') return viewSubject(m[2]);
  if (m[1] === 'p') return startGame(m[2]);
  viewHome();
}
window.addEventListener('hashchange', route);
route();
