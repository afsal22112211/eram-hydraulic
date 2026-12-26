import 'server-only';
import { allItems, getDoc } from './content';
import type { Data } from './schema';

export const getRefs = () => ({
  service: allItems('service').map(i => ({ value: i.slug, label: i.title })),
  category: getDoc('gallery').categories.map((c: Data) => ({ value: c.id, label: c.label })) as { value: string; label: string }[],
});
