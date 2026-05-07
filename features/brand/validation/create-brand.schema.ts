import { z } from "zod";
import { BRAND_CATEGORIES } from "@/features/brand/utils/constants/brands.constants";

export const createBrandSchema = z
  .object({
    brandName: z.string().min(1, "Brand name is required"),
    selectedCategory: z
      .enum(BRAND_CATEGORIES as unknown as [string, ...string[]]).nullable(),
    customCategory: z.string(),
    description: z.string(),
  })
  .refine(
    (data) => {
      if (data.selectedCategory === "Others") {
        return data.customCategory.trim().length > 0;
      }
      return true;
    },
    { message: "Please enter your category name", path: ["customCategory"] },
  );

export type CreateBrandFormValues = z.infer<typeof createBrandSchema>;
