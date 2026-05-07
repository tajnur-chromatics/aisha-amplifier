"use client";

import { motion } from "motion/react";
import { type ReactNode, useCallback, useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";

export interface AnimatedTab<T extends string | number = string> {
  id: T;
  label: string;
  icon?: ReactNode;
}

interface AnimatedTabsProps<T extends string | number = string> {
  tabs: AnimatedTab<T>[];
  activeTab: T;
  onTabChange: (tab: T) => void;
  className?: string;
  tabClassName?: string;
  activeTabClassName?: string;
  inactiveTabClassName?: string;
}

export function AnimatedTabs<T extends string | number = string>({
  tabs,
  activeTab,
  onTabChange,
  className,
  tabClassName,
  activeTabClassName,
  inactiveTabClassName,
}: AnimatedTabsProps<T>) {
  const containerRef = useRef<HTMLDivElement>(null);
  const tabRefs = useRef<Map<string, HTMLButtonElement>>(new Map());
  const [indicator, setIndicator] = useState({ left: 0, width: 0 });
  const shouldAnimate = useRef(false);

  const updateIndicator = useCallback(() => {
    const el = tabRefs.current.get(String(activeTab));
    const container = containerRef.current;
    if (!el || !container) return;

    const containerRect = container.getBoundingClientRect();
    const tabRect = el.getBoundingClientRect();
    setIndicator({
      left: tabRect.left - containerRect.left,
      width: tabRect.width,
    });
  }, [activeTab]);

  // Animate on tab change
  useEffect(() => {
    updateIndicator();
    // Enable spring animation after the initial render
    requestAnimationFrame(() => {
      shouldAnimate.current = true;
    });
  }, [updateIndicator]);

  // Snap instantly on resize
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const observer = new ResizeObserver(() => {
      shouldAnimate.current = false;
      updateIndicator();
      requestAnimationFrame(() => {
        shouldAnimate.current = true;
      });
    });
    observer.observe(container);
    return () => observer.disconnect();
  }, [updateIndicator]);

  return (
    <div
      ref={containerRef}
      className={cn("relative flex items-center bg-white dark:bg-muted rounded-xl h-11 p-1", className)}
    >
      <motion.span
        className="absolute top-1 bottom-1 rounded-xl bg-primary/10 dark:bg-accent shadow-sm"
        animate={{ left: indicator.left, width: indicator.width }}
        transition={
          shouldAnimate.current ? { type: "spring", stiffness: 500, damping: 35, mass: 0.8 } : { duration: 0 }
        }
      />

      {tabs.map((tab) => {
        const isActive = activeTab === tab.id;
        return (
          <button
            key={String(tab.id)}
            ref={(el) => {
              if (el) tabRefs.current.set(String(tab.id), el);
            }}
            onClick={() => onTabChange(tab.id)}
            className={cn(
              "relative z-10 shrink-0 px-2 sm:px-3.5 py-2.5 h-full text-[11px] sm:text-xs xl:text-sm rounded-xl whitespace-nowrap cursor-pointer flex items-center justify-center gap-1.5",
              "transition-colors duration-200",
              isActive
                ? cn("text-primary font-semibold", activeTabClassName)
                : cn(
                    "text-[#4e566d] dark:text-muted-foreground hover:text-foreground font-medium",
                    inactiveTabClassName,
                  ),
              tabClassName,
            )}
            data-testid={`tab-${String(tab.id)}`}
          >
            {tab.icon}
            {tab.label}
          </button>
        );
      })}
    </div>
  );
}
