/* نجوم الصغار service worker: offline + auto-update.
   - pages/js/json: network first (so website updates show up at once), cache fallback when offline
   - big mp3 sprites: downloaded once, kept in cache, re-checked with ETag (only re-downloaded if changed) */
const V = 'nj-app-v3', M = 'nj-media-v1';
const MP3 = ['snd-ar.mp3','snd-names.mp3','snd-en.mp3','snd-dua.mp3','snd-gm.mp3','2-snd-g3.mp3','4-snd-g2.mp3','5-snd-g2b.mp3','6-snd-g2g.mp3','snd-nb.mp3','snd-ng.mp3'];
const CORE = ['./','index.html','style.css','core.js','arabic.js','math.js','english.js','quran.js','games.js','extra.js','1-fix.js','main.js','data.json','quran.json','manifest.json','icon.svg','icon-192.png','icon-512.png'];
const inflight = new Map(), checked = new Set();
self.addEventListener('install', e => { self.skipWaiting(); });
self.addEventListener('activate', e => e.waitUntil(
  caches.keys().then(k => Promise.all(k.filter(x => x !== V && x !== M).map(x => caches.delete(x)))).then(() => clients.claim())));

async function getMedia(url) {
  const c = await caches.open(M);
  let r = await c.match(url);
  if (r) return r;
  if (!inflight.has(url)) {
    inflight.set(url, fetch(url, { cache: 'no-store' }).then(async resp => {
      if (!resp.ok) throw new Error('bad ' + resp.status);
      await c.put(url, resp.clone()); return resp;
    }).finally(() => inflight.delete(url)));
  }
  await inflight.get(url);
  return c.match(url);
}
function revalidate(url, cached) {
  if (checked.has(url)) return; checked.add(url);
  const et = cached.headers.get('etag'); if (!et) return;
  fetch(url, { cache: 'no-store', headers: { 'If-None-Match': et } }).then(async resp => {
    if (resp.status === 200) { (await caches.open(M)).put(url, resp); }
  }).catch(() => { });
}
async function sliced(req, resp) {
  const rg = req.headers.get('range'); if (!rg) return resp;
  const m = /bytes=(\d*)-(\d*)/.exec(rg); if (!m) return resp;
  const buf = await resp.arrayBuffer(), n = buf.byteLength;
  let s = m[1] === '' ? Math.max(0, n - +m[2]) : +m[1];
  let e = m[1] === '' || m[2] === '' ? n - 1 : Math.min(+m[2], n - 1);
  if (s >= n) return new Response('', { status: 416, headers: { 'Content-Range': 'bytes */' + n } });
  return new Response(buf.slice(s, e + 1), { status: 206, headers: { 'Content-Type': 'audio/mpeg', 'Accept-Ranges': 'bytes', 'Content-Range': 'bytes ' + s + '-' + e + '/' + n, 'Content-Length': String(e - s + 1) } });
}
async function warm() {
  await new Promise(r => setTimeout(r, 3000));
  const c = await caches.open(V);
  for (const u of CORE) { try { if (!(await c.match(u))) { const r = await fetch(u, { cache: 'reload' }); if (r.ok) await c.put(u, r); } } catch (_) { } }
  for (const u of MP3) { try { await getMedia(new URL(u, self.registration.scope).href); } catch (_) { } }
}
async function netFirst(req, nav) {
  const c = await caches.open(V);
  try {
    const r = await Promise.race([fetch(req), new Promise((_, rej) => setTimeout(() => rej(new Error('slow')), nav ? 6000 : 8000))]);
    if (r && r.ok) c.put(req, r.clone());
    return r;
  } catch (err) {
    const hit = await c.match(req, { ignoreSearch: true }) || (nav ? (await c.match('index.html')) || (await c.match('./')) : null);
    if (hit) return hit;
    return fetch(req);
  }
}
self.addEventListener('fetch', e => {
  const req = e.request; if (req.method !== 'GET') return;
  const u = new URL(req.url);
  if (u.hostname === 'fonts.googleapis.com' || u.hostname === 'fonts.gstatic.com') {
    e.respondWith(caches.open(V).then(async c => { const h = await c.match(req); const n = fetch(req).then(r => { c.put(req, r.clone()); return r; }).catch(() => h); return h || n; }));
    return;
  }
  if (u.origin !== location.origin) return;
  if (/\.mp3$/i.test(u.pathname)) {
    e.respondWith((async () => {
      try {
        const r = await getMedia(u.origin + u.pathname);
        revalidate(u.origin + u.pathname, r);
        return sliced(req, r);
      } catch (_) { return fetch(req); }
    })());
    return;
  }
  const nav = req.mode === 'navigate';
  if (nav) e.waitUntil(warm());
  e.respondWith(netFirst(req, nav));
});
