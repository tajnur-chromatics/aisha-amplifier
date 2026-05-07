import { z } from "zod";
import { passwordSchema } from "@/utils/validation/password";

export const acceptInvitationSchema = z.object({
  firstName: z.string().min(1, { message: "First name is required" }),
  lastName: z.string().min(1, { message: "Last name is required" }),
  // phone: z.string().min(1, { message: "Phone number is required" }),
  dob: z.date({ message: "Date of birth is required" }),
  gender: z.enum(["Male", "Female", "Other"], {
    message: "Gender is required",
  }),
  country: z.string().min(1, { message: "Country is required" }),
  password: passwordSchema,
  confirmPassword: passwordSchema,
  acceptTerms: z.boolean().refine((val) => val === true, {
    message: "You must accept the terms and conditions",
  }),
})
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords don't match",
    path: ["confirmPassword"],
  });

export type AcceptInvitationFormValues = z.infer<typeof acceptInvitationSchema>;
