import TeacherLayout from '@/components/layouts/TeacherLayout';
import dynamic from 'next/dynamic';
import { PageLoadingFallback } from '@/components/ui/PageLoadingFallback';

const TeacherMessages = dynamic(() => import('@/modules/teacher/messages/TeacherMessages'), {
  loading: () => <PageLoadingFallback />,
});
export default function MessagesPage() {
  return (
    <TeacherLayout>
      <TeacherMessages />
    </TeacherLayout>
  );
}
