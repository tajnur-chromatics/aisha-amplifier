"use client";

import React from "react";
import { Control } from "react-hook-form";
import { Controller } from "react-hook-form";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { PreferencesFormValues } from "@/features/social/user-preferences/validation";
import { MAX_DAILY_POSTS_LIMIT } from "../utils/constants";

interface PostingSettingsSectionProps {
  control: Control<PreferencesFormValues>;
  watch: (name: keyof PreferencesFormValues) => any;
}

export const PostingSettingsSection: React.FC<PostingSettingsSectionProps> = ({
  control,
  watch,
}) => {
  const maxDailyPosts = watch("maxDailyPosts");

  return (
    <div className="space-y-6">
      {/* Max Daily Posts */}
      <div className="space-y-2">
        <Label htmlFor="maxDailyPosts">
          Max Daily Posts: {maxDailyPosts}
        </Label>
        <Controller
          name="maxDailyPosts"
          control={control}
          render={({ field }) => (
            <Slider
              value={[field.value]}
              onValueChange={(value) => field.onChange(value[0])}
              max={MAX_DAILY_POSTS_LIMIT}
              min={1}
              step={1}
              className="w-full"
            />
          )}
        />
      </div>

    </div>
  );
};