"use client";

import { AlertTriangle, RefreshCw } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";

interface ErrorProps {
  error: Error & { digest?: string };
  reset: () => void;
}

export default function PrivateError({ error, reset }: ErrorProps) {
  return (
    <div className="container mx-auto px-4 py-8 max-w-7xl">
      <Alert variant="destructive" className="max-w-2xl mx-auto">
        <AlertTriangle className="h-4 w-4" />
        <AlertTitle>Something went wrong</AlertTitle>
        <AlertDescription className="mt-2 space-y-4 overflow-auto">
          <p>
            We encountered an unexpected error. This could be due to a temporary issue with our servers or your
            connection.
          </p>
          {process.env.NODE_ENV === "development" && error && (
            <details className="mt-2">
              <summary className="cursor-pointer text-sm font-medium">Error details (development only)</summary>
              <pre className="mt-2 text-xs overflow-auto p-2 bg-black/10 rounded">{error.toString()}</pre>
            </details>
          )}
          <Button onClick={reset} variant="outline" size="sm" className="mt-4" data-testid="error-reset-button">
            <RefreshCw className="mr-2 h-4 w-4" />
            Try Again
          </Button>
        </AlertDescription>
      </Alert>
    </div>
  );
}
