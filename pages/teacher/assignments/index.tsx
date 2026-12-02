import TeacherLayout from '@/components/layouts/TeacherLayout';
import dynamic from 'next/dynamic';
import { PageLoadingFallback } from '@/components/ui/PageLoadingFallback';

const TeacherAssignments = dynamic(() => import('@/modules/teacher/assignments/TeacherAssignments'), {
  loading: () => <PageLoadingFallback />,
});
export default function AssignmentsPage() {
    return (
        <TeacherLayout>
            <TeacherAssignments />
        </TeacherLayout>
    );
}
