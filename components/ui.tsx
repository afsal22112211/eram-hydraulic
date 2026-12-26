import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight, ArrowUpRight, Check } from 'lucide-react';
import type { CSSProperties, ReactNode } from 'react';
import { getDoc, mediaMap, tel, type Item } from '@/lib/content';
import { crumbsLd } from '@/lib/seo';
import type { Data } from '@/lib/schema';
import { Icon } from './icons';

export const d = (n: number) => ({ '--d': n }) as CSSProperties;
export const Go = () => <ArrowRight className="i" aria-hidden />;
export const Up = () => <ArrowUpRight className="i" aria-hidden />;

export function Img({ src, alt = '', sizes = '100vw', first }: { src: string; alt?: string; sizes?: string; first?: boolean }) {
  const m = mediaMap().get(src);
  if (!m) return null;
  return <Image src={src} alt={alt} width={m.w} height={m.h} sizes={sizes} {...(first ? { preload: true, fetchPriority: 'high' as const } : {})} />;
}
/** Internal pages use fast client navigation; everything else is a normal link. */
export function A({ href, children, ...p }: { href: string; children: ReactNode; className?: string; style?: CSSProperties; 'data-r'?: string; 'aria-hidden'?: boolean; tabIndex?: number }) {
  if (href.startsWith('/')) return <Link href={href} {...p}>{children}</Link>;
  return <a href={href || undefined} {...(href.startsWith('http') ? { rel: 'noopener' } : {})} {...p}>{children}</a>;
}
export const Ld = ({ data }: { data: object[] }) =>
  <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify({ '@context': 'https://schema.org', '@graph': data }).replace(/</g, '\\u003c') }} />;

export const Head = ({ h, light, children }: { h: Data; light?: boolean; children?: ReactNode }) =>
  <><p className={light ? 'lab l' : 'lab'} data-r="">{h.label}</p><h2 data-r="" style={d(1)}>{h.title}</h2>{h.text && <p className="lead" data-r="" style={d(2)}>{h.text}</p>}{children}</>;

export function Kpis({ items }: { items: Data[] }) {
  return items.length ? <div className="kpi"><div className="wrap"><ul>{items.map((k, i) => <li key={i}><b>{k.value}</b><span>{k.label}</span></li>)}</ul></div></div> : null;
}
export function Banner({ hero, crumbs, children, kpis = [] }: { hero: Data; crumbs: [string, string][]; children?: ReactNode; kpis?: Data[] }) {
  return <section className="ph"><Img src={hero.image} first /><Ld data={[crumbsLd(crumbs)]} />
    <div className="wrap"><div className="tp"><nav className="bc" aria-label="Breadcrumb">{crumbs.map(([n, p], i) => i < crumbs.length - 1 ? <span key={p} style={{ display: 'contents' }}><Link href={p}>{n}</Link><span>/</span></span> : <span key={p} aria-current="page">{n}</span>)}</nav>
      <p className="lab l" data-r="">{hero.label}</p><h1 data-r="" style={d(1)}>{hero.title}</h1><p className="ld" data-r="" style={d(2)}>{hero.text}</p>{children && <div className="btns" data-r="" style={d(3)}>{children}</div>}</div></div><Kpis items={kpis} /></section>;
}
export function Phone({ className = 'btn o' }) { const p = getDoc('settings').phones[0]; return p ? <a className={className} href={tel(p)}>{p}</a> : null; }
export function Slim({ title }: { title: string }) {
  const s = getDoc('shared');
  return title ? <section className="dark slim"><div className="wrap"><div><small>{s.ctaSmall}</small><h2>{title}</h2></div><div className="btns"><Link className="btn w" href="/contact">{s.ctaButton}</Link><Phone /></div></div></section> : null;
}
export function ItemCard({ item, n, kind }: { item: Item; n: number; kind: string }) {
  return <Link className="card" href={item.href} data-r="" style={d(n % 3)}><div className="im"><Img src={item.image} alt={item.imageAlt || item.title} sizes="(max-width:600px) 100vw, 500px" /></div>
    <div className="top"><span className="ic"><Icon name={item.icon} /></span><span className="no">{String(n + 1).padStart(2, '0')}</span></div><h3>{item.title}</h3><p>{item.summary}</p><div className="ft"><span>{kind}</span><b>Explore <Go /></b></div></Link>;
}
export function Capabilities({ linked }: { linked?: boolean }) {
  return <div className="grid">{getDoc('shared').capabilities.map((c: Data, i: number) => {
    const inner = <><div className="top"><span className="ic"><Icon name={c.icon} /></span><span className="no">{String(i + 1).padStart(2, '0')}</span></div><h3>{c.title}</h3><p>{c.text}</p></>;
    return linked && c.href ? <A key={i} className="card" href={c.href} data-r="" style={d(i % 3)}>{inner}<div className="ft"><span /><b>Explore <Go /></b></div></A> : <article key={i} className="card" data-r="" style={d(i % 3)}>{inner}</article>;
  })}</div>;
}
export const Sectors = () => <div className="rg">{getDoc('shared').sectors.map((s: Data, i: number) => <article key={i} className="rgc" data-r="" style={d(i)}><h3>{s.title}</h3><ul className="chips">{s.items.map((x: string) => <li key={x}>{x}</li>)}</ul></article>)}</div>;
export const Agencies = () => <div className="mos">{getDoc('shared').agencies.map((a: Data, i: number) => {
  const inner = <><Img src={a.logo} alt={`${a.name} logo`} sizes="200px" /><span>{a.name}</span></>;
  return a.url ? <a key={i} href={a.url} rel="noopener" className="tile" data-r="s" style={d(i)}>{inner}</a> : <div key={i} className="tile" data-r="s" style={d(i)}>{inner}</div>;
})}</div>;
export function Steps() {
  const s = getDoc('shared');
  return s.steps.length ? <div className="blk" id="how"><p className="lab" data-r="">{s.stepsHead.label}</p><h2 data-r="">{s.stepsHead.title}</h2><ul className="steps">{s.steps.map((x: Data, i: number) => <li key={i} data-r="" style={d(i)}><h3>{x.title}</h3><p>{x.text}</p></li>)}</ul></div> : null;
}
export const Tick = ({ children, n }: { children: ReactNode; n: number }) => <li data-r="" style={d(n % 2)}><Check className="i" aria-hidden />{children}</li>;
export const Aside = ({ title, items, on }: { title: string; items: [string, string][]; on?: string }) => <nav aria-label={title}><small>{title}</small>{items.map(([n, h]) => h.startsWith('#') ? <a key={h} href={h}>{n}</a> : <Link key={h} href={h} className={h === on ? 'on' : undefined}>{n}</Link>)}</nav>;
export function Marquee({ items, reverse }: { items: { href: string; image: string; small: string; title: string }[]; reverse?: boolean }) {
  return <div className={reverse ? 'mq rv' : 'mq'}><div>{[...items, ...items].map((m, i) => { const copy = i >= items.length; return <A key={i} className="mc" href={m.href} {...(copy ? { 'aria-hidden': true, tabIndex: -1 } : {})}><Img src={m.image} alt={copy ? '' : m.title} sizes="290px" /><div><small>{m.small}</small><b>{m.title}</b></div></A>; })}</div></div>;
}
