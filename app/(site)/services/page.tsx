import Link from 'next/link';
import { Aside, Banner, Head, ItemCard, Ld, Phone, Sectors, Slim, Steps } from '@/components/ui';
import { getDoc, getItems } from '@/lib/content';
import { listLd, pageMeta } from '@/lib/seo';

export const generateMetadata = () => { const p = getDoc('services'); return pageMeta('/services', p.seo, p.hero.title, p.hero.text, p.hero.image); };

export default function Services() {
  const p = getDoc('services'), items = getItems('service');
  return <><Banner hero={p.hero} crumbs={[['Home', '/'], ['Services', '/services']]} kpis={p.kpis}><Link className="btn w" href="/contact">Request a service</Link><Phone /></Banner><Ld data={[listLd(items)]} />
    <section className="sec cream"><div className="wrap side"><aside className="sn"><Aside title="On this page" items={[['All services', '#all'], ['How it works', '#how']]} /><Aside title="Services" items={items.map(i => [i.title, i.href])} /></aside><div>
      <div className="blk" id="all"><p className="lab" data-r="">{p.all.label}</p><h2 data-r="">{p.all.title}</h2><div className="grid two">{items.map((i, n) => <ItemCard key={i.id} item={i} n={n} kind="Service" />)}</div></div><Steps /></div></div></section>
    <section className="sec dark gl"><div className="wrap"><Head h={p.sectors} light /><Sectors /></div></section><Slim title={p.ctaTitle} /></>;
}
