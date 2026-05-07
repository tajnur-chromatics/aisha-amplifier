
import { BRAND } from "@/constants/brand";
import { UserContainer } from "@/features/users/components/user-container";
import { Metadata } from "next";

export const metadata: Metadata = {
  title: `User | ${BRAND.name}`,
  description: "Manage your user.",
};

export default function UserPage() {
  return <UserContainer />;
}