import * as React from "react";
import { VerifyEmailCard } from "@/features/auth/verify-email/components/verify-email-card";

export default function VerifyEmailPage() {
  return (
    <div className="flex h-[calc(100vh-var(--auth-header-height))] flex-col items-center justify-center">
      <VerifyEmailCard />
    </div>
  );
}
