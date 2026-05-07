import SparkleCluster from "@/assets/icons/sparkle-cluster";
import HeroFeatureBadge from "./hero-feature-badge";

export default function ImpactSection() {
  return (
    <>
      <section
        className="w-full py-12 md:py-20"
        style={{
          backgroundImage: 'url("/home/bg-graphics.webp"), linear-gradient(to bottom, #FFFFFF, #FFEEE7)',
          backgroundSize: "cover",
          backgroundPosition: "bottom",
          backgroundRepeat: "no-repeat",
        }}
      >
        <div className="container mx-auto px-4">
          <div className="flex items-center justify-center">
            <HeroFeatureBadge text="Impacts" icon={<SparkleCluster />} />
          </div>
          <h2 className="text-center text-[#213130] font-semibold mb-3 text-[48px] leading-[120%]">
            What Aisha helps you achieve
          </h2>
          <div className="flex items-center justify-center">
            <p className="text-black/60 max-w-[670px] text-center">
              Real, measurable impact from smarter workflows, clearer insights, and AI-driven decisions — all from one
              intelligent workspace.
            </p>
          </div>
          <div className="my-5">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-10 md:gap-5">
              <div className="flex flex-col items-center justify-center border-0 md:border-r border-black/10">
                <p className="font-semibold mb-1 text-[48px] text-[#F9432B]">60%+</p>
                <p className="text-[#5B5A64] text-[18px] max-w-[255px] text-center">
                  reduction in manual posting and planning time
                </p>
              </div>
              <div className="flex flex-col items-center justify-center border-0 md:border-r border-black/10">
                <p className="font-semibold mb-1 text-[48px] text-[#F9432B]">2× faster</p>
                <p className="text-[#5B5A64] text-[18px] max-w-[370px] text-center">
                  response time with AI-assisted engagement and bulk moderation
                </p>
              </div>
              <div className="flex flex-col items-center justify-center">
                <p className="font-semibold mb-1 text-[48px] text-[#F9432B]">Scale up</p>
                <p className="text-[#5B5A64] text-[18px] max-w-[280px] text-center">
                  with AI-recommended content and posting times
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
