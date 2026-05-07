"use client";

import { Menu } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import AishaLogoLong from "@/assets/logos/aisha-logo-long";
import { SmartAuthButton } from "@/components/auth/smart-auth-button";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet";

export function PublicNavbar() {
  const [isOpen, setIsOpen] = useState(false);
  const pathname = usePathname();

  const isActive = (href: string) => {
    // Exact match for regular links
    if (href === pathname) return true;
    // Home page check
    if (href === "/" && pathname === "/") return true;
    // For hash links, check if on home page
    if (href.startsWith("#") && pathname === "/") return false; // Don't highlight hash links by default
    return false;
  };

  useEffect(() => {
    setIsOpen(false);
  }, [pathname]);

  const navItems = [
    { href: "/", label: "Home" },
    { href: "/#features", label: "Features" },
    { href: "/#integration", label: "Integration" },
    { href: "/contact", label: "Contact" },
  ];

  const linkClasses = (href: string) =>
    `text-[16px] transition-colors duration-200 ${
      isActive(href) ? "text-[#F9432B] font-medium" : "text-[#252528] hover:text-[#F9432B]"
    }`;

  return (
    <div className="fixed top-0 left-0 right-0 bg-[#FEFEFB] z-50">
      <header className="w-full flex h-16 items-center gap-4 px-4 md:px-6 container mx-auto">
        {/* Desktop Navigation */}
        <nav className="hidden w-full flex-col gap-6 text-lg font-medium md:flex md:flex-row md:items-center md:justify-between md:gap-5 md:text-sm lg:gap-6">
          <div className="flex items-center gap-6 lg:gap-10">
            <div>
              <Link href="/" className="flex items-center gap-2 text-lg font-semibold md:text-base">
                <AishaLogoLong className="h-12 text-black" />
              </Link>
            </div>
            <div className="flex items-center gap-5 md:gap-6 lg:gap-8 mx-auto">
              {navItems.map((item) => (
                <Link key={item.href} href={item.href} className={linkClasses(item.href)}>
                  {item.label}
                </Link>
              ))}
            </div>
          </div>
          <div className="flex items-center gap-4">
            <SmartAuthButton variant="login" className="w-full bg-[#F9432B] text-white hover:bg-[#d7372b]" />
          </div>
        </nav>

        {/* Mobile Navigation */}
        <div className="flex items-center justify-between w-full md:hidden">
          <div>
            <Link href="/" className="flex items-center gap-2 text-lg font-semibold md:text-base">
              <AishaLogoLong className="h-12 text-black" />
            </Link>
          </div>
          <div className="flex items-center gap-2">
            <Sheet open={isOpen} onOpenChange={setIsOpen}>
              <SheetTrigger asChild className=" text-black border border-black/60">
                <Button
                  variant="outline"
                  size="icon"
                  className="shrink-0 hover:text-black"
                  onClick={() => setIsOpen(true)}
                >
                  <Menu className="h-5 w-5" />
                  <span className="sr-only">Toggle navigation menu</span>
                </Button>
              </SheetTrigger>
              <SheetContent
                side="left"
                title="Mobile Navigation Menu"
                className="p-6 bg-[#FFEEE7] [&>button]:text-black [&>button]:border-black/60 [&>button]:cursor-pointer"
              >
                <SheetTitle className="sr-only">menu</SheetTitle>
                <nav className="flex flex-col gap-6 text-lg font-medium pt-6">
                  <Link
                    href="/"
                    onClick={() => setIsOpen(false)}
                    className="flex items-center gap-2 text-lg font-semibold mb-4"
                  >
                    <div>
                      <AishaLogoLong className="h-12 text-black" />
                    </div>
                  </Link>
                  {navItems.map((item) => (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={() => setIsOpen(false)}
                      className={linkClasses(item.href)}
                    >
                      {item.label}
                    </Link>
                  ))}
                  <div className="mt-6 pt-6 border-t">
                    <SmartAuthButton
                      variant="login"
                      className="w-full bg-[#F9432B] text-white hover:bg-[#d7372b]"
                      onClick={() => setIsOpen(false)}
                    />
                  </div>
                </nav>
              </SheetContent>
            </Sheet>
          </div>
        </div>
      </header>
    </div>
  );
}
