// PWA 설치 조건을 충족시키기 위한 최소 서비스워커. 오프라인 캐싱은 하지 않는다
// (Next.js가 자주 재배포되는데, 캐싱하면 로그인/의료정보 같은 민감한 페이지가
// 낡은 채로 보일 위험이 있어서 의도적으로 비워둠 — PixelBatch의 sw.js와 같은 방침).
self.addEventListener("install", () => {
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) => Promise.all(keys.map((k) => caches.delete(k))))
  );
  self.clients.claim();
});
