"use client";

import { Check, User } from "lucide-react";
import { motion } from "motion/react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { cn } from "@/lib/utils";

export interface ConnectedAccount {
  name: string;
  avatar?: string;
}

interface AddMoreAccountDialogProps {
  open: boolean;
  onClose: () => void;
  onConfirm: () => void;
  platformName: string;
  platformIcon: React.FC<{ className?: string }>;
  connectedAccounts: ConnectedAccount[];
}

export function AddMoreAccountDialog({
  open,
  onClose,
  onConfirm,
  platformName,
  platformIcon: PlatformIcon,
  connectedAccounts,
}: AddMoreAccountDialogProps) {
  return (
    <Dialog open={open} onOpenChange={(isOpen) => !isOpen && onClose()}>
      <DialogContent
        data-testid="add-more-account-dialog"
        className="sm:max-w-md rounded-2xl border-border/50 bg-background/95 backdrop-blur-md p-0 gap-0 overflow-hidden"
      >
        <div className="p-6 space-y-5">
          <DialogHeader className="space-y-3">
            <motion.div
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ type: "spring", stiffness: 200, damping: 20, delay: 0.1 }}
              className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-50 dark:bg-emerald-500/10 shadow-sm"
            >
              <PlatformIcon className="h-7 w-7" />
            </motion.div>
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.15, ease: [0.22, 1, 0.36, 1] }}
            >
              <DialogTitle className="text-center text-lg">Add another {platformName} account</DialogTitle>
            </motion.div>
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.2, ease: [0.22, 1, 0.36, 1] }}
            >
              <DialogDescription className="text-center text-sm leading-relaxed">
                Make sure you&apos;re logged into the intended {platformName} account in your browser before continuing.
              </DialogDescription>
            </motion.div>
          </DialogHeader>

          {connectedAccounts.length > 0 && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.25, ease: [0.22, 1, 0.36, 1] }}
              className={cn(
                "rounded-2xl border border-emerald-100 bg-emerald-50/30 p-4",
                "dark:border-emerald-500/15 dark:bg-emerald-500/5",
              )}
            >
              <p className="mb-3 text-xs font-medium uppercase tracking-wider text-muted-foreground">
                Already connected {platformName} {connectedAccounts.length === 1 ? "account" : "accounts"}
              </p>
              <div className="flex flex-wrap gap-2">
                {connectedAccounts.map((account, idx) => (
                  <motion.div
                    key={account.name}
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{
                      type: "spring",
                      stiffness: 300,
                      damping: 25,
                      delay: 0.3 + idx * 0.05,
                    }}
                    className={cn(
                      "flex items-center gap-2 rounded-full border border-emerald-200/80 bg-white px-3 py-1.5",
                      "shadow-sm",
                      "dark:border-emerald-500/20 dark:bg-white/5",
                    )}
                  >
                    <Avatar className="h-5 w-5">
                      {account.avatar && <AvatarImage src={account.avatar} alt={account.name} />}
                      <AvatarFallback className="bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300 text-[10px]">
                        <User className="h-3 w-3" />
                      </AvatarFallback>
                    </Avatar>
                    <span className="text-sm font-medium">{account.name}</span>
                    <Check className="h-3 w-3 text-emerald-500" />
                  </motion.div>
                ))}
              </div>
            </motion.div>
          )}

          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.35, ease: [0.22, 1, 0.36, 1] }}
          >
            <DialogFooter className="sm:flex-row sm:justify-end gap-2 pt-1">
              <Button
                data-testid="add-more-cancel"
                variant="outline"
                onClick={onClose}
                className="rounded-xl border-gray-200 dark:border-white/10 hover:bg-gray-50 dark:hover:bg-white/5 transition-colors"
              >
                Cancel
              </Button>
              <Button
                data-testid="add-more-confirm"
                onClick={onConfirm}
                className={cn(
                  "rounded-xl bg-emerald-600 text-white",
                  "hover:bg-emerald-700 active:scale-[0.97]",
                  "shadow-[0_2px_8px_-2px_rgba(16,185,129,0.4)] hover:shadow-[0_4px_16px_-4px_rgba(16,185,129,0.5)]",
                  "transition-all duration-200",
                )}
              >
                Proceed to add more
              </Button>
            </DialogFooter>
          </motion.div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
