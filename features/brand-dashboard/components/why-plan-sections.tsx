import type { SVGProps } from "react";
import {
  AlertTriangle,
  Calendar,
  Compass,
  Shield,
  Smartphone,
  Target,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import FacebookLogo from "@/assets/logos/facebook";
import InstagramLogo from "@/assets/logos/instagram";
import TikTokLogo from "@/assets/logos/tiktok";
import type {
  GoalBreakdownGoal,
  GoalBreakdownMilestone,
  GoalBreakdownPlatform,
  GoalBreakdownRisk,
} from "../types";

const PLATFORM_ICONS: Record<
  string,
  React.ComponentType<SVGProps<SVGSVGElement>>
> = {
  Facebook: FacebookLogo,
  Instagram: InstagramLogo,
  TikTok: TikTokLogo,
};

function formatDate(dateString: string): string {
  try {
    return new Intl.DateTimeFormat("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    }).format(new Date(dateString));
  } catch {
    return dateString;
  }
}

function SectionHeading({
  icon: Icon,
  title,
}: {
  icon: React.ComponentType<{ className?: string }>;
  title: string;
}) {
  return (
    <div className="flex items-center gap-2 mb-1.5">
      <div className="flex items-center justify-center w-7 h-7 rounded-lg bg-primary/10">
        <Icon className="w-3.5 h-3.5 text-primary" />
      </div>
      <h3 className="text-sm font-semibold">{title}</h3>
    </div>
  );
}

interface StrategicDirectionSectionProps {
  theme: string;
  audience: string;
}

export function StrategicDirectionSection({
  theme,
  audience,
}: StrategicDirectionSectionProps) {
  return (
    <section data-testid="why-plan-strategic-direction">
      <SectionHeading icon={Compass} title="Strategic Direction" />
      <div className="space-y-2 pl-9">
        <div>
          <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
            Theme
          </p>
          <p className="text-sm mt-0.5">{theme}</p>
        </div>
        <div>
          <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
            Target Audience
          </p>
          <p className="text-sm mt-0.5">{audience}</p>
        </div>
      </div>
    </section>
  );
}

interface KeyPlatformsSectionProps {
  platforms: GoalBreakdownPlatform[];
}

export function KeyPlatformsSection({ platforms }: KeyPlatformsSectionProps) {
  if (!platforms?.length) return null;

  return (
    <section data-testid="why-plan-key-platforms">
      <SectionHeading icon={Smartphone} title="Key Platforms" />
      <div className="grid gap-2 pl-9">
        {platforms.map((platform) => {
          const PlatformIcon = PLATFORM_ICONS[platform.PlatformName];
          return (
            <div
              key={platform.PlatformName}
              className="rounded-lg border bg-muted/30 p-2.5"
              data-testid={`why-plan-platform-${platform.PlatformName.toLowerCase()}`}
            >
              <div className="flex items-center gap-2 mb-1.5">
                {PlatformIcon ? (
                  <PlatformIcon className="w-4 h-4" />
                ) : (
                  <Smartphone className="w-4 h-4 text-muted-foreground" />
                )}
                <span className="text-sm font-medium">
                  {platform.PlatformName}
                </span>
              </div>
              <div className="space-y-1 text-sm text-muted-foreground">
                <p>
                  <span className="font-medium text-foreground">Role:</span>{" "}
                  {platform.Role}
                </p>
                <p>
                  <span className="font-medium text-foreground">Focus:</span>{" "}
                  {platform.ContentFocus}
                </p>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}

interface GoalsAndKpisSectionProps {
  goals: GoalBreakdownGoal[];
}

export function GoalsAndKpisSection({ goals }: GoalsAndKpisSectionProps) {
  if (!goals?.length) return null;

  return (
    <section data-testid="why-plan-goals">
      <SectionHeading icon={Target} title="Goals & KPIs" />
      <div className="space-y-2.5 pl-9">
        {goals.map((goal, index) => (
          <div key={index}>
            <p className="text-sm font-medium">{goal.Goal}</p>
            {goal.KPIs?.length > 0 && (
              <ul className="mt-1 space-y-1">
                {goal.KPIs.map((kpi, kpiIndex) => (
                  <li
                    key={kpiIndex}
                    className="flex items-start gap-2 text-sm text-muted-foreground"
                  >
                    <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-primary/60" />
                    {kpi}
                  </li>
                ))}
              </ul>
            )}
          </div>
        ))}
      </div>
    </section>
  );
}

interface TimelineSectionProps {
  milestones: GoalBreakdownMilestone[];
}

export function TimelineSection({ milestones }: TimelineSectionProps) {
  if (!milestones?.length) return null;

  return (
    <section data-testid="why-plan-timeline">
      <SectionHeading icon={Calendar} title="Timeline & Milestones" />
      <div className="space-y-2 pl-9">
        {milestones.map((milestone, index) => (
          <div
            key={index}
            className="rounded-lg border bg-muted/30 p-2.5"
            data-testid={`why-plan-milestone-${index}`}
          >
            <div className="flex items-center justify-between gap-2">
              <p className="text-sm font-medium">{milestone.Phase}</p>
              <Badge variant="outline" className="text-xs shrink-0">
                {formatDate(milestone.TargetDate)}
              </Badge>
            </div>
            <p className="text-sm text-muted-foreground mt-1">
              {milestone.Focus}
            </p>
          </div>
        ))}
      </div>
    </section>
  );
}

interface RiskFactorsSectionProps {
  risks: GoalBreakdownRisk[];
}

export function RiskFactorsSection({ risks }: RiskFactorsSectionProps) {
  if (!risks?.length) return null;

  return (
    <section data-testid="why-plan-risk-factors">
      <SectionHeading icon={AlertTriangle} title="Risk Factors" />
      <div className="space-y-2 pl-9">
        {risks.map((risk, index) => (
          <div
            key={index}
            className="rounded-lg border bg-muted/30 p-2.5"
            data-testid={`why-plan-risk-${index}`}
          >
            <div className="flex items-start gap-2">
              <AlertTriangle className="w-4 h-4 text-amber-500 mt-0.5 shrink-0" />
              <p className="text-sm">{risk.Risk}</p>
            </div>
            <div className="flex items-start gap-2 mt-1.5">
              <Shield className="w-4 h-4 text-green-500 mt-0.5 shrink-0" />
              <p className="text-sm text-muted-foreground">
                {risk.MitigationStrategy}
              </p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
