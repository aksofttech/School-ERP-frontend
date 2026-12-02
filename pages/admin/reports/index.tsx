import AdminLayout from '@/components/layouts/AdminLayout';
import dynamic from 'next/dynamic';
import { PageLoadingFallback } from '@/components/ui/PageLoadingFallback';

const AdvancedBI = dynamic(() => import('@/modules/admin/reports/AdvancedBI'), {
  loading: () => <PageLoadingFallback />,
});
export default function ReportsPage() {
    return (
        <AdminLayout>
            <AdvancedBI />
        </AdminLayout>
    );
}
