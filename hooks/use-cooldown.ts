import { useState, useEffect, useCallback } from "react";

function formatCooldown(ms: number) {
  const totalSeconds = Math.ceil(ms / 1000);
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${minutes}:${seconds.toString().padStart(2, "0")}`;
}

interface UseCooldownOptions {
  /** Unique localStorage key for this cooldown */
  key: string;
  /** Cooldown duration in milliseconds */
  durationMs: number;
}

interface UseCooldownReturn {
  /** Remaining cooldown time in milliseconds */
  remaining: number;
  /** Whether the cooldown is currently active */
  isActive: boolean;
  /** Formatted remaining time as "M:SS" */
  formattedRemaining: string;
  /** Start the cooldown timer */
  start: () => void;
  /** Clear the cooldown timer */
  clear: () => void;
}

export function useCooldown({
  key,
  durationMs,
}: UseCooldownOptions): UseCooldownReturn {
  const getRemaining = useCallback(() => {
    if (typeof window === "undefined") return 0;
    const stored = localStorage.getItem(key);
    if (!stored) return 0;
    const expiresAt = parseInt(stored, 10);
    const remaining = expiresAt - Date.now();
    return remaining > 0 ? remaining : 0;
  }, [key]);

  const [remaining, setRemaining] = useState(() => getRemaining());
  const isActive = remaining > 0;

  // Tick every second while cooldown is active
  useEffect(() => {
    if (!isActive) return;

    const interval = setInterval(() => {
      const updated = getRemaining();
      setRemaining(updated);
      if (updated <= 0) {
        if (typeof window !== "undefined") localStorage.removeItem(key);
        clearInterval(interval);
      }
    }, 1000);

    return () => clearInterval(interval);
  }, [isActive, getRemaining, key]);

  const start = useCallback(() => {
    if (typeof window === "undefined") return;
    const expiresAt = Date.now() + durationMs;
    localStorage.setItem(key, expiresAt.toString());
    setRemaining(durationMs);
  }, [key, durationMs]);

  const clear = useCallback(() => {
    if (typeof window === "undefined") return;
    localStorage.removeItem(key);
    setRemaining(0);
  }, [key]);

  return {
    remaining,
    isActive,
    formattedRemaining: formatCooldown(remaining),
    start,
    clear,
  };
}
