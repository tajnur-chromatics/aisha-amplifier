import crypto from "crypto";
import { writeFileSync } from "fs";
import type { NextConfig } from "next";

const buildId = crypto.randomUUID();
const isBuilding = process.argv.includes("build");

if (isBuilding) {
  writeFileSync(
    new URL("./lib/build-id.ts", import.meta.url),
    `// Auto-generated at build time - do not edit\nexport const BUILD_ID = "${buildId}";\n`,
  );
}

const nextConfig: NextConfig = {
  reactStrictMode: true,
  output: "standalone",
  generateBuildId: () => buildId,
  async rewrites() {
    return [
      {
        source: "/ingest/static/:path*",
        destination: "https://us-assets.i.posthog.com/static/:path*",
      },
      {
        source: "/ingest/array/:path*",
        destination: "https://us-assets.i.posthog.com/array/:path*",
      },
      {
        source: "/ingest/:path*",
        destination: "https://us.i.posthog.com/:path*",
      },
    ];
  },
  skipTrailingSlashRedirect: true,
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: [
          {
            key: "X-Frame-Options",
            value: "DENY",
          },
          {
            key: "X-Content-Type-Options",
            value: "nosniff",
          },
          {
            key: "Referrer-Policy",
            value: "strict-origin-when-cross-origin",
          },
          {
            key: "X-DNS-Prefetch-Control",
            value: "on",
          },
          {
            key: "Strict-Transport-Security",
            value: "max-age=63072000; includeSubDomains; preload",
          },
          {
            key: "Permissions-Policy",
            value: "camera=(), microphone=(), geolocation=()",
          },
          {
            key: "Content-Security-Policy",
            value: [
              "default-src 'self'",
              "script-src 'self' 'unsafe-inline' 'unsafe-eval' https://connect.facebook.net",
              "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
              // https: added to allow AI generation output images from external CDNs (e.g. SeeDream) whose domains are not known at build time
              "img-src 'self' data: blob: https: https://res.cloudinary.com https://*.cdninstagram.com https://*.fbcdn.net https://*.tiktokcdn.com https://*.tiktokcdn-us.com https://graph.facebook.com https://api.dicebear.com https://*.fbsbx.com",
              "font-src 'self' data: https://fonts.googleapis.com https://fonts.gstatic.com",
              "connect-src 'self' https://bento-api.chromatics.ai https://bento-dev-api.chromatics.ai https://res.cloudinary.com https://api.cloudinary.com https://*.sentry.io https://www.facebook.com https://web.facebook.com https://graph.facebook.com wss: ws:",
              // https: added to allow AI generation output videos from external CDNs (e.g. SeeDream) whose domains are not known at build time
              "media-src 'self' blob: https: https://res.cloudinary.com https://*.fbcdn.net https://*.cdninstagram.com https://*.tiktokcdn.com https://*.tiktokcdn-us.com",
              "frame-src 'self' https://www.facebook.com https://web.facebook.com https://www.instagram.com https://www.tiktok.com",
              "object-src 'none'",
              "base-uri 'self'",
              "form-action 'self'",
            ].join("; "),
          },
        ],
      },
    ];
  },
  compiler: {
    removeConsole:
      process.env.NODE_ENV === "production"
        ? { exclude: ["error", "warn"] }
        : false,
  },
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "res.cloudinary.com",
      },
      {
        protocol: "https",
        hostname: "**.cdninstagram.com",
      },
      {
        protocol: "https",
        hostname: "**.fbcdn.net",
      },
      {
        protocol: "https",
        hostname: "**.tiktokcdn.com",
      },
      {
        protocol: "https",
        hostname: "**.tiktokcdn-us.com",
      },
      {
        protocol: "https",
        hostname: "graph.facebook.com",
      },
    ],
  },
};

export default nextConfig;
