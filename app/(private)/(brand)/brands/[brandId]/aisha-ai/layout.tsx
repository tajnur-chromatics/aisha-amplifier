import { PageSelectorProvider } from "@/features/content-assistant/context/page-selector-context";

export default function ContentAssistantLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <PageSelectorProvider>{children}</PageSelectorProvider>;
}
