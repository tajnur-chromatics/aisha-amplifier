import Image from "next/image";
import Link from "next/link";
import SparkleCluster from "@/assets/icons/sparkle-cluster";
import ScaleIcon1 from "@/assets/images/home/scale_icon1";
import ScaleIcon2 from "@/assets/images/home/scale_icon2";
import ScaleIcon3 from "@/assets/images/home/scale_icon3";
import ScaleIcon4 from "@/assets/images/home/scale_icon4";
import HeroFeatureBadge from "./hero-feature-badge";

export default function IntegrationSection() {
  const scaledFeatureCardsData = [
    {
      id: 1,
      title: "Multi-brand management",
      subtitle: "Designed to scale with your organization's needs",
      icon: <ScaleIcon1 />,
    },
    {
      id: 2,
      title: "Enterprise infrastructure",
      subtitle: "Reliable, fast, and built for high performance",
      icon: <ScaleIcon2 />,
    },
    {
      id: 3,
      title: "AI-driven insights at scale",
      subtitle: "Smart insights powering your decisions",
      icon: <ScaleIcon3 />,
    },
    {
      id: 4,
      title: "Reliable performance",
      subtitle: "99.9% uptime with 24/7 monitoring",
      icon: <ScaleIcon4 />,
    },
  ];
  return (
    <>
      <section
        id="integration"
        className="w-full py-12 md:py-20"
        style={{
          background: 'url("/home/bg-graphics.webp"),linear-gradient(to bottom, #FFFFFF, #FFEEE7)',
          backgroundSize: "cover",
          backgroundPosition: "center",
          backgroundRepeat: "no-repeat",
        }}
      >
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="flex flex-col justify-center">
              <HeroFeatureBadge text="Integration" icon={<SparkleCluster />} />

              <h2 className="font-semibold text-[48px] text-[#213130] leading-[120%]">
                Work across your social platforms from one place
              </h2>
              <p className="mt-5 font-normal text-[20px] text-black/60 max-w-[560px]">
                Connect Aisha with the platforms your audience already uses. Plan, publish, analyze, and engage across
                channels from a single AI-powered workspace — without switching tools.
              </p>

              <div>
                <Link
                  href="/contact"
                  className="mt-5 inline-block rounded-2xl border border-black/20 px-6 py-4 text-[20px] font-semibold leading-[120%] transition-opacity hover:opacity-80"
                  style={{ color: "#F9432B" }}
                >
                  Learn More
                </Link>
              </div>
            </div>
            <div className=" flex items-center justify-center">
              <Image
                src="/home/icons.webp"
                alt="icons"
                width={400}
                height={200}
                className="max-w-[560px] h-auto rounded-lg object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      <section className="w-full py-12 md:py-20 bg-[#F8F6F4]">
        <div className="container mx-auto px-4">
          <h2 className="font-semibold text-[48px] text-center text-[#213130]">Built for scale and reliability</h2>
          <p className="mt-5 font-normal text-[20px] text-black/60 text-center max-w-[760px] mx-auto">
            Aisha is designed for teams that demand enterprise-grade performance, security, and scalability. Trusted by
            growing brands and established enterprises alike.
          </p>
          <div className="mt-10 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {scaledFeatureCardsData.map((card) => (
              <div key={card.id} className="flex flex-col items-center text-center">
                <div className="mb-3 w-[75px] h-[75px]">{card.icon}</div>
                <h3 className="font-semibold text-[24px] text-[#213130]">{card.title}</h3>
                <p className="mt-2 font-normal text-[16px] text-black/60">{card.subtitle}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
