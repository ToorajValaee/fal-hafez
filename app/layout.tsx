import type { Metadata, Viewport } from 'next';
import './globals.css';
import { Navigation, Footer } from './components/chrome';
import { baseUrl } from '@/lib/poems';
// Request-time rendering is required for the middleware's per-response CSP nonce.
export const dynamic = 'force-dynamic';
export const viewport: Viewport={width:'device-width',initialScale:1,viewportFit:'cover',themeColor:'#15152b'};
export const metadata: Metadata={
 metadataBase:new URL(baseUrl),
 title:{default:'فال حافظ | نیت کن و فال بگیر',template:'%s | فال حافظ'},
 description:'فال حافظ آنلاین با دیوان غزلیات حافظ شیرازی؛ نیت کنید، فال بگیرید، غزل‌ها را بخوانید و شعرهای محبوبتان را ذخیره کنید.',
 keywords:['فال حافظ','فال حافظ آنلاین','دیوان حافظ','غزلیات حافظ','حافظ شیرازی','فال امروز'],
 robots:{index:true,follow:true},openGraph:{type:'website',locale:'fa_IR',siteName:'فال حافظ',images:[{url:'/og-image.jpg',width:1200,height:630,alt:'فال حافظ'}]},
 twitter:{card:'summary_large_image',images:['/og-image.jpg']},
 icons:{icon:'/favicon.svg',apple:'/apple-icon.png'},
 alternates:{canonical:'/'},
};
export default function RootLayout({children}:{children:React.ReactNode}){
 return <html lang="fa" dir="rtl"><body><div className="site-shell"><Navigation/><main id="main">{children}</main><Footer/></div></body></html>;
}
