import { currentUser } from '@/lib/auth';
import { db } from '@/lib/db';

const COLS = ['created_at', 'name', 'email', 'phone', 'company', 'type', 'message'];
// A leading = + - @ would run as a formula in Excel, so it is quoted.
const cell = (v: unknown) => `"${String(v ?? '').replace(/^([=+\-@\t\r])/, "'$1").replace(/"/g, '""')}"`;

export async function GET() {
  if (!(await currentUser())) return new Response('Please sign in again.', { status: 401 });
  const rows = db().prepare('SELECT * FROM enquiries ORDER BY created_at DESC').all() as Record<string, any>[];
  const csv = [COLS.join(','), ...rows.map(r => COLS.map(c => cell(c === 'created_at' ? new Date(r[c]).toISOString() : r[c])).join(','))].join('\r\n');
  return new Response('\ufeff' + csv, { headers: { 'Content-Type': 'text/csv; charset=utf-8', 'Content-Disposition': 'attachment; filename="enquiries.csv"', 'Cache-Control': 'no-store' } });
}
