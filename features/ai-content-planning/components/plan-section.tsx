"use client";

import { motion } from "motion/react";
import { WeeklyPlanView } from "./weekly-plan-view";

interface PlanSectionProps {
  brandId: number;
}

export function PlanSection({ brandId }: PlanSectionProps) {
  return (
    <div
      className="relative rounded-3xl border border-border bg-card p-6 md:p-8 overflow-hidden"
      data-testid="plan-section"
    >
      {/* Top gradient border */}
      <div className="absolute top-0 left-0 right-0 h-px bg-linear-to-r from-transparent via-red-500/40 to-transparent" />

      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease: [0.25, 0.1, 0.25, 1] }}
      >
        <WeeklyPlanView brandId={brandId} />
      </motion.div>
    </div>
  );
}
