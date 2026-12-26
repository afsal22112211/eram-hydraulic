import { randomBytes } from 'node:crypto';
import fs from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';
import { currentUser } from '@/lib/auth';
import { db, UPLOADS } from '@/lib/db';
import { slugify } from '@/lib/schema';

const MAX = 15 * 1024 * 1024;
const fail = (error: string, status = 400) => Response.json({ error }, { status });

export async function GET() {
  if (!(await currentUser())) return fail('Please sign in again.', 401);
  return Response.json(db().prepare('SELECT * FROM media ORDER BY created_at DESC, name').all(), { headers: { 'Cache-Control': 'no-store' } });
}

export async function POST(req: Request) {
  if (!(await currentUser())) return fail('Please sign in again.', 401);
  // Reject uploads started from another website.
  const origin = req.headers.get('origin'), host = req.headers.get('x-forwarded-host') ?? req.headers.get('host');
  if (!origin || URL.parse(origin)?.host !== host) return fail('Blocked.', 403);
  const len = Number(req.headers.get('content-length'));
  if (!len || len > MAX + 10_000) return fail('Images can be up to 15 MB.', 413);
  const file = (await req.formData().catch(() => null))?.get('file');
  if (!(file instanceof File) || file.size > MAX) return fail('Choose an image up to 15 MB.');
  try {
    // Decode and re-encode, so only real picture data is stored: no scripts, no location data from phones.
    const img = sharp(Buffer.from(await file.arrayBuffer()), { limitInputPixels: 60_000_000 }), meta = await img.metadata();
    if (!['jpeg', 'png', 'webp', 'avif', 'heif', 'gif'].includes(meta.format ?? '')) return fail('Use a JPG, PNG, WebP, AVIF or GIF image.');
    const out = await img.rotate().resize(2400, 2400, { fit: 'inside', withoutEnlargement: true }).webp({ quality: 84 }).toBuffer({ resolveWithObject: true });
    const label = file.name.replace(/\.[^.]*$/, '').slice(0, 100), name = `${slugify(label).slice(0, 50) || 'image'}-${randomBytes(4).toString('hex')}.webp`;
    db();
    await fs.writeFile(path.join(/*turbopackIgnore: true*/ UPLOADS, name), out.data, { flag: 'wx' });
    const row = { name, w: out.info.width, h: out.info.height, size: out.info.size, label, created_at: Date.now() };
    db().prepare('INSERT INTO media VALUES(@name,@w,@h,@size,@label,@created_at)').run(row);
    return Response.json(row);
  } catch (e) { console.error('Upload failed:', e); return fail('This file could not be read as an image.'); }
}
