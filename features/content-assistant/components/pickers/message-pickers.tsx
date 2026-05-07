"use client";

import { motion } from "motion/react";
import type { AgentProgressStep } from "@/types/aisha-chat";
import { isPickerStep, PickerHost } from "./picker-host";

interface MessagePickersProps {
  steps: AgentProgressStep[] | undefined;
}

export function MessagePickers({ steps }: MessagePickersProps) {
  if (!steps || steps.length === 0) return null;
  const pickers = steps.filter(isPickerStep);
  if (pickers.length === 0) return null;
  return (
    <div className="flex flex-col gap-4 w-full" data-testid="message-pickers">
      {pickers.map((step, idx) => (
        <motion.div
          key={`${step.stepIndex}-${step.uiAction?.type}-${step.uiAction?.picker_type ?? step.uiAction?.pickerType ?? "x"}`}
          initial={{ opacity: 0, y: 14, scale: 0.97 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{
            type: "spring",
            stiffness: 220,
            damping: 26,
            mass: 0.6,
            delay: idx * 0.06,
            opacity: { duration: 0.35, ease: [0.22, 1, 0.36, 1], delay: idx * 0.06 },
          }}
          style={{ transformOrigin: "top left", willChange: "transform, opacity" }}
        >
          <PickerHost step={step} />
        </motion.div>
      ))}
    </div>
  );
}
