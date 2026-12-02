import type { AppProps } from 'next/app';
import type { ReactElement, ReactNode } from 'react';
import { useEffect } from 'react';
import type { NextPage } from 'next';
import Head from 'next/head';
import dynamic from 'next/dynamic';
import { useRouter } from 'next/router';
import { AuthProvider } from '@/contexts/AuthContext';
import { NavigationProvider } from '@/contexts/NavigationContext';
import { ConfirmProvider } from '@/contexts/ConfirmContext';
import { OfflineQueueProvider } from '@/contexts/OfflineQueueContext';
import { APP_NAME } from '@/utils/constants';
import { initFrontendErrorMonitoring } from '@/utils/sentry';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import '../styles/globals.css';

const AuthGuard = dynamic(() => import('@/components/guards/AuthGuard'));
const SupportWidget = dynamic(() => import('@/components/ui/SupportWidget'), {
  ssr: false,
});
const Toaster = dynamic(
  () => import('react-hot-toast').then((mod) => mod.Toaster),
  { ssr: false }
);

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 60 * 1000,
      refetchOnWindowFocus: false,
    },
  },
});

const PUBLIC_ROUTES = new Set([
  '/auth/login',
  '/auth/register',
  '/auth/forgot-password',
  '/auth/reset-password',
  '/public/home',
  '/public/about',
  '/public/admissions',
  '/public/contact',
  '/public/gallery',
]);

export type NextPageWithLayout<P = {}, IP = P> = NextPage<P, IP> & {
  getLayout?: (page: ReactElement) => ReactNode;
};

type AppPropsWithLayout = AppProps & {
  Component: NextPageWithLayout;
};

export default function App({ Component, pageProps }: AppPropsWithLayout) {
  const router = useRouter();
  const isPublicRoute = PUBLIC_ROUTES.has(router.pathname);
  const getLayout = Component.getLayout ?? ((page) => page);

  useEffect(() => {
    return initFrontendErrorMonitoring();
  }, []);

  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <NavigationProvider>
          <ConfirmProvider>
          <OfflineQueueProvider>
          <Head>
            <title>{APP_NAME}</title>
            <meta name="viewport" content="width=device-width, initial-scale=1" />
          </Head>
          <Toaster
            position="top-right"
            toastOptions={{
              duration: 5000,
              style: {
                background: '#0f172a',
                color: '#f8fafc',
                fontSize: '13px',
                borderRadius: '12px',
                border: '1px solid #1e293b',
                boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.3)',
              },
              success: {
                duration: 5000,
                iconTheme: {
                  primary: '#10b981',
                  secondary: '#ffffff',
                },
              },
              error: {
                duration: 5000,
                iconTheme: {
                  primary: '#ef4444',
                  secondary: '#ffffff',
                },
              },
            }}
          />
          {isPublicRoute ? (
            getLayout(<Component {...pageProps} />)
          ) : (
            <AuthGuard>
              {getLayout(<Component {...pageProps} />)}
            </AuthGuard>
          )}
          <SupportWidget />
          </OfflineQueueProvider>
          </ConfirmProvider>
        </NavigationProvider>
      </AuthProvider>
    </QueryClientProvider>
  );
}
