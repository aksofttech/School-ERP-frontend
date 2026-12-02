import AdminLayout from '@/components/layouts/AdminLayout';
import dynamic from 'next/dynamic';
import { PageLoadingFallback } from '@/components/ui/PageLoadingFallback';

const AcademicYearConfig = dynamic(() => import('@/modules/admin/settings/AcademicYearConfig'), {
  loading: () => <PageLoadingFallback />,
});
export default function AcademicYearPage() {
    return (
        <AdminLayout>
            <AcademicYearConfig />
        </AdminLayout>
    );
}
