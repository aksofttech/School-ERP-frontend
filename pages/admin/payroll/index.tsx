import AdminLayout from '@/components/layouts/AdminLayout';
import dynamic from 'next/dynamic';
import { PageLoadingFallback } from '@/components/ui/PageLoadingFallback';

const PayrollDashboard = dynamic(() => import('@/modules/admin/payroll/dashboard/PayrollDashboard'), {
  loading: () => <PageLoadingFallback />,
});
export default function PayrollPage() {
    return (
        <AdminLayout>
            <PayrollDashboard />
        </AdminLayout>
    );
}
