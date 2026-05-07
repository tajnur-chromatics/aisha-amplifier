"use client";

import React from "react";
import { Control } from "react-hook-form";
import { Controller } from "react-hook-form";
import { Label } from "@/components/ui/label";
import { CheckboxMultiSelect } from "@/components/common/checkbox-multi-select";
import { PreferencesFormValues } from "@/features/social/user-preferences/validation";
import { PLATFORM_OPTIONS } from "../utils/constants";

interface PlatformSectionProps {
  control: Control<PreferencesFormValues>;
  errors: any;
}

export const PlatformSection: React.FC<PlatformSectionProps> = ({
  control,
  errors,
}) => {
  return (
    <div className="space-y-2">
      <Label>
        Preferred Platforms <span className="text-red-500">*</span>
      </Label>
      <Controller
        name="preferredPlatforms"
        control={control}
        render={({ field }) => (
          <CheckboxMultiSelect
            options={PLATFORM_OPTIONS}
            value={field.value}
            onChange={field.onChange}
            placeholder="Select at least one platform"
          />
        )}
      />
      {errors.preferredPlatforms && (
        <p className="text-red-500 text-sm">{errors.preferredPlatforms.message}</p>
      )}
    </div>
  );
};