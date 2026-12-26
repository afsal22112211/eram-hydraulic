import { Detail, detailMeta, type SlugProps } from '@/components/detail';

export const generateMetadata = (p: SlugProps) => detailMeta('product', p);
export default function Page(p: SlugProps) { return <Detail kind="product" params={p.params} />; }
