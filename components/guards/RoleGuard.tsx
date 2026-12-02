/**
 * Role-based Access Guard
 * Protects routes based on user role
 * Redirects to appropriate dashboard if role doesn't match
 */

import React, { memo, useEffect, useMemo } from 'react';
import { useRouter } from 'next/router';
import { useAuth } from '@/hooks/useAuth';
import { getDashboardRoute, isValidRole, hasRole, UserRole } from '@/utils/role-config';
import PageLoadingFallback from '@/components/ui/PageLoadingFallback';

interface RoleGuardProps {
  children: React.ReactNode;
  allowedRoles: UserRole[]; // Use centralized role types
  redirectTo?: string;
}

function RoleGuardInner({ children, allowedRoles, redirectTo }: RoleGuardProps) {
  const router = useRouter();
  const { user, loading, isAuthenticated } = useAuth();
  const authed = isAuthenticated();
  const allowedKey = allowedRoles.join('|');
  const stableAllowedRoles = useMemo(
    () => allowedRoles,
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [allowedKey],
  );

  const isAuthorized = !loading && authed && user && hasRole(user.role, stableAllowedRoles);

  useEffect(() => {
    if (process.env.NODE_ENV === 'development') {
      console.log('[RoleGuard] Auth check:', { loading, isAuthorized, userRole: user?.role, allowedRoles: stableAllowedRoles });
    }
  }, [loading, isAuthorized, user?.role, stableAllowedRoles]);

  useEffect(() => {
    if (loading) return;

    if (!authed || !user) {
      router.push('/auth/login');
      return;
    }

    const userRole = user.role;

    // Validate role
    if (!isValidRole(userRole)) {
      router.push('/auth/login');
      return;
    }

    // Check if user has required role
    const hasRequiredRole = hasRole(userRole, stableAllowedRoles);
    if (!hasRequiredRole) {
      // Redirect to user's dashboard if role doesn't match
      const dashboard = getDashboardRoute(userRole) || '/auth/login';
      if (router.pathname !== dashboard) {
        router.push(redirectTo || dashboard);
      }
    }
  }, [loading, user, authed, router, redirectTo, stableAllowedRoles]);

  if (loading) {
    return (
      <div className="min-h-screen max-w-7xl mx-auto p-6">
        <PageLoadingFallback />
      </div>
    );
  }

  if (!isAuthorized) {
    return null;
  }

  return <>{children}</>;
}

const RoleGuard = memo(
  RoleGuardInner,
  (prev, next) =>
    prev.children === next.children &&
    prev.redirectTo === next.redirectTo &&
    prev.allowedRoles.join('|') === next.allowedRoles.join('|'),
);

export default RoleGuard;
