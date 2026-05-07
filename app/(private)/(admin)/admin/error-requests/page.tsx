import { Metadata } from "next";
import { BRAND } from "@/constants/brand";
import { ErrorRequestsContainer } from "@/features/users/components/error-requests-container";

export const metadata: Metadata = {
  title: `Error Requests | Admin | ${BRAND.name}`,
  description: "Monitor and manage failed advanced content generation requests.",
};

export default function ErrorRequestsPage() {
  return <ErrorRequestsContainer />;
}
