"use client";

import React from "react";
import { Control } from "react-hook-form";
import { Controller } from "react-hook-form";
import { Label } from "@/components/ui/label";
import { CheckboxMultiSelect } from "@/components/common/checkbox-multi-select";
import { PreferencesFormValues } from "@/features/social/user-preferences/validation";
import { POST_TYPE_OPTIONS } from "../utils/constants";

interface ContentPreferencesSectionProps {
  control: Control<PreferencesFormValues>;
  errors: any;
}

export const ContentPreferencesSection: React.FC<ContentPreferencesSectionProps> = ({
  control,
  errors,
}) => {
  return (
    <div className="space-y-4">
      {/* Post Types */}
      <div className="space-y-2">
        <Label>
          Post Types <span className="text-red-500">*</span>
        </Label>
        <Controller
          name="postTypes"
          control={control}
          render={({ field }) => (
            <CheckboxMultiSelect
              options={POST_TYPE_OPTIONS}
              value={field.value}
              onChange={field.onChange}
              placeholder="Select at least one post type"
            />
          )}
        />
        {errors.postTypes && (
          <p className="text-red-500 text-sm">{errors.postTypes.message}</p>
        )}
      </div>
    </div>
  );
};