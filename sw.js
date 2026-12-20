/* Editors Community — versioned offline cache + push notifications */
const APP_VERSION = '20261220.3';
const CACHE_PREFIX = 'ec-static-';
const CACHE_NAME = CACHE_PREFIX + APP_VERSION;

// Keep first-install work small: cache only the home shell and shared essentials.
// Academy/chat assets and secondary fonts are cached on demand by the fetch handler.
const PRECACHE_URLS = [
  './',
  './index.html',
  './manifest.json',
  './offline.html',
  './assets/icons/app-icon.svg',
  './assets/icons/app-icon-orange.svg',
  './assets/icons/app-icon-maskable.svg',
  './assets/icons/app-icon-maskable-orange.svg',
  './assets/icons/safari-pinned-tab.svg',
  './assets/vendor/supabase.min.js',
  './assets/vendor/bootstrap-icons/bootstrap-icons.min.css',
  './assets/css/index.css',
  './assets/css/theme-switcher.css',
  './assets/vendor/bootstrap-icons/fonts/bootstrap-icons.woff2',
  './cache.js',
  './assets/js/index.js',
  './assets/js/theme-switcher.js',
  './assets/fonts/Doran-Bold.woff2',
  './assets/fonts/Doran-Medium.woff2'
];

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE_NAME);

    // Fetch every app asset without using the browser's older HTTP cache.
    await Promise.all(PRECACHE_URLS.map(async path => {
      const url = new URL(path, self.registration.scope).href;
      const request = new Request(url, { cache: 'reload' });
      const response = await fetch(request);
      if (!response.ok) {
        throw new Error('Could not cache app asset: ' + path + ' (' + response.status + ')');
      }
      await cache.put(url, response);
    }));

    await self.skipWaiting();
  })());
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const names = await caches.keys();
    await Promise.all(names
      .filter(name => name.startsWith(CACHE_PREFIX) && name !== CACHE_NAME)
      .map(name => caches.delete(name)));
    await self.clients.claim();
  })());
});

async function networkFirst(request) {
  const cache = await caches.open(CACHE_NAME);
  try {
    // Always check the server for HTML so deployed edits appear immediately.
    const response = await fetch(request, { cache: 'no-store' });
    if (response && response.ok) {
      await cache.put(request, response.clone());
    }
    return response;
  } catch (error) {
    const cached = await cache.match(request);
    if (cached) return cached;

    const fallbackUrl = new URL('./offline.html', self.registration.scope).href;
    const fallback = await cache.match(fallbackUrl);
    if (fallback) return fallback;

    return new Response('اتصال برقرار نیست و نسخه آفلاین این صفحه در دسترس نیست.', {
      status: 503,
      headers: { 'Content-Type': 'text/plain; charset=utf-8' }
    });
  }
}

async function cacheFirst(request) {
  const cache = await caches.open(CACHE_NAME);
  const cached = await cache.match(request);
  if (cached) return cached;

  try {
    // On a cache miss, bypass the browser HTTP cache and store the fresh file.
    const response = await fetch(request, { cache: 'reload' });
    if (response && response.ok) {
      await cache.put(request, response.clone());
    }
    return response;
  } catch (error) {
    const olderCopy = await cache.match(request, { ignoreSearch: true });
    if (olderCopy) return olderCopy;
    throw error;
  }
}

self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  // The redesigned sub-app owns its own deeper service-worker scope.
  // Never let the parent app serve a cached main-shell document or assets there.
  const redesignedPath = new URL('./redesigned/', self.registration.scope).pathname;
  if (url.pathname === redesignedPath.slice(0, -1) || url.pathname.startsWith(redesignedPath)) return;

  if (request.mode === 'navigate') {
    event.respondWith(networkFirst(request));
    return;
  }

  if (/\.(?:css|js|mjs|woff2?|otf|ttf|svg|png|jpe?g|webp|gif|ico)$/i.test(url.pathname)) {
    event.respondWith(cacheFirst(request));
  }
});

self.addEventListener('push', event => {
  let payload = {};
  try {
    payload = event.data ? event.data.json() : {};
  } catch {
    payload = { title: 'اعلان جدید', body: event.data ? event.data.text() : '' };
  }

  const title = payload.title || 'اعلان جدید';
  const options = {
    body: payload.body || '',
    tag: 'editor-notification-' + (payload.id || Date.now()),
    renotify: false,
    silent: payload.silent === true,
    data: { url: payload.url || './' }
  };

  event.waitUntil(self.registration.showNotification(title, options));
});

self.addEventListener('notificationclick', event => {
  event.notification.close();
  const raw = event.notification.data && event.notification.data.url
    ? event.notification.data.url
    : './';
  const target = new URL(raw, self.registration.scope);

  event.waitUntil((async () => {
    const windows = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
    for (const client of windows) {
      if (client.url.startsWith(self.registration.scope)) {
        await client.navigate(target.href);
        return client.focus();
      }
    }
    return self.clients.openWindow(target.href);
  })());
});
