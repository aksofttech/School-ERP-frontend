import StudentLayout from '@/components/layouts/StudentLayout';
import dynamic from 'next/dynamic';
import { PageLoadingFallback } from '@/components/ui/PageLoadingFallback';

const StudentFees = dynamic(() => import('@/modules/student/fees/StudentFees'), {
  loading: () => <PageLoadingFallback />,
});
export default function FeesPage() {
  return (
    <StudentLayout>
      <StudentFees />
    </StudentLayout>
  );
}
