import { BRAND } from "@/constants/brand";
import { UsersContainer } from "@/features/users/components/users-container";
import { Metadata } from "next";

export const metadata: Metadata = {
  title: `Users | Admin | ${BRAND.name}`,
  description: "Manage platform users and permissions.",
};

export default function AdminUsersPage() {
  return <UsersContainer />;
}