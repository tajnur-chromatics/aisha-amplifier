"use client";

import { Skeleton } from "@/components/ui/skeleton";

const MAPPING_ARRAY = Array.from({ length: 3 });

export default function BrandsPageSkeleton() {
  return (
    <div>
      <div className="rounded-xl p-5 bg-[#FEE2E2] dark:bg-[#742f2fa4]">
        <Skeleton className="h-8 w-64 mb-2" />
        <Skeleton className="h-5 w-96 mb-5" />
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {MAPPING_ARRAY.map((_, i) => (
            <Skeleton key={i} className="h-44 rounded-xl" />
          ))}
        </div>
      </div>
      <div className="w-full mt-5 bg-[#F6F6F6] dark:bg-white/10 p-5 rounded-xl">
        <Skeleton className="h-10 w-full mb-5" />
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {MAPPING_ARRAY.map((_, i) => (
            <Skeleton key={i} className="h-72 rounded-2xl" />
          ))}
        </div>
      </div>
    </div>
  );
}
