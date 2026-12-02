import SuperAdminLayout from '@/components/layouts/SuperAdminLayout';
import dynamic from 'next/dynamic';
import { PageLoadingFallback } from '@/components/ui/PageLoadingFallback';

const SchoolRegistry = dynamic(() => import('@/modules/super-admin/schools/SchoolRegistry'), {
  loading: () => <PageLoadingFallback />,
});
export default function SchoolsPage() {
  return (
    <SuperAdminLayout>
      <SchoolRegistry />
    </SuperAdminLayout>
  );
}
