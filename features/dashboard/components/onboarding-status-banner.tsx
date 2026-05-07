"use client";

import { useQueryClient } from "@tanstack/react-query";
import {
  BookOpen,
  Brain,
  CalendarClock,
  Check,
  ChevronDown,
  ChevronUp,
  FileText,
  Loader2,
  Palette,
  PartyPopper,
  ScanSearch,
  Settings,
  Sparkles,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import FacebookLogo from "@/assets/logos/facebook";
import InstagramLogo from "@/assets/logos/instagram";
import TikTokLogo from "@/assets/logos/tiktok";
import { BorderBeam } from "@/components/magicui/border-beam";
import { useAuth } from "@/context/auth/auth-context";
import { useBrandContext } from "@/context/brand-context";
import { useOnboardingStatus } from "@/features/brand/hooks";
import type { OnboardingStatus, OnboardingStatusPage } from "@/features/brand/types";
import { cn } from "@/lib/utils";

const springCheck = { type: "spring" as const, stiffness: 300, damping: 20 };
const easePremium: [number, number, number, number] = [0.22, 1, 0.36, 1];

type BannerView = "minimized" | "expanded";

// Safe percentage: guards against division by zero
function safePct(completed: number, total: number) {
  return total > 0 ? Math.round((completed / total) * 100) : 0;
}

// ─── Timeline item types ───

interface TimelineItem {
  key: string;
  label: string;
  activeLabel: string;
  activeMessage: string;
  icon: React.ComponentType<{ className?: string }>;
  isComplete: boolean;
  children?: React.ReactNode;
  subStepsCompleted?: number;
  subStepsTotal?: number;
}

// Per-page sub-step definitions per phase
interface PageStep {
  key: string;
  label: string;
  activeLabel: string;
  icon: React.ComponentType<{ className?: string }>;
  getComplete: (p: OnboardingStatusPage) => boolean;
}

const PHASE_1_STEPS: PageStep[] = [
  {
    key: "pagePreference",
    label: "Audience & Page Insights",
    activeLabel: "Scanning Audience & Page Insights...",
    icon: Settings,
    getComplete: (p) => p.pagePreferenceGenerated,
  },
  {
    key: "aiPersona",
    label: "Voice & Tone Calibration",
    activeLabel: "Calibrating Voice & Tone...",
    icon: Brain,
    getComplete: (p) => p.userAiPersonaProfileGenerated,
  },
  {
    key: "postingPlan",
    label: "Smart Posting Strategy",
    activeLabel: "Crafting Smart Posting Strategy...",
    icon: CalendarClock,
    getComplete: (p) => p.postingPlanGenerated,
  },
];

const PHASE_2_STEPS: PageStep[] = [
  {
    key: "contentCreation",
    label: "Content Engine Setup",
    activeLabel: "Setting Up Content Engine...",
    icon: FileText,
    getComplete: (p) => p.advanceContentCreationRequestGenerated,
  },
  {
    key: "scheduler",
    label: "Content Publish Pipeline",
    activeLabel: "Configuring Publish Pipeline...",
    icon: BookOpen,
    getComplete: (p) => p.bentoSchedulerGenerated,
  },
];

function buildPageStepChildren(page: OnboardingStatusPage, steps: PageStep[]) {
  const activeStepIndex = steps.findIndex((s) => !s.getComplete(page));
  return (
    <div className="space-y-1.5">
      {steps.map((step, i) => {
        const stepComplete = step.getComplete(page);
        const isActiveStep = i === activeStepIndex;
        const StepIcon = step.icon;
        return (
          <motion.div
            key={step.key}
            initial={{ opacity: 0 }}
            animate={isActiveStep ? { opacity: [0.5, 1, 0.5] } : { opacity: 1 }}
            transition={
              isActiveStep
                ? { duration: 1.8, repeat: Infinity, ease: "easeInOut" }
                : { duration: 0.3, ease: easePremium }
            }
            className="flex items-center gap-2.5 pl-4"
          >
            <div
              className={cn(
                "w-5 h-5 rounded-full flex items-center justify-center shrink-0 transition-all duration-500",
                stepComplete ? "bg-emerald-500/15" : "bg-muted",
              )}
            >
              {stepComplete ? (
                <Check className="h-3 w-3 text-emerald-500" />
              ) : (
                <StepIcon className={cn("h-3 w-3", isActiveStep ? "text-primary" : "text-muted-foreground/40")} />
              )}
            </div>
            <span
              className={cn(
                "text-xs font-medium transition-colors duration-300",
                stepComplete ? "text-emerald-600 dark:text-emerald-400" : "text-muted-foreground",
              )}
            >
              {isActiveStep ? step.activeLabel : step.label}
            </span>
          </motion.div>
        );
      })}
    </div>
  );
}

function buildTimeline(data: OnboardingStatus): TimelineItem[] {
  const items: TimelineItem[] = [];

  // 1. Brand Profile (global)
  items.push({
    key: "brandProfile",
    label: "Brand DNA Analyzed",
    activeLabel: "Analyzing Brand DNA...",
    activeMessage: "Generating brand profile...",
    icon: ScanSearch,
    isComplete: data.brandProfileGenerated,
  });

  // 2. Per-page Phase 1 groups
  for (const page of data.pages) {
    const displayName = page.platform === "facebook" ? page.pageName : `@${page.pageName}`;
    let PageIcon: React.FC<{ className?: string }>;
    switch (page.platform) {
      case "facebook":
        PageIcon = function FacebookPageIcon(props) {
          return <FacebookLogo {...props} />;
        };
        break;
      case "tiktok":
        PageIcon = function TikTokPageIcon(props) {
          return <TikTokLogo {...props} />;
        };
        break;
      default:
        PageIcon = function InstagramPageIcon(props) {
          return <InstagramLogo {...props} />;
        };
    }

    items.push({
      key: `p1-${page.platform}-${page.pageName}`,
      label: `${page.platform === "facebook" ? "Page" : "Account"} Setup for ${displayName}`,
      activeLabel: `Setting up ${displayName}...`,
      activeMessage: `Setting up ${displayName}...`,
      icon: PageIcon,
      isComplete: page.postingPlanGenerated,
      children: buildPageStepChildren(page, PHASE_1_STEPS),
      subStepsCompleted: PHASE_1_STEPS.filter((s) => s.getComplete(page)).length,
      subStepsTotal: PHASE_1_STEPS.length,
    });
  }

  // 3. Brand Plan (milestone between phases)
  items.push({
    key: "brandPlan",
    label: "Growth Blueprint Ready",
    activeLabel: "Building Growth Blueprint...",
    activeMessage: "Building your brand plan...",
    icon: Palette,
    isComplete: data.brandPlanGenerated,
  });

  // 4. Per-page Phase 2 groups
  for (const page of data.pages) {
    const displayName = page.platform === "facebook" ? page.pageName : `@${page.pageName}`;
    let PageIcon: React.FC<{ className?: string }>;
    switch (page.platform) {
      case "facebook":
        PageIcon = function FacebookPageIcon(props) {
          return <FacebookLogo {...props} />;
        };
        break;
      case "tiktok":
        PageIcon = function TikTokPageIcon(props) {
          return <TikTokLogo {...props} />;
        };
        break;
      default:
        PageIcon = function InstagramPageIcon(props) {
          return <InstagramLogo {...props} />;
        };
    }

    items.push({
      key: `p2-${page.platform}-${page.pageName}`,
      label: `Content Generation for ${displayName}`,
      activeLabel: `Generating content for ${displayName}...`,
      activeMessage: `Generating content for ${displayName}...`,
      icon: PageIcon,
      isComplete: page.bentoSchedulerGenerated,
      children: buildPageStepChildren(page, PHASE_2_STEPS),
      subStepsCompleted: PHASE_2_STEPS.filter((s) => s.getComplete(page)).length,
      subStepsTotal: PHASE_2_STEPS.length,
    });
  }

  return items;
}

// ─── Sub-components ───

const CIRCLE_SIZE = 24;
const CIRCLE_RADIUS = 9;
const CIRCUMFERENCE = 2 * Math.PI * CIRCLE_RADIUS;

function CircularProgress({ percentage }: { percentage: number }) {
  const offset = CIRCUMFERENCE * (1 - percentage / 100);
  const cx = CIRCLE_SIZE / 2;
  const cy = CIRCLE_SIZE / 2;
  return (
    <svg
      width={CIRCLE_SIZE}
      height={CIRCLE_SIZE}
      viewBox={`0 0 ${CIRCLE_SIZE} ${CIRCLE_SIZE}`}
      role="img"
      aria-label={`${percentage}% complete`}
    >
      {/* Rotating group - arcs spin slowly, text counter-rotates to stay upright */}
      <motion.g
        style={{ transformOrigin: "center", transformBox: "fill-box" }}
        animate={{ rotate: 360 }}
        transition={{ duration: 3, repeat: Infinity, ease: "linear" }}
      >
        {/* Track */}
        <motion.circle
          cx={cx}
          cy={cy}
          r={CIRCLE_RADIUS}
          fill="none"
          strokeWidth={2}
          className="stroke-primary/20"
          animate={{ opacity: [0.2, 0.5, 0.2] }}
          transition={{ duration: 1.5, repeat: Infinity, ease: "easeInOut" }}
        />
        {/* Progress arc - native SVG rotate avoids CSS transform-origin cross-browser issues */}
        <g transform={`rotate(-90 ${cx} ${cy})`}>
          <motion.circle
            cx={cx}
            cy={cy}
            r={CIRCLE_RADIUS}
            fill="none"
            strokeWidth={2}
            strokeLinecap="round"
            className="stroke-primary"
            style={{ strokeDasharray: CIRCUMFERENCE }}
            initial={{ strokeDashoffset: CIRCUMFERENCE }}
            animate={{ strokeDashoffset: offset }}
            transition={{ duration: 0.6, ease: easePremium }}
          />
        </g>
      </motion.g>
      {/* Percentage label - outside rotating group so it stays upright */}
      <text
        x={cx}
        y={cy}
        textAnchor="middle"
        dominantBaseline="central"
        className="fill-primary"
        style={{ fontSize: "6.5px", fontWeight: 800 }}
      >
        {percentage}%
      </text>
    </svg>
  );
}

function TimelineRow({
  item,
  isActive,
  index,
  isLast,
  defaultExpanded = true,
  percentage = 0,
}: {
  item: TimelineItem;
  isActive: boolean;
  index: number;
  isLast: boolean;
  defaultExpanded?: boolean;
  percentage?: number;
}) {
  const [expanded, setExpanded] = useState(defaultExpanded);
  const [prevDefault, setPrevDefault] = useState(defaultExpanded);
  if (defaultExpanded !== prevDefault) {
    setPrevDefault(defaultExpanded);
    setExpanded(defaultExpanded);
  }
  const Icon = item.icon;
  const hasChildren = !!item.children;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ delay: index * 0.04, duration: 0.3, ease: easePremium }}
      data-testid={`onboarding-stage-${item.key}`}
    >
      <div className="flex gap-3">
        {/* Timeline dot */}
        <div className="flex flex-col items-center pt-0.5">
          <motion.div
            animate={
              isActive
                ? {
                    boxShadow: ["0 0 0 0px hsl(var(--primary) / 0.5)", "0 0 0 5px hsl(var(--primary) / 0)"],
                  }
                : {}
            }
            transition={isActive ? { duration: 1.4, repeat: Infinity, ease: "easeOut" } : {}}
            className={cn(
              "w-7 h-7 rounded-full flex items-center justify-center shrink-0 transition-all duration-500",
              item.isComplete
                ? "bg-emerald-500/15 dark:bg-emerald-500/20"
                : isActive
                  ? "bg-primary/15 dark:bg-primary/20"
                  : "bg-muted",
            )}
          >
            <AnimatePresence mode="wait">
              {item.isComplete ? (
                <motion.div
                  key="done"
                  initial={{ scale: 0, rotate: -45 }}
                  animate={{ scale: 1, rotate: 0 }}
                  transition={springCheck}
                >
                  <Check className="h-3.5 w-3.5 text-emerald-500" />
                </motion.div>
              ) : isActive ? (
                <motion.div
                  key="active"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="flex items-center justify-center"
                >
                  <CircularProgress percentage={percentage} />
                </motion.div>
              ) : (
                <motion.div key="pending" initial={{ opacity: 0 }} animate={{ opacity: 0.4 }}>
                  <Icon className="h-3.5 w-3.5 text-muted-foreground" />
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
          {/* Vertical connector */}
          {!isLast && (
            <div
              className={cn(
                "w-px flex-1 min-h-4 mt-1 transition-colors duration-500",
                item.isComplete ? "bg-emerald-500/30" : "bg-border",
              )}
            />
          )}
        </div>

        {/* Label + children */}
        <div className="flex-1 min-w-0 pt-1">
          <button
            type="button"
            onClick={hasChildren ? () => setExpanded(!expanded) : undefined}
            className={cn("flex items-center gap-1.5 w-full text-left", hasChildren && "cursor-pointer")}
          >
            <span
              className={cn(
                "text-sm font-medium transition-colors duration-300",
                item.isComplete
                  ? "text-emerald-600 dark:text-emerald-400"
                  : isActive
                    ? "text-foreground"
                    : "text-muted-foreground",
              )}
            >
              {isActive ? item.activeLabel : item.label}
            </span>
            {hasChildren && (
              <motion.div animate={{ rotate: expanded ? 180 : 0 }} transition={{ duration: 0.2 }}>
                <ChevronDown className="h-3.5 w-3.5 text-muted-foreground" />
              </motion.div>
            )}
          </button>

          <AnimatePresence initial={false}>
            {hasChildren && expanded && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: "auto", opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{
                  type: "spring",
                  stiffness: 300,
                  damping: 25,
                  opacity: { duration: 0.2 },
                }}
                className="overflow-hidden"
              >
                <div className="pt-2 pb-1">{item.children}</div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </motion.div>
  );
}

// ─── Minimized Pill ───

function MinimizedPill({
  activeMessage,
  completedCount,
  weightedCompleted,
  totalCount,
  allComplete,
  onExpand,
}: {
  activeMessage: string;
  completedCount: number;
  weightedCompleted: number;
  totalCount: number;
  allComplete: boolean;
  onExpand: () => void;
}) {
  return (
    <motion.button
      type="button"
      onClick={onExpand}
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.95 }}
      transition={{
        type: "spring",
        stiffness: 350,
        damping: 28,
        opacity: { duration: 0.2 },
      }}
      className={cn(
        "fixed bottom-4 right-4 z-50 flex items-center gap-3 px-4 py-3 rounded-2xl",
        "bg-background/95 backdrop-blur-sm border shadow-lg cursor-pointer",
        "hover:shadow-xl hover:scale-[1.02] active:scale-[0.98] transition-shadow",
        "max-w-[calc(100vw-2rem)] group",
        allComplete && "border-emerald-500/30",
      )}
      data-testid="onboarding-status-pill"
    >
      <div className="shrink-0">
        <AnimatePresence mode="wait">
          {allComplete ? (
            <motion.div
              key="done"
              initial={{ scale: 0, rotate: -45 }}
              animate={{ scale: 1, rotate: 0 }}
              transition={springCheck}
            >
              <Check className="h-4 w-4 text-emerald-500" />
            </motion.div>
          ) : (
            <motion.div key="pct" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
              <CircularProgress percentage={safePct(weightedCompleted, totalCount)} />
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <div className="flex-1 min-w-0 text-left">
        <AnimatePresence mode="wait">
          <motion.span
            key={allComplete ? "complete" : activeMessage}
            initial={{ opacity: 0, y: 6, filter: "blur(3px)" }}
            animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
            exit={{ opacity: 0, y: -6, filter: "blur(3px)" }}
            transition={{ duration: 0.3, ease: easePremium }}
            className={cn(
              "text-sm font-medium block truncate",
              allComplete ? "text-emerald-700 dark:text-emerald-400" : "text-foreground",
            )}
          >
            {allComplete ? "Your brand is ready!" : activeMessage}
          </motion.span>
        </AnimatePresence>
      </div>

      <span
        className={cn(
          "text-xs font-semibold tabular-nums shrink-0 px-2 py-0.5 rounded-full",
          allComplete ? "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400" : "bg-primary/10 text-primary",
        )}
      >
        {completedCount}/{totalCount}
      </span>

      <ChevronUp className="h-3.5 w-3.5 text-muted-foreground shrink-0 group-hover:text-foreground transition-colors" />
    </motion.button>
  );
}

// ─── Expanded Panel ───

function ExpandedPanel({
  timeline,
  activeIndex,
  activeMessage,
  isLoading,
  allComplete,
  brandPlanGenerated,
  completedCount,
  weightedCompleted,
  totalCount,
  onMinimize,
}: {
  timeline: TimelineItem[];
  activeIndex: number;
  activeMessage: string;
  isLoading: boolean;
  allComplete: boolean;
  brandPlanGenerated: boolean;
  completedCount: number;
  weightedCompleted: number;
  totalCount: number;
  onMinimize: () => void;
}) {
  const percentage = safePct(weightedCompleted, totalCount);

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.95 }}
      transition={{
        type: "spring",
        stiffness: 350,
        damping: 28,
        opacity: { duration: 0.2 },
      }}
      className="fixed bottom-4 right-4 z-50 w-[calc(100vw-2rem)] sm:w-[380px] max-h-[70vh] rounded-2xl overflow-hidden shadow-2xl border bg-background"
      data-testid="onboarding-status-banner"
    >
      {/* Background */}
      <div
        className={cn(
          "absolute inset-0 transition-colors duration-700",
          allComplete
            ? "bg-gradient-to-br from-emerald-50 to-emerald-100/50 dark:from-emerald-950/30 dark:to-emerald-900/10"
            : "bg-gradient-to-br from-primary/5 via-background to-primary/3 dark:from-primary/10 dark:via-background dark:to-primary/5",
        )}
      />

      {/* BorderBeam while processing */}
      {!allComplete && (
        <BorderBeam
          size={100}
          duration={5}
          colorFrom="hsl(var(--primary))"
          colorTo="hsl(var(--primary) / 0.15)"
          borderWidth={1.5}
        />
      )}

      {/* Ambient glow */}
      {!allComplete && (
        <motion.div
          animate={{ opacity: [0.3, 0.6, 0.3] }}
          transition={{
            duration: 3,
            repeat: Infinity,
            ease: "easeInOut",
          }}
          className="absolute -top-16 -right-16 w-32 h-32 bg-primary/10 rounded-full blur-3xl pointer-events-none"
        />
      )}

      <div className="relative z-10 flex flex-col max-h-[70vh]">
        {/* Header - fixed */}
        <button type="button" onClick={onMinimize} className="w-full text-left p-5 pb-3 pr-10 cursor-pointer shrink-0">
          <div className="flex items-center gap-2 mb-1">
            <motion.div
              animate={allComplete ? { rotate: [0, 15, -15, 0] } : { rotate: [0, 8, -8, 0] }}
              transition={{
                duration: allComplete ? 0.5 : 2,
                repeat: allComplete ? 0 : Infinity,
                ease: "easeInOut",
              }}
            >
              <Sparkles className={cn("h-4.5 w-4.5", allComplete ? "text-emerald-500" : "text-primary")} />
            </motion.div>
            <div className="relative overflow-hidden">
              <AnimatePresence mode="wait">
                <motion.span
                  key={allComplete ? "complete" : activeMessage}
                  initial={{ opacity: 0, y: 12, filter: "blur(4px)" }}
                  animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                  exit={{ opacity: 0, y: -12, filter: "blur(4px)" }}
                  transition={{ duration: 0.35, ease: easePremium }}
                  className={cn(
                    "text-sm font-semibold block",
                    allComplete ? "text-emerald-700 dark:text-emerald-400" : "text-foreground",
                  )}
                >
                  {allComplete ? "Your brand is ready to go!" : "Our AI is learning your brand..."}
                </motion.span>
              </AnimatePresence>
            </div>
          </div>
          {!allComplete && (
            <>
              <p className="text-xs text-muted-foreground ml-6.5">
                We&apos;re analyzing your pages, audience & content style - this takes a moment.
              </p>
              <div className="mt-3 ml-6.5 space-y-1">
                <div className="flex items-center justify-between text-xs text-muted-foreground">
                  <span>
                    {completedCount} of {totalCount} steps complete
                  </span>
                  <span className="font-semibold text-primary tabular-nums">{percentage}%</span>
                </div>
                <div
                  role="progressbar"
                  aria-valuenow={percentage}
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-label="Onboarding progress"
                  className="relative h-1.5 rounded-full bg-primary/10 overflow-hidden"
                >
                  <motion.div
                    className="h-full rounded-full bg-primary"
                    initial={{ width: 0 }}
                    animate={{ width: `${percentage}%` }}
                    transition={{ duration: 0.6, ease: easePremium }}
                  />
                  {/* Shimmer sweep */}
                  <motion.div
                    className="absolute inset-y-0 w-16 bg-gradient-to-r from-transparent via-white/40 to-transparent"
                    animate={{ x: ["-4rem", "30rem"] }}
                    transition={{ duration: 0.5, repeat: Infinity, repeatDelay: 0.375, ease: "easeInOut" }}
                  />
                </div>
              </div>
            </>
          )}
        </button>

        {/* Timeline - scrollable */}
        <div className="p-5 pt-0 overflow-y-auto flex-1">
          {isLoading ? (
            <div className="flex items-center gap-2 text-muted-foreground">
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
              <span className="text-xs">Checking status...</span>
            </div>
          ) : (
            <div className="space-y-0.5">
              {timeline.map((item, index) => {
                const isActive = index === activeIndex;
                const isLast = index === timeline.length - 1;
                // Phase 1 items (p1-*) collapse when brandPlan is done; Phase 2 items (p2-*) expand
                const isPhase1 = item.key.startsWith("p1-");
                const isPhase2 = item.key.startsWith("p2-");
                const defaultExpanded = isPhase2 ? brandPlanGenerated : !isPhase1 || !brandPlanGenerated;

                return (
                  <TimelineRow
                    key={item.key}
                    item={item}
                    isActive={isActive}
                    index={index}
                    isLast={isLast}
                    defaultExpanded={defaultExpanded}
                    percentage={
                      isActive && item.subStepsTotal
                        ? safePct(item.subStepsCompleted ?? 0, item.subStepsTotal)
                        : percentage
                    }
                  />
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Minimize button */}
      <motion.button
        type="button"
        aria-label="Minimize"
        onClick={onMinimize}
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.9 }}
        className="absolute top-3.5 right-3.5 z-20 text-muted-foreground hover:text-foreground transition-colors"
        data-testid="onboarding-status-minimize"
      >
        <ChevronDown className="h-4 w-4" />
      </motion.button>
    </motion.div>
  );
}

// ─── Success Celebration ───

const SUCCESS_DISMISS_MS = 6000;

function SuccessCelebration({ onDismiss }: { onDismiss: () => void }) {
  const [progress, setProgress] = useState(100);
  const startRef = useRef(0);
  const rafRef = useRef(0);

  // Animate the countdown progress bar via requestAnimationFrame for smooth 60fps
  useEffect(() => {
    startRef.current = performance.now();

    const tick = (now: number) => {
      const elapsed = now - startRef.current;
      const remaining = Math.max(0, 100 - (elapsed / SUCCESS_DISMISS_MS) * 100);
      setProgress(remaining);

      if (remaining > 0) {
        rafRef.current = requestAnimationFrame(tick);
      }
    };

    rafRef.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafRef.current);
  }, []);

  // Auto-dismiss after the countdown
  useEffect(() => {
    const timeout = setTimeout(onDismiss, SUCCESS_DISMISS_MS);
    return () => clearTimeout(timeout);
  }, [onDismiss]);

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9, y: 20 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.9, y: 20 }}
      transition={{
        type: "spring",
        stiffness: 350,
        damping: 28,
        opacity: { duration: 0.3 },
      }}
      className="fixed bottom-4 right-4 z-50 w-[calc(100vw-2rem)] sm:w-[380px] rounded-2xl overflow-hidden shadow-2xl border border-emerald-500/30 bg-background"
      data-testid="onboarding-success-banner"
    >
      {/* Emerald gradient background */}
      <div className="absolute inset-0 bg-gradient-to-br from-emerald-50 via-emerald-50/50 to-background dark:from-emerald-950/40 dark:via-emerald-900/20 dark:to-background" />

      {/* Celebration BorderBeam */}
      <BorderBeam
        size={120}
        duration={4}
        colorFrom="hsl(152, 69%, 53%)"
        colorTo="hsl(152, 69%, 53%, 0.1)"
        borderWidth={1.5}
      />

      {/* Ambient glow - top right */}
      <motion.div
        animate={{ opacity: [0.4, 0.7, 0.4], scale: [1, 1.1, 1] }}
        transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
        className="absolute -top-12 -right-12 w-32 h-32 bg-emerald-400/15 dark:bg-emerald-400/10 rounded-full blur-3xl pointer-events-none"
      />

      {/* Ambient glow - bottom left */}
      <motion.div
        animate={{ opacity: [0.3, 0.5, 0.3], scale: [1, 1.05, 1] }}
        transition={{ duration: 4, repeat: Infinity, ease: "easeInOut", delay: 1 }}
        className="absolute -bottom-8 -left-8 w-24 h-24 bg-emerald-300/10 dark:bg-emerald-500/10 rounded-full blur-2xl pointer-events-none"
      />

      <div className="relative z-10 px-6 pt-7 pb-5">
        {/* Animated checkmark circle */}
        <div className="flex justify-center mb-4">
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ type: "spring", stiffness: 250, damping: 18, delay: 0.15 }}
            className="relative"
          >
            {/* Radiating rings */}
            <motion.div
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 2.2, opacity: 0 }}
              transition={{ duration: 1.5, delay: 0.3, ease: "easeOut" }}
              className="absolute inset-0 rounded-full border-2 border-emerald-400/40"
            />
            <motion.div
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1.8, opacity: 0 }}
              transition={{ duration: 1.2, delay: 0.5, ease: "easeOut" }}
              className="absolute inset-0 rounded-full border border-emerald-400/30"
            />

            {/* Outer glow ring */}
            <motion.div
              animate={{
                boxShadow: [
                  "0 0 20px 4px rgba(16,185,129,0.15)",
                  "0 0 30px 8px rgba(16,185,129,0.25)",
                  "0 0 20px 4px rgba(16,185,129,0.15)",
                ],
              }}
              transition={{ duration: 2.5, repeat: Infinity, ease: "easeInOut" }}
              className="w-16 h-16 rounded-full bg-gradient-to-br from-emerald-400 to-emerald-600 dark:from-emerald-500 dark:to-emerald-700 flex items-center justify-center"
            >
              <motion.div
                initial={{ scale: 0, rotate: -45 }}
                animate={{ scale: 1, rotate: 0 }}
                transition={{ type: "spring", stiffness: 300, damping: 15, delay: 0.3 }}
              >
                <Check className="h-7 w-7 text-white" strokeWidth={3} />
              </motion.div>
            </motion.div>
          </motion.div>
        </div>

        {/* Headline */}
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.25, ease: easePremium }}
          className="text-center mb-1.5"
        >
          <h3 className="text-lg font-semibold text-emerald-700 dark:text-emerald-400 flex items-center justify-center gap-2">
            <PartyPopper className="h-4.5 w-4.5" />
            Your brand is all set!
          </h3>
        </motion.div>

        {/* Subtitle */}
        <motion.p
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.35, ease: easePremium }}
          className="text-center text-sm text-muted-foreground mb-5"
        >
          Everything is configured and ready to go.
        </motion.p>

        {/* Progress countdown bar */}
        <div className="h-1 w-full rounded-full bg-emerald-500/10 dark:bg-emerald-500/15 overflow-hidden">
          <motion.div
            className="h-full rounded-full bg-gradient-to-r from-emerald-400 to-emerald-500"
            style={{ width: `${progress}%` }}
            transition={{ duration: 0 }}
          />
        </div>
      </div>
    </motion.div>
  );
}

// ─── Main Banner ───

// ─── Test Mode ───
// Toggle to true to render with fake data (no API calls)
const USE_MOCK = false;

const MOCK_ONBOARDING: OnboardingStatus = {
  brandProfileGenerated: true,
  brandPlanGenerated: true,
  pages: [
    {
      platform: "facebook",
      metaUsername: "Alex Rivera",
      pageName: "Sunrise Bakery",
      dataCollected: true,
      total: 12,
      analyzed: 12,
      remaining: 0,
      pagePreferenceGenerated: true,
      userAiPersonaProfileGenerated: true,
      postingPlanGenerated: true,
      advanceContentCreationRequestGenerated: true,
      bentoSchedulerGenerated: false,
    },
    {
      platform: "instagram",
      metaUsername: "Alex Rivera",
      pageName: "sunrise.bakery",
      dataCollected: true,
      total: 9,
      analyzed: 9,
      remaining: 0,
      pagePreferenceGenerated: true,
      userAiPersonaProfileGenerated: true,
      postingPlanGenerated: true,
      advanceContentCreationRequestGenerated: false,
      bentoSchedulerGenerated: false,
    },
  ],
};

export function OnboardingStatusBanner() {
  const { user } = useAuth();
  const { selectedBrand } = useBrandContext();
  const queryClient = useQueryClient();
  const [dismissed, setDismissed] = useState(false);
  const [view, setView] = useState<BannerView>("expanded");
  const prevAllCompleteRef = useRef(false);

  // Tracks whether the banner was ever visible in an incomplete state.
  // This prevents showing the success celebration on page load for
  // brands that were already fully set up in a previous session.
  const hasSeenIncompleteRef = useRef(false);

  const brandId = selectedBrand?.brandId;
  const isBrandReady = (user?.onboardingStep ?? 0) >= 6;

  const { data: realData, isLoading: realLoading } = useOnboardingStatus(
    !USE_MOCK && !isBrandReady ? brandId : undefined,
  );
  const data = USE_MOCK ? MOCK_ONBOARDING : realData;
  const isLoading = USE_MOCK ? false : realLoading;

  const timeline = useMemo(() => (data ? buildTimeline(data) : []), [data]);

  const allComplete = timeline.length > 0 && timeline.every((t) => t.isComplete);

  // Mark that we saw an incomplete state (set synchronously during render, no effect lag)
  if (timeline.length > 0 && !allComplete) {
    hasSeenIncompleteRef.current = true;
  }

  // Compute success state synchronously - no useEffect delay
  const showSuccess = allComplete && hasSeenIncompleteRef.current;

  // Reset state when switching brands
  useEffect(() => {
    setDismissed(false);
    setView("expanded");
    hasSeenIncompleteRef.current = false;
    prevAllCompleteRef.current = false;
  }, [brandId]);

  // Refetch content studio data when all onboarding steps complete
  useEffect(() => {
    if (allComplete && !prevAllCompleteRef.current && hasSeenIncompleteRef.current) {
      queryClient.invalidateQueries({ queryKey: ["aisha-schedulers"] });
      queryClient.invalidateQueries({ queryKey: ["aisha-ai-contents"] });
    }
    prevAllCompleteRef.current = allComplete;
  }, [allComplete, queryClient]);

  const handleSuccessDismiss = useCallback(() => {
    setDismissed(true);
  }, []);

  // Suppress banner once brand AI setup is done (step >= 6)
  if ((user?.onboardingStep ?? 0) >= 6) return null;

  if (!brandId || dismissed || isLoading || !data) return null;
  if (!data.pages.length) return null;
  // Brand was already complete on load - don't show anything
  if (allComplete && !hasSeenIncompleteRef.current) return null;

  const activeIndex = timeline.findIndex((t) => !t.isComplete);
  const resolvedActiveIndex = activeIndex === -1 ? timeline.length : activeIndex;
  const completedCount = timeline.filter((t) => t.isComplete).length;

  // Add partial credit from sub-steps of the active (in-progress) item
  const activeItem = activeIndex !== -1 ? timeline[activeIndex] : null;
  const subStepPartial =
    activeItem?.subStepsTotal && activeItem.subStepsTotal > 0
      ? (activeItem.subStepsCompleted ?? 0) / activeItem.subStepsTotal
      : 0;
  const weightedCompleted = completedCount + subStepPartial;

  const activeMessage =
    resolvedActiveIndex < timeline.length
      ? timeline[resolvedActiveIndex].activeMessage
      : "Building your brand strategy...";

  return (
    <AnimatePresence mode="popLayout">
      {showSuccess ? (
        <SuccessCelebration key="success" onDismiss={handleSuccessDismiss} />
      ) : view === "minimized" ? (
        <MinimizedPill
          key="pill"
          activeMessage={activeMessage}
          completedCount={completedCount}
          weightedCompleted={weightedCompleted}
          totalCount={timeline.length}
          allComplete={allComplete}
          onExpand={() => setView("expanded")}
        />
      ) : (
        <ExpandedPanel
          key="panel"
          timeline={timeline}
          activeIndex={resolvedActiveIndex}
          activeMessage={activeMessage}
          isLoading={isLoading}
          allComplete={allComplete}
          brandPlanGenerated={data?.brandPlanGenerated ?? false}
          completedCount={completedCount}
          weightedCompleted={weightedCompleted}
          totalCount={timeline.length}
          onMinimize={() => setView("minimized")}
        />
      )}
    </AnimatePresence>
  );
}
