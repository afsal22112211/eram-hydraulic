import { EnquiryTools } from '@/components/admin/forms';
import { requireAdmin } from '@/lib/auth';
import { db } from '@/lib/db';

export default async function Enquiries() {
  await requireAdmin();
  const rows = db().prepare('SELECT * FROM enquiries ORDER BY created_at DESC LIMIT 500').all() as { id: number; name: string; email: string; phone: string; company: string; type: string; message: string; seen: number; created_at: number }[];
  return <><div className="top"><h1>Enquiries</h1>{rows.length > 0 && <a className="b" href="/api/admin/enquiries" download>Download as CSV</a>}</div>
    {rows.length === 0 && <p className="empty">Messages sent from the contact page appear here.</p>}
    {rows.map(e => <article key={e.id} className={e.seen ? 'card enq' : 'card enq new'}><h2>{e.name}{e.type && <span className="tag off">{e.type}</span>}</h2><p className="meta">{new Date(e.created_at).toLocaleString('en-GB', { timeZone: 'Asia/Riyadh', dateStyle: 'medium', timeStyle: 'short' })}{e.company && `, ${e.company}`}{e.phone && `, ${e.phone}`}</p><p className="m">{e.message}</p><div className="acts"><a className="b s" href={`mailto:${encodeURIComponent(e.email).replace("%40", "@")}`}>Reply to {e.email}</a><EnquiryTools id={e.id} seen={!!e.seen} /></div></article>)}</>;
}
