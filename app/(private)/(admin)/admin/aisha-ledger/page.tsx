import { Metadata } from "next";
import { BRAND } from "@/constants/brand";
import { AishaLedgerContainer } from "@/features/aisha-ledger/components/aisha-ledger-container";

export const metadata: Metadata = {
  title: `Aisha Ledger | Admin | ${BRAND.name}`,
  description: "View and manage Aisha credit ledger entries across users.",
};

export default function AishaLedgerPage() {
  return <AishaLedgerContainer />;
}
