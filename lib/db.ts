import 'server-only';
import Database from 'better-sqlite3';
import fs from 'node:fs';
import path from 'node:path';
import { TABLES } from './tables.mjs';

const root = process.cwd();
export const DATA = process.env.DATA_DIR || path.join(/*turbopackIgnore: true*/ root, 'data');
export const UPLOADS = path.join(/*turbopackIgnore: true*/ DATA, 'uploads');

const g = globalThis as unknown as { _db?: Database.Database };

export function db() {
  if (g._db) return g._db;
  fs.mkdirSync(UPLOADS, { recursive: true });
  const d = new Database(path.join(/*turbopackIgnore: true*/ DATA, 'site.db'));
  d.pragma('journal_mode = WAL'); d.pragma('busy_timeout = 5000'); d.pragma('foreign_keys = ON');
  d.exec(TABLES);
  d.transaction(() => { if (!d.prepare('SELECT 1 FROM docs LIMIT 1').get()) seed(d); }).immediate();
  return (g._db = d);
}

/** First run only: load the original website's text and pictures. */
function seed(d: Database.Database) {
  const dir = path.join(/*turbopackIgnore: true*/ root, 'seed'), now = Date.now();
  const { docs, items } = JSON.parse(fs.readFileSync(path.join(/*turbopackIgnore: true*/ dir, 'content.json'), 'utf8'));
  const media = JSON.parse(fs.readFileSync(path.join(/*turbopackIgnore: true*/ dir, 'media.json'), 'utf8'));
  const D = d.prepare('INSERT INTO docs VALUES(?,?,?)'), M = d.prepare('INSERT OR IGNORE INTO media VALUES(?,?,?,?,?,?)');
  const I = d.prepare('INSERT INTO items(type,slug,sort,data,updated_at) VALUES(?,?,?,?,?)');
  for (const k in docs) D.run(k, JSON.stringify(docs[k]), now);
  for (const i of items) I.run(i.type, i.slug, i.sort, JSON.stringify(i.data), now);
  for (const n in media) {
    fs.copyFileSync(path.join(/*turbopackIgnore: true*/ dir, 'uploads', n), path.join(/*turbopackIgnore: true*/ UPLOADS, n));
    M.run(n, media[n].w, media[n].h, media[n].size, '', now);
  }
}

/** Counts attempts in a time window. Returns false once the limit is reached. */
export function allow(key: string, limit: number, minutes: number) {
  const d = db(), now = Date.now();
  d.prepare('DELETE FROM hits WHERE at < ?').run(now - 86400_000);
  const { n } = d.prepare('SELECT count(*) n FROM hits WHERE key=? AND at>?').get(key, now - minutes * 60_000) as { n: number };
  if (n >= limit) return false;
  d.prepare('INSERT INTO hits VALUES(?,?)').run(key, now);
  return true;
}
