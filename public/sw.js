// Service worker: يخزّن الواجهة وصفحات المصحف عند أول استخدام لتعمل دون اتصال.
const CACHE = 'tibyan-v2'
self.addEventListener('install', () => self.skipWaiting())
self.addEventListener('activate', (e) =>
  e.waitUntil(
    caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim())
  )
)
self.addEventListener('message', (e) => {
  // تنزيل كل الصفحات للعمل دون اتصال: postMessage({type:'precache', urls:[...]})
  if (e.data?.type === 'precache') {
    e.waitUntil(caches.open(CACHE).then((c) => c.addAll(e.data.urls).catch(() => {})))
  }
})
self.addEventListener('fetch', (e) => {
  const req = e.request
  if (req.method !== 'GET' || !req.url.startsWith('http') || req.url.includes('api.quran.com')) return
  const isData = req.url.includes('/quran/')
  e.respondWith(
    (isData ? caches.match(req) : Promise.resolve(null)).then(
      (hit) =>
        hit ||
        fetch(req)
          .then((res) => {
            if (res.ok || res.type === 'opaque') { const copy = res.clone(); caches.open(CACHE).then((c) => c.put(req, copy)) }
            return res
          })
          .catch(() => caches.match(req).then((r) => r || caches.match(self.registration.scope)))
    )
  )
})
