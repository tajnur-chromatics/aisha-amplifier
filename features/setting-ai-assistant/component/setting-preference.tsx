"use client";

import { Wand2 } from "lucide-react";
import { useConnectedPages } from "@/features/social-connections/facebook/hooks/use-connected-pages";
import { useUserPostPreferences } from "@/features/social/user-preferences/hooks/use-user-preferences";
import {
  PageItem,
  ToggleConfirmationDialog,
  useToggleDialog,
} from "@/features/social-studio/facebook-instagram/components/steps/configure-preferences";

interface SettingPreferencesProps {
  onNext?: () => void;
}

export default function SettingPreferences({}: SettingPreferencesProps) {
  const connectedPages = useConnectedPages();
  const userPreferences = useUserPostPreferences();
  const {
    dialogState,
    closeDialog,
    handleConfirm,
    isPending,
    openPostDialog,
    openCommentDialog,
  } = useToggleDialog();

  return (
    <div className="w-full overflow-hidden border-0 rounded-[24px] p-5 bg-card">
      <div className="flex flex-col gap-4">
        <div className="space-y-4">
          {connectedPages.data?.map((page) => {
            const isConfigured =
              userPreferences.data?.some(
                (pref) => pref.userPageTokenId === page.userPageTokenId
              ) ?? false;

            return (
              <PageItem
                key={page.userPageTokenId}
                page={page}
                isConfigured={isConfigured}
                onToggleAutoPost={openPostDialog}
                onToggleAutoComment={openCommentDialog}
              />
            );
          })}

          <div className="bg-purple-50 dark:bg-purple-950/20 border border-purple-200 dark:border-purple-800/30 rounded-2xl p-4">
            <div className="flex gap-3">
              <Wand2 className="h-5 w-5 text-purple-600 dark:text-purple-400 flex-shrink-0 mt-0.5" />
              <div className="text-sm">
                <p className="text-purple-800 dark:text-purple-200 font-medium mb-1">
                  Preferences Configuration
                </p>
                <p className="text-purple-700 dark:text-purple-300 leading-[140%]">
                  Configure posting times, content types, and AI behavior for
                  each page. You can skip this step and configure preferences
                  later from the settings.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <ToggleConfirmationDialog
        isOpen={dialogState.isOpen}
        onOpenChange={(open) => !open && closeDialog()}
        type={dialogState.type}
        pageName={dialogState.pageName}
        currentStatus={dialogState.currentStatus}
        isPending={isPending}
        onConfirm={handleConfirm}
      />
    </div>
  );
}
