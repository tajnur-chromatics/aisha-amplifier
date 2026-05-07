import { redirect } from "next/navigation";

export default async function UserPagePreferencesPage({ params }: { params: Promise<{ userId: string }> }) {
  const { userId } = await params;
  redirect(`/admin/users/${userId}?tab=page-preferences`);
}
