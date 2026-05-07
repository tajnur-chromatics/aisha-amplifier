"use client";

import { useMutation } from "@tanstack/react-query";
import { CheckCircle2, Loader2, Lock, Sparkles } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import TikTokColorfulLogo from "@/assets/logos/tiktok-colorful";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { useAuth } from "@/context/auth/auth-context";
import { submitContactMessage } from "@/features/contact/services/contact.service";

const DEFAULT_MESSAGE = `Hi Aisha team,

I'd like to request access to the TikTok integration pilot program. I'm interested in using it to manage my brand's TikTok presence.

Looking forward to hearing from you!`;

interface TikTokBetaDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onProceed: () => void;
}

export function TikTokBetaDialog({ open, onOpenChange, onProceed }: TikTokBetaDialogProps) {
  const { user } = useAuth();
  const [message, setMessage] = useState(DEFAULT_MESSAGE);
  const [submitted, setSubmitted] = useState(false);

  // Reset state when dialog opens
  useEffect(() => {
    if (open) {
      setMessage(DEFAULT_MESSAGE);
      setSubmitted(false);
    }
  }, [open]);

  const { mutate: sendRequest, isPending } = useMutation({
    mutationFn: () =>
      submitContactMessage({
        name: user?.name ?? "Unknown",
        email: user?.email ?? "",
        subject: "TikTok Beta Access Request",
        message,
      }),
    onSuccess: () => {
      setSubmitted(true);
      setTimeout(() => onOpenChange(false), 2000);
    },
    onError: (error: { response?: { data?: { message?: string } } }) => {
      toast.error(error?.response?.data?.message ?? "Failed to send request. Please try again.");
    },
  });

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        className="sm:max-w-[550px] p-0 overflow-hidden border-0 shadow-2xl bg-transparent [&>button]:hidden"
        data-testid="tiktok-beta-dialog"
      >
        <div className="relative rounded-[28px] overflow-hidden bg-white dark:bg-zinc-900">
          {/* Decorative gradient header */}
          <div className="relative h-36 bg-gradient-to-br from-[#010101] via-[#1a1a1a] to-[#2d2d2d] flex items-center justify-center overflow-hidden">
            <div
              className="absolute inset-0 opacity-10"
              style={{
                backgroundImage:
                  "linear-gradient(rgba(255,255,255,.15) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.15) 1px, transparent 1px)",
                backgroundSize: "24px 24px",
              }}
            />
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="w-48 h-48 rounded-full bg-white/5 blur-3xl" />
            </div>

            <motion.div
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ type: "spring", stiffness: 260, damping: 20, delay: 0.1 }}
              className="relative flex flex-col items-center gap-3"
            >
              <div className="w-14 h-14 rounded-2xl bg-white/10 backdrop-blur-sm border border-white/20 flex items-center justify-center shadow-lg">
                <TikTokColorfulLogo className="w-8 h-8" />
              </div>
              <span className="flex items-center gap-1.5 text-[11px] font-semibold tracking-widest uppercase text-white/60 bg-white/10 px-3 py-1 rounded-full border border-white/15">
                <Sparkles className="w-3 h-3" />
                Closed Beta
              </span>
            </motion.div>
          </div>

          {/* Body */}
          <div className="px-6 py-6">
            <AnimatePresence mode="wait">
              {submitted ? (
                /* Success state */
                <motion.div
                  key="success"
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0 }}
                  className="flex flex-col items-center gap-3 py-6 text-center"
                >
                  <div className="w-12 h-12 rounded-full bg-green-100 dark:bg-green-900/30 flex items-center justify-center">
                    <CheckCircle2 className="w-6 h-6 text-green-600 dark:text-green-400" />
                  </div>
                  <div>
                    <p className="font-semibold text-base">Request sent!</p>
                    <p className="text-sm text-muted-foreground mt-1">We'll be in touch soon.</p>
                  </div>
                </motion.div>
              ) : (
                /* Default state */
                <motion.div
                  key="form"
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  transition={{ delay: 0.15 }}
                  className="space-y-4"
                >
                  <div className="space-y-1.5">
                    <h2 className="text-xl font-semibold tracking-tight">TikTok integration is in beta</h2>
                    <p className="text-sm text-muted-foreground leading-relaxed">
                      Access is invite-only during our{" "}
                      <span className="text-foreground font-medium">closed pilot program</span>. Send us a message to
                      join the waitlist.
                    </p>
                  </div>

                  {/* Textarea */}
                  <Textarea
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    rows={5}
                    className="resize-none text-sm rounded-xl bg-muted/50 border-border/60 focus-visible:ring-1"
                    data-testid="tiktok-beta-message"
                  />

                  {/* Sending as note */}
                  {user && (
                    <div className="flex items-start gap-2.5 rounded-xl bg-muted/60 border border-border/60 px-3.5 py-3">
                      <Lock className="w-3.5 h-3.5 text-muted-foreground mt-0.5 shrink-0" />
                      <p className="text-xs text-muted-foreground leading-relaxed">
                        Sending as <span className="text-foreground font-medium">{user.name}</span> &middot;{" "}
                        <span className="text-foreground font-medium">{user.email}</span>
                      </p>
                    </div>
                  )}

                  {/* Actions */}
                  <div className="flex flex-col gap-2 pt-1">
                    <Button
                      onClick={() => sendRequest()}
                      disabled={isPending || !message.trim()}
                      className="w-full h-11 rounded-xl text-sm font-medium"
                      data-testid="tiktok-beta-request-access"
                    >
                      {isPending ? (
                        <>
                          <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                          Sending...
                        </>
                      ) : (
                        "Request Access"
                      )}
                    </Button>

                    <div className="grid grid-cols-2 gap-2">
                      <Button
                        variant="outline"
                        onClick={onProceed}
                        className="h-10 rounded-xl text-sm"
                        data-testid="tiktok-beta-proceed"
                      >
                        Proceed Anyway
                      </Button>
                      <Button
                        variant="outline"
                        onClick={() => onOpenChange(false)}
                        className="h-10 rounded-xl text-sm text-muted-foreground"
                        data-testid="tiktok-beta-cancel"
                      >
                        Cancel
                      </Button>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
