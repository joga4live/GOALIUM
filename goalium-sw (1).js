/* GOALIUM — service worker propio (offline independiente) */
const CACHE = 'goalium-v2';

/* Lo esencial que se guarda al instalar: la app, su ícono, su identidad
   y las librerías externas (React) y tipografías que GOALIUM necesita. */
const CORE = [
  './goalium.html',
  './goalium-intro.mp4',
  './goalium.webmanifest',
  './goalium-icon-180.png',
  './goalium-icon-192.png',
  './goalium-icon-512.png',
  'https://unpkg.com/react@18/umd/react.production.min.js',
  'https://unpkg.com/react-dom@18/umd/react-dom.production.min.js'
];

self.addEventListener('install', (e) => {
  self.skipWaiting();
  e.waitUntil(
    caches.open(CACHE).then((c) => Promise.allSettled(CORE.map((u) => c.add(u))))
  );
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(
        keys.filter((k) => k.startsWith('goalium-') && k !== CACHE).map((k) => caches.delete(k))
      ))
      .then(() => self.clients.claim())
  );
});

/* Estrategia: si ya está guardado, lo sirve al instante (funciona offline).
   Si no, lo baja, responde y guarda una copia para la próxima vez.
   Así, tras abrirlo UNA vez con internet, GOALIUM abre sin conexión. */
self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  e.respondWith(
    caches.match(req).then((hit) => {
      if (hit) return hit;
      return fetch(req).then((res) => {
        try {
          const copy = res.clone();
          caches.open(CACHE).then((c) => c.put(req, copy)).catch(() => {});
        } catch (_) {}
        return res;
      }).catch(() => {
        if (req.mode === 'navigate') return caches.match('./goalium.html');
        return undefined;
      });
    })
  );
});
