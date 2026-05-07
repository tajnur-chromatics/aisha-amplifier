"use client";

import { ArrowLeft } from "lucide-react";
import { useRouter } from "next/navigation";
import AishaLogoLong from "@/assets/logos/aisha-logo-long";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/context/auth/auth-context";
import { useBrandSetup } from "@/context/brand-setup-context";

export function BrandSetupHeader() {
  const router = useRouter();
  const { user } = useAuth();
  const { currentStep, steps, resetFlow } = useBrandSetup();

  const totalSteps = steps.length;
  const progress = (currentStep / totalSteps) * 100;

  const getInitials = (name: string) => {
    return name
      ?.split(" ")
      ?.map((n) => n[0])
      ?.join("")
      ?.toUpperCase();
  };

  const handleBack = () => {
    resetFlow();
    router.push("/brands");
  };

  return (
    <div className="relative border-b border-border bg-[#f2f2f2ad] dark:bg-white/5">
      <div className="mx-auto flex justify-between items-center p-3">
        <div className="flex items-center gap-3">
          <Button
            variant="ghost"
            size="sm"
            onClick={handleBack}
            className="text-muted-foreground hover:text-foreground"
            data-testid="brand-setup-back-button"
          >
            <ArrowLeft className="w-4 h-4 mr-1" />
            Back
          </Button>
          <AishaLogoLong className="w-30 text-black dark:text-white" />
        </div>

        <div className="flex items-center gap-4">
          <span className="text-sm text-muted-foreground">
            Step {currentStep} of {totalSteps}
          </span>

          {user && (
            <Button variant="ghost" className="relative h-9 w-9 rounded-full">
              <Avatar className="h-9 w-9 bg-black/20 dark:bg-white/30">
                <AvatarImage src={user.profilePictureUrl || ""} alt={`@${user.name}`} className="object-cover" />
                <AvatarFallback className="text-xs">{getInitials(user.name)}</AvatarFallback>
              </Avatar>
            </Button>
          )}
        </div>
      </div>

      {/* Progress bar */}
      <div className="absolute bottom-0 left-0 w-full h-0.5 bg-[#20263A1A] dark:bg-white/30">
        <div className="h-full bg-primary transition-all duration-300 ease-out" style={{ width: `${progress}%` }} />
      </div>
    </div>
  );
}
