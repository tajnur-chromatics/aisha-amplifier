"use client";

import { Loader2 } from "lucide-react";
import FacebookLogo from "@/assets/logos/facebook";
import InstagramLogo from "@/assets/logos/instagram";
import TikTokLogo from "@/assets/logos/tiktok";
import XLogo from "@/assets/logos/x";
import YoutubeLogo from "@/assets/logos/youtube";
import { Card } from "@/components/ui/card";

type SocialPlatform = {
  id: string;
  name: string;
  icon?: React.ReactNode;
  icons?: React.ReactNode[];
  available: boolean;
  beta?: boolean;
  description: string;
};

const socialPlatforms: SocialPlatform[] = [
  {
    id: "facebook-instagram",
    name: "Facebook & Instagram",
    icons: [<FacebookLogo className="w-8 h-8" key="facebook" />, <InstagramLogo className="w-8 h-8" key="instagram" />],
    available: true,
    description: "Full access to insights, ads, and tagging. Requires a Facebook Page linked to your Instagram.",
  },
  {
    id: "instagram",
    name: "Instagram",
    icon: <InstagramLogo className="w-8 h-8" />,
    available: true,
    description: "Quick setup - no Facebook Page needed. Publish, message, and get insights directly.",
  },
  {
    id: "tiktok",
    name: "TikTok",
    icon: <TikTokLogo className="w-8 h-8 fill-black" />,
    available: true,
    beta: true,
    description: "Currently in pilot - request access to get started.",
  },
  {
    id: "youtube",
    name: "YouTube",
    icon: <YoutubeLogo className="w-8 h-8" />,
    available: false,
    description: "Coming Soon",
  },
  {
    id: "x",
    name: "X (Twitter)",
    icon: <XLogo className="w-8 h-8" />,
    available: false,
    description: "Coming Soon",
  },
];

interface PlatformGridProps {
  onPlatformClick: (platformId: string) => void;
  isLoading?: boolean;
}

export default function PlatformGrid({ onPlatformClick, isLoading = false }: PlatformGridProps) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      {socialPlatforms.map((platform) =>
        platform.available ? (
          <div
            key={platform.id}
            onClick={() => onPlatformClick(platform.id)}
            onKeyDown={() => onPlatformClick(platform.id)}
            role="button"
          >
            <Card className="py-9 px-1 rounded-3xl bg-card hover:shadow-md transition-all duration-200 cursor-pointer border-2 h-full">
              <div className="flex flex-col items-center justify-center space-y-8 text-center h-full">
                {isLoading ? (
                  <div className="flex flex-col justify-center items-center space-y-4">
                    <Loader2 className="animate-spin" />
                    <span>Checking Connection Status...</span>
                  </div>
                ) : (
                  <>
                    {platform.icons ? (
                      <div className="flex">
                        {platform.icons.map((icon, idx) => (
                          <div
                            key={idx}
                            className={`w-18 h-18 p-5 rounded-full bg-white/40 dark:bg-black/20 flex items-center justify-center ${
                              idx > 0 ? "-ml-[1.35rem] z-10" : "z-0"
                            }`}
                          >
                            {icon}
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="w-18 h-18 p-5 rounded-full bg-white/40 dark:bg-black/20 flex items-center justify-center">
                        {platform.icon}
                      </div>
                    )}
                    <div>
                      <div className="flex items-center justify-center gap-2 mb-2">
                        <h3 className="text-[24px] font-medium leading-[100%] text-center capitalize">
                          {platform.name}
                        </h3>
                        {platform.beta && (
                          <span className="text-[10px] font-semibold uppercase tracking-wide bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-400 px-2 py-0.5 rounded-full border border-amber-200 dark:border-amber-700">
                            Beta
                          </span>
                        )}
                      </div>
                      <p className="text-sm font-normal leading-[140%] text-center text-muted-foreground">
                        {platform.description}
                      </p>
                    </div>
                  </>
                )}
              </div>
            </Card>
          </div>
        ) : (
          <Card
            key={platform.id}
            className="py-9 px-1 rounded-3xl bg-card opacity-60 cursor-not-allowed border-2 border-dashed h-full"
          >
            <div className="flex flex-col items-center justify-center space-y-8 text-center">
              {platform.icons ? (
                <div className="flex">
                  {platform.icons.map((icon, idx) => (
                    <div
                      key={idx}
                      className={`w-18 h-18 p-5 rounded-full bg-white/40 dark:bg-black/20 grayscale flex items-center justify-center ${
                        idx > 0 ? "-ml-[1.35rem] z-10" : "z-0"
                      }`}
                    >
                      {icon}
                    </div>
                  ))}
                </div>
              ) : (
                <div className="w-18 h-18 p-5 rounded-full bg-white/40 dark:bg-black/20 shadow-sm grayscale flex items-center justify-center">
                  {platform.icon}
                </div>
              )}
              <div>
                <h3 className="text-[24px] font-medium leading-[100%] text-center capitalize mb-2">{platform.name}</h3>
                <p className="text-sm font-normal leading-[140%] text-center capitalize text-muted-foreground">
                  {platform.description}
                </p>
              </div>
            </div>
          </Card>
        ),
      )}
    </div>
  );
}
