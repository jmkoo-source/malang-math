/* 말랑수학 오프라인 캐시
   내 파일: 네트워크 먼저(새 버전이 바로 보이게), 안 되면 저장본.
   글꼴·KaTeX(CDN): 저장본 먼저(버전이 고정된 주소라 바뀌지 않는다). */
const CACHE = 'malang-v6-lock';
const CORE = [
  './', 'index.html', 'site.lock', 'manifest.webmanifest', 'icons/favicon.svg', 'icons/icon-192.png', 'icons/icon-512.png', 'icons/apple-touch-icon.png',
];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(CORE)).then(() => self.skipWaiting()));
});
// 말랑 앱들은 같은 주소 아래에 있어 저장 칸을 함께 쓴다 — 내 옛 저장본만 지운다(다른 앱 것은 건드리지 않는다)
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k.startsWith('malang-') && k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin === location.origin) {
    // cache: 'no-cache' — 브라우저 HTTP 캐시(깃허브 페이지는 10분)를 건너뛰고 서버에 바뀌었는지 물어본다(안 바뀌면 304라 가볍다)
    e.respondWith(
      fetch(req, { cache: 'no-cache' }).then((res) => {
        if (res.ok) { const cp = res.clone(); caches.open(CACHE).then((c) => c.put(req, cp)); }
        return res;
      }).catch(() => caches.match(req, { ignoreSearch: true }).then((r) => r || caches.match('index.html')))
    );
  } else if (url.hostname === 'cdn.jsdelivr.net') {
    e.respondWith(
      caches.match(req).then((hit) => hit || fetch(req).then((res) => {
        if (res.ok || res.type === 'opaque') { const cp = res.clone(); caches.open(CACHE).then((c) => c.put(req, cp)); }
        return res;
      }))
    );
  }
});
