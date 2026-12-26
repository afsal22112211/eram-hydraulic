import { Detail, detailMeta, type SlugProps } from '@/components/detail';

export const generateMetadata = (p: SlugProps) => detailMeta('service', p);
export default function Page(p: SlugProps) { return <Detail kind="service" params={p.params} />; }
