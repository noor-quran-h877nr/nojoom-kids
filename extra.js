'use strict';
/* videos (animated lessons), stickers, parents dashboard, settings */
let VT = 0;
function viewVid(kind) {
  let items;
  if (kind === 'ar') items = D.letters.map(l => { const w = wordsOf(l.c)[0]; return { big: l.c, cap: 'حرف ' + l.n + ' · ' + w.w, em: w.e, snd: ['ln:' + l.c, 250, 'w:' + w.w] }; });
  else if (kind === 'en') items = D.enl.map(c => { const w = D.enw.find(x => x.w[0].toUpperCase() === c) || { w: '', e: '' }; return { big: c + c.toLowerCase(), cap: w.w ? c + ' is for ' + w.w : c, em: w.e, snd: ['el:' + c, 250, ...(w.w ? ['ew:' + w.w] : [])] }; });
  else items = Array.from({ length: 10 }, (_, i) => { const n = i + 1, em = pick(['🍎', '⭐', '🐟', '🎈']); return { big: dg(n), cap: D.nums[n], em: em.repeat(n), snd: ['num:' + n] }; });
  let i = 0, playing = false;
  view(`${topbar('#/home')}<h2>🎬 ${kind === 'ar' ? 'فيديو الحروف' : kind === 'en' ? 'ABC Video' : 'فيديو الأرقام'}</h2>
  <div class="vid" id="vd"><div class="stage" id="vs">▶️</div><div class="cap" id="vc">اضغط تشغيل</div></div>
  <div style="text-align:center;margin-top:12px"><button class="btn alt sm" id="vp">⏮</button> <button class="btn g" id="vplay">▶️ تشغيل</button> <button class="btn alt sm" id="vn">⏭</button></div><div class="bar" style="margin-top:12px"><i id="vb" style="width:0"></i></div>
  ${kind === 'ar' ? '<div class="chips" style="justify-content:center;margin-top:10px"><button class="chip" data-go="#/vid/en">ABC</button><button class="chip" data-go="#/vid/num">الأرقام</button></div>' : '<div class="chips" style="justify-content:center;margin-top:10px"><button class="chip" data-go="#/vid/ar">الحروف</button><button class="chip" data-go="#/vid/num">الأرقام</button></div>'}`);
  bind(); const tok = ++VT;
  const show = async () => {
    const it = items[i], v = $('#vd'); if (!v) return false;
    $('#vs').innerHTML = `<div style="font-size:${kind === 'num' ? 100 : 130}px;font-weight:800;color:#ffd24d;line-height:1.1">${it.big}</div><div style="font-size:56px;animation:bob 1.5s infinite">${it.em}</div>`; $('#vc').textContent = it.cap; $('#vb').style.width = ((i + 1) / items.length * 100) + '%';
    v.style.background = ['#101030', '#26104a', '#0d2f3a', '#3a1030'][i % 4]; SFX.pop(); confetti(innerWidth / 2, innerHeight / 3, 18);
    await say(it.snd); return true;
  };
  const loop = async () => { while (playing && tok === VT && $('#vd')) { await show(); await sleep(700); if (!playing || tok !== VT) break; i = (i + 1) % items.length; if (i === 0) { playing = false; $('#vplay').textContent = '▶️ تشغيل'; addStars(2, kind === 'num' ? 'math' : kind, $('#vplay')); } } };
  $('#vplay').onclick = () => { playing = !playing; $('#vplay').textContent = playing ? '⏸ إيقاف' : '▶️ تشغيل'; if (playing) loop(); else stopAll(); };
  $('#vn').onclick = () => { i = (i + 1) % items.length; playing = false; $('#vplay').textContent = '▶️ تشغيل'; show(); };
  $('#vp').onclick = () => { i = (i - 1 + items.length) % items.length; playing = false; $('#vplay').textContent = '▶️ تشغيل'; show(); };
}
function viewStickers() {
  const p = P(), got = Math.min(STICKERS.length, Math.floor(p.stars / STICKER_EVERY)), nxt = p.stars % STICKER_EVERY;
  view(`${topbar('#/home')}<h2>🌟 ألبوم الملصقات</h2><div class="card"><div style="font-weight:800">${got} من ${STICKERS.length} ملصق</div><div class="bar" style="margin-top:6px"><i style="width:${got >= STICKERS.length ? 100 : nxt / STICKER_EVERY * 100}%"></i></div>
  <p class="small" style="margin:6px 0 0">كل ${STICKER_EVERY} نجوم = ملصق جديد${got < STICKERS.length ? ' (باقي ' + (STICKER_EVERY - nxt) + ' نجوم)' : ''}</p></div>
  <div class="grid4">${STICKERS.map((s, i) => `<div class="sticker ${i < got ? '' : 'lock'}" ${i < got ? `data-s="${i}"` : ''}>${i < got ? s : '❓'}<small>${i + 1}</small></div>`).join('')}</div>`);
  bind(); $$('[data-s]').forEach(b => b.onclick = () => { SFX.pop(); confetti(b.getBoundingClientRect().x, b.getBoundingClientRect().y, 20); });
}
/* ---------- parents ---------- */
const BADGES = [['🌱', 'أول 10 نجوم', p => p.stars >= 10], ['🌟', '50 نجمة', p => p.stars >= 50], ['🏅', '100 نجمة', p => p.stars >= 100], ['🏆', '300 نجمة', p => p.stars >= 300], ['💯', 'جولة كاملة', p => p.perfect >= 1],
  ['🔥', '3 أيام متتالية', p => streak(p) >= 3], ['🔤', 'بطل الحروف', p => (p.sub.ar || 0) >= 40], ['🔢', 'بطل الحساب', p => (p.sub.math || 0) >= 40], ['🅰️', 'بطل English', p => (p.sub.en || 0) >= 40], ['📖', 'بطل القرآن', p => (p.sub.quran || 0) >= 20]];
const SN = { ar: 'عربي', math: 'حساب', en: 'English', quran: 'قرآن' };
function parentGate() {
  if (!S.pin) return viewParents();
  view(`${topbar('#/home')}<div class="card q"><h2>🔒 صفحة الأهل</h2><p>اكتب الرقم السري</p><input id="pin" inputmode="numeric" maxlength="6" type="password" style="max-width:200px"><br><br><button class="btn g" id="ok">دخول</button></div>`);
  bind(); $('#ok').onclick = () => { if ($('#pin').value === S.pin) viewParents(); else { SFX.bad(); $('#pin').value = ''; } };
}
function summaryText(p) {
  const t = today(p), a = k => p.acc[k] ? Math.round(p.acc[k][0] / p.acc[k][1] * 100) + '%' : '-';
  return `تقرير ${p.name} (${GRADES[GI(p.grade)].n}) - نجوم الصغار\nالنجوم: ${p.stars} | أيام متتالية: ${streak(p)}\nالنهارده: ${t.s} نجمة، ${Math.round(t.t / 60)} دقيقة\nدقة الإجابات: عربي ${a('ar')} | حساب ${a('math')} | English ${a('en')} | قرآن ${a('quran')}`;
}
function viewParents() {
  const mins = p => Math.round(today(p).t / 60);
  view(`${topbar('#/home')}<h2>👨‍👩‍👧 صفحة الأهل</h2>
  ${S.players.map(p => {
    const days = Array.from({ length: 14 }, (_, i) => { const d = new Date(); d.setDate(d.getDate() - 13 + i); const k = dayKey(d); return { k, s: (p.days[k] || {}).s || 0, t: Math.round(((p.days[k] || {}).t || 0) / 60), d: d.getDate() }; });
    const mx = Math.max(10, ...days.map(d => d.s)), lets = D.letters.filter(l => progS2(p, 'l:' + l.c) >= 1).length, harDone = LESSONS.map(L => D.letters.filter(l => progS2(p, 'h' + L.id + ':' + l.c) >= 2).length);
    const accs = Object.entries(SN).map(([k, n]) => [k, n, p.acc[k] ? Math.round(p.acc[k][0] / p.acc[k][1] * 100) : null, p.acc[k] ? p.acc[k][1] : 0]);
    const weak = accs.filter(a => a[2] !== null && a[3] >= 10).sort((a, b) => a[2] - b[2])[0], unused = accs.filter(a => !p.sub[a[0]]).map(a => a[1]);
    return `<div class="card"><div class="row"><span style="font-size:44px">${p.av}</span><div style="flex:1"><b style="font-size:22px">${esc(p.name)}</b> <span class="tag">${p.g === 'f' ? 'بنت' : 'ولد'} · ${GRADES[GI(p.grade)].n}</span><div style="font-size:14px;opacity:.8">⭐ ${p.stars} · 🔥 ${streak(p)} يوم · النهارده ${dg(today(p).s)} نجمة / ${dg(mins(p))} دقيقة</div></div></div>
    <h3 style="margin-top:12px">آخر 14 يوم (نجوم)</h3><div class="chart" style="margin-bottom:22px">${days.map(d => `<div style="height:${Math.max(3, d.s / mx * 100)}%" title="${d.s}"><small>${d.d}</small></div>`).join('')}</div>
    ${accs.map(a => `<div class="row" style="margin:4px 0"><span style="width:76px">${a[1]}</span><div class="bar" style="flex:1"><i style="width:${a[2] || 0}%;background:${a[2] === null ? '#ccc' : a[2] >= 75 ? '#2fc77a' : a[2] >= 50 ? '#ffc21a' : '#ff6b6b'}"></i></div><b style="width:96px;font-size:13px;text-align:left">${a[2] === null ? 'لم يبدأ' : a[2] + '% (' + a[3] + ' سؤال)'}</b></div>`).join('')}
    <p style="font-size:14px;margin:10px 0">📌 حروف اتعلمت: <b>${lets}/28</b> · حركات: ${LESSONS.map((L, i) => L.n + ' ' + harDone[i]).join(' · ')} · سور: <b>${Object.keys(p.quran).length}</b></p>
    <div class="card" style="background:#f4f0ff;box-shadow:none;margin:8px 0">${weak ? `💡 أقل دقة في <b>${weak[1]}</b> (${weak[2]}%). شجّعه يراجعها.` : '💡 لسه مفيش بيانات كفاية للتحليل. بعد بضع جولات هتظهر هنا.'}${unused.length ? `<br>لسه ما جرّبش: ${unused.join('، ')}.` : ''}</div>
    <div>${BADGES.map(b => `<span class="badge ${b[2](p) ? '' : 'off'}">${b[0]} ${b[1]}</span>`).join('')}</div>
    <h3>إعدادات ${esc(p.name)}</h3><div class="chips"><span class="chip">الصف:</span>${GRADES.map(g => `<button class="chip ${p.grade === g.id ? 'on' : ''}" data-g="${p.id}:${g.id}">${g.n}</button>`).join('')}</div>
    <div class="chips"><span class="chip">هدف يومي (نجوم):</span>${[5, 10, 15, 20, 30].map(n => `<button class="chip ${p.goal === n ? 'on' : ''}" data-goal="${p.id}:${n}">${dg(n)}</button>`).join('')}</div>
    <div class="row" style="flex-wrap:wrap;gap:8px;margin-top:8px"><button class="btn alt sm" data-copy="${p.id}">📋 نسخ تقرير (لواتساب)</button><button class="btn alt sm" data-exp="${p.id}">💾 كود نقل التقدم</button><button class="btn alt sm" data-rst="${p.id}">🗑️ مسح التقدم</button></div></div>`;
  }).join('') || '<div class="card">مفيش لاعبين لسه.</div>'}
  <div class="card"><h3>⚙️ إعدادات عامة</h3><div class="chips"><span class="chip">شكل الأرقام:</span><button class="chip ${S.ind ? '' : 'on'}" data-ind="0">1 2 3</button><button class="chip ${S.ind ? 'on' : ''}" data-ind="1">١ ٢ ٣</button></div>
  <div class="row" style="gap:8px;margin-top:8px"><input id="newpin" inputmode="numeric" maxlength="6" placeholder="رقم سري للأهل (اختياري)" style="font-size:16px"><button class="btn sm g" id="setpin">حفظ</button></div>
  <div class="row" style="gap:8px;margin-top:8px"><input id="imp" placeholder="الصق كود نقل التقدم هنا" style="font-size:14px"><button class="btn sm p" id="doimp">استيراد</button></div></div>
  <div class="card"><h3>🔒 الخصوصية</h3><p>الموقع مجاني ومن غير إعلانات أو حسابات أو تتبع. الاسم والنجوم والتقدم محفوظة على هذا الجهاز فقط (في المتصفح) وما بتتبعتش لأي سيرفر. لنقل التقدم لجهاز تاني استخدم "كود نقل التقدم". مسح بيانات المتصفح بيمسح التقدم. التلاوة تُحمّل من everyayah.com والخطوط من Google Fonts.</p></div>`);
  bind();
  $$('[data-g]').forEach(b => b.onclick = () => { const [id, g] = b.dataset.g.split(':'); S.players.find(x => x.id === id).grade = g; save(); viewParents(); });
  $$('[data-goal]').forEach(b => b.onclick = () => { const [id, g] = b.dataset.goal.split(':'); S.players.find(x => x.id === id).goal = +g; save(); viewParents(); });
  $$('[data-ind]').forEach(b => b.onclick = () => { S.ind = b.dataset.ind === '1'; save(); viewParents(); });
  $$('[data-copy]').forEach(b => b.onclick = async () => { const t = summaryText(S.players.find(x => x.id === b.dataset.copy)); try { await navigator.clipboard.writeText(t); toast('<h2>✅ اتنسخ</h2><p>الصقه في واتساب</p>'); } catch (e) { prompt('انسخ التقرير', t); } });
  $$('[data-exp]').forEach(b => b.onclick = () => { const c = btoa(unescape(encodeURIComponent(JSON.stringify(S.players.find(x => x.id === b.dataset.exp))))); try { navigator.clipboard.writeText(c); } catch (e) { } prompt('كود التقدم (اتنسخ). الصقه في "استيراد" على الجهاز التاني:', c); });
  $$('[data-rst]').forEach(b => b.onclick = () => { const p = S.players.find(x => x.id === b.dataset.rst); if (!confirm('مسح تقدم ' + p.name + '؟')) return; Object.assign(p, { stars: 0, sub: {}, acc: {}, days: {}, prog: {}, stk: 0, perfect: 0, quran: {} }); save(); viewParents(); });
  $('#setpin').onclick = () => { S.pin = $('#newpin').value.replace(/\D/g, ''); save(); toast(S.pin ? '<h2>🔒 تم حفظ الرقم السري</h2>' : '<h2>اتلغى الرقم السري</h2>'); };
  $('#doimp').onclick = () => { try { const p = JSON.parse(decodeURIComponent(escape(atob($('#imp').value.trim())))); if (!p.name || typeof p.stars !== 'number') throw 1; p.id = 'p' + Date.now(); S.players.push(p); save(); viewParents(); toast('<h2>✅ تم الاستيراد</h2>'); } catch (e) { toast('<h2>❌ الكود غلط</h2>'); } };
}
const progS2 = (p, k) => (p.prog && p.prog[k]) || 0;
