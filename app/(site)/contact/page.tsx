import { Mail, Phone } from 'lucide-react';
import ContactForm from '@/components/contact-form';
import { Banner, Img, Up } from '@/components/ui';
import { getDoc, tel } from '@/lib/content';
import { pageMeta } from '@/lib/seo';

export const generateMetadata = () => { const c = getDoc('contact'); return pageMeta('/contact', c.seo, c.hero.title, c.hero.text, c.hero.image); };

export default function Contact() {
  const c = getDoc('contact'), s = getDoc('settings'), { help, visit } = c;
  return <><Banner hero={c.hero} crumbs={[['Home', '/'], ['Contact us', '/contact']]} />
    <section className="sec"><div className="wrap ct"><div><p className="lab" data-r="">{help.label}</p><h2 data-r="">{help.title}</h2><p className="lead" data-r="">{help.text}</p>
      <div className="ad" data-r=""><small>{c.officeLabel}</small><b>{s.name}</b><p>{s.addressLines.map((l: string, i: number) => <span key={i}>{i > 0 && <br />}{l}</span>)}</p></div>
      <div className="cb" data-r="">{s.phones.map((p: string) => <a key={p} href={tel(p)}><Phone className="i" /><span><small>Phone</small><b>{p}</b></span></a>)}<a className="fw" href={`mailto:${s.email}`}><Mail className="i" /><span><small>Email</small><b>{s.email}</b></span></a></div></div>
      <ContactForm form={c.form} email={s.email} /></div></section>
    <section className="sec cream"><div className="wrap"><div className="shd"><div><p className="lab" data-r="">{visit.label}</p><h2 data-r="">{visit.title}</h2><p className="mut" data-r="">{visit.text}</p></div>{s.mapUrl && <a className="btn o" href={s.mapUrl} rel="noopener">Open in Google Maps <Up /></a>}</div>
      <div className="map" data-r=""><Img src={visit.image} alt={visit.imageAlt} sizes="100vw" />{s.mapEmbed && <iframe src={s.mapEmbed} title={`Map: ${s.name}, ${s.postal.city}`} loading="lazy" referrerPolicy="no-referrer-when-downgrade" />}</div></div></section></>;
}
