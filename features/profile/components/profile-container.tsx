"use client";

import { AlertCircle } from "lucide-react";
import { useState } from "react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { useChangePassword } from "@/features/profile/hooks/use-change-password";
import { useToggle2FA } from "@/features/profile/hooks/use-toggle-2fa";
import { useUserProfile } from "@/features/profile/hooks/use-user-profile";
import { DangerZoneCard } from "./danger-zone-card";
import { EditProfileModal } from "./edit-profile-modal";
import { PasswordChangeCard } from "./password-change-card";
import { ProfileContainerSkeleton } from "./profile-container-skeleton";
import { ProfileInfoCard } from "./profile-info-card";
import { TwoFactorCard } from "./two-factor-card";

const ProfileContent = () => {
  const { profile, isLoading, error } = useUserProfile();
  const { form, onSubmit, isChanging } = useChangePassword();
  const { toggle2FA, isToggling } = useToggle2FA();
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);

  if (isLoading) {
    return <ProfileContainerSkeleton />;
  }

  if (error) {
    return (
      <div className="container mx-auto px-2 sm:px-4 py-4 sm:py-6 max-w-6xl">
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription className="text-sm">
            Failed to load profile information. Please try again later.
          </AlertDescription>
        </Alert>
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="container mx-auto px-2 sm:px-4 py-4 sm:py-6 max-w-6xl">
        <Alert>
          <AlertCircle className="h-4 w-4" />
          <AlertDescription className="text-sm">No profile information available.</AlertDescription>
        </Alert>
      </div>
    );
  }

  return (
    <>
      <div className="container mx-auto px-2 sm:px-4 py-4 sm:py-6 md:py-8 max-w-7xl">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
          {/* Profile Info Card - spans 2 columns on lg screens */}
          <div className="lg:col-span-2">
            <ProfileInfoCard profile={profile} onEditClick={() => setIsEditModalOpen(true)} />
          </div>

          {/* Password Change Card */}
          <div className="h-full">
            <PasswordChangeCard form={form} onSubmit={onSubmit} isChanging={isChanging} />
          </div>

          {/* 2FA Card */}
          <div className="h-full">
            <TwoFactorCard
              isTwoFactorEnabled={profile.isTwoFactorEnabled}
              onToggle={toggle2FA}
              isToggling={isToggling}
            />
          </div>

          {/* Danger Zone Card - spans 2 columns on lg screens */}
          <div className="lg:col-span-2">
            <DangerZoneCard />
          </div>
        </div>
      </div>

      {/* Edit Profile Modal */}
      <EditProfileModal open={isEditModalOpen} onOpenChange={setIsEditModalOpen} profile={profile} />
    </>
  );
};

export const ProfileContainer = () => {
  return <ProfileContent />;
};
