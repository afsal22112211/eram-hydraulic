import { PasswordForm } from '@/components/admin/forms';
import { requireAdmin } from '@/lib/auth';

export default async function Account() {
  const me = await requireAdmin();
  return <><div className="top"><div><h1>Account</h1><p>Signed in as {me.username}</p></div></div><PasswordForm /></>;
}
