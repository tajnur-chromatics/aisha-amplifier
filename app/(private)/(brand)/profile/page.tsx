import { BRAND } from "@/constants/brand";
import { ProfileContainer } from "@/features/profile/components/profile-container";
import { Metadata } from "next";

export const metadata: Metadata = {
  title: `Profile | ${BRAND.name}`,
  description: "Manage your profile and account settings",
};

export default function ProfilePage() {
  return <ProfileContainer />;
}