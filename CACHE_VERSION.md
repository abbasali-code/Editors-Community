# Cache versioning

Current cache version: `20261217.3`

## Release rule

Whenever a website change is published, increase `APP_VERSION` in `sw.js`.

The service worker uses that value to create a fresh cache. During installation, it downloads the home shell, the home page's dedicated stylesheet and app script, plus shared essentials. Academy and chat assets and secondary fonts are cached when first requested. After the new worker activates, older `ec-static-*` caches are removed.

Keep `PRECACHE_URLS` in `sw.js` updated whenever a new local static asset is added. The home page loads its styles from `assets/css/index.css` and its app logic from `assets/js/index.js`; `academy.html` keeps its own standalone `academy.css` and `academy.js` files.

Supabase JS `2.120.0` and Bootstrap Icons `1.11.3` are stored locally under `assets/vendor/`. Both are included in the service-worker precache, so the libraries themselves do not require a third-party CDN or an internet connection after the first successful site load.

## Cache behavior

- HTML pages: network-first, with an offline fallback.
- Local CSS, JavaScript and fonts: cache-first on first use, then served from the current release cache.
- Supabase requests and user-specific data: never cached.
- Service worker updates: checked on every page load.

No `?v=` query parameters are required for local assets.


## Community pages update (2026-12-14)

The home page now loads `assets/css/community-pages.css` and `assets/js/community-pages.js`. Keep both paths in `PRECACHE_URLS` in `sw.js` and increment `APP_VERSION` whenever a new static release is published. News and feedback storage is defined in `database/community-content.sql`; review and apply that SQL separately before enabling those database-backed features.


## Academy teacher directory (2026-12-17)

The academy teacher directory is served by `academy-teachers.html` with `academy-teachers.css` and `academy-teachers.js`. These page assets are cached on demand by the service worker; increment `APP_VERSION` and keep this file in sync when publishing updates.


## Unified academy routes (2026-12-17)

The academy uses a single shared navigation shell. `academy.html` serves all courses by default, `academy.html?view=teachers` serves the teacher directory, and `academy.html?teacher=<user-id>` serves an individual teacher profile and only that teacher's published courses. `academy-teachers.html` remains as a compatibility redirect.
