# Cache versioning

Current cache version: `20261207.4`

## Release rule

Whenever a website change is published, increase `APP_VERSION` in `sw.js` (for example, `20261207.4` → `20261207.4`).

The service worker uses that value to create a fresh cache. During installation, it downloads the app shell, scripts, stylesheets and fonts again while bypassing the browser's older HTTP cache. After the new worker activates, older `ec-static-*` caches are removed.

Keep `PRECACHE_URLS` in `sw.js` updated whenever a new local static asset is added.

External dependency loading uses a primary CDN and a secondary CDN fallback. Supabase JS is pinned to `2.120.0`; Bootstrap Icons `1.11.3` falls back from jsDelivr to cdnjs. These dependencies are not self-hosted and still require an internet connection.

## Cache behavior

- HTML pages: network-first, with an offline fallback.
- Local CSS, JavaScript and fonts: cache-first after the current release has been precached.
- Supabase requests and user-specific data: never cached.
- Service worker updates: checked on every page load.

No `?v=` query parameters are required for local assets.
