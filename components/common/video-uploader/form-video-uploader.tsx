"use client";

import React from "react";
import { Controller, Control, FieldPath, FieldValues } from "react-hook-form";
import { VideoUploader, VideoUploaderProps } from "./video-uploader";

// React Hook Form integration component
type FormVideoUploaderProps<
  TFieldValues extends FieldValues = FieldValues,
  TName extends FieldPath<TFieldValues> = FieldPath<TFieldValues>
> = Omit<VideoUploaderProps, "value" | "onChange"> & {
  name: TName;
  control: Control<TFieldValues>;
};

export function FormVideoUploader<
  TFieldValues extends FieldValues = FieldValues,
  TName extends FieldPath<TFieldValues> = FieldPath<TFieldValues>
>({
  name,
  control,
  className,
  disabled,
  maxSizeMB,
  ...rest
}: FormVideoUploaderProps<TFieldValues, TName>) {
  return (
    <Controller
      name={name}
      control={control}
      render={({ field: { onChange, value } }) => (
        <VideoUploader
          value={value}
          onChange={onChange}
          className={className}
          disabled={disabled}
          maxSizeMB={maxSizeMB}
          {...rest}
        />
      )}
    />
  );
}

export default FormVideoUploader;
