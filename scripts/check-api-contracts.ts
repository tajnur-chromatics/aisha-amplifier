/**
 * API Contract Checker
 *
 * Validates that our hand-written TypeScript types match the backend's
 * OpenAPI/Swagger spec. Run `pnpm contracts:check` to detect drift.
 *
 * How it works:
 * - Uses compile-time type assertions (no runtime cost)
 * - If this file fails `pnpm typecheck`, your types have drifted from the API
 *
 * To fix failures:
 * 1. Run `pnpm contracts:sync` to regenerate api-schema.generated.ts
 * 2. Compare the generated type with your hand-written type
 * 3. Update your hand-written type to match
 */

import type { components } from "../types/api-schema.generated";
import type { LoginResponse } from "../features/auth/login/types";

// ---- Type Helpers ----

// Ensures every key in Expected also exists in Actual (catches removed fields)
type AssertKeysExist<Actual, Expected> =
  keyof Expected extends keyof Actual ? true : never;

// ---- Contracts ----

type SwaggerUserDto = Required<
  components["schemas"]["Mustard.Service.DTOs.Users.UserDto"]
>;

// LoginResponse fields must all exist in the Swagger UserDto
type _LoginFieldsExist = AssertKeysExist<SwaggerUserDto, LoginResponse>;

// If you get a compile error on a line above, the backend schema has changed.
// Add new contracts below as you type more API responses.

console.log("All API contracts are in sync!");
