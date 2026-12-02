import AdminLayout from '@/components/layouts/AdminLayout';
import dynamic from 'next/dynamic';
import { PageLoadingFallback } from '@/components/ui/PageLoadingFallback';

const UserProfile = dynamic(() => import('@/modules/admin/users/profile/UserProfile'), {
  loading: () => <PageLoadingFallback />,
});
export default function UserEditPage() {
    return (
        <AdminLayout>
            <UserProfile />
        </AdminLayout>
    );
}
