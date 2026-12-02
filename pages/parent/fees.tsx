import ParentLayout from '@/components/layouts/ParentLayout';
import dynamic from 'next/dynamic';
import { PageLoadingFallback } from '@/components/ui/PageLoadingFallback';

const ParentFees = dynamic(() => import('@/modules/parent/fees/ParentFees'), {
  loading: () => <PageLoadingFallback />,
});
export default function FeesPage() {
  return (
    <ParentLayout>
      <ParentFees />
    </ParentLayout>
  );
}
