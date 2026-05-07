import { useRef, useState, useEffect, useCallback, useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { getSchedulesByContentId } from "@/features/aisha-scheduler/services/aisha-scheduler.service";
import { AishaSchedulerStatus } from "@/features/aisha-scheduler/types";

const QUERY_KEY = "schedulesByContentId";

export const useSchedulesByContentId = (
  bentoAIContentId: number | undefined
) => {
  const ref = useRef<HTMLDivElement>(null);
  const [hasBeenVisible, setHasBeenVisible] = useState(false);

  const handleIntersection = useCallback(
    (entries: IntersectionObserverEntry[]) => {
      const [entry] = entries;
      if (entry.isIntersecting && !hasBeenVisible) {
        setHasBeenVisible(true);
      }
    },
    [hasBeenVisible]
  );

  useEffect(() => {
    const element = ref.current;
    if (!element || !bentoAIContentId) return;

    const observer = new IntersectionObserver(handleIntersection, {
      threshold: 0.1,
    });

    observer.observe(element);

    return () => {
      observer.disconnect();
    };
  }, [bentoAIContentId, handleIntersection]);

  const query = useQuery({
    queryKey: [QUERY_KEY, bentoAIContentId],
    queryFn: () => getSchedulesByContentId(bentoAIContentId!),
    enabled: hasBeenVisible && !!bentoAIContentId,
    refetchOnWindowFocus: false,
    staleTime: 5 * 60 * 1000,
  });

  const publishedSchedules = useMemo(
    () =>
      query.data?.filter(
        (s) => s.status === AishaSchedulerStatus.Published
      ) ?? [],
    [query.data]
  );

  const pendingSchedules = useMemo(
    () =>
      query.data?.filter(
        (s) =>
          s.status === AishaSchedulerStatus.Scheduled ||
          s.status === AishaSchedulerStatus.Draft
      ) ?? [],
    [query.data]
  );

  return {
    ref,
    schedules: query.data ?? [],
    publishedSchedules,
    pendingSchedules,
    isLoading: query.isLoading,
  };
};
