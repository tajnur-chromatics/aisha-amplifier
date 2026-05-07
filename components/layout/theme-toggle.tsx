"use client";

import { Moon, Sun } from "lucide-react";
import { motion } from "motion/react";
import { useTheme } from "next-themes";
import { useCallback, useEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";

export default function ThemeToggle() {
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);
  const buttonRef = useRef<HTMLButtonElement>(null);

  // Prevent hydration mismatch
  useEffect(() => {
    setMounted(true);
  }, []);

  const isDarkMode = theme === "dark";

  const toggleTheme = useCallback(async () => {
    const newTheme = isDarkMode ? "light" : "dark";

    // Graceful fallback: no View Transition API or reduced motion preference
    if (
      typeof document.startViewTransition !== "function" ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      setTheme(newTheme);
      return;
    }

    if (!buttonRef.current) {
      setTheme(newTheme);
      return;
    }

    const transition = document.startViewTransition(() => {
      flushSync(() => {
        document.documentElement.classList.toggle("dark", newTheme === "dark");
        setTheme(newTheme);
      });
    });

    await transition.ready;

    const { top, left, width, height } = buttonRef.current.getBoundingClientRect();
    const x = left + width / 2;
    const y = top + height / 2;
    const maxRadius = Math.hypot(Math.max(left, window.innerWidth - left), Math.max(top, window.innerHeight - top));

    document.documentElement.animate(
      {
        clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${maxRadius}px at ${x}px ${y}px)`],
      },
      {
        duration: 400,
        easing: "ease-in-out",
        pseudoElement: "::view-transition-new(root)",
      },
    );
  }, [isDarkMode, setTheme]);

  if (!mounted) return null;

  return (
    <button
      ref={buttonRef}
      aria-label="Toggle theme"
      className="bg-white dark:bg-gray-700 rounded-full w-[88px] h-[44px] shadow-sm relative p-1 cursor-pointer transition-colors duration-300"
      onClick={toggleTheme}
    >
      <span className="sr-only">Toggle theme</span>

      {/* Sliding indicator */}
      <motion.span
        className="absolute inset-y-0.5 right-0.5 w-10 h-9.75 rounded-full bg-primary shadow-md"
        animate={{ x: isDarkMode ? -42 : 0 }}
        transition={{ type: "spring", stiffness: 300, damping: 25 }}
      />

      {/* Moon icon - left side */}
      <span className="absolute inset-y-0 left-0 w-[44px] h-[44px] flex items-center justify-center z-10">
        <Moon
          className={`h-5 w-5 transition-all duration-500 ${
            isDarkMode ? "text-gray-900 dark:text-white opacity-100 scale-110" : "text-gray-400 opacity-70 scale-90"
          }`}
        />
      </span>

      {/* Sun icon - right side */}
      <span className="absolute inset-y-0 right-0 w-[44px] h-[44px] flex items-center justify-center z-10">
        <Sun
          className={`h-5 w-5 transition-all duration-500 ${
            !isDarkMode ? "text-white opacity-100 scale-110" : "text-gray-100 dark:text-gray-100 opacity-70 scale-90"
          }`}
        />
      </span>
    </button>
  );
}
