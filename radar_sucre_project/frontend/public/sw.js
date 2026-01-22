const CACHE_NAME = 'radar-sucre-v1';
const ASSETS_TO_CACHE = [
  '/',
  '/index.html',
  '/manifest.json'
  // Vite inyectará los JS y CSS automáticamente en el build, 
  // pero este SW asegura la carga básica.
];

// 1. Instalación: Guardamos la "cáscara" de la app (App Shell)
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      console.log('[SW] Cacheando App Shell');
      return cache.addAll(ASSETS_TO_CACHE);
    })
  );
  self.skipWaiting();
});

// 2. Activación: Limpiamos cachés viejos si actualizamos la versión
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keyList) => {
      return Promise.all(keyList.map((key) => {
        if (key !== CACHE_NAME) {
          return caches.delete(key);
        }
      }));
    })
  );
  self.clients.claim();
});

// 3. Intercepción de Red (La magia Offline)
self.addEventListener('fetch', (event) => {
  // Solo interceptamos peticiones GET (no las de guardar datos, esas van a Dexie o API)
  if (event.request.method !== 'GET') return;

  event.respondWith(
    caches.match(event.request).then((cachedResponse) => {
      // Si está en caché, lo devolvemos (rápido y offline)
      if (cachedResponse) {
        return cachedResponse;
      }
      
      // Si no, vamos a internet
      return fetch(event.request).then((networkResponse) => {
        // Y guardamos una copia para la próxima
        return caches.open(CACHE_NAME).then((cache) => {
          cache.put(event.request, networkResponse.clone());
          return networkResponse;
        });
      });
    })
  );
});