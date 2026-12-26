import { Side } from '@/components/admin/side';
import { requireAdmin } from '@/lib/auth';
import { getDoc } from '@/lib/content';
import { db } from '@/lib/db';

export default async function Panel({ children }: { children: React.ReactNode }) {
  await requireAdmin();
  const { n } = db().prepare('SELECT count(*) n FROM enquiries WHERE seen=0').get() as { n: number };
  return <div className="shell"><Side unread={n} name={getDoc('settings').name} /><main className="main">{children}</main></div>;
}
