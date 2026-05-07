"use client";

import { useCallback, useEffect, useRef, useState } from "react";

const STORAGE_KEY = "aisha-sound-enabled";
const SOUND_PATH = "/sounds/generation-complete.mp3";

export function useNotificationSound() {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [soundEnabled, setSoundEnabled] = useState(() => {
    if (typeof window === "undefined") return true;
    const stored = localStorage.getItem(STORAGE_KEY);
    return stored === null ? true : stored === "true";
  });

  // Preload audio
  useEffect(() => {
    if (typeof window === "undefined") return;
    const audio = new Audio(SOUND_PATH);
    audio.preload = "auto";
    audio.volume = 0.5;
    audioRef.current = audio;
  }, []);

  const playSound = useCallback(() => {
    if (!soundEnabled || !audioRef.current) return;

    // Reset to start in case it was already playing
    audioRef.current.currentTime = 0;
    audioRef.current.play().catch(() => {
      // Browser may block autoplay - silently ignore
    });
  }, [soundEnabled]);

  const toggleSound = useCallback(() => {
    setSoundEnabled((prev) => {
      const next = !prev;
      localStorage.setItem(STORAGE_KEY, String(next));
      // Play a preview when enabling so the user hears what it sounds like
      if (next && audioRef.current) {
        audioRef.current.currentTime = 0;
        audioRef.current.play().catch(() => {});
      }
      return next;
    });
  }, []);

  return { playSound, soundEnabled, toggleSound };
}
