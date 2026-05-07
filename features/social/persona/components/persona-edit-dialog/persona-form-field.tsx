import type { Control, FieldValues, Path } from "react-hook-form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import type { PersonaFieldConfig } from "@/features/social/persona/constants/persona-field-config";

interface PersonaFormFieldProps<T extends FieldValues> extends PersonaFieldConfig {
  control: Control<T>;
}

export function PersonaFormField<T extends FieldValues>({
  name,
  label,
  type,
  rows,
  control,
}: PersonaFormFieldProps<T>) {
  return (
    <FormField
      control={control}
      name={name as Path<T>}
      render={({ field }) => (
        <FormItem>
          <FormLabel className="text-xs">{label}</FormLabel>
          <FormControl>
            {type === "textarea" ? (
              <Textarea {...field} className="text-sm" rows={rows ?? 2} />
            ) : type === "number" ? (
              <Input
                type="number"
                {...field}
                onChange={(e) => field.onChange(parseInt(e.target.value) || 0)}
                className="text-sm"
              />
            ) : (
              <Input {...field} className="text-sm" />
            )}
          </FormControl>
          <FormMessage />
        </FormItem>
      )}
    />
  );
}
