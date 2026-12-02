import AdminLayout from '@/components/layouts/AdminLayout';
import dynamic from 'next/dynamic';
import { PageLoadingFallback } from '@/components/ui/PageLoadingFallback';

const TimetableOrchestration = dynamic(() => import('@/modules/admin/academic/timetable/TimetableOrchestration'), {
  loading: () => <PageLoadingFallback />,
});
export default function TimetablePage() {
    return (
        <AdminLayout title="Staff Timetable">
            <TimetableOrchestration />
        </AdminLayout>
    );
}
