import { useCallback, useEffect, useMemo, useState } from "react";
import type { AccountSelection, PlatformKey, TimingMode } from "@/features/aisha-scheduler/types/schedule.types";
import type { ConnectedPage } from "@/features/brand/types";
import type { TikTokConnectionStatus } from "@/features/social-connections/tiktok/types";

/** Returns a default date + HH:mm string one hour from now, rounded to the next full hour */
function getDefaultScheduleTime() {
  const d = new Date();
  d.setHours(d.getHours() + 1, 0, 0, 0);
  const time = `${d.getHours().toString().padStart(2, "0")}:00`;
  return { date: d, time };
}

interface UseScheduleFormParams {
  open: boolean;
  platformsProp?: string[];
  activePages: ConnectedPage[];
  tiktokConnection: TikTokConnectionStatus | undefined;
  hasAiRecommendations?: boolean;
  isLoadingTimes?: boolean;
}

export function useScheduleForm({
  open,
  platformsProp,
  activePages,
  tiktokConnection,
  hasAiRecommendations = true,
  isLoadingTimes = false,
}: UseScheduleFormParams) {
  const [timingMode, setTimingMode] = useState<TimingMode>("ai");
  const [selectedPlatforms, setSelectedPlatforms] = useState<PlatformKey[]>([]);
  const [accountSelections, setAccountSelections] = useState<Record<string, AccountSelection>>({});
  const [tiktokSelected, setTiktokSelected] = useState(false);
  const [tiktokWhenToPublish, setTiktokWhenToPublish] = useState<string>();
  const [tiktokManualDate, setTiktokManualDate] = useState<Date>();
  const [tiktokManualTime, setTiktokManualTime] = useState<string>("");
  const [addPlatformOpen, setAddPlatformOpen] = useState(false);

  const platformConnectionStatus = useMemo<Record<PlatformKey, boolean>>(
    () => ({
      facebook: activePages.some((p) => p.pageName && p.loginMethod !== "instagram"),
      instagram: activePages.some((p) => p.instagramUserId && p.instagramUsername),
      tiktok: tiktokConnection?.isConnected ?? false,
    }),
    [activePages, tiktokConnection],
  );

  // Reset when dialog opens
  useEffect(() => {
    if (open) {
      const preSelected = (platformsProp ?? []).filter((p): p is PlatformKey =>
        ["facebook", "instagram", "tiktok"].includes(p),
      );
      const defaults = getDefaultScheduleTime();
      setTimingMode(hasAiRecommendations ? "ai" : "manual");
      setSelectedPlatforms(preSelected.length ? preSelected : []);
      setAccountSelections({});
      setTiktokSelected(preSelected.includes("tiktok"));
      setTiktokWhenToPublish(undefined);
      setTiktokManualDate(defaults.date);
      setTiktokManualTime(defaults.time);
      setAddPlatformOpen(false);
    }
  }, [open, platformsProp, hasAiRecommendations]);

  // Fall back to manual when AI data loads and is empty
  useEffect(() => {
    if (open && !hasAiRecommendations && !isLoadingTimes && timingMode === "ai") {
      setTimingMode("manual");
    }
  }, [open, hasAiRecommendations, isLoadingTimes, timingMode]);

  const getAccountsForPlatform = useCallback(
    (platform: PlatformKey): ConnectedPage[] => {
      if (platform === "facebook")
        return activePages
          .filter((p) => !!p.pageName && p.loginMethod !== "instagram")
          .map((p) => ({
            ...p,
            platform,
          }));
      if (platform === "instagram")
        return activePages
          .filter((p) => p.instagramUserId && p.instagramUsername)
          .map((p) => ({
            ...p,
            platform,
          }));
      return [];
    },
    [activePages],
  );

  // Sync account selections when platforms change
  useEffect(() => {
    const newSelections: Record<string, AccountSelection> = {};
    const defaults = getDefaultScheduleTime();

    for (const platform of selectedPlatforms) {
      if (platform === "tiktok") continue;
      const accounts = getAccountsForPlatform(platform);
      for (const account of accounts) {
        const key = `${account.platform}-${account.userPageTokenId}`;
        if (!(key in newSelections)) {
          newSelections[key] = accountSelections[key] ?? {
            checked: true,
            manualDate: defaults.date,
            manualTime: defaults.time,
          };
        }
      }
    }
    setAccountSelections(newSelections);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedPlatforms, activePages]);

  const getWhenToPublish = useCallback(
    (key: string): string | null => {
      const sel = accountSelections[key];
      if (!sel?.checked) return null;

      if (timingMode === "ai") {
        return sel.whenToPublish ?? null;
      }

      if (sel.manualDate && sel.manualTime) {
        const [hours, minutes] = sel.manualTime.split(":");
        const combined = new Date(sel.manualDate);
        combined.setHours(parseInt(hours, 10));
        combined.setMinutes(parseInt(minutes, 10));
        combined.setSeconds(0);
        if (combined <= new Date()) return null;
        return combined.toISOString();
      }
      return null;
    },
    [accountSelections, timingMode],
  );

  const handleTogglePlatform = (platform: PlatformKey) => {
    if (!platformConnectionStatus[platform]) return;
    if (selectedPlatforms.includes(platform)) {
      setSelectedPlatforms((prev) => prev.filter((p) => p !== platform));
      if (platform === "tiktok") {
        setTiktokSelected(false);
        setTiktokWhenToPublish(undefined);
      }
    } else {
      setSelectedPlatforms((prev) => [...prev, platform]);
      if (platform === "tiktok") setTiktokSelected(true);
    }
  };

  const handleAccountToggle = (platform: PlatformKey, userPageTokenId: number) => {
    const key = `${platform}-${userPageTokenId}`;
    setAccountSelections((prev) => ({
      ...prev,
      [key]: {
        ...prev[key],
        checked: !prev[key]?.checked,
      },
    }));
  };

  const handleAccountTimeSelect = (platform: PlatformKey, userPageTokenId: number, isoString: string) => {
    const key = `${platform}-${userPageTokenId}`;
    setAccountSelections((prev) => ({
      ...prev,
      [key]: {
        ...prev[key],
        whenToPublish: isoString,
      },
    }));
  };

  const handleAccountManualDate = (platform: PlatformKey, userPageTokenId: number, date: Date | undefined) => {
    const key = `${platform}-${userPageTokenId}`;
    setAccountSelections((prev) => ({
      ...prev,
      [key]: {
        ...prev[key],
        manualDate: date,
      },
    }));
  };

  const handleAccountManualTime = (platform: PlatformKey, userPageTokenId: number, time: string) => {
    const key = `${platform}-${userPageTokenId}`;
    setAccountSelections((prev) => ({
      ...prev,
      [key]: {
        ...prev[key],
        manualTime: time,
      },
    }));
  };

  const canSchedule = useMemo(() => {
    if (selectedPlatforms.length === 0) return false;

    const nonTiktokPlatforms = selectedPlatforms.filter((p) => p !== "tiktok");
    if (nonTiktokPlatforms.length > 0) {
      const hasCheckedAccount = Object.values(accountSelections).some((s) => s.checked);
      if (!hasCheckedAccount) return false;

      for (const [key, sel] of Object.entries(accountSelections)) {
        if (!sel.checked) continue;
        const whenToPublish = getWhenToPublish(key);
        if (!whenToPublish) return false;
      }
    }

    if (selectedPlatforms.includes("tiktok") && tiktokSelected) {
      if (timingMode === "ai" && !tiktokWhenToPublish) return false;
      if (timingMode === "manual" && (!tiktokManualDate || !tiktokManualTime)) return false;
    }

    return true;
  }, [
    selectedPlatforms,
    accountSelections,
    timingMode,
    tiktokSelected,
    tiktokWhenToPublish,
    tiktokManualDate,
    tiktokManualTime,
    getWhenToPublish,
  ]);

  return {
    // State
    timingMode,
    selectedPlatforms,
    accountSelections,
    tiktokSelected,
    tiktokWhenToPublish,
    tiktokManualDate,
    tiktokManualTime,
    addPlatformOpen,
    // Computed
    platformConnectionStatus,
    canSchedule,
    // Handlers
    setTimingMode,
    setAddPlatformOpen,
    handleTogglePlatform,
    handleAccountToggle,
    handleAccountTimeSelect,
    handleAccountManualDate,
    handleAccountManualTime,
    setTiktokSelected,
    setTiktokWhenToPublish,
    setTiktokManualDate,
    setTiktokManualTime,
    // Getters
    getAccountsForPlatform,
    getWhenToPublish,
  };
}
