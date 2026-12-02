import { useRouter } from 'next/router';
import AdminLayout from '@/components/layouts/AdminLayout';
import dynamic from 'next/dynamic';
import { PageLoadingFallback } from '@/components/ui/PageLoadingFallback';

const ClassSections = dynamic(() => import('@/modules/admin/academic/classes/ClassSections'), {
  loading: () => <PageLoadingFallback />,
});
export default function SectionsPage() {
    const router = useRouter();
    const { id } = router.query;

    return (
        <AdminLayout>
            {id ? <ClassSections classId={id as string} /> : null}
        </AdminLayout>
    );
}
