import SuperAdminLayout from '@/components/layouts/SuperAdminLayout';
import dynamic from 'next/dynamic';
import { PageLoadingFallback } from '@/components/ui/PageLoadingFallback';

const GlobalSettings = dynamic(() => import('@/modules/super-admin/settings/GlobalSettings'), {
  loading: () => <PageLoadingFallback />,
});
export default function SettingsPage() {
    return (
        <SuperAdminLayout>
            <GlobalSettings />
        </SuperAdminLayout>
    );
}
