// เก็บเฉพาะตัวแอป (หน้าเปล่า ไอคอน) ไว้ในเครื่อง ข้อมูลร้านยังโหลดจาก Google ทุกครั้ง
const CACHE = 'sritonpaint-shell-v5';
const SHELL = ['./', 'index.html', 'manifest.webmanifest', 'favicon.png', 'icons/icon-192.png', 'icons/icon-512.png', 'icons/apple-touch-icon.png'];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});

self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin) return; // ระบบร้าน (Google) ไม่ผ่านแคช
  // เน็ตมาก่อน ใช้ของในเครื่องเมื่อออฟไลน์ แอปจะได้เวอร์ชันใหม่เสมอเมื่อมีเน็ต
  e.respondWith(
    fetch(e.request.url, { cache: 'no-cache' }) // ถามเซิร์ฟเวอร์ทุกครั้ง ได้หน้าเวอร์ชันล่าสุดทันทีหลังอัปขึ้น GitHub
      .then((r) => { const copy = r.clone(); caches.open(CACHE).then((c) => c.put(e.request, copy)); return r; })
      .catch(() => caches.match(e.request, { ignoreSearch: true }).then((r) => r || caches.match('index.html')))
  );
});
