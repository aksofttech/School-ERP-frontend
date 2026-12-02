import AdminLayout from '@/components/layouts/AdminLayout';
import dynamic from 'next/dynamic';
import { PageLoadingFallback } from '@/components/ui/PageLoadingFallback';

const ParentsList = dynamic(() => import('@/modules/admin/parents/list/ParentsList'), {
  loading: () => <PageLoadingFallback />,
});
export default function ParentsListPage() {
    return (
        <AdminLayout>
            <ParentsList />
        </AdminLayout>
    );
}
