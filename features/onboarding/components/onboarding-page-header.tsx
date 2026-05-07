import { cn } from "@/lib/utils";
import { ReactNode } from "react";

interface OnboardingPageHeaderProps {
  title: React.ReactNode;
  description?: ReactNode;
  align?: "left" | "center" | "right";
  className?: string;
}

export function OnboardingPageHeader({
  title,
  description,
  align = "center",
  className,
}: OnboardingPageHeaderProps) {
  return (
    <div className={cn("mb-10", `text-${align}`)}>
      <h1 className="onboarding-header-gradient text-2xl text-[30px] font-semibold mb-1 bg-clip-text text-transparent">
        {title}
      </h1>
      {description && (
        <p className="text-muted-foreground text-base mt-2">{description}</p>
      )}
    </div>
  );
}
