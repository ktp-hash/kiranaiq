import React from 'react';

export function SkeletonCard({ lines = 3 }: { lines?: number }) {
  return (
    <div className="bg-surface border border-outline rounded-lg p-4 sm:p-6 flex flex-col gap-3">
      <div className="h-4 w-1/3 bg-slate-200/70 animate-pulse rounded" />
      <div className="h-8 w-1/2 bg-slate-200/70 animate-pulse rounded" />
      {Array.from({ length: Math.max(1, lines - 2) }).map((_, i) => (
        <div key={i} className="h-4 w-full bg-slate-200/70 animate-pulse rounded" />
      ))}
    </div>
  );
}

export function DashboardLoadingSkeleton() {
  return (
    <div className="flex flex-col gap-5" aria-busy="true" aria-label="Loading workspace">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        <SkeletonCard lines={3} />
        <SkeletonCard lines={3} />
        <SkeletonCard lines={3} />
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <SkeletonCard lines={4} />
        <SkeletonCard lines={4} />
      </div>
      <div className="bg-surface border border-outline rounded-lg p-4 sm:p-6 flex flex-col gap-3">
        <div className="h-5 w-48 bg-slate-200/70 animate-pulse rounded" />
        <div className="h-12 w-full bg-slate-200/70 animate-pulse rounded" />
        <div className="h-12 w-full bg-slate-200/70 animate-pulse rounded" />
        <div className="h-12 w-full bg-slate-200/70 animate-pulse rounded" />
      </div>
    </div>
  );
}
