import TeacherLayout from '@/components/layouts/TeacherLayout';
import dynamic from 'next/dynamic';
import { PageLoadingFallback } from '@/components/ui/PageLoadingFallback';

const TeacherExams = dynamic(() => import('@/modules/teacher/exams/TeacherExams'), {
  loading: () => <PageLoadingFallback />,
});
export default function ExamsPage() {
    return (
        <TeacherLayout>
            <TeacherExams />
        </TeacherLayout>
    );
}
