import Gallery from '@/components/gallery';
import { Banner, Slim } from '@/components/ui';
import { getDoc, getItems, mediaMap } from '@/lib/content';
import { pageMeta } from '@/lib/seo';

export const generateMetadata = () => { const g = getDoc('gallery'); return pageMeta('/gallery', g.seo, g.hero.title, g.hero.text, g.hero.image); };

export default function Page() {
  const g = getDoc('gallery'), m = mediaMap();
  const photos = getItems('gallery').flatMap(p => { const f = m.get(p.image); return f ? [{ id: p.id, title: p.title, image: p.image, w: f.w, h: f.h, category: p.category, wide: p.wide }] : []; });
  return <><Banner hero={g.hero} crumbs={[['Home', '/'], ['Gallery', '/gallery']]} /><section className="sec cream"><Gallery photos={photos} categories={g.categories} /></section><Slim title={g.ctaTitle} /></>;
}
