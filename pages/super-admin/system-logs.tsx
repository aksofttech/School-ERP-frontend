import SuperAdminLayout from '@/components/layouts/SuperAdminLayout';
import dynamic from 'next/dynamic';
import { PageLoadingFallback } from '@/components/ui/PageLoadingFallback';

const SystemHealth = dynamic(() => import('@/modules/super-admin/system/SystemHealth'), {
  loading: () => <PageLoadingFallback />,
});
export default function SystemLogsPage() {
  return (
    <SuperAdminLayout>
      <SystemHealth />
    </SuperAdminLayout>
  );
}
