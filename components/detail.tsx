import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound, permanentRedirect } from 'next/navigation';
import { Aside, Banner, d, Img, ItemCard, Ld, Slim, Steps, Tick } from '@/components/ui';
import { findRedirect, getDoc, getItems } from '@/lib/content';
import { abs, pageMeta } from '@/lib/seo';
import type { Data } from '@/lib/schema';

const KIND = { service: { one: 'Service', all: 'Services', path: '/services', every: 'All services' }, product: { one: 'Product', all: 'Our products', path: '/products', every: 'All products' } };
type Kind = keyof typeof KIND;
export type SlugProps = { params: Promise<{ slug: string }> };

export async function detailMeta(kind: Kind, { params }: SlugProps): Promise<Metadata> {
  const { slug } = await params, x = getItems(kind).find(i => i.slug === slug);
  return x ? pageMeta(x.href, x.seo, x.title, x.summary, x.image) : { title: 'Page not found', robots: { index: false } };
}
export async function Detail({ kind, params }: SlugProps & { kind: Kind }) {
  const { slug } = await params, k = KIND[kind], items = getItems(kind), at = items.findIndex(i => i.slug === slug), x = items[at];
  if (!x) { const to = findRedirect(`${k.path}/${slug}`); if (to) permanentRedirect(to); notFound(); }
  const t = getDoc('shared').detail, related = [1, 2].map(n => (at + n) % items.length).filter((n, i, a) => n !== at && a.indexOf(n) === i);
  const about = { name: x.title, description: x.overview || x.summary, url: abs(x.href), image: x.image ? abs(x.image) : undefined }, business = { '@id': abs('/#business') };
  return <><Banner hero={{ label: k.one, title: x.title, text: x.summary, image: x.heroImage || x.image }} crumbs={[['Home', '/'], [k.all, k.path], [x.title, x.href]]}><Link className="btn w" href="/contact">{t.quoteButton}</Link><Link className="btn o" href={k.path}>{k.every}</Link></Banner>
    <Ld data={[kind === 'service' ? { '@type': 'Service', serviceType: x.title, provider: business, areaServed: 'Middle East', ...about } : { '@type': 'WebPage', publisher: business, ...about },
      ...(x.faq.length ? [{ '@type': 'FAQPage', mainEntity: x.faq.map((q: Data) => ({ '@type': 'Question', name: q.q, acceptedAnswer: { '@type': 'Answer', text: q.a } })) }] : [])]} />
    <section className="sec cream"><div className="wrap side"><aside className="sn"><Aside title={k.all} on={x.href} items={items.map(i => [i.title, i.href])} /></aside><div>
      <div className="blk"><p className="lab" data-r="">{t.overviewLabel}</p>{x.overview && <p className="qt" data-r="">{x.overview}</p>}{x.image && <div className="shot c" style={{ marginTop: '2.5rem' }} data-r="s"><Img src={x.image} alt={x.imageAlt || x.title} sizes="(max-width:1080px) 100vw, 980px" /></div>}{x.body.length > 0 && <div className="txt body">{x.body.map((p: string, i: number) => <p key={i}>{p}</p>)}</div>}</div>
      {x.scope.length > 0 && <div className="blk"><p className="lab" data-r="">{t.scopeLabel}</p><h2 data-r="">{t.scopeTitle}</h2><ul className="tick">{x.scope.map((s: string, i: number) => <Tick key={i} n={i}><span>{s}</span></Tick>)}</ul></div>}
      {kind === 'service' && <Steps />}
      {x.faq.length > 0 && <div className="blk faq"><p className="lab" data-r="">{t.faqLabel}</p><h2 data-r="" style={d(1)}>{t.faqTitle}</h2>{x.faq.map((q: Data, i: number) => <details key={i}><summary>{q.q}</summary><p>{q.a}</p></details>)}</div>}
      {related.length > 0 && <div className="blk"><p className="lab" data-r="">{t.relatedLabel}</p><h2 data-r="">{t.relatedTitle}</h2><div className="grid two">{related.map(n => <ItemCard key={items[n].id} item={items[n]} n={n} kind={k.one} />)}</div></div>}
    </div></div></section><Slim title={x.ctaTitle} /></>;
}
