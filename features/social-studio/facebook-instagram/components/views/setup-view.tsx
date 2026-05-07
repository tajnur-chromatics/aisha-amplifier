"use client";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  ArrowLeft,
  ChevronRight,
  Cog,
  Database,
  Layers,
  Shield,
  UsersRound,
  Wand2,
} from "lucide-react";
import { useRouter } from "next/navigation";

interface SetupViewProps {
  onBack?: () => void;
}

export default function SetupView({ onBack }: SetupViewProps) {
  const router = useRouter();

  const setupOptions = [
    {
      icon: Layers,
      title: "Manage Connected Pages",
      description: "Add or remove Facebook pages and Instagram accounts",
      onClick: () =>
        router.push("/social-studio/facebook-instagram/onboarding?step=2"),
    },
    {
      icon: Cog,
      title: "Configure Preferences",
      description: "Set posting times, content types, and AI behavior",
      onClick: () =>
        router.push("/social-studio/facebook-instagram/onboarding?step=3"),
    },
    {
      icon: UsersRound,
      title: "Define Audience Target",
      description:
        "Define your ideal audience to help the AI create targeted content for them.",
      onClick: () =>
        router.push("/social-studio/facebook-instagram/onboarding?step=4"),
    },
    {
      icon: Wand2,
      title: "Customize AI Prompts",
      description:
        "Personalize AI content by defining your unique brand voice, style, and preferences.",
      onClick: () =>
        router.push("/social-studio/facebook-instagram/onboarding?step=5"),
    },
    {
      icon: Shield,
      title: "Manage Guardrails and Safety",
      description:
        "Set safety rules and workflows to ensure content meets your brand standards.",
      onClick: () =>
        router.push("/social-studio/facebook-instagram/onboarding?step=6"),
    },
    {
      icon: Database,
      title: "Collect More Content Data",
      description:
        "Gather posts and engagement data to understand your content style.",
      onClick: () =>
        router.push("/social-studio/facebook-instagram/onboarding?step=7"),
    },
  ];

  return (
    <div className="w-full space-y-6">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Button
          variant="ghost"
          size="icon"
          onClick={onBack || (() => router.push("/social-studio/"))}
          className="h-8 w-8"
        >
          <ArrowLeft className="h-4 w-4" />
        </Button>
        <div>
          <h2 className="text-2xl font-bold">Setup & Configuration</h2>
          <p className="text-muted-foreground">
            Manage your social media settings and preferences
          </p>
        </div>
      </div>

      {/* Setup Options */}
      <div className="grid grid-cols-2 gap-4">
        {setupOptions.map((option, index) => {
          const Icon = option.icon;
          return (
            <Card
              key={index}
              className="p-6 hover:bg-muted/50 transition-colors cursor-pointer"
              onClick={option.onClick}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className="p-3 bg-primary/10 rounded-lg">
                    <Icon className="h-6 w-6 text-primary" />
                  </div>
                  <div>
                    <h3 className="font-semibold mb-1">{option.title}</h3>
                    <p className="text-sm text-muted-foreground">
                      {option.description}
                    </p>
                  </div>
                </div>
                <ChevronRight className="h-5 w-5 text-muted-foreground" />
              </div>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
