// 離線用：先開快取，背景再更新。HTML 小程式用到的公開函式庫也會記住。
const CACHE = 'html-box-v1';
const CORE = ['./', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png'];
const LIBS = ['cdnjs.cloudflare.com', 'cdn.jsdelivr.net', 'unpkg.com', 'fonts.googleapis.com', 'fonts.gstatic.com', 'code.jquery.com', 'cdn.tailwindcss.com'];
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(CORE)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  const own = e.request.url.startsWith(self.registration.scope);
  const lib = LIBS.includes(u.hostname);
  if (e.request.method !== 'GET' || e.request.headers.has('range') || !(own || lib)) return;
  const key = e.request.mode === 'navigate' ? self.registration.scope : e.request.url;
  const fresh = caches.open(CACHE).then(async c => {
    const r = await (lib ? fetch(e.request.url, {mode: 'cors', credentials: 'omit'}) : fetch(key, {cache: 'no-cache'}));
    if (r.status === 200) await c.put(key, r.clone());
    return r;
  });
  e.waitUntil(fresh.catch(() => {}));
  e.respondWith(caches.open(CACHE).then(c => c.match(key)).then(hit => hit || fresh));
});
