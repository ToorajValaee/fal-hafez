# فال حافظ — Fal Hafez

Production-oriented Persian RTL web app based on the 24 supplied Figma-exported screens, backed by the supplied Excel collection of ghazals. Powered by **badje.ir**.

## Features

- Responsive mobile, tablet, desktop UI; bottom navigation on mobile; Persian RTL design
- Random fortune via `GET /api/random`
- 494 ghazals parsed from the provided spreadsheet (number 11 is missing in the source)
- SEO-friendly server-rendered poem pages at `/divan/[id]`; `generateStaticParams`, unique metadata, canonical URLs, schema.org CreativeWork JSON-LD
- Search by poem text or number-like title, pagination, saved poems using localStorage
- Live embedding using `/widget` iframe or `/embed.js` script; public searchable JSON API
- PWA web manifest, favicons, Apple home-screen icon, sitemap, robots, Open Graph image
- Original Persian-style hero illustration, generated for this project

## Setup

Requires Node.js 20.9 or newer.

```bash
npm ci
cp .env.example .env.local
# edit .env.local to your actual public domain
npm run dev
```

Open <http://localhost:3000>. To run in production:

```bash
npm run build
npm start
```

Deploy to Vercel or a Node.js host. **Set `NEXT_PUBLIC_SITE_URL` to your public HTTPS domain before the build.** The default `https://example.com` is intentionally a placeholder and must not go into production.

## Embed on third-party websites

```html
<div data-fal-hafez style="max-width:500px;margin:auto"></div>
<script async src="https://YOUR-DOMAIN.COM/embed.js"></script>
```

Or simply:

```html
<iframe src="https://YOUR-DOMAIN.COM/widget" title="فال حافظ" loading="lazy" style="width:100%;height:580px;border:0;border-radius:16px"></iframe>
```

The widget is independent of the site's navigation. Do **not** configure a restrictive `X-Frame-Options: DENY` or `frame-ancestors 'self'` policy on `/widget` if you want third-party embedding.

## API

- `GET /api/random` → `{ "id": 123 }`, not cached.
- `GET /api/ghazals?q=عشق&page=1&limit=20` → paginated poem objects, `total`, `page`. Search is Unicode-normalized and capped at 200 characters. CORS `*` enabled for this read-only endpoint.
- `GET /api/ghazals?ids=1,2,3` → summaries used by saved page. CORS `*` enabled.

Saved poems are **per device/browser**; they are not synchronized between users. No account or authentication is implemented.

## Dataset attribution

Ghazal texts come only from the provided `hafez.xlsx` source. The file yielded 494 poems numbered 1–495, with number 11 absent. This app deliberately does not invent the missing text or poem-specific interpretations. Fortune guidance is presented as reflection, not a factual prediction.

## Important files

- `lib/ghazals.json` — complete parsed poem content
- `app/globals.css` — entire responsive theme
- `app/divan/[id]/page.tsx` — SEO poem details
- `app/widget` — isolated embeddable experience
- `public/embed.js` — auto-initializing embed script
- `public/assets/hafez-hero.webp` — generated art
- `app/sitemap.ts`, `app/robots.ts`, `app/manifest.ts` — search/PWA

## Content/editing

To change poems, update `lib/ghazals.json` while retaining `{id,title,couplets}` records. Run `npm run build` again to regenerate the static poem pages and sitemap.

## Test checklist

1. Test `/`, `/divan`, `/divan/1`, `/fal/1`, `/saved`, `/embed`, `/widget` on mobile and desktop.
2. Draw a fortune, bookmark and refresh, remove bookmark, search for a word in text.
3. Check `https://YOUR-DOMAIN.COM/sitemap.xml`, `/robots.txt`, and canonical tags.
4. Test embedding from a separate website under another origin and measure page performance.

## v1.1 mobile and search improvements

Mobile (up to 600px): persistent footer credit, themed RTL hamburger dialog, fixed bottom navigation and primary actions, sticky catalog search, safe-area spacing. Desktop/tablet layouts retain original navigation. Search supports Persian, Arabic and Latin digits, number labels, normalized text and multiword matching; shared by catalog and API. Number 11 remains absent from the source.

## Docker Compose (v1.2)

Requires Docker Engine with the Compose v2 plugin. No database or persistent server volume is required: poems are bundled and bookmarks are stored in the browser.

```bash
cp .env.example .env
# For production, edit NEXT_PUBLIC_SITE_URL to your actual HTTPS origin.
docker compose up -d --build
docker compose ps
docker compose logs -f fal-hafez
```

Open http://localhost:3000. The default bind address is loopback; use a host reverse proxy for public HTTPS, or set BIND_ADDRESS=0.0.0.0 for direct network access. If changing APP_PORT for local use, also change NEXT_PUBLIC_SITE_URL to match. For production, configure DNS and TLS at your reverse proxy and preserve third-party iframe access to /widget. Rebuild after changing the public URL or poem data (`docker compose up -d --build`). Stop with `docker compose down`.

The multi-stage Dockerfile uses Node 22, Next.js standalone output, and a non-root runtime user. Compose includes an HTTP health check and restart policy. The project includes package-lock.json; use npm ci for reproducible builds.

## Application-layer security patch

This branch adds defense-in-depth controls inside Next.js, behind Traefik:

| API endpoint | Limit per IP |
|---|---:|
| `GET /api/random` | 30 requests/minute |
| `GET /api/ghazals` | 60 requests/minute |
| `GET /api/ghazals/[id]` | 120 requests/minute |

Excess requests receive HTTP 429 and a Retry-After header. Request validation rejects malformed ghazal IDs, more than 100 IDs in a batch, search strings longer than 200 characters, invalid limits and invalid page values.

The in-memory limiter is per Node.js process and resets on restart. It is suitable as a baseline for one app container; use shared Redis storage before scaling to multiple replicas. It keys clients from X-Real-IP only. Configure Traefik to overwrite that header from the actual client connection, and keep the app port private so clients cannot bypass the proxy or spoof the header.

Security headers include a nonce-based Content-Security-Policy, X-Content-Type-Options, Referrer-Policy, Permissions-Policy and HSTS in production. CSP permits third-party framing only on /widget so the existing embed feature continues to work. Nonce-based CSP requires request-time HTML rendering in Next.js; verify the SEO page rendering mode and performance in the production build. Public poem APIs remain unauthenticated and CORS-enabled by design because they expose read-only public content.

See [SECURITY.md](SECURITY.md) for deployment requirements and limitations. These controls reduce common application-layer risks but do not guarantee immunity from all attacks.
