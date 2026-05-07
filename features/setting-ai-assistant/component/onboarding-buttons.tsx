"use client";

import NextIcon from "@/assets/icons/next-icon";
import { Button } from "@/components/ui/button";
import { ChevronLeft } from "lucide-react";
import { useRouter } from "next/navigation";

interface OnboardingNavButtonsProps {
  onBack?: () => void;
  onSkip?: () => void;
  onContinue?: () => void;
  backHref?: string;
  skipHref?: string;
  continueHref?: string;
  showBack?: boolean;
  showSkip?: boolean;
  showContinue?: boolean;
  continueText?: string;
  skipText?: string;
  backIcon?: React.ReactNode;
  continueIcon?: React.ReactNode;
}

export function OnboardingNavButtons({
  onBack,
  onSkip,
  onContinue,
  backHref,
  skipHref,
  continueHref,
  showBack = true,
  showSkip = true,
  showContinue = true,
  continueText = "Continue",
  skipText = "Skip",
  backIcon,
  continueIcon,
}: OnboardingNavButtonsProps) {
  const router = useRouter();

  const handleBack = () => {
    if (onBack) {
      onBack();
    } else if (backHref) {
      router.push(backHref);
    }
  };

  const handleSkip = () => {
    if (onSkip) {
      onSkip();
    } else if (skipHref) {
      router.push(skipHref);
    }
  };

  const handleContinue = () => {
    if (onContinue) {
      onContinue();
    } else if (continueHref) {
      router.push(continueHref);
    }
  };

  return (
    <div className="flex items-center gap-3 w-full">
      {/* Back Button */}
      {showBack && (
        <Button
          variant="ghost"
          type="button"
          size="icon"
          onClick={handleBack}
          className="rounded-full bg-secondary p-0 flex items-center justify-center shrink-0"
        >
          {backIcon || <ChevronLeft className="w-5 h-5" />}
        </Button>
      )}

      {/* Skip Button */}
      {showSkip && (
        <Button
          variant="ghost"
          type="button"
          onClick={handleSkip}
          className="flex-1 rounded-full bg-secondary"
        >
          {skipText}
        </Button>
      )}

      {/* Continue Button */}
      {showContinue && (
        <Button
          type="button"
          onClick={handleContinue}
          className="flex-1 rounded-full"
        >
          <div className="flex items-center justify-between w-full px-2">
            <span>{continueText}</span>
            <NextIcon />
          </div>
        </Button>
      )}
    </div>
  );
}
