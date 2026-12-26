import { notFound } from 'next/navigation';
import { Editor } from '@/components/admin/editor';
import { requireAdmin } from '@/lib/auth';
import { getDoc } from '@/lib/content';
import { getRefs } from '@/lib/refs';
import { DOCS } from '@/lib/schema';

export default async function Edit({ params }: { params: Promise<{ key: string }> }) {
  await requireAdmin();
  const { key } = await params; if (!Object.hasOwn(DOCS, key)) notFound();
  const d = DOCS[key];
  return <><div className="top"><h1>{d.title}</h1>{d.path && <a className="b" href={d.path} target="_blank" rel="noopener">View page</a>}</div><Editor key={key} docKey={key} fields={d.fields} initial={getDoc(key)} refs={getRefs()} /></>;
}
