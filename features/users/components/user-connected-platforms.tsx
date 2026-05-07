import { format } from "date-fns";
import { Globe } from "lucide-react";
import Link from "next/link";
import FacebookLogo from "@/assets/logos/facebook";
import InstagramLogo from "@/assets/logos/instagram";
import TikTokColorfulLogo from "@/assets/logos/tiktok-colorful";
import { Button } from "@/components/ui/button";
import { ConnectedPage, UserDetail } from "@/features/users/types";
import { parseBackendTimestamp } from "@/utils/date";

interface UserConnectedPlatformsProps {
  user: UserDetail;
}

const formatDate = (dateString: string) => {
  return format(parseBackendTimestamp(dateString), "MMM d, yyyy");
};

export const UserConnectedPlatforms = ({ user }: UserConnectedPlatformsProps) => {
  const connectedPages = user.connectedPages ?? [];
  const hasConnectedPages = connectedPages.length > 0;
  const hasAnyPlatform = user.facebookConnected || user.instagramConnected || user.tikTokConnected;

  return (
    <div className="mb-6 pt-6 border-t border-gray-200 dark:border-gray-800">
      <h3 className="text-sm font-medium text-gray-900 dark:text-gray-100 mb-3 flex items-center gap-2">
        <Globe className="w-4 h-4" />
        Connected Platforms
      </h3>
      {hasConnectedPages ? (
        <ConnectedPagesList pages={connectedPages} userId={user.userId} tikTokConnected={user.tikTokConnected} />
      ) : hasAnyPlatform ? (
        <PlatformBadges user={user} />
      ) : (
        <div className="p-6 border rounded-lg border-gray-200 dark:border-gray-800 text-center">
          <Globe className="w-8 h-8 text-gray-400 mx-auto mb-2" />
          <p className="text-sm text-gray-500 dark:text-gray-400">No platforms connected</p>
        </div>
      )}
    </div>
  );
};

const ConnectedPagesList = ({
  pages,
  userId,
  tikTokConnected,
}: {
  pages: ConnectedPage[];
  userId: number;
  tikTokConnected: boolean;
}) => (
  <div className={`grid gap-3 ${pages.length === 1 ? "grid-cols-1" : "grid-cols-1 md:grid-cols-2"}`}>
    {pages.map((page) => (
      <div
        key={page.pageId}
        className="flex items-center justify-between p-3 border rounded-xl bg-card border-gray-200 dark:border-gray-800"
      >
        <div className="flex flex-col gap-1">
          <div className="flex items-center gap-2">
            <FacebookLogo className="w-4 h-4 shrink-0" />
            <span className="text-sm font-medium text-gray-900 dark:text-gray-100">{page.pageName}</span>
          </div>
          {page.instagramUsername && (
            <div className="flex items-center gap-1 text-xs text-gray-500">
              <InstagramLogo className="w-3 h-3" />
              <span>@{page.instagramUsername}</span>
            </div>
          )}
          <p className="text-xs text-gray-500">Connected {formatDate(page.connectedAtUtc)}</p>
        </div>
        <div className="flex gap-1.5">
          <Link href={`/admin/users/${userId}/platform/facebook?pageTokenId=${page.userPageTokenId}`}>
            <Button size="sm" variant="ghost" className="h-7 w-7 p-0">
              <FacebookLogo className="w-3.5 h-3.5" />
            </Button>
          </Link>
          {page.instagramUsername && (
            <Link href={`/admin/users/${userId}/platform/instagram?pageTokenId=${page.userPageTokenId}`}>
              <Button size="sm" variant="ghost" className="h-7 w-7 p-0">
                <InstagramLogo className="w-3.5 h-3.5" />
              </Button>
            </Link>
          )}
        </div>
      </div>
    ))}
    {tikTokConnected && (
      <div className="flex items-center gap-3 p-3 border rounded-xl bg-card border-gray-200 dark:border-gray-800">
        <TikTokColorfulLogo className="w-5 h-5" />
        <div>
          <span className="text-sm text-gray-900 dark:text-gray-100">TikTok</span>
          <p className="text-xs text-gray-500">Connected</p>
        </div>
      </div>
    )}
  </div>
);

const PlatformBadges = ({ user }: { user: UserDetail }) => (
  <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
    {user.facebookConnected && (
      <div className="flex items-center gap-3 p-3 border rounded-xl bg-card border-gray-200 dark:border-gray-800">
        <FacebookLogo className="w-5 h-5" />
        <div>
          <span className="text-sm text-gray-900 dark:text-gray-100">Facebook</span>
          <p className="text-xs text-gray-500">Connected</p>
        </div>
      </div>
    )}
    {user.instagramConnected && (
      <div className="flex items-center gap-3 p-3 border rounded-xl bg-card border-gray-200 dark:border-gray-800">
        <InstagramLogo className="w-5 h-5" />
        <div>
          <span className="text-sm text-gray-900 dark:text-gray-100">Instagram</span>
          <p className="text-xs text-gray-500">Connected</p>
        </div>
      </div>
    )}
    {user.tikTokConnected && (
      <div className="flex items-center gap-3 p-3 border rounded-xl bg-card border-gray-200 dark:border-gray-800">
        <TikTokColorfulLogo className="w-5 h-5" />
        <div>
          <span className="text-sm text-gray-900 dark:text-gray-100">TikTok</span>
          <p className="text-xs text-gray-500">Connected</p>
        </div>
      </div>
    )}
  </div>
);
