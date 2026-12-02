import StudentLayout from '@/components/layouts/StudentLayout';
import dynamic from 'next/dynamic';
import { PageLoadingFallback } from '@/components/ui/PageLoadingFallback';

const StudentExams = dynamic(() => import('@/modules/student/exams/StudentExams'), {
  loading: () => <PageLoadingFallback />,
});
export default function ExamsPage() {
  return (
    <StudentLayout>
      <StudentExams />
    </StudentLayout>
  );
}
