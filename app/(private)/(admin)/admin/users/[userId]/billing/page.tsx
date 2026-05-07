import { redirect } from "next/navigation";

export default async function UserBillingPage({ params }: { params: Promise<{ userId: string }> }) {
  const { userId } = await params;
  redirect(`/admin/users/${userId}?tab=billing`);
}
