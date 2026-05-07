import { z } from "zod";

export const updateProfileSchema = z.object({
  name: z.string().min(1, "Name is required").max(100, "Name must be less than 100 characters"),
  email: z.string().email("Invalid email address"), // Read-only but included for validation
  phoneNumber: z.string().optional(),
  dateOfBirth: z.date({
    required_error: "Date of birth is required",
    invalid_type_error: "Invalid date format",
  }),
  gender: z.enum(["Male", "Female", "Other"], {
    required_error: "Gender is required",
    invalid_type_error: "Please select a valid gender option",
  }),
  country: z.string().min(1, "Country is required"),
  profilePictureUrl: z.string().url("Must be a valid URL").nullable().or(z.literal("")),
});

export type UpdateProfileFormData = z.infer<typeof updateProfileSchema>;
