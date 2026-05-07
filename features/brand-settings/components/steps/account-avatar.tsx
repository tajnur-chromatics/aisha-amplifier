import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { cn } from "@/lib/utils";

interface AccountAvatarProps {
  name: string;
  avatarUrl?: string;
  avatarFallbackClass: string;
  PlatformIcon: React.ComponentType<{ className?: string }>;
}

export function AccountAvatar({ name, avatarUrl, avatarFallbackClass, PlatformIcon }: AccountAvatarProps) {
  return (
    <div className="relative shrink-0">
      <Avatar className="w-10 h-10 sm:w-12 sm:h-12">
        {avatarUrl && <AvatarImage src={avatarUrl} alt={name} />}
        <AvatarFallback className={cn("text-white text-sm sm:text-lg font-semibold", avatarFallbackClass)}>
          {name.replace(/^@/, "").charAt(0).toUpperCase()}
        </AvatarFallback>
      </Avatar>
      <div className="absolute -bottom-0.5 -right-0.5 w-5 h-5 rounded-full bg-white dark:bg-black/40 shadow-sm flex items-center justify-center">
        <PlatformIcon className="w-3 h-3" />
      </div>
    </div>
  );
}
