import ParentLayout from '@/components/layouts/ParentLayout';
import dynamic from 'next/dynamic';
import { PageLoadingFallback } from '@/components/ui/PageLoadingFallback';

const ParentSettings = dynamic(() => import('@/modules/parent/settings/ParentSettings'), {
  loading: () => <PageLoadingFallback />,
});
export default function SettingsPage() {
  return (
    <ParentLayout>
      <ParentSettings />
    </ParentLayout>
  );
}
