/**
 * Authentication Guard
 * Protects routes that require authentication
 * Redirects to login if user is not authenticated
 * Uses HTTP-Only cookie-backed AuthContext state
 */

import React, { memo, useEffect } from 'react';
import { useRouter } from 'next/router';
import { useAuth } from '@/hooks/useAuth';
import PageLoadingFallback from '@/components/ui/PageLoadingFallback';

interface AuthGuardProps {
  children: React.ReactNode;
}

function AuthGuardInner({ children }: AuthGuardProps) {
  const router = useRouter();
  const { isAuthenticated, loading } = useAuth();
  const authed = isAuthenticated();

  useEffect(() => {
    // Only redirect if NOT loading and NOT authenticated
    if (!loading && !authed) {
      const currentPath = router.pathname;
      if (currentPath !== '/auth/login') {
        if (process.env.NODE_ENV === 'development') {
          console.log('[AuthGuard] Redirecting to login from:', currentPath);
        }
        router.replace('/auth/login');
      }
    }
  }, [loading, authed, router]);

  if (loading) {
    return (
      <div className="min-h-screen max-w-7xl mx-auto p-6">
        <PageLoadingFallback />
      </div>
    );
  }

  if (!authed) {
    return null;
  }

  return <>{children}</>;
}

const AuthGuard = memo(AuthGuardInner);
export default AuthGuard;
