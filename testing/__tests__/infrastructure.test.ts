/**
 * Infrastructure smoke test.
 * Validates that MSW, factories, and test utilities work correctly.
 * If this test passes, the testing foundation is solid.
 */
import { http, HttpResponse } from "msw";
import { server } from "@/testing/msw/server";
import {
  createAuthUser,
  createAdminUser,
  createSuperAdminUser,
  createBrand,
  createManualBrand,
  createAutoBrand,
  createInactiveBrand,
  createConversationList,
  createAishaMessage,
  createUserMessage,
  createAuthenticatedState,
  createUnauthenticatedState,
  createLoadingAuthState,
} from "@/testing/factories";
import { ROLES } from "@/constants/auth";
import { ONBOARDING_COMPLETED_STEP } from "@/features/onboarding/config/onboarding-config";

describe("Test Infrastructure", () => {
  describe("Factories - Auth", () => {
    it("creates a default user with all required fields", () => {
      const user = createAuthUser();

      expect(user.id).toBeDefined();
      expect(user.username).toBeDefined();
      expect(user.name).toBeDefined();
      expect(user.email).toContain("@");
      expect(user.role).toBe(ROLES.User);
      expect(user.manageOrganization).toBe(false);
      expect(user.onboardingStep).toBe(ONBOARDING_COMPLETED_STEP);
    });

    it("creates unique users on each call", () => {
      const user1 = createAuthUser();
      const user2 = createAuthUser();

      expect(user1.id).not.toBe(user2.id);
      expect(user1.email).not.toBe(user2.email);
    });

    it("allows overriding specific fields", () => {
      const user = createAuthUser({
        name: "Custom Name",
        role: ROLES.Admin,
      });

      expect(user.name).toBe("Custom Name");
      expect(user.role).toBe(ROLES.Admin);
      // Non-overridden fields still have defaults
      expect(user.email).toContain("@");
    });

    it("creates admin and superadmin with correct roles", () => {
      const admin = createAdminUser();
      const superAdmin = createSuperAdminUser();

      expect(admin.role).toBe(ROLES.Admin);
      expect(admin.manageOrganization).toBe(true);
      expect(superAdmin.role).toBe(ROLES.SuperAdmin);
    });

    it("creates auth state variants correctly", () => {
      const authenticated = createAuthenticatedState();
      const unauthenticated = createUnauthenticatedState();
      const loading = createLoadingAuthState();

      expect(authenticated.isAuthenticated).toBe(true);
      expect(authenticated.user).not.toBeNull();
      expect(unauthenticated.isAuthenticated).toBe(false);
      expect(unauthenticated.user).toBeNull();
      expect(loading.isLoading).toBe(true);
    });
  });

  describe("Factories - Brand", () => {
    it("creates a default brand with sensible defaults", () => {
      const brand = createBrand();

      expect(brand.brandId).toBeGreaterThan(0);
      expect(brand.name).toBeDefined();
      expect(brand.isActive).toBe(true);
      expect(brand.detectOffensiveLanguage).toBe(true);
    });

    it("creates variant brands correctly", () => {
      const manual = createManualBrand();
      const auto = createAutoBrand();
      const inactive = createInactiveBrand();

      expect(manual.autonomyType).toBe(0);
      expect(auto.autonomyType).toBe(2);
      expect(inactive.isActive).toBe(false);
    });
  });

  describe("Factories - Conversation", () => {
    it("creates conversation list of specified size", () => {
      const list = createConversationList(5);

      expect(list).toHaveLength(5);
      // Each item should have a unique ID
      const ids = list.map((c) => c.mustardConversationId);
      expect(new Set(ids).size).toBe(5);
    });

    it("creates messages with correct roles", () => {
      const assistantMsg = createAishaMessage();
      const userMsg = createUserMessage();

      expect(assistantMsg.role).toBe("assistant");
      expect(userMsg.role).toBe("user");
    });
  });

  describe("MSW Server", () => {
    it("intercepts API calls and returns mock data", async () => {
      const response = await fetch(
        "https://bento-api.chromatics.ai/api/account/currentuser"
      );
      const data = await response.json();

      expect(response.ok).toBe(true);
      expect(data.email).toContain("@");
      expect(data.role).toBeDefined();
    });

    it("returns brand data from mock handler", async () => {
      const response = await fetch(
        "https://bento-api.chromatics.ai/api/Brand/42"
      );
      const data = await response.json();

      expect(response.ok).toBe(true);
      expect(data.brandId).toBe(42);
    });

    it("allows per-test handler overrides", async () => {
      // Override the current user endpoint to return an error
      server.use(
        http.get(
          "https://bento-api.chromatics.ai/api/account/currentuser",
          () => {
            return HttpResponse.json(
              { message: "Unauthorized" },
              { status: 401 }
            );
          }
        )
      );

      const response = await fetch(
        "https://bento-api.chromatics.ai/api/account/currentuser"
      );

      expect(response.status).toBe(401);
    });

    it("resets overrides between tests (this should succeed)", async () => {
      // This test runs after the override above - handlers should be reset
      const response = await fetch(
        "https://bento-api.chromatics.ai/api/account/currentuser"
      );

      expect(response.ok).toBe(true);
    });

    it("returns pagination headers for list endpoints", async () => {
      const response = await fetch(
        "https://bento-api.chromatics.ai/api/Brand?PageSize=10"
      );
      const paginationHeader = response.headers.get("pagination");

      expect(paginationHeader).not.toBeNull();
      const pagination = JSON.parse(paginationHeader!);
      expect(pagination.currentPage).toBe(1);
      expect(pagination.totalItems).toBeGreaterThan(0);
    });
  });

  describe("Next.js Mocks", () => {
    it("has useRouter mocked globally", async () => {
      const { useRouter } = await import("next/navigation");
      const router = useRouter();

      expect(router.push).toBeDefined();
      expect(typeof router.push).toBe("function");
    });

    it("has toast mocked globally", async () => {
      const { toast } = await import("sonner");

      toast.success("test");
      expect(toast.success).toHaveBeenCalledWith("test");
    });
  });
});
