import { z } from "zod";

/**
 * Password validation schema with security requirements:
 * - At least 8 characters
 * - At least one uppercase letter
 * - At least one lowercase letter
 * - At least one digit
 * - At least one non-alphanumeric character
 */
export const passwordSchema = z
  .string()
  .min(8, { message: "Password must be at least 8 characters long" })
  .regex(/[A-Z]/, { message: "Password must have at least one uppercase letter" })
  .regex(/[a-z]/, { message: "Password must have at least one lowercase letter" })
  .regex(/[0-9]/, { message: "Password must have at least one digit" })
  .regex(/[^A-Za-z0-9]/, { message: "Password must have at least one special character" });

/**
 * Helper function to validate password strength
 */
export function validatePasswordStrength(password: string): {
  isValid: boolean;
  errors: string[];
} {
  const errors: string[] = [];

  if (password.length < 8) {
    errors.push("Password must be at least 8 characters long");
  }
  if (!/[A-Z]/.test(password)) {
    errors.push("Password must have at least one uppercase letter");
  }
  if (!/[a-z]/.test(password)) {
    errors.push("Password must have at least one lowercase letter");
  }
  if (!/[0-9]/.test(password)) {
    errors.push("Password must have at least one digit");
  }
  if (!/[^A-Za-z0-9]/.test(password)) {
    errors.push("Password must have at least one special character");
  }

  return {
    isValid: errors.length === 0,
    errors,
  };
}