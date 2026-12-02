import React from 'react';
import AdminLayout from '@/components/layouts/AdminLayout';
import dynamic from 'next/dynamic';
import { PageLoadingFallback } from '@/components/ui/PageLoadingFallback';

const ReportCard = dynamic(() => import('@/modules/admin/exams/report-card/ReportCard'), {
  loading: () => <PageLoadingFallback />,
});
export default function ReportCardPage() {
    return <ReportCard />;
}


ReportCardPage.getLayout = function getLayout(page: React.ReactElement) {
  return <AdminLayout>{page}</AdminLayout>;
};
