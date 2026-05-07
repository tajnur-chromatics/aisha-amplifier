"use client";

import React from "react";
import { Button } from "@/components/ui/button";
import { Loader2, Facebook } from "lucide-react";
import { useFacebookAuth } from "../hooks/use-facebook-auth";
import { cn } from "@/lib/utils";

interface FacebookAccountSelectorProps {
  showAddAccount?: boolean;
  className?: string;
}

export const FacebookAccountSelector: React.FC<
  FacebookAccountSelectorProps
> = ({ showAddAccount = true, className }) => {
  const { proceedWithAuth, isPending: isAuthPending } = useFacebookAuth();

  return (
    <div className={cn("flex items-center gap-2", className)}>
      {showAddAccount && (
        <Button
          onClick={proceedWithAuth}
          disabled={isAuthPending}
          variant="outline"
          size="sm"
        >
          {isAuthPending ? (
            <Loader2 className="h-4 w-4 mr-2 animate-spin" />
          ) : (
            <Facebook className="h-4 w-4 mr-2" />
          )}
          Connect Facebook Account
        </Button>
      )}
    </div>
  );
};
