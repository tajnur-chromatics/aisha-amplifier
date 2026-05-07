"use client";

import React, { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { Tag } from "emblor";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Button } from "@/components/ui/button";
import { Loader2, Save, Trash2 } from "lucide-react";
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

interface PagePreferencesAccordionProps {
  userPageTokenId: number;
  existingPreferences?: UserPostPreference | null;
  isConfigured: boolean;
  accordionValue: string;
  onAccordionChange: (value: string) => void;
}

export default function PagePreferencesAccordion({
  userPageTokenId,
  existingPreferences,
  isConfigured,
  accordionValue,
  onAccordionChange,
}: PagePreferencesAccordionProps) {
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
    resolver: zodResolver(preferencesSchema) as any,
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

  // Load existing preferences
  useEffect(() => {
    if (existingPreferences) {
      const isCustomMain = !CONTENT_TYPE_OPTIONS.some(
        (opt) => opt.value === existingPreferences.mainContentType
      );

      if (isCustomMain) {
        reset({
          ...existingPreferences,
          mainContentType: "Other",
          customMainContentLabel: existingPreferences.mainContentType,
          postSubContentType: existingPreferences.postSubContentType || [],
        });

        const customSubTypes = existingPreferences.postSubContentType || [];
        setTimeout(() => {
          setCustomSubTags(
            customSubTypes.map((text, i) => ({ id: `custom-${i}`, text }))
          );
          setSelectedSubOptions([]);
        }, 0);
      } else {
        reset({
          ...existingPreferences,
          postSubContentType: existingPreferences.postSubContentType || [],
        });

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

        const selectedOptions = [...predefinedSubTypes];
        if (customSubTypes.length > 0) {
          selectedOptions.push("Other");
        }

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
      let uploadedPhotoUrl = data.facePhotoUrl;
      if (selectedImageFile) {
        uploadedPhotoUrl = (await uploadProfilePhoto()) || undefined;
        if (!uploadedPhotoUrl) {
          return;
        }
      }

      const finalMainContentType =
        data.mainContentType === "Other"
          ? data.customMainContentLabel?.trim() || ""
          : data.mainContentType;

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

      // Close accordion after successful save
      onAccordionChange("");
      clearSelectedFile();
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
      setShowDeleteDialog(false);
      onAccordionChange("");
      reset();
      setCustomSubTags([]);
      setSelectedSubOptions([]);
      clearSelectedFile();
    } catch (error) {
      console.error("Error deleting preferences:", error);
      toast.error("Failed to delete preferences");
    }
  };

  return (
    <>
      <Accordion
        type="single"
        collapsible
        value={accordionValue}
        onValueChange={onAccordionChange}
        className="w-full"
      >
        <AccordionItem value="preferences" className="border-none">
          <AccordionTrigger className="hover:no-underline py-2">
            <span className="text-sm font-medium">
              {isConfigured ? "Edit Configuration" : "Configure Preferences"}
            </span>
          </AccordionTrigger>
          <AccordionContent className="pt-4 space-y-6">
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
              {/* Profile Photo Section */}
              <ProfilePhotoSection
                control={control}
                onFileSelect={setSelectedImageFile}
              />

              {/* Basic Info Section */}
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

              {/* Content Preferences Section */}
              <ContentPreferencesSection control={control} errors={errors} />

              {/* Platform Section */}
              <PlatformSection control={control} errors={errors} />

              {/* Posting Settings Section */}
              <PostingSettingsSection control={control} watch={watch} />

              {/* Action Buttons */}
              <div className="flex justify-between pt-4 border-t">
                {isEditing && (
                  <Button
                    type="button"
                    variant="destructive"
                    size="sm"
                    onClick={() => setShowDeleteDialog(true)}
                    disabled={isLoading}
                  >
                    <Trash2 className="h-4 w-4 mr-2" />
                    Delete
                  </Button>
                )}
                <div className={`flex gap-2 ${!isEditing ? "ml-auto" : ""}`}>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => onAccordionChange("")}
                    disabled={isLoading}
                  >
                    Cancel
                  </Button>
                  <Button type="submit" size="sm" disabled={isLoading}>
                    {isLoading ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        {isEditing ? "Updating..." : "Saving..."}
                      </>
                    ) : (
                      <>
                        <Save className="h-4 w-4 mr-2" />
                        {isEditing ? "Update" : "Save"}
                      </>
                    )}
                  </Button>
                </div>
              </div>
            </form>
          </AccordionContent>
        </AccordionItem>
      </Accordion>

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
