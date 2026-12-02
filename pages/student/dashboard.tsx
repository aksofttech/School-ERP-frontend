import React from 'react';
import dynamic from 'next/dynamic';
import StudentLayout from '@/components/layouts/StudentLayout';
import { PageLoadingFallback } from '@/components/ui/PageLoadingFallback';

const LazyPageModule = dynamic(() => import('@/modules/student/dashboard/StudentDashboard'), {
  loading: () => <PageLoadingFallback />,
});

export default function Page() {
  return <LazyPageModule />;
}

Page.getLayout = function getLayout(page: React.ReactElement) {
  return <StudentLayout>{page}</StudentLayout>;
};
