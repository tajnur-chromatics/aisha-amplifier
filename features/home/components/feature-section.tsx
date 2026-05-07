import Image from "next/image";
import Link from "next/link";
import React from "react";
import SparkleCluster from "@/assets/icons/sparkle-cluster";
import HeroFeatureBadge from "./hero-feature-badge";

const featureCardsData = [
  {
    id: 1,
    title: "Save hours posting, creating, and analyzing content ",
    subtitle:
      "Create high-quality, on-brand content with AI and schedule posts automatically at the best-performing times. Aisha helps you plan ahead, reduce manual work, and publish consistently across all platforms from one place.",
    image: "/home/feature1.webp",
    btnUrl: "/contact",
    btnText: "Learn More",
  },
  {
    id: 2,
    title: "Boost engagement, reach, and follower growth with less effort.",
    subtitle:
      "Track reach, engagement, and content impact across platforms with insights designed for real decision-making. Understand what’s working, what’s not, and where to focus next with clear, actionable analytics.",
    image: "/home/feature2.webp",
    btnUrl: "/contact",
    btnText: "Learn More",
  },
  {
    id: 3,
    title: "Deliver a better customer experience with a unified inbox",
    subtitle:
      "Manage comments, mentions, and messages from a single inbox. Reply faster with AI-assisted responses, apply sentiment tagging, and moderate conversations in bulk to keep engagement under control as you grow.",
    image: "/home/feature3.webp",
    btnUrl: "/contact",
    btnText: "Learn More",
  },
  {
    id: 4,
    title: "Monitor performance and control outcomes",
    subtitle:
      "Monitor performance trends, sentiment shifts, and predicted outcomes in real time. Aisha helps you spot risks early and take timely actions — from adjusting strategy to pausing posts — before issues impact your brand.",
    image: "/home/feature4.webp",
    btnUrl: "/contact",
    btnText: "Learn More",
  },
  {
    id: 5,
    title: "Analyze content performance and trends in one hub",
    subtitle:
      "Analyze your content performance across platforms from one centralized hub. Aisha helps you identify top-performing posts, uncover patterns, track themes, and understand audience response — so you can make smarter content decisions.",
    image: "/home/feature5.webp",
    btnUrl: "/contact",
    btnText: "Learn More",
  },
];
export default function FeatureSection() {
  return (
    <>
      <section className="w-full py-12 md:py-20 bg-[#FDFDFD]">
        <div className="container mx-auto px-4">
          <HeroFeatureBadge text="Features" icon={<SparkleCluster />} />
          <div className="grid grid-cols-1 lg:grid-cols-2 mb-15">
            <div className="">
              <h1 className="font-semibold text-[48px] text-[#213130] leading-[120%]">Powerful capabilities that</h1>
              <h2 className="text-[#9F9FA9] font-semibold text-[48px] leading-[120%]">
                Move your social media forward
              </h2>
            </div>
            <div className="flex items-end">
              <p className="mt-5 font-normal text-[20px] text-black/60 text-center lg:text-left max-w-[500px] mx-auto">
                From planning to publishing to engagement — Aisha’s AI works across every part of your workflow.
              </p>
            </div>
          </div>
          <div className="flex flex-col gap-10">
            {featureCardsData.map((card, index) => {
              const isOdd = (index + 1) % 2 !== 0;

              return (
                <div
                  key={card.id}
                  className={`flex flex-col ${isOdd ? "lg:flex-row" : "lg:flex-row-reverse"} items-center gap-10`}
                >
                  {/* Image */}
                  <div className="w-full lg:w-auto shrink-0">
                    <Image
                      src={card.image}
                      alt={card.title}
                      width={625}
                      height={442}
                      className="w-full lg:w-[625px] h-auto object-cover rounded-lg"
                    />
                  </div>

                  {/* Description */}
                  <div className="flex flex-col items-start gap-6">
                    <h3
                      className="text-[36px] font-semibold leading-[120%] tracking-[0px]"
                      style={{ color: "#213130" }}
                    >
                      {card.title}
                    </h3>
                    <p className="text-[16px] font-normal leading-[135%] tracking-[0px]" style={{ color: "#6A7282" }}>
                      {card.subtitle}
                    </p>
                    <Link
                      href={card.btnUrl}
                      className="mt-5 inline-flex items-center justify-center rounded-2xl border border-black/20 px-6 py-4 text-[20px] font-semibold leading-[120%] transition-opacity hover:opacity-80"
                      style={{ color: "#F9432B" }}
                    >
                      {card.btnText}
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </>
  );
}
