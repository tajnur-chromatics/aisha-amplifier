"use client";

import NextIcon from "@/assets/icons/next-icon";
import FacebookLogo from "@/assets/logos/facebook";
import InstagramLogo from "@/assets/logos/instagram";
import { Button } from "@/components/ui/button";
import DataCollectionModal from "@/features/social/data-collection/components/data-collection-modal";
import { useCollectFacebookData } from "@/features/social/data-collection/hooks/use-collect-facebook-data";
import { useCollectInstagramData } from "@/features/social/data-collection/hooks/use-collect-instagram-data";
import { DataCollectionPlatform } from "@/features/social/data-collection/types";
import { useConnectedPages } from "@/features/social-connections/facebook/hooks/use-connected-pages";
import { useShowAiTraining } from "@/hooks/use-show-ai-training";
import { ArrowLeft, CheckCircle2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";

export default function CollectData() {
  const [modalState, setModalState] = useState<{
    isOpen: boolean;
    platform?: DataCollectionPlatform;
  }>({ isOpen: false });
  const router = useRouter();
  const connectedPages = useConnectedPages();
  const collectFacebookData = useCollectFacebookData();
  const collectInstagramData = useCollectInstagramData();
  const showAiTraining = useShowAiTraining();

  const hasInstagramAccount = connectedPages.data?.some(
    (page) => page.instagramUsername,
  );

  // Get collected post counts from API
  const activePages = connectedPages.data?.filter((page) => page.isActive);
  const totalPages = connectedPages?.data?.length || 0;
  const totalInstagramAccounts =
    connectedPages?.data?.filter((page) => page.instagramUsername)?.length || 0;
  const facebookPostCount =
    activePages?.reduce(
      (total, page) => total + (page.totalFacebookPostCollected || 0),
      0,
    ) ?? 0;
  const instagramPostCount =
    activePages?.reduce(
      (total, page) => total + (page.totalInstagramPostCollected || 0),
      0,
    ) ?? 0;

  const openDataCollectionModal = (platform: DataCollectionPlatform) => {
    setModalState({ isOpen: true, platform });
  };

  const closeDataCollectionModal = () => {
    setModalState({ isOpen: false });
  };

  const handleDataCollectionConfirm = (limit: number) => {
    if (modalState.platform === "facebook") {
      collectFacebookData.mutate(
        {
          Limit: limit,
        },
        {
          onSuccess: () => {
            connectedPages.refetch();
            closeDataCollectionModal();
          },
        },
      );
    } else if (modalState.platform === "instagram") {
      collectInstagramData.mutate(
        {
          Limit: limit,
        },
        {
          onSuccess: () => {
            connectedPages.refetch();
            closeDataCollectionModal();
          },
        },
      );
    }
  };

  const hasCollectedData = facebookPostCount > 0 || instagramPostCount > 0;

  return (
    <div className="w-full overflow-hidden border-0 shadow-xl rounded-lg md:rounded-[1.5rem] p-4 sm:p-6 md:p-[2.25rem] bg-white/35 dark:bg-white/10">
      <div className="flex flex-col gap-6 sm:gap-8 md:gap-[3rem]">
        {/* Header Section */}
        <div>
          <div className="text-center space-y-3 sm:space-y-4 max-w-xl mx-auto">
            <h2 className="text-2xl font-medium leading-none text-center capitalize">
              Collect Your Content Data
            </h2>
            <p className="text-sm text-muted-foreground leading-[140%]">
              {showAiTraining
                ? "Gather your posts and engagement data to train the AI with your unique content style and audience preferences."
                : "We’ll archive your posts and show engagement insights to help you manage content and reporting."}
            </p>
          </div>
        </div>

        {/* Social Cards Container */}
        <div className="flex flex-col gap-5">
          {/* Facebook Data Collection */}
          <div className="w-full min-h-[104px] py-4 md:py-6 px-4 md:px-5 rounded-[20px] bg-white/40 dark:bg-white/5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 sm:gap-3">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 md:w-14 md:h-14 rounded-full shadow-[0px_0.78px_1.56px_0px_#0000001A] flex items-center justify-center shrink-0">
                <FacebookLogo className="w-6 h-6 md:w-8 md:h-8" />
              </div>
              <div>
                <h3 className="font-medium text-base md:text-lg leading-none">
                  Facebook Data
                </h3>
                {facebookPostCount > 0 ? (
                  <p className="font-normal text-xs md:text-sm leading-[140%] text-green-600 dark:text-green-500 flex items-center gap-1.5 mt-1">
                    <CheckCircle2 className="w-3.5 h-3.5 md:w-4 md:h-4 shrink-0" />
                    <span>
                      Total {facebookPostCount} posts collected
                      {totalPages > 1 && (
                        <span> across {totalPages} Pages</span>
                      )}
                    </span>
                  </p>
                ) : (
                  <p className="font-normal text-xs md:text-sm leading-[140%] text-muted-foreground">
                    Collect posts, photos, and engagement metrics
                  </p>
                )}
              </div>
            </div>
            <Button
              onClick={() => openDataCollectionModal("facebook")}
              disabled={collectFacebookData.isPending}
              variant={facebookPostCount > 0 ? "outline" : "default"}
              className={
                facebookPostCount > 0
                  ? "w-full sm:w-33 h-10 md:h-11 py-2.5 md:py-3 px-6! rounded-full text-sm md:text-base font-medium leading-[140%] border-[#1877F2] text-[#1877F2] hover:bg-[#1877F2]/10 flex items-center justify-center transition-all duration-200"
                  : "w-full sm:w-33 h-10 md:h-11 py-2.5 md:py-3 px-6! rounded-full text-sm md:text-base font-medium leading-[140%] flex items-center justify-center transition-all duration-200"
              }
            >
              {facebookPostCount > 0 ? "Collect Again" : "Collect Data"}
            </Button>
          </div>

          {/* Instagram Data Collection */}
          {hasInstagramAccount && (
            <div className="w-full min-h-[104px] py-4 md:py-6 px-4 md:px-5 rounded-[20px] bg-white/40 dark:bg-white/5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 sm:gap-3">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 md:w-14 md:h-14 rounded-full shadow-[0px_0.78px_1.56px_0px_#0000001A] flex items-center justify-center shrink-0">
                  <InstagramLogo className="w-6 h-6 md:w-8 md:h-8" />
                </div>
                <div>
                  <h3 className="font-medium text-base md:text-lg leading-none">
                    Instagram Data
                  </h3>
                  {instagramPostCount > 0 ? (
                    <p className="font-normal text-xs md:text-sm leading-[140%] text-green-600 dark:text-green-500 flex items-center gap-1.5 mt-1">
                      <CheckCircle2 className="w-3.5 h-3.5 md:w-4 md:h-4 shrink-0" />
                      <span>
                        Total {instagramPostCount} posts collected
                        {totalInstagramAccounts > 1 && (
                          <span> across {totalInstagramAccounts} accounts</span>
                        )}
                      </span>
                    </p>
                  ) : (
                    <p className="font-normal text-xs md:text-sm leading-[140%] text-muted-foreground">
                      Collect posts, reels, and engagement metrics
                    </p>
                  )}
                </div>
              </div>
              <Button
                onClick={() => openDataCollectionModal("instagram")}
                disabled={collectInstagramData.isPending}
                variant={instagramPostCount > 0 ? "outline" : "default"}
                className={
                  instagramPostCount > 0
                    ? "w-full sm:w-33 h-10 md:h-11 py-2.5 md:py-3 px-6! rounded-full text-sm md:text-base font-medium leading-[140%] border-[#1877F2] text-[#1877F2] hover:bg-[#1877F2]/10 flex items-center justify-center transition-all duration-200"
                    : "w-full sm:w-33 h-10 md:h-11 py-2.5 md:py-3 px-6! rounded-full text-sm md:text-base font-medium leading-[140%] flex items-center justify-center transition-all duration-200"
                }
              >
                {instagramPostCount > 0 ? "Collect Again" : "Collect Data"}
              </Button>
            </div>
          )}
        </div>

        {/* Info Alert */}
        {/* <Alert
          variant="default"∏
          className="w-full h-[101px] gap-1.5 rounded-xl p-4 bg-[#1877F20D] dark:bg-black/20 border border-white/50 dark:border-[#1877F2]"
        >
          <SparkleCluster className="h-4 w-4 text-[#1877F2] dark:text-[#1877F2]" />
          <AlertTitle className="font-medium text-base leading-5 tracking-[-0.006em]">
            {showAiTraining ? "AI Training Data" : "Content Analysis Data"}
          </AlertTitle>
          <AlertDescription className="font-normal text-[13px] leading-5 tracking-[-0.006em] dark:text-[#1877F2]">
            {showAiTraining
              ? "The collected data will be used to understand your content style, posting patterns, and audience engagement. This helps the AI create more personalized content for you."
              : "The collected data will be used to understand your content style, posting patterns, and audience engagement. This helps create more personalized content for you."}
          </AlertDescription>
        </Alert> */}

        {/* Footer Section */}
        <div className="flex flex-col gap-4 items-center">
          <p className="text-[10px] sm:text-xs text-muted-foreground text-center">
            {hasCollectedData
              ? showAiTraining
                ? "Data collected successfully. You can proceed to train the AI."
                : "Data collected successfully. You can proceed to the next step."
              : ""}
          </p>
          <div className="flex flex-col sm:flex-row gap-3 w-full justify-between">
            <Button
              onClick={() =>
                router.push(
                  "/social-studio/facebook-instagram/onboarding?step=3",
                )
              }
              variant="ghost"
              className="w-full sm:w-[7.3125rem] h-[3.25rem] !px-5 rounded-full text-base font-medium leading-[140%] bg-secondary text-primary flex items-center justify-between gap-[10px]"
            >
              <ArrowLeft className="w-4 h-4" />
              Back
            </Button>
            <Button
              onClick={() => router.push("/dashboard")}
              className="w-full sm:w-[19.125rem] h-[3.25rem] py-4 !px-5 rounded-full text-base font-medium leading-[140%] flex items-center justify-between shadow-lg hover:shadow-xl transition-all duration-200"
            >
              Complete Setup
              <NextIcon />
            </Button>
          </div>
        </div>
      </div>

      {/* Data Collection Modal */}
      {modalState.platform && (
        <DataCollectionModal
          isOpen={modalState.isOpen}
          onClose={closeDataCollectionModal}
          platform={modalState.platform}
          onConfirm={handleDataCollectionConfirm}
          isLoading={
            modalState.platform === "facebook"
              ? collectFacebookData.isPending
              : collectInstagramData.isPending
          }
        />
      )}
    </div>
  );
}
