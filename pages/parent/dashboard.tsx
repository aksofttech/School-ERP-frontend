import React from 'react';
import ParentLayout from '@/components/layouts/ParentLayout';
import { ParentProvider } from '@/contexts/ParentContext';
import dynamic from 'next/dynamic';
import { PageLoadingFallback } from '@/components/ui/PageLoadingFallback';

const ParentDashboard = dynamic(() => import('@/modules/parent/dashboard/ParentDashboard'), {
  loading: () => <PageLoadingFallback />,
});
export default function DashboardPage() {
    return (
        <ParentProvider>
            <ParentDashboard />
        </ParentProvider>
    );
}


DashboardPage.getLayout = function getLayout(page: React.ReactElement) {
  return <ParentLayout>{page}</ParentLayout>;
};
