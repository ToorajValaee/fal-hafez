import { NextRequest, NextResponse } from 'next/server';
import { poems, searchPoems } from '@/lib/poems';
import { enforceRateLimit } from '@/lib/security/rate-limit';

export const runtime = 'nodejs';

export function GET(req: NextRequest) {
  const limited = enforceRateLimit(req, 'ghazals-list', 60);
  if (limited) return limited;

  const params = req.nextUrl.searchParams;
  const ids = params.get('ids');

  if (ids !== null) {
    if (ids.length > 1_000) {
      return NextResponse.json({ error: 'ids parameter is too long' }, { status: 400 });
    }
    const rawIds = ids.split(',');
    if (rawIds.length > 100 || rawIds.some((id) => !/^\d{1,4}$/.test(id))) {
      return NextResponse.json({ error: 'Provide at most 100 valid numeric ids' }, { status: 400 });
    }
    const wanted = new Set(rawIds.map(Number));
    return NextResponse.json(
      { items: poems.filter((poem) => wanted.has(poem.id)).map((poem) => ({
        id: poem.id,
        title: poem.title,
        firstLine: poem.couplets[0]?.[1] || '',
      })) },
      { headers: { 'Access-Control-Allow-Origin': '*', 'Cache-Control': 'public, max-age=60' } },
    );
  }

  const rawQuery = params.get('q') ?? '';
  if (rawQuery.length > 200) {
    return NextResponse.json({ error: 'Search query must be 200 characters or fewer' }, { status: 400 });
  }

  const rawLimit = params.get('limit');
  const rawPage = params.get('page');
  const limit = rawLimit === null ? 20 : Number(rawLimit);
  const page = rawPage === null ? 1 : Number(rawPage);

  if (!Number.isInteger(limit) || limit < 1 || limit > 100) {
    return NextResponse.json({ error: 'limit must be an integer between 1 and 100' }, { status: 400 });
  }
  if (!Number.isInteger(page) || page < 1 || page > 10_000) {
    return NextResponse.json({ error: 'page must be an integer between 1 and 10000' }, { status: 400 });
  }

  const results = searchPoems(rawQuery);
  return NextResponse.json(
    { total: results.length, page, items: results.slice((page - 1) * limit, page * limit) },
    {
      headers: {
        'Access-Control-Allow-Origin': '*',
        'Cache-Control': 'public, max-age=60',
      },
    },
  );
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
