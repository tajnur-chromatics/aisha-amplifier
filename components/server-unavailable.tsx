"use client";

import { RefreshCw, ServerCrash } from "lucide-react";

import { Button } from "@/components/ui/button";

export function ServerUnavailable() {
  return (
    <div
      className="flex h-screen flex-col items-center justify-center gap-6 px-4 text-center"
      data-testid="server-unavailable"
    >
      <ServerCrash className="text-muted-foreground size-16" />
      <div className="space-y-2">
        <h1 className="text-2xl font-semibold tracking-tight">We&apos;re currently unavailable</h1>
        <p className="text-muted-foreground max-w-md">
          Our servers are temporarily unreachable. This usually resolves quickly - please try again in a moment.
        </p>
      </div>
      <Button onClick={() => window.location.reload()} variant="outline" data-testid="retry-button">
        <RefreshCw className="mr-2 size-4" />
        Try again
      </Button>
    </div>
  );
}
