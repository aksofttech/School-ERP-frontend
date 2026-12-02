import SuperAdminLayout from '@/components/layouts/SuperAdminLayout';
import dynamic from 'next/dynamic';
import { PageLoadingFallback } from '@/components/ui/PageLoadingFallback';

const SecurityAudit = dynamic(() => import('@/modules/super-admin/security/SecurityAudit'), {
  loading: () => <PageLoadingFallback />,
});
export default function SecurityPage() {
    return (
        <SuperAdminLayout>
            <SecurityAudit />
        </SuperAdminLayout>
    );
}
