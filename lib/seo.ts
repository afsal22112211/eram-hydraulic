import 'server-only';
import type { Metadata } from 'next';
import { getDoc, mediaMap } from './content';
import type { Data } from './schema';

export function pageMeta(path: string, seo: Data, title: string, description?: string, image?: string): Metadata {
  const g = getDoc('seo'), name = getDoc('settings').name;
  const t = seo.title || title, full = path === '/' || !g.titleSuffix ? t : `${t} | ${g.titleSuffix}`;
  const d = seo.description || description || g.description, img = seo.image || image || g.ogImage, m = mediaMap().get(img);
  const images = img ? [{ url: img, width: m?.w, height: m?.h, alt: t }] : undefined;
  return {
    title: full, description: d, alternates: { canonical: path },
    openGraph: { type: 'website', siteName: name, locale: 'en_US', url: path, title: full, description: d, images },
    twitter: { card: 'summary_large_image', title: full, description: d, images: img ? [img] : undefined },
    robots: seo.noindex || !g.indexing ? { index: false, follow: !!g.indexing } : { index: true, follow: true, 'max-image-preview': 'large', 'max-snippet': -1 },
  };
}
export const abs = (p: string) => (/^https?:/.test(p) ? p : getDoc('seo').siteUrl + p);

export function businessLd() {
  const s = getDoc('settings'), g = getDoc('seo'), p = s.postal, id = g.siteUrl + '/#business';
  return [
    { '@type': 'LocalBusiness', '@id': id, name: s.name, url: g.siteUrl, description: g.description, logo: s.logo ? abs(s.logo) : undefined, image: g.ogImage ? abs(g.ogImage) : undefined,
      telephone: s.phones[0], email: s.email, address: { '@type': 'PostalAddress', streetAddress: p.street, addressLocality: p.city, addressRegion: p.region, postalCode: p.postalCode, addressCountry: p.country },
      openingHours: s.hours || undefined, hasMap: s.mapUrl || undefined, sameAs: s.socials.map((x: Data) => x.url).filter(Boolean), areaServed: 'Middle East',
      parentOrganization: s.groupUrl ? { '@type': 'Organization', name: s.groupLabel.replace(/^part of /i, ''), url: s.groupUrl } : undefined },
    { '@type': 'WebSite', '@id': g.siteUrl + '/#website', url: g.siteUrl, name: s.name, publisher: { '@id': id }, inLanguage: 'en' },
  ];
}
export const crumbsLd = (c: [string, string][]) => ({ '@type': 'BreadcrumbList', itemListElement: c.map(([name, p], i) => ({ '@type': 'ListItem', position: i + 1, name, item: abs(p) })) });
export const listLd = (items: Data[]) => ({ '@type': 'ItemList', itemListElement: items.map((i, n) => ({ '@type': 'ListItem', position: n + 1, name: i.title, url: abs(i.href) })) });
