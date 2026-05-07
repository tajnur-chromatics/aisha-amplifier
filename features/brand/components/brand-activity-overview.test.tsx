import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { clearNewBrandStorage } from "@/context/brand-setup-context";
import BrandActivityOverview from "./brand-activity-overview";

describe("BrandActivityOverview", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    localStorage.clear();
  });

  it("calls onCreateBrand when Create Brand button is clicked", async () => {
    const user = userEvent.setup();
    const onCreateBrand = vi.fn();

    render(<BrandActivityOverview onCreateBrand={onCreateBrand} onActivityButtonClick={vi.fn()} />);

    await user.click(screen.getByTestId("create-brand-button"));

    expect(onCreateBrand).toHaveBeenCalledOnce();
  });

  it("clearNewBrandStorage removes stale new-brand localStorage keys", () => {
    localStorage.setItem("new_brand_completed_steps", JSON.stringify([1, 2, 3]));
    localStorage.setItem("new_brand_brand_id", "99");
    localStorage.setItem("new_brand_current_path", "/new-brand/platform");

    clearNewBrandStorage();

    expect(localStorage.getItem("new_brand_completed_steps")).toBeNull();
    expect(localStorage.getItem("new_brand_brand_id")).toBeNull();
    expect(localStorage.getItem("new_brand_current_path")).toBeNull();
  });
});
