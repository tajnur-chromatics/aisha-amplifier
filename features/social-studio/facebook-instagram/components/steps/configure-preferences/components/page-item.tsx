"use client";

import { CheckCircle2, Loader2 } from "lucide-react";
import { useEffect, useState } from "react";
import FacebookLogo from "@/assets/logos/facebook";
import InstagramLogo from "@/assets/logos/instagram";
import { Switch } from "@/components/ui/switch";
import PagePreferencesAccordion from "@/features/social/user-preferences/components/preferences-modal/page-preference-accordion";
import { useUserPostPreferences } from "@/features/social/user-preferences/hooks/use-user-preferences";
import { usePageTokenStatus } from "@/features/social-studio/facebook-instagram/hooks/use-page-token-status";
import { useShowAiTraining } from "@/hooks/use-show-ai-training";
import type { PageItemProps } from "../types";

export function PageItem({ page, isConfigured, onToggleAutoPost, onToggleAutoComment }: PageItemProps) {
  const pageTokenStatus = usePageTokenStatus(page.pageId);
  const userPreferences = useUserPostPreferences();
  const [accordionValue, setAccordionValue] = useState("");
  const [hasAutoOpened, setHasAutoOpened] = useState(false);

  const existingPreferences = userPreferences.data?.find((pref) => pref.userPageTokenId === page.userPageTokenId);

  // Auto-open accordion when data successfully loads and preferences exist
  useEffect(() => {
    if (!hasAutoOpened && userPreferences.isSuccess && existingPreferences && accordionValue === "") {
      setAccordionValue("preferences");
      setHasAutoOpened(true);
    }
  }, [userPreferences.isSuccess, existingPreferences, hasAutoOpened, accordionValue]);

  return (
    <div className="flex flex-col gap-5">
      <div className="bg-white/35 dark:bg-white/5 rounded-[20px] p-4">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <PageInfo page={page} />
          <PageControls
            page={page}
            isConfigured={isConfigured}
            pageTokenStatus={pageTokenStatus}
            onToggleAutoPost={onToggleAutoPost}
            onToggleAutoComment={onToggleAutoComment}
          />
        </div>
      </div>

      <div className="bg-white/20 dark:bg-black/15 rounded-[20px] p-4">
        <PagePreferencesAccordion
          userPageTokenId={page.userPageTokenId}
          existingPreferences={existingPreferences}
          isConfigured={isConfigured}
          accordionValue={accordionValue}
          onAccordionChange={setAccordionValue}
        />
      </div>
    </div>
  );
}

function PageInfo({ page }: { page: PageItemProps["page"] }) {
  const isInstagramDirect = page.loginMethod === "instagram";
  const PrimaryLogo = isInstagramDirect ? InstagramLogo : FacebookLogo;

  return (
    <div className="flex items-center gap-4">
      <div className="relative flex-shrink-0">
        <div className="bg-[#FFFFFF1A] p-3 rounded-full shadow-sm border border-gray-100 dark:border-gray-700">
          <PrimaryLogo className="w-8 h-8 sm:w-10 sm:h-10" />
        </div>
        {!isInstagramDirect && page.instagramUsername && (
          <div className="absolute -bottom-1 -right-1 bg-white dark:bg-gray-800 rounded-full p-1 shadow-lg border border-gray-100 dark:border-gray-700">
            <InstagramLogo className="w-4 h-4" />
          </div>
        )}
      </div>
      <div className="min-w-0">
        <h3 className="font-semibold text-base sm:text-lg truncate">
          {isInstagramDirect && page.instagramUsername ? `@${page.instagramUsername}` : page.pageName}
        </h3>
        {!isInstagramDirect && (
          <p className="text-xs sm:text-sm text-muted-foreground truncate leading-[140%]">Page ID: {page.pageId}</p>
        )}
        {!isInstagramDirect && page.instagramUsername && (
          <p className="text-xs sm:text-sm text-muted-foreground truncate leading-[140%]">@{page.instagramUsername}</p>
        )}
      </div>
    </div>
  );
}

interface PageControlsProps {
  page: PageItemProps["page"];
  isConfigured: boolean;
  pageTokenStatus: ReturnType<typeof usePageTokenStatus>;
  onToggleAutoPost: PageItemProps["onToggleAutoPost"];
  onToggleAutoComment: PageItemProps["onToggleAutoComment"];
}

function PageControls({
  page,
  isConfigured,
  pageTokenStatus,
  onToggleAutoPost,
  onToggleAutoComment,
}: PageControlsProps) {
  const showAiTraining = useShowAiTraining();

  return (
    <div className="flex flex-col items-start sm:items-end gap-3 w-full sm:w-auto">
      {isConfigured && (
        <div className="flex items-center gap-2">
          <CheckCircle2 className="w-5 h-5 text-green-600 dark:text-green-400" />
          <span className="text-sm font-medium text-green-600 dark:text-green-400">Configured</span>
        </div>
      )}

      <ToggleSwitch
        label={showAiTraining ? "Auto Post" : "Generate Drafts"}
        isLoading={pageTokenStatus.isLoading}
        checked={pageTokenStatus.data?.isAutoGenerationEnabled ?? false}
        onCheckedChange={() =>
          onToggleAutoPost(page.pageId, page.pageName, pageTokenStatus.data?.isAutoGenerationEnabled ?? false)
        }
      />

      <ToggleSwitch
        label="Auto Comment"
        isLoading={pageTokenStatus.isLoading}
        checked={pageTokenStatus.data?.isAutoReplyPublishForComment ?? false}
        onCheckedChange={() =>
          onToggleAutoComment(page.pageId, page.pageName, pageTokenStatus.data?.isAutoReplyPublishForComment ?? false)
        }
      />
    </div>
  );
}

interface ToggleSwitchProps {
  label: string;
  isLoading: boolean;
  checked: boolean;
  onCheckedChange: () => void;
}

function ToggleSwitch({ label, isLoading, checked, onCheckedChange }: ToggleSwitchProps) {
  return (
    <div className="flex items-center gap-3 w-full sm:w-auto">
      <span className="text-sm text-muted-foreground">{label}</span>
      {isLoading ? (
        <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />
      ) : (
        <Switch checked={checked} onCheckedChange={onCheckedChange} disabled={isLoading} />
      )}
    </div>
  );
}
