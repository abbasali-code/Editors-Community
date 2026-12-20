/* Editors Community — shared service worker registration */
(function () {
  'use strict';

  if (!('serviceWorker' in navigator)) return;

  let refreshing = false;
  navigator.serviceWorker.addEventListener('controllerchange', function () {
    if (refreshing) return;
    refreshing = true;
    window.location.reload();
  });

  navigator.serviceWorker.register('./sw.js?v=20261220.3', {
    scope: new URL('./', window.location.href).pathname,
    updateViaCache: 'none'
  }).then(function (registration) {
    // Check for a newer worker as soon as the shared loader runs; the URL itself is versioned.
    return registration.update().catch(function (error) {
      console.info('Service worker update check skipped:', error);
    });
  }).catch(function (error) {
    console.warn('Service worker registration failed:', error);
  });
})();
