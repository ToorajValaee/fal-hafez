import { NextResponse, type NextRequest } from 'next/server';

type Bucket = { count: number; resetAt: number };

// Per-process limiter: suitable for the current single-container deployment.
// Keep the map bounded so attacker-controlled IP cardinality cannot grow memory forever.
const buckets = new Map<string, Bucket>();
const MAX_BUCKETS = 50_000;
let lastCleanup = 0;

function clientKey(request: NextRequest): string {
  // Trust only X-Real-IP, which Traefik sets from the connection address.
  // Do not fall back to X-Forwarded-For: clients can spoof that header unless
  // every proxy hop is configured with an explicit trusted-IP policy.
  const ip = request.headers.get('x-real-ip')?.trim();
  return ip && ip.length <= 64 ? ip : 'unknown';
}

export function enforceRateLimit(
  request: NextRequest,
  scope: string,
  limit: number,
  windowMs = 60_000,
): NextResponse | null {
  const now = Date.now();

  if (now - lastCleanup > 60_000) {
    for (const [key, bucket] of buckets) {
      if (bucket.resetAt <= now) buckets.delete(key);
    }
    lastCleanup = now;
  }

  const key = `${scope}:${clientKey(request)}`;
  let bucket = buckets.get(key);

  if (!bucket || bucket.resetAt <= now) {
    if (buckets.size >= MAX_BUCKETS) {
      // Fail closed when the bounded store is full; cleanup is attempted first.
      for (const [oldKey, oldBucket] of buckets) {
        if (oldBucket.resetAt <= now) buckets.delete(oldKey);
      }
      if (buckets.size >= MAX_BUCKETS) {
        return NextResponse.json(
          { error: 'Too many requests. Please try again later.' },
          { status: 429, headers: { 'Retry-After': '60', 'Cache-Control': 'no-store' } },
        );
      }
    }
    bucket = { count: 0, resetAt: now + windowMs };
    buckets.set(key, bucket);
  }

  bucket.count += 1;
  const remaining = Math.max(0, limit - bucket.count);
  const resetSeconds = Math.max(1, Math.ceil((bucket.resetAt - now) / 1000));

  if (bucket.count > limit) {
    return NextResponse.json(
      { error: 'Too many requests. Please try again later.' },
      {
        status: 429,
        headers: {
          'Retry-After': String(resetSeconds),
          'X-RateLimit-Limit': String(limit),
          'X-RateLimit-Remaining': '0',
          'X-RateLimit-Reset': String(Math.ceil(bucket.resetAt / 1000)),
          'Cache-Control': 'no-store',
        },
      },
    );
  }

  // Successful responses receive rate-limit metadata in their route handlers
  // only when the handler needs it; rejection is enforced centrally here.
  void remaining;
  return null;
}
