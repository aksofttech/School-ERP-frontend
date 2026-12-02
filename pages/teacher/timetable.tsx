import TeacherLayout from '@/components/layouts/TeacherLayout';
import dynamic from 'next/dynamic';
import { PageLoadingFallback } from '@/components/ui/PageLoadingFallback';

const TeacherTimetable = dynamic(() => import('@/modules/teacher/timetable/TeacherTimetable'), {
  loading: () => <PageLoadingFallback />,
});
export default function TimetablePage() {
  return (
    <TeacherLayout>
      <TeacherTimetable />
    </TeacherLayout>
  );
}
