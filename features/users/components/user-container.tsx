"use client";

import { AlertCircle } from "lucide-react";
import { useParams, useSearchParams } from "next/navigation";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { useUser } from "@/features/users/hooks/use-users";
import { DataCollectionLogsContainer } from "./data-collection-logs-container";
import { UserAiPersonaProfilesContainer } from "./user-ai-persona-profiles-container";
import { UserBillingContainer } from "./user-billing-container";
import { UserBrandsContainer } from "./user-brands-container";
import UserCard, { UserCardSkeleton } from "./user-card";
import { normalizeUserDetailTab } from "./user-detail-tabs";
import { UserPagePreferencesContainer } from "./user-page-preferences-container";

export const UserContainer = () => {
  const params = useParams();
  const searchParams = useSearchParams();
  const id: number = Number(params?.userId);
  const activeTab = normalizeUserDetailTab(searchParams.get("tab"));
  const { user, isLoading, error } = useUser(id);

  if (isLoading) {
    return <UserCardSkeleton />;
  }

  if (error) {
    return (
      <Alert variant="destructive">
        <AlertCircle className="h-4 w-4" />
        <AlertDescription>Failed to load user information. Please try again later.</AlertDescription>
      </Alert>
    );
  }

  if (!user) {
    return (
      <div className="rounded-xl border bg-card p-8 text-center">
        <AlertCircle className="h-10 w-10 text-muted-foreground/40 mx-auto mb-3" />
        <p className="text-sm font-medium">No User Found</p>
        <p className="text-xs text-muted-foreground mt-1">
          This user may not exist or you may not have permission to view their details.
        </p>
      </div>
    );
  }

  switch (activeTab) {
    case "brands":
      return <UserBrandsContainer userId={user.userId} embedded />;
    case "billing":
      return <UserBillingContainer userId={user.userId} embedded />;
    case "ai-personas":
      return <UserAiPersonaProfilesContainer userId={user.userId} embedded />;
    case "page-preferences":
      return <UserPagePreferencesContainer userId={user.userId} embedded />;
    case "data-collection-logs":
      return <DataCollectionLogsContainer userId={user.userId} userName={user.name} embedded />;
    case "overview":
    default:
      return <UserCard user={user} />;
  }
};
