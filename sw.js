// 우리집 연금 소득 — 오프라인 고정형
// 앱을 업데이트하려면 새 index.html과 함께 아래 VERSION을 바꾼 이 파일을 올리세요.
const VERSION = "2026.12.31.2";
const CACHE = "pension-app-" + VERSION;
const FILES = ["./", "index.html", "manifest.json", "icon-180.png", "icon-192.png", "icon-512.png"];

self.addEventListener("install", e => {
  e.waitUntil(caches.open(CACHE)
    .then(c => c.addAll(FILES.map(u => new Request(u, {cache: "reload"}))))
    .then(() => self.skipWaiting()));
});

self.addEventListener("activate", e => {
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k.startsWith("pension-app-") && k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

// 항상 폰에 저장된 파일을 먼저 씁니다. GitHub에는 저장되지 않은 파일만 요청해요.
self.addEventListener("fetch", e => {
  const req = e.request;
  if (req.method !== "GET" || new URL(req.url).origin !== location.origin) return;
  e.respondWith(caches.open(CACHE).then(async c => {
    const hit = (await c.match(req, {ignoreSearch: true})) || (req.mode === "navigate" ? await c.match("index.html") : null);
    if (hit) return hit;
    try { return await fetch(req); }
    catch { return (await c.match("index.html")) || Response.error(); }
  }));
});
