/**
 * Error Utility Tests
 *
 * Why this matters:
 * - getErrorMessage handles 6+ different error shapes from the backend.
 *   If it misses one, users see "An error occurred" instead of the actual
 *   problem. That's a support ticket every single time.
 * - hasRequiresTwoFactor gates the 2FA flow. Wrong detection = users
 *   stuck on login or 2FA bypassed entirely.
 * - isAxiosError is the type guard everything depends on. If it returns
 *   a false positive, the error handler crashes on non-Axios errors.
 */
import {
  isAxiosError,
  extractErrorData,
  hasRequiresTwoFactor,
  extractLoginErrorData,
  getErrorMessage,
} from "../error";

// Helper: create a fake Axios error with the shape the code expects
function fakeAxiosError(
  responseData: unknown,
  status = 400
): Record<string, unknown> {
  return {
    isAxiosError: true,
    response: {
      status,
      data: responseData,
    },
    message: "Request failed",
  };
}

describe("isAxiosError", () => {
  it("returns true for objects with isAxiosError flag", () => {
    expect(isAxiosError(fakeAxiosError({}))).toBe(true);
  });

  it("returns false for regular Error objects", () => {
    expect(isAxiosError(new Error("boom"))).toBe(false);
  });

  it("returns false for null", () => {
    expect(isAxiosError(null)).toBe(false);
  });

  it("returns false for undefined", () => {
    expect(isAxiosError(undefined)).toBe(false);
  });

  it("returns false for strings", () => {
    expect(isAxiosError("error")).toBe(false);
  });

  it("returns false for objects without the flag", () => {
    expect(isAxiosError({ response: { data: {} } })).toBe(false);
  });
});

describe("extractErrorData", () => {
  it("extracts response data from Axios error", () => {
    const error = fakeAxiosError({ message: "Not found" });
    expect(extractErrorData(error)).toEqual({ message: "Not found" });
  });

  it("returns null for non-Axios errors", () => {
    expect(extractErrorData(new Error("boom"))).toBeNull();
  });

  it("returns null for Axios errors without response data", () => {
    const error = { isAxiosError: true, response: null };
    expect(extractErrorData(error)).toBeNull();
  });
});

describe("hasRequiresTwoFactor", () => {
  it("returns true when backend signals 2FA required", () => {
    const error = fakeAxiosError({ requiresTwoFactor: true });
    expect(hasRequiresTwoFactor(error)).toBe(true);
  });

  it("returns false when 2FA is not required", () => {
    const error = fakeAxiosError({ requiresTwoFactor: false });
    expect(hasRequiresTwoFactor(error)).toBe(false);
  });

  it("returns false when field is missing", () => {
    const error = fakeAxiosError({ message: "Bad request" });
    expect(hasRequiresTwoFactor(error)).toBe(false);
  });

  it("returns false for non-Axios errors", () => {
    expect(hasRequiresTwoFactor(new Error("boom"))).toBe(false);
  });
});

describe("getErrorMessage", () => {
  it("handles null/undefined gracefully", () => {
    expect(getErrorMessage(null)).toBe("");
    expect(getErrorMessage(undefined)).toBe("");
  });

  it("extracts message from Axios error with { message } response", () => {
    const error = fakeAxiosError({ message: "Email already exists" });
    expect(getErrorMessage(error)).toBe("Email already exists");
  });

  it("joins validation error array descriptions", () => {
    const error = fakeAxiosError([
      { code: "PasswordTooShort", description: "Password too short" },
      { code: "PasswordRequiresUpper", description: "Needs uppercase" },
    ]);
    expect(getErrorMessage(error)).toBe("Password too short Needs uppercase");
  });

  it("handles string response data", () => {
    const error = fakeAxiosError("Something went wrong");
    // The extractErrorData returns the string, but it's checked as Array first,
    // then object with message, then falls through to the raw response.data check
    expect(getErrorMessage(error)).toBe("Something went wrong");
  });

  it("falls back to error.message for standard Error objects", () => {
    expect(getErrorMessage(new Error("Connection timeout"))).toBe(
      "Connection timeout"
    );
  });

  it("returns default message for unrecognized error shapes", () => {
    expect(getErrorMessage(42)).toBe("An error occurred");
    expect(getErrorMessage({})).toBe("An error occurred");
  });

  it("handles Axios error without response (network error)", () => {
    const error = {
      isAxiosError: true,
      message: "Network Error",
      response: undefined,
    };
    expect(getErrorMessage(error)).toBe("Network Error");
  });

  it("filters out malformed validation error items", () => {
    // Mix of valid and invalid items in the array
    const error = fakeAxiosError([
      { code: "Valid", description: "This is valid" },
      null,
      { noDescription: true },
      { code: "AlsoValid", description: "Also valid" },
    ]);
    expect(getErrorMessage(error)).toBe("This is valid Also valid");
  });
});

describe("extractLoginErrorData", () => {
  it("extracts login-specific error fields", () => {
    const error = fakeAxiosError({
      message: "Invalid credentials",
      requiresTwoFactor: false,
      isSuccess: false,
    });
    const data = extractLoginErrorData(error);
    expect(data?.message).toBe("Invalid credentials");
    expect(data?.requiresTwoFactor).toBe(false);
  });
});
