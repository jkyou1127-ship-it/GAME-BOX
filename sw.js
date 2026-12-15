/* GAME BOX 서비스 워커: 웹은 항상 서버의 최신 파일을 쓰고(네트워크 먼저), 인터넷이 없을 때만 저장해 둔 파일로 연다.
 * 그래서 웹에는 따로 업데이트 기능이 없다. 서버에서 받을 때마다 캐시(moum-shell)를 새 파일로 바꿔 둔다.
 * sw-rev: 64
 */
const SHELL_CACHE = 'moum-shell';
const SHELL = [
  './', 'index.html', 'manifest.webmanifest', 'css/style.css',
  'js/version.js', 'js/i18n.js', 'js/theme.js', 'js/config.js', 'js/store.js', 'js/sync.js', 'js/updater.js', 'js/minigames.js', 'js/originals.js', 'js/pack.js', 'js/pack2.js', 'js/pack3.js', 'js/pack4.js', 'js/rhythm.js', 'js/shop.js', 'js/packshop.js', 'js/cursors.js', 'js/bnpack.js', 'js/stage1.js', 'js/stage2.js', 'js/stage3.js', 'js/stage4.js', 'js/stage5.js', 'js/stage6.js', 'js/apple1.js', 'js/apple2.js', 'js/arcade2.js', 'js/arcade3.js', 'js/arcade4.js', 'js/arcade5.js', 'js/arcade6.js', 'js/arcade7.js', 'js/rhythmpack.js', 'js/puzzle1.js', 'js/puzzle2.js', 'js/labpack.js', 'js/arcade8.js', 'js/skillpack.js', 'js/daily1.js', 'js/physics1.js', 'js/editor2.js', 'js/editor.js', 'js/market.js', 'js/modehud.js', 'js/bgm.js', 'js/modes.js', 'js/app.js',
  'css/fonts/PretendardVariable.woff2', 'icons/icon.svg', 'icons/icon-192.png', 'icons/icon-512.png', 'icons/madeby-cupompu.png', 'icons/web-192.png', 'icons/web-512.png', 'icons/ios-180.png',
];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(SHELL_CACHE).then((c) => c.addAll(SHELL.map((u) => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys()
    .then((keys) => Promise.all(keys.filter((k) => k !== SHELL_CACHE).map((k) => caches.delete(k))))
    .then(() => self.clients.claim()));
});

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  // 음악 파일(큰 파일 · 부분 요청)은 서비스 워커를 거치지 않고 브라우저가 직접 받는다
  if (req.headers.has('range') || /\.(mp3|mp4|apk|exe)(\?|$)/.test(req.url)) return;
  // 네트워크 먼저 (브라우저 HTTP 캐시도 건너뛰고 서버에 확인). 느리거나 안 되면 저장해 둔 파일로 먼저 열고,
  // 네트워크 응답은 뒤에서 받아 저장해 둔다 (인터넷이 느려도 앱이 바로 열리도록)
  const cached = () => caches.match(req, { ignoreSearch: true }).then((hit) => hit || caches.match('index.html'));
  const net = fetch(req, { cache: 'no-cache' }).then((res) => {
    if (res.ok && res.status === 200) { const copy = res.clone(); caches.open(SHELL_CACHE).then((c) => c.put(req, copy)); }
    return res;
  });
  const slow = new Promise((resolve) => setTimeout(() => cached().then((hit) => (hit ? resolve(hit) : null)), 2500));
  e.respondWith(Promise.race([net.catch(() => cached()), slow]).then((r) => r || net));
});
