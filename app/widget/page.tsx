import {Metadata} from 'next';import {WidgetClient} from './widget-client';
export const metadata:Metadata={title:'ویجت فال حافظ',robots:{index:false,follow:false}};
export default function WidgetPage(){return <WidgetClient/>}
