/* Editors Community — root service worker registration */
(function () {
  'use strict';
  if (!('serviceWorker' in navigator)) return;
  const appBase = new URL('./', window.location.href);
  const workerUrl = new URL('sw.js?v=20261225.5', appBase);
  navigator.serviceWorker.register(workerUrl.href, {
    scope: appBase.pathname,
    updateViaCache: 'none'
  }).then(function (registration) {
    return registration.update().catch(function (error) {
      console.info('Service worker update check skipped:', error);
    });
  }).catch(function (error) {
    console.warn('Service worker registration failed:', error);
  });
})();
