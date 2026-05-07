"use client";
import { AdminDashboardOverviewContainer } from "@/features/admin-dashboard-new/components/containers/dashboard-overview-container";

export default function AdminDashboardPage() {

  return (
    <div className="container mx-auto px-2 sm:px-4 py-4 sm:py-6 space-y-6 sm:space-y-8">
      <AdminDashboardOverviewContainer/>

    </div>
  );
}