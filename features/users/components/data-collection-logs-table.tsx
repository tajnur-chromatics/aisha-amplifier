import { format, formatDistanceToNow } from "date-fns";
import { ChevronDown, ChevronRight, RefreshCw, ShieldAlert, Timer } from "lucide-react";
import React from "react";
import { toast } from "sonner";
import FacebookLogo from "@/assets/logos/facebook";
import InstagramLogo from "@/assets/logos/instagram";
import TikTokColorfulLogo from "@/assets/logos/tiktok-colorful";
import { DotNetStackTrace } from "@/components/common/dotnet-stack-trace";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";
import { parseBackendTimestamp } from "@/utils/date";
import { useAnalyzeUserBrandData } from "../hooks/use-user-brand-data";
import {
  AdminActionTypeLabel,
  DataCollectionStatus,
  DataCollectionStatusLabel,
  ProcessCategoryLabel,
  UserDataCollectionLogDto,
} from "../types/data-collection-logs.types";

interface DataCollectionLogsTableProps {
  logs: UserDataCollectionLogDto[];
  expandedRowId: number | null;
  onToggleExpand: (id: number) => void;
  onReanalyzeSuccess?: () => void;
}

const statusConfig: Record<number, { label: string; className: string; dotClass: string }> = {
  [DataCollectionStatus.Started]: {
    label: DataCollectionStatusLabel[DataCollectionStatus.Started],
    className: "text-blue-700 dark:text-blue-300 bg-blue-50 dark:bg-blue-900/30 border-blue-200 dark:border-blue-800",
    dotClass: "bg-blue-500",
  },
  [DataCollectionStatus.Completed]: {
    label: DataCollectionStatusLabel[DataCollectionStatus.Completed],
    className:
      "text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-900/30 border-emerald-200 dark:border-emerald-800",
    dotClass: "bg-emerald-500",
  },
  [DataCollectionStatus.Failed]: {
    label: DataCollectionStatusLabel[DataCollectionStatus.Failed],
    className: "text-red-700 dark:text-red-300 bg-red-50 dark:bg-red-900/30 border-red-200 dark:border-red-800",
    dotClass: "bg-red-500",
  },
  [DataCollectionStatus.Skipped]: {
    label: DataCollectionStatusLabel[DataCollectionStatus.Skipped],
    className: "text-gray-700 dark:text-gray-300 bg-gray-50 dark:bg-gray-900/30 border-gray-200 dark:border-gray-800",
    dotClass: "bg-gray-400",
  },
};

const PlatformIcon = ({ platform }: { platform: string }) => {
  const normalized = platform.toLowerCase();
  if (normalized === "facebook") return <FacebookLogo className="w-4 h-4" />;
  if (normalized === "instagram") return <InstagramLogo className="w-4 h-4" />;
  if (normalized === "tiktok") return <TikTokColorfulLogo className="w-4 h-4" />;
  return <span className="text-xs text-muted-foreground capitalize">{platform}</span>;
};

const formatDuration = (ms: number) => {
  if (ms < 1000) return `${ms}ms`;
  if (ms < 60000) return `${(ms / 1000).toFixed(1)}s`;
  return `${(ms / 60000).toFixed(1)}m`;
};

const thClass = "font-bold text-neutral-900 dark:text-neutral-100 h-12";

export const DataCollectionLogsTable = ({
  logs,
  expandedRowId,
  onToggleExpand,
  onReanalyzeSuccess,
}: DataCollectionLogsTableProps) => {
  if (!logs || logs.length === 0) {
    return (
      <div className="p-8 border rounded-lg border-gray-200 dark:border-gray-800 text-center">
        <p className="text-sm text-muted-foreground">No data collection logs found</p>
      </div>
    );
  }

  return (
    <div className="w-full overflow-x-auto">
      <div className="min-w-[800px]">
        <Table>
          <TableHeader>
            <TableRow className="hover:bg-card border-b-2 border-neutral-400 dark:border-neutral-600">
              <TableHead className={`${thClass} w-8`} />
              <TableHead className={thClass}>Process</TableHead>
              <TableHead className={thClass}>Platform</TableHead>
              <TableHead className={thClass}>Status</TableHead>
              <TableHead className={thClass}>Duration</TableHead>
              <TableHead className={`${thClass} text-right`}>Started</TableHead>
              <TableHead className={thClass}>Actions</TableHead>
            </TableRow>
          </TableHeader>
          <tbody aria-hidden="true" className="table-row h-2" />
          <TableBody>
            {logs.map((log) => {
              const isExpanded = expandedRowId === log.userDataCollectionLogId;
              const isFailed = log.status === DataCollectionStatus.Failed;
              const config = statusConfig[log.status] ?? statusConfig[DataCollectionStatus.Started];
              const categoryLabel =
                ProcessCategoryLabel[log.processCategory as keyof typeof ProcessCategoryLabel] ??
                `Category ${log.processCategory}`;

              return (
                <React.Fragment key={log.userDataCollectionLogId}>
                  <TableRow
                    data-testid="data-collection-log-row"
                    className={`hover:bg-muted/50 cursor-pointer border-b border-neutral-300 dark:border-neutral-700 ${
                      isFailed ? "border-l-2 border-l-red-400 dark:border-l-red-600" : ""
                    }`}
                    onClick={() => onToggleExpand(log.userDataCollectionLogId)}
                  >
                    <TableCell className="h-12 w-8">
                      {isExpanded ? (
                        <ChevronDown className="w-4 h-4 text-muted-foreground" />
                      ) : (
                        <ChevronRight className="w-4 h-4 text-muted-foreground" />
                      )}
                    </TableCell>
                    <TableCell className="h-12">
                      <div className="flex flex-col">
                        <div className="flex items-center gap-1.5">
                          <span className="text-sm font-medium">{log.processName}</span>
                          {log.isAdminTriggered && (
                            <Tooltip>
                              <TooltipTrigger>
                                <ShieldAlert className="w-3.5 h-3.5 text-amber-500" />
                              </TooltipTrigger>
                              <TooltipContent>Admin Triggered</TooltipContent>
                            </Tooltip>
                          )}
                        </div>
                        <span className="text-xs text-muted-foreground">{categoryLabel}</span>
                      </div>
                    </TableCell>
                    <TableCell className="h-12">
                      <div className="flex items-center gap-1.5">
                        <PlatformIcon platform={log.platform} />
                        <span className="text-sm capitalize">{log.platform}</span>
                      </div>
                    </TableCell>
                    <TableCell className="h-12">
                      <Badge variant="outline" className={`gap-1.5 rounded-full text-xs ${config.className}`}>
                        <span className={`w-1.5 h-1.5 rounded-full ${config.dotClass}`} />
                        {config.label}
                      </Badge>
                    </TableCell>
                    <TableCell className="h-12">
                      <div className="flex items-center gap-1 text-sm">
                        <Timer className="w-3.5 h-3.5 text-muted-foreground" />
                        {formatDuration(log.durationInMilliseconds)}
                      </div>
                    </TableCell>
                    <TableCell className="h-12 text-sm text-muted-foreground whitespace-nowrap text-right">
                      <Tooltip>
                        <TooltipTrigger>
                          {formatDistanceToNow(parseBackendTimestamp(log.startedAt), { addSuffix: true })}
                        </TooltipTrigger>
                        <TooltipContent>
                          {format(parseBackendTimestamp(log.startedAt), "dd MMM, yyyy 'at' hh:mm:ss a")}
                        </TooltipContent>
                      </Tooltip>
                    </TableCell>
                    <TableCell className="h-12">
                      <ReanalyzeButton log={log} onSuccess={onReanalyzeSuccess} />
                    </TableCell>
                  </TableRow>

                  {/* Expanded Detail Row */}
                  {isExpanded && (
                    <TableRow className="hover:bg-transparent bg-muted/30">
                      <TableCell colSpan={7} className="p-0">
                        <ExpandedDetail log={log} />
                      </TableCell>
                    </TableRow>
                  )}
                </React.Fragment>
              );
            })}
          </TableBody>
          <tbody aria-hidden="true" className="table-row h-2" />
        </Table>
      </div>
    </div>
  );
};

const ExpandedDetail = ({ log }: { log: UserDataCollectionLogDto }) => {
  const isFailed = log.status === DataCollectionStatus.Failed;
  const hasErrorInfo = log.errorMessage || log.stackTrace || log.innerExceptionMessage;
  const actionLabel =
    AdminActionTypeLabel[log.adminActionType as keyof typeof AdminActionTypeLabel] ?? `Action ${log.adminActionType}`;

  return (
    <div className="px-6 py-4 space-y-4">
      {/* IDs & Timing */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
        <DetailItem label="Log ID" value={log.userDataCollectionLogId} />
        <DetailItem label="Brand ID" value={log.brandId} />
        <DetailItem label="Page Token ID" value={log.userPageTokenId} />
        <DetailItem label="Social Token ID" value={log.userSocialTokenId} />
        <DetailItem
          label="Started At"
          value={format(parseBackendTimestamp(log.startedAt), "dd MMM, yyyy 'at' hh:mm:ss a")}
        />
        <DetailItem
          label="Ended At"
          value={format(parseBackendTimestamp(log.endedAt), "dd MMM, yyyy 'at' hh:mm:ss a")}
        />
        <DetailItem label="Admin Action" value={actionLabel} />
        {log.isAdminTriggered && log.adminUserId && <DetailItem label="Admin User ID" value={log.adminUserId} />}
        {log.correlationId && <DetailItem label="Correlation ID" value={log.correlationId} />}
      </div>

      {/* Admin Notes */}
      {log.adminNotes && (
        <div>
          <p className="text-xs font-medium text-muted-foreground mb-1">Admin Notes</p>
          <p className="text-sm bg-card border rounded-md px-3 py-2">{log.adminNotes}</p>
        </div>
      )}

      {/* Metadata */}
      {log.metadata && (
        <div>
          <p className="text-xs font-medium text-muted-foreground mb-1">Metadata</p>
          <pre className="text-xs bg-card border rounded-md px-3 py-2 overflow-x-auto">{log.metadata}</pre>
        </div>
      )}

      {/* Error Details */}
      {isFailed && hasErrorInfo && (
        <div className="border border-red-200 dark:border-red-800 rounded-lg bg-red-50/50 dark:bg-red-900/10 p-4 space-y-3">
          <p className="text-xs font-semibold text-red-700 dark:text-red-400 uppercase tracking-wide">Error Details</p>
          {log.errorMessage && (
            <div>
              <p className="text-xs font-medium text-red-600 dark:text-red-400 mb-1">Message</p>
              <p className="text-sm text-red-800 dark:text-red-300">{log.errorMessage}</p>
            </div>
          )}
          {log.innerExceptionMessage && (
            <div>
              <p className="text-xs font-medium text-red-600 dark:text-red-400 mb-1">Inner Exception</p>
              <p className="text-sm text-red-800 dark:text-red-300">{log.innerExceptionMessage}</p>
            </div>
          )}
          {log.stackTrace && (
            <div>
              <p className="text-xs font-medium text-red-600 dark:text-red-400 mb-1">Stack Trace</p>
              <DotNetStackTrace stackTrace={log.stackTrace} />
            </div>
          )}
        </div>
      )}
    </div>
  );
};

const DetailItem = ({ label, value }: { label: string; value: string | number }) => (
  <div>
    <p className="text-xs text-muted-foreground">{label}</p>
    <p className="text-sm font-medium">{value}</p>
  </div>
);

interface ReanalyzeButtonProps {
  log: UserDataCollectionLogDto;
  onSuccess?: () => void;
}

const ReanalyzeButton = ({ log, onSuccess }: ReanalyzeButtonProps) => {
  const analyzeMutation = useAnalyzeUserBrandData();

  const handleReanalyze = () => {
    analyzeMutation.mutate(
      {
        userId: log.userId,
        brandId: log.brandId,
      },
      {
        onSuccess: (data) => {
          if (data.isSuccess) {
            toast.success(data.message || "Reanalysis triggered successfully");
            onSuccess?.();
          } else {
            toast.error(data.message || "Failed to trigger reanalysis");
          }
        },
        onError: (error: Error) => {
          toast.error(error.message || "Failed to trigger reanalysis");
        },
      },
    );
  };

  return (
    <Button
      size="sm"
      variant="outline"
      onClick={handleReanalyze}
      disabled={analyzeMutation.isPending}
      className="gap-1.5"
    >
      <RefreshCw className={cn("w-4 h-4", analyzeMutation.isPending && "animate-spin")} />
      {analyzeMutation.isPending ? "Reanalyzing..." : "Reanalyze"}
    </Button>
  );
};
