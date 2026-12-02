import React from 'react';
import EmptyState from './EmptyState';

interface ResponsiveDataViewProps<T> {
  items: T[];
  renderMobileCard: (item: T, index: number) => React.ReactNode;
  children: React.ReactNode;
  isLoading?: boolean;
  mobileSkeleton?: React.ReactNode;
  emptyTitle?: string;
  emptyMessage?: string;
  className?: string;
  keyExtractor?: (item: T, index: number) => string | number;
}

/**
 * Renders Card View on Mobile (<768px), and wraps desktop/tablet tables in
 * horizontal scroll with sticky First & Last columns on Tablet (768px-1024px).
 */
export function ResponsiveDataView<T>({
  items,
  renderMobileCard,
  children,
  isLoading,
  mobileSkeleton,
  emptyTitle = 'Koi record nahi mila',
  emptyMessage = 'Filter ya search badal kar dubara dekhein.',
  className = '',
  keyExtractor,
}: ResponsiveDataViewProps<T>) {
  return (
    <div className={className}>
      {/* Mobile (< 768px): Card View */}
      <div className="md:hidden space-y-3">
        {isLoading ? (
          mobileSkeleton || (
            <div className="space-y-3">
              {[1, 2, 3].map((i) => (
                <div
                  key={i}
                  className="h-32 rounded-2xl bg-slate-100 dark:bg-slate-800/60 animate-pulse"
                />
              ))}
            </div>
          )
        ) : items.length === 0 ? (
          <EmptyState
            variant="generic"
            title={emptyTitle}
            message={emptyMessage}
            className="py-8"
          />
        ) : (
          items.map((item, idx) => (
            <React.Fragment
              key={keyExtractor ? keyExtractor(item, idx) : ((item as any)?.id ?? idx)}
            >
              {renderMobileCard(item, idx)}
            </React.Fragment>
          ))
        )}
      </div>

      {/* Tablet (768px-1024px sticky 1st/last col) + Desktop (>1024px) */}
      <div className="hidden md:block erp-tablet-sticky overflow-x-auto">
        {children}
      </div>
    </div>
  );
}

export default ResponsiveDataView;
