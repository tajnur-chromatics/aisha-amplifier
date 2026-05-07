/**
 * Validates required build-time environment variables before production build.
 * Runs automatically via `pnpm build`.
 *
 * Loads .env files in the same priority order as Next.js:
 * .env.local > .env.{NODE_ENV} > .env
 */

import { readFileSync, existsSync } from "node:fs";
import { resolve } from "node:path";

function loadEnvFile(filePath) {
  if (!existsSync(filePath)) return;
  const content = readFileSync(filePath, "utf-8");
  for (const line of content.split("\n")) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const eqIndex = trimmed.indexOf("=");
    if (eqIndex === -1) continue;
    const key = trimmed.slice(0, eqIndex).trim();
    const value = trimmed.slice(eqIndex + 1).trim();
    // Don't override existing env vars
    if (process.env[key] === undefined) {
      process.env[key] = value;
    }
  }
}

const root = resolve(import.meta.dirname, "..");
const nodeEnv = process.env.NODE_ENV || "production";

// Load in reverse priority (lowest first, higher won't override)
loadEnvFile(resolve(root, ".env"));
loadEnvFile(resolve(root, `.env.${nodeEnv}`));
loadEnvFile(resolve(root, ".env.local"));

const required = ["NEXT_PUBLIC_API_URL"];

const missing = required.filter((key) => !process.env[key]);

if (missing.length > 0) {
  console.error("\n\x1b[31m[env] Missing required environment variables:\x1b[0m\n");
  for (const key of missing) {
    console.error(`  - ${key}`);
  }
  console.error("\nSet these variables before building.\n");
  process.exit(1);
}
