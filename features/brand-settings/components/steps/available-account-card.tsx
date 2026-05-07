import { AlertCircle, Loader2 } from "lucide-react";
import { motion } from "motion/react";
import { Button } from "@/components/ui/button";
import type { AvailableAccountItem } from "@/features/brand-settings/types";
import { cn } from "@/lib/utils";
import { AccountAvatar } from "./account-avatar";

export function AvailableAccountCard({ item }: { item: AvailableAccountItem }) {
  const {
    name,
    subtitle,
    avatarUrl,
    avatarFallbackClass,
    PlatformIcon,
    badge,
    onConnect,
    isConnecting,
    connectButtonClass,
    cardTestId,
    accountGroup,
    errorMessage,
  } = item;

  const cardContent = (
    <div
      className={cn(
        "flex flex-col xl:flex-row xl:items-center xl:justify-between gap-3 p-3 sm:p-4 bg-white/50 dark:bg-white/5 rounded-xl border transition-all duration-300",
        errorMessage
          ? "border-red-500/60 dark:border-red-500/60 shadow-[0_0_15px_-3px_rgba(239,68,68,0.2)] bg-red-50/30 dark:bg-red-950/20"
          : "border-gray-200/50 dark:border-gray-700/30",
      )}
      data-testid={cardTestId}
    >
      <div className="flex items-center gap-3 min-w-0">
        <AccountAvatar
          name={name}
          avatarUrl={avatarUrl}
          avatarFallbackClass={avatarFallbackClass}
          PlatformIcon={PlatformIcon}
        />
        <div className="min-w-0">
          <p className="font-medium text-sm sm:text-base truncate">{name}</p>
          {badge}
          {subtitle && <p className="text-xs text-muted-foreground">{subtitle}</p>}
        </div>
      </div>
      <Button onClick={onConnect} disabled={isConnecting} size="sm" className={cn("shrink-0", connectButtonClass)}>
        {isConnecting ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin mr-1" />
            Connecting...
          </>
        ) : (
          "Connect"
        )}
      </Button>
    </div>
  );

  const card = errorMessage ? (
    <motion.div animate={{ x: [-5, 5, -5, 5, 0] }} transition={{ duration: 0.4 }} className="space-y-2">
      {cardContent}
      <motion.div
        initial={{ opacity: 0, y: -4 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex items-center gap-1.5 px-1 py-0.5 text-sm font-medium text-red-500 max-w-full"
      >
        <AlertCircle className="w-4 h-4 shrink-0" />
        <span className="truncate">{errorMessage}</span>
      </motion.div>
    </motion.div>
  ) : (
    cardContent
  );

  if (!accountGroup) return card;

  return (
    <div className="space-y-2">
      <div className="flex items-center gap-2">
        <accountGroup.PlatformIcon className="w-4 h-4" />
        <span className="text-sm font-medium text-foreground">{accountGroup.name}</span>
        <span className="text-xs text-muted-foreground">
          ({accountGroup.totalPages} {accountGroup.totalPages === 1 ? "page" : "pages"})
        </span>
      </div>
      {card}
    </div>
  );
}
