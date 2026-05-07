import { BRAND } from "@/constants/brand";
import CtaSection from "@/features/home/components/cta-section";
import FaqSection from "@/features/home/components/faq-section";
import { FeatureAtAGlance } from "@/features/home/components/feature-at-glance";
import FeatureSection from "@/features/home/components/feature-section";
import HeroSection from "@/features/home/components/hero-section";
import ImpactSection from "@/features/home/components/impact-section";
import IntegrationSection from "@/features/home/components/integration-section";
import React from "react";

export const metadata = {
  title: `${BRAND.name} - Your Personal AI Content Creator`,
  description:
    "Connect your social media and let AI create authentic content that sounds just like you. From posts to videos - your voice, your story, automatically.",
};

export default function LandingPage() {
  return (
    <>
      <HeroSection />
      <FeatureAtAGlance/>
      <ImpactSection/>
      <FeatureSection />
      <IntegrationSection/>
      <FaqSection />
      <CtaSection />
    </>
  );
}
