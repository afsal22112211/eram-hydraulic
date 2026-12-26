import Link from 'next/link';
import { Images, Package } from 'lucide-react';
import { Count, Globe, Rotate, Slides, Triangles } from '@/components/fx';
import { A, Agencies, Capabilities, d, Go, Head, Img, Marquee, Phone, Sectors, Up } from '@/components/ui';
import { getDoc, getItems } from '@/lib/content';
import type { Data } from '@/lib/schema';
import { pageMeta } from '@/lib/seo';

export const generateMetadata = () => { const h = getDoc('home'); return pageMeta('/', h.seo, h.hero.title, h.hero.text); };

export default function Home() {
  const h = getDoc('home'), { hero, about, capabilities: cap, facility: fac, agencies: ag, sectors: sec, work, cta } = h;
  const services = getItems('service'), cats = new Map(getDoc('gallery').categories.map((c: Data) => [c.id, c.label]));
  const feat = services.find(s => s.slug === work.featured) ?? services[0], side = work.side.map((x: Data) => services.find(s => s.slug === x.service)).filter(Boolean) as typeof services;
  const products = [...getItems('product').map(p => ({ href: p.href, image: p.image, small: 'Product', title: p.title })), ...getDoc('products').supply.items.filter((i: Data) => i.home).map((i: Data) => ({ href: '/products', image: i.image, small: 'Supply', title: i.title }))];
  const photos = getItems('gallery').filter(p => p.home).map(p => ({ href: '/gallery', image: p.image, small: String(cats.get(p.category) ?? ''), title: p.title }));
  return <>
    <section className="hero"><Slides images={hero.slides.map((s: Data) => s.image).filter(Boolean)} />
      {hero.badgeTop && <Link className="iso" href="/about"><b>{hero.badgeTop}</b>{hero.badgeText}</Link>}
      <div className="wrap in"><p className="lab l" data-r="">{hero.label}</p><h1 data-r="" style={d(1)}><span>{hero.title}</span> {hero.rotating.length > 0 && <Rotate lines={hero.rotating} />}</h1><p className="ld" data-r="" style={d(2)}>{hero.text}</p>
        <div className="btns" data-r="" style={d(3)}>{hero.button1.label && <A className="btn" href={hero.button1.href}>{hero.button1.label}</A>}{hero.button2.label && <A className="btn o" href={hero.button2.href}>{hero.button2.label}</A>}</div></div>
      {h.metrics.length > 0 && <div className="mets"><div className="wrap"><ul aria-label="At a glance">{h.metrics.map((m: Data, i: number) => <li key={i} className="met"><Count value={m.value} /><span>{m.label}</span></li>)}</ul></div></div>}</section>
    {about.show && <section className="sec cream"><Triangles /><div className="wrap tz"><div className="ph4" data-r="r"><Img src={about.image} alt={about.imageAlt} sizes="(max-width:820px) 100vw, 450px" /></div><div><p className="lab" data-r="">{about.label}</p><h2 data-r="" style={d(1)}>{about.title}</h2>{about.paragraphs.map((p: string, i: number) => <p key={i} className="lead" data-r="" style={d(2)}>{p}</p>)}
      <div className="rate" data-r="" style={d(3)}>{about.facts.map((f: Data, i: number) => <div key={i}><b>{f.value}</b><span>{f.label}</span></div>)}</div><div className="btns" data-r="" style={d(4)}>{about.button.label && <A className="btn" href={about.button.href}>{about.button.label}</A>}{about.link.label && <A className="lnk" href={about.link.href}>{about.link.label} <Up /></A>}</div></div></div></section>}
    {cap.show && <section className="sec cream" style={{ paddingTop: '2rem' }}><div className="wrap"><div className="shd"><div><p className="lab" data-r="">{cap.label}</p><h2 data-r="">{cap.title}</h2><p className="mut" data-r="">{cap.text}</p></div><Link className="lnk" href="/services">All services <Up /></Link></div><Capabilities linked /></div></section>}
    {fac.show && <section className="sec dark band"><div className="wrap"><div><Head h={fac} light /><div className="btns" data-r="" style={d(3)}>{fac.button1.label && <A className="btn r" href={fac.button1.href}>{fac.button1.label} <Up /></A>}{fac.button2.label && <A className="btn o" href={fac.button2.href}>{fac.button2.label} <Go /></A>}</div></div><figure className="fr" data-r="l"><Img src={fac.image} alt={fac.imageAlt} sizes="(max-width:820px) 100vw, 560px" /><figcaption>{fac.caption}</figcaption></figure></div></section>}
    {ag.show && <section className="sec cream"><div className="wrap ag"><div><Head h={ag} /><Link className="lnk" style={{ marginTop: '1.5rem' }} href="/products">See our products <Up /></Link></div><Agencies /></div></section>}
    {sec.show && <section className="sec dark gl"><div className="wrap"><div className="hdc"><Head h={sec} light /></div><div className="globe"><Globe /><div className="hq"><small>{sec.globeSmall}</small><b>{sec.globeTitle}</b><i>{sec.globeText}</i></div></div><Sectors /></div></section>}
    {work.show && <section className="sec"><div className="wrap"><div className="shd"><div><p className="lab" data-r="">{work.label}</p><h2 data-r="">{work.title}</h2><p className="mut" data-r="">{work.text}</p></div><div className="btns" style={{ margin: 0 }}><Link className="btn o" href="/services">All services <Up /></Link><Link className="lnk" href="/products">All products <Up /></Link></div></div>
      {feat && <div className="feat"><Link className="big" href={feat.href} data-r=""><Img src={feat.image} alt={feat.imageAlt} sizes="(max-width:820px) 100vw, 720px" /><div><small>Featured service</small><h3 style={{ fontSize: 'clamp(1.6rem,2.8vw,2.2rem)', marginTop: '.5rem' }}>{work.featuredTitle || feat.title}</h3><p>{work.featuredText || feat.summary}</p></div></Link><div className="sm">{side.map((s, i) => <Link key={s.id} href={s.href} data-r="" style={d(i)}><Img src={s.image} sizes="130px" /><div><small>Service</small><h3>{s.title}</h3></div></Link>)}</div></div>}
      {products.length > 0 && <><div className="mqh"><h3><Package className="i" aria-hidden /> {work.productsTitle}</h3><Link className="lnk" href="/products">View all <Up /></Link></div><Marquee items={products} /></>}
      {photos.length > 0 && <><div className="mqh"><h3><Images className="i" aria-hidden /> {work.galleryTitle}</h3><Link className="lnk" href="/gallery">View all <Up /></Link></div><Marquee items={photos} reverse /></>}</div></section>}
    {cta.show && <section className="dark cta"><Img src={cta.image} /><div className="wrap"><div><div className="wm" aria-hidden="true">{cta.watermark}</div><h2 data-r="">{cta.title}</h2><p className="lead" data-r="" style={d(1)}>{cta.text}</p><div className="btns" data-r="" style={d(2)}><Link className="btn r" href="/contact">{cta.button}</Link><Phone /></div></div><nav className="ql" aria-label="Quick access"><small>Quick access</small>{cta.links.map((l: Data) => <A key={l.label} href={l.href}>{l.label}<Up /></A>)}</nav></div></section>}
  </>;
}
