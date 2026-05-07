"use client";

import { Button } from "@/components/ui/button";
import { useTrainAI } from "@/features/social/ai-training/hooks/use-train-ai";
import { ArrowLeft, CheckCircle2, Loader2, Zap } from "lucide-react";
import FacebookLogo from "@/assets/logos/facebook";
import InstagramLogo from "@/assets/logos/instagram";
import NextIcon from "@/assets/icons/next-icon";
import { useRouter } from "next/navigation";
import { useState } from "react";

export default function TrainAI() {
  const [isTrainingComplete, setIsTrainingComplete] = useState(false);
  const [showSuccessScreen, setShowSuccessScreen] = useState(false);
  const trainAI = useTrainAI();
  const router = useRouter();

  const handleTrainAI = () => {
    trainAI.mutate(undefined, {
      onSuccess: () => {
        setIsTrainingComplete(true);
      },
    });
  };

  const handleComplete = () => {
    setShowSuccessScreen(true);
  };

  const handleNavigateToInstagram = () => {
    router.push("/collected-instagram-posts");
  };

  const handleNavigateToFacebook = () => {
    router.push("/collected-facebook-posts");
  };

  const handleNavigateToDashboard = () => {
    router.push("/dashboard");
  };

  // Show success screen after completion
  if (showSuccessScreen) {
    return (
      <div className="w-full overflow-hidden border-0 shadow-xl rounded-lg md:rounded-[1.5rem] p-4 sm:p-6 md:p-[2.25rem] bg-white/35 dark:bg-white/10">
        <div className="flex flex-col gap-6 sm:gap-8 md:gap-[3rem]">
          <div>
            <div className="text-center space-y-6 sm:space-y-8 max-w-xl mx-auto">
              {/* Success Icon */}
              <div className="flex justify-center">
                <div className="relative">
                  <div className="absolute inset-0 bg-green-500/20 blur-2xl rounded-full" />
                  <div className="relative bg-white dark:bg-gray-900 p-4 sm:p-5 md:p-6 rounded-full shadow-lg">
                    <CheckCircle2 className="w-12 h-12 sm:w-16 sm:h-16 md:w-20 md:h-20 text-green-500" />
                  </div>
                </div>
              </div>

              {/* Success Message */}
              <div className="space-y-3 sm:space-y-4">
                <h2 className="text-2xl font-medium leading-none text-center capitalize">
                  Setup Complete!
                </h2>
                <p className="text-sm font-normal leading-[140%] text-center capitalize text-muted-foreground">
                  Your AI assistant is ready. Start exploring your collected
                  posts:
                </p>
              </div>

              {/* Action Buttons */}
              <div className="flex flex-col sm:flex-row gap-3 justify-center pt-2 sm:pt-4">
                <Button
                  onClick={handleNavigateToInstagram}
                  className="w-full sm:w-auto h-[3.25rem] py-[0.9375rem] px-8 rounded-full text-base font-medium leading-[140%] bg-[#1F263E] hover:bg-[#1F263E]/90 text-white flex items-center justify-center gap-2 shadow-lg hover:shadow-xl transition-all duration-200"
                >
                  <InstagramLogo className="h-4 w-4 sm:h-5 sm:w-5" />
                  View Instagram Posts
                </Button>
                <Button
                  onClick={handleNavigateToFacebook}
                  className="w-full sm:w-auto h-[3.25rem] py-[0.9375rem] px-8 rounded-full text-base font-medium leading-[140%] bg-[#1877F2] hover:bg-[#1877F2]/90 text-white flex items-center justify-center gap-2 shadow-lg hover:shadow-xl transition-all duration-200"
                >
                  <FacebookLogo className="h-4 w-4 sm:h-5 sm:w-5" />
                  View Facebook Posts
                </Button>
              </div>

              {/* Secondary Link */}
              <div className="pt-2 sm:pt-4">
                <button
                  onClick={handleNavigateToDashboard}
                  className="text-[10px] sm:text-xs text-muted-foreground hover:text-primary underline underline-offset-4 transition-colors"
                >
                  Or go to dashboard
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full overflow-hidden border-0 shadow-xl rounded-lg md:rounded-[1.5rem] p-4 sm:p-6 md:p-[2.25rem] bg-white/35 dark:bg-white/10">
      <div className="flex flex-col gap-6 sm:gap-8 md:gap-[3rem]">
        {/* Header Section */}
        <div>
          <div className="flex justify-center mb-4 sm:mb-6 md:mb-8">
            <div className="relative">
              <div className="absolute inset-0 bg-blue-500/10 blur-2xl rounded-full" />
              <div className="relative flex items-center gap-[-8px]">
                <div className="bg-white/40 dark:bg-black/20 p-2 sm:p-3 md:p-4 !rounded-full shadow-lg border border-gray-100 dark:border-gray-700">
                  <FacebookLogo className="w-8 h-8 sm:w-10 sm:h-10 md:w-14 md:h-14" />
                </div>
                <div className="bg-white/40 dark:bg-black/20 p-2 sm:p-3 md:p-4 !rounded-full shadow-lg border border-gray-100 dark:border-gray-700 -ml-2 sm:-ml-3 md:-ml-4">
                  <InstagramLogo className="w-8 h-8 sm:w-10 sm:h-10 md:w-14 md:h-14" />
                </div>
              </div>
            </div>
          </div>

          <div className="text-center space-y-3 sm:space-y-4 max-w-xl mx-auto">
            <h2 className="text-2xl font-medium leading-none text-center capitalize">
              Train Your AI Assistant
            </h2>
            <p className="text-sm font-normal leading-[140%] text-center capitalize text-muted-foreground">
              Train the AI model with your collected data to understand your
              unique brand voice, content style, and audience preferences.
            </p>
          </div>
        </div>

        {/* Action Section */}
        <div>
          <div className="space-y-3 sm:space-y-4">
            {/* AI Training Card */}
            <div className="border border-gray-200 dark:border-gray-700 rounded-xl p-4 sm:p-6 md:p-8">
              <div className="flex flex-col items-center space-y-4 sm:space-y-6">
                {isTrainingComplete ? (
                  <>
                    <div className="relative">
                      <div className="absolute inset-0 bg-green-500/20 blur-2xl rounded-full" />
                      <div className="relative bg-white dark:bg-gray-900 p-3 sm:p-4 rounded-full shadow-lg">
                        <CheckCircle2 className="w-12 h-12 sm:w-14 sm:h-14 md:w-16 md:h-16 text-green-500" />
                      </div>
                    </div>
                    <div className="text-center space-y-2 sm:space-y-3">
                      <h3 className="text-lg sm:text-xl font-semibold text-green-600 dark:text-green-400">
                        Training Complete!
                      </h3>
                      <p className="text-sm font-normal leading-[140%] text-muted-foreground">
                        Your AI assistant is now ready to help you create
                        amazing content.
                      </p>
                    </div>
                  </>
                ) : (
                  <>
                    <Button
                      onClick={handleTrainAI}
                      disabled={trainAI.isPending || isTrainingComplete}
                      className="w-full sm:w-auto h-[3.25rem] py-[0.9375rem] !px-8 rounded-full text-base font-medium leading-[140%] flex items-center justify-center gap-2 shadow-lg hover:shadow-xl transition-all duration-200"
                    >
                      {trainAI.isPending ? (
                        <>
                          <Loader2 className="h-4 w-4 sm:h-5 sm:w-5 animate-spin" />
                          Training AI Model...
                        </>
                      ) : (
                        <>Train AI Model</>
                      )}
                    </Button>
                  </>
                )}
              </div>
            </div>

            {/* Info Box */}
            <div className="bg-gradient-to-r from-purple-50 to-pink-50 dark:from-purple-950/20 dark:to-pink-950/20 border border-purple-200 dark:border-purple-800/30 rounded-xl p-2.5 sm:p-3 md:p-4">
              <div className="flex gap-2 sm:gap-3">
                <Zap className="h-4 w-4 sm:h-5 sm:w-5 text-purple-600 dark:text-purple-400 flex-shrink-0 mt-0.5" />
                <div className="text-xs sm:text-sm">
                  <p className="text-purple-800 dark:text-purple-200 font-medium mb-1">
                    AI Capabilities
                  </p>
                  <p className="text-purple-700 dark:text-purple-300">
                    Once trained, your AI will help you create posts, suggest
                    captions, optimize posting times, and maintain consistent
                    brand voice across all your content.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Footer Info */}
      <div className="pt-6">
        <div className="flex flex-col gap-4 items-center">
          <p className="text-[10px] sm:text-xs text-muted-foreground text-center">
            {isTrainingComplete
              ? "Training complete! You can now go back or continue from the dashboard."
              : "Train your AI model to unlock personalized content creation."}
          </p>
          <div className="flex flex-col sm:flex-row gap-3 w-full justify-between">
            <Button
              onClick={() =>
                router.push(
                  "/social-studio/facebook-instagram/onboarding?step=4"
                )
              }
              variant="ghost"
              className={`w-full  h-[3.25rem] !px-5 rounded-full text-base font-medium leading-[140%] bg-secondary text-primary flex items-center justify-center gap-[10px] sm:w-[7.3125rem]`}
            >
              <ArrowLeft className="w-4 h-4" />
              Back
            </Button>
            <Button
              onClick={() => router.push("/dashboard")}
              className="w-full sm:w-[19.125rem] h-[3.25rem] py-4 !px-5 rounded-full text-base font-medium leading-[140%] flex items-center justify-between shadow-lg hover:shadow-xl transition-all duration-200"
            >
              Continue to Dashboard
              <NextIcon />
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
