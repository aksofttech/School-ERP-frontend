import TeacherLayout from '@/components/layouts/TeacherLayout';
import dynamic from 'next/dynamic';
import { PageLoadingFallback } from '@/components/ui/PageLoadingFallback';

const TeacherGrades = dynamic(() => import('@/modules/teacher/grades/TeacherGrades'), {
  loading: () => <PageLoadingFallback />,
});
export default function GradesPage() {
    return (
        <TeacherLayout>
            <TeacherGrades />
        </TeacherLayout>
    );
}
