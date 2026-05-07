"use client";

import { useSearchParams } from "next/navigation";
import { AcceptInvitationContainer } from "@/features/invitation/components/accept-invitation-container";

export function AcceptInvitationWrapper() {
  const searchParams = useSearchParams();
  const token = searchParams.get("token");

  return <AcceptInvitationContainer token={token} />;
}
