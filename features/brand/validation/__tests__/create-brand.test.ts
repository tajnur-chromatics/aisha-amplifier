/**
 * Create Brand Schema Tests
 *
 * Why this matters:
 * - The .refine() conditional logic: when category is "Others", customCategory
 *   becomes required. If this breaks, users select "Others" and submit with
 *   no custom category - the backend gets an empty string and either crashes
 *   or creates a brand with no category.
 */
import { createBrandSchema } from "../create-brand.schema";

describe("createBrandSchema", () => {
  it("accepts valid brand with standard category", () => {
    const result = createBrandSchema.safeParse({
      brandName: "My Brand",
      selectedCategory: "Technology",
      customCategory: "",
      description: "A tech brand",
    });
    expect(result.success).toBe(true);
  });

  it("requires brand name", () => {
    const result = createBrandSchema.safeParse({
      brandName: "",
      selectedCategory: "Technology",
      customCategory: "",
      description: "",
    });
    expect(result.success).toBe(false);
  });

  it("accepts Others category when customCategory is provided", () => {
    const result = createBrandSchema.safeParse({
      brandName: "My Brand",
      selectedCategory: "Others",
      customCategory: "Artisanal Coffee",
      description: "",
    });
    expect(result.success).toBe(true);
  });

  it("rejects Others category when customCategory is empty", () => {
    const result = createBrandSchema.safeParse({
      brandName: "My Brand",
      selectedCategory: "Others",
      customCategory: "",
      description: "",
    });
    expect(result.success).toBe(false);
    if (!result.success) {
      const customCategoryError = result.error.issues.find((i) => i.path.includes("customCategory"));
      expect(customCategoryError?.message).toBe("Please enter your category name");
    }
  });

  it("rejects Others category when customCategory is only whitespace", () => {
    const result = createBrandSchema.safeParse({
      brandName: "My Brand",
      selectedCategory: "Others",
      customCategory: "   ",
      description: "",
    });
    expect(result.success).toBe(false);
  });

  it("allows null selectedCategory", () => {
    const result = createBrandSchema.safeParse({
      brandName: "My Brand",
      selectedCategory: null,
      customCategory: "",
      description: "",
    });
    expect(result.success).toBe(true);
  });
});
