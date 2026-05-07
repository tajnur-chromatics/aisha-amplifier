"use client";

import { Check, Loader2, X } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import ReactMarkdown from "react-markdown";
import rehypeSanitize from "rehype-sanitize";
import remarkGfm from "remark-gfm";
import { cn } from "@/lib/utils";
import type { AgentProgressState, AgentStepMetadata } from "@/types/aisha-chat";
import { getAgentStepStatus } from "@/types/aisha-chat";
import { thinkingMarkdownStyles } from "../../quick-chat/components/tool-call-step";
import { markdownComponents } from "../utils/constants";
import { PickerHost } from "./pickers/picker-host";

const formatStepValue = (val: string | AgentStepMetadata | undefined): string => {
  if (!val) return "";
  if (typeof val === "string") return val;
  return val.summary || val.tool || JSON.stringify(val);
};

interface AgentProgressCardProps {
  agentProgress: AgentProgressState;
}

export function AgentProgressCard({ agentProgress }: AgentProgressCardProps) {
  const isDone = !agentProgress.isActive && !agentProgress.hasError;
  const hasError = agentProgress.hasError;

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -4 }}
      transition={{ duration: 0.2 }}
      className={cn(
        "rounded-lg border bg-card p-3",
        isDone && "border-emerald-500/30",
        hasError && "border-destructive/30",
        agentProgress.isActive && "border-primary/30",
      )}
      data-testid="agent-progress-card"
    >
      {/* Header */}
      <div className="flex items-center gap-2 text-xs font-medium text-muted-foreground uppercase tracking-wide mb-2">
        {agentProgress.isActive ? (
          <Loader2 className="w-3.5 h-3.5 text-primary animate-spin" />
        ) : isDone ? (
          <Check className="w-3.5 h-3.5 text-emerald-500" />
        ) : (
          <X className="w-3.5 h-3.5 text-destructive" />
        )}
        <span>{agentProgress.isActive ? "Agent executing" : isDone ? "Complete" : "Failed"}</span>
      </div>

      {/* Steps */}
      <div className="space-y-0.5">
        <AnimatePresence initial={false}>
          {agentProgress.steps.map((step, index) => {
            const status = step.detail
              ? getAgentStepStatus(step.detail)
              : index === agentProgress.steps.length - 1 && agentProgress.isActive
                ? "in-progress"
                : "pending";

            return (
              <motion.div
                key={step.stepIndex}
                initial={{ opacity: 0, x: -6 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.2 }}
                className="flex items-start gap-2 py-1 text-sm"
                data-testid={`agent-step-${step.stepIndex}`}
              >
                {/* Step icon */}
                <div className="w-4 h-4 flex items-center justify-center shrink-0 mt-0.5">
                  <StepIcon status={status} />
                </div>

                <div className="flex-1 min-w-0">
                  <span className="text-foreground">{formatStepValue(step.step)}</span>
                  {step.detail && typeof step.detail === "string" && (
                    <div
                      className={cn(
                        "text-xs mt-0.5 max-h-48 overflow-y-auto",
                        thinkingMarkdownStyles,
                        status === "success" && "text-emerald-500",
                        status === "error" && "text-destructive",
                        status === "in-progress" && "text-orange-400",
                        status === "pending" && "text-muted-foreground",
                      )}
                    >
                      <ReactMarkdown
                        remarkPlugins={[remarkGfm]}
                        rehypePlugins={[rehypeSanitize]}
                        components={markdownComponents}
                      >
                        {step.detail}
                      </ReactMarkdown>
                    </div>
                  )}
                  {step.uiAction &&
                    (step.uiAction.type === "asset_picker" || step.uiAction.type === "hook_picker") &&
                    step.data != null && <PickerHost step={step} />}
                </div>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>
    </motion.div>
  );
}

function StepIcon({ status }: { status: string }) {
  switch (status) {
    case "success":
      return (
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ type: "spring", stiffness: 300, damping: 20 }}
        >
          <Check className="w-3.5 h-3.5 text-emerald-500" strokeWidth={2.5} />
        </motion.div>
      );
    case "error":
      return <X className="w-3.5 h-3.5 text-destructive" strokeWidth={2.5} />;
    case "in-progress":
      return <Loader2 className="w-3.5 h-3.5 text-orange-400 animate-spin" />;
    default:
      return <span className="w-1.5 h-1.5 rounded-full bg-muted-foreground/40" />;
  }
}
