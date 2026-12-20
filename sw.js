// Service worker: เปิดแอปได้แม้เน็ตหลุดชั่วคราว (ข้อมูลจริงยังต้องใช้เน็ต)
// ถ้าแก้ไฟล์หน้าเว็บ ไม่ต้องแก้เลขเวอร์ชัน เพราะโหลดจากเน็ตก่อนเสมอ
const CACHE = 'hek-v1';
const SHELL = ['./', './index.html', './config.js', './manifest.webmanifest', './icons/icon-192.png', './icons/icon-512.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== location.origin) return; // API (Apps Script) และ CDN ไปทางเน็ตตรง ๆ
  e.respondWith(fetch(req).then(res => {
    if (res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(req, copy)); }
    return res;
  }).catch(() => caches.match(req).then(r => r || caches.match('./index.html'))));
});
