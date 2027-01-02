/* 파크맵 (PARKMAP) Service Worker — 정적 자원 캐싱 (네트워크 우선 / 캐시 폴백) */
const CACHE = 'parkmap-v22';
const AUTH_CACHE = 'parkmap-auth-v1';   // 로그인 유지 백업 캐시 — 서비스워커 업데이트 때 지우지 않는다
const ASSETS = ['./', './index.html', './logo.png', './icon-192.png', './icon-512.png', './favicon-48.png', './favicon-96.png', './apple-touch-icon-180.png', './ahwa-logo.png', './kpga-logo.png', './parkya-logo.png', './parkya-mark.png', './parami.png', './manifest.webmanifest'];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE)
      .then((cache) => cache.addAll(ASSETS))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE && k !== AUTH_CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  event.respondWith(
    fetch(req)
      .then((res) => {
        if (res && res.ok && res.type === 'basic') {
          const copy = res.clone();
          caches.open(CACHE).then((cache) => cache.put(req, copy)).catch(() => {});
        }
        return res;
      })
      .catch(() =>
        caches.match(req).then((hit) =>
          hit || (req.mode === 'navigate' ? caches.match('./index.html') : Response.error())
        )
      )
  );
});
