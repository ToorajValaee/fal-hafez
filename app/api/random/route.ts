import { NextRequest, NextResponse } from 'next/server';
import { randomInt } from 'node:crypto';
import { poems } from '@/lib/poems';
import { enforceRateLimit } from '@/lib/security/rate-limit';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export function GET(req: NextRequest) {
  const limited = enforceRateLimit(req, 'random-fal', 30);
  if (limited) return limited;

  const index = randomInt(0, poems.length);
  return NextResponse.json(
    { id: poems[index].id },
    { headers: { 'Cache-Control': 'no-store' } },
  );
}
