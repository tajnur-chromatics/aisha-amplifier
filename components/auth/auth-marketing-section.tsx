"use client";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { usePathname } from "next/navigation";
import React, { useEffect, useState } from "react";
import { MagicCardNew } from "../magicui/magic-card-new";

/**
 * AuthMarketingSection component displays the left portion of auth screens
 * Features background image with marketing content including:
 * - Box reveal animated title and subtitle (left-aligned)
 * - Single feature card with carousel/swiper functionality
 * - Enhanced contrast with darker overlay
 * - Hidden on mobile devices for responsive design
 */

interface MarketingContent {
  image: string;
  title: string;
  description: string;
}

const AUTH_CONTENT: Record<string, MarketingContent> = {
  default: {
    image: "/auth_bg_1.webp",
    title: "Create content effortlessly, powered by your brand’s voice.",
    description:
      "Unlock AI-driven posting, smart scheduling, and daily content generation — built to grow your presence with zero manual work.",
  },
};

export function AuthMarketingSection() {
  const pathname = usePathname();
  const content = AUTH_CONTENT[pathname] || AUTH_CONTENT["default"];

  const [currentFeature, setCurrentFeature] = useState(0);

  // Feature data for carousel
  const features = [
    {
      id: 1,
      title: "Simplify Your Content Workflow",
      description:
        "Use AI-assisted tools to create, organize, and schedule posts while staying aligned with your brand guidelines.",
    },
    {
      id: 2,
      title: "Create Content Faster with AI Assistance",
      description:
        "Draft posts, plan your schedule, and generate daily content ideas - all with full review and control.",
    },
  ];

  // Auto-rotate carousel every 4 seconds
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentFeature((prev) => (prev + 1) % features.length);
    }, 4000);

    return () => clearInterval(interval);
  }, [features.length]);

  const nextFeature = () => {
    setCurrentFeature((prev) => (prev + 1) % features.length);
  };

  const prevFeature = () => {
    setCurrentFeature((prev) => (prev - 1 + features.length) % features.length);
  };

  return (
    <div className="hidden md:flex md:w-1/2 relative overflow-hidden">
      {/* Background Image */}
      <div
        className="absolute inset-0 bg-cover bg-center bg-no-repeat rounded-4xl m-4"
        style={{
          backgroundImage: `url('${content.image}')`,
        }}
        data-testid="auth-background"
      />

      {/* Content Container */}
      <div className="relative z-10 flex flex-col justify-between p-8 lg:p-12 w-full text-white h-full">
        {/* Top Section - logo */}
        <div className="text-left"></div>

        <div
          className="relative w-full bg-black/30 backdrop-blur-2xl p-6
      shadow-xl"
          data-testid="feature-carousel"
        >
          {/* Magic Card (only title & description) */}
          <MagicCardNew
            className="
      transition-all duration-500
      group
    "
            gradientOpacity={0.12}
          >
            <div className="flex flex-col space-y-3">
              <h3 className="font-semibold text-white text-4xl mb-6">{features[currentFeature].title}</h3>

              <p className="text-xl text-white/80 leading-relaxed">{features[currentFeature].description}</p>
            </div>
          </MagicCardNew>

          {/* Controls BELOW the card */}
          <div className="w-full mt-4 flex items-center justify-between px-1">
            {/* Indicators - Bottom left */}
            <div className="flex space-x-2">
              {features.map((_, index) => (
                <button
                  key={index}
                  onClick={() => setCurrentFeature(index)}
                  className={`h-2 rounded-full transition-all duration-300 ${
                    index === currentFeature ? "bg-white w-12" : "bg-white/40 w-4 hover:bg-white/60"
                  }`}
                />
              ))}
            </div>

            {/* Prev + Next - Bottom right */}
            <div className="flex items-center space-x-2">
              <button
                onClick={prevFeature}
                className="
          w-12 h-12 flex items-center justify-center 
          bg-white/10 dark:bg-white/10 
          hover:bg-white/20 dark:hover:bg-white/20
          backdrop-blur-lg rounded-full 
          transition
        "
              >
                <ArrowLeft className="h-6 w-6 text-white" />
              </button>

              <button
                onClick={nextFeature}
                className="
          w-12 h-12 flex items-center justify-center 
          bg-white/10 dark:bg-white/10 
          hover:bg-white/20 dark:hover:bg-white/20
          backdrop-blur-lg rounded-full 
          transition
        "
              >
                <ArrowRight className="h-6 w-6 text-white" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
