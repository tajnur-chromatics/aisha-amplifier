"use client";

import FacebookLogo from "@/assets/logos/facebook";
import InstagramLogo from "@/assets/logos/instagram";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useConnectedPages } from "@/features/social-connections/facebook/hooks/use-connected-pages";
import { Settings } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import PastPostsView from "./views/past-posts-view";
import ScheduledPostsView from "./views/scheduled-posts-view";
import SetupView from "./views/setup-view";

type Platform = "facebook" | "instagram";
type ViewTab = "scheduled" | "past";

export default function FacebookInstagramContainer() {
  const [activeTab, setActiveTab] = useState<ViewTab>("scheduled");
  const [activePlatform, setActivePlatform] = useState<Platform>("facebook");
  const [showSetup, setShowSetup] = useState(true); // Default to showing setup view

  const connectedPages = useConnectedPages();
  const router = useRouter();

  // Get the first connected page's userPageTokenId
  // In future, we might want to allow selection between multiple pages
  const firstPage = connectedPages.data?.[0];
  const userPageTokenId = firstPage?.userPageTokenId;

  // Check if the selected page has Instagram connected
  const hasInstagram = firstPage?.instagramUsername ? true : false;

  const handlePlatformChange = (platform: Platform) => {
    // If trying to switch to Instagram but no Instagram connected
    if (platform === "instagram" && !hasInstagram) {
      return;
    }
    setActivePlatform(platform);
    setShowSetup(false);
  };

  const handleSetupClick = () => {
    setShowSetup(!showSetup);
  };

  const handleTabChange = (value: string) => {
    setActiveTab(value as ViewTab);
    setShowSetup(false);
  };

  // Loading state
  if (connectedPages.isLoading) {
    return (
      <div className="w-full">
        <Skeleton className="h-10 w-64 mb-6" />
        <div className="flex items-center justify-between mb-6">
          <Skeleton className="h-8 w-48" />
          <div className="flex items-center gap-2">
            <Skeleton className="h-9 w-56" />
            <Skeleton className="h-9 w-24" />
          </div>
        </div>
        <Skeleton className="h-9 w-64 mb-6" />
        <div className="space-y-4">
          <Skeleton className="h-96 w-full" />
          <Skeleton className="h-96 w-full" />
        </div>
      </div>
    );
  }

  // If no connected pages, redirect to onboarding
  if (connectedPages.data && connectedPages.data.length === 0) {
    router.push("/social-studio/facebook-instagram/onboarding");
    return null;
  }

  if (showSetup) {
    return <SetupView onBack={() => setShowSetup(false)} />;
  }

  return (
    <div className="w-full">
      {/* Header with Platform Toggle */}
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold">Social Media Management</h1>

        <div className="flex items-center gap-2">
          {/* Platform Toggle Buttons */}
          <div className="flex items-center bg-white/80 dark:bg-black/40 backdrop-blur-md border border-gray-200 dark:border-gray-700 rounded-lg p-1 shadow-sm">
            <Button
              variant={activePlatform === "facebook" ? "default" : "ghost"}
              size="sm"
              onClick={() => handlePlatformChange("facebook")}
              className={`gap-2 transition-all ${
                activePlatform === "facebook"
                  ? "bg-blue-600 hover:bg-blue-700 text-white shadow-md"
                  : "hover:bg-gray-100 dark:hover:bg-gray-800/60 text-gray-700 dark:text-gray-300"
              }`}
            >
              <FacebookLogo className="w-4 h-4" />
              Facebook
            </Button>
            <Button
              variant={activePlatform === "instagram" ? "default" : "ghost"}
              size="sm"
              onClick={() => handlePlatformChange("instagram")}
              disabled={!hasInstagram}
              className={`gap-2 transition-all ${
                activePlatform === "instagram"
                  ? "bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white shadow-md"
                  : "hover:bg-gray-100 dark:hover:bg-gray-800/60 text-gray-700 dark:text-gray-300"
              } ${!hasInstagram ? "opacity-50 cursor-not-allowed" : ""}`}
            >
              <InstagramLogo className="w-4 h-4" />
              Instagram
            </Button>
          </div>

          {/* Setup Button */}
          <Button
            variant="outline"
            size="sm"
            onClick={handleSetupClick}
            className="gap-2 bg-white/80 dark:bg-black/40 backdrop-blur-md border-gray-200 dark:border-gray-700 hover:bg-gray-100 dark:hover:bg-gray-800/60"
          >
            <Settings className="w-4 h-4" />
            Setup
          </Button>
        </div>
      </div>

      {/* Tabs for Scheduled/Past Posts */}
      <Tabs
        value={activeTab}
        onValueChange={handleTabChange}
        className="w-full"
      >
        <TabsList className="mb-6 bg-white/80 dark:bg-black/40 backdrop-blur-md border border-gray-200 dark:border-gray-700 shadow-sm">
          <TabsTrigger value="scheduled">Scheduled Posts</TabsTrigger>
          <TabsTrigger value="past">Past Posts</TabsTrigger>
        </TabsList>

        <TabsContent value="scheduled" className="mt-0">
          <ScheduledPostsView
            platform={activePlatform}
            userPageTokenId={userPageTokenId}
          />
        </TabsContent>

        <TabsContent value="past" className="mt-0">
          <PastPostsView
            platform={activePlatform}
            userPageTokenId={userPageTokenId}
            pageName={firstPage?.pageName}
            instagramUsername={firstPage?.instagramUsername}
          />
        </TabsContent>
      </Tabs>
    </div>
  );
}
