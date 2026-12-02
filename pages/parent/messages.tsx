import ParentLayout from '@/components/layouts/ParentLayout';
import dynamic from 'next/dynamic';
import { PageLoadingFallback } from '@/components/ui/PageLoadingFallback';

const ParentMessages = dynamic(() => import('@/modules/parent/messages/ParentMessages'), {
  loading: () => <PageLoadingFallback />,
});
export default function MessagesPage() {
  return (
    <ParentLayout>
      <ParentMessages />
    </ParentLayout>
  );
}
