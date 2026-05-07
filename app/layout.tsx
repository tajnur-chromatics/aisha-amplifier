import type { Metadata } from "next";
import NextTopLoader from "nextjs-toploader";
import { CspViolationReporter } from "@/components/dev/csp-violation-reporter";
import { OfflineProvider } from "@/components/providers/offline-provider";
import QueryProvider from "@/components/providers/query-provider";
import { ThemeProvider } from "@/components/providers/theme-provider";
import { VersionProvider } from "@/components/providers/version-provider";
import { Toaster } from "@/components/ui/sonner";
import { BRAND } from "@/constants/brand";
import { AuthProvider } from "@/context/auth/auth-context";
import { BrandProvider } from "@/context/brand-context";
import { QuickChatProvider } from "@/context/quick-chat-context";
import { urbanist } from "@/lib/fonts";
import "./globals.css";

export const metadata: Metadata = {
  title: BRAND.name,
  description: BRAND.description,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={`${urbanist.variable} antialiased flex flex-col min-h-screen font-sans`}>
        <QueryProvider>
          <NextTopLoader
            color="#2299DD"
            initialPosition={0.08}
            crawlSpeed={200}
            height={3}
            crawl={true}
            showSpinner={true}
            easing="ease"
            speed={200}
            shadow="0 0 10px #2299DD,0 0 5px #2299DD"
          />
          <ThemeProvider attribute="class" defaultTheme="light" disableTransitionOnChange>
            <OfflineProvider>
              <VersionProvider>
                <AuthProvider>
                  <BrandProvider>
                    <QuickChatProvider>
                      <main className="flex-grow">{children}</main>
                      <Toaster />
                      <CspViolationReporter />
                    </QuickChatProvider>
                  </BrandProvider>
                </AuthProvider>
              </VersionProvider>
            </OfflineProvider>
          </ThemeProvider>
        </QueryProvider>
      </body>
    </html>
  );
}
