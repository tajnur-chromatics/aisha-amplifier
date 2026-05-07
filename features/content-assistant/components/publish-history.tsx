import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { CheckCircle2, Clock, Eye } from "lucide-react";
import { format, formatDistanceToNow } from "date-fns";
import { parseBackendTimestamp } from "@/utils/date";
import type { AishaScheduler } from "@/features/aisha-scheduler/types";
import { SchedulerDetailSheet } from "@/features/aisha-scheduler/components/detail-sheet";
import { EditPostModal } from "@/features/content-studio/components/edit-post-modal";

interface PublishHistoryProps {
  logs: AishaScheduler[];
  onPublishAgain: () => void;
}

export function PublishHistory({ logs, onPublishAgain }: PublishHistoryProps) {
  const [selectedSchedulerId, setSelectedSchedulerId] = useState<number | null>(
    null,
  );

  const [editPost, setEditPost] = useState<AishaScheduler | null>(null);

  if (!logs || logs.length === 0) {
    return null;
  }

  // Sort logs by date (most recent first)
  const sortedLogs = [...logs]
    .filter((log) => log.publishedOn)
    .sort(
      (a, b) =>
        parseBackendTimestamp(b.publishedOn!).getTime() -
        parseBackendTimestamp(a.publishedOn!).getTime(),
    );

  if (sortedLogs.length === 0) return null;

  const mostRecentLog = sortedLogs[0];
  const publishedDate = parseBackendTimestamp(mostRecentLog.publishedOn!);

  // Get unique platforms
  const platforms = [...new Set(logs.map((log) => log.platform))];

  // Format the date
  const formattedDate = format(publishedDate, "MMM d, yyyy 'at' h:mm a");
  const timeAgo = formatDistanceToNow(publishedDate, { addSuffix: true });

  const handleViewDetails = (e: React.MouseEvent) => {
    e.stopPropagation();
    setSelectedSchedulerId(mostRecentLog.bentoSchedulerId);
  };

  return (
    <div className="space-y-3 p-4 bg-muted/50 rounded-lg border">
      {/* Status Badge */}
      <div className="flex items-center gap-2">
        <CheckCircle2 className="h-4 w-4 text-green-600 dark:text-green-400" />
        <span className="font-semibold text-sm">Already Published</span>
      </div>

      {/* Published Info */}
      <div className="space-y-2">
        <div className="flex items-start gap-2">
          <Clock className="h-4 w-4 text-muted-foreground mt-0.5" />
          <div className="flex-1">
            <p className="text-sm text-muted-foreground">
              Last published {timeAgo}
            </p>
            <p className="text-xs text-muted-foreground mt-0.5">
              {formattedDate}
            </p>
          </div>
        </div>

        {/* Platform and Account */}
        <div className="flex items-center gap-2 flex-wrap">
          <span className="text-xs text-muted-foreground">Published on:</span>
          {platforms.map((platform) => (
            <Badge key={platform} variant="outline" className="text-xs">
              {platform}
            </Badge>
          ))}
        </div>

        {/* Show count if multiple publishes */}
        {logs.length > 1 && (
          <p className="text-xs text-muted-foreground">
            Published {logs.length} time{logs.length > 1 ? "s" : ""} across{" "}
            {platforms.length} platform{platforms.length > 1 ? "s" : ""}
          </p>
        )}
      </div>

      {/* Action Buttons */}
      <div className="flex gap-2">
        <Button
          onClick={handleViewDetails}
          variant="outline"
          size="sm"
          className="flex-1"
          data-testid="publish-history-view-btn"
        >
          <Eye className="h-3.5 w-3.5 mr-1.5" />
          View
        </Button>
        <Button
          onClick={onPublishAgain}
          variant="outline"
          size="sm"
          className="flex-1"
          data-testid="publish-history-publish-again-btn"
        >
          Publish Again
        </Button>
      </div>

      {selectedSchedulerId && (
        <>
          <SchedulerDetailSheet
            schedulerId={selectedSchedulerId}
            open
            onOpenChange={(open) => !open && setSelectedSchedulerId(null)}
            onPostEdit={(post) => setEditPost(post)}
          />

          <EditPostModal
            post={editPost}
            open={!!editPost}
            onOpenChange={(open) => !open && setEditPost(null)}
          />
        </>
      )}
    </div>
  );
}
