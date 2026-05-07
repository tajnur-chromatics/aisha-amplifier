"use client";

import { useCallback, useEffect, useState, useSyncExternalStore } from "react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

// ---------------------------------------------------------------------------
// BROKEN: useLocalStorage with storage event only
// Most devs' first attempt. The storage event only fires in OTHER tabs,
// so same-tab programmatic writes don't trigger a re-render.
// ---------------------------------------------------------------------------
function useBrokenLocalStorage(key: string, initial: string) {
  const [value, setValue] = useState(() => {
    if (typeof window === "undefined") return initial;
    return localStorage.getItem(key) ?? initial;
  });

  useEffect(() => {
    const handler = (e: StorageEvent) => {
      if (e.key === key) setValue(e.newValue ?? initial);
    };
    window.addEventListener("storage", handler);
    return () => window.removeEventListener("storage", handler);
  }, [key, initial]);

  const set = useCallback(
    (v: string) => {
      localStorage.setItem(key, v);
      setValue(v); // manual sync needed - most devs forget this at first
    },
    [key],
  );

  return [value, set] as const;
}

// ---------------------------------------------------------------------------
// STILL BROKEN: the "I added setValue" version
// Now same-tab works, but there's a subtle bug: if another piece of code
// (or another hook instance) writes to the same key, this instance won't
// know. There's no central notification for same-tab writes.
// ---------------------------------------------------------------------------
function useStillBrokenLocalStorage(key: string, initial: string) {
  const [value, setValue] = useState(() => {
    if (typeof window === "undefined") return initial;
    return localStorage.getItem(key) ?? initial;
  });

  useEffect(() => {
    const handler = (e: StorageEvent) => {
      if (e.key === key) setValue(e.newValue ?? initial);
    };
    window.addEventListener("storage", handler);
    return () => window.removeEventListener("storage", handler);
  }, [key, initial]);

  const set = useCallback(
    (v: string) => {
      localStorage.setItem(key, v);
      setValue(v);
    },
    [key],
  );

  return [value, set] as const;
}

// ---------------------------------------------------------------------------
// FIXED: useSyncExternalStore + custom event for same-tab notification
// ---------------------------------------------------------------------------
const SAME_TAB_EVENT = "local-storage-change";

function dispatchSameTab(key: string) {
  window.dispatchEvent(new CustomEvent(SAME_TAB_EVENT, { detail: { key } }));
}

function useFixedLocalStorage(key: string, initial: string) {
  const subscribe = useCallback(
    (cb: () => void) => {
      // Cross-tab: storage event
      const storageHandler = (e: StorageEvent) => {
        if (e.key === key) cb();
      };
      // Same-tab: custom event
      const sameTabHandler = (e: Event) => {
        if ((e as CustomEvent).detail?.key === key) cb();
      };

      window.addEventListener("storage", storageHandler);
      window.addEventListener(SAME_TAB_EVENT, sameTabHandler);

      return () => {
        window.removeEventListener("storage", storageHandler);
        window.removeEventListener(SAME_TAB_EVENT, sameTabHandler);
      };
    },
    [key],
  );

  const getSnapshot = useCallback(() => {
    return localStorage.getItem(key) ?? initial;
  }, [key, initial]);

  const value = useSyncExternalStore(subscribe, getSnapshot, () => initial);

  const set = useCallback(
    (v: string) => {
      localStorage.setItem(key, v);
      dispatchSameTab(key); // notify same-tab listeners
    },
    [key],
  );

  return [value, set] as const;
}

// ---------------------------------------------------------------------------
// Demo components
// ---------------------------------------------------------------------------
const STORAGE_KEY = "demo-counter";

function BrokenCounter({ id }: { id: string }) {
  const [value, set] = useBrokenLocalStorage(STORAGE_KEY, "0");
  return (
    <CounterCard
      id={id}
      label="Broken Hook"
      sublabel="storage event only - no same-tab sync"
      value={value}
      onIncrement={() => set(String(Number(value) + 1))}
      variant="broken"
    />
  );
}

function StillBrokenInstanceA() {
  const [value, set] = useStillBrokenLocalStorage(STORAGE_KEY, "0");
  return (
    <CounterCard
      id="still-broken-a"
      label="Instance A"
      sublabel="writes to localStorage"
      value={value}
      onIncrement={() => set(String(Number(value) + 1))}
      variant="warning"
    />
  );
}

function StillBrokenInstanceB() {
  const [value] = useStillBrokenLocalStorage(STORAGE_KEY, "0");
  return (
    <CounterCard
      id="still-broken-b"
      label="Instance B"
      sublabel="same hook, same key, different instance"
      value={value}
      variant="warning"
      readOnly
    />
  );
}

function FixedInstanceA() {
  const [value, set] = useFixedLocalStorage(STORAGE_KEY, "0");
  return (
    <CounterCard
      id="fixed-a"
      label="Instance A"
      sublabel="writes via useSyncExternalStore"
      value={value}
      onIncrement={() => set(String(Number(value) + 1))}
      variant="fixed"
    />
  );
}

function FixedInstanceB() {
  const [value] = useFixedLocalStorage(STORAGE_KEY, "0");
  return (
    <CounterCard
      id="fixed-b"
      label="Instance B"
      sublabel="same hook, same key - stays in sync"
      value={value}
      variant="fixed"
      readOnly
    />
  );
}

function CounterCard({
  id,
  label,
  sublabel,
  value,
  onIncrement,
  variant,
  readOnly,
}: {
  id: string;
  label: string;
  sublabel: string;
  value: string;
  onIncrement?: () => void;
  variant: "broken" | "warning" | "fixed";
  readOnly?: boolean;
}) {
  const borderColor = {
    broken: "border-red-500/30",
    warning: "border-yellow-500/30",
    fixed: "border-green-500/30",
  }[variant];

  const bgColor = {
    broken: "bg-red-500/5",
    warning: "bg-yellow-500/5",
    fixed: "bg-green-500/5",
  }[variant];

  return (
    <div className={cn("rounded-xl border-2 p-5 space-y-3", borderColor, bgColor)} data-testid={id}>
      <div>
        <p className="font-bold text-sm">{label}</p>
        <p className="text-xs text-muted-foreground">{sublabel}</p>
      </div>
      <div className="text-4xl font-mono font-bold text-center py-3">{value}</div>
      {!readOnly && onIncrement && (
        <Button onClick={onIncrement} size="sm" className="w-full" data-testid={`${id}-increment`}>
          Increment
        </Button>
      )}
      {readOnly && <p className="text-xs text-center text-muted-foreground italic">Read-only observer</p>}
    </div>
  );
}

// ---------------------------------------------------------------------------
// Direct localStorage write (simulates another piece of code writing)
// ---------------------------------------------------------------------------
function DirectWrite() {
  return (
    <Button
      variant="outline"
      className="w-full"
      data-testid="direct-write"
      onClick={() => {
        const current = Number(localStorage.getItem(STORAGE_KEY) ?? "0");
        localStorage.setItem(STORAGE_KEY, String(current + 10));
        dispatchSameTab(STORAGE_KEY);
      }}
    >
      Direct localStorage.setItem (+10) - simulates external code
    </Button>
  );
}

// ---------------------------------------------------------------------------
// Page
// ---------------------------------------------------------------------------
export default function TestCardsPage() {
  const reset = () => {
    localStorage.setItem(STORAGE_KEY, "0");
    dispatchSameTab(STORAGE_KEY);
    // Also dispatch a real storage event won't work (same tab), so we reload
  };

  return (
    <div className="min-h-screen p-8 max-w-5xl mx-auto space-y-10">
      <div className="text-center space-y-2">
        <h1 className="text-3xl font-extrabold tracking-tight">useLocalStorage - The Cross-Tab Sync Problem</h1>
        <p className="text-muted-foreground max-w-2xl mx-auto">
          Open this page in two tabs side by side. Increment in one tab and watch the other. Then try the same-tab
          multi-instance problem below.
        </p>
        <div className="pt-2">
          <Button variant="outline" size="sm" onClick={reset} data-testid="reset">
            Reset to 0
          </Button>
        </div>
      </div>

      {/* Problem 1: Cross-tab */}
      <section className="space-y-4">
        <div>
          <h2 className="text-xl font-bold">Problem 1: Cross-Tab Sync</h2>
          <p className="text-sm text-muted-foreground">
            Open two tabs. Click increment in one. The <code>storage</code> event fires in the other tab - so this
            actually works. But only because the browser fires it for you.
          </p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <BrokenCounter id="broken-1" />
          <div className="rounded-xl border-2 border-dashed border-muted-foreground/20 p-5 flex items-center justify-center">
            <p className="text-sm text-muted-foreground text-center">
              Open this page in another tab to see cross-tab sync
            </p>
          </div>
        </div>
      </section>

      {/* Problem 2: Same-tab multi-instance */}
      <section className="space-y-4">
        <div>
          <h2 className="text-xl font-bold">Problem 2: Same-Tab Multi-Instance</h2>
          <p className="text-sm text-muted-foreground">
            Two hook instances reading the same key in the same tab. Instance A writes, but Instance B never gets
            notified because <code>storage</code> events <strong>don&apos;t fire in the same tab</strong>. Click
            increment on A and watch B stay stale.
          </p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <StillBrokenInstanceA />
          <StillBrokenInstanceB />
        </div>
        <DirectWrite />
        <p className="text-xs text-muted-foreground">
          The &quot;Direct write&quot; button above simulates external code calling <code>localStorage.setItem()</code>{" "}
          directly. Neither instance A nor B will see it because no <code>setValue()</code> was called and no{" "}
          <code>storage</code> event fires same-tab.
        </p>
      </section>

      {/* Solution */}
      <section className="space-y-4">
        <div>
          <h2 className="text-xl font-bold text-green-500">Solution: useSyncExternalStore + Custom Event</h2>
          <p className="text-sm text-muted-foreground">
            Same setup - two instances reading the same key. But now writes dispatch a custom <code>CustomEvent</code>{" "}
            for same-tab notification, and <code>useSyncExternalStore</code> guarantees consistent reads. Try
            incrementing A - B stays in sync.
          </p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <FixedInstanceA />
          <FixedInstanceB />
        </div>
      </section>

      {/* Explanation */}
      <div className="bg-muted/50 border rounded-xl p-6 space-y-4 text-sm">
        <h3 className="font-bold text-base">The gotcha most devs miss</h3>
        <div className="space-y-3 text-muted-foreground">
          <p>
            <strong>
              The <code>storage</code> event only fires in other tabs
            </strong>
            , never in the tab that called <code>setItem()</code>. This is by spec (HTML Living Standard).
          </p>
          <p>
            So the common pattern of <code>useState</code> + <code>addEventListener(&quot;storage&quot;)</code> has a
            blind spot: if two components in the same tab use the same localStorage key, one writing won&apos;t notify
            the other.
          </p>
          <p>The fix has two parts:</p>
          <ol className="list-decimal pl-5 space-y-1">
            <li>
              <strong>Same-tab sync:</strong> Dispatch a <code>CustomEvent</code> whenever you write, so other hook
              instances in the same tab get notified.
            </li>
            <li>
              <strong>Consistent reads:</strong> Use <code>useSyncExternalStore</code> so React reads from{" "}
              <code>localStorage.getItem()</code> as the source of truth, not stale <code>useState</code>.
            </li>
          </ol>
        </div>
      </div>
    </div>
  );
}
