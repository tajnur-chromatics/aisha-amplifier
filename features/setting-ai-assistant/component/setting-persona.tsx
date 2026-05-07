"use client";

import { User } from "lucide-react";
import { useParams } from "next/navigation";
import { useMemo, useState } from "react";
import { Card } from "@/components/ui/card";
import { BRAND } from "@/constants/brand";
import { useAuth } from "@/context/auth/auth-context";
import { useConnectedPages } from "@/features/brand/hooks";
import { PersonaSkeleton } from "@/features/brand-settings/components/skeletons/persona-skeleton";
import {
  PersonaCard,
  PersonaDeleteDialog,
  PersonaDetailDialog,
  PersonaEditDialog,
} from "@/features/social/persona/components";
import {
  useDeleteUserAiPersonaProfile,
  useUpdateUserAiPersonaProfile,
  useUserAiPersonaProfiles,
} from "@/features/social/persona/hooks/use-user-ai-persona-profile";
import { UserAiPersonaProfile } from "@/features/social/persona/types/persona-profile-types";
import { UserAiPersonaProfileFormData } from "@/features/social/persona/validation/schema";
import PageSelector from "@/features/social-studio/collected-posts/components/page-selector";
import { usePersistedPageSelection } from "@/features/social-studio/collected-posts/hooks/use-persisted-page-selection";

interface SettingPersonaProps {
  onNext?: () => void;
}

export default function SettingPersona({ onNext: _onNext }: SettingPersonaProps) {
  const [selectedProfile, setSelectedProfile] = useState<UserAiPersonaProfile | null>(null);
  const [isDetailOpen, setIsDetailOpen] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [_pageNumber, setPageNumber] = useState(1);

  const { user } = useAuth();
  const params = useParams();
  const brandId = params.brandId ? Number(params.brandId) : undefined;

  const { data: socialTokens, isLoading: isLoadingPages } = useConnectedPages(brandId ?? undefined);

  const connectedPages = useMemo(() => socialTokens?.flatMap((t) => t.connectedPages) ?? [], [socialTokens]);

  const [selectedPageId, setSelectedPageId] = usePersistedPageSelection(
    "persona-fb-page",
    connectedPages.length > 0 ? connectedPages : undefined,
  );
  const userPageTokenId = selectedPageId;

  const { profiles, isLoading } = useUserAiPersonaProfiles({
    pageNumber: 1,
    pageSize: 50,
    userPageTokenId: userPageTokenId || 0,
  });

  const updateMutation = useUpdateUserAiPersonaProfile();
  const deleteMutation = useDeleteUserAiPersonaProfile();

  const handleCardClick = (profile: UserAiPersonaProfile) => {
    setSelectedProfile(profile);
    setIsDetailOpen(true);
  };

  const handleEditClick = () => {
    setIsDetailOpen(false);
    setIsEditOpen(true);
  };

  const handleDeleteClick = () => {
    setIsDetailOpen(false);
    setIsDeleteOpen(true);
  };

  const handleEditSave = async (data: UserAiPersonaProfileFormData) => {
    await updateMutation.mutateAsync({
      ...data,
      socialTokenReferance: data.socialTokenReferance ?? null,
    });
    setIsEditOpen(false);
    setSelectedProfile(null);
  };

  const handleDeleteConfirm = async () => {
    if (!selectedProfile) return;
    await deleteMutation.mutateAsync(selectedProfile.userAiPersonaProfileId);
    setIsDeleteOpen(false);
    setSelectedProfile(null);
  };

  if (isLoading) {
    return <PersonaSkeleton />;
  }

  return (
    <>
      <Card className="w-full min-h-[475px] overflow-hidden border-0 rounded-3xl p-5 bg-white/35 dark:bg-white/10">
        <div className="flex flex-col lg:flex-row justify-between items-center gap-5">
          <div className="mb-1">
            <div className="flex items-center text-center gap-2">
              <h2 className="text-lg font-semibold">Your AI Personas</h2>
            </div>
            <p className="text-sm text-muted-foreground">
              {user?.userType === "Bento"
                ? `AI Personas define the voice, tone, and style ${BRAND.aiName} uses when generating content for your pages. Each connected page can have its own persona.`
                : "AI personas built from your real social presence, so every post sounds authentically you"}
            </p>
          </div>
          <div className="flex flex-row lg:flex-col items-center lg:items-end gap-2">
            <PageSelector
              connectedPages={connectedPages}
              selectedPageId={selectedPageId}
              onPageChange={(pageId) => {
                setSelectedPageId(pageId);
                setPageNumber(1);
              }}
              isLoading={isLoadingPages}
              label=""
              showProfilePhoto
            />
          </div>
        </div>

        {!profiles || profiles.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-12 text-center">
            <User className="h-12 w-12 text-muted-foreground/50 mb-4" />
            <p className="text-sm font-medium text-muted-foreground">No persona profiles found</p>
            <p className="text-xs text-muted-foreground/70 mt-1 max-w-sm">
              Personas are automatically created when {BRAND.aiName} analyzes your connected pages. Make sure you have a
              Facebook page connected and data collection is complete.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            {profiles.map((profile) => (
              <PersonaCard key={profile.userAiPersonaProfileId} profile={profile} onClick={handleCardClick} />
            ))}
          </div>
        )}
      </Card>

      <PersonaDetailDialog
        profile={selectedProfile}
        open={isDetailOpen}
        onOpenChange={setIsDetailOpen}
        onEdit={handleEditClick}
        onDelete={handleDeleteClick}
      />

      <PersonaEditDialog
        profile={selectedProfile}
        open={isEditOpen}
        onOpenChange={setIsEditOpen}
        onSave={handleEditSave}
        isPending={updateMutation.isPending}
      />

      <PersonaDeleteDialog
        profile={selectedProfile}
        open={isDeleteOpen}
        onOpenChange={setIsDeleteOpen}
        onConfirm={handleDeleteConfirm}
        isPending={deleteMutation.isPending}
      />
    </>
  );
}
