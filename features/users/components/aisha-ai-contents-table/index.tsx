import { format, formatDistanceToNow } from "date-fns";
import { ChevronDown, ChevronRight } from "lucide-react";
import React from "react";

import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { BRAND } from "@/constants/brand";
import {
  AishaAIContent,
  AishaContentType,
  AishaContentTypeLabel,
  TriggeredFrom,
  TriggeredFromLabel,
} from "@/features/users/types/aisha-ai-contents.types";
import { parseBackendTimestamp } from "@/utils/date";

import { ContentTypeIcon } from "./content-type-icon";
import { ExpandedDetail } from "./expanded-detail";
import { ImageThumb } from "./image-thumb";
import { PlatformIcon } from "./platform-icon";
import { getStatusConfig } from "./utils";

interface AishaAIContentsTableProps {
  contents: AishaAIContent[];
  expandedRowId: number | null;
  onToggleExpand: (id: number) => void;
}

const thClass = "font-bold text-neutral-900 dark:text-neutral-100 h-12";

export const AishaAIContentsTable = ({ contents, expandedRowId, onToggleExpand }: AishaAIContentsTableProps) => {
  if (!contents || contents.length === 0) {
    return (
      <div className="p-8 border rounded-lg border-gray-200 dark:border-gray-800 text-center">
        <p className="text-sm text-muted-foreground">No {BRAND.aiName} contents found</p>
      </div>
    );
  }

  return (
    <div className="w-full overflow-x-auto">
      <div className="min-w-[1250px]">
        <Table>
          <TableHeader>
            <TableRow className="hover:bg-card border-b-2 border-neutral-400 dark:border-neutral-600">
              <TableHead className={`${thClass} w-8`} />
              <TableHead className={thClass}>Content ID</TableHead>
              <TableHead className={thClass}>User</TableHead>
              <TableHead className={thClass}>Generated</TableHead>
              <TableHead className={thClass}>Reference</TableHead>
              <TableHead className={thClass}>Type</TableHead>
              <TableHead className={thClass}>Source</TableHead>
              <TableHead className={thClass}>Platform</TableHead>
              <TableHead className={thClass}>Status</TableHead>
              <TableHead className={thClass}>Post Sentiment</TableHead>
              <TableHead className={thClass}>Engagement</TableHead>
              <TableHead className={`${thClass} text-right`}>Created</TableHead>
            </TableRow>
          </TableHeader>
          <tbody aria-hidden="true" className="table-row h-2" />
          <TableBody>
            {contents.map((content) => {
              const statusConfig = getStatusConfig(content.schedulerStatus);

              return (
                <React.Fragment key={content.bentoAIContentId}>
                  <TableRow
                    data-testid="aisha-content-row"
                    className="hover:bg-muted/50 cursor-pointer border-b border-neutral-300 dark:border-neutral-700"
                    onClick={() => onToggleExpand(content.bentoAIContentId)}
                  >
                    <TableCell className="h-12 w-8">
                      {expandedRowId === content.bentoAIContentId ? (
                        <ChevronDown className="w-4 h-4 text-muted-foreground" />
                      ) : (
                        <ChevronRight className="w-4 h-4 text-muted-foreground" />
                      )}
                    </TableCell>
                    <TableCell className="h-16">
                      <div className="flex flex-col">
                        <span className="text-xs font-mono text-muted-foreground">#{content.bentoAIContentId}</span>
                        <span className="text-xs text-muted-foreground">
                          {content.requestId ? `${content.requestId.slice(0, 8)}...` : "-"}
                        </span>
                      </div>
                    </TableCell>
                    <TableCell className="h-16">
                      <div className="flex flex-col">
                        <span className="text-sm font-medium">User #{content.userId}</span>
                        <span className="text-xs text-muted-foreground">{content.userEmail}</span>
                      </div>
                    </TableCell>
                    <TableCell className="h-16">
                      {(content.contentType === AishaContentType.Image ||
                        content.contentType === AishaContentType.Video) &&
                      content.mediaUrl ? (
                        <ImageThumb
                          src={content.mediaUrl}
                          label="Generated"
                          isVideo={content.contentType === AishaContentType.Video}
                        />
                      ) : (
                        <span className="text-xs text-muted-foreground">-</span>
                      )}
                    </TableCell>
                    <TableCell className="h-16">
                      {content.referenceImageUrl ? (
                        <ImageThumb src={content.referenceImageUrl} label="Reference" />
                      ) : (
                        <span className="text-xs text-muted-foreground">-</span>
                      )}
                    </TableCell>
                    <TableCell className="h-16">
                      <div className="flex items-center gap-2">
                        <ContentTypeIcon contentType={content.contentType} />
                        <span className="text-sm capitalize">
                          {AishaContentTypeLabel[content.contentType as AishaContentType] ||
                            `Type ${content.contentType}`}
                        </span>
                      </div>
                    </TableCell>
                    <TableCell className="h-16">
                      <Badge variant="outline" className="rounded-full text-xs">
                        {TriggeredFromLabel[content.triggeredFrom as TriggeredFrom] ||
                          `Source ${content.triggeredFrom}`}
                      </Badge>
                    </TableCell>
                    <TableCell className="h-16">
                      {content.schedulerPlatform ? (
                        <div className="flex items-center gap-1.5">
                          <PlatformIcon platform={content.schedulerPlatform} />
                          <span className="text-sm capitalize">{content.schedulerPlatform}</span>
                        </div>
                      ) : (
                        <span className="text-xs text-muted-foreground">-</span>
                      )}
                    </TableCell>
                    <TableCell className="h-16">
                      {content.schedulerStatus !== null && content.schedulerStatus !== undefined ? (
                        <Badge variant="outline" className={`gap-1.5 rounded-full text-xs ${statusConfig.className}`}>
                          <span className={`w-1.5 h-1.5 rounded-full ${statusConfig.dotClass}`} />
                          {statusConfig.label}
                        </Badge>
                      ) : (
                        <span className="text-xs text-muted-foreground">-</span>
                      )}
                    </TableCell>
                    <TableCell className="h-16">
                      {content.postSentiment ? (
                        <Badge variant="outline" className="rounded-full text-xs capitalize">
                          {content.postSentiment}
                        </Badge>
                      ) : (
                        <span className="text-xs text-muted-foreground">-</span>
                      )}
                    </TableCell>
                    <TableCell className="h-16">
                      {content.engagementScore !== null && content.engagementScore !== undefined ? (
                        <span className="text-sm font-medium text-blue-600 dark:text-blue-400">
                          {content.engagementScore.toFixed(1)}
                        </span>
                      ) : (
                        <span className="text-xs text-muted-foreground">-</span>
                      )}
                    </TableCell>
                    <TableCell className="h-16 text-sm text-muted-foreground whitespace-nowrap text-right">
                      <Tooltip>
                        <TooltipTrigger>
                          {formatDistanceToNow(parseBackendTimestamp(content.createdAt), { addSuffix: true })}
                        </TooltipTrigger>
                        <TooltipContent>
                          {format(parseBackendTimestamp(content.createdAt), "dd MMM, yyyy 'at' hh:mm:ss a")}
                        </TooltipContent>
                      </Tooltip>
                    </TableCell>
                  </TableRow>

                  {expandedRowId === content.bentoAIContentId && (
                    <TableRow className="hover:bg-transparent bg-muted/30">
                      <TableCell colSpan={12} className="p-0">
                        <ExpandedDetail content={content} />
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
