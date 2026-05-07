import { cn } from "@/lib/utils";

interface OnboardingLayoutProps {
  sidebar: React.ReactNode;
  content: React.ReactNode;
  className?: string;
}

export default function OnboardingLayout({
  sidebar,
  content,
  className,
}: OnboardingLayoutProps) {
  return (
    <div
      className={cn(
        "grid grid-cols-1 lg:grid-cols-[350px_1fr] gap-4 w-full",
        className
      )}
    >
      {/* Sidebar */}
      <aside className="w-full lg:sticky lg:top-4 lg:self-start">
        {sidebar}
      </aside>

      {/* Content Panel */}
      <main className="w-full">{content}</main>
    </div>
  );
}
