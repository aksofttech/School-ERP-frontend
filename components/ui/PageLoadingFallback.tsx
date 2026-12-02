import React from 'react';
import Skeleton from './Skeleton';

export function PageLoadingFallback() {
  return (
    <div className="min-h-[60vh] p-6 space-y-6 animate-pulse">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-2">
          <Skeleton className="h-4 w-36 rounded-lg" />
          <Skeleton className="h-8 w-64 rounded-xl" />
        </div>
        <div className="flex gap-2">
          <Skeleton className="h-10 w-28 rounded-xl" />
          <Skeleton className="h-10 w-28 rounded-xl" />
        </div>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[1, 2, 3, 4].map((i) => (
          <Skeleton key={i} className="h-28 w-full rounded-2xl" />
        ))}
      </div>
      <Skeleton className="h-72 w-full rounded-3xl" />
    </div>
  );
}

export function SectionLoadingFallback({ height = 'h-48' }: { height?: string }) {
  return (
    <div className={`w-full ${height} rounded-2xl bg-slate-200/70 dark:bg-slate-800/70 animate-pulse`} />
  );
}

export default PageLoadingFallback;
