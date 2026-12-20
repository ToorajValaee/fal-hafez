# فال حافظ — Fal Hafez

Production-oriented Persian RTL web app based on the supplied Figma screens and Hafez spreadsheet. Powered by **badje.ir**.

## Features

- Responsive mobile, tablet and desktop UI with Persian RTL design
- Random fortune via GET /api/random
- 494 ghazals parsed from the provided spreadsheet (number 11 is missing in the source)
- SEO-friendly server-rendered poem pages at /divan/[id]
- Search by poem text or number-like title, pagination, saved poems using localStorage
- Third-party embedding using /widget iframe or /embed.js script; public read-only JSON API
- PWA manifest, favicons, sitemap, robots and Open Graph image
- Docker Compose deployment with non-root runtime user

## Setup

Requires Node.js 20.9 or newer.

```bash
npm ci
cp .env.example .env.local
npm run dev
```

Set NEXT_PUBLIC_SITE_URL to your public HTTPS domain before building for production.

## Docker Compose

```bash
cp .env.example .env
# Set NEXT_PUBLIC_SITE_URL in .env to your public HTTPS origin.
docker compose up -d --build
docker compose logs -f fal-hafez
```

The default Compose bind address is loopback. Keep the app reachable only through Traefik or another trusted reverse proxy.

## Embed

```html
<div data-fal-hafez></div>
<script async src="https://YOUR-DOMAIN.COM/embed.js"></script>
```

Or use an iframe pointing to /widget. The widget route intentionally permits third-party framing; other application pages do not.

## Public API

- GET /api/random → random ghazal ID
- GET /api/ghazals?q=عشق&page=1&limit=20 → paginated search
- GET /api/ghazals?ids=1,2,3 → poem summaries
- GET /api/ghazals/{id} → one poem

The poem API is intentionally public and CORS-enabled for third-party integrations. It is read-only and does not expose user accounts or write operations.

## Application security

The Next.js application applies security headers and route-level API rate limiting after the reverse proxy:

| Endpoint | Limit per IP |
|---|---:|
| GET /api/random | 30/minute |
| GET /api/ghazals | 60/minute |
| GET /api/ghazals/{id} | 120/minute |

The current limiter is in-memory and per process, suitable for a single application container. For multiple replicas, use a shared Redis-backed limiter. The limiter keys clients using X-Real-IP; configure Traefik to overwrite it with the real client IP, keep the app port private, and do not trust arbitrary X-Forwarded-For values. See SECURITY.md.

Security headers include Content-Security-Policy, HSTS in production, Referrer-Policy, Permissions-Policy and X-Content-Type-Options. CSP permits third-party framing only on /widget, preserving the embed feature. These controls are defense in depth, not a guarantee against all attacks.

## Dataset

Ghazal texts come only from the provided hafez.xlsx source. The file yielded 494 poems numbered 1–495, with number 11 absent. The app does not invent the missing text.

## Important files

- lib/ghazals.json — poem dataset
- lib/poems.ts — poem lookup and search
- lib/security/rate-limit.ts — application API rate limiter
- middleware.ts — security response headers and CSP
- app/widget — embeddable experience
- public/embed.js — embedding helper
- app/sitemap.ts, app/robots.ts, app/manifest.ts — SEO/PWA
