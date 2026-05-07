import TrendsIcon from "@/assets/icons/trends-icon";
import PenIcon from "@/assets/icons/pen-icon";
import BrainIcon from "@/assets/icons/brain-icon";
import { LayoutTemplate } from "lucide-react";
import TrendsBlurIcon from "@/assets/icons/icons-v2/trends-blur";
import MessageBlur from "@/assets/icons/icons-v2/message-blur";
import BrainBlurIcon from "@/assets/icons/icons-v2/brain-blur";

export interface CTAAction {
  id: string;
  button: {
    label: string;
    Icon: React.ComponentType;
    bgColor: string;
    hoverBgColor: string;
  };
  description: string;
  prompt: string;
  type?: "prompt" | "navigate";
  href?: string;
}

// AI Training users (showAiTraining = true)
export const aiTrainingCtaActions: CTAAction[] = [
  {
    id: "trends",
    button: {
      label: "Trends",
      Icon: TrendsBlurIcon,
      bgColor: "#2785FF26",
      hoverBgColor: "#2785FF40",
    },
    description: "What trends are gaining momentum in my niche right now?",
    prompt: "What trends are gaining momentum in my niche right now?",
  },
  {
    id: "optimize",
    button: {
      label: "Optimize Caption",
      Icon: MessageBlur,
      bgColor: "#FF33D626",
      hoverBgColor: "#FF33D640",
    },
    description: "Add emojis + rewrite this caption to boost engagement.",
    prompt: "Add emojis + rewrite this caption to boost engagement.",
  },
  {
    id: "brainstorm",
    button: {
      label: "Brainstorm",
      Icon: BrainBlurIcon,
      bgColor: "#FFC00026",
      hoverBgColor: "#FFC00040",
    },
    description:
      "Give me 3 high-converting hooks for a fashion product launch.",
    prompt: "Give me 3 high-converting hooks for a fashion product launch.",
  },
  {
    id: "use-template",
    button: {
      label: "Use Template",
      Icon: LayoutTemplate,
      bgColor: "#8B5CF626",
      hoverBgColor: "#8B5CF640",
    },
    description:
      "Choose from pre-built prompt templates for social media platforms.",
    prompt: "",
    type: "navigate",
    href: "/content-assistant/ai-templates",
  },
];

// Aisha users (showAiTraining = false)
export const aishaCtaActions: CTAAction[] = [
  {
    id: "trends",
    button: {
      label: "Trends",
      Icon: TrendsBlurIcon,
      bgColor: "#2785FF26",
      hoverBgColor: "#2785FF40",
    },
    description:
      "What themes and formats are popular in my niche these days based on my selected category and keywords?",
    prompt:
      "What themes and formats are popular in my niche these days based on my selected category and keywords?",
  },
  {
    id: "create",
    button: {
      label: "Create",
      Icon: MessageBlur,
      bgColor: "#FF33D626",
      hoverBgColor: "#FF33D640",
    },
    description:
      "Rewrite this caption and add emojis to make it clearer and more engaging.",
    prompt:
      "Rewrite this caption and add emojis to make it clearer and more engaging.",
  },
  {
    id: "brainstorm",
    button: {
      label: "Brainstorm",
      Icon: BrainBlurIcon,
      bgColor: "#FFC00026",
      hoverBgColor: "#FFC00040",
    },
    description:
      "Give me 3 scroll-stopping hooks for a fashion product launch that fit my brand guidelines.",
    prompt:
      "Give me 3 scroll-stopping hooks for a fashion product launch that fit my brand guidelines.",
  },
  {
    id: "use-template",
    button: {
      label: "Use Template",
      Icon: LayoutTemplate,
      bgColor: "#8B5CF626",
      hoverBgColor: "#8B5CF640",
    },
    description:
      "Choose from pre-built prompt templates for social media platforms.",
    prompt: "",
    type: "navigate",
    href: "/content-assistant/ai-templates",
  },
];

// Default export for backward compatibility - uses Aisha version
export const ctaActions = aishaCtaActions;
