"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { AlertCircle, Loader2 } from "lucide-react";
import Image from "next/image";
import { useEffect, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { toast } from "sonner";
import { DatePickerWithInput } from "@/components/common/date-picker-with-input";
import { uploadImageToCloudinary, validateImageFile } from "@/components/common/image-uploader/utils";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { CountrySelect } from "@/components/ui/country-select";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { PhoneInput } from "@/components/ui/phone-input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useUpdateProfile } from "../hooks/use-update-profile";
import { type UpdateProfileFormData, updateProfileSchema } from "../schemas/update-profile.schema";
import { UserProfile } from "../types";

interface EditProfileModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  profile: UserProfile;
}

const GENDER_OPTIONS = ["Male", "Female", "Other"] as const;

export const EditProfileModal = ({ open, onOpenChange, profile }: EditProfileModalProps) => {
  const updateProfileMutation = useUpdateProfile();
  const [error, setError] = useState<string | null>(null);
  const [isUploadingImage, setIsUploadingImage] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);

  const {
    register,
    control,
    handleSubmit,
    formState: { errors },
    reset,
    setValue,
    watch,
  } = useForm<UpdateProfileFormData>({
    resolver: zodResolver(updateProfileSchema),
    defaultValues: {
      name: profile.name,
      email: profile.email,
      phoneNumber: profile.phoneNumber || "",
      dateOfBirth: profile.dob ? new Date(profile.dob) : new Date(),
      gender: profile.gender as "Male" | "Female" | "Other",
      country: profile.country,
      profilePictureUrl: profile.profilePictureUrl || "",
    },
  });

  const currentProfilePictureUrl = watch("profilePictureUrl");

  // Reset form when profile changes or modal opens
  useEffect(() => {
    if (open && profile) {
      reset({
        name: profile.name,
        email: profile.email,
        phoneNumber: profile.phoneNumber || "",
        dateOfBirth: profile.dob ? new Date(profile.dob) : new Date(),
        gender: profile.gender as "Male" | "Female" | "Other",
        country: profile.country,
        profilePictureUrl: profile.profilePictureUrl || "",
      });
      setPreviewUrl(profile.profilePictureUrl || null);
      setSelectedFile(null);
      setError(null);
    }
  }, [open, profile, reset]);

  const handleFileChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    try {
      // Validate file
      await validateImageFile(file);

      // Set preview
      const reader = new FileReader();
      reader.onloadend = () => {
        setPreviewUrl(reader.result as string);
      };
      reader.readAsDataURL(file);

      setSelectedFile(file);
      setError(null);
    } catch (err) {
      const message = err instanceof Error ? err.message : "Invalid image file";
      toast.error(message);
      setSelectedFile(null);
      setPreviewUrl(currentProfilePictureUrl || null);
    }
  };

  const handleRemoveImage = () => {
    setSelectedFile(null);
    setPreviewUrl(null);
    setValue("profilePictureUrl", "");
  };

  const onSubmit = async (data: UpdateProfileFormData) => {
    setError(null);

    try {
      let profilePictureUrl = data.profilePictureUrl || null;

      // Upload new image if selected
      if (selectedFile) {
        setIsUploadingImage(true);
        profilePictureUrl = await uploadImageToCloudinary(selectedFile);
      }

      // Prepare payload - convert Date to ISO string
      const payload = {
        name: data.name,
        email: data.email,
        phoneNumber: data.phoneNumber || undefined,
        dateOfBirth: data.dateOfBirth.toISOString(),
        gender: data.gender,
        country: data.country,
        profilePictureUrl,
      };

      await updateProfileMutation.mutateAsync(payload);
      onOpenChange(false);
    } catch (err: unknown) {
      const errorMessage =
        err && typeof err === "object" && "message" in err ? String(err.message) : "Failed to update profile";
      setError(errorMessage);
    } finally {
      setIsUploadingImage(false);
    }
  };

  const isSubmitting = updateProfileMutation.isPending || isUploadingImage;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[600px] flex flex-col max-h-[90vh] p-0">
        <DialogHeader className="px-6 pt-6 pb-4 flex-shrink-0">
          <DialogTitle>Edit Profile</DialogTitle>
          <DialogDescription>Update your profile information. Click save when you're done.</DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col flex-1 min-h-0">
          <div className="flex-1 overflow-y-auto px-6 space-y-6">
            {/* Error Alert */}
            {error && (
              <Alert variant="destructive">
                <AlertCircle className="h-4 w-4" />
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            )}

            {/* Profile Picture */}
            <div className="space-y-2">
              <Label>Profile Picture</Label>
              <div className="flex items-center gap-4">
                {previewUrl ? (
                  <div className="h-20 w-20 rounded-full overflow-hidden border-2 border-gray-200 flex-shrink-0">
                    <Image
                      src={previewUrl}
                      alt="Profile preview"
                      width={80}
                      height={80}
                      className="object-cover w-full h-full"
                      unoptimized
                    />
                  </div>
                ) : (
                  <div className="h-20 w-20 rounded-full bg-gray-200 flex items-center justify-center text-2xl font-bold text-gray-600 flex-shrink-0">
                    {profile.name
                      .split(" ")
                      .map((n) => n[0])
                      .join("")
                      .toUpperCase()
                      .slice(0, 2)}
                  </div>
                )}
                <div className="flex gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => document.getElementById("profile-picture-input")?.click()}
                    disabled={isSubmitting}
                  >
                    {previewUrl ? "Change" : "Upload"}
                  </Button>
                  {previewUrl && (
                    <Button type="button" variant="ghost" size="sm" onClick={handleRemoveImage} disabled={isSubmitting}>
                      Remove
                    </Button>
                  )}
                </div>
                <input
                  id="profile-picture-input"
                  type="file"
                  accept="image/jpeg,image/jpg,image/png,image/webp"
                  className="hidden"
                  onChange={handleFileChange}
                  disabled={isSubmitting}
                />
              </div>
              <p className="text-xs text-muted-foreground">
                Recommended: Square image, at least 400x400px. Max size: 100MB
              </p>
            </div>

            {/* Name */}
            <div className="space-y-2">
              <Label htmlFor="name">
                Name <span className="text-destructive">*</span>
              </Label>
              <Input
                id="name"
                placeholder="Enter your full name"
                {...register("name")}
                disabled={isSubmitting}
                className="bg-popover"
              />
              {errors.name && <p className="text-sm text-destructive">{errors.name.message}</p>}
            </div>

            {/* Email (Read-only) */}
            <div className="space-y-2">
              <Label htmlFor="email">
                Email <span className="text-destructive">*</span>
              </Label>
              <Input
                id="email"
                type="email"
                {...register("email")}
                disabled={true}
                className="bg-muted cursor-not-allowed"
              />
              <p className="text-xs text-muted-foreground">Email cannot be changed</p>
              {errors.email && <p className="text-sm text-destructive">{errors.email.message}</p>}
            </div>

            {/* Phone Number and Date of Birth - 2 Column Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Phone Number */}
              <div className="space-y-2">
                <Label htmlFor="phoneNumber">Phone Number</Label>
                <Controller
                  name="phoneNumber"
                  control={control}
                  render={({ field }) => (
                    <PhoneInput
                      value={field.value}
                      onChange={field.onChange}
                      disabled={isSubmitting}
                      placeholder="Enter phone number"
                    />
                  )}
                />
                {errors.phoneNumber && <p className="text-sm text-destructive">{errors.phoneNumber.message}</p>}
              </div>

              {/* Date of Birth */}
              <div className="space-y-2">
                <Label htmlFor="dateOfBirth">
                  Date of Birth <span className="text-destructive">*</span>
                </Label>
                <Controller
                  name="dateOfBirth"
                  control={control}
                  render={({ field }) => (
                    <DatePickerWithInput value={field.value} onChange={field.onChange} isDisabled={isSubmitting} />
                  )}
                />
                {errors.dateOfBirth && <p className="text-sm text-destructive">{errors.dateOfBirth.message}</p>}
              </div>
            </div>

            {/* Gender and Country - 2 Column Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Gender */}
              <div className="space-y-2">
                <Label htmlFor="gender">
                  Gender <span className="text-destructive">*</span>
                </Label>
                <Controller
                  name="gender"
                  control={control}
                  render={({ field }) => (
                    <Select value={field.value} onValueChange={field.onChange} disabled={isSubmitting}>
                      <SelectTrigger className="w-full">
                        <SelectValue placeholder="Select gender" />
                      </SelectTrigger>
                      <SelectContent>
                        {GENDER_OPTIONS.map((option) => (
                          <SelectItem key={option} value={option}>
                            {option}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  )}
                />
                {errors.gender && <p className="text-sm text-destructive">{errors.gender.message}</p>}
              </div>

              {/* Country */}
              <div className="space-y-2">
                <Label htmlFor="country">
                  Country <span className="text-destructive">*</span>
                </Label>
                <Controller
                  name="country"
                  control={control}
                  render={({ field }) => (
                    <CountrySelect value={field.value} onChange={field.onChange} disabled={isSubmitting} />
                  )}
                />
                {errors.country && <p className="text-sm text-destructive">{errors.country.message}</p>}
              </div>
            </div>
          </div>

          <DialogFooter className="px-6 py-4 flex-shrink-0 border-t">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)} disabled={isSubmitting}>
              Cancel
            </Button>
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  {isUploadingImage ? "Uploading..." : "Saving..."}
                </>
              ) : (
                "Save Changes"
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
};
