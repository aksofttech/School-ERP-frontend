import React from 'react';
import AdminLayout from '@/components/layouts/AdminLayout';
import dynamic from 'next/dynamic';
import { PageLoadingFallback } from '@/components/ui/PageLoadingFallback';

const StaffAttendance = dynamic(() => import('@/modules/admin/staff/dashboard/StaffAttendance'), {
  loading: () => <PageLoadingFallback />,
});
export default function StaffAttendancePage() {
    return <StaffAttendance />;
}


StaffAttendancePage.getLayout = function getLayout(page: React.ReactElement) {
  return <AdminLayout>{page}</AdminLayout>;
};
