import { cn } from "@/lib/utils";

interface BrandSettingsLayoutProps {
  sidebar: React.ReactNode;
  content: React.ReactNode;
  className?: string;
}

export default function BrandSettingsLayout({ sidebar, content, className }: BrandSettingsLayoutProps) {
  return (
    <div className={cn("grid grid-cols-1 xl:grid-cols-[350px_1fr] gap-4 w-full", className)}>
      {/* Sidebar */}
      <aside className="w-full xl:sticky xl:top-22 xl:self-start">{sidebar}</aside>

      {/* Content Panel */}
      <main className="w-full min-w-0">{content}</main>
    </div>
  );
}
