import '../site.css';
import type { Metadata, Viewport } from 'next';
import localFont from 'next/font/local';
import { headers } from 'next/headers';
import Link from 'next/link';
import Script from 'next/script';
import { Mail, MapPin, MessageCircle, Phone } from 'lucide-react';
import { Fx, Triangles } from '@/components/fx';
import Header from '@/components/header';
import { Social } from '@/components/icons';
import { A, Img, Ld } from '@/components/ui';
import { getDoc, getItems, mediaMap, tel } from '@/lib/content';
import type { Data } from '@/lib/schema';
import { businessLd } from '@/lib/seo';

export const dynamic = 'force-dynamic';
const disp = localFont({ src: '../fonts/cormorant.woff2', weight: '300 700', variable: '--f-disp', display: 'swap' });
const body = localFont({ src: '../fonts/dm-sans.woff2', weight: '100 1000', variable: '--f-body', display: 'swap' });
export const viewport: Viewport = { themeColor: '#ffffff' };

export function generateMetadata(): Metadata {
  const g = getDoc('seo'), s = getDoc('settings');
  return {
    metadataBase: new URL(g.siteUrl), title: s.name, description: g.description, applicationName: s.name, icons: s.icon ? { icon: s.icon, apple: s.icon } : undefined,
    formatDetection: { telephone: false }, verification: { google: g.googleVerification || undefined, other: g.bingVerification ? { 'msvalidate.01': g.bingVerification } : undefined },
  };
}

export default async function Layout({ children }: { children: React.ReactNode }) {
  const nonce = (await headers()).get('x-nonce') ?? undefined, s = getDoc('settings'), g = getDoc('seo');
  const services = getItems('service'), products = getItems('product'), logo = mediaMap().get(s.logo);
  const sub = (l: typeof services) => l.map(({ title, href, image, summary }) => ({ title, href, image, summary }));
  return <html lang="en" className={`${disp.variable} ${body.variable}`} suppressHydrationWarning><body>
    <script nonce={nonce} suppressHydrationWarning dangerouslySetInnerHTML={{ __html: "document.documentElement.classList.add('js')" }} />
    <a className="skip" href="#main">Skip to main content</a>
    <Header nav={s.nav as any} menus={{ services: sub(services), products: sub(products) }} logo={logo && { src: s.logo, w: logo.w, h: logo.h }} name={s.name} />
    <main id="main">{children}</main>
    <footer className="fo"><Triangles dark /><div className="wrap"><div className="fg">
      <div><Link className="logo" href="/"><Img src={s.logoWhite} alt={s.name} sizes="160px" /></Link><h2>{s.footerTitle}</h2><p className="ab">{s.footerText}</p>
        {s.socials.length > 0 && <><p className="lab l" style={{ margin: '2rem 0 .8rem' }}>Follow us</p><div className="so">{s.socials.map((x: Data) => <a key={x.platform} href={x.url} rel="noopener me" aria-label={x.platform[0].toUpperCase() + x.platform.slice(1)}><Social name={x.platform} /></a>)}</div></>}</div>
      <div className="fcol"><p className="lab l">Links</p>{s.footerLinks.map((l: Data) => <A key={l.label} href={l.href}>{l.label}</A>)}</div>
      <div className="fcol"><p className="lab l">Services</p>{services.map(x => <Link key={x.id} href={x.href}>{x.title}</Link>)}</div>
      <div><p className="lab l">Quick contact</p><div className="fc" style={{ marginTop: 0 }}>
        <a href={s.mapUrl} rel="noopener"><span className="bx"><MapPin className="i" /></span><span><small>Address</small><span>{s.address}</span></span></a>
        {s.phones.map((p: string) => <a key={p} href={tel(p)}><span className="bx"><Phone className="i" /></span><span><small>Telephone</small><span>{p}</span></span></a>)}
        <a href={`mailto:${s.email}`}><span className="bx"><Mail className="i" /></span><span><small>Email</small><span>{s.email}</span></span></a></div></div></div>
      <div className="fb"><span>© {new Date().getFullYear()} {s.copyright}</span>{s.groupLabel && <A href={s.groupUrl}>{s.groupLabel}</A>}</div></div></footer>
    {s.whatsapp && <a className="wa" href={`https://wa.me/${s.whatsapp.replace(/\D/g, '')}`} rel="noopener" aria-label="Chat on WhatsApp"><MessageCircle className="i" /></a>}
    <Fx /><Ld data={businessLd()} />
    {g.gaId && <><Script nonce={nonce} src={`https://www.googletagmanager.com/gtag/js?id=${g.gaId}`} strategy="afterInteractive" /><Script id="ga" nonce={nonce} strategy="afterInteractive">{`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)}gtag('js',new Date());gtag('config','${g.gaId}')`}</Script></>}
  </body></html>;
}
