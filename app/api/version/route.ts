import { type NextRequest, NextResponse } from "next/server";

import { BUILD_ID } from "@/lib/build-id";

const WINDOW_MS = 60 * 1000; // 1 minute
const MAX_REQUESTS = 10;
const hits = new Map<string, { count: number; resetAt: number }>();
let lastPurge = Date.now();

function isRateLimited(ip: string): boolean {
  const now = Date.now();

  // Purge stale entries every hour, lazily on request
  if (now - lastPurge > 60 * 60 * 1000) {
    lastPurge = now;
    for (const [key, entry] of hits) {
      if (now > entry.resetAt) hits.delete(key);
    }
  }

  const entry = hits.get(ip);

  if (!entry || now > entry.resetAt) {
    hits.set(ip, { count: 1, resetAt: now + WINDOW_MS });
    return false;
  }

  entry.count++;
  return entry.count > MAX_REQUESTS;
}

export async function GET(request: NextRequest) {
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";

  if (isRateLimited(ip)) {
    return NextResponse.json({ error: "Too many requests" }, { status: 429 });
  }

  return NextResponse.json(
    { buildId: BUILD_ID },
    {
      headers: {
        "Cache-Control": "no-store, no-cache, must-revalidate",
      },
    },
  );
}
