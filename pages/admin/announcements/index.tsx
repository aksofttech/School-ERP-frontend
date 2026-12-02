import React from 'react';
import dynamic from 'next/dynamic';
import AdminLayout from '@/components/layouts/AdminLayout';
import { PageLoadingFallback } from '@/components/ui/PageLoadingFallback';

const LazyPageModule = dynamic(() => import('@/modules/admin/announcements/dashboard/AnnouncementsDashboard'), {
  loading: () => <PageLoadingFallback />,
});

export default function Page() {
  return <LazyPageModule />;
}

Page.getLayout = function getLayout(page: React.ReactElement) {
  return <AdminLayout>{page}</AdminLayout>;
};
