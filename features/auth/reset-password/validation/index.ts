import { z } from "zod";
import { passwordSchema } from "@/utils/validation/password";

export const resetPasswordSchema = z
  .object({
    token: z.string().min(1, { message: "Token is required" }),
    newPassword: passwordSchema,
    confirmPassword: passwordSchema,
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: "Passwords don't match",
    path: ["confirmPassword"],
  });

export type ResetPasswordFormValues = z.infer<typeof resetPasswordSchema>;
