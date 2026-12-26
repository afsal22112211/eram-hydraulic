'use server';
import fs from 'node:fs/promises';
import path from 'node:path';
import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import { clientIp, endSession, requireAdmin, startSession } from './auth';
import { allow, db, UPLOADS } from './db';
import { checkPassword, hashPassword } from './password.mjs';
import { clean, DOCS, slugify, TYPES } from './schema';

type Result = { ok?: string; error?: string; id?: number; slug?: string };
const own = (o: object, k: unknown): k is string => typeof k === 'string' && Object.hasOwn(o, k);
const DUMMY = hashPassword('not-a-real-password');

export async function login(_: Result, form: FormData): Promise<Result> {
  const ip = 'login:ip:' + (await clientIp()), username = String(form.get('username') ?? '').trim().toLowerCase().slice(0, 60), pw = String(form.get('password') ?? '').slice(0, 200);
  if (!allow(ip, 10, 15) || !allow('login:user:' + username, 30, 15)) return { error: 'Too many attempts. Wait 15 minutes and try again.' };
  const u = db().prepare('SELECT * FROM users WHERE username=?').get(username) as { id: number; password: string } | undefined;
  // Always do the same work, so timing does not reveal which usernames exist.
  const good = await checkPassword(pw, u?.password ?? (await DUMMY));
  if (!u || !good) return { error: 'Wrong username or password.' };
  db().prepare('DELETE FROM hits WHERE key IN (?,?)').run(ip, 'login:user:' + username);
  await startSession(u.id);
  redirect('/admin');
}
export async function logout() { await endSession(); redirect('/admin/login'); }

export async function changePassword(_: Result, form: FormData): Promise<Result> {
  const me = await requireAdmin(), next = String(form.get('next') ?? '');
  if (!allow('pw:' + me.id, 10, 15)) return { error: 'Too many attempts. Wait 15 minutes and try again.' };
  if (next.length < 10 || next.length > 200) return { error: 'Use at least 10 characters.' };
  if (next !== form.get('again')) return { error: 'The new passwords do not match.' };
  const u = db().prepare('SELECT password FROM users WHERE id=?').get(me.id) as { password: string };
  if (!(await checkPassword(String(form.get('current') ?? '').slice(0, 200), u.password))) return { error: 'The current password is wrong.' };
  db().prepare('UPDATE users SET password=? WHERE id=?').run(await hashPassword(next), me.id);
  db().prepare('DELETE FROM sessions WHERE user_id=?').run(me.id);
  await startSession(me.id);
  return { ok: 'Password changed. Other devices are signed out.' };
}

export async function saveDoc(key: string, input: unknown): Promise<Result> {
  await requireAdmin();
  if (!own(DOCS, key)) return { error: 'Unknown page.' };
  const data = clean(DOCS[key].fields, input);
  if (key === 'seo') {
    try { const u = new URL(data.siteUrl); if (!/^https?:$/.test(u.protocol)) throw 0; data.siteUrl = u.origin; } catch { return { error: 'Website address must look like https://www.example.com' }; }
    if (data.gaId && !/^G-[A-Z0-9]+$/.test(data.gaId)) return { error: 'The Google Analytics ID must look like G-XXXXXXXXXX' };
  }
  if (key === 'settings') {
    if (!data.name) return { error: 'Company name is required.' };
    if (data.mapEmbed && !data.mapEmbed.startsWith('https://www.google.com/maps')) return { error: 'The map embed address must start with https://www.google.com/maps' };
  }
  db().prepare('INSERT INTO docs VALUES(?,?,?) ON CONFLICT(key) DO UPDATE SET data=excluded.data, updated_at=excluded.updated_at').run(key, JSON.stringify(data), Date.now());
  revalidatePath('/', 'layout');
  return { ok: 'Saved. The website is updated.' };
}

export async function saveItem(type: string, id: number | null, slugIn: string, published: boolean, input: unknown): Promise<Result> {
  await requireAdmin();
  if (!own(TYPES, type)) return { error: 'Unknown type.' };
  const t = TYPES[type], data = clean(t.fields, input), d = db(), now = Date.now();
  if (!data.title) return { error: 'A name is required.' };
  if (type === 'gallery' && !data.image) return { error: 'Choose a photo.' };
  const slug = t.path ? slugify(String(slugIn || data.title)) : '';
  if (t.path && !slug) return { error: 'The web address needs letters or numbers.' };
  if (slug && d.prepare('SELECT 1 FROM items WHERE type=? AND slug=? AND id<>?').get(type, slug, id ?? 0)) return { error: 'Another page already uses this web address.' };
  const json = JSON.stringify(data), pub = published === true ? 1 : 0;
  if (id == null) {
    const { s } = d.prepare('SELECT coalesce(max(sort),-1)+1 s FROM items WHERE type=?').get(type) as { s: number };
    id = Number(d.prepare('INSERT INTO items(type,slug,sort,published,data,updated_at) VALUES(?,?,?,?,?,?)').run(type, slug, s, pub, json, now).lastInsertRowid);
  } else {
    const old = d.prepare('SELECT slug FROM items WHERE id=? AND type=?').get(id, type) as { slug: string } | undefined;
    if (!old) return { error: 'This entry no longer exists.' };
    d.transaction(() => {
      d.prepare('UPDATE items SET slug=?,published=?,data=?,updated_at=? WHERE id=?').run(slug, pub, json, now, id);
      if (old.slug !== slug) {
        const a = `${t.path}/${old.slug}`, b = `${t.path}/${slug}`;
        d.prepare('UPDATE redirects SET dest=? WHERE dest=?').run(b, a);
        d.prepare('INSERT INTO redirects VALUES(?,?) ON CONFLICT(src) DO UPDATE SET dest=excluded.dest').run(a, b);
      }
    })();
  }
  if (slug) d.prepare('DELETE FROM redirects WHERE src=?').run(`${t.path}/${slug}`);
  revalidatePath('/', 'layout');
  return { ok: 'Saved. The website is updated.', id, slug };
}
export async function deleteItem(id: number) {
  await requireAdmin();
  db().prepare('DELETE FROM items WHERE id=?').run(Number(id));
  revalidatePath('/', 'layout');
}
export async function togglePublished(id: number) {
  await requireAdmin();
  db().prepare('UPDATE items SET published=1-published, updated_at=? WHERE id=?').run(Date.now(), Number(id));
  revalidatePath('/', 'layout');
}
export async function moveItem(id: number, by: number) {
  await requireAdmin();
  const d = db(), row = d.prepare('SELECT type FROM items WHERE id=?').get(Number(id)) as { type: string } | undefined;
  if (!row) return;
  const ids = (d.prepare('SELECT id FROM items WHERE type=? ORDER BY sort,id').all(row.type) as { id: number }[]).map(r => r.id);
  const i = ids.indexOf(Number(id)), j = i + (by < 0 ? -1 : 1);
  if (j < 0 || j >= ids.length) return;
  [ids[i], ids[j]] = [ids[j], ids[i]];
  const up = d.prepare('UPDATE items SET sort=? WHERE id=?');
  d.transaction(() => ids.forEach((x, n) => up.run(n, x)))();
  revalidatePath('/', 'layout');
}

export async function deleteMedia(name: string): Promise<Result> {
  await requireAdmin();
  const d = db();
  if (typeof name !== 'string' || !d.prepare('SELECT 1 FROM media WHERE name=?').get(name)) return { error: 'Image not found.' };
  const q = `"/uploads/${name}"`;
  if (d.prepare('SELECT 1 FROM docs WHERE instr(data,?) UNION SELECT 1 FROM items WHERE instr(data,?)').get(q, q)) return { error: 'This image is used on the website. Replace it there first.' };
  d.prepare('DELETE FROM media WHERE name=?').run(name);
  await fs.rm(path.join(/*turbopackIgnore: true*/ UPLOADS, name), { force: true });
  return { ok: 'Deleted.' };
}

export async function markEnquiry(id: number, seen: boolean) {
  await requireAdmin();
  db().prepare('UPDATE enquiries SET seen=? WHERE id=?').run(seen ? 1 : 0, Number(id));
  revalidatePath('/admin', 'layout');
}
export async function deleteEnquiry(id: number) {
  await requireAdmin();
  db().prepare('DELETE FROM enquiries WHERE id=?').run(Number(id));
  revalidatePath('/admin', 'layout');
}
