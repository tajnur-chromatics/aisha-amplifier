"use client";

import { usePathname } from "next/navigation";
import { type PropsWithChildren, useCallback, useEffect, useRef } from "react";
import { toast } from "sonner";
import { BUILD_ID } from "@/lib/build-id";

const CLIENT_BUILD_ID = BUILD_ID;
const CHUNK_RELOAD_KEY = "aisha_chunk_reload";

function isChunkLoadError(error: unknown): boolean {
  if (!(error instanceof Error)) return false;
  const msg = error.message.toLowerCase();
  return (
    msg.includes("loading chunk") ||
    msg.includes("failed to fetch dynamically imported module") ||
    msg.includes("importing a module script failed") ||
    msg.includes("error loading dynamically imported module") ||
    msg.includes("chunk")
  );
}

function bustCacheAndReload(url?: string) {
  const reload = () => {
    const target = new URL(url ?? window.location.href);
    target.searchParams.set("_v", Date.now().toString());
    window.location.replace(target.toString());
  };

  // Best-effort cache clearing before reload
  Promise.all([
    "caches" in window
      ? caches.keys().then((keys) => Promise.all(keys.map((k) => caches.delete(k))))
      : Promise.resolve(),
    "serviceWorker" in navigator
      ? navigator.serviceWorker.getRegistrations().then((regs) => Promise.all(regs.map((r) => r.unregister())))
      : Promise.resolve(),
  ])
    .catch(() => {})
    .finally(reload);
}

async function fetchServerBuildId(): Promise<string | null> {
  try {
    const res = await fetch("/api/version", { cache: "no-store" });
    if (!res.ok) return null;
    const data = await res.json();
    return data.buildId ?? null;
  } catch {
    return null;
  }
}

function stripCacheBustParam() {
  try {
    const url = new URL(window.location.href);
    url.pathname = url.pathname.replace(/\/+/g, "/");
    url.searchParams.delete("_v");
    window.history.replaceState({}, "", url.pathname + url.search + url.hash);
  } catch (error) {
    console.warn("Failed to strip cache bust parameter:", error);
  }
}

export function VersionProvider({ children }: PropsWithChildren) {
  const pathname = usePathname();
  const updateAvailable = useRef(false);
  const toastShown = useRef(false);

  // Clean up _v param and chunk reload guard on successful load
  useEffect(() => {
    stripCacheBustParam();
    try {
      sessionStorage.removeItem(CHUNK_RELOAD_KEY);
    } catch {}
  }, []);

  const showUpdateToast = useCallback(() => {
    if (toastShown.current) return;
    toastShown.current = true;

    toast("A new version of Aisha is available", {
      duration: Infinity,
      id: "app-update",
      action: {
        label: "Update now",
        onClick: () => bustCacheAndReload(),
      },
    });
  }, []);

  // Handle chunk load errors globally
  useEffect(() => {
    const handleChunkError = () => {
      try {
        // Guard against reload loops - if we already reloaded once, show toast instead
        if (sessionStorage.getItem(CHUNK_RELOAD_KEY)) {
          updateAvailable.current = true;
          showUpdateToast();
          return;
        }
        sessionStorage.setItem(CHUNK_RELOAD_KEY, "1");
      } catch {}
      bustCacheAndReload();
    };

    const onError = (event: ErrorEvent) => {
      if (isChunkLoadError(event.error)) {
        handleChunkError();
      }
    };

    const onResourceError = (event: Event) => {
      const target = event.target as HTMLScriptElement | HTMLLinkElement;
      if (target.tagName !== "SCRIPT" && target.tagName !== "LINK") return;
      const src = "src" in target ? target.src : "href" in target ? target.href : "";
      if (src.includes("/_next/")) {
        handleChunkError();
      }
    };

    const onUnhandledRejection = (event: PromiseRejectionEvent) => {
      if (isChunkLoadError(event.reason)) {
        handleChunkError();
      }
    };

    window.addEventListener("error", onError);
    window.addEventListener("error", onResourceError, true);
    window.addEventListener("unhandledrejection", onUnhandledRejection);
    return () => {
      window.removeEventListener("error", onError);
      window.removeEventListener("error", onResourceError, true);
      window.removeEventListener("unhandledrejection", onUnhandledRejection);
    };
  }, [showUpdateToast]);

  // Check version on every route change
  useEffect(() => {
    if (!CLIENT_BUILD_ID) return;

    // If update was already detected, do a hard reload on navigation
    if (updateAvailable.current) {
      bustCacheAndReload();
      return;
    }

    fetchServerBuildId().then((serverBuildId) => {
      if (!serverBuildId) return;
      if (serverBuildId !== CLIENT_BUILD_ID) {
        updateAvailable.current = true;
        showUpdateToast();
      }
    });
  }, [pathname, showUpdateToast]);

  // Intercept client-side navigation when update is available
  useEffect(() => {
    if (!updateAvailable.current) return;

    const handleClick = (e: MouseEvent) => {
      const anchor = (e.target as HTMLElement).closest("a");
      if (!anchor || !anchor.href) return;

      const url = new URL(anchor.href, window.location.origin);
      if (url.origin !== window.location.origin) return;

      e.preventDefault();
      bustCacheAndReload(anchor.href);
    };

    document.addEventListener("click", handleClick, true);
    return () => document.removeEventListener("click", handleClick, true);
  }, [pathname]);

  return <>{children}</>;
}
