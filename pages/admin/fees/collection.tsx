import AdminLayout from '@/components/layouts/AdminLayout';
import dynamic from 'next/dynamic';
import { PageLoadingFallback } from '@/components/ui/PageLoadingFallback';

const FeeCollection = dynamic(() => import('@/modules/admin/fees/collection/FeeCollection'), {
  loading: () => <PageLoadingFallback />,
});
export default function FeeCollectionPage() {
    return (
        <AdminLayout>
            <FeeCollection />
        </AdminLayout>
    );
}
