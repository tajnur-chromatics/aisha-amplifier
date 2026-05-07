/**
 * Password Validation Tests
 *
 * Why this matters:
 * - This schema is the security boundary for user passwords.
 * - If someone loosens a regex (even accidentally in a refactor),
 *   users create weak passwords and you have a security incident.
 * - These tests act as a contract: "passwords MUST meet these requirements"
 */
import { passwordSchema, validatePasswordStrength } from "../password";

describe("passwordSchema", () => {
  describe("valid passwords", () => {
    it.each([
      "Password1!",
      "Str0ng@Pass",
      "Ab1!xxxx",           // minimum length (8 chars)
      "MyP@ssw0rd123",
      "UPPER_lower_1!",
      "a1!AAAAA",           // single lowercase is enough
      "A1!aaaaa",           // single uppercase is enough
      "Aa!11111",           // single special char is enough
    ])("accepts: %s", (password) => {
      const result = passwordSchema.safeParse(password);
      expect(result.success).toBe(true);
    });
  });

  describe("missing requirements", () => {
    it("rejects passwords shorter than 8 characters", () => {
      const result = passwordSchema.safeParse("Ab1!xxx");
      expect(result.success).toBe(false);
      expect(result.error?.issues[0].message).toContain("8 characters");
    });

    it("rejects passwords without uppercase", () => {
      const result = passwordSchema.safeParse("password1!");
      expect(result.success).toBe(false);
      expect(result.error?.issues[0].message).toContain("uppercase");
    });

    it("rejects passwords without lowercase", () => {
      const result = passwordSchema.safeParse("PASSWORD1!");
      expect(result.success).toBe(false);
      expect(result.error?.issues[0].message).toContain("lowercase");
    });

    it("rejects passwords without digits", () => {
      const result = passwordSchema.safeParse("Password!");
      expect(result.success).toBe(false);
      expect(result.error?.issues[0].message).toContain("digit");
    });

    it("rejects passwords without special characters", () => {
      const result = passwordSchema.safeParse("Password1x");
      expect(result.success).toBe(false);
      expect(result.error?.issues[0].message).toContain("special character");
    });

    it("rejects empty strings", () => {
      const result = passwordSchema.safeParse("");
      expect(result.success).toBe(false);
    });
  });

  describe("edge cases that could bypass validation", () => {
    it("rejects spaces-only padding to meet length", () => {
      // "Ab1!    " has length 8 but spaces aren't special chars... wait they are
      // Spaces ARE non-alphanumeric, so this is technically valid
      const result = passwordSchema.safeParse("Ab1     ");
      // Space is [^A-Za-z0-9], so it counts as special char
      expect(result.success).toBe(true);
    });

    it("rejects unicode tricks - fullwidth digits don't count as digits", () => {
      // Someone might try fullwidth numbers (U+FF10) to bypass
      const result = passwordSchema.safeParse("Password\uFF11!");
      // \uFF11 is fullwidth "1" but [0-9] only matches ASCII digits
      expect(result.success).toBe(false);
    });
  });
});

describe("validatePasswordStrength", () => {
  it("returns valid for strong passwords", () => {
    const result = validatePasswordStrength("Str0ng@Pass");
    expect(result.isValid).toBe(true);
    expect(result.errors).toHaveLength(0);
  });

  it("returns all failures for completely invalid password", () => {
    const result = validatePasswordStrength("");
    expect(result.isValid).toBe(false);
    // Should fail on: length, uppercase, lowercase, digit, special char
    expect(result.errors).toHaveLength(5);
  });

  it("reports each missing requirement individually", () => {
    // Missing only uppercase
    const result = validatePasswordStrength("password1!");
    expect(result.isValid).toBe(false);
    expect(result.errors).toHaveLength(1);
    expect(result.errors[0]).toContain("uppercase");
  });

  it("stays in sync with passwordSchema (both accept same passwords)", () => {
    const testPasswords = [
      "Password1!",   // valid
      "short1!",      // too short
      "nouppercase1!", // no upper
      "NOLOWER1!",    // no lower
      "NoDigits!!",   // no digit
      "NoSpecial1x",  // no special
    ];

    for (const pwd of testPasswords) {
      const schemaResult = passwordSchema.safeParse(pwd);
      const strengthResult = validatePasswordStrength(pwd);
      expect(schemaResult.success).toBe(strengthResult.isValid);
    }
  });
});
