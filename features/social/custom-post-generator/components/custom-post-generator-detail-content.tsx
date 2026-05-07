"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  Pencil,
  Trash2,
  Loader2,
  ArrowLeft,
  ChevronDown,
  ChevronUp,
  Copy,
  Check,
  BarChart,
  Send,
} from "lucide-react";
import { StatusBadge } from "./status-badge";
import { PublishPostDialog } from "./publish-post-dialog";
import {
  parsePlatformJson,
  parseSentimentAnalysisJson,
} from "../services/custom-post-generator.service";
import type { CustomPostGenerator } from "../types";
import { useState } from "react";
import { toast } from "sonner";

interface CustomPostGeneratorDetailContentProps {
  post: CustomPostGenerator | null;
  isLoading?: boolean;
  onBack: () => void;
  onEdit: () => void;
  onDelete: () => void;
}

export function CustomPostGeneratorDetailContent({
  post,
  isLoading,
  onBack,
  onEdit,
  onDelete,
}: CustomPostGeneratorDetailContentProps) {
  const [showConfigurations, setShowConfigurations] = useState(
    post ? String(post.status).toLowerCase() !== "completed" : false
  );
  const [isCopied, setIsCopied] = useState(false);
  const [publishDialogOpen, setPublishDialogOpen] = useState(false);

  const handleCopyContent = async () => {
    if (!post?.generatedContent) return;

    try {
      await navigator.clipboard.writeText(post.generatedContent);
      setIsCopied(true);
      toast.success("Content copied to clipboard!");

      // Reset the copied state after 2 seconds
      setTimeout(() => {
        setIsCopied(false);
      }, 2000);
    } catch (error) {
      toast.error("Failed to copy content");
      console.error("Copy failed:", error);
    }
  };
  if (isLoading) {
    return (
      <div className="container max-w-4xl mx-auto py-8">
        <div className="flex items-center justify-center py-12">
          <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
        </div>
      </div>
    );
  }

  if (!post) {
    return (
      <div className="container max-w-4xl mx-auto py-8">
        <div className="text-center py-12">
          <p className="text-muted-foreground text-lg">
            Post configuration not found
          </p>
        </div>
      </div>
    );
  }

  const platforms = parsePlatformJson(post.platformJson);
  const sentimentAnalysis = parseSentimentAnalysisJson(
    post.sentimentAnalysisJson
  );

  return (
    <div className="container max-w-4xl mx-auto py-8">
      {/* Header */}
      <div className="mb-6">
        <Button variant="ghost" size="sm" onClick={onBack} className="mb-4">
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back to List
        </Button>
        <div className="flex flex-col sm:flex-row items-start justify-between gap-4">
          <div className="flex-1">
            <div className="flex flex-wrap gap-2">
              <div>
                <h1 className="text-3xl font-bold">{post.topic}</h1>
                <p className="text-muted-foreground mt-1">View post details</p>
              </div>
              <div className="text-center sm:text-left">
                <StatusBadge status={post.status} />
              </div>
            </div>
          </div>
          {/* Action Buttons */}
          <div className="grid sm:flex w-full sm:w-fit gap-3 mb-6">
            {String(post.status) === "Pending" && (
              <Button onClick={onEdit} className="w-full sm:w-fit">
                <Pencil className="mr-2 h-4 w-4" />
                Edit
              </Button>
            )}
            <Button
              variant="destructive"
              className="w-full sm:w-fit"
              onClick={onDelete}
            >
              <Trash2 className="mr-2 h-4 w-4" />
              Delete
            </Button>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="space-y-6">
        {/* Generated Content Section */}
        {post.generatedContent && (
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle>Generated Content</CardTitle>
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleCopyContent}
                  className="gap-2"
                >
                  {isCopied ? (
                    <>
                      <Check className="h-4 w-4" />
                      Copied
                    </>
                  ) : (
                    <>
                      <Copy className="h-4 w-4" />
                      Copy
                    </>
                  )}
                </Button>
                <Button
                  size="sm"
                  onClick={() => setPublishDialogOpen(true)}
                  className="gap-2"
                >
                  <Send className="h-4 w-4" />
                  Publish Post
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <div className="p-4 bg-muted rounded-lg whitespace-pre-wrap">
                {post.generatedContent}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Sentiment Analysis Section */}
        {sentimentAnalysis && (
          <Card>
            <CardHeader>
              <div className="flex items-center gap-2">
                <BarChart className="h-5 w-5" />
                <CardTitle>Sentiment Analysis</CardTitle>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <span className="text-muted-foreground font-medium">
                    Probable Engagement:
                  </span>
                  <p className="mt-1 text-lg font-semibold text-green-600">
                    {sentimentAnalysis.probable_engagement}
                  </p>
                </div>
                <div>
                  <span className="text-muted-foreground font-medium">
                    Trend Prediction Score:
                  </span>
                  <p className="mt-1 text-lg font-semibold text-blue-600">
                    {sentimentAnalysis.trend_prediction_score}
                  </p>
                </div>
              </div>

              <div className="mt-4">
                <span className="text-muted-foreground font-medium text-sm">
                  Best Posting Time:
                </span>
                <div className="flex flex-wrap gap-2 mt-2">
                  {sentimentAnalysis.best_posting_time?.map(
                    (time: string, idx: number) => (
                      <span
                        key={idx}
                        className="px-3 py-1.5 text-sm bg-primary/10 text-primary rounded-md font-medium"
                      >
                        {time}
                      </span>
                    )
                  )}
                </div>
              </div>

              {sentimentAnalysis.audience && (
                <div className="mt-4 p-3 bg-secondary/50 rounded-lg">
                  <span className="text-muted-foreground font-medium text-sm">
                    Audience Insights:
                  </span>
                  <div className="grid grid-cols-3 gap-3 mt-2 text-sm">
                    <div>
                      <span className="text-muted-foreground font-medium">
                        Age Range:
                      </span>
                      <p className="mt-1">
                        {sentimentAnalysis.audience.age_range}
                      </p>
                    </div>
                    <div>
                      <span className="text-muted-foreground font-medium">
                        Gender Focus:
                      </span>
                      <p className="mt-1">
                        {sentimentAnalysis.audience.gender_focus?.join(", ")}
                      </p>
                    </div>
                    <div>
                      <span className="text-muted-foreground font-medium">
                        Location Preference:
                      </span>
                      <p className="mt-1">
                        {sentimentAnalysis.audience.location_preference?.join(
                          ", "
                        )}
                      </p>
                    </div>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        )}

        {/* Content Section start*/}
        {showConfigurations && (
          <div className="space-y-6 animate-in fade-in slide-in-from-top-4 duration-500">
            <Card>
              <CardHeader>
                <CardTitle>Content Details</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <span className="text-muted-foreground font-medium">
                      Topic:
                    </span>
                    <p className="mt-1">{post.topic}</p>
                  </div>
                  <div>
                    <span className="text-muted-foreground font-medium">
                      Content Style:
                    </span>
                    <p className="mt-1">{post.contentStyle}</p>
                  </div>
                  <div className="col-span-2">
                    <span className="text-muted-foreground font-medium">
                      Additional Context:
                    </span>
                    <p className="mt-1">{post.additionalContext}</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Tone & Style */}
            <Card>
              <CardHeader>
                <CardTitle>Tone & Style</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <span className="text-muted-foreground font-medium">
                      Tone:
                    </span>
                    <p className="mt-1">{post.tone}</p>
                  </div>
                  <div>
                    <span className="text-muted-foreground font-medium">
                      Custom Tone:
                    </span>
                    <p className="mt-1">{post.customTone}</p>
                  </div>
                  <div>
                    <span className="text-muted-foreground font-medium">
                      Language:
                    </span>
                    <p className="mt-1">{post.postLanguage}</p>
                  </div>
                  <div>
                    <span className="text-muted-foreground font-medium">
                      Word Count:
                    </span>
                    <p className="mt-1">{post.wordCount}</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Audience */}
            <Card>
              <CardHeader>
                <CardTitle>Target Audience</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <span className="text-muted-foreground font-medium">
                      Audience:
                    </span>
                    <p className="mt-1">{post.targetAudience}</p>
                  </div>
                  <div>
                    <span className="text-muted-foreground font-medium">
                      Age Group:
                    </span>
                    <p className="mt-1">{post.ageGroup}</p>
                  </div>
                  <div>
                    <span className="text-muted-foreground font-medium">
                      Gender:
                    </span>
                    <p className="mt-1">{post.gender}</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Platforms */}
            <Card>
              <CardHeader>
                <CardTitle>Platforms</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex flex-wrap gap-2">
                  {platforms.map((platform) => (
                    <span
                      key={platform}
                      className="px-3 py-1.5 text-sm bg-secondary text-secondary-foreground rounded-md font-medium"
                    >
                      {platform}
                    </span>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Enhancements */}
            <Card>
              <CardHeader>
                <CardTitle>Enhancements</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3 text-sm">
                <div className="flex items-center gap-2">
                  <span className="text-muted-foreground font-medium">
                    Include Hashtags:
                  </span>
                  <span>
                    {post.includeHashtags
                      ? `Yes (Max ${post.maxHashtags})`
                      : "No"}
                  </span>
                </div>
                {post.includeHashtags && post.customHashtags && (
                  <div>
                    <span className="text-muted-foreground font-medium">
                      Hashtags:
                    </span>
                    <p className="mt-1">{post.customHashtags}</p>
                  </div>
                )}
                <div className="flex items-center gap-2">
                  <span className="text-muted-foreground font-medium">
                    Include Emojis:
                  </span>
                  <span>{post.includeEmojis ? "Yes" : "No"}</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-muted-foreground font-medium">
                    Call to Action:
                  </span>
                  <span>
                    {post.includeCallToAction ? post.callToActionType : "No"}
                  </span>
                </div>
                {post.includeCallToAction && post.customCTA && (
                  <div>
                    <span className="text-muted-foreground font-medium">
                      Custom CTA:
                    </span>
                    <p className="mt-1">{post.customCTA}</p>
                  </div>
                )}
                <div className="flex items-center gap-2">
                  <span className="text-muted-foreground font-medium">
                    Personal Touch:
                  </span>
                  <span>{post.addPersonalTouch ? "Yes" : "No"}</span>
                </div>
              </CardContent>
            </Card>

            {/* Keywords */}
            <Card>
              <CardHeader>
                <CardTitle>Keywords & Preferences</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3 text-sm">
                <div>
                  <span className="text-muted-foreground font-medium">
                    Keywords:
                  </span>
                  <p className="mt-1">{post.keywords}</p>
                </div>
                <div>
                  <span className="text-muted-foreground font-medium">
                    Avoid Words:
                  </span>
                  <p className="mt-1">{post.avoidWords}</p>
                </div>
                {post.userNotes && (
                  <div>
                    <span className="text-muted-foreground font-medium">
                      Notes:
                    </span>
                    <p className="mt-1">{post.userNotes}</p>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        )}
        {/* content section end */}

        {/* Toggle Button */}
        <div className="flex justify-center">
          <Button
            variant="outline"
            onClick={() => setShowConfigurations(!showConfigurations)}
            className="w-full"
          >
            {showConfigurations ? (
              <>
                <ChevronUp className="mr-2 h-4 w-4" />
                Hide Details
              </>
            ) : (
              <>
                <ChevronDown className="mr-2 h-4 w-4" />
                View Details
              </>
            )}
          </Button>
        </div>
      </div>

      {/* Publish Post Dialog */}
      <PublishPostDialog
        open={publishDialogOpen}
        onOpenChange={setPublishDialogOpen}
        customPostGeneratorId={post.customPostGeneratorId}
      />
    </div>
  );
}
