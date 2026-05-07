import { Brain, ChevronDown } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import ReactMarkdown from "react-markdown";
import rehypeSanitize from "rehype-sanitize";
import remarkGfm from "remark-gfm";
import { cn } from "@/lib/utils";
import { AgentProgressStep, AgentStepMetadata } from "@/types/aisha-chat";
import { markdownComponents } from "../../content-assistant/utils/constants";
import { ToolCallStep, thinkingMarkdownStyles } from "./tool-call-step";

const formatStepValue = (val: string | AgentStepMetadata | undefined): string => {
  if (!val) return "";
  if (typeof val === "string") return val;
  return val.summary || val.tool || "";
};

// Extract summary tool call steps from the "Complete" step's detail array
const getSummarySteps = (steps: AgentProgressStep[]): AgentStepMetadata[] => {
  const completeStep = steps.find((s) => s.step === "Complete" && Array.isArray(s.detail));
  if (!completeStep) return [];
  const allSteps = completeStep.detail as unknown as AgentStepMetadata[];
  return allSteps.filter((meta) => meta.tool !== "get_brand_context");
};

interface ThinkingProcessProps {
  steps: AgentProgressStep[];
}

function ThinkingProcess({ steps }: ThinkingProcessProps) {
  const [isOpen, setIsOpen] = useState(false);

  const summarySteps = getSummarySteps(steps);
  const processSteps = steps.filter((s) => s.step !== "Complete");
  const totalStepCount = processSteps.length + summarySteps.length;

  return (
    <div className="w-full mb-2">
      <div
        className={cn(
          "w-full max-w-[560px] rounded-xl overflow-hidden transition-colors",
          isOpen
            ? "border border-emerald-500/15 bg-emerald-500/[0.03] dark:bg-emerald-500/[0.06]"
            : "border border-transparent",
        )}
      >
        {/* Header */}
        <button
          type="button"
          onClick={() => setIsOpen((prev) => !prev)}
          className={cn(
            "flex items-center gap-2 w-fit text-xs font-medium text-emerald-600 dark:text-emerald-400 cursor-pointer list-none py-2 px-2 transition-colors outline-none select-none rounded-md hover:bg-emerald-500/[0.06]",
          )}
          data-testid="thinking-process-toggle"
        >
          <Brain className="w-4 h-4 shrink-0" />
          <span className="text-[13px]">Thinking Process</span>
          <span className="text-[11px] text-emerald-600/50 dark:text-emerald-400/50 ml-0.5">
            ({totalStepCount} {totalStepCount === 1 ? "step" : "steps"})
          </span>
          <motion.span
            className="shrink-0"
            animate={{ rotate: isOpen ? 180 : 0 }}
            transition={{ duration: 0.25, ease: "easeInOut" }}
          >
            <ChevronDown className="w-4 h-4" />
          </motion.span>
        </button>

        <AnimatePresence mode="wait" initial={false}>
          {isOpen ? (
            <motion.div
              key="expanded"
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.35, ease: [0.4, 0, 0.2, 1] }}
              className="overflow-hidden"
            >
              <div className="mx-3.5 mb-3 pl-3 border-l-2 border-emerald-500/10 space-y-3">
                {/* Process steps (from agentProgress events) */}
                {processSteps.map((step, idx) =>
                  typeof step.step === "object" && step.step !== null ? (
                    <ToolCallStep key={`p-${idx}`} meta={step.step} />
                  ) : (
                    <div key={`p-${idx}`} className="flex flex-col gap-0.5">
                      <div className="flex items-center gap-2">
                        <div className="w-1.5 h-1.5 rounded-full bg-emerald-500/40 shrink-0" />
                        <span className="text-[13px] text-foreground font-medium">{formatStepValue(step.step)}</span>
                      </div>
                      {step.detail && typeof step.detail === "string" && (
                        <div className={cn("pl-3.5", thinkingMarkdownStyles)}>
                          <ReactMarkdown
                            remarkPlugins={[remarkGfm]}
                            rehypePlugins={[rehypeSanitize]}
                            components={markdownComponents}
                          >
                            {step.detail}
                          </ReactMarkdown>
                        </div>
                      )}
                    </div>
                  ),
                )}

                {/* Summary tool call steps (from agentComplete) */}
                {summarySteps.length > 0 && (
                  <>
                    {processSteps.length > 0 && <div className="border-t border-emerald-500/10 pt-2" />}
                    {summarySteps.map((meta, idx) => (
                      <ToolCallStep key={`s-${idx}`} meta={meta} />
                    ))}
                  </>
                )}
              </div>
            </motion.div>
          ) : null}
        </AnimatePresence>
      </div>
    </div>
  );
}

export default ThinkingProcess;
