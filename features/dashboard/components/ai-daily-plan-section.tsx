"use client";

import { ArrowRight, CalendarOff, ChevronLeft, ChevronRight } from "lucide-react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { SchedulerDetailSheet } from "@/features/aisha-scheduler/components/detail-sheet";
import { AishaScheduler } from "@/features/aisha-scheduler/types";
import { getActivityIcon } from "@/features/brand-dashboard/utils";
import { EditPostModal } from "@/features/content-studio/components/edit-post-modal";
import { cn } from "@/lib/utils";
import { ActivityStatus, DashboardActivity } from "../types";
import { ACTIVITY_FEATURE_MAP, CRITICAL_ACTIVITY_TYPES } from "../utils/constants";

interface AiDailyPlanSectionProps {
  upcomingActivities: DashboardActivity[];
  totalActivities: number;
}

interface UniqueBrand {
  brandId: number;
  brandName: string;
  brandLogoUrl: string;
  activityCount: number;
}

export function AiDailyPlanSection({ upcomingActivities, totalActivities }: AiDailyPlanSectionProps) {
  const router = useRouter();
  const [showAllModal, setShowAllModal] = useState(false);
  const [showBrandPicker, setShowBrandPicker] = useState(false);
  const [selectedItem, setSelectedItem] = useState<{
    schedulerId: number;
    activityType: number;
  } | null>(null);
  const [editPost, setEditPost] = useState<AishaScheduler | null>(null);

  // Sort: ongoing (1) first, then others
  const sortedActivities = useMemo(() => {
    return [...upcomingActivities].sort((a, b) => {
      if (a.activityStatus === ActivityStatus.Ongoing && b.activityStatus !== ActivityStatus.Ongoing) return -1;
      if (a.activityStatus !== ActivityStatus.Ongoing && b.activityStatus === ActivityStatus.Ongoing) return 1;
      return 0;
    });
  }, [upcomingActivities]);

  // Extract unique brands from activities
  const uniqueBrands = useMemo<UniqueBrand[]>(() => {
    const map = new Map<number, UniqueBrand>();
    for (const a of upcomingActivities) {
      const existing = map.get(a.brandId);
      if (existing) {
        existing.activityCount++;
      } else {
        map.set(a.brandId, {
          brandId: a.brandId,
          brandName: a.brandName,
          brandLogoUrl: a.brandLogoUrl,
          activityCount: 1,
        });
      }
    }
    return Array.from(map.values());
  }, [upcomingActivities]);

  const displayActivities = sortedActivities.slice(0, 3);

  // Get brand info from first activity if available
  const firstActivity = upcomingActivities[0];
  const brandName = firstActivity?.brandName;
  const brandLogoUrl = firstActivity?.brandLogoUrl;

  const handleBrandSelect = (brandId: number) => {
    setShowAllModal(false);
    setShowBrandPicker(false);
    router.push(`/brands/${brandId}/calendar`);
  };

  const handleModalClose = (open: boolean) => {
    setShowAllModal(open);
    if (!open) setShowBrandPicker(false);
  };

  const handleViewScheduler = (entityId: number, activityType: number) => {
    setSelectedItem({ schedulerId: entityId, activityType });
  };

  return (
    <>
      <div className="p-5 bg-white/35 dark:bg-white/5 rounded-xl h-full flex flex-col">
        <div className="mb-3 flex-1 flex flex-col">
          <div className="flex items-center justify-between mb-4">
            <h1 className="font-medium text-[20px]">Today's AI Plan</h1>
            <p className="text-sm">
              {totalActivities} activit{totalActivities !== 1 ? "ies" : "y"}
            </p>
          </div>
          <div
            className={cn(
              "bg-white/50 dark:bg-white/10 rounded-lg px-2 py-4",
              displayActivities.length === 0 && "flex-1 flex flex-col",
            )}
          >
            {displayActivities.length > 0 ? (
              <>
                <div className="flex items-center justify-between mb-5">
                  <div className="flex items-center gap-2">
                    {brandLogoUrl ? (
                      <Image
                        src={brandLogoUrl}
                        width={48}
                        height={48}
                        className="w-9 h-9 rounded-full object-cover"
                        alt={brandName || "Brand"}
                      />
                    ) : (
                      <div className="w-12 h-12 rounded-xl bg-gray-200 dark:bg-gray-700 flex items-center justify-center">
                        <span className="text-lg font-medium">{brandName?.charAt(0) || "B"}</span>
                      </div>
                    )}
                    <div className="grid gap-0.5">
                      <p>{brandName || "Your Brand"}</p>
                      <p className="text-sm text-gray-500">
                        {totalActivities} activit{totalActivities !== 1 ? "ies" : "y"} planned
                      </p>
                    </div>
                  </div>
                </div>

                <div className="grid gap-2 mb-5">
                  {displayActivities.map((activity, index) => (
                    <ActivityRow
                      key={`${activity.brandId}-${activity.activityType}-${index}`}
                      activity={activity}
                      onViewScheduler={handleViewScheduler}
                      onNavigate={router.push}
                    />
                  ))}
                </div>
              </>
            ) : (
              <div className="flex flex-col items-center justify-center flex-1 text-center">
                <div className="rounded-full bg-muted p-4 mb-3">
                  <CalendarOff className="h-8 w-8 text-muted-foreground" />
                </div>
                <p className="text-sm font-medium text-foreground">No upcoming activities</p>
                <p className="text-xs text-muted-foreground mt-1">AI will plan activities once brands are set up</p>
              </div>
            )}
            {displayActivities.length > 0 && (
              <button onClick={() => setShowAllModal(true)} className="w-full cursor-pointer">
                <div className="breathing-border w-full rounded-xl p-0.5">
                  <div className="rounded-xl p-1.5 bg-white dark:bg-[#3D3D45] flex items-center justify-center">
                    <p className="flex items-center gap-2 text-sm text-[#155DFC] dark:text-[#739af0]">
                      View Full Today&apos;s AI Plan <ArrowRight className="w-4 h-4" />
                    </p>
                  </div>
                </div>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Full AI Plan Drawer */}
      <Sheet open={showAllModal} onOpenChange={handleModalClose}>
        <SheetContent
          side="right"
          className="w-full max-w-[100vw] sm:max-w-[28rem] p-0 gap-0 flex flex-col [&>button]:hidden"
        >
          {showBrandPicker ? (
            <>
              <SheetHeader className="px-4 py-3 border-b border-border">
                <SheetTitle className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setShowBrandPicker(false)}
                    className="rounded-lg p-1 hover:bg-gray-100 dark:hover:bg-white/10 cursor-pointer"
                  >
                    <ChevronLeft className="w-5 h-5" />
                  </button>
                  Select Brand
                </SheetTitle>
              </SheetHeader>
              <div className="flex-1 overflow-y-auto p-4">
                <div className="grid gap-1">
                  {uniqueBrands.map((brand) => (
                    <button
                      type="button"
                      key={brand.brandId}
                      onClick={() => handleBrandSelect(brand.brandId)}
                      className="flex items-center gap-3 p-3 rounded-lg hover:bg-gray-100 dark:hover:bg-white/5 transition-colors cursor-pointer w-full text-left"
                    >
                      {brand.brandLogoUrl ? (
                        <Image
                          src={brand.brandLogoUrl}
                          alt={brand.brandName}
                          width={36}
                          height={36}
                          className="rounded-full object-cover"
                        />
                      ) : (
                        <div className="w-9 h-9 rounded-full bg-gray-200 dark:bg-white/10 flex items-center justify-center text-sm font-medium">
                          {brand.brandName.charAt(0).toUpperCase()}
                        </div>
                      )}
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium truncate">{brand.brandName}</p>
                        <p className="text-xs text-gray-500">
                          {brand.activityCount} activit
                          {brand.activityCount !== 1 ? "ies" : "y"}
                        </p>
                      </div>
                      <ChevronRight className="w-4 h-4 text-gray-400 shrink-0" />
                    </button>
                  ))}
                </div>
              </div>
            </>
          ) : (
            <>
              <SheetHeader className="px-4 py-3 border-b border-border">
                <SheetTitle>
                  Today&apos;s AI Plan — {totalActivities} activit
                  {totalActivities !== 1 ? "ies" : "y"}
                </SheetTitle>
              </SheetHeader>
              <div className="flex-1 overflow-y-auto p-4">
                <div className="grid gap-2">
                  {sortedActivities.map((activity, index) => (
                    <ActivityRow
                      key={`drawer-${activity.brandId}-${activity.activityType}-${index}`}
                      activity={activity}
                      onViewScheduler={handleViewScheduler}
                      onNavigate={router.push}
                    />
                  ))}
                  {sortedActivities.length === 0 && (
                    <p className="text-sm text-muted-foreground text-center py-8">No activities planned for today</p>
                  )}
                </div>
              </div>
              <div className="p-4 border-t border-border">
                <button type="button" onClick={() => setShowBrandPicker(true)} className="w-full cursor-pointer">
                  <div className="breathing-border w-full rounded-xl p-0.5">
                    <div className="rounded-xl p-1.5 bg-white dark:bg-[#3D3D45] flex items-center justify-center">
                      <p className="flex items-center gap-2 text-sm text-[#155DFC] dark:text-[#739af0]">
                        Open Full Calendar <ArrowRight className="w-4 h-4" />
                      </p>
                    </div>
                  </div>
                </button>
              </div>
            </>
          )}
        </SheetContent>
      </Sheet>

      <SchedulerDetailSheet
        schedulerId={selectedItem?.schedulerId ?? null}
        open={!!selectedItem}
        onOpenChange={(open) => !open && setSelectedItem(null)}
        activityType={selectedItem?.activityType}
        onPostEdit={(post) => setEditPost(post)}
      />

      <EditPostModal post={editPost} open={!!editPost} onOpenChange={(open) => !open && setEditPost(null)} />
    </>
  );
}

function ActivityRow({
  activity,
  onViewScheduler,
  onNavigate,
}: {
  activity: DashboardActivity;
  onViewScheduler: (entityId: number, activityType: number) => void;
  onNavigate: (url: string) => void;
}) {
  const { activityType, brandId, entityId } = activity;
  const isCritical = CRITICAL_ACTIVITY_TYPES.includes(activityType);
  const feature = ACTIVITY_FEATURE_MAP[activityType as keyof typeof ACTIVITY_FEATURE_MAP];

  const isContentStudio = feature === "content-studio";

  let redirectUrl = `/brands/${brandId}/${feature}?details=${entityId}`;
  if (feature === "engagement-center") redirectUrl += "&tab=all";

  return (
    <div className="flex items-center justify-between bg-white/55 dark:bg-black/5 rounded-lg p-2">
      <div className="flex items-center gap-2">
        <div className="rounded-lg bg-[#20263A0D] dark:bg-white/5 p-3 shrink-0">{getActivityIcon(activity)}</div>
        <div className="grid gap-0.5">
          <p>{activity.title}</p>
          <p className="text-sm text-gray-500">{activity.description}</p>
        </div>
      </div>

      {isContentStudio ? (
        entityId > 0 && (
          <button
            className={cn(
              "flex items-center justify-center h-8 w-16 min-w-16 rounded-md font-medium text-xs cursor-pointer",
              isCritical ? "bg-red-500/10 text-red-500" : "bg-blue-500/10 text-blue-500",
            )}
            onClick={() => onViewScheduler(entityId, activityType)}
          >
            {isCritical ? "Review" : "View"}
          </button>
        )
      ) : (
        <button
          className={cn(
            "flex items-center justify-center h-8 w-16 min-w-16 rounded-md font-medium text-xs cursor-pointer",
            isCritical ? "bg-red-500/10 text-red-500" : "bg-blue-500/10 text-blue-500",
          )}
          onClick={() => onNavigate(redirectUrl)}
        >
          {isCritical ? "Review" : "View"}
        </button>
      )}
    </div>
  );
}
