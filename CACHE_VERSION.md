# Cache and release notes

Current release: 20261224.1

## Static application shell

The primary Community app is served from the repository root:

- index.html — public site and route shell
- assets/css/index.css — core home, profile, account, and admin UI
- assets/css/community-pages.css — home, directory, projects, news, and leaderboard pages
- assets/css/site-shell.css — shared header, navigation dock, and account controls
- assets/css/footer.css — shared Community and Academy footer
- assets/js/index.js — core application and Supabase interactions
- assets/js/community-pages.js — dedicated community page routes

The Academy is a separate document but shares the same theme, navigation shell, footer, fonts, and Supabase client:

- academy.html, academy.css, and academy.js
- academy-teachers.html redirects to the unified teacher directory route.

Order chat remains a focused module in order-chat.js and order-chat.css.

## Release rule

Whenever a static release is published, update APP_VERSION in sw.js and the matching version in cache.js and HTML asset URLs. The service worker uses the ec-static-* cache namespace and removes previous caches in that namespace during activation.

The worker caches same-origin CSS, JavaScript, fonts, and images on first use. HTML navigation is network-first with an offline fallback. Supabase requests, authenticated sessions, signed Storage URLs, and user-specific data are not cached.

## Dependencies

Supabase JS 2.120.0 and Bootstrap Icons 1.11.3 are self-hosted in assets/vendor/. The frontend does not depend on third-party CDNs for these runtime libraries.

## Database safety

The SQL files in database/ and supabase/ are not deployed or executed by this release process. The visual redesign does not create, migrate, or branch a Supabase database.
