/* Editors Community — automatic cache updates */
(function () {
  'use strict';

  if (!('serviceWorker' in navigator)) return;

  function registerWorker() {
    navigator.serviceWorker.register('./sw.js', {
      scope: './',
      updateViaCache: 'none'
    }).then(function (registration) {
      // Check for a newer worker on each page load.
      return registration.update().catch(function (error) {
        console.info('Service worker update check skipped:', error);
      });
    }).catch(function (error) {
      console.warn('Service worker registration failed:', error);
    });
  }

  if (document.readyState === 'complete') {
    registerWorker();
  } else {
    window.addEventListener('load', registerWorker, { once: true });
  }
})();
