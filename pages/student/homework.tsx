import StudentLayout from '@/components/layouts/StudentLayout';
import dynamic from 'next/dynamic';
import { PageLoadingFallback } from '@/components/ui/PageLoadingFallback';

const StudentHomework = dynamic(() => import('@/modules/student/homework/StudentHomework'), {
  loading: () => <PageLoadingFallback />,
});
export default function HomeworkPage() {
  return (
    <StudentLayout>
      <StudentHomework />
    </StudentLayout>
  );
}
