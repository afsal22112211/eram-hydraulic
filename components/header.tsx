'use client';
import Image from 'next/image';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ChevronDown, Menu } from 'lucide-react';
import { useEffect, useState } from 'react';

type Sub = { title: string; href: string; image: string; summary: string };
type Nav = { label: string; href: string; menu: string };

function Drop({ items, all }: { items: Sub[]; all: { title: string; href: string } }) {
  const [on, set] = useState(0), cur = items[on] ?? items[0];
  if (!cur) return null;
  return <div className="dd"><ul>{items.map((s, i) => <li key={s.href}><Link href={s.href} className={i === on ? 'hv' : undefined} onMouseEnter={() => set(i)} onFocus={() => set(i)}>{s.title}</Link></li>)}<li><Link href={all.href}>{all.title}</Link></li></ul>
    <div className="pv">{cur.image && <Image src={cur.image} alt="" width={640} height={400} sizes="320px" />}<b>{cur.title}</b><p>{cur.summary}</p></div></div>;
}
export default function Header({ nav, menus, logo, name }: { nav: Nav[]; menus: Record<string, Sub[]>; logo?: { src: string; w: number; h: number }; name: string }) {
  const path = usePathname(), [open, setOpen] = useState(false);
  const on = (h: string) => (path === h || (h !== '/' && path.startsWith(h + '/')) ? 'on' : undefined);
  useEffect(() => setOpen(false), [path]);
  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : '';
    const esc = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    addEventListener('keydown', esc); return () => removeEventListener('keydown', esc);
  }, [open]);
  return <><header className="hd"><div className="wrap"><Link className="logo" href="/">{logo ? <Image src={logo.src} alt={name} width={logo.w} height={logo.h} sizes="140px" loading="eager" /> : <b>{name}</b>}</Link>
    <nav aria-label="Main"><ul className="nav">{nav.map(n => { const m = menus[n.menu]; return <li key={n.label}><Link href={n.href || '/'} className={on(n.href)}>{n.label}{m && <ChevronDown className="i" aria-hidden />}</Link>{m && <Drop items={m} all={{ title: `All ${n.menu}`, href: n.href }} />}</li>; })}</ul></nav>
    <button className="mb" aria-label="Menu" aria-expanded={open} onClick={() => setOpen(!open)}><Menu className="i" aria-hidden /></button></div></header>
    <nav className={open ? 'mm op' : 'mm'} aria-label="Mobile">{nav.map(n => { const m = menus[n.menu]; return m ? <details key={n.label}><summary>{n.label}</summary><Link href={n.href}>All {n.menu}</Link>{m.map(s => <Link key={s.href} href={s.href}>{s.title}</Link>)}</details> : <Link key={n.label} href={n.href || '/'} className={on(n.href)}>{n.label}</Link>; })}</nav></>;
}
