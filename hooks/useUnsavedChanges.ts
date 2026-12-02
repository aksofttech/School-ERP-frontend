import { useCallback, useEffect, useRef } from 'react';
import { useRouter } from 'next/router';
import { useConfirm } from '@/contexts/ConfirmContext';

const DEFAULT_UNSAVED_MESSAGE =
  'Aapne jo changes kiye hain wo abhi save nahi hue hain. Kya aap bina save kiye page chhodna chahte hain?';

export function useUnsavedChanges(
  hasUnsavedChanges: boolean,
  message: string = DEFAULT_UNSAVED_MESSAGE,
) {
  const router = useRouter();
  const confirm = useConfirm();
  const isDirtyRef = useRef(hasUnsavedChanges);
  const allowNextRef = useRef(false);
  const promptingRef = useRef(false);

  isDirtyRef.current = hasUnsavedChanges;

  useEffect(() => {
    if (!hasUnsavedChanges) {
      allowNextRef.current = false;
    }
  }, [hasUnsavedChanges]);

  const allowNextNavigation = useCallback(() => {
    allowNextRef.current = true;
  }, []);

  useEffect(() => {
    if (typeof window === 'undefined') return;

    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      if (!isDirtyRef.current || allowNextRef.current) return;
      e.preventDefault();
      e.returnValue = message;
      return message;
    };

    const handleDocumentClick = async (e: MouseEvent) => {
      if (!isDirtyRef.current || allowNextRef.current || promptingRef.current) return;
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) {
        return;
      }

      const target = e.target as HTMLElement | null;
      const anchor = target?.closest?.('a[href]') as HTMLAnchorElement | null;
      if (!anchor) return;

      const href = anchor.getAttribute('href') || '';
      if (
        !href ||
        href.startsWith('#') ||
        href.startsWith('mailto:') ||
        href.startsWith('tel:') ||
        anchor.target === '_blank' ||
        anchor.hasAttribute('download')
      ) {
        return;
      }

      try {
        const destUrl = new URL(anchor.href, window.location.href);
        if (destUrl.origin !== window.location.origin) return;
        const nextPath = `${destUrl.pathname}${destUrl.search}${destUrl.hash}`;
        if (nextPath === router.asPath) return;

        e.preventDefault();
        e.stopPropagation();

        promptingRef.current = true;
        const confirmed = await confirm({
          title: 'Unsaved Changes',
          message,
          confirmLabel: 'Haan, Page Chhodein',
          cancelLabel: 'Rukein',
          variant: 'warning',
        });
        promptingRef.current = false;

        if (confirmed) {
          allowNextRef.current = true;
          router.push(nextPath);
        }
      } catch {
        promptingRef.current = false;
      }
    };

    const handleRouteChangeStart = (nextUrl: string) => {
      if (!isDirtyRef.current || allowNextRef.current || nextUrl === router.asPath) {
        return;
      }
      if (!window.confirm(message)) {
        router.events.emit(
          'routeChangeError',
          Object.assign(new Error('Route change cancelled due to unsaved changes'), {
            cancelled: true,
          }),
          nextUrl,
          { shallow: false },
        );
        throw Object.assign(new Error('Route change aborted by user'), {
          cancelled: true,
        });
      }
      allowNextRef.current = true;
    };

    router.beforePopState(({ as }) => {
      if (!isDirtyRef.current || allowNextRef.current || as === router.asPath) {
        return true;
      }

      if (!promptingRef.current) {
        promptingRef.current = true;
        window.history.pushState(null, '', router.asPath);
        confirm({
          title: 'Unsaved Changes',
          message,
          confirmLabel: 'Haan, Page Chhodein',
          cancelLabel: 'Rukein',
          variant: 'warning',
        }).then((confirmed) => {
          promptingRef.current = false;
          if (confirmed) {
            allowNextRef.current = true;
            router.push(as);
          }
        });
      }
      return false;
    });

    window.addEventListener('beforeunload', handleBeforeUnload);
    document.addEventListener('click', handleDocumentClick, true);
    router.events.on('routeChangeStart', handleRouteChangeStart);

    return () => {
      window.removeEventListener('beforeunload', handleBeforeUnload);
      document.removeEventListener('click', handleDocumentClick, true);
      router.events.off('routeChangeStart', handleRouteChangeStart);
      router.beforePopState(() => true);
    };
  }, [router, confirm, message]);

  return { allowNextNavigation };
}
