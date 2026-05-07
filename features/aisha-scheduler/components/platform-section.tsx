"use client";

import { ChevronDown } from "lucide-react";
import { useState } from "react";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { PLATFORM_CONFIG } from "@/features/aisha-scheduler/constants/schedule.constants";
import type {
  AccountSelection,
  AiSuggestion,
  AiTimeOption,
  PlatformKey,
  TimingMode,
} from "@/features/aisha-scheduler/types/schedule.types";
import type { ConnectedPage } from "@/features/brand/types";
import { cn } from "@/lib/utils";
import { AccountRow } from "./account-row";

type AiAnalysisStatus = "idle" | "analyzing" | "no-data";

interface PlatformSectionProps {
  platform: PlatformKey;
  accounts: ConnectedPage[];
  accountSelections: Record<string, AccountSelection>;
  timingMode: TimingMode;
  onAccountToggle: (platform: PlatformKey, id: number) => void;
  onTimeSelect: (platform: PlatformKey, id: number, iso: string) => void;
  onManualDateChange: (platform: PlatformKey, id: number, date: Date | undefined) => void;
  onManualTimeChange: (platform: PlatformKey, id: number, time: string) => void;
  getAiTimeOptions: (id: number) => AiTimeOption[];
  getAiSuggestion: (id: number) => AiSuggestion | null;
  getAiAnalysisStatus?: (id: number) => AiAnalysisStatus;
}

export function PlatformSection({
  platform,
  accounts,
  accountSelections,
  timingMode,
  onAccountToggle,
  onTimeSelect,
  onManualDateChange,
  onManualTimeChange,
  getAiTimeOptions,
  getAiSuggestion,
  getAiAnalysisStatus,
}: PlatformSectionProps) {
  const [isOpen, setIsOpen] = useState(true);
  const config = PLATFORM_CONFIG[platform];

  return (
    <Collapsible open={isOpen} onOpenChange={setIsOpen}>
      <CollapsibleTrigger asChild>
        <button
          type="button"
          className="flex items-center justify-between w-full p-3 rounded-lg border hover:bg-muted/50 transition-colors cursor-pointer"
        >
          <div className="flex items-center gap-2">
            <config.icon className="h-5 w-5" />
            <span className="font-medium text-sm">{config.label}</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-xs text-muted-foreground">
              {accounts.length} account{accounts.length !== 1 ? "s" : ""}
            </span>
            <ChevronDown className={cn("h-4 w-4 text-muted-foreground transition-transform", isOpen && "rotate-180")} />
          </div>
        </button>
      </CollapsibleTrigger>
      <CollapsibleContent>
        <div className="mt-2 space-y-2 pl-2">
          {accounts.map((account) => {
            const key = `${platform}-${account.userPageTokenId}`;
            const sel = accountSelections[key];
            const isChecked = sel?.checked ?? false;
            const accountName = platform === "instagram" ? `@${account.instagramUsername}` : account.pageName;

            return (
              <AccountRow
                key={key}
                mappingKey={key}
                accountName={accountName}
                isChecked={isChecked}
                timingMode={timingMode}
                selection={sel}
                userPageTokenId={account.userPageTokenId}
                aiTimeOptions={getAiTimeOptions(account.userPageTokenId)}
                aiSuggestion={getAiSuggestion(account.userPageTokenId)}
                aiAnalysisStatus={getAiAnalysisStatus?.(account.userPageTokenId)}
                onToggle={() => onAccountToggle(platform, account.userPageTokenId)}
                onTimeSelect={(iso) => onTimeSelect(platform, account.userPageTokenId, iso)}
                onManualDateChange={(date) => onManualDateChange(platform, account.userPageTokenId, date)}
                onManualTimeChange={(time) => onManualTimeChange(platform, account.userPageTokenId, time)}
              />
            );
          })}
        </div>
      </CollapsibleContent>
    </Collapsible>
  );
}
