/* Service worker di Sfida Allenatori: l'app funziona anche senza connessione. */
const VERSION = 'sfida-v1';
const SHELL = ['./', './index.html', './style.css?v=1', './app.js?v=1', './data/pokedex.json', './manifest.webmanifest', './icons/icon-192.png', './icons/icon-512.png'];
const IMG_CACHE = 'sfida-img';
const FONT_CACHE = 'sfida-font';

self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(SHELL)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => ![VERSION, IMG_CACHE, FONT_CACHE].includes(k)).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});
async function cacheFirst(cacheName, req) {
  const cache = await caches.open(cacheName);
  const hit = await cache.match(req);
  if (hit) return hit;
  const res = await fetch(req);
  if (res.ok) cache.put(req, res.clone());
  return res;
}
async function staleWhileRevalidate(req) {
  const cache = await caches.open(VERSION);
  const hit = await cache.match(req);
  const net = fetch(req).then(res => { if (res.ok) cache.put(req, res.clone()); return res; }).catch(() => hit);
  return hit || net;
}
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin === self.location.origin) {
    if (req.mode === 'navigate') {
      e.respondWith(fetch(req).then(res => { const copy = res.clone(); caches.open(VERSION).then(c => c.put('./index.html', copy)); return res; }).catch(() => caches.match('./index.html')));
      return;
    }
    e.respondWith(staleWhileRevalidate(req));
    return;
  }
  if (url.hostname === 'raw.githubusercontent.com') { e.respondWith(cacheFirst(IMG_CACHE, req).catch(() => Response.error())); return; }
  if (url.hostname === 'fonts.googleapis.com' || url.hostname === 'fonts.gstatic.com') { e.respondWith(cacheFirst(FONT_CACHE, req).catch(() => Response.error())); }
});
