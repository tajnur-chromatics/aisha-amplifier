"use client";

import { Skeleton } from "@/components/ui/skeleton";

export function AIPlanningSkeleton() {
  return (
    <div className="flex-1 overflow-auto p-4 md:p-8 space-y-10">
      {/* Header skeleton */}
      <div className="flex items-center justify-between">
        <div className="space-y-2">
          <Skeleton className="h-8 w-40" />
          <Skeleton className="h-4 w-64" />
        </div>
        <Skeleton className="h-10 w-44 rounded-full" />
      </div>

      {/* Performance strip skeleton */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="rounded-2xl border border-white/6 bg-white/3 p-5 space-y-2">
            <Skeleton className="h-3 w-20" />
            <Skeleton className="h-7 w-16" />
            <Skeleton className="h-3 w-28" />
          </div>
        ))}
      </div>

      {/* Plan section skeleton */}
      <div className="rounded-3xl border border-white/6 bg-white/3 p-8 space-y-6">
        <div className="flex items-center justify-between">
          <Skeleton className="h-10 w-56 rounded-xl" />
          <Skeleton className="h-4 w-32" />
        </div>
        <Skeleton className="h-3 w-20" />
        <Skeleton className="h-20 w-full" />
        <Skeleton className="h-px w-full" />
        <div className="rounded-2xl border border-white/6 p-5 space-y-3">
          <Skeleton className="h-3 w-28" />
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-3/4" />
        </div>
        <div className="flex items-center justify-between">
          <Skeleton className="h-4 w-40" />
          <div className="flex gap-2">
            <Skeleton className="h-10 w-28 rounded-full" />
            <Skeleton className="h-10 w-28 rounded-full" />
          </div>
        </div>
      </div>

      {/* Behavior section skeleton */}
      <div className="space-y-6">
        <Skeleton className="h-7 w-24" />
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="rounded-2xl border border-white/6 bg-white/3 p-6 space-y-5">
              <div className="flex items-center justify-between">
                <Skeleton className="h-4 w-24" />
                <Skeleton className="h-6 w-20 rounded-full" />
              </div>
              <Skeleton className="h-12 w-full rounded-xl" />
            </div>
          ))}
        </div>
      </div>

      {/* Content queue skeleton */}
      <div className="rounded-2xl border border-white/6 bg-white/3 overflow-hidden">
        <div className="flex items-center justify-between p-5 border-b border-white/6">
          <Skeleton className="h-4 w-36" />
          <Skeleton className="h-6 w-16 rounded-full" />
        </div>
        {Array.from({ length: 4 }).map((_, i) => (
          <div
            key={i}
            className="grid grid-cols-[52px_1fr_auto] items-center gap-4 px-5 py-3.5 border-b border-white/3"
          >
            <Skeleton className="h-4 w-12" />
            <div className="space-y-1.5">
              <Skeleton className="h-4 w-48" />
              <Skeleton className="h-3 w-32" />
            </div>
            <Skeleton className="h-6 w-16 rounded-full" />
          </div>
        ))}
      </div>
    </div>
  );
}
