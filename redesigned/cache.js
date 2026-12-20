/* Editors Community — shared service worker registration */
(function () {
  'use strict';

  if (!('serviceWorker' in navigator)) return;

  let refreshing = false;
  let previousController = navigator.serviceWorker.controller || null;

  function isRedesignedWorker(controller) {
    if (!controller || !controller.scriptURL) return false;
    try {
      const url = new URL(controller.scriptURL);
      return url.origin === window.location.origin &&
        url.pathname.endsWith('/redesigned/sw.js');
    } catch (error) {
      return false;
    }
  }

  navigator.serviceWorker.addEventListener('controllerchange', function () {
    const nextController = navigator.serviceWorker.controller || null;
    const wasRedesigned = isRedesignedWorker(previousController);
    const isRedesigned = isRedesignedWorker(nextController);
    previousController = nextController;

    // First takeover by this nested app worker is not an app update.
    // The current page is already the correct redesigned document: do not flash-reload it.
    if (isRedesigned && !wasRedesigned) return;

    if (!refreshing) {
      refreshing = true;
      window.location.reload();
    }
  });

  navigator.serviceWorker.register('./sw.js?v=20261220.3', {
    scope: new URL('./', window.location.href).pathname,
    updateViaCache: 'none'
  }).then(function (registration) {
    // Check for a newer worker as soon as the shared loader runs.
    return registration.update().catch(function (error) {
      console.info('Service worker update check skipped:', error);
    });
  }).catch(function (error) {
    console.warn('Service worker registration failed:', error);
  });
})();
