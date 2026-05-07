"use client";

import { Clock, Database, FileText, RefreshCw } from "lucide-react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { useBrandContext } from "@/context/brand-context";
import { useShowAiTraining } from "@/hooks/use-show-ai-training";

type PlatformType = "facebook" | "instagram" | "tiktok";

interface EmptyStateProps {
  type: "no-data" | "no-scheduled" | "no-posts";
  platform?: PlatformType;
  onCollect?: () => void;
}

const platformDisplayNames: Record<PlatformType, string> = {
  facebook: "Facebook",
  instagram: "Instagram",
  tiktok: "TikTok",
};

export default function EmptyState({ type, platform = "facebook", onCollect }: EmptyStateProps) {
  const router = useRouter();
  const showAiTraining = useShowAiTraining();
  const { selectedBrand } = useBrandContext();

  const platformName = platformDisplayNames[platform];

  if (type === "no-data") {
    return (
      <Card className="w-full overflow-hidden rounded-2xl bg-white/40 dark:bg-white/20">
        <div className="py-12 px-4 text-center">
          <div className="flex justify-center mb-4">
            <Database className="w-12 h-12 text-muted-foreground" />
          </div>
          <h3 className="text-lg font-semibold mb-2">No Data Collected</h3>
          <p className="text-muted-foreground mb-6 max-w-md mx-auto">
            {showAiTraining
              ? `Start by collecting your ${platformName} data to view your past posts and generate AI content.`
              : `Start by connecting your ${platformName} account to import and archive your past posts for easy access and insights.`}
          </p>
          <Button onClick={() => router.push(`/brands/${selectedBrand?.brandId}/settings?step=3`)} className="gap-2">
            <Database className="w-4 h-4" />
            Go to Data Collection
          </Button>
        </div>
      </Card>
    );
  }

  if (type === "no-scheduled") {
    return (
      <Card className="w-full overflow-hidden rounded-2xl bg-white/40 dark:bg-white/20">
        <div className="py-12 px-4 text-center">
          <div className="flex justify-center mb-4">
            <Clock className="w-12 h-12 text-muted-foreground" />
          </div>
          <h3 className="text-lg font-semibold mb-2">No Scheduled Posts</h3>
          <p className="text-muted-foreground max-w-md mx-auto">
            {showAiTraining
              ? "AI-generated posts will appear here once they're created based on your collected data. The AI will analyze your content style and create engaging posts for you."
              : "AI-assisted drafts will appear here once you create them. Use your saved preferences and guidelines to draft, review, and schedule posts."}
          </p>
        </div>
      </Card>
    );
  }

  return (
    <Card className="w-full overflow-hidden rounded-2xl bg-white/40 dark:bg-white/20">
      <div className="py-12 px-4 text-center flex flex-col items-center gap-4">
        <FileText className="w-12 h-12 text-muted-foreground" />
        <div className="space-y-1.5 max-w-md">
          <h3 className="text-lg font-semibold">No Posts Found</h3>
          <p className="text-sm text-muted-foreground">No {platformName} posts found in your collected data.</p>
        </div>
        {onCollect && (
          <Button onClick={onCollect} className="gap-2">
            <RefreshCw className="h-4 w-4" />
            Collect &amp; Train
          </Button>
        )}
      </div>
    </Card>
  );
}
