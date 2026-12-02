import ParentLayout from '@/components/layouts/ParentLayout';
import dynamic from 'next/dynamic';
import { PageLoadingFallback } from '@/components/ui/PageLoadingFallback';

const ParentResults = dynamic(() => import('@/modules/parent/results/ParentResults'), {
  loading: () => <PageLoadingFallback />,
});
export default function ResultsPage() {
    return (
        <ParentLayout>
            <ParentResults />
        </ParentLayout>
    );
}
