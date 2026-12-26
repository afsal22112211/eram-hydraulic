// Creates an admin user, or resets the password of an existing one:  npm run admin -- <username>
import Database from 'better-sqlite3';
import { randomBytes } from 'node:crypto';
import { mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { TABLES } from '../lib/tables.mjs';
import { hashPassword } from '../lib/password.mjs';

try { process.loadEnvFile('.env.local'); } catch {}
const dir = process.env.DATA_DIR || join(process.cwd(), 'data');
const user = (process.argv[2] || 'admin').trim().toLowerCase();
const password = randomBytes(12).toString('base64url');
mkdirSync(dir, { recursive: true });
const db = new Database(join(dir, 'site.db'));
db.pragma('busy_timeout = 5000'); db.pragma('foreign_keys = ON');
db.exec(TABLES);
db.prepare('INSERT INTO users(username,password) VALUES(?,?) ON CONFLICT(username) DO UPDATE SET password=excluded.password').run(user, await hashPassword(password));
db.prepare('DELETE FROM sessions WHERE user_id=(SELECT id FROM users WHERE username=?)').run(user);
db.prepare("DELETE FROM hits WHERE key LIKE 'login:%'").run();
console.log(`\n  Sign in at /admin\n  Username: ${user}\n  Password: ${password}\n\n  Change it under Account after signing in.\n`);
