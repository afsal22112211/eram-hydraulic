import type { MetadataRoute } from 'next';
import { getDoc, mediaMap } from '@/lib/content';

export const dynamic = 'force-dynamic';
export default function manifest(): MetadataRoute.Manifest {
  const s = getDoc('settings'), m = mediaMap().get(s.icon);
  return { name: s.name, short_name: s.name, start_url: '/', display: 'browser', background_color: '#ffffff', theme_color: '#ffffff', icons: m ? [{ src: s.icon, sizes: `${m.w}x${m.h}` }] : [] };
}
