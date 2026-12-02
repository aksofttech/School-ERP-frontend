import dynamic from 'next/dynamic';
import { useRouter } from 'next/router';
import { PageLoadingFallback } from '@/components/ui/PageLoadingFallback';

const LazyPageModule = dynamic(() => import('@/modules/admin/academic/classes/ClassSections'), {
  loading: () => <PageLoadingFallback />,
});

export default function Page() {
  const router = useRouter();
  const classId = typeof router.query.classId === 'string' ? router.query.classId : '';
  return <LazyPageModule classId={classId} />;
}
