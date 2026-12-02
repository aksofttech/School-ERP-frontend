import React from 'react';
import AdminLayout from '@/components/layouts/AdminLayout';
import dynamic from 'next/dynamic';
import { PageLoadingFallback } from '@/components/ui/PageLoadingFallback';

const ExamForm = dynamic(() => import('@/modules/admin/exams/form/ExamForm'), {
  loading: () => <PageLoadingFallback />,
});
export default function CreateExamPage() {
    return <ExamForm />;
}


CreateExamPage.getLayout = function getLayout(page: React.ReactElement) {
  return <AdminLayout>{page}</AdminLayout>;
};
