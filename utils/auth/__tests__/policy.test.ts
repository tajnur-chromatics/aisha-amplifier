/**
 * Auth Policy Evaluation Tests
 *
 * Why this matters:
 * - evaluatePolicy is the GATE for access control. If the guest check
 *   breaks, unauthenticated users see protected content. If the superadmin
 *   bypass breaks, admins get locked out.
 * - The function currently returns true for all authenticated users
 *   (beyond the guest/superadmin rules), which is fine for now.
 *   But these tests document the CONTRACT so future changes don't
 *   accidentally open or close access.
 */
import { ACTIONS } from "@/constants/auth";
import { createAdminUser, createAuthUser, createSuperAdminUser } from "@/testing/factories";
import { evaluatePolicy } from "../policy";

describe("evaluatePolicy", () => {
  describe("unauthenticated users (guests)", () => {
    it("allows guests to view public pages", () => {
      const result = evaluatePolicy(null, ACTIONS.VIEW_PAGE, {
        resourceType: "public_page",
      });
      expect(result).toBe(true);
    });

    it("denies guests access to non-public pages", () => {
      const result = evaluatePolicy(null, ACTIONS.VIEW_PAGE, {
        resourceType: "dashboard",
      });
      expect(result).toBe(false);
    });

    it("denies guests all actions except VIEW_PAGE on public pages", () => {
      const result = evaluatePolicy(null, ACTIONS.VIEW_DASHBOARD, {
        resourceType: "public_page",
      });
      expect(result).toBe(false);
    });

    it("denies guests when no resource is specified", () => {
      const result = evaluatePolicy(null, ACTIONS.VIEW_PAGE);
      expect(result).toBe(false);
    });
  });

  describe("superadmin bypass", () => {
    it("allows superadmins to perform any action", () => {
      const superAdmin = createSuperAdminUser();

      // Test multiple actions
      expect(evaluatePolicy(superAdmin, ACTIONS.VIEW_DASHBOARD)).toBe(true);
      expect(evaluatePolicy(superAdmin, ACTIONS.DELETE_CAMPAIGN)).toBe(true);
      expect(
        evaluatePolicy(superAdmin, ACTIONS.ACCESS_PREMIUM_ANALYTICS)
      ).toBe(true);
    });
  });

  describe("regular authenticated users", () => {
    it("allows regular users to access features (current default)", () => {
      const user = createAuthUser();
      // Current implementation returns true for all authenticated non-guest users
      expect(evaluatePolicy(user, ACTIONS.VIEW_DASHBOARD)).toBe(true);
    });

    it("allows admin users to access features", () => {
      const admin = createAdminUser();
      expect(evaluatePolicy(admin, ACTIONS.VIEW_DASHBOARD)).toBe(true);
    });
  });
});
