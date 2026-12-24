# Editors Community

A Persian-first, RTL community platform for creative professionals, editors, designers, developers, and employers.

## Experience

- Public home page, member directory, verified profiles, portfolios, votes, comments, leaderboards, and announcements.
- Employer project board, editor offers, offer ranking, realtime order chat, and private file exchange.
- Academy with courses, lessons, instructor applications, teacher directory, saved courses, reactions, and comments.
- Role-aware account sessions for administrators, editors, employers, and community members.
- Admin tools for members, site content, rankings, verification, reports, employer requests, and academy instructors.
- Responsive desktop and mobile navigation, a shared footer, two coordinated color themes, and offline support.

## Stack

- HTML, CSS, and vanilla JavaScript; no frontend build step.
- Supabase Auth, Postgres, Realtime, Storage, and Edge Functions.
- Service Worker, Web Push, and installable PWA manifest.
- Self-hosted Supabase JS and Bootstrap Icons assets.

## Local development

Serve this directory over HTTP (not file://) and open index.html. The application talks to the configured Supabase project; no Supabase branch or paid branching feature is required for the frontend redesign.

## Database

SQL scripts under database/ are reference/migration files only. They are not run automatically by the site or by the redesign workflow. Review and apply database changes separately.

## Quality checks

The redesign-quality GitHub Actions workflow runs Node.js syntax checks for every JavaScript file and validates the root JSON manifest on pushes to redesign branches and on pull requests to main.
