"use client";

import { Check, Loader2, Wand2 } from "lucide-react";
import SparkleCluster from "@/assets/icons/sparkle-cluster";
import AishaLogoShort from "@/assets/logos/aisha-logo-short";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";

interface BrandVoiceAnalysisCardProps {
  onStartAnalysis: () => void;
  isAnalyzing: boolean;
  isComplete: boolean;
}

export default function BrandVoiceAnalysisCard({
  onStartAnalysis,
  isAnalyzing,
  isComplete,
}: BrandVoiceAnalysisCardProps) {
  return (
    <div className="">
      <Card className="w-full max-w-lg bg-card rounded-2xl overflow-hidden">
        <CardContent className="p-10 flex flex-col items-center">
          {/* Animated Circular Bubble */}
          <div className="relative mb-8">
            {/* Outer pulsing rings */}
            {isAnalyzing && (
              <>
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className={cn("w-32 h-32 rounded-full", "animate-[ping_2s_ease-in-out_infinite]")} />
                </div>
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className={cn("w-28 h-28 rounded-full", "animate-[pulse_2s_ease-in-out_infinite]")} />
                </div>
              </>
            )}

            {/* Middle ring */}
            <div className="relative flex items-center justify-center w-32 h-32">
              <div className={cn("absolute w-28 h-28 rounded-full")} />
              <div className={cn("absolute w-24 h-24 rounded-full")} />

              {/* Inner circle with icon */}
              <div
                className={cn(
                  "relative w-20 h-20 rounded-full flex items-center justify-center",
                  isAnalyzing && "animate-[pulse_1.5s_ease-in-out_infinite]",
                )}
              >
                {isComplete ? (
                  <Check className="w-10 h-10 text-white dark:text-black" strokeWidth={3} />
                ) : (
                  <AishaLogoShort className="w-18 h-18" />
                )}
              </div>
            </div>
          </div>

          {/* Title */}
          <h1 className="text-xl sm:text-2xl font-semibold text-primary text-center mb-3">
            {isComplete
              ? "Analysis Complete!"
              : isAnalyzing
                ? "Analyzing your brand voice..."
                : "Analyze Your Brand Voice"}
          </h1>

          {/* Subtitle */}
          <p className="text-muted-foreground text-center mb-8 max-w-sm">
            {isComplete
              ? "Your AI assistant is ready to help you create amazing content."
              : isAnalyzing
                ? "AI is studying your posting frequency, style, hashtags, tone, and audience patterns."
                : "Let AI analyze your posts to understand your unique brand voice and content style."}
          </p>

          {/* Action Button or Status */}
          {!isAnalyzing && !isComplete && (
            <Button onClick={onStartAnalysis} className="rounded-full px-8">
              <SparkleCluster className="w-4 h-4" />
              Start Analysis
            </Button>
          )}

          {isAnalyzing && (
            <div className="flex items-center gap-2 text-muted-foreground">
              <Loader2 className="w-5 h-5 animate-spin" />
              <span className="font-medium">Analyzing...</span>
            </div>
          )}

          {isComplete && (
            <div className="flex items-center gap-2 text-primary">
              <Wand2 className="w-4 h-4" />
              <span className="font-medium">Analysis complete!</span>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
