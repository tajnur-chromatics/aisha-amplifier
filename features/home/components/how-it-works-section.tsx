import React from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Check } from "lucide-react";

const steps = [
  {
    number: "01",
    title: "Invitation & Account Setup",
    description:
      "Access to Aisha is provided by invitation. Once invited, complete a secure sign-up using your email and basic details, then log in to your account.",
    items: [
      "Invitation-only access",
      "Secure registration",
      "Login available after approval",
    ],
  },
  {
    number: "02",
    title: "Connect Social Accounts",
    description:
      "Use the Social Studio to securely connect your Facebook Pages and Instagram accounts. Connections follow platform authorization requirements.",
    items: [
      "Connect Facebook Pages",
      "Link Instagram Accounts",
      "Centralized account management",
    ],
  },
  {
    number: "03",
    title: "Content Collection & Archive",
    description:
      "Once connected, you can collect and store existing Facebook and Instagram posts for reference and internal archiving within the platform.",
    items: [
      "Collect existing posts",
      "Organized content archive",
      "Read-only reference use",
    ],
  },
  {
    number: "04",
    title: "Define Tone, Preferences & Audience",
    description:
      "Set content guidelines by choosing tone options, preferences, posting goals, and intended audiences. These settings guide how content is generated.",
    items: [
      "Choose tone options",
      "Set content preferences",
      "Define target audiences",
    ],
  },
  {
    number: "05",
    title: "Content Creation with AI Assistance",
    description:
      "Create text posts, images, and reels using AI-assisted tools guided by your prompts, tone settings, and saved preferences. You can also enable optional auto-generation, with all content available for review and approval before publishing.",
    items: [
      "Create posts, images, and reels",
      "Prompt-based and settings-guided generation",
      "Optional auto-generation",
      "Full review and approval before publishing",
    ],
  },
  {
    number: "06",
    title: "Schedule & Publish",
    description:
      "Schedule content using the built-in calendar view. Track scheduled, published, and upcoming posts across connected platforms.",
    items: [
      "Calendar-based scheduling",
      "Preview before publishing",
      "Visibility into published content",
    ],
  },
];

export default function HowItWorksSection() {
  return (
    <div className=" bg-card">
      <section
        className="w-full py-12 md:py-24 lg:py-32 max-w-7xl mx-auto"
        id="how-it-works"
      >
        <div className="container px-4 md:px-6">
          <div className="flex flex-col items-center justify-center space-y-4 text-center">
            <div className="space-y-2">
              <h2 className="text-3xl font-bold tracking-tighter sm:text-5xl">
                How It Works
              </h2>
              <p className="max-w-[900px] text-muted-foreground md:text-xl/relaxed lg:text-base/relaxed xl:text-xl/relaxed">
                From invitation to content publishing — here's how Aisha
                supports social media creation using AI-assisted tools and
                user-defined settings.
              </p>
            </div>
          </div>

          <div className="mx-auto grid max-w-6xl grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mt-12">
            {steps.map((step, index) => (
              <Card
                key={index}
                className="relative overflow-hidden border-primary/20"
              >
                <div className="absolute top-0 right-0 p-2 bg-primary/10 rounded-bl-lg">
                  <span className="font-bold text-lg text-primary">
                    {step.number}
                  </span>
                </div>
                <CardContent className="pt-12 pb-8 px-6">
                  <h3 className="text-xl font-bold mb-3 h-12">{step.title}</h3>
                  <p className="text-muted-foreground mb-4">
                    {step.description}
                  </p>
                  <ul className="space-y-2">
                    {step.items.map((item, idx) => (
                      <li key={idx} className="flex items-center text-sm">
                        <Check
                          className="h-4 w-4 mr-2 text-primary"
                          aria-hidden="true"
                        />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
