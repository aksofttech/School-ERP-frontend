import React from 'react';
import dynamic from 'next/dynamic';
import TeacherLayout from '@/components/layouts/TeacherLayout';
import { PageLoadingFallback } from '@/components/ui/PageLoadingFallback';

const LazyPageModule = dynamic(() => import('@/modules/teacher/dashboard/TeacherDashboard'), {
  loading: () => <PageLoadingFallback />,
});

export default function Page() {
  return <LazyPageModule />;
}

Page.getLayout = function getLayout(page: React.ReactElement) {
  return <TeacherLayout>{page}</TeacherLayout>;
};
