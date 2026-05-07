"use client";

import { Loader2 } from "lucide-react";
import { motion } from "motion/react";
import { cn } from "@/lib/utils";

interface OrbitLoaderProps {
  className?: string;
}

export function OrbitLoader({ className }: OrbitLoaderProps) {
  return (
    <div className={cn("relative w-28 h-28 flex items-center justify-center", className)}>
      <motion.div
        animate={{ rotate: 360 }}
        transition={{ repeat: Infinity, duration: 3, ease: "linear" }}
        className="absolute inset-0 rounded-full border-2 border-transparent border-t-primary/80 border-r-primary/20"
      />
      <motion.div
        animate={{ rotate: -360 }}
        transition={{ repeat: Infinity, duration: 4, ease: "linear" }}
        className="absolute inset-3 rounded-full border-2 border-transparent border-b-indigo-500/80 border-l-indigo-500/20"
      />
      <Loader2 className="w-10 h-10 text-primary animate-spin" />
    </div>
  );
}
