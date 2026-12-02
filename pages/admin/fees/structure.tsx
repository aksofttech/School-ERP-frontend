import AdminLayout from '@/components/layouts/AdminLayout';
import dynamic from 'next/dynamic';
import { PageLoadingFallback } from '@/components/ui/PageLoadingFallback';

const FeeStructure = dynamic(() => import('@/modules/admin/fees/structure/FeeStructure'), {
  loading: () => <PageLoadingFallback />,
});
export default function FeeStructurePage() {
    return (
        <AdminLayout>
            <FeeStructure />
        </AdminLayout>
    );
}
