"use client";

import { ExternalLink, Settings } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import type { Brand } from "@/features/brand/types";
import type { ConnectedAccount } from "../types";

interface BrandProfileCardProps {
  brand: Brand | undefined;
  brandId: number | undefined;
  connectedAccounts: ConnectedAccount[];
}

export function BrandProfileCard({ brand, brandId, connectedAccounts }: BrandProfileCardProps) {
  const router = useRouter();

  return (
    <div className="col-span-1 p-5 w-full! bg-black/20 dark:bg-black/30 backdrop-blur-sm rounded-xl">
      <div className="grid grid-cols-3">
        <div />
        <div className="flex items-center justify-center">
          {brand?.logoUrl ? (
            /* eslint-disable-next-line @next/next/no-img-element */
            <img src={brand.logoUrl} alt={brand.name} className="w-16 h-16 rounded-xl object-cover" />
          ) : (
            <div className="w-16 h-16 rounded-xl bg-white/10 flex items-center justify-center text-white text-xl font-semibold">
              {brand?.name?.charAt(0) ?? ""}
            </div>
          )}
        </div>
        <div className="flex items-start justify-end">
          <button
            className="p-2 w-fit h-fit rounded-lg bg-white/10 hover:bg-white/20 transition-colors cursor-pointer"
            onClick={() => router.push(`/brands/${brandId}/settings`)}
          >
            <Settings className="w-4 h-4 text-white" />
          </button>
        </div>
      </div>

      <h2 className="mt-4 text-xl font-semibold text-center text-white">{brand?.name ?? ""}</h2>

      <p className="mt-5 text-xs text-white/40 uppercase tracking-wider">Connected accounts</p>
      <div className="mt-3 flex flex-col gap-2">
        {connectedAccounts.map((account) => (
          <Link
            key={account.name}
            href={`/brands/${brandId}/settings?step=2&platform=${account.platform}`}
            className="flex items-center justify-between px-3 py-2.5 rounded-lg bg-white/5 hover:bg-white/10 transition-colors cursor-pointer"
          >
            <div className="flex items-center gap-3">
              <div className="bg-white p-1.5 w-7 h-7 rounded-full flex items-center justify-center">{account.icon}</div>
              <span className="text-sm text-white/90">{account.name}</span>
            </div>
            <ExternalLink className="w-4.5 h-4.5 text-white" />
          </Link>
        ))}
      </div>
    </div>
  );
}
