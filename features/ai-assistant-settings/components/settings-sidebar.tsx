"use client";

import { useAuth } from "@/context/auth/auth-context";
import { cn } from "@/lib/utils";
import { Users, Shield, UserCog } from "lucide-react";

interface SettingsSidebarProps {
  currentSection: string;
  onSectionClick: (section: string) => void;
  className?: string;
}

const SIDEBAR_SECTIONS = [
  {
    id: "audience",
    name: "Target Audiences",
    description: "Define who you're creating content for",
    icon: Users,
  },
  {
    id: "persona",
    name: "AI Persona",
    description: "Your Persona profile customization.",
    icon: UserCog,
  },
  {
    id: "safety",
    name: "Guardrails & Safety",
    description: "Set safety rules and approval workflows",
    icon: Shield,
  },
];

export default function SettingsSidebar({
  currentSection,
  onSectionClick,
  className,
}: SettingsSidebarProps) {
  const { user } = useAuth();

  const filteredSections = SIDEBAR_SECTIONS.filter(
    (section) => !(section.id === "persona" && user?.userType === "Bento"),
  );

  return (
    <div
      className={cn(
        "bg-white/20 dark:bg-white/5 rounded-3xl py-6 px-5 space-y-5",
        className,
      )}
    >
      {/* Header */}
      <div>
        <h2 className="text-xl font-medium text-foreground leading-[1.2] mb-1">
          AI Assistant Settings
        </h2>
        <p className="text-sm font-normal text-muted-foreground leading-[1.4]">
          Configure your AI behavior and safety settings
        </p>
      </div>

      {/* Sections */}
      <div className="space-y-4">
        {filteredSections.map((section) => {
          const isActive = currentSection === section.id;
          const Icon = section.icon;

          return (
            <button
              key={section.id}
              onClick={() => onSectionClick(section.id)}
              className={cn(
                "w-full flex items-center gap-3 py-2 pr-3 pl-2 rounded-full text-left transition-all duration-200 cursor-pointer",
                "focus:outline-none",
                isActive && "bg-white/55 dark:bg-white/10",
                !isActive && "hover:bg-white/30 dark:hover:bg-white/10",
              )}
            >
              {/* Icon */}
              <div
                className={cn(
                  "flex-shrink-0 w-10 h-10 rounded-full flex items-center justify-center transition-colors",
                  isActive && "bg-primary text-white",
                  !isActive &&
                    "bg-white/50 dark:bg-white/10 text-muted-foreground",
                )}
              >
                <Icon className="w-5 h-5" strokeWidth={2} />
              </div>

              {/* Content */}
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  <h3
                    className={cn(
                      "text-sm font-medium leading-none",
                      isActive && "text-foreground",
                      !isActive && "text-foreground/80",
                    )}
                  >
                    {section.name}
                  </h3>
                </div>
                <p
                  className={cn(
                    "text-[0.625rem] font-normal leading-none",
                    isActive && "text-muted-foreground",
                    !isActive && "text-muted-foreground/70",
                  )}
                >
                  {section.description}
                </p>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
