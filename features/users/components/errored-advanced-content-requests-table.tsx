import { format, formatDistanceToNow } from "date-fns";
import { AlertCircle } from "lucide-react";
import FacebookLogo from "@/assets/logos/facebook";
import InstagramLogo from "@/assets/logos/instagram";
import TikTokColorfulLogo from "@/assets/logos/tiktok-colorful";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { parseBackendTimestamp } from "@/utils/date";
import { ErroredAdvancedContentRequest } from "../types/errored-advanced-content.types";

interface ErroredAdvancedContentRequestsTableProps {
  requests: ErroredAdvancedContentRequest[];
}

const PlatformIcon = ({ platform }: { platform: string }) => {
  const normalized = platform.toLowerCase();
  if (normalized === "facebook") return <FacebookLogo className="w-4 h-4" />;
  if (normalized === "instagram") return <InstagramLogo className="w-4 h-4" />;
  if (normalized === "tiktok") return <TikTokColorfulLogo className="w-4 h-4" />;
  return <span className="text-xs text-muted-foreground capitalize">{platform}</span>;
};

const thClass = "font-bold text-neutral-900 dark:text-neutral-100 h-12";

export const ErroredAdvancedContentRequestsTable = ({ requests }: ErroredAdvancedContentRequestsTableProps) => {
  if (!requests || requests.length === 0) {
    return (
      <div className="p-8 border rounded-lg border-gray-200 dark:border-gray-800 text-center">
        <p className="text-sm text-muted-foreground">No error requests found</p>
      </div>
    );
  }

  return (
    <div className="w-full overflow-x-auto">
      <div className="min-w-[1000px]">
        <Table>
          <TableHeader>
            <TableRow className="hover:bg-card border-b-2 border-neutral-400 dark:border-neutral-600">
              <TableHead className={thClass}>Request ID</TableHead>
              <TableHead className={thClass}>User</TableHead>
              <TableHead className={thClass}>Platform</TableHead>
              <TableHead className={thClass}>Content Type</TableHead>
              <TableHead className={thClass}>Post Type</TableHead>
              <TableHead className={thClass}>Target Date</TableHead>
              <TableHead className={thClass}>Error</TableHead>
              <TableHead className={`${thClass} text-right`}>Created</TableHead>
            </TableRow>
          </TableHeader>
          <tbody aria-hidden="true" className="table-row h-2" />
          <TableBody>
            {requests.map((request) => (
              <TableRow
                key={request.advanceContentCreationRequestId}
                className="hover:bg-muted/50 border-b border-neutral-300 dark:border-neutral-700 border-l-2 border-l-red-400 dark:border-l-red-600"
              >
                <TableCell className="h-16">
                  <div className="flex flex-col">
                    <span className="text-xs font-mono text-muted-foreground">
                      {request.requestId ? `${request.requestId.slice(0, 8)}...` : "-"}
                    </span>
                    <span className="text-xs text-muted-foreground">#{request.advanceContentCreationRequestId}</span>
                  </div>
                </TableCell>
                <TableCell className="h-16">
                  <div className="flex flex-col">
                    <span className="text-sm font-medium">User #{request.userId}</span>
                    <span className="text-xs text-muted-foreground">{request.userEmail}</span>
                  </div>
                </TableCell>
                <TableCell className="h-16">
                  <div className="flex items-center gap-1.5">
                    <PlatformIcon platform={request.platform} />
                    <span className="text-sm capitalize">{request.platform}</span>
                  </div>
                </TableCell>
                <TableCell className="h-16">
                  <div className="flex flex-col text-xs">
                    <span className="font-medium capitalize">{request.contentType}</span>
                    {request.contentSubType && <span className="text-muted-foreground">{request.contentSubType}</span>}
                  </div>
                </TableCell>
                <TableCell className="h-16">
                  <Badge variant="outline" className="rounded-full text-xs capitalize">
                    {request.postType}
                  </Badge>
                </TableCell>
                <TableCell className="h-16 text-sm text-muted-foreground whitespace-nowrap">
                  <Tooltip>
                    <TooltipTrigger>
                      {formatDistanceToNow(parseBackendTimestamp(request.targetDate), { addSuffix: true })}
                    </TooltipTrigger>
                    <TooltipContent>
                      {format(parseBackendTimestamp(request.targetDate), "dd MMM, yyyy 'at' hh:mm:ss a")}
                    </TooltipContent>
                  </Tooltip>
                </TableCell>
                <TableCell className="h-16 max-w-[300px]">
                  <div className="flex items-start gap-2">
                    <AlertCircle className="w-4 h-4 text-red-500 mt-0.5 flex-shrink-0" />
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <span className="text-sm text-red-700 dark:text-red-300 line-clamp-2 cursor-help">
                          {request.error || "Unknown error"}
                        </span>
                      </TooltipTrigger>
                      <TooltipContent className="max-w-md">
                        <p className="text-sm">{request.error || "Unknown error"}</p>
                      </TooltipContent>
                    </Tooltip>
                  </div>
                </TableCell>
                <TableCell className="h-16 text-sm text-muted-foreground whitespace-nowrap text-right">
                  <Tooltip>
                    <TooltipTrigger>
                      {formatDistanceToNow(parseBackendTimestamp(request.createdAt), { addSuffix: true })}
                    </TooltipTrigger>
                    <TooltipContent>
                      {format(parseBackendTimestamp(request.createdAt), "dd MMM, yyyy 'at' hh:mm:ss a")}
                    </TooltipContent>
                  </Tooltip>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
          <tbody aria-hidden="true" className="table-row h-2" />
        </Table>
      </div>
    </div>
  );
};
