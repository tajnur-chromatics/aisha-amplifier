import { Minus, Plus } from "lucide-react";
import React from "react";
import SparkleCluster from "@/assets/icons/sparkle-cluster";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import HeroFeatureBadge from "./hero-feature-badge";

const faqs = [
  {
    question: "What is Aisha?",
    answer:
      "Aisha is an AI-assisted content platform that helps you create, schedule, and manage social media posts, images, and reels. It provides simple tools to organize your social media workflow and plan content efficiently.",
  },
  {
    question: "What types of content can I create with Aisha?",
    answer:
      "You can create text posts, images, and reels. Aisha generates content based on your prompts, selected tone, and preferences, and all content is available for review and approval before publishing.",
  },
  {
    question: "How does Aisha work?",
    answer:
      "Aisha guides you through account connection, content creation, and scheduling. You connect your social accounts, set your tone and preferences, AI-assisted draft generation, review and approve all posts, and schedule them using a calendar view.",
  },
  {
    question: "Do I need technical skills to use Aisha?",
    answer:
      "No technical skills are required. Aisha is designed for anyone who wants to create and schedule social media content easily — from casual posters to small business owners.",
  },
  {
    question: "How does scheduling work?",
    answer:
      "Aisha provides a calendar view where you can schedule posts, images, and reels. You can set posting times, preview scheduled content, and track published posts across connected social accounts.",
  },
  {
    question: "Which social media platforms does Aisha support?",
    answer:
      "Currently, Aisha fully supports Facebook Pages and Instagram accounts. Support for TikTok and Twitter is coming soon. All connections are managed securely through the Social Studio, following platform authorization rules.",
  },
  {
    question: "Is there a limit to how much content I can create?",
    answer:
      "There is no fixed limit on the amount of content you can create. Usage may depend on your account plan. All content creation is controlled by you, and posts require review and approval before publishing.",
  },
];

export default function FaqSection() {
  return (
    <>
      <section className="w-full py-12 md:py-20 bg-[#FDFDFD]">
        <div className="container mx-auto px-4">
          <HeroFeatureBadge text="FAQs" icon={<SparkleCluster />} />
          <h2 className="font-semibold text-[48px] text-[#213130]">Frequently asked questions</h2>
          <div className="px-3 mt-10">
            <Accordion type="single" collapsible className="w-full" defaultValue="item-0">
              {faqs.map((faq, index) => (
                <AccordionItem
                  key={index}
                  value={`item-${index}`}
                  data-testid={`faq-item-${index}`}
                  className={`group border-b border-black/10 last:border-b data-[state=open]:bg-[#FFEFE94D] px-4 ${
                    index === 0 ? "data-[state=open]:rounded-t-lg" : ""
                  }`}
                >
                  <AccordionTrigger className="text-left font-normal group-data-[state=open]:font-semibold [&>svg]:hidden hover:no-underline py-5 cursor-pointer">
                    <span className="flex-1 mt-2.5 text-[#252528]">{faq.question}</span>
                    <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[#F9432B1A] shrink-0 ml-4">
                      <Plus className="h-4 w-4 text-[#252528] block group-data-[state=open]:hidden" />
                      <Minus className="h-4 w-4 text-[#252528] hidden group-data-[state=open]:block" />
                    </div>
                  </AccordionTrigger>
                  <AccordionContent className="text-[#5B5A64] pb-5">{faq.answer}</AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </div>
        </div>
      </section>
    </>
  );
}
