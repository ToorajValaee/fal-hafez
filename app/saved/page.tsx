import type {Metadata} from 'next';import {SavedList} from './saved-list';
export const metadata:Metadata={title:'غزل‌های ذخیره‌شده',description:'فال‌ها و غزل‌های مورد علاقهٔ خود را در مرورگر ذخیره کنید.',robots:{index:false,follow:true}};
export default function SavedPage(){return <section className="wrap catalog"><div className="section-heading"><span className="eyebrow">✦ یادگار شعر ✦</span><h1>ذخیره‌ها</h1><p>فال‌ها و شعرهایی که به دلت نشسته‌اند</p></div><SavedList/></section>}
