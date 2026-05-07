"use client";

import React, { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { Tag } from "emblor";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Loader2 } from "lucide-react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

// Import sections
import {
  BasicInfoSection,
  ContentPreferencesSection,
  PlatformSection,
  PostingSettingsSection,
  ProfilePhotoSection,
} from "./sections";

// Import hooks
import { useProfilePhoto } from "./hooks/use-profile-photo";
import {
  useCreateUserPostPreference,
  useUpdateUserPostPreference,
  useDeleteUserPostPreference,
} from "@/features/social/user-preferences/hooks/use-user-preferences";

// Import types and validation
import {
  PreferencesFormValues,
  preferencesSchema,
} from "@/features/social/user-preferences/validation";
import {
  UserPostPreference,
  CreateUserPostPreferenceRequest,
} from "@/features/social/user-preferences/types";

// Import constants
import {
  CONTENT_TYPE_OPTIONS,
  SUB_CONTENT_OPTIONS,
  MAX_DAILY_POSTS_LIMIT,
} from "./utils/constants";

interface PreferencesModalProps {
  isOpen: boolean;
  onClose: () => void;
  userPageTokenId: number;
  pageName?: string; // Optional prop for backward compatibility
  existingPreferences?: UserPostPreference | null;
}

export default function PreferencesModal({
  isOpen,
  onClose,
  userPageTokenId,
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  pageName, // Unused but kept for backward compatibility
  existingPreferences,
}: PreferencesModalProps) {
  const createMutation = useCreateUserPostPreference();
  const updateMutation = useUpdateUserPostPreference();
  const deleteMutation = useDeleteUserPostPreference();

  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const isEditing = Boolean(existingPreferences);

  // Profile photo hook
  const {
    selectedImageFile,
    setSelectedImageFile,
    uploadProfilePhoto,
    clearSelectedFile,
    isUploading,
  } = useProfilePhoto();

  // State for sub-content management
  const [customSubTags, setCustomSubTags] = useState<Tag[]>([]);
  const [selectedSubOptions, setSelectedSubOptions] = useState<string[]>([]);

  const isLoading =
    createMutation.isPending ||
    updateMutation.isPending ||
    deleteMutation.isPending ||
    isUploading;

  // React Hook Form setup
  const {
    control,
    handleSubmit,
    watch,
    setValue,
    reset,
    formState: { errors },
  } = useForm<PreferencesFormValues>({
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    resolver: zodResolver(preferencesSchema) as any, // Type assertion needed due to Zod/React-Hook-Form type mismatch
    defaultValues: {
      mainContentType: "",
      customMainContentLabel: "",
      postSubContentType: [],
      postTypes: [],
      preferredPlatforms: [],
      postLanguage: "English",
      maxDailyPosts: MAX_DAILY_POSTS_LIMIT,
      requireHumanReview: true,
      useEmojis: true,
      useHashtags: true,
      isActive: true,
      facePhotoUrl: "",
    },
  });

  // Load existing preferences for edit mode
  useEffect(() => {
    if (existingPreferences) {
      const isCustomMain = !CONTENT_TYPE_OPTIONS.some(
        (opt) => opt.value === existingPreferences.mainContentType
      );

      if (isCustomMain) {
        // Main content type is custom (Other)
        reset({
          ...existingPreferences,
          mainContentType: "Other",
          customMainContentLabel: existingPreferences.mainContentType,
          postSubContentType: existingPreferences.postSubContentType || [],
        });

        // For custom main type, all sub-content types are custom
        const customSubTypes = existingPreferences.postSubContentType || [];

        // Use setTimeout to ensure state is set after form reset
        setTimeout(() => {
          setCustomSubTags(
            customSubTypes.map((text, i) => ({ id: `custom-${i}`, text }))
          );
          setSelectedSubOptions([]);
        }, 0);
      } else {
        // Main content type is from predefined options
        reset({
          ...existingPreferences,
          postSubContentType: existingPreferences.postSubContentType || [],
        });

        // Set selected sub-options for display
        const availableOptions =
          SUB_CONTENT_OPTIONS[existingPreferences.mainContentType] || [];
        const predefinedSubTypes =
          existingPreferences.postSubContentType?.filter((subType) =>
            availableOptions.some((opt) => opt.value === subType)
          ) || [];
        const customSubTypes =
          existingPreferences.postSubContentType?.filter(
            (subType) => !availableOptions.some((opt) => opt.value === subType)
          ) || [];

        // Set selected options including "Other" if custom types exist
        const selectedOptions = [...predefinedSubTypes];
        if (customSubTypes.length > 0) {
          selectedOptions.push("Other");
        }

        // Use setTimeout to ensure state is set after form reset
        setTimeout(() => {
          setSelectedSubOptions(selectedOptions);
          setCustomSubTags(
            customSubTypes.map((text, i) => ({ id: `custom-${i}`, text }))
          );
        }, 0);
      }
    }
  }, [existingPreferences, reset]);

  // Handle form submission
  const onSubmit = async (data: PreferencesFormValues) => {
    try {
      // Handle image upload if a new file was selected
      let uploadedPhotoUrl = data.facePhotoUrl;
      if (selectedImageFile) {
        uploadedPhotoUrl = (await uploadProfilePhoto()) || undefined;
        if (!uploadedPhotoUrl) {
          return; // Upload failed
        }
      }

      // Determine final main content type
      const finalMainContentType =
        data.mainContentType === "Other"
          ? data.customMainContentLabel?.trim() || ""
          : data.mainContentType;

      // Prepare preferences data
      const preferencesData: CreateUserPostPreferenceRequest = {
        userPageTokenId,
        mainContentType: finalMainContentType,
        postSubContentType: data.postSubContentType,
        postTypes: data.postTypes,
        preferredPlatforms: data.preferredPlatforms,
        postLanguage: data.postLanguage,
        maxDailyPosts: data.maxDailyPosts,
        requireHumanReview: data.requireHumanReview,
        useEmojis: data.useEmojis,
        useHashtags: data.useHashtags,
        isActive: data.isActive,
        facePhotoUrl: uploadedPhotoUrl,
      };

      if (isEditing && existingPreferences) {
        await updateMutation.mutateAsync({
          userPostPreferenceId: existingPreferences.userPostPreferenceId,
          ...preferencesData,
        });
        toast.success("Preferences updated successfully");
      } else {
        await createMutation.mutateAsync(preferencesData);
      }

      handleClose();
    } catch (error) {
      console.error("Error saving preferences:", error);
      toast.error("Failed to save preferences");
    }
  };

  // Handle delete
  const handleDelete = async () => {
    if (!existingPreferences) return;

    try {
      await deleteMutation.mutateAsync(
        existingPreferences.userPostPreferenceId
      );
      toast.success("Preferences deleted successfully");
      handleClose();
    } catch (error) {
      console.error("Error deleting preferences:", error);
      toast.error("Failed to delete preferences");
    }
  };

  // Handle modal close
  const handleClose = () => {
    reset();
    setCustomSubTags([]);
    setSelectedSubOptions([]);
    clearSelectedFile();
    setShowDeleteDialog(false);
    onClose();
  };

  return (
    <>
      <Dialog open={isOpen} onOpenChange={handleClose}>
        <DialogContent className="max-w-2xl max-h-[90vh] p-0">
          <DialogHeader className="px-6 pt-6">
            <DialogTitle>
              {isEditing ? "Edit" : "Create"} User Preferences
            </DialogTitle>
            <DialogDescription>
              Configure your content generation preferences
            </DialogDescription>
          </DialogHeader>

          <ScrollArea className="h-[60vh] px-6">
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-6 py-4">
              {/* Profile Photo Section */}
              <ProfilePhotoSection
                control={control}
                onFileSelect={setSelectedImageFile}
              />

              {/* Basic Info Section - Now includes Sub-Content Type */}
              <BasicInfoSection
                control={control}
                watch={watch}
                setValue={setValue}
                errors={errors}
                selectedSubOptions={selectedSubOptions}
                setSelectedSubOptions={setSelectedSubOptions}
                customSubTags={customSubTags}
                setCustomSubTags={setCustomSubTags}
              />

              {/* Content Preferences Section - Only Post Types */}
              <ContentPreferencesSection
                control={control}
                errors={errors}
              />

              {/* Platform Section */}
              <PlatformSection control={control} errors={errors} />

              {/* Posting Settings Section */}
              <PostingSettingsSection control={control} watch={watch} />
            </form>
          </ScrollArea>

          <DialogFooter className="px-6 pb-6">
            <div className="flex w-full justify-between">
              {isEditing && (
                <Button
                  type="button"
                  variant="destructive"
                  onClick={() => setShowDeleteDialog(true)}
                  disabled={isLoading}
                >
                  Delete
                </Button>
              )}
              <div className={`flex gap-2 ${!isEditing ? "ml-auto" : ""}`}>
                <Button
                  type="button"
                  variant="outline"
                  onClick={handleClose}
                  disabled={isLoading}
                >
                  Cancel
                </Button>
                <Button onClick={handleSubmit(onSubmit)} disabled={isLoading}>
                  {isLoading ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      {isEditing ? "Updating..." : "Creating..."}
                    </>
                  ) : (
                    <>{isEditing ? "Update" : "Create"}</>
                  )}
                </Button>
              </div>
            </div>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you sure?</AlertDialogTitle>
            <AlertDialogDescription>
              This will permanently delete your preferences. This action cannot
              be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleDelete}>Delete</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
