import Image from "next/image";
import SparkleCluster from "@/assets/icons/sparkle-cluster";
import HeroFeatureBadge from "./hero-feature-badge";

export function FeatureAtAGlance() {
  return (
    <>
      <section className="w-full py-12 md:py-20 bg-[#FDFDFD]" id="features">
        <div className="container mx-auto px-4">
          <HeroFeatureBadge text="Features" icon={<SparkleCluster />} />
          <div className="grid grid-cols-1 lg:grid-cols-2 mb-15">
            <div>
              <h1 className="font-semibold text-[48px] text-[#213130] leading-[120%]">Explore Aisha features</h1>
              <h2 className="text-[#9F9FA9] font-semibold text-[48px] leading-[120%]">Insights from your dashboard</h2>
            </div>
            <div className="flex items-end">
              <p className="mt-5 font-normal text-[20px] text-black/60 text-center lg:text-left max-w-[500px] mx-auto">
                Generate on-brand posts and let AI automatically schedule them at the best time for maximum engagement.
              </p>
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            <div className="grid gap-5">
              <div className="rounded-xl bg-[#FFF5F4]">
                <div className="p-5 mb-10">
                  <h3
                    className="font-semibold text-[24px] leading-[150%]"
                    style={{
                      background: "linear-gradient(to right, #1F1F1F, rgba(31, 31, 31, 0.5))",
                      WebkitBackgroundClip: "text",
                      WebkitTextFillColor: "transparent",
                      backgroundClip: "text",
                    }}
                  >
                    AI co-pilot for smarter decisions
                  </h3>
                  <p
                    className="font-normal text-[14px] leading-[130%]"
                    style={{
                      background: "linear-gradient(to bottom, rgba(0, 0, 0, 0.5), #5B5A64)",
                      WebkitBackgroundClip: "text",
                      WebkitTextFillColor: "transparent",
                      backgroundClip: "text",
                    }}
                  >
                    Get proactive insights, explanations, and next steps directly from your dashboard.
                  </p>
                </div>
                <div className="w-full">
                  <Image src="/home/fonts.webp" width={420} height={200} alt="Dashboard insights" className="w-full" />
                </div>
              </div>

              <div className="rounded-xl bg-[#FFF5F4]">
                <div className="p-5 mb-10">
                  <h3
                    className="font-semibold text-[24px] leading-[150%]"
                    style={{
                      background: "linear-gradient(to right, #1F1F1F, rgba(31, 31, 31, 0.5))",
                      WebkitBackgroundClip: "text",
                      WebkitTextFillColor: "transparent",
                      backgroundClip: "text",
                    }}
                  >
                    Advanced performance insights
                  </h3>
                  <p
                    className="font-normal text-[14px] leading-[130%]"
                    style={{
                      background: "linear-gradient(to bottom, rgba(0, 0, 0, 0.5), #5B5A64)",
                      WebkitBackgroundClip: "text",
                      WebkitTextFillColor: "transparent",
                      backgroundClip: "text",
                    }}
                  >
                    Track reach, engagement, and content impact across platforms
                  </p>
                </div>
                <div className="w-full">
                  <Image
                    src="/home/map.webp"
                    width={420}
                    height={200}
                    alt="Geographic analytics map"
                    className="w-full"
                  />
                </div>
              </div>
            </div>

            <div>
              <div className="rounded-xl bg-[#FFF5F4]">
                <div className="p-5 mb-10">
                  <h3
                    className="font-semibold text-[24px] leading-[150%]"
                    style={{
                      background: "linear-gradient(to right, #1F1F1F, rgba(31, 31, 31, 0.5))",
                      WebkitBackgroundClip: "text",
                      WebkitTextFillColor: "transparent",
                      backgroundClip: "text",
                    }}
                  >
                    Create and schedule post with AI
                  </h3>
                  <p
                    className="font-normal text-[14px] leading-[130%]"
                    style={{
                      background: "linear-gradient(to bottom, rgba(0, 0, 0, 0.5), #5B5A64)",
                      WebkitBackgroundClip: "text",
                      WebkitTextFillColor: "transparent",
                      backgroundClip: "text",
                    }}
                  >
                    Generate on-brand posts and let AI automatically schedule them at the best time for maximum
                    engagement.
                  </p>
                </div>
                <div className="w-full">
                  <Image
                    src="/home/frame-calendar.webp"
                    width={420}
                    height={200}
                    alt="Content calendar"
                    className="w-full z-10"
                  />
                </div>
              </div>
            </div>

            <div className="grid gap-5">
              <div className="rounded-xl bg-[#FFF5F4]">
                <div
                  className="w-full flex items-center justify-center pb-5 pt-10"
                  style={{
                    background: 'url("/home/grid-mask.webp")',
                    backgroundSize: "cover",
                    backgroundPosition: "center center",
                  }}
                >
                  <Image src="/home/Visual.webp" width={250} height={200} alt="Brand voice visual" />
                </div>

                <div className="p-5">
                  <h3
                    className="font-semibold text-[24px] leading-[150%]"
                    style={{
                      background: "linear-gradient(to right, #1F1F1F, rgba(31, 31, 31, 0.5))",
                      WebkitBackgroundClip: "text",
                      WebkitTextFillColor: "transparent",
                      backgroundClip: "text",
                    }}
                  >
                    Learn what works — stay on brand
                  </h3>
                  <p
                    className="font-normal text-[14px] leading-[130%]"
                    style={{
                      background: "linear-gradient(to bottom, rgba(0, 0, 0, 0.5), #5B5A64)",
                      WebkitBackgroundClip: "text",
                      WebkitTextFillColor: "transparent",
                      backgroundClip: "text",
                    }}
                  >
                    Review past content performance and maintain a consistent brand voice across all your posts.
                  </p>
                </div>
              </div>

              <div className="rounded-xl bg-[#FFF5F4]">
                <div className="p-5 mb-0">
                  <h3
                    className="font-semibold text-[24px] leading-[150%]"
                    style={{
                      background: "linear-gradient(to right, #1F1F1F, rgba(31, 31, 31, 0.5))",
                      WebkitBackgroundClip: "text",
                      WebkitTextFillColor: "transparent",
                      backgroundClip: "text",
                    }}
                  >
                    Manage engagement at scale
                  </h3>
                  <p
                    className="font-normal text-[14px] leading-[130%]"
                    style={{
                      background: "linear-gradient(to bottom, rgba(0, 0, 0, 0.5), #5B5A64)",
                      WebkitBackgroundClip: "text",
                      WebkitTextFillColor: "transparent",
                      backgroundClip: "text",
                    }}
                  >
                    Handle comments, replies, and moderation at scale with AI-assisted responses and bulk actions.
                  </p>
                </div>
                <div className="w-full flex items-center justify-center">
                  <Image src="/home/frame5.webp" width={450} height={200} alt="Engagement management" />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
