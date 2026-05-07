import Image from "next/image";
import React from "react";
import GetStartedForm from "./get-started-form";

export default function CtaSection() {
  return (
    <>
      <section
        className="w-full py-12 md:py-20"
        style={{
          background: 'url("/home/bg-graphics.webp"), linear-gradient(to bottom, #FFFFFF, #FFEEE7)',
          backgroundSize: "contain",
          backgroundPosition: "bottom",
          backgroundRepeat: "no-repeat",
        }}
      >
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-1 md:grid-cols-2">
            <div className="flex flex-col justify-center">
              <h1 className="font-semibold text-[48px] text-[#213130] leading-[120%]">
                Make smarter social decisions, made simple
              </h1>
              <p className="mt-5 font-normal text-[20px] text-black/60 max-w-[560px]">
                Aisha brings clarity to your social media workflow with AI-powered insights, intelligent automation, and
                a unified workspace built for teams.
              </p>

              <GetStartedForm className="mt-10" />
            </div>
            <div className=" flex items-center justify-center">
              <Image
                src="/home/news.webp"
                alt="icons"
                width={650}
                height={200}
                className="w-full h-auto rounded-lg object-cover"
              />
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
