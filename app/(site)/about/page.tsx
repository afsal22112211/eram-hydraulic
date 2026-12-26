import { A, Agencies, Aside, Banner, Capabilities, Head, Img, Sectors, Slim, Tick, Up } from '@/components/ui';
import { getDoc } from '@/lib/content';
import type { Data } from '@/lib/schema';
import { pageMeta } from '@/lib/seo';

export const generateMetadata = () => { const a = getDoc('about'); return pageMeta('/about', a.seo, a.hero.title, a.hero.text, a.hero.image); };

export default function About() {
  const a = getDoc('about'), { profile: p, capabilities: c, facility: f, disciplines: ds, sectors: s, agencies: ag } = a;
  return <><Banner hero={a.hero} crumbs={[['Home', '/'], ['About us', '/about']]} kpis={a.kpis} />
    <section className="sec cream"><div className="wrap side"><aside className="sn"><Aside title="On this page" items={[['Profile', '#profile'], ['Capabilities', '#capabilities'], ['Disciplines', '#disciplines'], ['Agencies', '#agencies']]} /><Aside title="Explore" items={[['Our products', '/products'], ['Services', '/services'], ['Gallery', '/gallery'], ['Contact', '/contact']]} /></aside><div>
      <div className="blk txt" id="profile"><p className="lab" data-r="">{p.label}</p><h2 data-r="">{p.title}</h2>{p.paragraphs.map((x: string, i: number) => <p key={i} data-r="">{x}</p>)}</div>
      <div className="blk" id="capabilities"><p className="lab" data-r="">{c.label}</p><h2 data-r="">{c.title}</h2><ul className="tick">{c.items.map((x: Data, i: number) => <Tick key={i} n={i}>{x.href ? <A href={x.href}>{x.label}</A> : <span>{x.label}</span>}</Tick>)}</ul></div></div></div></section>
    <section className="split"><Img src={f.image} alt={f.imageAlt} sizes="(max-width:820px) 100vw, 50vw" /><div><p className="lab l" data-r="">{f.label}</p><h2 data-r="">{f.title}</h2><p data-r="">{f.text}</p>{f.button.label && <div className="btns" data-r=""><A className="btn r" href={f.button.href}>{f.button.label} <Up /></A></div>}</div></section>
    <section className="sec cream"><div className="wrap"><div className="blk" id="disciplines"><div className="shd"><div><p className="lab" data-r="">{ds.label}</p><h2 data-r="">{ds.title}</h2></div></div><Capabilities /></div></div></section>
    <section className="sec dark gl"><div className="wrap"><Head h={s} light /><Sectors /></div></section>
    <section className="sec cream"><div className="wrap ag" id="agencies"><div><Head h={ag} /></div><Agencies /></div></section><Slim title={a.ctaTitle} /></>;
}
