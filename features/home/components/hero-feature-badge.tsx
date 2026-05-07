import { ReactNode } from "react";

interface HeroFeatureBadgeProps {
  text: string;
  icon?: ReactNode;
  className?: string;
}

export default function HeroFeatureBadge({ text, icon, className = "" }: HeroFeatureBadgeProps) {
  return (
    <div
      className={`animated-border px-5 py-2 mb-5 rounded-full text-[16px] font-medium flex items-center gap-3 w-fit text-[#F9432B] ${className}`}
    >
      {icon && icon}
      {text}
    </div>
  );
}