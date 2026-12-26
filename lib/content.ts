import 'server-only';
import { cache } from 'react';
import { db } from './db';
import { clean, DOCS, TYPES, type Data } from './schema';

export type Item = Data & { id: number; slug: string; href: string; published: boolean; updatedAt: number };
export type Media = { name: string; w: number; h: number; size: number; label: string; created_at: number };

export const getDoc = cache((key: string): Data => {
  const r = db().prepare('SELECT data FROM docs WHERE key=?').get(key) as { data: string } | undefined;
  return clean(DOCS[key].fields, r && JSON.parse(r.data));
});
export const allItems = cache((type: string): Item[] =>
  (db().prepare('SELECT * FROM items WHERE type=? ORDER BY sort, id').all(type) as any[]).map(r => ({
    ...clean(TYPES[type].fields, JSON.parse(r.data)), id: r.id, slug: r.slug, href: `${TYPES[type].path ?? ''}/${r.slug}`, published: !!r.published, updatedAt: r.updated_at,
  })));
export const getItems = (type: string) => allItems(type).filter(i => i.published);
export const mediaMap = cache(() => new Map((db().prepare('SELECT * FROM media').all() as Media[]).map(m => ['/uploads/' + m.name, m])));
export const updatedAt = (key: string) => (db().prepare('SELECT updated_at t FROM docs WHERE key=?').get(key) as { t: number } | undefined)?.t ?? Date.now();
export const findRedirect = (src: string) => (db().prepare('SELECT dest FROM redirects WHERE src=?').get(src) as { dest: string } | undefined)?.dest;
export const tel = (p: string) => 'tel:' + p.replace(/[^\d+]/g, '');
