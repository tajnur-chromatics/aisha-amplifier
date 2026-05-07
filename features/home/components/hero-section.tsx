"use client";

import Image from "next/image";
import SparkleCluster from "@/assets/icons/sparkle-cluster";
import { FloatingIcons } from "./floating-icons";
import GetStartedForm from "./get-started-form";
import HeroFeatureBadge from "./hero-feature-badge";

export default function HeroSection() {
  return (
    <>
      <section className=" bg-[#F8F6F4]">
        <div
          className="w-full py-12  md:py-30 relative"
          style={{
            background: 'url("/home/hero-grid-mask.webp")',
            backgroundSize: "contain",
            backgroundRepeat: "no-repeat",
            backgroundPosition: "center",
          }}
        >
          <FloatingIcons />
          <div className="container mx-auto px-4">
            <div className="flex flex-col justify-center items-center">
              <HeroFeatureBadge text="AI-Powered Social Media Management" icon={<SparkleCluster />} />
              <h1 className="font-semibold text-[48px] text-[#213130] max-w-[780px] text-center leading-[120%]">
                Manage your social media with Intelligent AI workspace.
              </h1>
              <GetStartedForm className="mt-10" />
            </div>
          </div>
        </div>
        <div className="w-full pb-12">
          <div className="container px-4 mx-auto">
            <div className="flex items-center justify-center">
              <Image
                src="/home/hero.webp"
                width={1200}
                height={600}
                alt="hero image"
                className="w-full h-auto rounded-lg object-cover"
              />
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
