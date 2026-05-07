"use client";

import { Zap } from "lucide-react";
import { DetailJson } from "@/features/engagement-center/types/sentinel-types";
import { SectionHeader } from "./section-header";

const REPLY_PREFERENCE_LABELS: Record<string, string> = {
  ReplyToAll: "Reply to All",
  ReplyToMeaningful: "Meaningful Only",
  CriticalOnly: "Critical Only",
};

const REPLY_PREFERENCE_DESC: Record<string, string> = {
  ReplyToAll: "Replies to every comment received.",
  ReplyToMeaningful: "Replies only to meaningful comments (questions, support, feedback).",
  CriticalOnly: "Replies only to critical or negative comments.",
};

interface BrandCalibrationProps {
  data: DetailJson;
  durationMs?: number;
}

export function BrandCalibration({ data, durationMs }: BrandCalibrationProps) {
  const { brandVoice, brandTone, platform, replyPreference, isAutoPublish } = data;
  const hasCalibrationDetails = brandVoice || brandTone || platform;

  return (
    <section className="space-y-2">
      <SectionHeader label="Brand Calibration" durationMs={durationMs} />
      <div className="rounded-xl border border-border bg-card p-4 space-y-4">
        {hasCalibrationDetails &&
          (() => {
            const items = [
              brandVoice ? { label: "Voice", value: brandVoice } : null,
              brandTone ? { label: "Tone", value: brandTone } : null,
              platform ? { label: "Platform", value: platform } : null,
            ].filter((x): x is { label: string; value: string } => x !== null);
            return (
              <div className="flex divide-x divide-border">
                {items.map((item, i) => (
                  <div key={item.label} className={i === 0 ? "pr-4" : i === items.length - 1 ? "pl-4" : "px-4"}>
                    <p className="text-[10px] font-semibold tracking-widest text-muted-foreground uppercase mb-1">
                      {item.label}
                    </p>
                    <p className="text-sm font-semibold">{item.value}</p>
                  </div>
                ))}
              </div>
            );
          })()}

        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-emerald-500 shrink-0" />
            <span className="text-sm text-muted-foreground">
              Filter:{" "}
              <span className="font-semibold text-foreground">
                {REPLY_PREFERENCE_LABELS[replyPreference ?? ""] ?? replyPreference ?? "—"}
              </span>
            </span>
          </div>

          <div className="flex items-center gap-1.5">
            <Zap className="w-3.5 h-3.5 text-emerald-500" />
            <span className="text-sm font-semibold text-emerald-600 dark:text-emerald-400">
              Auto-publish {isAutoPublish ? "ON" : "OFF"}
            </span>
          </div>
        </div>

        {replyPreference && REPLY_PREFERENCE_DESC[replyPreference] && (
          <p className="text-xs text-muted-foreground border-t border-border pt-3">
            {REPLY_PREFERENCE_DESC[replyPreference]}
          </p>
        )}
      </div>
    </section>
  );
}
