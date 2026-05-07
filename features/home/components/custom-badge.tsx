import { ReactNode } from "react";

interface CustomBadgeProps {
  text: string;
  icon?: ReactNode;
  className?: string;
}

export default function CustomBadge({ text, icon, className = "" }: CustomBadgeProps) {
  return (
    <div
      className={`px-5 py-2 mb-5 rounded-full text-[16px] font-medium flex items-center gap-3 w-fit text-[#F9432B] ${className}`}
      style={{
        background:
          "linear-gradient(#FAF0EE, #FAF0EE) padding-box, linear-gradient(135deg, #F9432B, #FFF5F3, #FFF5F3, #FCE7C2) border-box",
        border: "2px solid transparent",
      }}
    >
      {icon && icon}
      {text}
    </div>
  );
}