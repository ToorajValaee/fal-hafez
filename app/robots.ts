import type {MetadataRoute} from 'next';import {baseUrl} from '@/lib/poems';
export default function robots():MetadataRoute.Robots{return {rules:{userAgent:'*',allow:'/',disallow:['/api/','/saved','/fal/']},sitemap:baseUrl+'/sitemap.xml'}}
