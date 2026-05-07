import NewAiIcon from "@/assets/icons/icons-v2/new-ai-icon";

export function AiAnalysisCardSkeleton() {
  return (
    <div className="rounded-xl bg-[#F4F3F4] dark:bg-[#0E0F19] p-3">
      <h3 className="text-lg font-medium mb-3 flex items-center gap-2">
        <NewAiIcon className="text-primary" /> Performance Intelligence Summary
      </h3>
      <div className="space-y-4">
        {[1, 2, 3].map((i) => (
          <div key={i}>
            <div className="h-4 w-52 bg-gray-200 dark:bg-white/10 rounded animate-pulse mb-2" />
            <div className="space-y-1.5">
              <div className="h-3 w-full bg-gray-100 dark:bg-white/5 rounded animate-pulse" />
              <div className="h-3 w-full bg-gray-100 dark:bg-white/5 rounded animate-pulse" />
              <div className="h-3 w-3/4 bg-gray-100 dark:bg-white/5 rounded animate-pulse" />
            </div>
          </div>
        ))}
        {/* Hashtags placeholder */}
        <div>
          <div className="h-4 w-36 bg-gray-200 dark:bg-white/10 rounded animate-pulse mb-2" />
          <div className="flex gap-1.5">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="h-6 w-16 bg-gray-100 dark:bg-white/5 rounded-full animate-pulse" />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
