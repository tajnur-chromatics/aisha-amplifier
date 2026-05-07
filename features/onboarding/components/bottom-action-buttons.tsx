import { ArrowLeft } from "lucide-react";
import React from "react";
import DoubleArrow from "@/assets/icons/onboarding/double-arrow";
import { Button } from "@/components/ui/button";

interface BottomActionButtonsProps {
  handlePrevious: () => void;
  handleContinue: () => void;
  isValid: boolean;
  isLoading: boolean;
  hidePrevious?: boolean;
}

export const BottomActionButtons = ({
  handlePrevious,
  handleContinue,
  isValid,
  isLoading,
  hidePrevious = false,
}: BottomActionButtonsProps) => {
  return (
    <div className="flex gap-3 mt-16">
      {!hidePrevious && (
        <Button variant="outline" onClick={handlePrevious} className="h-12 px-6 rounded-xl border-gray-200">
          <ArrowLeft className="w-4 h-4 mr-2" />
          Previous
        </Button>
      )}
      <Button
        onClick={handleContinue}
        disabled={!isValid || isLoading}
        className="flex-1 h-12 rounded-xl hover:opacity-90"
      >
        {isLoading ? "Creating..." : "Continue"}
        {!isLoading && <DoubleArrow className="w-3 h-3 ml-2" />}
      </Button>
    </div>
  );
};
