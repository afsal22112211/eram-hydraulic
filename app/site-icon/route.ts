import { getDoc } from '@/lib/content';

export const dynamic = 'force-dynamic';
/** Answers /favicon.ico with the icon chosen in the admin panel. */
export function GET() {
  const icon = getDoc('settings').icon;
  return icon ? new Response(null, { status: 302, headers: { Location: icon, 'Cache-Control': 'public, max-age=3600' } }) : new Response(null, { status: 404 });
}
