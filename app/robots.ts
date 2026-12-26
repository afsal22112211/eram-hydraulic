import type { MetadataRoute } from 'next';
import { getDoc } from '@/lib/content';
import { abs } from '@/lib/seo';

export const dynamic = 'force-dynamic';
// When indexing is off, pages say "noindex" themselves; crawlers must still be allowed in to read that.
export default function robots(): MetadataRoute.Robots {
  return { rules: { userAgent: '*', allow: '/', disallow: ['/admin', '/api/'] }, sitemap: getDoc('seo').indexing ? abs('/sitemap.xml') : undefined };
}
