import { NextRequest, NextResponse } from 'next/server';
import { getPoem } from '@/lib/poems';
import { enforceRateLimit } from '@/lib/security/rate-limit';

export const runtime = 'nodejs';

export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const limited = enforceRateLimit(req, 'ghazal-detail', 120);
  if (limited) return limited;

  const { id } = await params;
  if (!/^\d{1,4}$/.test(id)) {
    return NextResponse.json({ error: 'Invalid ghazal id' }, { status: 400 });
  }

  const poem = getPoem(Number(id));
  if (!poem) return NextResponse.json({ error: 'Not found' }, { status: 404 });

  return NextResponse.json(poem, {
    headers: {
      'Access-Control-Allow-Origin': '*',
      'Cache-Control': 'public, max-age=3600, s-maxage=3600, stale-while-revalidate=86400',
    },
  });
}

export function OPTIONS() {
  return new NextResponse(null, {
    status: 204,
    headers: {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type',
      'Access-Control-Max-Age': '86400',
    },
  });
}
