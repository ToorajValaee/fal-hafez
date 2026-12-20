import {NextResponse} from 'next/server';import {getPoem} from '@/lib/poems';
export async function GET(_req:Request,{params}:{params:Promise<{id:string}>}){const {id}=await params;const p=getPoem(+id);if(!p)return NextResponse.json({error:'Not found'},{status:404});return NextResponse.json(p,{headers:{'Access-Control-Allow-Origin':'*','Cache-Control':'public, max-age=3600'}})}
