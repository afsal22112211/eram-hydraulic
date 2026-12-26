import Link from 'next/link';
import { notFound } from 'next/navigation';
import { RowTools } from '@/components/admin/forms';
import { Img } from '@/components/ui';
import { requireAdmin } from '@/lib/auth';
import { allItems } from '@/lib/content';
import { TYPES } from '@/lib/schema';

export default async function List({ params }: { params: Promise<{ type: string }> }) {
  await requireAdmin();
  const { type } = await params; if (!Object.hasOwn(TYPES, type)) notFound();
  const t = TYPES[type], items = allItems(type);
  return <><div className="top"><h1>{t.title}</h1><Link className="b p" href={`/admin/list/${type}/new`}>Add {t.one}</Link></div>
    {items.length ? <table className="tb"><tbody>{items.map((i, n) => <tr key={i.id}><td className="hide" style={{ width: 96 }}><Img src={i.image} sizes="96px" /></td><td><Link href={`/admin/list/${type}/${i.id}`}>{i.title}</Link><small>{t.path ? i.href : i.category}</small></td><td className="hide"><span className={i.published ? 'tag' : 'tag off'}>{i.published ? 'Visible' : 'Hidden'}</span></td><td><RowTools id={i.id} name={i.title} published={i.published} first={n === 0} last={n === items.length - 1} /></td></tr>)}</tbody></table> : <p className="empty">Nothing here yet.</p>}</>;
}
