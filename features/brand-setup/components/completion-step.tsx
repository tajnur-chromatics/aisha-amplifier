"use client";

import { ArrowRight, Bell, CheckCircle2, PartyPopper, Sparkles } from "lucide-react";
import { motion, Variants } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  JUST_COMPLETED_KEY,
  NEW_BRAND_ID_KEY,
  ONBOARDING_ACTIVE_KEY,
  useBrandSetup,
} from "@/context/brand-setup-context";
import { useBrandSetupTransition } from "@/context/brand-setup-transition-context";
import { useCompleteOnboarding } from "@/features/onboarding/hook/use-complete-onboarding";
import { cn } from "@/lib/utils";

const MILESTONES = [
  {
    title: "Brand Profile Created",
    description: "Your identity and industry context are established.",
    icon: <CheckCircle2 className="w-5 h-5 text-emerald-500" />,
  },
  {
    title: "Social Ecosystem Linked",
    description: "Your platforms are successfully integrated.",
    icon: <CheckCircle2 className="w-5 h-5 text-emerald-500" />,
  },
  {
    title: "Content Insights Gathered",
    description: "Historical data collected for AI training.",
    icon: <CheckCircle2 className="w-5 h-5 text-emerald-500" />,
  },
  {
    title: "Automation Tuned",
    description: "Personalization preferences are set and ready.",
    icon: <CheckCircle2 className="w-5 h-5 text-emerald-500" />,
  },
];

const containerVariants: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.15,
      delayChildren: 0.2,
    },
  },
};

const itemVariants: Variants = {
  hidden: { opacity: 0, y: 20 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      type: "spring",
      stiffness: 100,
      damping: 15,
    },
  },
};

interface CompletionStepProps {
  /**
   * Whether the user wants multiple brands (onboarding-specific).
   * If true and flowType is onboarding, shows "another brand" navigation.
   */
  wantsMultipleBrands?: boolean;
}

export function CompletionStep({ wantsMultipleBrands = false }: CompletionStepProps) {
  const [isFinishing, setIsFinishing] = useState(false);
  const { navigateWithTransition } = useBrandSetupTransition();
  const { completeStep, brandId, flowType, currentStep } = useBrandSetup();
  const completeOnboarding = useCompleteOnboarding();
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    containerRef.current?.scrollIntoView({ behavior: "instant", block: "start" });
  }, []);

  const handleFinish = () => {
    setIsFinishing(true);
    completeStep(currentStep);

    if (flowType === "onboarding" && wantsMultipleBrands) {
      // Flag stays set — user is still in the flow (another-brand page is next)
      navigateWithTransition("/onboarding/another-brand");
      return;
    }

    // Mark onboarding as complete in React Query cache so OnboardingCheck
    // in the brand layout sees onboardingStep >= 5 and doesn't redirect back
    if (flowType === "onboarding") {
      completeOnboarding();
    }

    if (!brandId) {
      setIsFinishing(false);
      toast.error("Brand not found. Please try again.");
      return;
    }

    // Both flows: navigate to brand dashboard
    // Clear the active flag so OnboardingCompletedCheck resumes normal behaviour
    sessionStorage.removeItem(ONBOARDING_ACTIVE_KEY);
    localStorage.setItem(NEW_BRAND_ID_KEY, String(brandId));
    sessionStorage.setItem(JUST_COMPLETED_KEY, "true");
    navigateWithTransition(`/brands/${brandId}/overview`);
  };

  const summaryTitle = flowType === "onboarding" ? "Onboarding Summary" : "Brand Setup Summary";

  return (
    <div
      ref={containerRef}
      className="relative min-h-[calc(100vh-180px)] flex flex-col items-center py-6 px-4 max-w-2xl mx-auto overflow-hidden"
    >
      <div className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-primary/5 rounded-full blur-[120px] -z-10 pointer-events-none" />

      <motion.div
        variants={containerVariants}
        initial="hidden"
        animate="visible"
        className="w-full space-y-8 flex flex-col items-center"
      >
        {/* Hero Section */}
        <motion.div variants={itemVariants} className="flex flex-col items-center text-center space-y-4">
          <div className="relative">
            <motion.div
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ type: "spring", stiffness: 200, delay: 0.3 }}
              className="w-20 h-20 rounded-3xl bg-primary/10 flex items-center justify-center text-primary shadow-inner"
            >
              <PartyPopper className="w-10 h-10" />
            </motion.div>
            <motion.div
              animate={{
                scale: [1, 1.2, 1],
                opacity: [0.5, 0.2, 0.5],
              }}
              transition={{ repeat: Infinity, duration: 3 }}
              className="absolute -inset-4 bg-primary/20 rounded-full blur-2xl -z-10"
            />
          </div>

          <h1 className="text-4xl font-extrabold tracking-tight bg-linear-to-r from-foreground to-foreground/70 bg-clip-text text-transparent">
            Congratulations!
          </h1>
          <p className="text-lg text-muted-foreground font-medium max-w-md">
            Your brand setup is complete. You&apos;ve taken a giant leap towards automated growth.
          </p>
        </motion.div>

        {/* Milestone Summary Card */}
        <motion.div variants={itemVariants} className="w-full">
          <Card className="p-6 border-border/50 bg-background/50 backdrop-blur-md shadow-xl rounded-3xl overflow-hidden relative group">
            <div className="absolute top-0 left-0 w-1 h-full bg-primary/40 group-hover:bg-primary transition-colors duration-500" />

            <h3 className="text-sm font-bold uppercase tracking-widest text-muted-foreground mb-3 flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-primary" /> {summaryTitle}
            </h3>

            <div className="grid gap-3">
              {MILESTONES.map((milestone, idx) => (
                <motion.div
                  key={idx}
                  variants={itemVariants}
                  className="flex items-start gap-4 p-3 rounded-2xl hover:bg-muted/30 transition-colors duration-300"
                >
                  <div className="mt-0.5 shrink-0">{milestone.icon}</div>
                  <div>
                    <h4 className="text-sm font-semibold text-foreground leading-none mb-1">{milestone.title}</h4>
                    <p className="text-xs text-muted-foreground">{milestone.description}</p>
                  </div>
                </motion.div>
              ))}
            </div>
          </Card>
        </motion.div>

        {/* Analysis Notification */}
        <motion.div
          variants={itemVariants}
          className="w-full bg-muted/20 border border-border/40 rounded-2xl p-4 flex items-start gap-4"
        >
          <div className="p-2 bg-info/10 rounded-lg">
            <Bell className="w-5 h-5 text-info animate-pulse" />
          </div>
          <div className="space-y-1">
            <p className="text-sm font-medium text-foreground">Analyzing your brand profile...</p>
            <p className="text-xs text-muted-foreground leading-relaxed">
              We&apos;ve started the deep analysis of your brand voice. We&apos;ll notify you via
              <span className="text-foreground font-medium mx-1">notification</span>
              and
              <span className="text-foreground font-medium mx-1">email</span>
              once it&apos;s done.
            </p>
          </div>
        </motion.div>

        {/* Action Section */}
        <motion.div variants={itemVariants} className="w-full pt-4">
          <Button
            onClick={handleFinish}
            disabled={isFinishing}
            size="lg"
            className={cn(
              "w-full h-14 rounded-2xl text-lg font-bold shadow-lg shadow-primary/20 transition-all active:scale-95 group",
              isFinishing && "opacity-80",
            )}
          >
            {isFinishing ? (
              <motion.div
                animate={{ rotate: 360 }}
                transition={{ repeat: Infinity, duration: 1, ease: "linear" }}
                className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full"
              />
            ) : (
              <>
                {flowType === "onboarding" && wantsMultipleBrands ? "Continue" : "Enter Brand Dashboard"}
                <ArrowRight className="ml-2 w-5 h-5 group-hover:translate-x-1 transition-transform" />
              </>
            )}
          </Button>
          <p className="text-center text-[11px] text-muted-foreground mt-4">
            By clicking enter, you agree to our terms of service and ongoing brand processing.
          </p>
        </motion.div>
      </motion.div>
    </div>
  );
}
