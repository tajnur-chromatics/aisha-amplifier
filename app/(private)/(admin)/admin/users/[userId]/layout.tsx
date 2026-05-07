"use client";

import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { useParams, usePathname } from "next/navigation";
import { type ReactNode, useLayoutEffect, useRef } from "react";
import { UserDetailTabNav } from "@/features/users/components/user-detail-tab-nav";
import { UserIdentityHeader } from "@/features/users/components/user-identity-header";
import { UserStatusStrip } from "@/features/users/components/user-status-strip";

export default function UserDetailLayout({ children }: { children: ReactNode }) {
  const params = useParams();
  const pathname = usePathname();
  const userId = Number(params?.userId);
  const isValidUserId = Number.isInteger(userId) && userId > 0;
  const heroAnchorRef = useRef<HTMLDivElement | null>(null);

  useLayoutEffect(() => {
    if (!isValidUserId) return;

    const run = () => {
      const anchor = heroAnchorRef.current;
      if (!anchor) return;

      const header = document.querySelector(".private-header");
      const headerHeight = header instanceof HTMLElement ? header.offsetHeight : 0;
      const top = window.scrollY + anchor.getBoundingClientRect().top - headerHeight - 12;

      window.scrollTo({ top: Math.max(top, 0), behavior: "auto" });
    };

    const firstFrame = window.requestAnimationFrame(run);

    return () => window.cancelAnimationFrame(firstFrame);
  }, [isValidUserId, pathname, userId]);

  if (!isValidUserId) {
    return <div className="p-6">Invalid user ID</div>;
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="mx-auto max-w-[96rem] px-4 pb-5 pt-0 sm:px-6 lg:px-8">
        <div ref={heroAnchorRef} className="space-y-4">
          <div className="pt-1">
            <Link
              href="/admin/users"
              className="inline-flex items-center gap-1.5 rounded-full border bg-card px-3 py-2 text-xs font-medium text-muted-foreground transition-colors hover:text-foreground"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              All users
            </Link>
          </div>
          <UserIdentityHeader userId={userId} />
          <UserStatusStrip userId={userId} />
          <UserDetailTabNav userId={userId} />
          <div className="pt-1">{children}</div>
        </div>
      </div>
    </div>
  );
}
