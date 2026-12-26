import 'server-only';
import { createHash, randomBytes } from 'node:crypto';
import { cookies, headers } from 'next/headers';
import { redirect } from 'next/navigation';
import { cache } from 'react';
import { db } from './db';

const COOKIE = 'eram_admin', HOURS = 12;
const sha = (s: string) => createHash('sha256').update(s).digest('hex');

export async function clientIp() {
  // The last address is the one added by our own reverse proxy; earlier ones can be faked by the visitor.
  return (await headers()).get('x-forwarded-for')?.split(',').pop()?.trim() || 'unknown';
}
export async function startSession(userId: number) {
  const token = randomBytes(32).toString('base64url'), d = db();
  d.prepare('DELETE FROM sessions WHERE expires_at < ?').run(Date.now());
  d.prepare('INSERT INTO sessions VALUES(?,?,?)').run(sha(token), userId, Date.now() + HOURS * 3600_000);
  const https = (await headers()).get('x-forwarded-proto')?.startsWith('https') ?? false;
  (await cookies()).set(COOKIE, token, { httpOnly: true, sameSite: 'strict', secure: https, path: '/', maxAge: HOURS * 3600 });
}
export async function endSession() {
  const c = await cookies(), t = c.get(COOKIE)?.value;
  if (t) db().prepare('DELETE FROM sessions WHERE token=?').run(sha(t));
  c.delete(COOKIE);
}
export const currentUser = cache(async () => {
  const t = (await cookies()).get(COOKIE)?.value;
  if (!t) return null;
  return (db().prepare('SELECT u.id, u.username FROM sessions s JOIN users u ON u.id=s.user_id WHERE s.token=? AND s.expires_at>?').get(sha(t), Date.now()) as { id: number; username: string } | undefined) ?? null;
});
export async function requireAdmin() {
  return (await currentUser()) ?? redirect('/admin/login');
}
