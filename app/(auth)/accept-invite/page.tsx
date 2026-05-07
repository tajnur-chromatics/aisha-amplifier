import { Suspense } from "react";
import { AuthCard, AuthCardContent, AuthCardFooter, AuthCardHeader } from "@/components/auth/auth-card";
import { Skeleton } from "@/components/ui/skeleton";
import { AcceptInvitationWrapper } from "./accept-invitation-wrapper";

function AcceptInviteLoadingSkeleton() {
  return (
    <div className="flex items-center justify-center py-4 sm:py-8 px-4 min-h-[calc(100vh-var(--auth-header-height))] overflow-y-auto">
      <AuthCard className="w-full max-w-lg">
        <AuthCardHeader>
          <Skeleton className="h-8 w-3/4" />
          <Skeleton className="h-4 w-full mt-2" />
        </AuthCardHeader>
        <AuthCardContent className="space-y-4">
          <Skeleton className="h-12 w-full" />
          <Skeleton className="h-12 w-full" />
          <Skeleton className="h-12 w-full" />
        </AuthCardContent>
        <AuthCardFooter>
          <Skeleton className="h-10 w-full" />
        </AuthCardFooter>
      </AuthCard>
    </div>
  );
}

export default function AcceptInvitePage() {
  return (
    <Suspense fallback={<AcceptInviteLoadingSkeleton />}>
      <AcceptInvitationWrapper />
    </Suspense>
  );
}
