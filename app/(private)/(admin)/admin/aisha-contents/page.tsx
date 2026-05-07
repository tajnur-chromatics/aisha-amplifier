import { Metadata } from "next";
import { BRAND } from "@/constants/brand";
import { AishaContentsContainer } from "@/features/users/components/aisha-contents-container";

export const metadata: Metadata = {
  title: `${BRAND.aiName} Contents | Admin | ${BRAND.name}`,
  description: "Monitor and manage AI-generated content across all users.",
};

export default function AishaContentsPage() {
  return <AishaContentsContainer />;
}
