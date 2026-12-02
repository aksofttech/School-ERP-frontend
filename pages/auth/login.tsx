import dynamic from 'next/dynamic';
import { PageLoadingFallback } from '@/components/ui/PageLoadingFallback';

const LazyPageModule = dynamic(() => import('@/modules/auth/Login'), {
  loading: () => <PageLoadingFallback />,
});

export default function Page() {
  return <LazyPageModule />;
}
