"use client";

import { Control, Controller, FieldPath, FieldValues } from "react-hook-form";

import { PhoneInput } from ".";

interface FormPhoneInputProps<
  TFieldValues extends FieldValues = FieldValues,
  TName extends FieldPath<TFieldValues> = FieldPath<TFieldValues>
> {
  name: TName;
  control: Control<TFieldValues>;
  disabled?: boolean;
  className?: string;
  placeholder?: string;
}

export function FormPhoneInput<
  TFieldValues extends FieldValues = FieldValues,
  TName extends FieldPath<TFieldValues> = FieldPath<TFieldValues>
>({
  name,
  control,
  disabled,
  className,
  ...props
}: FormPhoneInputProps<TFieldValues, TName>) {
  return (
    <Controller
      name={name}
      control={control}
      render={({ field }) => (
        <PhoneInput
          disabled={disabled}
          className={className}
          value={field.value}
          onChange={field.onChange}
          defaultCountry="US"
          {...props}
        />
      )}
    />
  );
}
