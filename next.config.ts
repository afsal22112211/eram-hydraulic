import type { NextConfig } from 'next';

const config: NextConfig = {
  poweredByHeader: false,
  serverExternalPackages: ['better-sqlite3', 'sharp'],
  // Put title/description in <head> for every crawler, not only the ones Next knows about.
  htmlLimitedBots: /.*/,
  images: {
    formats: ['image/avif', 'image/webp'],
    localPatterns: [{ pathname: '/uploads/**', search: '' }],
    minimumCacheTTL: 60 * 60 * 24 * 30,
  },
  async headers() {
    return [{
      source: '/:path*',
      headers: [
        { key: 'X-Content-Type-Options', value: 'nosniff' },
        { key: 'X-Frame-Options', value: 'DENY' },
        { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
        { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=(), payment=(), usb=()' },
        { key: 'Strict-Transport-Security', value: 'max-age=31536000' },
        { key: 'Cross-Origin-Opener-Policy', value: 'same-origin' },
      ],
    }];
  },
  async rewrites() { return [{ source: '/favicon.ico', destination: '/site-icon' }]; },
  // Old .html addresses keep working and pass their search ranking to the new ones.
  async redirects() {
    const to = (source: string, destination: string) => ({ source, destination, permanent: true });
    return [
      to('/index.html', '/'),
      ...['about', 'products', 'services', 'gallery', 'contact'].map(p => to(`/${p}.html`, `/${p}`)),
      to('/service-:slug.html', '/services/:slug'),
      to('/product-:slug.html', '/products/:slug'),
      to('/assets/img/:file', '/uploads/:file'),
    ];
  },
};
export default config;
