import { ScrollToTopButton } from "@/components/common/scroll-to-top-button";
import PublicFooter from "@/components/layout/public-footer";
import { PublicNavbar } from "@/components/layout/public-navbar";

export default function PublicLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-col min-h-screen">
      <PublicNavbar />
      <main className="flex-grow flex flex-col items-center justify-center w-full pt-16">
        <div className="w-full mx-auto">{children}</div>
        <ScrollToTopButton/>
      </main>
      <PublicFooter />
    </div>
  );
}

