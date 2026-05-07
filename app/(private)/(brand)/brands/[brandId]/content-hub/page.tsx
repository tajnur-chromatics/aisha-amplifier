import { redirect } from "next/navigation";

export default async function ContentHubPage({
  params,
}: {
  params: Promise<{ brandId: string }>;
}) {
  const { brandId } = await params;
  redirect(`/brands/${brandId}/content-hub/feed`);
}
