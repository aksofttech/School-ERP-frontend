import React from 'react';
import AdminLayout from '@/components/layouts/AdminLayout';
import BulkImportManager from '@/modules/admin/bulk-import/BulkImportManager';

export default function BulkImportStudentsPage() {
  return <BulkImportManager defaultEntity="students" />;
}

BulkImportStudentsPage.getLayout = function getLayout(page: React.ReactElement) {
  return <AdminLayout>{page}</AdminLayout>;
};
