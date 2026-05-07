"use client";

import TikTokLogo from "@/assets/logos/tiktok";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useCollectTikTokData } from "@/features/social/collected-posts/hooks/use-collect-tiktok-data";
import DataCollectionModal from "@/features/social/data-collection/components/data-collection-modal";
import { ArrowLeft, CheckCircle2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";

interface CollectDataProps {
  onBack: () => void;
}

export default function CollectData({ onBack }: CollectDataProps) {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const router = useRouter();
  const collectTikTokData = useCollectTikTokData();

  // TODO: Replace with actual collected count from your API
  const collectedPostCount = 0;

  const handleOpenModal = () => {
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
  };

  const handleConfirmCollection = (limit: number) => {
    collectTikTokData.mutate(
      { Limit: limit },
      {
        onSuccess: () => {
          handleCloseModal();
        },
      }
    );
  };

  const handleCompleteSetup = () => {
    router.push("/dashboard");
  };

  return (
    <Card className="w-full border-0 shadow-xl bg-card">
      <CardHeader>
        <CardTitle className="text-2xl font-bold">Collect TikTok Data</CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Description */}
        <p className="text-sm text-muted-foreground">
          Collect your TikTok posts and engagement data for archiving and insights.
        </p>

        {/* TikTok Data Collection Card */}
        <div className="w-full py-6 px-5 rounded-[20px] bg-white/40 dark:bg-white/5 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-full shadow-sm flex items-center justify-center bg-black">
              <TikTokLogo className="w-7 h-7"/>
            </div>
            <div>
              <h3 className="font-medium text-lg leading-none">TikTok Data</h3>
              {collectedPostCount > 0 ? (
                <p className="font-normal text-sm leading-[140%] text-green-600 dark:text-green-500 flex items-center gap-1.5 mt-1">
                  <CheckCircle2 className="w-4 h-4" />
                  {collectedPostCount} posts collected
                </p>
              ) : (
                <p className="font-normal text-sm leading-[140%] text-muted-foreground mt-1">
                  Collect videos and engagement metrics
                </p>
              )}
            </div>
          </div>
          <Button
            onClick={handleOpenModal}
            disabled={collectTikTokData.isPending}
            variant={collectedPostCount > 0 ? "outline" : "default"}
            className="h-11 px-6 rounded-full text-base font-medium"
          >
            {collectedPostCount > 0 ? "Collect Again" : "Collect Data"}
          </Button>
        </div>

        {/* Footer Actions */}
        <div className="flex justify-between items-center pt-4">
          <Button
            onClick={onBack}
            variant="ghost"
            className="h-11 px-5 rounded-full text-base font-medium bg-secondary"
          >
            <ArrowLeft className="mr-2 w-4 h-4" />
            Back
          </Button>
          <Button
            onClick={handleCompleteSetup}
            className="h-11 px-6 rounded-full text-base font-medium shadow-lg hover:shadow-xl transition-all duration-200"
          >
            Complete Setup
          </Button>
        </div>
      </CardContent>

      {/* Data Collection Modal */}
      <DataCollectionModal
        isOpen={isModalOpen}
        onClose={handleCloseModal}
        platform="tiktok"
        onConfirm={handleConfirmCollection}
        isLoading={collectTikTokData.isPending}
      />
    </Card>
  );
}
