import { format } from "date-fns";
import {
  AishaAIContent,
  AishaContentType,
  AishaContentTypeLabel,
  AishaSchedulerStatus,
  AishaSchedulerStatusLabel,
  TriggeredFrom,
  TriggeredFromLabel,
} from "@/features/users/types/aisha-ai-contents.types";
import { parseBackendTimestamp } from "@/utils/date";

import { DetailItem } from "./detail-item";
import { formatContent, highlightHashtags, parseSentimentData } from "./utils";

export const ExpandedDetail = ({ content }: { content: AishaAIContent }) => {
  const sentimentData = parseSentimentData(content.sentimentAnalysisJson);
  const isVideo = content.contentType === AishaContentType.Video;
  const isImage = content.contentType === AishaContentType.Image;

  return (
    <div className="px-6 py-4 space-y-4">
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-2 text-xs">
        <DetailItem label="User" value={`#${content.userId}`} />
        <DetailItem label="Type" value={AishaContentTypeLabel[content.contentType as AishaContentType] || "-"} />
        <DetailItem label="Source" value={TriggeredFromLabel[content.triggeredFrom as TriggeredFrom] || "-"} />
        <DetailItem label="Platform" value={content.schedulerPlatform || "-"} />
        <DetailItem
          label="Status"
          value={AishaSchedulerStatusLabel[content.schedulerStatus as AishaSchedulerStatus] || "-"}
        />
        <DetailItem label="Brand Mode" value={content.brandMode ? "Yes" : "No"} />
        <DetailItem
          label="Engagement"
          value={
            content.engagementScore !== null && content.engagementScore !== undefined
              ? content.engagementScore?.toFixed(1)
              : "-"
          }
        />
        <DetailItem label="Sentiment" value={content.postSentiment || "-"} />
        <DetailItem label="Created" value={format(parseBackendTimestamp(content.createdAt), "MMM dd, yyyy")} />
        {content.schedulerWhenToPublish && (
          <DetailItem
            label="Scheduled"
            value={format(parseBackendTimestamp(content.schedulerWhenToPublish), "MMM dd, yyyy")}
          />
        )}
      </div>

      {(isImage || isVideo || content.referenceImageUrl) && (
        <div className="flex gap-4 items-start">
          {(isImage || isVideo) && content.mediaUrl && (
            <div className="flex-1 min-w-0">
              <h4 className="text-xs font-semibold text-muted-foreground mb-2">
                {isVideo ? "Video Preview" : "Generated Image"}
              </h4>
              <div className="relative rounded-lg overflow-hidden border bg-muted">
                {isVideo ? (
                  <video
                    src={content.mediaUrl}
                    controls
                    className="w-full h-auto max-h-[400px] object-contain"
                    onError={(e) => {
                      (e.target as HTMLVideoElement).style.display = "none";
                    }}
                  />
                ) : (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={content.mediaUrl}
                    alt="Generated content"
                    className="w-full h-auto max-h-[400px] object-contain"
                    onError={(e) => {
                      (e.target as HTMLImageElement).style.display = "none";
                    }}
                  />
                )}
              </div>
            </div>
          )}

          {content.referenceImageUrl && (
            <div className="flex-1 min-w-0">
              <h4 className="text-xs font-semibold text-muted-foreground mb-2">Reference Image</h4>
              <div className="relative rounded-lg overflow-hidden border bg-muted">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={content.referenceImageUrl}
                  alt="Reference image"
                  className="w-full h-auto max-h-[400px] object-contain"
                  onError={(e) => {
                    (e.target as HTMLImageElement).style.display = "none";
                  }}
                />
              </div>
            </div>
          )}
        </div>
      )}

      {content.textContent && (
        <div>
          <h4 className="text-xs font-semibold text-muted-foreground mb-1.5">Content</h4>
          <div className="text-xs bg-muted/50 rounded-md p-3 max-h-32 overflow-y-auto whitespace-pre-wrap font-sans border leading-relaxed">
            {highlightHashtags(formatContent(content.textContent))}
          </div>
        </div>
      )}

      {content.userPrompt && (
        <div>
          <h4 className="text-xs font-semibold text-muted-foreground mb-1.5">User Prompt</h4>
          <div className="text-xs bg-muted/50 rounded-md p-3 max-h-24 overflow-y-auto whitespace-pre-wrap font-sans border leading-relaxed">
            {formatContent(content.userPrompt)}
          </div>
        </div>
      )}

      {content.promptThatGeneratedThisPost && (
        <div>
          <h4 className="text-xs font-semibold text-muted-foreground mb-1.5">Generated Prompt</h4>
          <div className="text-xs bg-muted/50 rounded-md p-3 max-h-32 overflow-y-auto whitespace-pre-wrap font-sans border leading-relaxed">
            {formatContent(content.promptThatGeneratedThisPost)}
          </div>
        </div>
      )}

      {sentimentData && (
        <div className="space-y-3">
          <h4 className="text-xs font-semibold text-muted-foreground">Sentiment Analysis</h4>

          {(sentimentData.sentiment || sentimentData.emotion) && (
            <div className="grid grid-cols-2 gap-2">
              {sentimentData.sentiment && (
                <div className="bg-muted/50 rounded-md p-2.5 border">
                  <p className="text-[10px] uppercase tracking-wide text-muted-foreground font-medium mb-1">
                    Sentiment
                  </p>
                  <p className="text-sm font-semibold capitalize">{sentimentData.sentiment}</p>
                </div>
              )}
              {sentimentData.emotion && (
                <div className="bg-muted/50 rounded-md p-2.5 border">
                  <p className="text-[10px] uppercase tracking-wide text-muted-foreground font-medium mb-1">Emotion</p>
                  <p className="text-sm font-semibold capitalize">{sentimentData.emotion}</p>
                </div>
              )}
            </div>
          )}

          {(sentimentData.why_sentiment || sentimentData.why_emotion) && (
            <div className="space-y-2">
              {sentimentData.why_sentiment && (
                <div className="bg-muted/50 rounded-md p-2.5 border">
                  <p className="text-[10px] uppercase tracking-wide text-muted-foreground font-medium mb-1">
                    Why This Sentiment
                  </p>
                  <p className="text-xs leading-relaxed">{sentimentData.why_sentiment}</p>
                </div>
              )}
              {sentimentData.why_emotion && (
                <div className="bg-muted/50 rounded-md p-2.5 border">
                  <p className="text-[10px] uppercase tracking-wide text-muted-foreground font-medium mb-1">
                    Why This Emotion
                  </p>
                  <p className="text-xs leading-relaxed">{sentimentData.why_emotion}</p>
                </div>
              )}
            </div>
          )}

          {sentimentData.caption_check && (
            <div className="bg-muted/50 rounded-md p-2.5 border">
              <p className="text-[10px] uppercase tracking-wide text-muted-foreground font-medium mb-2">
                Caption Analysis
              </p>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 text-xs">
                <div>
                  <span className="text-muted-foreground">Checks:</span>
                  <span className="ml-1 font-medium">
                    {sentimentData.caption_check.checks_passed || 0}/{sentimentData.caption_check.checks_total || 0}
                  </span>
                </div>
                <div>
                  <span className="text-muted-foreground">Hook:</span>
                  <span className="ml-1 font-medium capitalize">{sentimentData.caption_check.hook_type || "-"}</span>
                </div>
                <div>
                  <span className="text-muted-foreground">Hashtags:</span>
                  <span className="ml-1 font-medium">
                    {sentimentData.caption_check.hashtag_count || 0} (
                    {sentimentData.caption_check.hashtag_verdict || "-"})
                  </span>
                </div>
                <div>
                  <span className="text-muted-foreground">Engagement:</span>
                  <span className="ml-1 font-medium">{sentimentData.caption_check.has_engagement ? "Yes" : "No"}</span>
                </div>
                <div>
                  <span className="text-muted-foreground">CTA:</span>
                  <span className="ml-1 font-medium">{sentimentData.caption_check.has_cta ? "Yes" : "No"}</span>
                </div>
                <div>
                  <span className="text-muted-foreground">Emojis:</span>
                  <span className="ml-1 font-medium">{sentimentData.caption_check.has_emojis ? "Yes" : "No"}</span>
                </div>
                <div>
                  <span className="text-muted-foreground">Question:</span>
                  <span className="ml-1 font-medium">{sentimentData.caption_check.has_question ? "Yes" : "No"}</span>
                </div>
                <div>
                  <span className="text-muted-foreground">Length:</span>
                  <span className="ml-1 font-medium capitalize">{sentimentData.caption_check.length_score || "-"}</span>
                </div>
                {sentimentData.caption_check.media_score !== null &&
                  sentimentData.caption_check.media_score !== undefined && (
                    <div>
                      <span className="text-muted-foreground">Media:</span>
                      <span className="ml-1 font-medium capitalize">
                        {sentimentData.caption_check.media_score || "-"}
                      </span>
                    </div>
                  )}
              </div>
            </div>
          )}

          {(sentimentData.relative_prediction || sentimentData.confidence) && (
            <div className="grid grid-cols-2 gap-2">
              {sentimentData.relative_prediction && (
                <div className="bg-muted/50 rounded-md p-2.5 border">
                  <p className="text-[10px] uppercase tracking-wide text-muted-foreground font-medium mb-1">
                    Prediction
                  </p>
                  <p className="text-xs font-medium capitalize">
                    {sentimentData.relative_prediction.replace(/_/g, " ")}
                  </p>
                </div>
              )}
              {sentimentData.confidence && (
                <div className="bg-muted/50 rounded-md p-2.5 border">
                  <p className="text-[10px] uppercase tracking-wide text-muted-foreground font-medium mb-1">
                    Confidence
                  </p>
                  <p className="text-xs font-medium capitalize">{sentimentData.confidence}</p>
                </div>
              )}
            </div>
          )}

          {sentimentData.performance_factors && sentimentData.performance_factors.length > 0 && (
            <div className="bg-muted/50 rounded-md p-2.5 border">
              <p className="text-[10px] uppercase tracking-wide text-muted-foreground font-medium mb-2">
                Performance Factors
              </p>
              <ul className="text-xs space-y-1 list-disc list-inside">
                {sentimentData.performance_factors.map((factor: string, index: number) => (
                  <li key={index} className="leading-relaxed">
                    {factor}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {sentimentData.suggested_changes && sentimentData.suggested_changes.length > 0 && (
            <div className="bg-blue-50/50 dark:bg-blue-950/20 rounded-md p-2.5 border border-blue-200 dark:border-blue-800">
              <p className="text-[10px] uppercase tracking-wide text-blue-700 dark:text-blue-400 font-medium mb-2">
                Suggestions
              </p>
              <ul className="text-xs space-y-1 list-disc list-inside text-blue-900 dark:text-blue-100">
                {sentimentData.suggested_changes.map((change: string, index: number) => (
                  <li key={index} className="leading-relaxed">
                    {change}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {sentimentData.semantic_completeness && (
            <div className="bg-muted/50 rounded-md p-2.5 border">
              <p className="text-[10px] uppercase tracking-wide text-muted-foreground font-medium mb-2">
                Semantic Completeness
              </p>
              <div className="space-y-2">
                {sentimentData.semantic_completeness.verdict && (
                  <div>
                    <span className="text-xs text-muted-foreground">Verdict:</span>
                    <span className="ml-2 text-xs font-semibold capitalize">
                      {sentimentData.semantic_completeness.verdict}
                    </span>
                  </div>
                )}
                {sentimentData.semantic_completeness.covered_topics &&
                  sentimentData.semantic_completeness.covered_topics.length > 0 && (
                    <div>
                      <p className="text-xs text-muted-foreground mb-1">Covered Topics:</p>
                      <div className="flex flex-wrap gap-1.5">
                        {sentimentData.semantic_completeness.covered_topics.map((topic: string, index: number) => (
                          <span
                            key={index}
                            className="text-[11px] bg-green-100 dark:bg-green-900/30 text-green-800 dark:text-green-300 px-2 py-0.5 rounded-full"
                          >
                            {topic}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                {sentimentData.semantic_completeness.missing_topics &&
                  sentimentData.semantic_completeness.missing_topics.length > 0 && (
                    <div>
                      <p className="text-xs text-muted-foreground mb-1">Missing Topics:</p>
                      <div className="flex flex-wrap gap-1.5">
                        {sentimentData.semantic_completeness.missing_topics.map((topic: string, index: number) => (
                          <span
                            key={index}
                            className="text-[11px] bg-red-100 dark:bg-red-900/30 text-red-800 dark:text-red-300 px-2 py-0.5 rounded-full"
                          >
                            {topic}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                {sentimentData.semantic_completeness.reason && (
                  <div>
                    <p className="text-xs text-muted-foreground mb-1">Reason:</p>
                    <p className="text-xs leading-relaxed">{sentimentData.semantic_completeness.reason}</p>
                  </div>
                )}
              </div>
            </div>
          )}

          {sentimentData.user_baseline && (
            <div className="bg-muted/50 rounded-md p-2.5 border">
              <p className="text-[10px] uppercase tracking-wide text-muted-foreground font-medium mb-2">
                Your Baseline
              </p>
              <div className="grid grid-cols-3 gap-2 text-xs">
                <div>
                  <p className="text-muted-foreground">Median Likes</p>
                  <p className="font-medium">{sentimentData.user_baseline.median_likes || 0}</p>
                </div>
                <div>
                  <p className="text-muted-foreground">Median Comments</p>
                  <p className="font-medium">{sentimentData.user_baseline.median_comments || 0}</p>
                </div>
                <div>
                  <p className="text-muted-foreground">Posts Analyzed</p>
                  <p className="font-medium">{sentimentData.user_baseline.total_posts_analyzed || 0}</p>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {content.sentimentAnalysisJson && !sentimentData && (
        <details className="text-xs">
          <summary className="cursor-pointer text-xs font-semibold text-muted-foreground mb-1.5">
            Sentiment JSON
          </summary>
          <pre className="mt-2 bg-muted/50 border rounded-md p-3 overflow-x-auto max-h-48">
            {content.sentimentAnalysisJson}
          </pre>
        </details>
      )}
    </div>
  );
};
