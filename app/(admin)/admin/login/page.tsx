import { redirect } from 'next/navigation';
import { LoginForm } from '@/components/admin/forms';
import { currentUser } from '@/lib/auth';
import { getDoc } from '@/lib/content';
import { db } from '@/lib/db';

export default async function Login() {
  if (await currentUser()) redirect('/admin');
  const s = getDoc('settings'), ready = !!db().prepare('SELECT 1 FROM users LIMIT 1').get();
  // eslint-disable-next-line @next/next/no-img-element
  return <main className="login"><LoginForm ready={ready}>{s.logo ? <img src={s.logo} alt={s.name} /> : <b>{s.name}</b>}</LoginForm></main>;
}
