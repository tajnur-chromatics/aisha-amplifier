import { redirect } from "next/navigation";

export default async function DataCollectionLogsPage({ params }: { params: Promise<{ userId: string }> }) {
  const { userId } = await params;
  redirect(`/admin/users/${userId}?tab=data-collection-logs`);
}
