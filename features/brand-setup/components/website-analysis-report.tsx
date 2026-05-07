"use client";

import { CheckCircle2, ChevronDown, ChevronRight, Wand2 } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useCallback, useEffect, useRef, useState } from "react";
import ReactMarkdown from "react-markdown";
import rehypeSanitize from "rehype-sanitize";
import remarkGfm from "remark-gfm";
import { BorderBeam } from "@/components/magicui/border-beam";
import { Button } from "@/components/ui/button";
import { BRAND } from "@/constants/brand";
import { useBrandSetup } from "@/context/brand-setup-context";
import { useBrandSetupTransition } from "@/context/brand-setup-transition-context";
import { useBrand } from "@/features/brand/hooks";
import { cn } from "@/lib/utils";

interface WebsiteAnalysisStepProps {
  nextPath: string;
}

export function WebsiteAnalysisReport({ nextPath }: WebsiteAnalysisStepProps) {
  const { navigateWithTransition } = useBrandSetupTransition();
  const { brandId } = useBrandSetup();

  const { data: brand } = useBrand(brandId ? Number(brandId) : undefined);

  const scrollRef = useRef<HTMLDivElement>(null);
  const [canScrollDown, setCanScrollDown] = useState(false);

  const checkScroll = useCallback(() => {
    const el = scrollRef.current;
    if (!el) return;
    const hasMoreContent = el.scrollHeight - el.scrollTop - el.clientHeight > 20;
    setCanScrollDown(hasMoreContent);
  }, []);

  useEffect(() => {
    const timer = setTimeout(checkScroll, 700);
    return () => clearTimeout(timer);
  }, [checkScroll]);

  const handleContinue = () => {
    navigateWithTransition(nextPath);
  };

  return (
    <div className="flex h-[calc(100vh-120px)] w-full flex-col items-center justify-center p-4">
      <motion.div
        key="complete"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.6 }}
        className="w-full max-w-2xl flex flex-col h-[calc(100vh-160px)]"
      >
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
          className="text-center mb-6 shrink-0"
        >
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ type: "spring", stiffness: 200, damping: 15, delay: 0.15 }}
            className="mx-auto mb-4 relative w-14 h-14"
          >
            <motion.div
              className="absolute inset-0 rounded-full bg-green-500/15"
              animate={{ scale: [1, 1.6, 1], opacity: [0.5, 0, 0.5] }}
              transition={{ duration: 2, repeat: Infinity, ease: "easeOut" }}
            />
            <div className="relative flex items-center justify-center w-full h-full rounded-full bg-green-500/10">
              <CheckCircle2 className="w-7 h-7 text-green-500" />
            </div>
          </motion.div>
          <motion.h1
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.25, ease: "easeOut" }}
            className="text-2xl md:text-3xl font-bold tracking-tight mb-2"
          >
            Analysis Complete
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.35, ease: "easeOut" }}
            className="text-sm text-muted-foreground max-w-md mx-auto"
          >
            Here&apos;s what {BRAND.aiName} learned about your brand.
          </motion.p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 32 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.4, ease: [0.22, 1, 0.36, 1] }}
          className="relative rounded-2xl border border-border/50 bg-background/80 backdrop-blur-sm shadow-xl overflow-hidden flex-1 min-h-0 flex flex-col"
        >
          <BorderBeam
            size={200}
            duration={8}
            colorFrom="hsl(var(--primary) / 0.6)"
            colorTo="hsl(var(--primary) / 0.1)"
            borderWidth={1}
          />

          <div className="absolute -top-32 -right-32 w-64 h-64 bg-primary/5 rounded-full blur-3xl pointer-events-none" />
          <div className="absolute -bottom-32 -left-32 w-64 h-64 bg-primary/3 rounded-full blur-3xl pointer-events-none" />

          <div className="relative z-10 flex-1 min-h-0">
            <AnimatePresence>
              {canScrollDown && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.3 }}
                  className="absolute bottom-0 left-0 right-0 z-30 pointer-events-none"
                >
                  <div className="h-20 bg-gradient-to-t from-background to-transparent" />
                  <div className="flex justify-center bg-background pb-1">
                    <motion.div
                      animate={{ y: [0, 4, 0] }}
                      transition={{ duration: 1.5, repeat: Infinity, ease: "easeInOut" }}
                      className="rounded-full bg-muted/80 backdrop-blur-sm border border-border/50 p-1 shadow-sm"
                    >
                      <ChevronDown className="w-3.5 h-3.5 text-muted-foreground" />
                    </motion.div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
            <div ref={scrollRef} onScroll={checkScroll} className="h-full overflow-y-auto p-6 md:p-8">
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.6, delay: 0.6 }}
                className={cn(
                  "prose prose-sm dark:prose-invert max-w-none",
                  "prose-headings:text-foreground prose-headings:font-semibold prose-headings:tracking-tight",
                  "prose-h1:text-lg prose-h2:text-base prose-h2:mt-6 prose-h2:first:mt-0 prose-h2:mb-3 prose-h2:pb-2 prose-h2:border-b prose-h2:border-border/50",
                  "prose-h3:text-sm prose-h3:text-muted-foreground prose-h3:uppercase prose-h3:tracking-wider prose-h3:mt-4 prose-h3:mb-2",
                  "prose-p:text-muted-foreground prose-p:leading-relaxed prose-p:text-[13px]",
                  "prose-li:text-muted-foreground prose-li:text-[13px]",
                  "prose-strong:text-foreground prose-strong:font-semibold",
                  "prose-ul:my-2 prose-li:my-0.5",
                  "prose-a:text-primary prose-a:no-underline hover:prose-a:underline",
                )}
              >
                {brand?.brandProfile ? (
                  <ReactMarkdown remarkPlugins={[remarkGfm]} rehypePlugins={[rehypeSanitize]}>
                    {brand.brandProfile}
                  </ReactMarkdown>
                ) : (
                  <div className="space-y-4 text-muted-foreground text-sm">
                    <div>
                      <h2 className="text-base font-semibold text-foreground border-b border-border/50 pb-2 mb-3">
                        Brand Voice & Personality
                      </h2>
                      <p>Professional, Innovative, Approachable</p>
                    </div>
                    <div>
                      <h2 className="text-base font-semibold text-foreground border-b border-border/50 pb-2 mb-3">
                        Content Profile
                      </h2>
                      <p>Product-focused messaging. Solution-oriented tone.</p>
                    </div>
                  </div>
                )}
              </motion.div>
            </div>
          </div>

          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.7, ease: "easeOut" }}
            className="relative z-10 shrink-0 border-t border-border/50 bg-background/90 backdrop-blur-sm px-6 md:px-8 py-4"
          >
            <div className="flex items-center justify-between gap-4">
              <div className="flex items-center gap-3 min-w-0">
                <motion.div
                  animate={{ rotate: [0, 5, -5, 0] }}
                  transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
                  className="shrink-0"
                >
                  <div className="rounded-full bg-primary/10 p-2">
                    <Wand2 className="w-4 h-4 text-primary" />
                  </div>
                </motion.div>
                <p className="text-sm text-muted-foreground truncate">
                  Brand context secured. Let&apos;s connect your platforms.
                </p>
              </div>
              <Button onClick={handleContinue} className="shrink-0 px-6">
                Continue
                <ChevronRight className="w-4 h-4 ml-1" />
              </Button>
            </div>
          </motion.div>
        </motion.div>
      </motion.div>
    </div>
  );
}
