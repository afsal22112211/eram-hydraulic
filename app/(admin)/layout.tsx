import '../admin.css';
import type { Metadata } from 'next';
import localFont from 'next/font/local';

export const dynamic = 'force-dynamic';
export const metadata: Metadata = { title: 'Website admin', robots: { index: false, follow: false } };
const body = localFont({ src: '../fonts/dm-sans.woff2', weight: '100 1000', variable: '--f-body', display: 'swap' });

export default function Layout({ children }: { children: React.ReactNode }) {
  return <html lang="en" className={body.variable}><body>{children}</body></html>;
}
