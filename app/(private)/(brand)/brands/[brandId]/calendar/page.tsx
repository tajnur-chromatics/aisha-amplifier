"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import { useBrandContext } from "@/context/brand-context";
import { AIPlanningPage } from "@/features/ai-content-planning/components/ai-planning-page";
import { SchedulerDetailSheet } from "@/features/aisha-scheduler/components/detail-sheet";
import { useAllAishaSchedulers, useUpdateAishaScheduler } from "@/features/aisha-scheduler/hooks";
import type {
  AishaScheduler,
  AishaSchedulerParams,
  UpdateAishaSchedulerRequest,
} from "@/features/aisha-scheduler/types";
import { AishaContentType, AishaSchedulerStatus } from "@/features/aisha-scheduler/types";
import { useCalendarNavigation } from "@/features/calendar/hooks/use-calendar-navigation";
import {
  useDayGroupedPosts,
  useMonthGroupedPosts,
  useWeekGroupedPosts,
} from "@/features/calendar/hooks/use-grouped-posts";
import {
  createDateWithHourAndMinute,
  getDayBounds,
  getMonthBounds,
  getWeekBounds,
} from "@/features/calendar/utils/calendar-helpers";
import { EditPostModal } from "@/features/content-studio/components/edit-post-modal";
import { useIsMobile } from "@/hooks/use-mobile";
import { formatDateForBackend } from "@/utils/date";
import { CalendarDayView } from "./components/calendar-day-view";
import { CalendarHeader } from "./components/calendar-header";
import { CalendarMonthView } from "./components/calendar-month-view";
import type { AllBrandsPlatformFilter } from "./components/calendar-sub-header";
import { CalendarSubHeader } from "./components/calendar-sub-header";
import { CalendarWeekView } from "./components/calendar-week-view";
// Mobile components
import { CalendarMobileDayView } from "./components/mobile/calendar-mobile-day-view";
import { CalendarMobileMonthView } from "./components/mobile/calendar-mobile-month-view";
import { CalendarMobileWeekView } from "./components/mobile/calendar-mobile-week-view";
import { CalendarMobileHeader } from "./components/mobile/header/calendar-mobile-header";
import { CalendarMobileSubHeader } from "./components/mobile/header/calendar-mobile-sub-header";
import type { CalendarFilters, CalendarTabId, PostTypeFilter } from "./types";

// Map PostTypeFilter to AishaContentType for server-side filtering
const postTypeToContentType = (postType: PostTypeFilter): AishaContentType | undefined => {
  switch (postType) {
    case "text":
      return AishaContentType.Text;
    case "image":
      return AishaContentType.Image;
    case "video":
      return AishaContentType.Video;
    case "all":
    default:
      return undefined;
  }
};

export default function CalendarPage() {
  const navigation = useCalendarNavigation();
  const isMobile = useIsMobile();
  const { selectedBrand, isBrandReady } = useBrandContext();

  const [activeTab, setActiveTab] = useState<CalendarTabId>("all");

  const [filters, setFilters] = useState<CalendarFilters>({
    platform: "all",
    status: "all",
    accountId: undefined,
  });

  const handleTabChange = (tab: CalendarTabId) => {
    setActiveTab(tab);
    if (tab === "ai-planning") return;
    setFilters((prev) => ({ ...prev, status: tab }));
  };

  const [selectedPlatform, setSelectedPlatform] = useState<AllBrandsPlatformFilter>("all");
  const [selectedPageId, setSelectedPageId] = useState<string | undefined>();
  const [selectedPostType, setSelectedPostType] = useState<PostTypeFilter>("all");

  const [editPost, setEditPost] = useState<AishaScheduler | null>(null);

  // Mobile week view: selected day within the week
  const [mobileSelectedDay, setMobileSelectedDay] = useState<Date>(navigation.currentDate);

  // Keep mobileSelectedDay in sync when navigation changes
  useEffect(() => {
    setMobileSelectedDay(navigation.currentDate);
  }, [navigation.currentDate]);

  // Unified modal state — single modal for both scheduled and published posts
  const [selectedPost, setSelectedPost] = useState<AishaScheduler | null>(null);

  // Calculate date range based on current view
  const dateRange = useMemo(() => {
    switch (navigation.view) {
      case "day":
        return getDayBounds(navigation.currentDate);
      case "week":
        return getWeekBounds(navigation.currentDate);
      case "month":
        return getMonthBounds(navigation.currentDate);
      default:
        return getWeekBounds(navigation.currentDate);
    }
  }, [navigation.view, navigation.currentDate]);

  // Map tab/filter to AishaSchedulerStatus for API query
  const mapTabToStatus = (tab: CalendarTabId, filterStatus: string): AishaSchedulerStatus | undefined => {
    const statusMap: Record<string, AishaSchedulerStatus> = {
      scheduled: AishaSchedulerStatus.Scheduled,
      published: AishaSchedulerStatus.Published,
      draft: AishaSchedulerStatus.Draft,
      blocked: AishaSchedulerStatus.Blocked,
      failed: AishaSchedulerStatus.Failed,
    };

    if (tab !== "all" && tab !== "ai-planning") {
      return statusMap[tab];
    }

    return statusMap[filterStatus] ?? undefined;
  };

  // Derive AishaSchedulerParams from filters
  const aishaParams = useMemo((): AishaSchedulerParams => {
    let userPageTokenId: number | undefined;
    if (selectedPageId) {
      const [prefix, id] = selectedPageId.split("-");
      if (prefix === "fb" || prefix === "ig") {
        userPageTokenId = parseInt(id, 10);
      }
    }

    const platformValue = selectedPlatform === "all" ? undefined : selectedPlatform;
    const resolvedPlatform = platformValue ?? (filters.platform === "all" ? undefined : filters.platform);

    return {
      Status: mapTabToStatus(activeTab, filters.status),
      Platform: resolvedPlatform,
      ContentType: postTypeToContentType(selectedPostType),
      UserPageTokenId: userPageTokenId ?? filters.accountId,
      BrandId: selectedBrand?.brandId,
      FromDate: dateRange.start.toISOString(),
      ToDate: dateRange.end.toISOString(),
    };
  }, [activeTab, filters, dateRange, selectedPlatform, selectedPageId, selectedPostType, selectedBrand?.brandId]);

  // Fetch ALL pages of AishaScheduler[] — auto-paginates to load complete data
  const {
    data: schedules,
    isLoading,
    isFullyLoaded,
    loadedUpToDate,
  } = useAllAishaSchedulers(isBrandReady ? aishaParams : undefined, isBrandReady);

  // Update mutation for drag-and-drop rescheduling
  const updateAishaScheduler = useUpdateAishaScheduler();

  // Group posts by day and hour
  const weekGroupedPosts = useWeekGroupedPosts(schedules, navigation.currentDate);
  const monthGroupedPosts = useMonthGroupedPosts(schedules, navigation.currentDate);
  const dayGroupedPosts = useDayGroupedPosts(schedules, navigation.currentDate);
  const groupedPosts = navigation.view === "month" ? monthGroupedPosts : weekGroupedPosts;

  // Handle post click — opens unified modal for any post
  const handlePostClick = useCallback((post: AishaScheduler) => {
    setSelectedPost(post);
  }, []);

  // Navigate to day view for a specific date (from "+See details" in month/week)
  const handleDayNavigate = useCallback(
    (date: Date) => {
      navigation.setDate(date);
      navigation.setView("day");
    },
    [navigation],
  );

  const handleSlotClick = useCallback((_date: Date, _hour: number) => {}, []);
  const handleDaySlotClick = useCallback((_date: Date, _hour: number, _minute: number) => {}, []);

  // Reschedule via drag-and-drop (week/month view)
  const handlePostReschedule = useCallback(
    (postId: number, newDate: Date, newHour: number) => {
      const schedule = schedules?.find((s) => s.bentoSchedulerId === postId);
      if (!schedule) {
        toast.error("Schedule not found");
        return;
      }

      const originalDate = new Date(schedule.whenToPublish);
      const newDateTime = createDateWithHourAndMinute(newDate, newHour, originalDate.getMinutes());
      const newPublishTime = formatDateForBackend(newDateTime);

      const updateRequest: UpdateAishaSchedulerRequest = {
        bentoSchedulerId: postId,
        whenToPublish: newPublishTime,
        platform: schedule.platform,
        userPageTokenId: schedule.userPageTokenId,
      };

      updateAishaScheduler.mutate(updateRequest);
    },
    [schedules, updateAishaScheduler],
  );

  // Reschedule via drag-and-drop (day view — minute precision)
  const handleDayPostReschedule = useCallback(
    (postId: number, newDate: Date, newHour: number, newMinute: number) => {
      const schedule = schedules?.find((s) => s.bentoSchedulerId === postId);
      if (!schedule) {
        toast.error("Schedule not found");
        return;
      }

      const newDateTime = createDateWithHourAndMinute(newDate, newHour, newMinute);
      const newPublishTime = formatDateForBackend(newDateTime);

      const updateRequest: UpdateAishaSchedulerRequest = {
        bentoSchedulerId: postId,
        whenToPublish: newPublishTime,
        platform: schedule.platform,
        userPageTokenId: schedule.userPageTokenId,
      };

      updateAishaScheduler.mutate(updateRequest);
    },
    [schedules, updateAishaScheduler],
  );

  const showCalendar = activeTab !== "ai-planning";

  return (
    <div
      className="flex flex-col h-[calc(100vh-120px)] w-full overflow-hidden rounded-xl"
      style={{ contain: "strict" }}
    >
      {/* ========== Desktop Header: md and above ========== */}
      <div className="hidden md:block">
        <CalendarHeader
          currentDate={navigation.currentDate}
          view={navigation.view}
          monthLabel={navigation.monthLabel}
          weekRange={navigation.weekRange}
          activeTab={activeTab}
          onTabChange={handleTabChange}
          filters={filters}
          onFiltersChange={setFilters}
          onPrevious={navigation.goToPrevious}
          onNext={navigation.goToNext}
          onViewChange={navigation.setView}
          onToday={navigation.goToToday}
          onDateSelect={navigation.setDate}
        />
      </div>

      {/* ========== Mobile Header: below md ========== */}
      <div className="md:hidden">
        <CalendarMobileHeader
          currentDate={navigation.currentDate}
          view={navigation.view}
          monthLabel={navigation.monthLabel}
          weekRange={navigation.weekRange}
          activeTab={activeTab}
          onTabChange={handleTabChange}
          onPrevious={navigation.goToPrevious}
          onNext={navigation.goToNext}
          onViewChange={navigation.setView}
          onToday={navigation.goToToday}
        />
      </div>

      {showCalendar && (
        <>
          {/* ========== Desktop Body: md and above ========== */}
          {!isMobile && (
            <div className="hidden md:flex flex-1 min-h-0 overflow-hidden mt-2">
              <div className="h-full w-full flex flex-col rounded-xl border border-border overflow-hidden">
                <CalendarSubHeader
                  activeTab={activeTab}
                  filters={{
                    selectedPlatform: selectedPlatform,
                    onPlatformChange: setSelectedPlatform,
                    selectedPageId: selectedPageId,
                    onPageChange: setSelectedPageId,
                    selectedPostType: selectedPostType,
                    onPostTypeChange: setSelectedPostType,
                  }}
                />

                <div className="flex-1 min-h-0 transition-all duration-300 ease-out p-3 bg-[#F6F6F6] dark:bg-card">
                  <div className="h-full transition-all duration-300 ease-out border border-black/10 dark:border-border rounded-xl overflow-hidden">
                    {navigation.view === "week" && (
                      <CalendarWeekView
                        weekDays={navigation.weekDays}
                        groupedPosts={groupedPosts}
                        schedules={schedules}
                        onPostClick={handlePostClick}
                        onSlotClick={handleSlotClick}
                        onPostReschedule={handlePostReschedule}
                        onDayNavigate={handleDayNavigate}
                        isFiltering={false}
                        isLoading={isLoading}
                        loadedUpToDate={loadedUpToDate}
                        isFullyLoaded={isFullyLoaded}
                      />
                    )}
                    {navigation.view === "day" && (
                      <CalendarDayView
                        currentDate={navigation.currentDate}
                        groupedPosts={dayGroupedPosts}
                        schedules={schedules}
                        onPostClick={handlePostClick}
                        onSlotClick={handleDaySlotClick}
                        onPostReschedule={handleDayPostReschedule}
                        isFiltering={false}
                        isLoading={isLoading}
                      />
                    )}
                    {navigation.view === "month" && (
                      <CalendarMonthView
                        currentDate={navigation.currentDate}
                        groupedPosts={groupedPosts}
                        schedules={schedules}
                        isFiltering={false}
                        isLoading={isLoading}
                        onPostClick={handlePostClick}
                        onPostReschedule={handlePostReschedule}
                        onDayNavigate={handleDayNavigate}
                        loadedUpToDate={loadedUpToDate}
                        isFullyLoaded={isFullyLoaded}
                      />
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ========== Mobile Body: below md ========== */}
          {isMobile && (
            <div className="md:hidden flex flex-col flex-1 min-h-0 overflow-hidden">
              {/* Mobile filters */}
              <CalendarMobileSubHeader
                selectedPlatform={selectedPlatform}
                onPlatformChange={setSelectedPlatform}
                selectedPageId={selectedPageId}
                onPageChange={setSelectedPageId}
                selectedPostType={selectedPostType}
                onPostTypeChange={setSelectedPostType}
              />

              {/* Mobile views */}
              <div className="flex-1 min-h-0 flex flex-col overflow-hidden">
                {navigation.view === "week" && (
                  <CalendarMobileWeekView
                    weekDays={navigation.weekDays}
                    selectedDay={mobileSelectedDay}
                    onDaySelect={setMobileSelectedDay}
                    schedules={schedules}
                    isLoading={false}
                    onPostClick={handlePostClick}
                  />
                )}
                {navigation.view === "day" && (
                  <CalendarMobileDayView
                    currentDate={navigation.currentDate}
                    schedules={schedules}
                    isLoading={false}
                    onPostClick={handlePostClick}
                  />
                )}
                {navigation.view === "month" && (
                  <CalendarMobileMonthView
                    currentDate={navigation.currentDate}
                    groupedPosts={groupedPosts}
                    schedules={schedules}
                    isLoading={false}
                    onPostClick={handlePostClick}
                  />
                )}
              </div>
            </div>
          )}
        </>
      )}

      {!showCalendar && <AIPlanningPage />}

      <SchedulerDetailSheet
        schedulerId={selectedPost?.bentoSchedulerId ?? null}
        open={!!selectedPost}
        onOpenChange={(open) => !open && setSelectedPost(null)}
        initialData={selectedPost ?? undefined}
        onPostEdit={(post) => setEditPost(post)}
        onDeleteSuccess={() => setSelectedPost(null)}
      />

      <EditPostModal post={editPost} open={!!editPost} onOpenChange={(open) => !open && setEditPost(null)} />
    </div>
  );
}
