import { z } from "zod";

export const VerifyOtpValidationSchema = z.object({
  otp: z.string().length(5, { message: "OTP must be 5 digits" }),
  // email is not part of the form, but will be included in the submission logic
});

export type VerifyOtpFormData = z.infer<typeof VerifyOtpValidationSchema>;
