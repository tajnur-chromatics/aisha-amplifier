import Link from "next/link";
import { ReactNode } from "react";
import AishaLogoLong from "@/assets/logos/aisha-logo-long";
import { AuthMarketingSection } from "@/components/auth/auth-marketing-section";

interface AuthLayoutProps {
  children: ReactNode;
}

export default function AuthLayout({ children }: AuthLayoutProps) {
  return (
    <main className="min-h-screen flex" data-testid="auth-layout">
      {/* Left Marketing Section */}
      <AuthMarketingSection />

      {/* Right Auth Section - uses global gradient system in light mode, custom gradient in dark mode */}
      <div className="w-full md:w-1/2 flex flex-col relative">
        {/* Auth Forms Container */}
        <div className="flex-1 flex items-center justify-center">
          <div className="w-full max-w-3xl m-4">
            <header className="" data-testid="auth-header">
              <Link href="/" className="flex items-center space-x-1">
                <AishaLogoLong className="h-12" />
              </Link>
            </header>
            {children}
          </div>
        </div>
      </div>
    </main>
  );
}
