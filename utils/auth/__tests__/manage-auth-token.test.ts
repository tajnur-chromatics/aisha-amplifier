/**
 * ManageAuthToken Tests
 *
 * Why this matters:
 * - isTokenValid() manually parses JWTs with atob(). One edge case
 *   (malformed base64, missing exp, wrong structure) and your entire
 *   auth state breaks - users get logged out or stay logged in when they shouldn't.
 * - getUser() decodes JWT payload into AuthUser. Wrong mapping = blank profiles.
 * - getToken() prepends "Bearer " - if this doubles up or is missing,
 *   every API call fails with 401.
 */
import { ManageAuthToken } from "../manage-auth-token";

// Helper: create a minimal valid JWT with custom payload
function createJWT(
  payload: Record<string, unknown>,
  expiresInSeconds?: number
): string {
  const header = btoa(JSON.stringify({ alg: "HS256", typ: "JWT" }));
  const finalPayload = { ...payload };
  if (expiresInSeconds !== undefined) {
    finalPayload.exp = Math.floor(Date.now() / 1000) + expiresInSeconds;
  }
  const body = btoa(JSON.stringify(finalPayload));
  const signature = btoa("fake-signature");
  return `${header}.${body}.${signature}`;
}

describe("ManageAuthToken", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  describe("storeToken / getRawToken / getToken", () => {
    it("stores and retrieves a token", () => {
      ManageAuthToken.storeToken("my-token");
      expect(ManageAuthToken.getRawToken()).toBe("my-token");
    });

    it("getToken adds Bearer prefix", () => {
      ManageAuthToken.storeToken("my-token");
      expect(ManageAuthToken.getToken()).toBe("Bearer my-token");
    });

    it("returns null when no token is stored", () => {
      expect(ManageAuthToken.getRawToken()).toBeNull();
    });
  });

  describe("removeToken", () => {
    it("clears the stored token", () => {
      ManageAuthToken.storeToken("my-token");
      ManageAuthToken.removeToken();
      expect(ManageAuthToken.getRawToken()).toBeNull();
    });
  });

  describe("isTokenValid", () => {
    it("returns false when no token exists", () => {
      expect(ManageAuthToken.isTokenValid()).toBe(false);
    });

    it("returns true for a valid non-expired JWT", () => {
      const token = createJWT({ sub: "user1" }, 3600); // expires in 1 hour
      ManageAuthToken.storeToken(token);
      expect(ManageAuthToken.isTokenValid()).toBe(true);
    });

    it("returns false for an expired JWT", () => {
      const token = createJWT({ sub: "user1" }, -3600); // expired 1 hour ago
      ManageAuthToken.storeToken(token);
      expect(ManageAuthToken.isTokenValid()).toBe(false);
    });

    it("returns true for JWT without exp claim (no expiry)", () => {
      const token = createJWT({ sub: "user1" }); // no expiresInSeconds
      ManageAuthToken.storeToken(token);
      expect(ManageAuthToken.isTokenValid()).toBe(true);
    });

    it("returns false for malformed token (not 3 parts)", () => {
      ManageAuthToken.storeToken("not-a-jwt");
      expect(ManageAuthToken.isTokenValid()).toBe(false);
    });

    it("returns false for token with invalid base64 payload", () => {
      ManageAuthToken.storeToken("header.!!!invalid!!!.signature");
      expect(ManageAuthToken.isTokenValid()).toBe(false);
    });

    it("returns false for empty string token", () => {
      ManageAuthToken.storeToken("");
      expect(ManageAuthToken.isTokenValid()).toBe(false);
    });
  });

  describe("getUser", () => {
    it("returns null when no token exists", () => {
      expect(ManageAuthToken.getUser()).toBeNull();
    });

    it("decodes a valid JWT into AuthUser shape", () => {
      const token = createJWT({
        unique_name: "john@example.com",
        role: "User",
        nameid: "123",
        tenantId: "456",
      });
      ManageAuthToken.storeToken(token);

      const user = ManageAuthToken.getUser();
      expect(user).not.toBeNull();
      expect(user?.username).toBe("john@example.com");
      expect(user?.email).toBe("john@example.com");
      expect(user?.role).toBe("User");
    });

    it("returns null if JWT is missing required fields (nameid)", () => {
      const token = createJWT({
        unique_name: "john@example.com",
        role: "User",
        // missing nameid and tenantId
      });
      ManageAuthToken.storeToken(token);

      expect(ManageAuthToken.getUser()).toBeNull();
    });

    it("returns null if JWT is missing unique_name", () => {
      const token = createJWT({
        role: "User",
        nameid: "123",
        tenantId: "456",
      });
      ManageAuthToken.storeToken(token);

      expect(ManageAuthToken.getUser()).toBeNull();
    });

    it("returns null if JWT is missing role", () => {
      const token = createJWT({
        unique_name: "john@example.com",
        nameid: "123",
        tenantId: "456",
      });
      ManageAuthToken.storeToken(token);

      expect(ManageAuthToken.getUser()).toBeNull();
    });

    it("returns null for completely malformed token", () => {
      ManageAuthToken.storeToken("garbage.data.here");
      expect(ManageAuthToken.getUser()).toBeNull();
    });
  });
});
