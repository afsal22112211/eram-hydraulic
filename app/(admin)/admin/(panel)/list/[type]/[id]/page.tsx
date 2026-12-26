import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Editor } from '@/components/admin/editor';
import { requireAdmin } from '@/lib/auth';
import { allItems } from '@/lib/content';
import { getRefs } from '@/lib/refs';
import { clean, TYPES } from '@/lib/schema';

export default async function EditItem({ params }: { params: Promise<{ type: string; id: string }> }) {
  await requireAdmin();
  const { type, id } = await params; if (!Object.hasOwn(TYPES, type)) notFound();
  const t = TYPES[type], row = allItems(type).find(i => String(i.id) === id); if (!row && id !== 'new') notFound();
  const refs = getRefs(), initial = clean(t.fields, row ?? { icon: 'cog', category: refs.category[0]?.value });
  return <><div className="top"><div><Link href={`/admin/list/${type}`}>← {t.title}</Link><h1>{row ? row.title : `Add ${t.one}`}</h1></div>{row?.published && t.path && <a className="b" href={row.href} target="_blank" rel="noopener">View page</a>}</div>
    <Editor key={id} item={{ type, id: row?.id ?? null, slug: row?.slug ?? '', published: row?.published ?? true, path: t.path }} fields={t.fields} initial={initial} refs={refs} /></>;
}
