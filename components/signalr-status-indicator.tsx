"use client";

import { RefreshCw } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";
import { ConnectionState } from "@/types/aisha-chat";

interface SignalRStatusIndicatorProps {
  connectionState: ConnectionState;
  onReconnect?: () => Promise<void>;
  className?: string;
}

const STATUS_CONFIG = {
  [ConnectionState.CONNECTING]: {
    color: "bg-yellow-500",
    label: "Connecting...",
    pulse: true,
  },
  [ConnectionState.RECONNECTING]: {
    color: "bg-yellow-500",
    label: "Reconnecting...",
    pulse: true,
  },
  [ConnectionState.DISCONNECTING]: {
    color: "bg-orange-500",
    label: "Disconnecting...",
    pulse: false,
  },
  [ConnectionState.DISCONNECTED]: {
    color: "bg-red-500",
    label: "Disconnected",
    pulse: false,
  },
};

export function SignalRStatusIndicator({ connectionState, onReconnect, className }: SignalRStatusIndicatorProps) {
  const [isReconnecting, setIsReconnecting] = useState(false);
  const [showConnected, setShowConnected] = useState(false);
  const wasDisconnectedRef = useRef(false);

  // Track non-connected states so we know when to flash "Connected"
  useEffect(() => {
    if (connectionState !== ConnectionState.CONNECTED) {
      wasDisconnectedRef.current = true;
      setShowConnected(false);
      return;
    }

    // Only flash "Connected" if we were previously in a non-connected state
    if (wasDisconnectedRef.current) {
      wasDisconnectedRef.current = false;
      setShowConnected(true);
      const timer = setTimeout(() => setShowConnected(false), 3000);
      return () => clearTimeout(timer);
    }
  }, [connectionState]);

  if (connectionState === ConnectionState.CONNECTED && !showConnected) {
    return null;
  }

  const config =
    connectionState === ConnectionState.CONNECTED
      ? { color: "bg-emerald-500", label: "Connected", pulse: false }
      : STATUS_CONFIG[connectionState];
  const showReconnect = connectionState === ConnectionState.DISCONNECTED && onReconnect;

  const handleReconnect = async () => {
    if (!onReconnect || isReconnecting) return;
    setIsReconnecting(true);
    try {
      await onReconnect();
    } finally {
      setIsReconnecting(false);
    }
  };

  return (
    <div className={cn("flex items-center gap-2", className)}>
      <Tooltip>
        <TooltipTrigger asChild>
          <div className="flex items-center gap-1.5 rounded-full bg-muted/80 backdrop-blur-sm px-2.5 py-1">
            <div className="relative flex items-center justify-center">
              {config.pulse && (
                <span
                  className={cn("absolute inline-flex h-3 w-3 rounded-full opacity-75 animate-ping", config.color)}
                />
              )}
              <span className={cn("relative inline-flex rounded-full h-2 w-2", config.color)} />
            </div>
            <span className="text-xs text-muted-foreground font-medium">{config.label}</span>
          </div>
        </TooltipTrigger>
        <TooltipContent side="bottom" className="px-2 py-1 text-xs">
          <p>{config.label}</p>
        </TooltipContent>
      </Tooltip>

      {showReconnect && (
        <Button
          variant="outline"
          size="sm"
          onClick={handleReconnect}
          disabled={isReconnecting}
          className="h-7 gap-1.5 text-xs rounded-full"
          data-testid="signalr-reconnect-button"
        >
          <RefreshCw className={cn("h-3 w-3", isReconnecting && "animate-spin")} />
          {isReconnecting ? "Reconnecting..." : "Reconnect"}
        </Button>
      )}
    </div>
  );
}
