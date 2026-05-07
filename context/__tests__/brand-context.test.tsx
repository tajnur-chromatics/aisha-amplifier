/**
 * Brand Context Tests
 *
 * Why this matters:
 * - Brand selection drives the entire app. Every API call, every
 *   component, every route depends on the selected brand. If brand
 *   state goes stale or out of sync with the URL, users see data
 *   from the wrong brand - posts, analytics, conversations, all wrong.
 * - The context is read-only: URL is the single source of truth.
 *   extractBrandIdFromPath parses brand ID from URLs. If the regex
 *   breaks, no brand loads and the app shows empty state everywhere.
 * - isBrandReady gates rendering of brand-specific content. If it returns
 *   true too early (before brand data is loaded) or false forever (stuck
 *   loading), users either see crashes or infinite spinners.
 */
import { act, renderHook } from "@testing-library/react";
import React from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";

// Mock next/navigation - context only uses usePathname (read-only)
const mockPathname = vi.fn(() => "/brands/42/overview");

vi.mock("next/navigation", () => ({
  usePathname: () => mockPathname(),
}));

// Mock React Query
const mockUseQuery = vi.fn();
vi.mock("@tanstack/react-query", () => ({
  useQuery: (options: Record<string, unknown>) => mockUseQuery(options),
  QueryClientProvider: ({ children }: { children: React.ReactNode }) => children,
}));

// Mock brand service
vi.mock("@/features/brand/services/brand.service", () => ({
  getBrandById: vi.fn(),
  getBrands: vi.fn(),
}));

// Mock auth context - BrandProvider guards queries behind isAuthenticated
vi.mock("@/context/auth/auth-context", () => ({
  useAuth: () => ({ isAuthenticated: true }),
}));

// Let the real extractBrandIdFromPath run so tests break if the regex changes
vi.mock("@/utils/brand-url", async (importOriginal) => importOriginal());

// Mock useBrands - returns empty list by default, tests can override via mockUseBrands
const mockUseBrands = vi.fn<() => { data: Brand[] | undefined; isLoading: boolean }>(() => ({
  data: undefined,
  isLoading: false,
}));
vi.mock("@/features/brand/hooks/use-brands", () => ({
  useBrands: () => mockUseBrands(),
}));

import type { Brand } from "@/features/brand/types";
import { BrandProvider, useBrandContext } from "../brand-context";

function createBrand(overrides: Partial<Brand> = {}): Brand {
  return {
    brandId: 42,
    name: "Test Brand",
    categories: "Technology",
    description: "A test brand",
    logoUrl: "",
    bannerMediaUrls: "",
    websites: "",
    targetAudience: "",
    autonomyType: 0,
    maxDailyPosts: 5,
    brandVoice: "",
    creativityRange: 50,
    riskSensitivity: 50,
    sensitiveTopics: "",
    forbiddenTopics: "",
    detectOffensiveLanguage: false,
    detectViolence: false,
    detectHateSpeech: false,
    detectMisinformation: false,
    detectPoliticalBias: false,
    detectSensitivePersonalInfo: false,
    isActive: true,
    ...overrides,
  } as Brand;
}

function wrapper({ children }: { children: React.ReactNode }) {
  return <BrandProvider>{children}</BrandProvider>;
}

describe("BrandContext", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockPathname.mockReturnValue("/brands/42/overview");
    mockUseBrands.mockReturnValue({ data: undefined, isLoading: false });
    mockUseQuery.mockReturnValue({
      data: undefined,
      isLoading: false,
    });
  });

  describe("useBrandContext outside provider", () => {
    it("throws when used outside BrandProvider", () => {
      const consoleSpy = vi.spyOn(console, "error").mockImplementation(() => {});

      expect(() => {
        renderHook(() => useBrandContext());
      }).toThrow("useBrandContext must be used within a BrandProvider");

      consoleSpy.mockRestore();
    });
  });

  describe("brandIdFromUrl", () => {
    it("exposes brandIdFromUrl derived from pathname", () => {
      mockPathname.mockReturnValue("/brands/42/overview");

      const { result } = renderHook(() => useBrandContext(), { wrapper });

      expect(result.current.brandIdFromUrl).toBe(42);
    });

    it("returns null for non-brand routes", () => {
      mockPathname.mockReturnValue("/dashboard");

      const { result } = renderHook(() => useBrandContext(), { wrapper });

      expect(result.current.brandIdFromUrl).toBeNull();
    });

    it("extracts brand ID from deeply nested routes", () => {
      mockPathname.mockReturnValue("/brands/123/settings/notifications");

      const { result } = renderHook(() => useBrandContext(), { wrapper });

      expect(result.current.brandIdFromUrl).toBe(123);
    });
  });

  describe("initial state", () => {
    it("starts with null selectedBrand", () => {
      const { result } = renderHook(() => useBrandContext(), { wrapper });

      expect(result.current.selectedBrand).toBeNull();
    });

    it("enables query when URL has brand ID", () => {
      mockPathname.mockReturnValue("/brands/42/overview");

      renderHook(() => useBrandContext(), { wrapper });

      expect(mockUseQuery).toHaveBeenCalledWith(
        expect.objectContaining({
          queryKey: ["brand", 42],
          enabled: true,
        }),
      );
    });

    it("does not enable query when URL has no brand ID", () => {
      mockPathname.mockReturnValue("/admin/dashboard");

      renderHook(() => useBrandContext(), { wrapper });

      expect(mockUseQuery).toHaveBeenCalledWith(
        expect.objectContaining({
          enabled: false,
        }),
      );
    });
  });

  describe("brand resolution", () => {
    it("prefers brand from cached list over individual fetch", () => {
      const brand = createBrand({ brandId: 42 });
      mockUseBrands.mockReturnValue({ data: [brand], isLoading: false });
      mockUseQuery.mockReturnValue({ data: undefined, isLoading: false });

      const { result } = renderHook(() => useBrandContext(), { wrapper });

      expect(result.current.selectedBrand?.brandId).toBe(42);
      // Fallback query should be disabled since brandFromList is available
      expect(mockUseQuery).toHaveBeenCalledWith(
        expect.objectContaining({
          enabled: false,
        }),
      );
    });

    it("falls back to individual fetch when brands list is not loaded", async () => {
      const brand = createBrand({ brandId: 42 });
      mockUseBrands.mockReturnValue({ data: undefined, isLoading: true });
      mockUseQuery.mockReturnValue({ data: brand, isLoading: false });

      const { result } = renderHook(() => useBrandContext(), { wrapper });

      await act(async () => {});

      expect(result.current.selectedBrand?.brandId).toBe(42);
      expect(mockUseQuery).toHaveBeenCalledWith(
        expect.objectContaining({
          queryKey: ["brand", 42],
          enabled: true,
        }),
      );
    });
  });

  describe("brand sync from URL", () => {
    it("sets selectedBrand when query returns brand data", async () => {
      const brand = createBrand({ brandId: 42 });
      mockUseQuery.mockReturnValue({
        data: brand,
        isLoading: false,
      });

      const { result } = renderHook(() => useBrandContext(), { wrapper });

      await act(async () => {});

      expect(result.current.selectedBrand?.brandId).toBe(42);
    });

    it("clears selectedBrand when navigating away from brand routes", async () => {
      const brand = createBrand({ brandId: 42 });
      mockUseQuery.mockReturnValue({ data: brand, isLoading: false });

      const { result, rerender } = renderHook(() => useBrandContext(), { wrapper });

      await act(async () => {});
      expect(result.current.selectedBrand).not.toBeNull();

      // Navigate away from brand routes
      mockPathname.mockReturnValue("/admin/dashboard");
      mockUseQuery.mockReturnValue({ data: undefined, isLoading: false });

      rerender();
      await act(async () => {});

      expect(result.current.selectedBrand).toBeNull();
    });
  });

  describe("isBrandReady", () => {
    it("returns false when no brand is selected", () => {
      mockUseQuery.mockReturnValue({ data: undefined, isLoading: false });

      const { result } = renderHook(() => useBrandContext(), { wrapper });

      expect(result.current.isBrandReady).toBe(false);
    });

    it("returns false while loading", () => {
      mockUseQuery.mockReturnValue({ data: undefined, isLoading: true });

      const { result } = renderHook(() => useBrandContext(), { wrapper });

      expect(result.current.isBrandReady).toBe(false);
    });

    it("returns false when selected brand ID does not match URL brand ID", async () => {
      // URL says brand 42, but query returned brand 99
      const brand = createBrand({ brandId: 99 });
      mockUseQuery.mockReturnValue({ data: brand, isLoading: false });

      const { result } = renderHook(() => useBrandContext(), { wrapper });

      await act(async () => {});

      expect(result.current.isBrandReady).toBe(false);
    });

    it("returns true when selected brand matches URL and not loading", async () => {
      const brand = createBrand({ brandId: 42 });
      mockPathname.mockReturnValue("/brands/42/overview");
      mockUseQuery.mockReturnValue({ data: brand, isLoading: false });

      const { result } = renderHook(() => useBrandContext(), { wrapper });

      await act(async () => {});

      expect(result.current.isBrandReady).toBe(true);
    });
  });

  describe("extractBrandIdFromPath (tested via context behavior)", () => {
    it("extracts brand ID from nested brand route", () => {
      mockPathname.mockReturnValue("/brands/123/settings/notifications");
      mockUseQuery.mockReturnValue({ data: undefined, isLoading: false });

      renderHook(() => useBrandContext(), { wrapper });

      expect(mockUseQuery).toHaveBeenCalledWith(
        expect.objectContaining({
          queryKey: ["brand", 123],
        }),
      );
    });

    it("returns null for non-brand paths (disables query)", () => {
      mockPathname.mockReturnValue("/settings/profile");
      mockUseQuery.mockReturnValue({ data: undefined, isLoading: false });

      renderHook(() => useBrandContext(), { wrapper });

      expect(mockUseQuery).toHaveBeenCalledWith(
        expect.objectContaining({
          enabled: false,
        }),
      );
    });
  });
});
