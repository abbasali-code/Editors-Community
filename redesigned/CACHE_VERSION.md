# Cache versioning

Current cache version: `20261218.29`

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


## Unified academy routes (2026-12-17)

The academy uses one shared navigation shell. `academy.html` shows all published courses, `academy.html?view=teachers` shows the teacher directory, and `academy.html?teacher=<user-id>` shows the selected teacher's profile and only that teacher's published courses. The legacy `academy-teachers.html` route redirects to the unified teacher directory. No Supabase schema changes are required.

The shared academy pages load `academy.css` and `academy.js`; the service worker caches these static assets on demand. Increment `APP_VERSION` and keep this file in sync when publishing updates.


## UI refinement (2026-12-17)

The mobile quick-navigation dock is now a single element with route-aware active state. Community pages and the Academy use subtle entrance, hover, press, and focus feedback. Reduced-motion preferences are respected. JavaScript syntax validation also includes `assets/js/community-pages.js`.


## Academy mobile filters and course layout (2026-12-17)

The course directory uses category chips on wider screens and a single accessible category select on mobile. Teacher profiles retain the category select at all screen sizes. Category changes on a teacher profile refresh only that profile's course results. Course cards use a restrained hover lift on pointer devices and a stacked mobile layout. The academy script URL and service-worker cache version are updated together.


## Teacher directory display and public profile reads (2026-12-17)

Desktop teacher cards are constrained to a compact fixed maximum width while mobile layout rules remain unchanged. Academy checks a user's role before attempting community profile creation, avoiding the intentional database rejection for admin/editor accounts. The public editor metadata view is read through a non-persistent anonymous Supabase client, respecting its anon-only grant and column-level access. No production database permissions or schema were changed.


A follow-up auth-slot correction recognizes admin/editor accounts found in the community auth slot without attempting a community profile insert. The existing session client remains the active request client, while admin UI capability is derived from the verified database role.


## Mobile academy floating navigation (2026-12-17)

The English subtitle beneath the academy wordmark was removed. Mobile view hides the header navigation links and moves four destinations into a fixed, glass-style bottom dock with Persian labels and concept icons. The active item follows courses, teachers, and saved pages. Desktop navigation remains in the header.


Active navigation state also keeps the teacher directory tab highlighted while viewing an individual teacher profile.


## Academy instant public-data cache (2026-12-17)

Public course listings, teacher directory entries, and individual teacher profiles are cached in browser localStorage for up to 14 days. The academy renders cached public data immediately and refreshes it from Supabase in the background without a full page reload. Only public, published course metadata and public teacher profile fields are cached; account state, saved lists, bookmarks, comments, reactions, lesson files, and signed Storage URLs are not persisted in this cache. Public course and instructor reads use the anon client and run independently of account-session initialization.

Course cover URLs are signed in one Storage batch request per visible set rather than one request per card. Signed URLs remain memory-only and are regenerated after navigation or reload.


The account controls are synchronized again after the authenticated user's instructor/application status has loaded, so background authentication updates the mobile and desktop actions without re-rendering the public page.


Background refresh of cached teacher-directory and teacher-profile routes now updates their existing stats, card grid, profile details, and course grid in place, retaining the surrounding page and scroll position.


Fixed cover-grid selectors to use the all-elements helper before map/forEach. Updated the Academy script URL and service-worker cache version to 20261217.14.


## Unified community and academy shell (2026-12-18)

The main community and Academy now share the same header and footer design system in `assets/css/site-shell.css`. The main header retains its account selector, theme control, and More drawer; the Academy retains its saved-course, instructor-area, and account controls. The new shared stylesheet is included in `PRECACHE_URLS`, and the service-worker cache is `20261218.5`.

 
## macOS-style desktop navigation dock (2026-12-18)

The community header no longer contains a primary link row or a second More trigger. Main routes now live in a desktop floating icon dock with expandable labels on hover/focus; mobile keeps its compact four-item navigation. The drawer remains available from the dock for secondary and account-specific actions. The dock uses the existing route handlers and does not add new backend dependencies.


## Desktop dock hover refinement (2026-12-18)

Desktop dock icons remain stationary on hover. Labels now appear beside the icon with a subtle horizontal fade/slide; hover no longer changes icon size or dock-item width, and mobile navigation is unchanged.


## Desktop Dock inline labels (2026-12-18)

All desktop dock destinations use the same inline expanding label beside the icon. A short underline uses the current site theme color. Hover expands the selected item and the dock width smoothly; browser-native title tooltips are removed. Mobile navigation remains unchanged.


## Shared desktop dock across Academy (2026-12-18)

The Academy now includes the same desktop floating dock across its course, teacher, saved-list, and instructor-area views. Academy-only actions follow the authenticated user's saved-list and approved-instructor state. The existing four-item mobile Academy dock remains in place.


Active desktop Academy dock destinations now use the same highlighted current-route state as the community dock.


## Shared desktop dock typography (2026-12-18)

Community and Academy desktop dock labels now share the same 12px bold type scale and consistent Adobe Arabic font token, with enough inline label width for longer Persian destinations.


## Minimal theme switcher (2026-12-18)

Community and Academy use the same compact palette-icon control. The current theme name remains visible on desktop; the secondary instruction and slider track are removed. Mobile headers show the palette icon in a compact square. The theme toggle behavior and per-device saved preference remain unchanged.


The shared site-shell override now keeps the compact palette control at the same 36px height and 24px icon size in both headers. The stylesheet URL is explicitly versioned in both pages to avoid stale browser CSS.


The palette icon in the compact theme control has no filled square or tile behind it; the icon itself uses the current theme accent.


## Unified responsive shell geometry (2026-12-18)

The Community and Academy now use one shared sizing system for the sticky header, desktop dock, mobile dock, and footer. Header heights, brand marks, account controls, dock item sizes, spacing, and responsive breakpoints are normalized in `assets/css/site-shell.css`. The Academy footer now uses the same social links, three-column footer grid, content width, and mobile layout as the Community footer. The Academy-specific legacy mobile-dock rules were removed so the shared shell remains the single source of navigation geometry. Cache version: `20261218.15`.


## Exact Home shell reused on Academy (2026-12-18)

The Academy header and footer now reuse the same Home HTML structure and shared component classes, rather than separate Academy-specific designs. The Academy keeps its Google sign-in, user identity, saved-list and instructor actions within the shared header and dock slots. The desktop dock styling is restored to the original Home implementation; the later fixed flex-basis override that prevented hover expansion has been removed. The Academy mobile dock continues to expose Academy destinations but uses the same shared Home dock presentation. Cache version: `20261218.16`.


## Separate redesigned Pages copy

This copy is published from the `feature/redesigned-shell` branch at `/redesigned/`. Its service worker uses the separate cache namespace `ec-redesigned-static-*` so activating it cannot delete the main site's `ec-static-*` caches. The manifest and worker paths remain relative to this subdirectory so the Academy and community routes stay inside the redesigned copy.


## Desktop unified dock and floating profile capsule (2026-12-18)

Desktop navigation has been consolidated into the floating dock on both Community and Academy pages. The shared brand block and soft divider sit at the left edge, while the theme control and guest login action are dock items. The authenticated profile capsule remains floating near the upper-right corner. All desktop-only dock additions are hidden at the mobile breakpoint; the mobile header and navigation remain unchanged. Cache version: `20261218.18`.


## Dock brand alignment correction (2026-12-18)

The desktop brand block is the first child of the RTL dock, so it renders at the right side, followed immediately by the soft divider. The desktop dock brand displays only "انجمن ادیتوران طراحی"; its secondary subtitle was removed. Mobile header/dock copy and layout remain unchanged. Cache version: `20261218.19`.


## Complete footer rebuild (2026-12-18)

The Community home and Academy footers were rebuilt with shared semantic markup and a dedicated stylesheet at `assets/css/footer.css`. The design uses a bright yellow connection panel, white surfaces, and slate text. Existing dynamic footer IDs (`fBrand`, `fAbout`, `fQuickT`, `fNav`, `fContactT`, `fContact`, `fCopy`, and `fBadge`) remain available to the Community script. The stylesheet is precached by the service worker; cache version: `20261218.22`.


## Compact unified footer card (2026-12-18)

The Community and Academy now use one compact, shared boxed footer layout. Social links sit together in a compact yellow header panel; about, quick navigation, and support are grouped into aligned inner cards, followed by a compact copyright strip. The Academy content area no longer adds a large minimum-height or bottom gap before the footer. The shared footer stylesheet remains loaded by both content pages. Cache version: `20261218.24`.


## Readable, non-floating footer (2026-12-18)

The shared footer is now full-width and flush with the page rather than appearing as a floating card. Typography and social/support controls are larger on desktop and mobile. The heart icon beside the credit was removed and the label now reads "ساخته‌شده با عشق و هنر". Cache version: `20261218.27`.


## Full-width legacy-style footer (2026-12-18)

Academy now uses the Home footer HTML structure exactly, with initial static content retained for the Academy's navigation and support links. The shared footer uses a true full-width, full-bleed background: one yellow social strip, one uninterrupted white three-column area, and a full-width copyright band. Individual content columns are no longer floating cards. All footer type scales have been increased to readable desktop and mobile sizes. The fixed-navigation clearance is now inside the footer background rather than body padding after the footer. Cache version: `20261218.28`.


A small responsive spacing syntax correction was applied to the full-width footer. Cache version: `20261218.29`.
