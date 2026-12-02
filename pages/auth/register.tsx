import dynamic from 'next/dynamic';
import { PageLoadingFallback } from '@/components/ui/PageLoadingFallback';

const LazyPageModule = dynamic(() => import('@/modules/auth/Register'), {
  loading: () => <PageLoadingFallback />,
});

export default function Page() {
  return <LazyPageModule />;
}
