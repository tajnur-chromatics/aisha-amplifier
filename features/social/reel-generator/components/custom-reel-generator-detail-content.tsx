"use client";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  ArrowLeft,
  Pencil,
  Trash2,
  Clock,
  Film,
  Video,
  ChevronDown,
  ChevronUp,
  ExternalLink,
  Send,
} from "lucide-react";
import type { CustomReelGenerator } from "../types";
import { StatusBadge } from "./status-badge";
import { PublishReelDialog } from "./publish-reel-dialog";
import { parsePlatforms } from "../services/custom-reel-generator.service";
import { VideoPlayer } from "@/components/common/video-player/video-player";
import { useState } from "react";
import { parseBackendTimestamp } from "@/utils/date";

interface CustomReelGeneratorDetailContentProps {
  reel: CustomReelGenerator | null;
  onBack: () => void;
  onEdit: () => void;
  onDelete: () => void;
}

export function CustomReelGeneratorDetailContent({
  reel,
  onBack,
  onEdit,
  onDelete,
}: CustomReelGeneratorDetailContentProps) {
  const [showConfigurations, setShowConfigurations] = useState(
    reel ? String(reel.status).toLowerCase() !== "completed" : false
  );
  const [publishDialogOpen, setPublishDialogOpen] = useState(false);

  if (!reel) {
    return (
      <div className="container mx-auto py-8">
        <p className="text-center text-muted-foreground">
          Reel configuration not found.
        </p>
      </div>
    );
  }

  const platforms = parsePlatforms(reel.platformJson);

  return (
    <div className="container max-w-4xl mx-auto py-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" onClick={onBack}>
            <ArrowLeft className="h-4 w-4" />
          </Button>
          <div>
            <h1 className="text-3xl font-bold">{reel.topic}</h1>
            <div className="flex items-center gap-2 mt-2">
              <StatusBadge status={reel.status} />
              <span className="text-sm text-muted-foreground">
                <Film className="inline h-3 w-3 mr-1" />
                {reel.reelType}
              </span>
            </div>
          </div>
        </div>
        <div className="flex gap-2">
          {String(reel.status) === "Pending" && (
            <Button variant="outline" onClick={onEdit}>
              <Pencil className="h-4 w-4 mr-2" />
              Edit
            </Button>
          )}
          <Button variant="destructive" onClick={onDelete}>
            <Trash2 className="h-4 w-4 mr-2" />
            Delete
          </Button>
        </div>
      </div>

      <div className="space-y-6 mt-8">
        {/* Generated Output */}
        {(reel.generatedVideoUrl || reel.thumbnailUrl) && (
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-4">
              <CardTitle>Generated Output</CardTitle>
              <Button
                size="sm"
                onClick={() => setPublishDialogOpen(true)}
                className="gap-2"
              >
                <Send className="h-4 w-4" />
                Publish Post
              </Button>
            </CardHeader>
            <CardContent className="space-y-4">
              {reel.generatedVideoUrl && (
                <div className="space-y-3">
                  {/* Video Player */}
                  <VideoPlayer
                    src={reel.generatedVideoUrl}
                    aspectRatio={reel.aspectRatio}
                    poster={reel.thumbnailUrl || undefined}
                    className="w-full max-w-sm max-h-[70vh] mx-auto"
                  />

                  {/* Video Actions */}
                  <div className="flex items-center justify-center gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => window.open(reel.generatedVideoUrl!, "_blank")}
                    >
                      <ExternalLink className="h-4 w-4 mr-2" />
                      Open in New Tab
                    </Button>
                  </div>
                </div>
              )}
              {reel.thumbnailUrl && !reel.generatedVideoUrl && (
                <div>
                  <h4 className="text-sm font-medium mb-1">Thumbnail URL</h4>
                  <a
                    href={reel.thumbnailUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-sm text-blue-600 hover:underline break-all"
                  >
                    {reel.thumbnailUrl}
                  </a>
                </div>
              )}
              {reel.generatedOnUtc && (
                <div>
                  <h4 className="text-sm font-medium mb-1">Generated On</h4>
                  <p className="text-sm text-muted-foreground">
                    {parseBackendTimestamp(reel.generatedOnUtc).toLocaleString()}
                  </p>
                </div>
              )}
            </CardContent>
          </Card>
        )}

        {showConfigurations && (
          <div className="space-y-6 animate-in fade-in slide-in-from-top-4 duration-500">
            {/* Script & Content */}
            <Card>
              <CardHeader>
                <CardTitle>Script & Content</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <h4 className="text-sm font-medium mb-1">
                    Script or Narration
                  </h4>
                  <p className="text-sm text-muted-foreground whitespace-pre-wrap">
                    {reel.scriptOrNarration}
                  </p>
                </div>
                <div className="flex items-center gap-4 text-sm">
                  <span className="flex items-center gap-1">
                    <Clock className="h-4 w-4" />
                    {reel.durationSeconds} seconds
                  </span>
                  <span>•</span>
                  <span>Aspect Ratio: {reel.aspectRatio}</span>
                </div>
              </CardContent>
            </Card>

            {/* Visual Style */}
            <Card>
              <CardHeader>
                <CardTitle>Visual Style</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <h4 className="text-sm font-medium mb-1">Visual Style</h4>
                    <p className="text-sm text-muted-foreground">
                      {reel.visualStyle}
                    </p>
                  </div>
                  <div>
                    <h4 className="text-sm font-medium mb-1">Color Palette</h4>
                    <p className="text-sm text-muted-foreground">
                      {reel.colorPalette}
                    </p>
                  </div>
                </div>
                <div>
                  <h4 className="text-sm font-medium mb-1">Transitions</h4>
                  <p className="text-sm text-muted-foreground">
                    {reel.transitions}
                  </p>
                </div>
                <div>
                  <h4 className="text-sm font-medium mb-1">Special Effects</h4>
                  <p className="text-sm text-muted-foreground">
                    {reel.specialEffects}
                  </p>
                </div>
              </CardContent>
            </Card>

            {/* Reference Media */}
            <Card>
              <CardHeader>
                <CardTitle>Reference Media</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div>
                  <h4 className="text-sm font-medium mb-1">Reference Image</h4>
                  <a
                    href={reel.referenceImageUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-sm text-blue-600 hover:underline break-all"
                  >
                    {reel.referenceImageUrl}
                  </a>
                </div>
                <div>
                  <h4 className="text-sm font-medium mb-1">Reference Video</h4>
                  <a
                    href={reel.referenceVideoUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-sm text-blue-600 hover:underline break-all"
                  >
                    {reel.referenceVideoUrl}
                  </a>
                </div>
              </CardContent>
            </Card>

            {/* Text Overlay */}
            {reel.includeTextOverlay && (
              <Card>
                <CardHeader>
                  <CardTitle>Text Overlay</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div>
                    <h4 className="text-sm font-medium mb-1">Content</h4>
                    <p className="text-sm text-muted-foreground">
                      {reel.textOverlayContent}
                    </p>
                  </div>
                  <div>
                    <h4 className="text-sm font-medium mb-1">Position</h4>
                    <p className="text-sm text-muted-foreground">
                      {reel.textPosition}
                    </p>
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Audio */}
            <Card>
              <CardHeader>
                <CardTitle>Audio</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <h4 className="text-sm font-medium mb-1">Music</h4>
                    <p className="text-sm text-muted-foreground">
                      {reel.includeMusic ? `✓ ${reel.musicMood}` : "✗ No music"}
                    </p>
                  </div>
                  <div>
                    <h4 className="text-sm font-medium mb-1">Voiceover</h4>
                    <p className="text-sm text-muted-foreground">
                      {reel.includeVoiceover ? "✓ Included" : "✗ Not included"}
                    </p>
                  </div>
                </div>
                {reel.includeVoiceover && (
                  <div>
                    <h4 className="text-sm font-medium mb-1">Voiceover Text</h4>
                    <p className="text-sm text-muted-foreground whitespace-pre-wrap">
                      {reel.voiceoverText}
                    </p>
                  </div>
                )}
                <div>
                  <h4 className="text-sm font-medium mb-1">Auto Captions</h4>
                  <p className="text-sm text-muted-foreground">
                    {reel.autoCaptions ? "✓ Enabled" : "✗ Disabled"}
                  </p>
                </div>
              </CardContent>
            </Card>

            {/* Hook & CTA */}
            <Card>
              <CardHeader>
                <CardTitle>Hook & Call-to-Action</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div>
                  <h4 className="text-sm font-medium mb-1">Hook</h4>
                  <p className="text-sm text-muted-foreground">
                    {reel.addHook ? `✓ ${reel.hookStyle}` : "✗ No hook"}
                  </p>
                </div>
                {reel.addCTA && (
                  <div>
                    <h4 className="text-sm font-medium mb-1">Call-to-Action</h4>
                    <p className="text-sm text-muted-foreground">
                      {reel.ctaText}
                    </p>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Platform & Output */}
            <Card>
              <CardHeader>
                <CardTitle>Platform & Output</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div>
                  <h4 className="text-sm font-medium mb-1">Platforms</h4>
                  <div className="flex flex-wrap gap-2">
                    {platforms.map((platform) => (
                      <span
                        key={platform}
                        className="px-2 py-1 bg-secondary text-secondary-foreground text-xs rounded"
                      >
                        {platform}
                      </span>
                    ))}
                  </div>
                </div>
                <div>
                  <h4 className="text-sm font-medium mb-1">Aspect Ratio</h4>
                  <p className="text-sm text-muted-foreground">
                    {reel.aspectRatio}
                  </p>
                </div>
              </CardContent>
            </Card>

            {/* User Notes */}
            <Card>
              <CardHeader>
                <CardTitle>Additional Notes</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground whitespace-pre-wrap">
                  {reel.userNotes}
                </p>
              </CardContent>
            </Card>
          </div>
        )}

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

      {/* Publish Reel Dialog */}
      <PublishReelDialog
        open={publishDialogOpen}
        onOpenChange={setPublishDialogOpen}
        customReelGeneratorId={reel.customReelGeneratorId}
      />
    </div>
  );
}
