import type { MetadataRoute } from "next";
import { BRAND } from "@/constants/brand";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: BRAND.manifest.name,
    short_name: BRAND.manifest.shortName,
    description: BRAND.manifest.description,
    start_url: "/",
    display: "standalone",
    background_color: BRAND.manifest.backgroundColor,
    theme_color: BRAND.manifest.themeColor,
    icons: [
      {
        src: "/favicon.ico",
        sizes: "any",
        type: "image/x-icon",
      },
      {
        src: BRAND.manifest.logoSrc,
        sizes: "any",
        type: "image/svg+xml",
        purpose: "any",
      },
    ],
  };
}
