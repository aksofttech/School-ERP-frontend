import AdminLayout from '@/components/layouts/AdminLayout';
import dynamic from 'next/dynamic';
import { PageLoadingFallback } from '@/components/ui/PageLoadingFallback';

const FeePayments = dynamic(() => import('@/modules/admin/fees/payments/FeePayments'), {
  loading: () => <PageLoadingFallback />,
});
export default function FeePaymentsPage() {
    return (
        <AdminLayout>
            <FeePayments />
        </AdminLayout>
    );
}
