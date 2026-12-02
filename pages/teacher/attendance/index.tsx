import TeacherLayout from '@/components/layouts/TeacherLayout';
import dynamic from 'next/dynamic';
import { PageLoadingFallback } from '@/components/ui/PageLoadingFallback';

const TeacherAttendance = dynamic(() => import('@/modules/teacher/attendance/TeacherAttendance'), {
  loading: () => <PageLoadingFallback />,
});
export default function AttendancePage() {
    return (
        <TeacherLayout>
            <TeacherAttendance />
        </TeacherLayout>
    );
}
