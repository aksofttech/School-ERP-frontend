import StudentLayout from '@/components/layouts/StudentLayout';
import dynamic from 'next/dynamic';
import { PageLoadingFallback } from '@/components/ui/PageLoadingFallback';

const StudentTimetable = dynamic(() => import('@/modules/student/timetable/StudentTimetable'), {
  loading: () => <PageLoadingFallback />,
});
export default function TimetablePage() {
  return (
    <StudentLayout>
      <StudentTimetable />
    </StudentLayout>
  );
}
