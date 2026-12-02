import React from 'react';
import dynamic from 'next/dynamic';
import { useAuth } from '@/hooks/useAuth';
import { PageLoadingFallback } from '@/components/ui/PageLoadingFallback';

const ProfileView = dynamic(() => import('@/modules/common/profile/ProfileView'), {
    loading: () => <PageLoadingFallback />,
});
const ParentSettings = dynamic(() => import('@/modules/parent/settings/ParentSettings'), {
    loading: () => <PageLoadingFallback />,
});
const AdminLayout = dynamic(() => import('@/components/layouts/AdminLayout'));
const TeacherLayout = dynamic(() => import('@/components/layouts/TeacherLayout'));
const StudentLayout = dynamic(() => import('@/components/layouts/StudentLayout'));
const ParentLayout = dynamic(() => import('@/components/layouts/ParentLayout'));
const SuperAdminLayout = dynamic(() => import('@/components/layouts/SuperAdminLayout'));

export default function ProfilePage() {
    const { user, authenticated, loading } = useAuth();

    if (loading) {
        return <PageLoadingFallback />;
    }

    if (!authenticated || !user) {
        if (typeof window !== 'undefined') {
            window.location.href = '/auth/login';
        }
        return null;
    }

    switch (user.role) {
        case 'SUPER_ADMIN':
            return <SuperAdminLayout title="My Profile"><ProfileView /></SuperAdminLayout>;
        case 'SCHOOL_ADMIN':
            return <AdminLayout><ProfileView /></AdminLayout>;
        case 'TEACHER':
            return <TeacherLayout><ProfileView /></TeacherLayout>;
        case 'STUDENT':
            return <StudentLayout><ProfileView /></StudentLayout>;
        case 'PARENT':
            return <ParentLayout><ParentSettings /></ParentLayout>;
        default:
            return <div className="p-8"><ProfileView /></div>;
    }
}
