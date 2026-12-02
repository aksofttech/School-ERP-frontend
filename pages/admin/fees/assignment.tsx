import AdminLayout from '@/components/layouts/AdminLayout';
import dynamic from 'next/dynamic';
import { PageLoadingFallback } from '@/components/ui/PageLoadingFallback';

const FeeAssignment = dynamic(() => import('@/modules/admin/fees/assignment/FeeAssignment'), {
  loading: () => <PageLoadingFallback />,
});
export default function FeeAssignmentPage() {
    return (
        <AdminLayout>
            <FeeAssignment />
        </AdminLayout>
    );
}
