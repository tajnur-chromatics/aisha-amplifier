"use client";

import { useCallback, useEffect, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { ScrollArea } from "@/components/ui/scroll-area";

interface CspViolation {
  id: number;
  timestamp: string;
  directive: string;
  blockedURI: string;
  sourceFile: string;
  lineNumber: number;
  columnNumber: number;
  originalPolicy: string;
}

let violationId = 0;

export function CspViolationReporter() {
  const [violations, setViolations] = useState<CspViolation[]>([]);
  const [open, setOpen] = useState(false);

  const handler = useCallback((e: SecurityPolicyViolationEvent) => {
    const violation: CspViolation = {
      id: ++violationId,
      timestamp: new Date().toLocaleTimeString(),
      directive: e.violatedDirective,
      blockedURI: e.blockedURI,
      sourceFile: e.sourceFile,
      lineNumber: e.lineNumber,
      columnNumber: e.columnNumber,
      originalPolicy: e.originalPolicy,
    };

    setViolations((prev) => [violation, ...prev]);
    setOpen(true);

    console.warn(
      `[CSP Violation] Directive: ${e.violatedDirective} | Blocked: ${e.blockedURI} | Source: ${e.sourceFile}:${e.lineNumber}`,
    );
  }, []);

  useEffect(() => {
    if (process.env.NODE_ENV !== "development") return;

    document.addEventListener("securitypolicyviolation", handler);
    return () => document.removeEventListener("securitypolicyviolation", handler);
  }, [handler]);

  if (process.env.NODE_ENV !== "development") return null;

  return (
    <>
      {/* Floating badge to reopen the dialog */}
      {violations.length > 0 && !open && (
        <button
          onClick={() => setOpen(true)}
          className="fixed bottom-4 left-4 z-[9999] bg-red-600 text-white px-3 py-1.5 rounded-full text-xs font-mono shadow-lg hover:bg-red-700 transition-colors"
        >
          CSP {violations.length} violation{violations.length > 1 ? "s" : ""}
        </button>
      )}

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-2xl max-h-[80vh]">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 font-mono">
              CSP Violation Report
              <Badge variant="destructive">{violations.length}</Badge>
            </DialogTitle>
            <DialogDescription>Resources blocked by Content-Security-Policy (dev only)</DialogDescription>
          </DialogHeader>

          <ScrollArea className="max-h-[60vh] pr-4">
            <div className="space-y-3">
              {violations.map((v) => (
                <div
                  key={v.id}
                  className="rounded-lg border border-red-200 dark:border-red-900 bg-red-50 dark:bg-red-950/30 p-3 space-y-2"
                >
                  <div className="flex items-center justify-between">
                    <Badge
                      variant="outline"
                      className="font-mono text-xs text-red-700 dark:text-red-400 border-red-300 dark:border-red-800"
                    >
                      {v.directive}
                    </Badge>
                    <span className="text-xs text-muted-foreground font-mono">{v.timestamp}</span>
                  </div>

                  <div className="space-y-1 text-sm font-mono">
                    <div>
                      <span className="text-muted-foreground">Blocked: </span>
                      <span className="text-red-700 dark:text-red-400 break-all">{v.blockedURI || "inline"}</span>
                    </div>
                    {v.sourceFile && (
                      <div>
                        <span className="text-muted-foreground">Source: </span>
                        <span className="break-all">
                          {v.sourceFile}:{v.lineNumber}:{v.columnNumber}
                        </span>
                      </div>
                    )}
                  </div>

                  <details className="text-xs">
                    <summary className="text-muted-foreground cursor-pointer hover:text-foreground">
                      Full policy
                    </summary>
                    <pre className="mt-1 whitespace-pre-wrap break-all text-muted-foreground bg-muted/50 rounded p-2">
                      {v.originalPolicy}
                    </pre>
                  </details>
                </div>
              ))}
            </div>
          </ScrollArea>

          {violations.length > 0 && (
            <div className="flex justify-end">
              <button
                onClick={() => setViolations([])}
                className="text-xs text-muted-foreground hover:text-foreground transition-colors font-mono"
              >
                Clear all
              </button>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}
