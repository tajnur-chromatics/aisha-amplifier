import Image from "next/image";
import { type ComponentType, type ReactNode, useState } from "react";

import FacebookLogo from "@/assets/logos/facebook";
import InstagramLogo from "@/assets/logos/instagram";
import TikTokLogo from "@/assets/logos/tiktok";
import { cn } from "@/lib/utils";
import { getFacebookPageProfileUrl } from "@/utils/social/get-facebook-page-profile-url";

const AVATAR_GRADIENTS = [
  "bg-gradient-to-br from-purple-400 to-pink-400",
  "bg-gradient-to-br from-blue-400 to-cyan-400",
  "bg-gradient-to-br from-orange-400 to-red-400",
  "bg-gradient-to-br from-green-400 to-teal-400",
];

function PageAvatar({
  src,
  name,
  gradient,
  fallbackIcon: FallbackIcon,
}: {
  src?: string;
  name: string;
  gradient: string;
  fallbackIcon?: ComponentType<{ className?: string }> | null;
}) {
  const [failed, setFailed] = useState(false);

  if (failed || !src) {
    return (
      <div
        className={cn(
          "w-12 h-12 rounded-full flex items-center justify-center text-white font-semibold text-lg shadow-sm border",
          gradient,
        )}
      >
        {FallbackIcon ? <FallbackIcon className="h-6 w-6" /> : name.charAt(0).toUpperCase()}
      </div>
    );
  }

  return (
    <Image
      width={48}
      height={48}
      src={src}
      alt={name}
      className="w-12 h-12 rounded-full object-cover"
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
    />
  );
}

function getLoginMethodInfo(loginMethod?: string) {
  const method = loginMethod?.toLowerCase();
  const isDirectLogin = method === "instagram" || method === "tiktok";

  const AvatarLogo = method === "tiktok" ? TikTokLogo : method === "instagram" ? InstagramLogo : null;

  return { isDirectLogin, isFacebookLogin: !isDirectLogin, AvatarLogo };
}

interface SocialPageRowProps {
  page: {
    id: string;
    name: string;
    login_method?: string;
    picture?: { data: { url: string } };
    instagram_business_account?: { username: string; profile_picture_url?: string } | null;
  };
  gradientIndex: number;
  action: ReactNode;
  className?: string;
  style?: React.CSSProperties;
  dataTestId?: string;
}

export function SocialPageRow({ page, gradientIndex, action, className, style, dataTestId }: SocialPageRowProps) {
  const { isFacebookLogin, AvatarLogo } = getLoginMethodInfo(page.login_method);

  return (
    <div
      className={cn("flex items-center justify-between p-4 rounded-xl bg-[#F7F7F7] dark:bg-white/10", className)}
      style={style}
      data-testid={dataTestId}
    >
      <div className="flex items-center gap-3">
        <div className="relative">
          <PageAvatar
            src={page.picture?.data?.url ?? (isFacebookLogin ? getFacebookPageProfileUrl(page.id, "small") : undefined)}
            name={page.name}
            gradient={AVATAR_GRADIENTS[gradientIndex % AVATAR_GRADIENTS.length]}
            fallbackIcon={AvatarLogo}
          />
          {isFacebookLogin && (
            <div className="absolute -bottom-0.5 -right-0.5 w-5 h-5 rounded-full bg-white dark:bg-black/40 shadow-sm flex items-center justify-center">
              <FacebookLogo className="w-3 h-3" />
            </div>
          )}
          {!isFacebookLogin && AvatarLogo && (
            <div className="absolute -bottom-0.5 -right-0.5 w-5 h-5 rounded-full bg-white dark:bg-black/40 shadow-sm flex items-center justify-center">
              <AvatarLogo className="w-3 h-3" />
            </div>
          )}
        </div>
        <div>
          <p className="font-medium text-foreground">{page.name}</p>
          {page.instagram_business_account && (
            <div className="flex items-center gap-1 mt-0.5">
              <InstagramLogo className="w-3 h-3" />
              <span className="text-xs text-muted-foreground">@{page.instagram_business_account.username}</span>
            </div>
          )}
        </div>
      </div>
      {action}
    </div>
  );
}

export { AVATAR_GRADIENTS, getLoginMethodInfo };
