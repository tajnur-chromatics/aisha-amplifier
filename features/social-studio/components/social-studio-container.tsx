"use client";

import FacebookLogo from "@/assets/logos/facebook";
import InstagramLogo from "@/assets/logos/instagram";
import TikTokLogo from "@/assets/logos/tiktok";
import XLogo from "@/assets/logos/x";
import YoutubeLogo from "@/assets/logos/youtube";
import { Card } from "@/components/ui/card";
import { useSocialStudioConnection } from "@/features/social-connections/hooks/use-social-studio-connection";
import { Loader2 } from "lucide-react";
import { useRouter, useParams } from "next/navigation";

const socialPlatforms = [
  {
    id: "facebook-instagram",
    name: "Facebook & Instagram",
    icons: [
      <FacebookLogo className="w-[2rem] h-[2rem]" key="facebook" />,
      <InstagramLogo className="w-[2rem] h-[2rem]" key="instagram" />,
    ],
    available: true,
    description: "Manage your Facebook and Instagram presence",
  },
  {
    id: "tiktok",
    name: "TikTok",
    icon: <TikTokLogo className="w-[2rem] h-[2rem] fill-black" />,
    available: true,
    description: "Manage your TikTok presence",
  },
  {
    id: "youtube",
    name: "YouTube",
    icon: <YoutubeLogo className="w-[2rem] h-[2rem]" />,
    available: false,
    href: "#",
    description: "Coming Soon",
  },
  {
    id: "x",
    name: "X (Twitter)",
    icon: <XLogo className="w-[2rem] h-[2rem]" />,
    available: false,
    href: "#",
    description: "Coming Soon",
  },
];

export default function SocialStudioContainer() {
  const router = useRouter();
  const params = useParams();
  const brandId = params.brandId as string;
  const basePath = `/brands/${brandId}/content-studio`;
  const { getFacebookInstagramRoute, isLoading } = useSocialStudioConnection();

  const handlePlatformClick = (platformId: string) => {
    if (platformId === "facebook-instagram" && !isLoading) {
      const route = getFacebookInstagramRoute();
      // Update the route to use brand-based path
      const brandRoute = route.replace("/social-studio", basePath);
      router.push(brandRoute);
    } else if (platformId === "tiktok") {
      router.push(`${basePath}/tiktok/onboarding?step=1`);
    }
  };

  return (
    <div className="container mx-auto px-6 py-8">
      <div className="mb-8 text-center">
        <h1 className="text-[32px] font-medium leading-[120%] mb-3 text-center">
          Social Studio
        </h1>
        <p className="text-muted-foreground text-base leading-[140%] max-w-3xl mx-auto text-center">
          Connect your social media accounts to create on-brand content
          tailored to your audience.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mx-auto rounded-[2rem] p-[3.125rem] bg-white/20 dark:bg-white/5">
        {socialPlatforms.map((platform) =>
          platform.available ? (
            <div
              key={platform.id}
              onClick={() => handlePlatformClick(platform.id)}
              onKeyDown={() => handlePlatformClick(platform.id)}
              role="button"
            >
              <Card className="py-[2.25rem] px-[0.25rem] rounded-[1.5rem] bg-card hover:shadow-md transition-all duration-200 cursor-pointer border-2 h-full">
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
                              className={`w-[4.5rem] h-[4.5rem] p-[1.25rem] rounded-full bg-white/40 dark:bg-black/20 flex items-center justify-center ${
                                idx > 0 ? "-ml-[1.35rem] z-10" : "z-0"
                              }`}
                            >
                              {icon}
                            </div>
                          ))}
                        </div>
                      ) : (
                        <div className="w-[4.5rem] h-[4.5rem] p-[1.25rem] rounded-full bg-white/40 dark:bg-black/20 flex items-center justify-center">
                          {platform.icon}
                        </div>
                      )}
                      <div>
                        <h3 className="text-[24px] font-medium leading-[100%] text-center capitalize mb-2">
                          {platform.name}
                        </h3>
                        <p className="text-sm font-normal leading-[140%] text-center capitalize text-muted-foreground">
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
              className="py-[2.25rem] px-[0.25rem] rounded-[1.5rem] bg-card opacity-60 cursor-not-allowed border-2 border-dashed h-full"
            >
              <div className="flex flex-col items-center justify-center space-y-8 text-center">
                {platform.icons ? (
                  <div className="flex">
                    {platform.icons.map((icon, idx) => (
                      <div
                        key={idx}
                        className={`w-[4.5rem] h-[4.5rem] p-[1.25rem] rounded-full bg-white/40 dark:bg-black/20 grayscale flex items-center justify-center ${
                          idx > 0 ? "-ml-[1.35rem] z-10" : "z-0"
                        }`}
                      >
                        {icon}
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="w-[4.5rem] h-[4.5rem] p-[1.25rem] rounded-full bg-white/40 dark:bg-black/20 shadow-sm grayscale flex items-center justify-center">
                    {platform.icon}
                  </div>
                )}
                <div>
                  <h3 className="text-[24px] font-medium leading-[100%] text-center capitalize mb-2">
                    {platform.name}
                  </h3>
                  <p className="text-sm font-normal leading-[140%] text-center capitalize text-muted-foreground">
                    {platform.description}
                  </p>
                </div>
              </div>
            </Card>
          )
        )}
      </div>
    </div>
  );
}
