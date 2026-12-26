import type { MetadataRoute } from 'next';
import { getDoc, getItems, updatedAt } from '@/lib/content';
import { DOCS } from '@/lib/schema';
import { abs } from '@/lib/seo';

export const dynamic = 'force-dynamic';
export default function sitemap(): MetadataRoute.Sitemap {
  const pages = Object.entries(DOCS).filter(([k, v]) => v.path && !getDoc(k).seo.noindex).map(([k, v]) => ({ url: abs(v.path!), lastModified: new Date(updatedAt(k)), priority: v.path === '/' ? 1 : 0.8 }));
  const items = ['service', 'product'].flatMap(getItems).filter(i => !i.seo.noindex).map(i => ({ url: abs(i.href), lastModified: new Date(i.updatedAt), priority: 0.7, images: i.image ? [abs(i.image)] : undefined }));
  return [...pages, ...items];
}
