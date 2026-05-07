/**
 * Checks whether an error message indicates a duplicate brand name.
 * Centralised so the detection logic lives in one place - if the backend
 * ever changes the wording we only update here.
 */
export function isBrandDuplicateError(message: string): boolean {
  return message.toLowerCase().includes("duplicate");
}

export const DUPLICATE_BRAND_MESSAGE = "You've already added this brand to your account.";
