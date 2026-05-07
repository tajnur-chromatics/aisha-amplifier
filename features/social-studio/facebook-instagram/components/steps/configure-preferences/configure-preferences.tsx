"use client";

import NextIcon from "@/assets/icons/next-icon";
import { Button } from "@/components/ui/button";
import { useConnectedPages } from "@/features/social-connections/facebook/hooks/use-connected-pages";
import { useUserPostPreferences } from "@/features/social/user-preferences/hooks/use-user-preferences";
import { ArrowLeft, CheckCircle2, Wand2 } from "lucide-react";
import { useRouter } from "next/navigation";

import { PageItem } from "./components/page-item";
import { ToggleConfirmationDialog } from "./components/toggle-confirmation-dialog";
import { useToggleDialog } from "./hooks/use-toggle-dialog";

interface ConfigurePreferencesProps {
  onNext?: () => void;
}

export default function ConfigurePreferences({
  onNext,
}: ConfigurePreferencesProps) {
  const connectedPages = useConnectedPages();
  const userPreferences = useUserPostPreferences();
  const router = useRouter();
  const {
    dialogState,
    closeDialog,
    handleConfirm,
    isPending,
    openPostDialog,
    openCommentDialog,
  } = useToggleDialog();

  const totalPages = connectedPages.data?.length ?? 0;
  const configuredCount = userPreferences.data?.length ?? 0;

  const handleBack = () => {
    router.push("/social-studio/facebook-instagram/onboarding?step=2");
  };

  return (
    <div className="w-full overflow-hidden border-0 shadow-xl rounded-[24px] p-5 bg-white/35 dark:bg-white/10">
      <div className="flex flex-col gap-4">
        <Header />

        <PagesList
          pages={connectedPages.data}
          userPreferences={userPreferences.data}
          onToggleAutoPost={openPostDialog}
          onToggleAutoComment={openCommentDialog}
        />

        <Footer
          configuredCount={configuredCount}
          totalPages={totalPages}
          onBack={handleBack}
          onNext={onNext}
        />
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

function Header() {
  return (
    <div className="text-center space-y-3 sm:space-y-4 max-w-xl mx-auto">
      <h2 className="text-2xl font-medium leading-none text-center capitalize">
        Configure Page Preferences
      </h2>
      <p className="text-sm font-normal leading-[140%] text-center capitalize text-muted-foreground">
        Set up your posting preferences, content types, and AI behavior for each
        connected page.
      </p>
    </div>
  );
}

interface PagesListProps {
  pages: ReturnType<typeof useConnectedPages>["data"];
  userPreferences: ReturnType<typeof useUserPostPreferences>["data"];
  onToggleAutoPost: (pageId: string, pageName: string, currentStatus: boolean) => void;
  onToggleAutoComment: (pageId: string, pageName: string, currentStatus: boolean) => void;
}

function PagesList({
  pages,
  userPreferences,
  onToggleAutoPost,
  onToggleAutoComment,
}: PagesListProps) {
  return (
    <div className="space-y-4">
      {pages?.map((page) => {
        const isConfigured =
          userPreferences?.some(
            (pref) => pref.userPageTokenId === page.userPageTokenId
          ) ?? false;

        return (
          <PageItem
            key={page.userPageTokenId}
            page={page}
            isConfigured={isConfigured}
            onToggleAutoPost={onToggleAutoPost}
            onToggleAutoComment={onToggleAutoComment}
          />
        );
      })}

      <InfoBox />
    </div>
  );
}

function InfoBox() {
  return (
    <div className="bg-purple-50 dark:bg-purple-950/20 border border-purple-200 dark:border-purple-800/30 rounded-2xl p-4">
      <div className="flex gap-3">
        <Wand2 className="h-5 w-5 text-purple-600 dark:text-purple-400 flex-shrink-0 mt-0.5" />
        <div className="text-sm">
          <p className="text-purple-800 dark:text-purple-200 font-medium mb-1">
            Preferences Configuration
          </p>
          <p className="text-purple-700 dark:text-purple-300 leading-[140%]">
            Configure posting times, content types, and AI behavior for each
            page. You can skip this step and configure preferences later from
            the settings.
          </p>
        </div>
      </div>
    </div>
  );
}

interface FooterProps {
  configuredCount: number;
  totalPages: number;
  onBack: () => void;
  onNext?: () => void;
}

function Footer({ configuredCount, totalPages, onBack, onNext }: FooterProps) {
  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-center gap-2 text-[10px] sm:text-xs text-muted-foreground">
        <CheckCircle2 className="w-3 h-3" />
        <span>
          {configuredCount} of {totalPages} pages configured
        </span>
      </div>

      <div className="flex flex-col sm:flex-row items-center w-full justify-between gap-3">
        <Button
          onClick={onBack}
          variant="ghost"
          className="w-full sm:w-[7.3125rem] h-[3.25rem] !px-5 rounded-full text-base font-medium leading-[140%] bg-secondary text-primary flex items-center justify-between gap-[10px]"
        >
          <ArrowLeft className="w-4 h-4" />
          Back
        </Button>

        {onNext && (
          <div className="flex flex-col sm:flex-row items-center gap-3 w-full sm:w-auto">
            <Button
              onClick={onNext}
              variant="ghost"
              className="w-full sm:w-auto h-[3.25rem] py-[0.9375rem] px-6 rounded-full text-base font-medium leading-[140%]"
            >
              Skip
            </Button>
            <Button
              onClick={onNext}
              className="w-full sm:w-[19.125rem] h-[3.25rem] py-4 !px-5 rounded-full text-base font-medium leading-[140%] flex items-center justify-between shadow-lg hover:shadow-xl transition-all duration-200"
            >
              Continue
              <NextIcon />
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
