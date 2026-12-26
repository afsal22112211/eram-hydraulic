import Link from 'next/link';
import { Aside, Banner, d, Go, Img, ItemCard, Ld, Slim } from '@/components/ui';
import { getDoc, getItems } from '@/lib/content';
import type { Data } from '@/lib/schema';
import { listLd, pageMeta } from '@/lib/seo';

export const generateMetadata = () => { const p = getDoc('products'); return pageMeta('/products', p.seo, p.hero.title, p.hero.text, p.hero.image); };

export default function Products() {
  const p = getDoc('products'), items = getItems('product'), { core, ask, equipment: e, supply: s } = p;
  return <><Banner hero={p.hero} crumbs={[['Home', '/'], ['Our products', '/products']]}><Link className="btn w" href="/contact">{getDoc('shared').detail.quoteButton}</Link><Link className="btn o" href="/services">See services</Link></Banner><Ld data={[listLd(items)]} />
    <section className="sec cream"><div className="wrap side"><aside className="sn"><Aside title="On this page" items={[[core.label, '#core'], [e.label, '#equipment'], [s.label, '#range']]} /><Aside title={core.label} items={items.map(i => [i.title, i.href])} /></aside><div>
      <div className="blk" id="core"><p className="lab" data-r="">{core.label}</p><h2 data-r="">{core.title}</h2><div className="grid two">{items.map((i, n) => <ItemCard key={i.id} item={i} n={n} kind="Product" />)}
        {ask.title && <Link className="card ask" href="/contact" data-r="" style={d(1)}><p className="lab l">{ask.label}</p><h3>{ask.title}</h3><p>{ask.text}</p><div className="ft"><span /><b>{ask.button} <Go /></b></div></Link>}</div></div>
      {e.items.length > 0 && <div className="blk" id="equipment"><p className="lab" data-r="">{e.label}</p><h2 data-r="">{e.title}</h2><div className="grid two">{e.items.map((x: Data, i: number) => <article key={i} className="card" data-r="" style={d(i % 2)}><div className="im"><Img src={x.image} alt={x.title} sizes="(max-width:600px) 100vw, 500px" /></div><h3>{x.title}</h3><p>{x.text}</p></article>)}</div>{e.note && <p className="mut" style={{ marginTop: '1.5rem' }} data-r="">{e.note} <Link className="ghost" href="/contact">{e.noteLink}</Link></p>}</div>}
      {s.items.length > 0 && <div className="blk" id="range"><p className="lab" data-r="">{s.label}</p><h2 data-r="">{s.title}</h2><div className="grid">{s.items.map((x: Data, i: number) => <article key={i} className="card" data-r="s" style={d(i % 3)}><div className="im" style={{ marginBottom: '1rem' }}><Img src={x.image} alt={x.title} sizes="(max-width:600px) 100vw, 320px" /></div><h3 style={{ fontSize: '1.3rem' }}>{x.title}</h3></article>)}</div></div>}
    </div></div></section><Slim title={p.ctaTitle} /></>;
}
