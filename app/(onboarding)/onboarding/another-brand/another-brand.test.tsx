import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";

const mockNavigateWithTransition = vi.fn();
const mockResetFlow = vi.fn();

let mockBrandId: number | null = 42;

vi.mock("@/context/brand-setup-context", () => ({
  JUST_COMPLETED_KEY: "onboarding_just_completed",
  ONBOARDING_ACTIVE_KEY: "onboarding_active",
  useBrandSetup: () => ({
    resetFlow: mockResetFlow,
    brandId: mockBrandId,
  }),
}));

vi.mock("@/context/brand-setup-transition-context", () => ({
  useBrandSetupTransition: () => ({
    navigateWithTransition: mockNavigateWithTransition,
  }),
}));

import OnboardingAnotherBrandPage from "./page";

describe("OnboardingAnotherBrandPage", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    localStorage.clear();
    sessionStorage.clear();
    mockBrandId = 42;
  });

  it("renders both option cards", () => {
    render(<OnboardingAnotherBrandPage />);

    expect(screen.getByText("Add Another Brand")).toBeInTheDocument();
    expect(screen.getByText("I'm Done For Now")).toBeInTheDocument();
  });

  describe("Add Another Brand", () => {
    it("calls resetFlow before navigating to new-brand flow", async () => {
      const user = userEvent.setup();
      render(<OnboardingAnotherBrandPage />);

      await user.click(screen.getByTestId("add-brand"));

      expect(mockResetFlow).toHaveBeenCalled();
      expect(mockNavigateWithTransition).toHaveBeenCalledWith("/new-brand/brand");
    });

    it("does not set onboarding_completed_steps in localStorage", async () => {
      const user = userEvent.setup();
      render(<OnboardingAnotherBrandPage />);

      await user.click(screen.getByTestId("add-brand"));

      expect(localStorage.getItem("onboarding_completed_steps")).toBeNull();
    });
  });

  describe("I'm Done For Now", () => {
    it("captures brandId before resetFlow and navigates to brand overview", async () => {
      const user = userEvent.setup();
      render(<OnboardingAnotherBrandPage />);

      await user.click(screen.getByTestId("done"));

      expect(mockResetFlow).toHaveBeenCalled();
      expect(sessionStorage.getItem("onboarding_just_completed")).toBe("true");
      expect(mockNavigateWithTransition).toHaveBeenCalledWith("/brands/42/overview");
    });

    it("clears onboarding_active flag from sessionStorage", async () => {
      sessionStorage.setItem("onboarding_active", "true");
      const user = userEvent.setup();
      render(<OnboardingAnotherBrandPage />);

      await user.click(screen.getByTestId("done"));

      expect(sessionStorage.getItem("onboarding_active")).toBeNull();
    });

    it("sets JUST_COMPLETED_KEY in sessionStorage", async () => {
      const user = userEvent.setup();
      render(<OnboardingAnotherBrandPage />);

      await user.click(screen.getByTestId("done"));

      expect(sessionStorage.getItem("onboarding_just_completed")).toBe("true");
    });
  });
});
