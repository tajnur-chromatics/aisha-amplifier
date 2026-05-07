"use client";

import { Button } from "@/components/ui/button";
import { Calendar } from "lucide-react";
import Link from "next/link";
import { useBrandContext } from "@/context/brand-context";
import type { PlatformType } from "@/features/scheduling/types";

interface ScheduledPostsCalendarViewProps {
  selectedPlatform: PlatformType | "all";
  publishedFilter: "all" | "published" | "not-published";
}

export function ScheduledPostsCalendarView({
  selectedPlatform: _selectedPlatform,
  publishedFilter: _publishedFilter,
}: ScheduledPostsCalendarViewProps) {
  const { selectedBrand } = useBrandContext();
  const calendarPath = selectedBrand
    ? `/brands/${selectedBrand.brandId}/calendar`
    : "/brands";

  return (
    <div className="flex flex-col items-center justify-center h-full gap-4 text-center p-6">
      <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center">
        <Calendar className="w-8 h-8 text-primary" />
      </div>
      <div className="space-y-2">
        <h3 className="text-lg font-semibold">Calendar View Available</h3>
        <p className="text-sm text-muted-foreground max-w-md">
          We&apos;ve moved the calendar view to a dedicated page with improved features
          including drag-and-drop rescheduling and a better weekly overview.
        </p>
      </div>
      <Button asChild>
        <Link href={calendarPath}>
          <Calendar className="w-4 h-4 mr-2" />
          Go to Calendar
        </Link>
      </Button>
    </div>
  );
}
