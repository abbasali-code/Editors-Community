/* Editors Community — isolated redesigned service worker bootstrap */
(function () {
  'use strict';

  if (!('serviceWorker' in navigator)) return;

  var shellMarker = document.querySelector('meta[name="ec-app-shell"]');
  var isRedesignedDocument = Boolean(shellMarker && shellMarker.content === 'redesigned');
  var staleDirectoryPath = null;
  var currentPath = window.location.pathname;
  if (currentPath.endsWith('/redesigned/')) {
    staleDirectoryPath = currentPath.slice(0, -1);
  } else if (currentPath.endsWith('/redesigned')) {
    staleDirectoryPath = currentPath;
  }

  // A stale parent-shell document can occasionally be returned for /redesigned/.
  // Correct it immediately; do not wait for the nested worker's controllerchange.
  if (staleDirectoryPath && !isRedesignedDocument) {
    var correctedUrl = new URL(window.location.href);
    correctedUrl.pathname = staleDirectoryPath + '/index.html';
    document.documentElement.classList.add('ec-redesigned-route-pending');
    var redirectStyle = document.createElement('style');
    redirectStyle.textContent = 'html.ec-redesigned-route-pending body{display:none!important}';
    (document.head || document.documentElement).appendChild(redirectStyle);
    window.location.replace(correctedUrl.href);
    return;
  }

  var appBase = new URL('./', window.location.href);
  var appScope = appBase.pathname;
  var workerUrl = new URL('sw.js?v=20261220.6', appBase);
  var workerPath = workerUrl.pathname;
  var parentScope = new URL('../', appBase).pathname;
  var recoveryParameter = '__ec_redesigned_recovery';

  function isRedesignedWorker(controller) {
    if (!controller || !controller.scriptURL) return false;
    try {
      var controllerUrl = new URL(controller.scriptURL);
      return controllerUrl.origin === window.location.origin &&
        controllerUrl.pathname === workerPath;
    } catch (error) {
      return false;
    }
  }

  function recoverWrongDocument() {
    if (isRedesignedDocument) return;

    var currentUrl = new URL(window.location.href);
    if (currentUrl.searchParams.get(recoveryParameter) === '1') return;

    currentUrl.searchParams.set(recoveryParameter, '1');
    window.location.replace(currentUrl.href);
  }

  if (isRedesignedDocument) {
    var cleanUrl = new URL(window.location.href);
    if (cleanUrl.searchParams.has(recoveryParameter)) {
      cleanUrl.searchParams.delete(recoveryParameter);
      window.history.replaceState(window.history.state, '', cleanUrl.href);
    }
  } else if (isRedesignedWorker(navigator.serviceWorker.controller)) {
    recoverWrongDocument();
  }

  navigator.serviceWorker.addEventListener('controllerchange', function () {
    if (isRedesignedWorker(navigator.serviceWorker.controller)) {
      recoverWrongDocument();
    }
  });

  // Refresh the parent registration so an older main worker stops intercepting this path.
  navigator.serviceWorker.getRegistrations().then(function (registrations) {
    var parentRegistration = registrations.find(function (registration) {
      try {
        var scopeUrl = new URL(registration.scope);
        return scopeUrl.origin === window.location.origin &&
          scopeUrl.pathname === parentScope;
      } catch (error) {
        return false;
      }
    });

    if (parentRegistration) {
      return parentRegistration.update().catch(function (error) {
        console.info('Parent service worker update check skipped:', error);
      });
    }
  }).catch(function (error) {
    console.info('Parent service worker lookup skipped:', error);
  });

  // Install only the redesigned worker; it activates immediately and caches on demand.
  navigator.serviceWorker.register(workerUrl.href, {
    scope: appScope,
    updateViaCache: 'none'
  }).then(function (registration) {
    return registration.update().catch(function (error) {
      console.info('Redesigned service worker update check skipped:', error);
    });
  }).catch(function (error) {
    console.warn('Redesigned service worker registration failed:', error);
  });
})();
