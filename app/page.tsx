import { redirect } from 'next/navigation';
import { getAdminUser } from '@/app/lib/auth';
import { Dashboard } from './Dashboard';

export const dynamic = 'force-dynamic';

export default async function HomePage() {
  const admin = await getAdminUser();
  if (!admin) redirect('/login');

  return <Dashboard adminEmail={admin.email ?? ''} />;
}
