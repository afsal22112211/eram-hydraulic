import { NextResponse, type NextRequest } from 'next/server';

export function proxy(req: NextRequest) {
  const nonce = Buffer.from(crypto.randomUUID()).toString('base64');
  const dev = process.env.NODE_ENV === 'development';
  const https = (req.headers.get('x-forwarded-proto') ?? req.nextUrl.protocol).startsWith('https');
  const ga = 'https://*.google-analytics.com https://*.googletagmanager.com';
  const csp = [
    "default-src 'self'",
    `script-src 'self' 'nonce-${nonce}' 'strict-dynamic'${dev ? " 'unsafe-eval'" : ''}`,
    "style-src 'self' 'unsafe-inline'",
    `img-src 'self' blob: data: ${ga}`,
    "font-src 'self'",
    `connect-src 'self' ${ga}${dev ? ' ws:' : ''}`,
    'frame-src https://www.google.com',
    "object-src 'none'", "base-uri 'self'", "form-action 'self'", "frame-ancestors 'none'",
    ...(https ? ['upgrade-insecure-requests'] : []),
  ].join('; ');
  const headers = new Headers(req.headers);
  headers.set('x-nonce', nonce);
  headers.set('Content-Security-Policy', csp);
  const res = NextResponse.next({ request: { headers } });
  res.headers.set('Content-Security-Policy', csp);
  if (req.nextUrl.pathname.startsWith('/admin')) {
    res.headers.set('X-Robots-Tag', 'noindex, nofollow');
    res.headers.set('Cache-Control', 'no-store');
  }
  return res;
}
export const config = { matcher: ['/((?!api/|_next/|uploads/|robots.txt|sitemap.xml|manifest.webmanifest).*)'] };
