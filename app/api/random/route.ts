import {NextResponse} from 'next/server';import {poems} from '@/lib/poems';
export const dynamic='force-dynamic';
export function GET(){const bytes=new Uint32Array(1);crypto.getRandomValues(bytes);const index=bytes[0]%poems.length;return NextResponse.json({id:poems[index].id},{headers:{'Cache-Control':'no-store'}})}
