# Cache versioning

Current cache version: `20261207.1`

## Release rule

Whenever a change to the website is published, increase the shared version (for example, `20261207.1` → `20261207.2`).

Keep the version synchronized in these places:

- `sw.js`: `APP_VERSION` and the cache name derived from it.
- `sw.js`: version query parameters in `PRECACHE_URLS`.
- `index.html`: version query parameters for local fonts, `order-chat.css`, `order-chat.js`, and `cache.js`.
- `academy.html`: version query parameters for `academy.css`, `academy.js`, and `cache.js`.
- `academy.css`: version query parameters for local fonts.

The service worker checks for an updated worker when a page loads. It fetches HTML from the network first, caches static assets by their versioned URL, and uses cached files when the network is unavailable.

Do not cache Supabase API responses or user-specific data.
