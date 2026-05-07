import { cn } from "@/lib/utils";

export default function CustomBadge({
  icon: Icon,
  text,
  className,
  onClick,
}: {
  icon: React.ElementType;
  text: string | number;
  className?: string;
  onClick?: () => void;
}) {
  return (
    <div
      onClick={onClick}
      className={cn(
        "flex flex-col items-center justify-around gap-2 dark:text-white rounded-full px-3 py-1 text-sm",
        onClick && "cursor-pointer hover:bg-[#F5F8FF99] dark:hover:bg-[#F5F8FF1A] transition-colors",
        className,
      )}
    >
      <Icon className="text-[#677087] dark:text-white/70 w-5 h-5" />
      <span className="text-base text-[#677087] dark:text-white/70">{text}</span>
    </div>
  );
}
