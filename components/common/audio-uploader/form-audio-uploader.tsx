"use client";

import React from "react";
import { Control, Controller, FieldPath, FieldValues } from "react-hook-form";

import { AudioUploader, AudioUploaderProps } from "./audio-uploader";

// React Hook Form integration component
type FormAudioUploaderProps<
  TFieldValues extends FieldValues = FieldValues,
  TName extends FieldPath<TFieldValues> = FieldPath<TFieldValues>
> = Omit<AudioUploaderProps, "value" | "onChange"> & {
  name: TName;
  control: Control<TFieldValues>;
};

export function FormAudioUploader<
  TFieldValues extends FieldValues = FieldValues,
  TName extends FieldPath<TFieldValues> = FieldPath<TFieldValues>
>({
  name,
  control,
  className,
  disabled,
  maxSizeMB,
  ...rest
}: FormAudioUploaderProps<TFieldValues, TName>) {
  return (
    <Controller
      name={name}
      control={control}
      render={({ field: { onChange, value } }) => (
        <AudioUploader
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

export default FormAudioUploader;
