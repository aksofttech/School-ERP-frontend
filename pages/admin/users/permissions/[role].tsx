import AdminLayout from '@/components/layouts/AdminLayout';
import dynamic from 'next/dynamic';
import { PageLoadingFallback } from '@/components/ui/PageLoadingFallback';

const RolePermissions = dynamic(() => import('@/modules/admin/users/roles/RolePermissions'), {
  loading: () => <PageLoadingFallback />,
});
export default function PermissionsPage() {
    return (
        <AdminLayout>
            <RolePermissions />
        </AdminLayout>
    );
}
