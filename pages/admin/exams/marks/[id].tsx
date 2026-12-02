import AdminLayout from '@/components/layouts/AdminLayout';
import dynamic from 'next/dynamic';
import { PageLoadingFallback } from '@/components/ui/PageLoadingFallback';

const MarksEntry = dynamic(() => import('@/modules/admin/exams/marks/MarksEntry'), {
  loading: () => <PageLoadingFallback />,
});
export default function MarksEntryPage() {
    return (
        <AdminLayout>
            <MarksEntry />
        </AdminLayout>
    );
}
