/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { format } from "date-fns";
import { AlertCircle, BriefcaseBusiness, CalendarFold, CheckCircle, Mail, UserRound, XCircle } from "lucide-react";
import { useState } from "react";
import {
  AuthCard,
  AuthCardContent,
  AuthCardDescription,
  AuthCardFooter,
  AuthCardHeader,
  AuthCardTitle,
} from "@/components/auth/auth-card";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useValidateInvitation } from "../hooks/use-validate-invitation";
import { AcceptInvitationForm } from "./accept-invitation-form";

interface AcceptInvitationContainerProps {
  token: string | null;
}

export const AcceptInvitationContainer = ({ token }: AcceptInvitationContainerProps) => {
  const [showForm, setShowForm] = useState(false);
  const { invitation, isLoading, isError, error } = useValidateInvitation(token);

  // Get error message for display
  const getErrorMessage = () => {
    if (!token) {
      return "No invitation token provided. Please check your invitation link.";
    }
    return (error as any)?.response?.data?.message || (error as any)?.message || "Invalid or expired invitation link";
  };

  const handleAcceptInvitation = () => {
    setShowForm(true);
  };

  const handleBack = () => {
    setShowForm(false);
  };

  // Loading state
  if (isLoading) {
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

  // Show error state for invalid/expired token or missing token
  if (!token || isError || !invitation) {
    return (
      <div className="flex items-center justify-center py-4 sm:py-8 px-4 min-h-[calc(100vh-var(--auth-header-height))] overflow-y-auto">
        <AuthCard className="w-full max-w-lg">
          <AuthCardHeader>
            <div className="flex items-center justify-center mb-4">
              <div className="rounded-full bg-destructive/10 p-3">
                <XCircle className="h-8 w-8 text-destructive" />
              </div>
            </div>
            <AuthCardTitle className="text-center">Invalid Invitation</AuthCardTitle>
            <AuthCardDescription className="text-center">{getErrorMessage()}</AuthCardDescription>
          </AuthCardHeader>
          <AuthCardContent className="space-y-4">
            <Alert variant="destructive">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>
                The invitation link you used is either invalid, expired, or has already been used. Please contact your
                administrator for a new invitation.
              </AlertDescription>
            </Alert>
          </AuthCardContent>
          <AuthCardFooter className="flex flex-col gap-2">
            <Button
              variant="outline"
              className="w-full rounded-full"
              size="lg"
              onClick={() => (window.location.href = "/")}
            >
              Go to Home
            </Button>
          </AuthCardFooter>
        </AuthCard>
      </div>
    );
  }

  const isExpired = new Date(invitation.expiresDt) < new Date();
  const isNotPending = invitation.status !== "Pending";

  // Show form view
  if (showForm && token) {
    return (
      // <div className="flex items-center justify-center py-4 sm:py-8 px-4 min-h-[calc(100vh-64px)] overflow-y-auto">
      <AcceptInvitationForm token={token} invitation={invitation} onBack={handleBack} />
      // </div>
    );
  }

  // Show invitation details view
  return (
    <div className="flex items-center justify-center py-4 sm:py-8 px-4 min-h-[calc(100vh-var(--auth-header-height))] overflow-y-auto">
      <AuthCard>
        <AuthCardHeader>
          <AuthCardTitle>Accept Invitation</AuthCardTitle>
          <AuthCardDescription>
            You've been invited to join the platform. Review your details and continue to your account.
          </AuthCardDescription>
        </AuthCardHeader>
        <AuthCardContent className="space-y-4 px-4 sm:px-6">
          {/* Show warning if expired or not pending */}
          {isExpired && (
            <Alert variant="destructive">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>
                This invitation has expired on {format(new Date(invitation.expiresDt), "PPP")}
              </AlertDescription>
            </Alert>
          )}

          {isNotPending && (
            <Alert variant="destructive">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>This invitation is no longer pending. Status: {invitation.status}</AlertDescription>
            </Alert>
          )}

          {/* Invitation details */}
          <div className="space-y-3">
            <div className="flex items-center gap-4 p-3 rounded-lg bg-white/30 dark:bg-white/5">
              <UserRound className="h-5 w-5" />
              <div>
                <p className="text-base font-medium">Full Name</p>
                <p className="text-muted-foreground">{invitation.fullName}</p>
              </div>
            </div>

            <div className="flex items-center gap-4 p-3 rounded-lg bg-white/30 dark:bg-white/5">
              <Mail className="h-5 w-5" />
              <div>
                <p className="text-base font-medium">Email</p>
                <p className="text-muted-foreground">{invitation.email}</p>
              </div>
            </div>

            <div className="flex items-center gap-4 p-3 rounded-lg bg-white/30 dark:bg-white/5">
              <BriefcaseBusiness className="h-5 w-5" />
              <div>
                <p className="text-base font-medium">Role</p>
                <p className="text-muted-foreground">{invitation.roleName}</p>
              </div>
            </div>

            <div className="flex items-center gap-4 p-3 rounded-lg bg-white/30 dark:bg-white/5">
              <CalendarFold className="h-5 w-5" />
              <div>
                <p className="text-base font-medium">Expires On</p>
                <p className="text-muted-foreground">{format(new Date(invitation.expiresDt), "PPP 'at' p")}</p>
              </div>
            </div>
          </div>
        </AuthCardContent>
        <AuthCardFooter className="px-4 sm:px-6">
          <Button
            onClick={handleAcceptInvitation}
            disabled={isExpired || isNotPending}
            className="w-full rounded-full"
            size="lg"
          >
            <CheckCircle className="mr-2 h-5 w-5" />
            Accept Invitation
          </Button>
        </AuthCardFooter>
      </AuthCard>
    </div>
  );
};
