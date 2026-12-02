import React from 'react';
import AdminLayout from '@/components/layouts/AdminLayout';
import dynamic from 'next/dynamic';
import { PageLoadingFallback } from '@/components/ui/PageLoadingFallback';

const TransportRoutes = dynamic(() => import('@/modules/admin/transport/routes/TransportRoutes'), {
  loading: () => <PageLoadingFallback />,
});
export default function TransportRoutesPage() {
    return <TransportRoutes />;
}


TransportRoutesPage.getLayout = function getLayout(page: React.ReactElement) {
  return <AdminLayout>{page}</AdminLayout>;
};
