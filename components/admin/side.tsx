'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { logout } from '@/lib/actions';
import { DOCS, TYPES } from '@/lib/schema';

export function Side({ unread, name }: { unread: number; name: string }) {
  const path = usePathname();
  const L = (h: string, t: string, n = 0) => <Link key={h} href={h} className={path === h || (h !== '/admin' && path.startsWith(h + '/')) ? 'on' : undefined}>{t}{n > 0 && <i>{n}</i>}</Link>;
  const docs = Object.entries(DOCS), doc = ([k, v]: (typeof docs)[number]) => L('/admin/edit/' + k, v.title);
  return <nav className="sb" aria-label="Admin"><b>{name}</b>{L('/admin', 'Overview')}{L('/admin/enquiries', 'Enquiries', unread)}
    <small>Content</small>{Object.entries(TYPES).map(([k, v]) => L('/admin/list/' + k, v.title))}{L('/admin/media', 'Images')}
    <small>Pages</small>{docs.filter(([, v]) => v.path).map(doc)}<small>Whole website</small>{docs.filter(([, v]) => !v.path).map(doc)}
    <div className="bot">{L('/admin/account', 'Account')}<a href="/" target="_blank" rel="noopener">View website</a><form action={logout}><button>Sign out</button></form></div></nav>;
}
