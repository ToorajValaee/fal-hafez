import { NextRequest, NextResponse } from 'next/server';

export function middleware(request: NextRequest) {
  // Do not attach request-specific HTML CSP to API responses or static assets.
  const nonceBytes = crypto.getRandomValues(new Uint8Array(16));
  const nonce = btoa(String.fromCharCode(...nonceBytes));
  const isWidget = request.nextUrl.pathname === '/widget' || request.nextUrl.pathname.startsWith('/widget/');
  const frameAncestors = isWidget ? '*' : "'self'";

  // A per-response nonce lets Next.js attach a nonce to its generated scripts,
  // avoiding a site-wide unsafe-inline script policy.
  const csp = [
    "default-src 'self'",
    `script-src 'self' 'nonce-${nonce}' 'strict-dynamic'`,
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data: blob: https:",
    "font-src 'self' data:",
    "connect-src 'self'",
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    `frame-ancestors ${frameAncestors}`,
  ].join('; ');

  const requestHeaders = new Headers(request.headers);
  requestHeaders.set('Content-Security-Policy', csp);
  const response = NextResponse.next({ request: { headers: requestHeaders } });

  response.headers.set('Content-Security-Policy', csp);
  response.headers.set('Cache-Control', 'private, no-store');
  response.headers.set('X-Content-Type-Options', 'nosniff');
  response.headers.set('Referrer-Policy', 'strict-origin-when-cross-origin');
  response.headers.set('X-DNS-Prefetch-Control', 'on');
  response.headers.set('Permissions-Policy', 'camera=(), microphone=(), geolocation=(), payment=()');

  if (process.env.NODE_ENV === 'production') {
    response.headers.set('Strict-Transport-Security', 'max-age=31536000');
  }

  return response;
}

export const config = {
  matcher: ['/((?!api/|_next/|assets/|fonts/|favicon\[.]|apple-icon\[.]|icon-|og-image\[.]|embed\[.]js|robots\[.]txt|sitemap\[.]xml|manifest\[.]webmanifest).*)'],
};
