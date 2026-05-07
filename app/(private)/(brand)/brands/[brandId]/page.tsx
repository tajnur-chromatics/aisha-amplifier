import { redirect } from "next/navigation";

interface BrandDetailRouteProps {
  params: Promise<{ brandId: string }>;
}

export default async function BrandDetailRoute({
  params,
}: BrandDetailRouteProps) {
  const { brandId } = await params;
  redirect(`/brands/${brandId}/overview`);
}
