"use client";

import { Check, ChevronDown } from "lucide-react";
import Image from "next/image";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import FacebookLogo from "@/assets/logos/facebook";
import InstagramLogo from "@/assets/logos/instagram";
import TikTokLogo from "@/assets/logos/tiktok";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useBrandContext } from "@/context/brand-context";
import { useBrands } from "@/features/brand/hooks/use-brands";
import { useConnectedPages } from "@/features/brand/hooks/use-connected-pages";
import { Brand } from "@/features/brand/types";
import { cn } from "@/lib/utils";

export function BrandSwitcher() {
  const { selectedBrand, brandIdFromUrl } = useBrandContext();
  const { data: brands, isLoading } = useBrands({ PageSize: 100 });
  const { data: connectedPages } = useConnectedPages(brandIdFromUrl ?? undefined);
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const handleBrandSelect = (brand: Brand) => {
    // Stay on same sub-route, just swap the brand ID
    if (brandIdFromUrl) {
      // Strip conversation ID from aisha-ai routes - conversation belongs to the old brand
      const newPath = pathname
        .replace(`/brands/${brandIdFromUrl}`, `/brands/${brand.brandId}`)
        .replace(/\/aisha-ai\/\d+/, "/aisha-ai");
      const query = searchParams.toString();
      router.push(query ? `${newPath}?${query}` : newPath);
    } else {
      router.push(`/brands/${brand.brandId}/overview`);
    }
  };

  // Determine connected platforms
  const allConnectedPages = connectedPages?.flatMap((token) => token.connectedPages);
  const isTikTokConnected = allConnectedPages?.some((page) => page.loginMethod?.toLowerCase() === "tiktok");
  const isFacebookConnected = allConnectedPages?.some((page) => page.loginMethod?.toLowerCase() === "meta");
  const isInstagramConnected = allConnectedPages?.some(
    (page) =>
      (page.instagramUserId && page.loginMethod?.toLowerCase() === "meta") ||
      page.loginMethod?.toLowerCase() === "instagram",
  );

  return (
    <div className="flex items-center gap-2">
      <DropdownMenu>
        <DropdownMenuTrigger asChild className="rounded-xl bg-white dark:bg-white/10 border-0">
          <Button variant="outline" className="flex items-center gap-2 px-3 py-2 h-10">
            {selectedBrand ? (
              <>
                {selectedBrand.logoUrl ? (
                  <Image
                    src={selectedBrand.logoUrl}
                    alt={selectedBrand.name}
                    width={24}
                    height={24}
                    className="w-6 h-6 rounded-full object-cover"
                  />
                ) : (
                  <div className="w-6 h-6 flex items-center justify-center text-xs font-medium">
                    {selectedBrand.name.charAt(0).toUpperCase()}
                  </div>
                )}
                <span className="max-w-[120px] truncate">{selectedBrand.name}</span>
              </>
            ) : (
              <span>Select Brand</span>
            )}
            <ChevronDown className="h-4 w-4 opacity-50" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="start" className="w-[200px]">
          {isLoading ? (
            <DropdownMenuItem disabled>Loading brands...</DropdownMenuItem>
          ) : brands && brands.length > 0 ? (
            brands.map((brand: Brand) => (
              <DropdownMenuItem
                key={brand.brandId}
                onClick={() => handleBrandSelect(brand)}
                className={cn(
                  "flex items-center gap-2 cursor-pointer",
                  brandIdFromUrl === brand.brandId && "bg-accent",
                )}
              >
                {brand.logoUrl ? (
                  <Image
                    src={brand.logoUrl}
                    alt={brand.name}
                    width={24}
                    height={24}
                    className="w-6 h-6 rounded-full object-cover"
                  />
                ) : (
                  <div className="w-6 h-6 rounded-full bg-primary/10 flex items-center justify-center text-xs font-medium">
                    {brand.name.charAt(0).toUpperCase()}
                  </div>
                )}
                <span className="flex-1 truncate">{brand.name}</span>
                {brandIdFromUrl === brand.brandId && <Check className="h-4 w-4" />}
              </DropdownMenuItem>
            ))
          ) : (
            <DropdownMenuItem disabled>No brands found</DropdownMenuItem>
          )}
        </DropdownMenuContent>
      </DropdownMenu>

      {/* Connected Platform Logos */}
      <div className="hidden lg:block">
        {brandIdFromUrl && (
          <div className="flex items-center">
            {isFacebookConnected && (
              <div className="w-10 h-10 bg-white dark:bg-white/10 p-0.5 rounded-full justify-center items-center flex shadow-sm">
                <FacebookLogo className="w-6 h-6" />
              </div>
            )}
            {isInstagramConnected && (
              <div
                className={cn(
                  "w-10 h-10 bg-white dark:bg-white/10 p-0.5 rounded-full justify-center items-center flex shadow-sm",
                  isFacebookConnected && "-ml-3",
                )}
              >
                <InstagramLogo className="w-6 h-6" />
              </div>
            )}
            {isTikTokConnected && (
              <div
                className={cn(
                  "w-10 h-10 bg-white dark:bg-white/10 p-0.5 rounded-full justify-center items-center flex shadow-sm",
                  (isFacebookConnected || isInstagramConnected) && "-ml-3",
                )}
              >
                <TikTokLogo className="w-6 h-6" />
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
