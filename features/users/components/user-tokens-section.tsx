"use client";

import { KeyRound } from "lucide-react";
import { useUserPageTokens, useUserSocialTokens } from "../hooks/use-user-tokens";
import { UserPageTokensTable } from "./user-page-tokens-table";
import { UserSocialTokensTable } from "./user-social-tokens-table";

interface UserTokensSectionProps {
  userId: number;
}

export const UserTokensSection = ({ userId }: UserTokensSectionProps) => {
  const { pageTokens, isLoading: pageLoading, refetch: refetchPageTokens } = useUserPageTokens({ userId });

  const { socialTokens, isLoading: socialLoading } = useUserSocialTokens({ userId });

  return (
    <div className="pt-6 border-t border-gray-200 dark:border-gray-800">
      <h3 className="text-sm font-medium text-gray-900 dark:text-gray-100 mb-4 flex items-center gap-2">
        <KeyRound className="w-4 h-4" />
        User Tokens
      </h3>

      {/* Social Tokens */}
      <div className="mb-6">
        <h4 className="text-xs text-muted-foreground uppercase tracking-wide mb-3">Social Tokens</h4>
        <UserSocialTokensTable tokens={socialTokens || []} isLoading={socialLoading} />
      </div>

      {/* Page Tokens */}
      <div>
        <h4 className="text-xs text-muted-foreground uppercase tracking-wide mb-3">Page Tokens</h4>
        <UserPageTokensTable tokens={pageTokens || []} isLoading={pageLoading} refetch={refetchPageTokens} />
      </div>
    </div>
  );
};
