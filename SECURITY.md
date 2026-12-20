# Security policy

## Reporting a vulnerability

Please do not publish exploitable details in a public issue. Contact the repository owner privately through GitHub's security advisory feature.

## Application-layer protections

- API request limits are enforced in the Next.js route handlers, after the reverse proxy.
- Limits are per IP and per endpoint: random fortune 30/minute, ghazal search/list 60/minute, ghazal detail 120/minute.
- The limiter uses the X-Real-IP header only. Configure Traefik as the only network path to the app and ensure it overwrites this header from the actual client connection. Do not trust arbitrary client-supplied forwarding headers.
- The current limiter is in-memory and per Node.js process. It is suitable as a baseline for one app container; use a shared Redis-backed limiter if you scale to multiple replicas or need limits to survive restarts.
- Invalid IDs, excessive ID lists, oversized search terms, invalid pagination and malformed limits are rejected.
- Security headers include CSP, nosniff, referrer policy, permissions policy and HSTS in production.
- The main site disallows third-party framing. The /widget route explicitly allows framing so the documented embed feature continues to work.
- Public poem APIs remain unauthenticated and CORS-enabled because their content is intentionally public. Rate limiting is abuse control, not authentication.

## Deployment requirements

1. Keep the application port private and reachable only through Traefik. The Compose default binds to loopback.
2. Configure Traefik to set/overwrite X-Real-IP with the actual client address. Never expose the app port directly to the Internet.
3. Terminate HTTPS at Traefik. HSTS is emitted in production; only enable it when the public site is HTTPS.
4. For multiple app replicas, replace the in-memory limiter with shared storage (for example Redis) before scaling.
5. Keep Node.js, Next.js and dependencies patched; review Dependabot alerts and run dependency audits regularly.

These controls reduce application-layer abuse and common browser attack exposure; they do not guarantee immunity from vulnerabilities or volumetric denial-of-service attacks.
