import { ArrowLeft, Image as ImageIcon, RefreshCcw } from "lucide-react";
import { motion } from "motion/react";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface EmptyContentStateProps {
  isFetching: boolean;
  onRetry: () => void;
  onPrevious: () => void;
}

export function EmptyContentState({ isFetching, onRetry, onPrevious }: EmptyContentStateProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="flex flex-col items-center justify-center p-6 text-center border border-dashed border-primary/20 rounded-3xl bg-primary/5 backdrop-blur-sm max-w-2xl mx-auto"
    >
      <div className="relative mb-6">
        <div className="absolute inset-0 bg-primary/20 rounded-full blur-xl animate-pulse" />
        <div className="relative bg-white dark:bg-zinc-900 p-4 rounded-full shadow-lg border border-primary/10">
          <ImageIcon className="w-12 h-12 text-primary" />
        </div>
      </div>

      <h3 className="text-2xl font-bold tracking-tight mb-3">No content found yet</h3>
      <p className="text-muted-foreground mb-8 max-w-md">
        We couldn&apos;t find any posts from your connected accounts. This is normal if you just connected or
        haven&apos;t posted yet.
      </p>

      <div className="w-full bg-white dark:bg-zinc-900/50 rounded-2xl p-6 border border-border/50 text-left mb-8 shadow-sm">
        <h4 className="text-sm font-bold uppercase tracking-widest text-primary mb-4">How to proceed:</h4>
        <ul className="space-y-4">
          <li className="flex gap-3 items-start">
            <div className="w-6 h-6 rounded-full bg-primary/10 text-primary flex items-center justify-center shrink-0 font-bold text-xs mt-0.5">
              1
            </div>
            <p className="text-sm text-foreground/80 leading-relaxed font-medium">
              Go to your connected social pages and ensure you have public posts.
            </p>
          </li>
          <li className="flex gap-3 items-start">
            <div className="w-6 h-6 rounded-full bg-primary/10 text-primary flex items-center justify-center shrink-0 font-bold text-xs mt-0.5">
              2
            </div>
            <p className="text-sm text-foreground/80 leading-relaxed font-medium">
              Create or share a few posts if your profiles are currently empty.
            </p>
          </li>
          <li className="flex gap-3 items-start">
            <div className="w-6 h-6 rounded-full bg-primary/10 text-primary flex items-center justify-center shrink-0 font-bold text-xs mt-0.5">
              3
            </div>
            <p className="text-sm text-foreground/80 leading-relaxed font-medium">
              Return here and click <span className="text-primary font-bold">Retry</span> below.
            </p>
          </li>
        </ul>
      </div>

      <div className="flex flex-col sm:flex-row gap-4 w-full">
        <Button
          onClick={onPrevious}
          variant="outline"
          className="flex-1 h-12 rounded-xl border-border hover:bg-muted transition-all"
        >
          <ArrowLeft className="w-4 h-4 mr-2 group-hover:-translate-x-1 transition-transform" />
          Previous
        </Button>
        <Button
          onClick={onRetry}
          disabled={isFetching}
          variant="default"
          className="flex-1 h-12 rounded-xl group shadow-lg shadow-primary/20"
        >
          <RefreshCcw className={cn("w-4 h-4 mr-2 transition-transform duration-500", isFetching && "animate-spin")} />
          Retry
        </Button>
      </div>
    </motion.div>
  );
}
