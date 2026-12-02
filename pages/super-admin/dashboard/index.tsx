import React from 'react';
import dynamic from 'next/dynamic';
import SuperAdminLayout from '@/components/layouts/SuperAdminLayout';
import { PageLoadingFallback } from '@/components/ui/PageLoadingFallback';

const LazyPageModule = dynamic(() => import('@/modules/super-admin/dashboard/SuperAdminDashboard'), {
  loading: () => <PageLoadingFallback />,
});

export default function Page() {
  return <LazyPageModule />;
}

Page.getLayout = function getLayout(page: React.ReactElement) {
  return <SuperAdminLayout>{page}</SuperAdminLayout>;
};
