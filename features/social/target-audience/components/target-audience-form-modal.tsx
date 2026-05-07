"use client";

import { useState, useEffect, useRef } from "react";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Loader2, AlertCircle } from "lucide-react";
import { TagInputWithBlur as TagInput, Tag } from "@/components/common/tag-input-with-blur";
import { formTagInputStyles } from "@/components/common/styles/tag-input";
import {
  useCreateTargetAudience,
  useUpdateTargetAudience,
} from "../hooks/use-target-audience";
import type { TargetAudience } from "../types";

interface TargetAudienceFormModalProps {
  isOpen: boolean;
  audience: TargetAudience | null;
  onClose: () => void;
}

const AGE_RANGES = ["18-24", "25-34", "35-44", "45-54", "55-64", "65+"];
const GENDERS = ["All", "Male", "Female", "Other"];
const EDUCATION_LEVELS = [
  "High School",
  "Bachelor's Degree",
  "Master's Degree",
  "Postgraduate",
  "PhD",
];
const INCOME_RANGES = [
  "Under $30k",
  "$30,000 - $50,000",
  "$50,000 - $80,000",
  "$80,000 - $120,000",
  "Over $120k",
];
const BUYING_BEHAVIORS = [
  "Budget-conscious",
  "Value-seeker",
  "Brand-loyal",
  "Research-oriented",
  "Impulsive",
  "Values-driven",
];
const RELATIONSHIP_STATUSES = [
  "Single",
  "In a relationship",
  "Married",
  "Divorced",
  "Prefer not to say",
];
const PLATFORMS = [
  "Instagram",
  "Facebook",
  "TikTok",
  "LinkedIn",
  "Twitter/X",
  "YouTube",
];
const DEVICE_USAGE = ["Mobile-first", "Desktop-first", "Mixed", "Tablet"];

// Zod validation schema - All fields optional
const targetAudienceSchema = z.object({
  ageRange: z.string().optional(),
  gender: z.string().optional(),
  location: z.string().optional(),
  language: z.string().optional(),
  ethnicityOrCulture: z.string().optional(),
  occupationOrIndustry: z.string().optional(),
  educationLevel: z.string().optional(),
  interests: z.string().optional(),
  valuesOrBeliefs: z.string().optional(),
  incomeRange: z.string().optional(),
  buyingBehavior: z.string().optional(),
  relationshipStatus: z.string().optional(),
  lifestyle: z.string().optional(),
  platformPreference: z.string().optional(),
  deviceUsage: z.string().optional(),
  personaSummary: z.string().max(1000, "Persona summary must be less than 1000 characters").optional(),
});

type TargetAudienceFormData = z.infer<typeof targetAudienceSchema>;

export default function TargetAudienceFormModal({
  isOpen,
  audience,
  onClose,
}: TargetAudienceFormModalProps) {
  const isEditMode = !!audience;

  const createMutation = useCreateTargetAudience();
  const updateMutation = useUpdateTargetAudience();

  // Initialize React Hook Form with Zod validation
  const {
    register,
    control,
    handleSubmit,
    formState: { errors },
    setValue,
    reset,
    watch,
  } = useForm<TargetAudienceFormData>({
    resolver: zodResolver(targetAudienceSchema),
    defaultValues: {
      ageRange: "",
      gender: "",
      location: "",
      language: "",
      ethnicityOrCulture: "",
      occupationOrIndustry: "",
      educationLevel: "",
      interests: "",
      valuesOrBeliefs: "",
      incomeRange: "",
      buyingBehavior: "",
      relationshipStatus: "",
      lifestyle: "",
      platformPreference: "",
      deviceUsage: "",
      personaSummary: "",
    },
  });

  const [activeTagIndex, setActiveTagIndex] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);

  const errorRef = useRef<HTMLDivElement>(null);

  // Watch all form fields for auto-generating persona summary
  const formValues = watch();

  // Generate persona summary based on filled form fields
  const generatePersonaSummary = (data: Partial<TargetAudienceFormData>): string => {
    const parts: string[] = [];

    // Core demographics (always present if form is valid)
    if (data.gender && data.ageRange && data.location) {
      const genderText = data.gender === "All" ? "All genders" : data.gender;
      parts.push(`${genderText} aged ${data.ageRange} in ${data.location}`);
    }

    // Language
    if (data.language) {
      parts.push(`speaking ${data.language}`);
    }

    // Ethnicity/Culture
    if (data.ethnicityOrCulture) {
      parts.push(`of ${data.ethnicityOrCulture} background`);
    }

    // Professional background
    const professionalParts: string[] = [];
    if (data.occupationOrIndustry) {
      professionalParts.push(data.occupationOrIndustry);
    }
    if (data.educationLevel) {
      professionalParts.push(`with ${data.educationLevel}`);
    }
    if (professionalParts.length > 0) {
      parts.push(professionalParts.join(" "));
    }

    // Interests
    if (data.interests) {
      parts.push(`interested in ${data.interests}`);
    }

    // Values
    if (data.valuesOrBeliefs) {
      parts.push(`who value ${data.valuesOrBeliefs}`);
    }

    // Economic profile
    if (data.incomeRange) {
      parts.push(`with ${data.incomeRange} income`);
    }
    if (data.buyingBehavior) {
      parts.push(`and ${data.buyingBehavior.toLowerCase()} buying behavior`);
    }

    // Lifestyle
    if (data.relationshipStatus && data.relationshipStatus !== "Prefer not to say") {
      parts.push(`who are ${data.relationshipStatus.toLowerCase()}`);
    }
    if (data.lifestyle) {
      parts.push(`with ${data.lifestyle} lifestyle`);
    }

    // Platform and device
    if (data.platformPreference) {
      parts.push(`primarily on ${data.platformPreference}`);
    }
    if (data.deviceUsage) {
      parts.push(`(${data.deviceUsage.toLowerCase()})`);
    }

    // Join all parts with appropriate punctuation
    let summary = parts.join(", ");

    // Capitalize first letter and add period
    if (summary) {
      summary = summary.charAt(0).toUpperCase() + summary.slice(1) + ".";
    }

    return summary;
  };

  // Auto-generate persona summary whenever form values change
  useEffect(() => {
    // Only auto-generate if not in edit mode or if user hasn't manually edited the summary
    const generatedSummary = generatePersonaSummary(formValues);
    if (generatedSummary && (!audience || formValues.personaSummary === audience.personaSummary || !formValues.personaSummary)) {
      setValue("personaSummary", generatedSummary, { shouldValidate: false });
    }
  }, [
    formValues.ageRange,
    formValues.gender,
    formValues.location,
    formValues.language,
    formValues.ethnicityOrCulture,
    formValues.occupationOrIndustry,
    formValues.educationLevel,
    formValues.interests,
    formValues.valuesOrBeliefs,
    formValues.incomeRange,
    formValues.buyingBehavior,
    formValues.relationshipStatus,
    formValues.lifestyle,
    formValues.platformPreference,
    formValues.deviceUsage,
  ]);

  // Load existing data when editing
  useEffect(() => {
    if (audience) {
      reset({
        ageRange: audience.ageRange || "",
        gender: audience.gender || "",
        location: audience.location || "",
        language: audience.language || "",
        ethnicityOrCulture: audience.ethnicityOrCulture || "",
        occupationOrIndustry: audience.occupationOrIndustry || "",
        educationLevel: audience.educationLevel || "",
        interests: audience.interests || "",
        valuesOrBeliefs: audience.valuesOrBeliefs || "",
        incomeRange: audience.incomeRange || "",
        buyingBehavior: audience.buyingBehavior || "",
        relationshipStatus: audience.relationshipStatus || "",
        lifestyle: audience.lifestyle || "",
        platformPreference: audience.platformPreference || "",
        deviceUsage: audience.deviceUsage || "",
        personaSummary: audience.personaSummary || "",
      });
    } else {
      // Reset form for create mode
      reset({
        ageRange: "",
        gender: "",
        location: "",
        language: "",
        ethnicityOrCulture: "",
        occupationOrIndustry: "",
        educationLevel: "",
        interests: "",
        valuesOrBeliefs: "",
        incomeRange: "",
        buyingBehavior: "",
        relationshipStatus: "",
        lifestyle: "",
        platformPreference: "",
        deviceUsage: "",
        personaSummary: "",
      });
    }
    setError(null);
  }, [audience, reset]);

  // Helper function to toggle age range selection
  const toggleAge = (age: string, currentValue: string | undefined) => {
    const ages = currentValue ? currentValue.split(",").map((s) => s.trim()) : [];
    const newAges = ages.includes(age)
      ? ages.filter((a) => a !== age)
      : [...ages, age];
    setValue("ageRange", newAges.join(", "), { shouldValidate: true });
  };

  // Helper function to toggle platform selection
  const togglePlatform = (platform: string, currentValue: string | undefined) => {
    const platforms = currentValue ? currentValue.split(",").map((s) => s.trim()) : [];
    const newPlatforms = platforms.includes(platform)
      ? platforms.filter((p) => p !== platform)
      : [...platforms, platform];
    setValue("platformPreference", newPlatforms.join(", "), { shouldValidate: true });
  };

  // Helper function to clean payload
  const cleanPayload = (obj: Record<string, unknown>) => {
    return Object.fromEntries(
      Object.entries(obj).filter(
        ([, v]) => v !== undefined && v !== "" && v !== null
      )
    );
  };

  // Helper function to format validation errors
  const formatValidationErrors = (errorResponse: unknown): string => {
    // Check if it's a structured error response with validation errors
    if (
      errorResponse &&
      typeof errorResponse === "object" &&
      "errors" in errorResponse &&
      typeof errorResponse.errors === "object" &&
      errorResponse.errors !== null
    ) {
      const errorMessages: string[] = [];

      // Iterate through each field error
      Object.entries(errorResponse.errors).forEach(([field, messages]) => {
        if (Array.isArray(messages)) {
          messages.forEach((msg: string) => {
            errorMessages.push(`• ${field}: ${msg}`);
          });
        }
      });

      if (errorMessages.length > 0) {
        return errorMessages.join("\n");
      }
    }

    // Check if there's a message field
    if (
      errorResponse &&
      typeof errorResponse === "object" &&
      "message" in errorResponse &&
      typeof errorResponse.message === "string"
    ) {
      return errorResponse.message;
    }

    // Fallback for plain text errors
    if (typeof errorResponse === "string") {
      return errorResponse;
    }

    return "Failed to save target audience";
  };

  const onSubmit = async (data: TargetAudienceFormData) => {
    setError(null); // Clear previous errors

    // Clean payload to remove undefined/empty values
    const cleanedPayload = cleanPayload(data);

    try {
      if (isEditMode && audience) {
        await updateMutation.mutateAsync({
          ...cleanedPayload,
          targetAudienceId: audience.targetAudienceId,
        });
      } else {
        await createMutation.mutateAsync(cleanedPayload);
        reset();
      }
      onClose();
    } catch (err: unknown) {
      // Extract error data from axios response
      const errorData =
        err && typeof err === "object" && "response" in err
          ? (err as { response?: { data?: unknown } }).response?.data
          : undefined;
      const errorMessage = formatValidationErrors(errorData || err);
      setError(errorMessage);

      // Focus error alert
      setTimeout(() => {
        errorRef.current?.scrollIntoView({
          behavior: "smooth",
          block: "start",
        });
      }, 100);
    }
  };

  const isSaving = createMutation.isPending || updateMutation.isPending;

  const handleClose = () => {
    setError(null);
    onClose();
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="max-w-3xl max-h-[90vh]">
        <DialogHeader>
          <DialogTitle>
            {isEditMode ? "Edit Target Audience" : "Create Target Audience"}
          </DialogTitle>
          <DialogDescription>
            Define the characteristics of your target audience to help AI
            generate relevant content.
          </DialogDescription>
        </DialogHeader>

        <ScrollArea className="max-h-[60vh] pr-4">
          {/* Error Alert */}
          {error && (
            <Alert variant="destructive" ref={errorRef} className="mb-4">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription className="whitespace-pre-line">
                {error}
              </AlertDescription>
            </Alert>
          )}

          <div className="space-y-6 py-4">
          {/* Section 1: Demographics */}
          <div className="space-y-4">
            <h3 className="text-sm font-semibold border-b pb-2">
              Demographics
            </h3>

            {/* Age Range */}
            <div className="space-y-2">
              <Label>
                Age Range
              </Label>
              <Controller
                name="ageRange"
                control={control}
                render={({ field }) => (
                  <div className="flex flex-wrap gap-2">
                    {AGE_RANGES.map((age) => {
                      const selectedAges = field.value
                        ? field.value.split(",").map((s) => s.trim())
                        : [];
                      return (
                        <Badge
                          key={age}
                          variant={selectedAges.includes(age) ? "default" : "outline"}
                          className="cursor-pointer"
                          onClick={() => toggleAge(age, field.value)}
                        >
                          {age}
                        </Badge>
                      );
                    })}
                  </div>
                )}
              />
              {errors.ageRange && (
                <p className="text-sm text-destructive">{errors.ageRange.message}</p>
              )}
            </div>

            {/* Gender */}
            <div className="space-y-2">
              <Label>
                Gender
              </Label>
              <Controller
                name="gender"
                control={control}
                render={({ field }) => (
                  <Select value={field.value} onValueChange={field.onChange}>
                    <SelectTrigger className="w-full">
                      <SelectValue placeholder="Select gender" />
                    </SelectTrigger>
                    <SelectContent>
                      {GENDERS.map((g) => (
                        <SelectItem key={g} value={g}>
                          {g}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}
              />
              {errors.gender && (
                <p className="text-sm text-destructive">{errors.gender.message}</p>
              )}
            </div>

            {/* Location */}
            <div className="space-y-2">
              <Label>
                Location
              </Label>
              <Input
                placeholder="e.g., New York, USA"
                {...register("location")}
              />
              {errors.location && (
                <p className="text-sm text-destructive">{errors.location.message}</p>
              )}
            </div>

            {/* Language */}
            <div className="space-y-2">
              <Label>
                Language
              </Label>
              <Input
                placeholder="e.g., English"
                {...register("language")}
              />
              {errors.language && (
                <p className="text-sm text-destructive">{errors.language.message}</p>
              )}
            </div>

            {/* Ethnicity/Culture */}
            <div className="space-y-2">
              <Label>
                Ethnicity or Culture
              </Label>
              <Input
                placeholder="e.g., Hispanic, Asian"
                {...register("ethnicityOrCulture")}
              />
              {errors.ethnicityOrCulture && (
                <p className="text-sm text-destructive">
                  {errors.ethnicityOrCulture.message}
                </p>
              )}
            </div>
          </div>

          {/* Section 2: Professional */}
          <div className="space-y-4">
            <h3 className="text-sm font-semibold border-b pb-2">
              Professional Background
            </h3>

            {/* Occupation */}
            <div className="space-y-2">
              <Label>
                Occupation or Industry
              </Label>
              <Input
                placeholder="e.g., Marketing Professional, Students"
                {...register("occupationOrIndustry")}
              />
              {errors.occupationOrIndustry && (
                <p className="text-sm text-destructive">
                  {errors.occupationOrIndustry.message}
                </p>
              )}
            </div>

            {/* Education */}
            <div className="space-y-2">
              <Label>
                Education Level
              </Label>
              <Controller
                name="educationLevel"
                control={control}
                render={({ field }) => (
                  <Select value={field.value} onValueChange={field.onChange}>
                    <SelectTrigger className="w-full">
                      <SelectValue placeholder="Select education level" />
                    </SelectTrigger>
                    <SelectContent>
                      {EDUCATION_LEVELS.map((level) => (
                        <SelectItem key={level} value={level}>
                          {level}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}
              />
              {errors.educationLevel && (
                <p className="text-sm text-destructive">
                  {errors.educationLevel.message}
                </p>
              )}
            </div>
          </div>

          {/* Section 3: Interests & Values */}
          <div className="space-y-4">
            <h3 className="text-sm font-semibold border-b pb-2">
              Interests & Values
            </h3>

            {/* Interests */}
            <div className="space-y-2">
              <Label>
                Interests
              </Label>
              <Controller
                name="interests"
                control={control}
                render={({ field }) => {
                  const tags: Tag[] = field.value
                    ? field.value.split(",").map((text, i) => ({
                        id: `interest-${i}`,
                        text: text.trim(),
                      }))
                    : [];
                  return (
                    <TagInput
                      tags={tags}
                      setTags={(newTags) => {
                        const tagArray = newTags as Tag[];
                        const value =
                          tagArray.length > 0
                            ? tagArray.map((t) => t.text).join(", ")
                            : "";
                        field.onChange(value);
                      }}
                      placeholder="Type and press enter..."
                      styleClasses={formTagInputStyles}
                      activeTagIndex={activeTagIndex}
                      setActiveTagIndex={setActiveTagIndex}
                      inlineTags={false}
                      inputFieldPosition="top"
                    />
                  );
                }}
              />
              <p className="text-xs text-muted-foreground">
                Press Enter to add multiple interests
              </p>
              {errors.interests && (
                <p className="text-sm text-destructive">{errors.interests.message}</p>
              )}
            </div>

            {/* Values */}
            <div className="space-y-2">
              <Label>
                Values or Beliefs
              </Label>
              <Controller
                name="valuesOrBeliefs"
                control={control}
                render={({ field }) => {
                  const tags: Tag[] = field.value
                    ? field.value.split(",").map((text, i) => ({
                        id: `value-${i}`,
                        text: text.trim(),
                      }))
                    : [];
                  return (
                    <TagInput
                      tags={tags}
                      setTags={(newTags) => {
                        const tagArray = newTags as Tag[];
                        const value =
                          tagArray.length > 0
                            ? tagArray.map((t) => t.text).join(", ")
                            : "";
                        field.onChange(value);
                      }}
                      placeholder="Type and press enter..."
                      styleClasses={formTagInputStyles}
                      activeTagIndex={null}
                      setActiveTagIndex={() => {}}
                      inlineTags={false}
                      inputFieldPosition="top"
                    />
                  );
                }}
              />
              <p className="text-xs text-muted-foreground">
                Press Enter to add multiple values
              </p>
              {errors.valuesOrBeliefs && (
                <p className="text-sm text-destructive">
                  {errors.valuesOrBeliefs.message}
                </p>
              )}
            </div>
          </div>

          {/* Section 4: Economic */}
          <div className="space-y-4">
            <h3 className="text-sm font-semibold border-b pb-2">
              Economic Profile
            </h3>

            {/* Income Range */}
            <div className="space-y-2">
              <Label>
                Income Range
              </Label>
              <Controller
                name="incomeRange"
                control={control}
                render={({ field }) => (
                  <Select value={field.value} onValueChange={field.onChange}>
                    <SelectTrigger className="w-full">
                      <SelectValue placeholder="Select income range" />
                    </SelectTrigger>
                    <SelectContent>
                      {INCOME_RANGES.map((range) => (
                        <SelectItem key={range} value={range}>
                          {range}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}
              />
              {errors.incomeRange && (
                <p className="text-sm text-destructive">
                  {errors.incomeRange.message}
                </p>
              )}
            </div>

            {/* Buying Behavior */}
            <div className="space-y-2">
              <Label>
                Buying Behavior
              </Label>
              <Controller
                name="buyingBehavior"
                control={control}
                render={({ field }) => (
                  <Select value={field.value} onValueChange={field.onChange}>
                    <SelectTrigger className="w-full">
                      <SelectValue placeholder="Select buying behavior" />
                    </SelectTrigger>
                    <SelectContent>
                      {BUYING_BEHAVIORS.map((behavior) => (
                        <SelectItem key={behavior} value={behavior}>
                          {behavior}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}
              />
              {errors.buyingBehavior && (
                <p className="text-sm text-destructive">
                  {errors.buyingBehavior.message}
                </p>
              )}
            </div>
          </div>

          {/* Section 5: Lifestyle */}
          <div className="space-y-4">
            <h3 className="text-sm font-semibold border-b pb-2">Lifestyle</h3>

            {/* Relationship Status */}
            <div className="space-y-2">
              <Label>
                Relationship Status
              </Label>
              <Controller
                name="relationshipStatus"
                control={control}
                render={({ field }) => (
                  <Select value={field.value} onValueChange={field.onChange}>
                    <SelectTrigger className="w-full">
                      <SelectValue placeholder="Select status" />
                    </SelectTrigger>
                    <SelectContent>
                      {RELATIONSHIP_STATUSES.map((status) => (
                        <SelectItem key={status} value={status}>
                          {status}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}
              />
              {errors.relationshipStatus && (
                <p className="text-sm text-destructive">
                  {errors.relationshipStatus.message}
                </p>
              )}
            </div>

            {/* Lifestyle Tags */}
            <div className="space-y-2">
              <Label>
                Lifestyle Characteristics
              </Label>
              <Controller
                name="lifestyle"
                control={control}
                render={({ field }) => {
                  const tags: Tag[] = field.value
                    ? field.value.split(",").map((text, i) => ({
                        id: `lifestyle-${i}`,
                        text: text.trim(),
                      }))
                    : [];
                  return (
                    <TagInput
                      tags={tags}
                      setTags={(newTags) => {
                        const tagArray = newTags as Tag[];
                        const value =
                          tagArray.length > 0
                            ? tagArray.map((t) => t.text).join(", ")
                            : "";
                        field.onChange(value);
                      }}
                      placeholder="e.g., Urban, Health-conscious..."
                      styleClasses={formTagInputStyles}
                      activeTagIndex={null}
                      setActiveTagIndex={() => {}}
                      inlineTags={false}
                      inputFieldPosition="top"
                    />
                  );
                }}
              />
              <p className="text-xs text-muted-foreground">
                Press Enter to add multiple lifestyle characteristics
              </p>
              {errors.lifestyle && (
                <p className="text-sm text-destructive">{errors.lifestyle.message}</p>
              )}
            </div>

            {/* Platform Preference */}
            <div className="space-y-2">
              <Label>
                Platform Preference
              </Label>
              <Controller
                name="platformPreference"
                control={control}
                render={({ field }) => (
                  <div className="flex flex-wrap gap-2">
                    {PLATFORMS.map((platform) => {
                      const selectedPlatforms = field.value
                        ? field.value.split(",").map((s) => s.trim())
                        : [];
                      return (
                        <Badge
                          key={platform}
                          variant={
                            selectedPlatforms.includes(platform) ? "default" : "outline"
                          }
                          className="cursor-pointer"
                          onClick={() => togglePlatform(platform, field.value)}
                        >
                          {platform}
                        </Badge>
                      );
                    })}
                  </div>
                )}
              />
              {errors.platformPreference && (
                <p className="text-sm text-destructive">
                  {errors.platformPreference.message}
                </p>
              )}
            </div>

            {/* Device Usage */}
            <div className="space-y-2">
              <Label>
                Device Usage
              </Label>
              <Controller
                name="deviceUsage"
                control={control}
                render={({ field }) => (
                  <Select value={field.value} onValueChange={field.onChange}>
                    <SelectTrigger className="w-full">
                      <SelectValue placeholder="Select device usage" />
                    </SelectTrigger>
                    <SelectContent>
                      {DEVICE_USAGE.map((device) => (
                        <SelectItem key={device} value={device}>
                          {device}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}
              />
              {errors.deviceUsage && (
                <p className="text-sm text-destructive">
                  {errors.deviceUsage.message}
                </p>
              )}
            </div>
          </div>

          {/* Section 6: Persona Summary */}
          <div className="space-y-4">
            <h3 className="text-sm font-semibold border-b pb-2">
              Persona Summary
            </h3>

            <div className="space-y-2">
              <Label>
                Persona Description
              </Label>
              <Controller
                name="personaSummary"
                control={control}
                render={({ field }) => (
                  <>
                    <Textarea
                      placeholder="Auto-generated based on your inputs (you can edit this)..."
                      value={field.value || ""}
                      onChange={field.onChange}
                      rows={4}
                      maxLength={1000}
                    />
                    <p className="text-xs text-muted-foreground text-right">
                      {(field.value || "").length}/1000 characters
                    </p>
                  </>
                )}
              />
              {errors.personaSummary && (
                <p className="text-sm text-destructive">
                  {errors.personaSummary.message}
                </p>
              )}
            </div>
          </div>
        </div>
        </ScrollArea>

        <DialogFooter>
          <Button variant="outline" onClick={handleClose} disabled={isSaving}>
            Cancel
          </Button>
          <Button type="button" onClick={handleSubmit(onSubmit)} disabled={isSaving}>
            {isSaving ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Saving...
              </>
            ) : (
              "Save"
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
