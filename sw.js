/* Offline support. Everything the site needs is saved on first visit, then served from the device. */
const CACHE = 'fizz-media-v1' // same cache the page fills while loading

self.addEventListener('install', () => self.skipWaiting())
self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()))

async function networkFirst(req) {
  const cache = await caches.open(CACHE)
  try {
    const res = await fetch(req)
    if (res && (res.ok || res.type === 'opaque')) cache.put(req, res.clone()).catch(() => {})
    return res
  } catch (err) {
    const hit = (await cache.match(req, { ignoreSearch: true, ignoreVary: true })) ||
      (req.mode === 'navigate' ? await cache.match(self.registration.scope, { ignoreSearch: true }) : undefined)
    if (hit) return hit
    throw err
  }
}

async function staleWhileRevalidate(req) {
  const cache = await caches.open(CACHE)
  const hit = await cache.match(req, { ignoreVary: true })
  const refresh = fetch(req)
    .then((res) => {
      if (res && (res.ok || res.type === 'opaque')) cache.put(req, res.clone()).catch(() => {})
      return res
    })
    .catch(() => undefined)
  return hit || (await refresh) || Response.error()
}

self.addEventListener('fetch', (event) => {
  const req = event.request
  if (req.method !== 'GET') return
  const url = new URL(req.url)
  if (!/^https?:$/.test(url.protocol)) return
  if (req.headers.has('range')) return // let the browser handle partial media requests itself

  // pages, and anything the app explicitly asked to revalidate: network first, saved copy when offline
  if (req.mode === 'navigate' || req.cache === 'no-cache' || req.cache === 'reload') {
    event.respondWith(networkFirst(req))
    return
  }
  event.respondWith(staleWhileRevalidate(req))
})
