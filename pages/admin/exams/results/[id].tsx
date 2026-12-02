import React from 'react';
import AdminLayout from '@/components/layouts/AdminLayout';
import dynamic from 'next/dynamic';
import { PageLoadingFallback } from '@/components/ui/PageLoadingFallback';

const ExamResults = dynamic(() => import('@/modules/admin/exams/results/ExamResults'), {
  loading: () => <PageLoadingFallback />,
});
export default function ExamResultsPage() {
    return <ExamResults />;
}


ExamResultsPage.getLayout = function getLayout(page: React.ReactElement) {
  return <AdminLayout>{page}</AdminLayout>;
};
