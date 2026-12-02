import TeacherLayout from '@/components/layouts/TeacherLayout';
import dynamic from 'next/dynamic';
import { PageLoadingFallback } from '@/components/ui/PageLoadingFallback';

const TeacherSettings = dynamic(() => import('@/modules/teacher/settings/TeacherSettings'), {
  loading: () => <PageLoadingFallback />,
});
export default function TeacherSettingsPage() {
    return (
        <TeacherLayout>
            <TeacherSettings />
        </TeacherLayout>
    );
}
