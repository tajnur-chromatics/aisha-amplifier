"use client";

import { motion, useMotionValue, useSpring, useTransform } from "motion/react";
import React, { useRef } from "react";
import { cn } from "@/lib/utils";

interface MagicCardProps {
  children: React.ReactNode;
  className?: string;
  gradientSize?: number;
  gradientColor?: string;
  gradientOpacity?: number;
}

/**
 * Magic Card component with spotlight hover effect
 * Creates a premium spotlight effect that follows the mouse cursor
 */
export function MagicCardNew({
  children,
  className,
  gradientSize = 200,
  gradientColor = "transparent",
  gradientOpacity = 0.1,
}: MagicCardProps) {
  const ref = useRef<HTMLDivElement>(null);

  const x = useMotionValue(0);
  const y = useMotionValue(0);

  const xSpring = useSpring(x);
  const ySpring = useSpring(y);

  const transform = useTransform([xSpring, ySpring], ([x, y]) => `translate3d(${x}px, ${y}px, 0)`);

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!ref.current) return;

    const rect = ref.current.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;

    x.set(e.clientX - centerX);
    y.set(e.clientY - centerY);
  };

  const handleMouseLeave = () => {
    x.set(0);
    y.set(0);
  };

  return (
    <motion.div
      ref={ref}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className={cn("relative overflow-hidden", className)}
      data-testid="magic-card"
      whileHover={{ scale: 1.02 }}
      transition={{ type: "spring", stiffness: 300, damping: 30 }}
    >
      {/* Spotlight effect */}
      <motion.div
        className="pointer-events-none absolute opacity-0 transition-opacity duration-300 group-hover:opacity-100"
        style={{
          background: `radial-gradient(${gradientSize}px circle at center, ${gradientColor} ${gradientOpacity}, transparent 70%)`,
          transform,
          width: gradientSize * 2,
          height: gradientSize * 2,
          left: "50%",
          top: "50%",
          marginLeft: -gradientSize,
          marginTop: -gradientSize,
        }}
      />

      {/* Content */}
      <div className="relative z-10">{children}</div>
    </motion.div>
  );
}
