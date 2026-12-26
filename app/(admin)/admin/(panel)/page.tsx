import Link from 'next/link';
import { requireAdmin } from '@/lib/auth';
import { allItems, getDoc } from '@/lib/content';
import { db } from '@/lib/db';

export default async function Overview() {
  await requireAdmin();
  const n = (q: string) => (db().prepare(q).get() as { n: number }).n, seo = getDoc('seo');
  const todo = [
    !seo.indexing && 'Search engines are told not to list this website.',
    !seo.googleVerification && 'Google Search Console is not connected.',
    ...['service', 'product'].flatMap(allItems).filter(i => i.published && !i.seo.description).map(i => `"${i.title}" has no search description.`),
    ...['service', 'product'].flatMap(allItems).filter(i => i.published && !i.image).map(i => `"${i.title}" has no image.`),
  ].filter(Boolean) as string[];
  const recent = db().prepare('SELECT id,name,type,created_at FROM enquiries ORDER BY created_at DESC LIMIT 5').all() as { id: number; name: string; type: string; created_at: number }[];
  return <><div className="top"><h1>Overview</h1></div><div className="stats">
    <Link href="/admin/enquiries"><b>{n('SELECT count(*) n FROM enquiries WHERE seen=0')}</b><span>New enquiries</span></Link><Link href="/admin/list/service"><b>{allItems('service').length}</b><span>Services</span></Link><Link href="/admin/list/product"><b>{allItems('product').length}</b><span>Products</span></Link><Link href="/admin/list/gallery"><b>{allItems('gallery').length}</b><span>Gallery photos</span></Link><Link href="/admin/media"><b>{n('SELECT count(*) n FROM media')}</b><span>Images</span></Link></div>
    <section className="card"><h2>Latest enquiries</h2>{recent.length ? <ul style={{ marginTop: 10 }}>{recent.map(e => <li key={e.id}><Link href="/admin/enquiries">{e.name}</Link> {e.type && `- ${e.type}`}, {new Date(e.created_at).toLocaleDateString('en-GB')}</li>)}</ul> : <p style={{ marginTop: 10 }}>No enquiries yet.</p>}</section>
    {todo.length > 0 && <section className="card"><h2>SEO to-do</h2><ul style={{ marginTop: 10 }}>{todo.map(t => <li key={t}>{t}</li>)}</ul></section>}</>;
}
