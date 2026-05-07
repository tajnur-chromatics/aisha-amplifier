"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import React from "react";
import AishaLogoLong from "@/assets/logos/aisha-logo-long";

export default function PublicFooter() {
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

  const productLinks = [
    { label: "Home", href: "/" },
    { label: "Features", href: "/#features" },
    { label: "Integrations", href: "/#integration" },
    { label: "Request a Demo", href: "/contact" },
    { label: "Log in", href: "/login" },
  ];

  const resourceLinks = [
    { label: "Privacy Policy", href: "/privacy-policy" },
    { label: "Terms of Service", href: "/terms-and-condition" },
    { label: "Account Deletion & Data Removal", href: "/user/delete-app-data" },
  ];

  const linkClasses = (href: string) =>
    `text-[16px] transition-colors duration-200 ${
      isActive(href) ? "text-[#F9432B] font-medium" : "text-[#252528] hover:text-[#F9432B]"
    }`;

  return (
    <>
      <section className="w-full py-12 md:py-20 bg-[#FEFAF8]">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            <div className="col-span-2">
              <AishaLogoLong className="h-12 text-black" />
              <p className="mt-4 text-[#252528] text-[16px] max-w-[360px]">
                Aisha is an AI-driven social media workspace built to help teams plan, create, publish, analyze, and
                manage engagement — all from one intelligent dashboard.
              </p>
            </div>
            <div>
              <h3 className="font-medium text-[20px] text-[#F9432B]">Product</h3>
              <div className="grid gap-3 mt-5">
                {productLinks.map((link) => (
                  <Link key={link.href} href={link.href} className={linkClasses(link.href)}>
                    {link.label}
                  </Link>
                ))}
              </div>
            </div>
            <div>
              <h3 className="font-medium text-[20px] text-[#F9432B]">Resources</h3>
              <div className="grid gap-3 mt-5">
                {resourceLinks.map((link) => (
                  <Link key={link.href} href={link.href} className={linkClasses(link.href)}>
                    {link.label}
                  </Link>
                ))}
              </div>
            </div>
          </div>
          <p className="text-center md:text-left mt-5 text-[#F9432B]">
            © {new Date().getFullYear()} Aisha. All rights reserved.
          </p>
        </div>
      </section>
    </>
  );
}
