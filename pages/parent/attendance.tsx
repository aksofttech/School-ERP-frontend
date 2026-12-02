import ParentLayout from '@/components/layouts/ParentLayout';
import dynamic from 'next/dynamic';
import { PageLoadingFallback } from '@/components/ui/PageLoadingFallback';

const ParentAttendance = dynamic(() => import('@/modules/parent/attendance/ParentAttendance'), {
  loading: () => <PageLoadingFallback />,
});
export default function AttendancePage() {
  return (
    <ParentLayout>
      <ParentAttendance />
    </ParentLayout>
  );
}
