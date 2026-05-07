"use client";

import React, { useState, useEffect } from "react";
import {
  Control,
  UseFormWatch,
  UseFormSetValue,
  Controller,
} from "react-hook-form";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { TagInputWithBlur as TagInput, Tag } from "@/components/common/tag-input-with-blur";
import { CheckboxMultiSelect } from "@/components/common/checkbox-multi-select";
import { formTagInputStyles } from "@/components/common/styles/tag-input";
import { PreferencesFormValues } from "@/features/social/user-preferences/validation";
import {
  CONTENT_TYPE_OPTIONS,
  SUB_CONTENT_OPTIONS,
  LANGUAGE_OPTIONS,
} from "../utils/constants";

interface BasicInfoSectionProps {
  control: Control<PreferencesFormValues>;
  watch: UseFormWatch<PreferencesFormValues>;
  setValue: UseFormSetValue<PreferencesFormValues>;
  errors: any;
  selectedSubOptions?: string[];
  setSelectedSubOptions?: (options: string[]) => void;
  customSubTags?: Tag[];
  setCustomSubTags?: (tags: Tag[]) => void;
}

export const BasicInfoSection: React.FC<BasicInfoSectionProps> = ({
  control,
  watch,
  setValue,
  errors,
  selectedSubOptions: propSelectedSubOptions,
  setSelectedSubOptions: propSetSelectedSubOptions,
  customSubTags: propCustomSubTags,
  setCustomSubTags: propSetCustomSubTags,
}) => {
  const watchMainContentType = watch("mainContentType");
  const watchPostSubContentType = watch("postSubContentType");
  const showCustomInput = watchMainContentType === "Other";

  // Local state for sub-content
  const [localSelectedSubOptions, setLocalSelectedSubOptions] = useState<
    string[]
  >([]);
  const [localCustomSubTags, setLocalCustomSubTags] = useState<Tag[]>([]);
  const [activeTagIndex, setActiveTagIndex] = useState<number | null>(null);
  const [previousMainContentType, setPreviousMainContentType] =
    useState<string>("");

  // Use prop values if provided, otherwise use local state
  const selectedSubOptions = propSelectedSubOptions ?? localSelectedSubOptions;
  const setSelectedSubOptions =
    propSetSelectedSubOptions ?? setLocalSelectedSubOptions;
  const customSubTags = propCustomSubTags ?? localCustomSubTags;
  const setCustomSubTags = propSetCustomSubTags ?? setLocalCustomSubTags;

  // Get available sub-content options
  const availableSubOptions =
    watchMainContentType && watchMainContentType !== "Other"
      ? SUB_CONTENT_OPTIONS[watchMainContentType] || []
      : [];

  // Handle sub-content selection
  const handleSubContentSelect = (selected: string[]) => {
    setSelectedSubOptions(selected);
    const predefinedValues = selected.filter((val) => val !== "Other");
    setValue("postSubContentType", [
      ...predefinedValues,
      ...customSubTags.map((tag) => tag.text),
    ]);
  };

  // Handle custom tags
  const handleCustomTagsChange = (tags: Tag[]) => {
    setCustomSubTags(tags);
    const predefinedValues = selectedSubOptions.filter(
      (val) => val !== "Other"
    );
    setValue("postSubContentType", [
      ...predefinedValues,
      ...tags.map((tag) => tag.text),
    ]);
  };

  // Initialize local state from props when they change (for edit mode)
  useEffect(() => {
    if (
      propSelectedSubOptions !== undefined &&
      propSelectedSubOptions.length > 0
    ) {
      setLocalSelectedSubOptions(propSelectedSubOptions);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [propSelectedSubOptions]);

  useEffect(() => {
    if (propCustomSubTags !== undefined && propCustomSubTags.length > 0) {
      setLocalCustomSubTags(propCustomSubTags);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [propCustomSubTags]);

  // Initialize from form values if props not provided (for edit mode)
  useEffect(() => {
    if (
      watchPostSubContentType &&
      watchPostSubContentType.length > 0 &&
      availableSubOptions.length > 0 &&
      selectedSubOptions.length === 0
    ) {
      const predefinedSubTypes = watchPostSubContentType.filter(
        (subType: string) =>
          availableSubOptions.some((opt) => opt.value === subType)
      );
      const customSubTypes = watchPostSubContentType.filter(
        (subType: string) =>
          !availableSubOptions.some((opt) => opt.value === subType)
      );

      const newSelectedOptions = [...predefinedSubTypes];
      if (customSubTypes.length > 0) {
        newSelectedOptions.push("Other");
      }

      setSelectedSubOptions(newSelectedOptions);
      setCustomSubTags(
        customSubTypes.map((text: string, i: number) => ({
          id: `custom-${i}`,
          text,
        }))
      );
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [watchPostSubContentType, availableSubOptions]);

  // Reset sub-content ONLY when main content type actually changes (not on initial mount)
  useEffect(() => {
    if (
      previousMainContentType &&
      previousMainContentType !== watchMainContentType
    ) {
      setSelectedSubOptions([]);
      setCustomSubTags([]);
      setValue("postSubContentType", []);
    }
    setPreviousMainContentType(watchMainContentType);
  }, [
    watchMainContentType,
    setValue,
    setSelectedSubOptions,
    setCustomSubTags,
    previousMainContentType,
  ]);

  return (
    <div className="space-y-4">
      {/* Main Content Type */}
      <div className="space-y-2">
        <Label htmlFor="mainContentType">
          Main Content Type <span className="text-red-500">*</span>
        </Label>
        <Controller
          name="mainContentType"
          control={control}
          render={({ field }) => (
            <Select value={field.value} onValueChange={field.onChange}>
              <SelectTrigger className="w-full">
                <SelectValue placeholder="Select content type" />
              </SelectTrigger>
              <SelectContent>
                {CONTENT_TYPE_OPTIONS.map((option) => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}
        />
        {errors.mainContentType && (
          <p className="text-red-500 text-sm">
            {errors.mainContentType.message}
          </p>
        )}
      </div>

      {/* Sub-Content Type - Now positioned right after Main Content Type */}
      {availableSubOptions.length > 0 && (
        <div className="space-y-2">
          <Label>Sub-Content Type</Label>
          <CheckboxMultiSelect
            options={availableSubOptions}
            value={selectedSubOptions}
            onChange={handleSubContentSelect}
            placeholder="Select sub-content types"
          />
        </div>
      )}

      {/* Custom Sub-Content Tags for non-Other main types */}
      {selectedSubOptions.includes("Other") && !showCustomInput && (
        <div className="space-y-2">
          <Label>Custom Sub-Content Tags</Label>
          <TagInput
            tags={customSubTags}
            setTags={(tags) => handleCustomTagsChange(tags as Tag[])}
            placeholder="Add custom sub-types..."
            styleClasses={formTagInputStyles}
            activeTagIndex={activeTagIndex}
            setActiveTagIndex={setActiveTagIndex}
            inlineTags={false}
            inputFieldPosition="top"
          />
          <p className="text-sm text-muted-foreground">
            Press Enter to add each sub-type
          </p>
        </div>
      )}

      {/* Custom Content Type - appears when Other is selected */}
      {showCustomInput && (
        <>
          <div className="space-y-2">
            <Label htmlFor="customMainContentLabel">
              Custom Content Type <span className="text-red-500">*</span>
            </Label>
            <Controller
              name="customMainContentLabel"
              control={control}
              render={({ field }) => (
                <Input
                  {...field}
                  placeholder="Enter your content type"
                  className={
                    errors.customMainContentLabel ? "border-red-500" : ""
                  }
                />
              )}
            />
            {errors.customMainContentLabel && (
              <p className="text-red-500 text-sm">
                {errors.customMainContentLabel.message}
              </p>
            )}
          </div>

          {/* Custom Sub-Content Type - appears when Other is selected for main type */}
          <div className="space-y-2">
            <Label>Custom Sub-Content Type</Label>
            <TagInput
              tags={customSubTags}
              setTags={(tags) => handleCustomTagsChange(tags as Tag[])}
              placeholder="Add custom sub-content types..."
              styleClasses={formTagInputStyles}
              activeTagIndex={activeTagIndex}
              setActiveTagIndex={setActiveTagIndex}
              inlineTags={false}
              inputFieldPosition="top"
            />
            <p className="text-sm text-muted-foreground">
              Press Enter to add each sub-content
            </p>
          </div>
        </>
      )}

      {/* Language */}
      <div className="space-y-2">
        <Label htmlFor="postLanguage">Post Language</Label>
        <Controller
          name="postLanguage"
          control={control}
          render={({ field }) => (
            <Select value={field.value} onValueChange={field.onChange}>
              <SelectTrigger className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {LANGUAGE_OPTIONS.map((option) => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}
        />
      </div>
    </div>
  );
};
