import { Library } from '@/components/admin/media';
import { requireAdmin } from '@/lib/auth';

export default async function Media() {
  await requireAdmin();
  return <><div className="top"><div><h1>Images</h1><p>Every image on the website is stored here. Images in use cannot be deleted.</p></div></div><Library /></>;
}
