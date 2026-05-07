"use client";

import { Button } from "@/components/ui/button";
import { Users } from "lucide-react";

interface TargetAudienceEmptyStateProps {
  onAddClick: () => void;
}

export default function TargetAudienceEmptyState({
  onAddClick,
}: TargetAudienceEmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center py-16 px-4">
      <div className="bg-purple-50 dark:bg-purple-950/30 p-6 rounded-2xl mb-6">
        <Users className="w-16 h-16 text-purple-600 dark:text-purple-400" />
      </div>
      <h3 className="text-xl font-semibold mb-2">No Target Audiences Yet</h3>
      <p className="text-sm text-muted-foreground text-center max-w-md mb-6">
        Define your target audience to help AI create content that resonates
        with your ideal customers.
      </p>
      <Button onClick={onAddClick} size="lg">
        Add target Audience
      </Button>
    </div>
  );
}
