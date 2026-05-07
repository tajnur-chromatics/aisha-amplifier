import type { Transition } from "motion/react";

export const spring: Transition = { type: "spring", stiffness: 300, damping: 24 };

export const stagger =
  (delay = 0.03) =>
  (i: number) => ({ delay: i * delay });

export const fadeInUp = {
  initial: { opacity: 0, y: 8 },
  animate: { opacity: 1, y: 0 },
};

export const fadeInLeft = {
  initial: { opacity: 0, x: -8 },
  animate: { opacity: 1, x: 0 },
};

export const scaleIn = {
  initial: { opacity: 0, scale: 0.95 },
  animate: { opacity: 1, scale: 1 },
};
