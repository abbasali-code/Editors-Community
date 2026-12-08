# Cache versioning

Current cache version: `20261208.8`

## Release rule

Whenever a website change is published, increase `APP_VERSION` in `sw.js`.

The service worker uses that value to create a fresh cache. During installation, it downloads only the home shell and shared essentials. Secondary pages, scripts, stylesheets and fonts are cached when first requested. After the new worker activates, older `ec-static-*` caches are removed.

Keep `PRECACHE_URLS` in `sw.js` updated whenever a new local static asset is added.

Supabase JS `2.120.0` and Bootstrap Icons `1.11.3` are stored locally under `assets/vendor/`. Both are included in the service-worker precache, so the libraries themselves do not require a third-party CDN or an internet connection after the first successful site load.

## Cache behavior

- HTML pages: network-first, with an offline fallback.
- Local CSS, JavaScript and fonts: cache-first on first use, then served from the current release cache.
- Supabase requests and user-specific data: never cached.
- Service worker updates: checked on every page load.

No `?v=` query parameters are required for local assets.
