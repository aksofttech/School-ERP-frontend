import React, { createContext, useContext, useState, useCallback, useEffect, useMemo, ReactNode } from 'react';
import { useRouter } from 'next/router';

export interface BreadcrumbItem {
  label: string;
  href?: string;
}

export interface QuickActionItem {
  label: string;
  href?: string;
  onClick?: () => void;
  variant?: 'primary' | 'secondary';
}

interface NavigationOverrides {
  breadcrumbs?: BreadcrumbItem[];
  quickActions?: QuickActionItem[];
  backHref?: string;
}

interface NavigationContextValue {
  overrides: NavigationOverrides;
  setOverrides: (next: NavigationOverrides) => void;
  clearOverrides: () => void;
}

const NavigationContext = createContext<NavigationContextValue>({
  overrides: {},
  setOverrides: () => {},
  clearOverrides: () => {},
});

export function NavigationProvider({ children }: { children: ReactNode }) {
  const router = useRouter();
  const [overrides, setOverridesState] = useState<NavigationOverrides>({});

  useEffect(() => {
    setOverridesState({});
  }, [router.asPath]);

  const setOverrides = useCallback((next: NavigationOverrides) => {
    setOverridesState(next);
  }, []);

  const clearOverrides = useCallback(() => {
    setOverridesState({});
  }, []);

  const value = useMemo(
    () => ({ overrides, setOverrides, clearOverrides }),
    [overrides, setOverrides, clearOverrides],
  );

  return (
    <NavigationContext.Provider value={value}>
      {children}
    </NavigationContext.Provider>
  );
}

export function useNavigation() {
  return useContext(NavigationContext);
}

/**
 * Allows any page/detail view to declare entity-specific breadcrumbs
 * (e.g. Home > Students > Class 10 > John Doe) and custom quick actions.
 */
export function useSetNavigation(config: NavigationOverrides, deps: any[] = []) {
  const { setOverrides, clearOverrides } = useNavigation();

  useEffect(() => {
    setOverrides(config);
    return () => clearOverrides();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);
}
