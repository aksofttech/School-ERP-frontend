import StudentLayout from '@/components/layouts/StudentLayout';
import dynamic from 'next/dynamic';
import { PageLoadingFallback } from '@/components/ui/PageLoadingFallback';

const StudentAttendance = dynamic(() => import('@/modules/student/attendance/StudentAttendance'), {
  loading: () => <PageLoadingFallback />,
});
export default function AttendancePage() {
  return (
    <StudentLayout>
      <StudentAttendance />
    </StudentLayout>
  );
}
