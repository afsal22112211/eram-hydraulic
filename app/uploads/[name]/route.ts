import fs from 'node:fs/promises';
import path from 'node:path';
import { db, UPLOADS } from '@/lib/db';

const TYPES: Record<string, string> = { jpg: 'image/jpeg', png: 'image/png', webp: 'image/webp' };

export async function GET(_: Request, { params }: { params: Promise<{ name: string }> }) {
  const { name } = await params, m = /^[a-zA-Z0-9_-]+\.(jpg|png|webp)$/.exec(name);
  if (!m) return new Response('Not found', { status: 404 });
  db(); // makes sure the starter images exist on first run
  try {
    const file = await fs.readFile(path.join(/*turbopackIgnore: true*/ UPLOADS, name));
    return new Response(new Uint8Array(file), { headers: { 'Content-Type': TYPES[m[1]], 'Cache-Control': 'public, max-age=31536000, immutable', 'Content-Security-Policy': "default-src 'none'; sandbox" } });
  } catch { return new Response('Not found', { status: 404 }); }
}
