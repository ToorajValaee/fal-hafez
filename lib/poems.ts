import raw from './ghazals.json';
export type Ghazal = {id:number; title:string; couplets:string[][]};
export const poems = raw as Ghazal[];
export const getPoem = (id: number) => poems.find(p => p.id===id);
export function faNum(x: number|string) { return String(x).replace(/\d/g, d=>'۰۱۲۳۴۵۶۷۸۹'[+d]); }
export function normalize(s:string) {return s.normalize('NFKC').toLowerCase().replace(/[۰-۹٠-٩]/g,d=>String('۰۱۲۳۴۵۶۷۸۹٠١٢٣٤٥٦٧٨٩'.indexOf(d)%10)).replace(/[يى]/g,'ی').replace(/ك/g,'ک').replace(/[أإآ]/g,'ا').replace(/[\u064B-\u065F\u0670\u0640\u200e\u200f]/g,'').replace(/[\u200c\u200d]/g,' ').replace(/[^\p{L}\p{N}\s]/gu,' ').replace(/\s+/g,' ').trim();}
const indexed=poems.map(p=>({p,title:normalize(p.title),text:normalize(p.title+' '+p.couplets.flat().join(' '))}));
export function searchPoems(q:string) {
 const needle=normalize(q);if(!needle)return poems;
 const words=needle.split(' '), numbers=words.filter(w=>/^\d+$/.test(w));
 const labels=new Set(['غزل','غزلیات','شماره','حافظ','دیوان','فال','ghazal','hafez','number','no','poem']);
 if(numbers.length===1 && words.every(w=>/^\d+$/.test(w)||labels.has(w)))return poems.filter(p=>p.id===Number(numbers[0]));
 const compact=(s:string)=>s.replace(/ /g,'');
 const tokens=words.filter(w=>!labels.has(w));const terms=tokens.length?tokens:words;
 return indexed.map(({p,title,text})=>({p,score:title===needle?5:title.includes(needle)?4:text.includes(needle)?3:compact(text).includes(compact(needle))?2:terms.every(w=>text.includes(w)||compact(text).includes(compact(w)))?1:0})).filter(x=>x.score>0).sort((a,b)=>b.score-a.score||a.p.id-b.p.id).map(x=>x.p);
}
export const baseUrl=(process.env.NEXT_PUBLIC_SITE_URL||'https://example.com').replace(/\/$/,'');
