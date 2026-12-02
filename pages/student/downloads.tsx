import StudentLayout from '@/components/layouts/StudentLayout';
import dynamic from 'next/dynamic';
import { PageLoadingFallback } from '@/components/ui/PageLoadingFallback';

const StudentDownloads = dynamic(() => import('@/modules/student/downloads/StudentDownloads'), {
  loading: () => <PageLoadingFallback />,
});
export default function DownloadsPage() {
  return (
    <StudentLayout>
      <StudentDownloads />
    </StudentLayout>
  );
}
