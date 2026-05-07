"use client";
import { AdminDashboardHeader } from "@/features/admin-dashboard-new/components/ui/admin-dashboard-header";
import { useState } from "react";
import { useUserEngagement } from "@/features/admin-dashboard-new/hooks/use-admin-new-endpoints";

export function UserEngagementContainer() {
  const [selectedDays, setSelectedDays] = useState<number>(30);
  const {
    data: userEngagement,
    isLoading,
    refetch,
  } = useUserEngagement(selectedDays);
  return (
    <div className="container mx-auto px-2 sm:px-4 py-4 sm:py-6 space-y-6 sm:space-y-8 overflow-hidden">
      <AdminDashboardHeader
        title="User Engagement"
        selectedDays={selectedDays}
        onDaysChange={setSelectedDays}
        onRefresh={refetch}
        showBadge={true}
        isLoading={isLoading}
      />
      {/* rest components */}
      <h1 className="text-lg italic text-green-500">
        Contents are on the way...
      </h1>
    </div>
  );
}
