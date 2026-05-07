"use client";

import { Skeleton } from "@/components/ui/skeleton";

export function TicketDetailSkeleton() {
  return (
    <div className="space-y-4">
      {/* Header Skeleton */}
      <div className="flex items-center gap-4">
        <Skeleton className="h-10 w-10 rounded-lg" />
        <div className="space-y-2">
          <Skeleton className="h-7 w-48" />
          <Skeleton className="h-4 w-64" />
        </div>
      </div>

      {/* Main Content - Two Column Layout */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        {/* Left Sidebar Skeleton */}
        <div className="lg:col-span-1">
          <div className="space-y-4 rounded-xl border bg-card p-4 lg:h-[calc(100vh-12rem)] lg:overflow-y-auto">
            {/* Ticket Details */}
            <div className="space-y-4">
              <Skeleton className="h-6 w-32" />

              <div className="space-y-3 text-sm">
                {/* Title */}
                <div className="space-y-2">
                  <Skeleton className="h-4 w-16" />
                  <Skeleton className="h-5 w-full" />
                </div>

                {/* Description */}
                <div className="space-y-2">
                  <Skeleton className="h-4 w-24" />
                  <Skeleton className="h-20 w-full" />
                </div>

                <Skeleton className="h-px w-full" />

                {/* Category + Priority */}
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-2">
                    <Skeleton className="h-4 w-16" />
                    <Skeleton className="h-5 w-20" />
                  </div>
                  <div className="space-y-2">
                    <Skeleton className="h-4 w-16" />
                    <Skeleton className="h-6 w-16 rounded-full" />
                  </div>
                </div>

                {/* Status - match Badge shape */}
                <div className="space-y-2">
                  <Skeleton className="h-4 w-16" />
                  <Skeleton className="h-6 w-24 rounded-full" />
                </div>

                <Skeleton className="h-px w-full" />

                {/* Created At */}
                <div className="space-y-2">
                  <Skeleton className="h-4 w-20" />
                  <Skeleton className="h-5 w-40" />
                </div>
              </div>
            </div>

            <Skeleton className="h-px w-full" />

            {/* Actions */}
            <div className="space-y-2">
              <Skeleton className="h-6 w-20" />
              <div className="flex gap-2">
                <Skeleton className="h-9 flex-1 rounded-lg" />
                <Skeleton className="h-9 flex-1 rounded-lg" />
              </div>
            </div>
          </div>
        </div>

        {/* Right Section - Conversation Skeleton */}
        <div className="lg:col-span-2">
          <div className="flex h-[calc(100vh-12rem)] flex-col rounded-xl border bg-card">
            {/* Header Skeleton - with connection status */}
            <div className="flex items-center justify-between border-b px-4 py-3">
              <Skeleton className="h-6 w-24" />
              <div className="flex items-center gap-2">
                <Skeleton className="h-2 w-2 rounded-full" />
                <Skeleton className="h-3 w-20" />
              </div>
            </div>

            {/* Messages Skeleton */}
            <div className="flex-1 overflow-y-auto p-4">
              <div className="flex flex-col gap-4">
                {/* Load Older Messages button skeleton */}
                <div className="flex justify-center">
                  <Skeleton className="h-9 w-44 rounded-lg" />
                </div>

                {/* Message bubbles skeleton */}
                <div className="flex justify-end">
                  <div className="max-w-[75%] space-y-2">
                    <Skeleton className="mb-1 h-3 w-12" />
                    <Skeleton className="h-16 w-64 rounded-2xl rounded-tr-none" />
                  </div>
                </div>

                <div className="flex justify-start">
                  <div className="max-w-[75%] space-y-2">
                    <Skeleton className="mb-1 h-3 w-12" />
                    <Skeleton className="h-12 w-56 rounded-2xl" />
                  </div>
                </div>

                <div className="flex justify-end">
                  <div className="max-w-[75%] space-y-2">
                    <Skeleton className="mb-1 h-3 w-12" />
                    <Skeleton className="h-20 w-72 rounded-2xl rounded-tr-none" />
                  </div>
                </div>
              </div>
            </div>

            {/* Message Input Skeleton */}
            <div className="border-t p-4">
              <div className="rounded-xl border bg-background">
                <div className="space-y-3 p-3">
                  <Skeleton className="min-h-[80px] w-full rounded-lg" />
                  <div className="flex items-center justify-between">
                    <Skeleton className="h-4 w-52" />
                    <Skeleton className="h-8 w-20 rounded-lg" />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
