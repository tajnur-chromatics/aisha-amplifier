"use client";

import {
  Bot,
  Building2,
  ChevronDown,
  ExternalLink,
  Globe,
  MessageSquareReply,
  ShieldAlert,
  SlidersHorizontal,
} from "lucide-react";
import Image from "next/image";
import { type ReactNode, useState } from "react";
import ReactMarkdown from "react-markdown";
import rehypeSanitize from "rehype-sanitize";
import remarkGfm from "remark-gfm";
import { Button } from "@/components/ui/button";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { Skeleton } from "@/components/ui/skeleton";
import {
  AUTONOMY_OPTIONS,
  COMMENT_REPLY_PREFERENCE_OPTIONS,
} from "@/features/brand/utils/constants/brand-configuration.constants";
import { formatDate } from "@/utils/date";
import { useUserBrands } from "../hooks/use-user-brands";
import type { AdminUserBrand } from "../types/admin-user-page-preference.types";
import { UserTabSectionHeader } from "./user-tab-section-header";

interface UserBrandsContainerProps {
  userId: number;
  embedded?: boolean;
}

export const UserBrandsContainer = ({ userId, embedded = false }: UserBrandsContainerProps) => {
  const { brands, isLoading, error } = useUserBrands(userId);

  if (isLoading) {
    return (
      <div className="space-y-4">
        {embedded ? (
          <section className="rounded-3xl border bg-card p-4 sm:p-5">
            <UserTabSectionHeader
              icon={Building2}
              label="Brands"
              title="Brand workspaces connected to this user"
              description="Brands define the strategic context this user can publish for, including logos, voice, websites, and safety settings."
            />
            <div className="grid gap-4">
              <Skeleton className="h-48 w-full rounded-xl" />
              <Skeleton className="h-48 w-full rounded-xl" />
            </div>
          </section>
        ) : (
          <h1 className="text-2xl font-bold">User Brands</h1>
        )}
        <div className="grid gap-4">
          <Skeleton className="h-48 w-full rounded-xl" />
          <Skeleton className="h-48 w-full rounded-xl" />
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-8 border border-dashed rounded-xl text-center">
        <p className="text-sm text-destructive">Failed to load brands. Please try again.</p>
      </div>
    );
  }

  if (!brands || brands.length === 0) {
    return (
      <section className="rounded-3xl border bg-card p-4 sm:p-5">
        {embedded ? (
          <UserTabSectionHeader
            icon={Building2}
            label="Brands"
            title="Brand workspaces connected to this user"
            description="Brands define the strategic context this user can publish for, including logos, voice, websites, and safety settings."
          />
        ) : (
          <h1 className="text-2xl font-bold">User Brands</h1>
        )}
        <div className="rounded-xl border border-dashed p-8 text-center">
          <Building2 className="mx-auto mb-2 h-8 w-8 text-muted-foreground" />
          <p className="text-sm text-muted-foreground">No brands found for this user</p>
        </div>
      </section>
    );
  }

  return (
    <section className="rounded-3xl border bg-card p-4 sm:p-5">
      <UserTabSectionHeader
        icon={Building2}
        label="Brands"
        title="Brand workspaces connected to this user"
        description="Brands define the strategic context this user can publish for, including logos, voice, websites, and safety settings."
        extra={
          <span className="rounded-full border bg-background/40 px-3 py-1 text-sm font-medium">
            {brands.length} brand{brands.length === 1 ? "" : "s"}
          </span>
        }
      />
      <div className="grid gap-4">
        {brands.map((brand) => (
          <BrandCard key={brand.brandId} brand={brand} />
        ))}
      </div>
    </section>
  );
};

const BrandCard = ({ brand }: { brand: AdminUserBrand }) => {
  const [technicalOpen, setTechnicalOpen] = useState(false);
  const autonomy = AUTONOMY_OPTIONS.find((option) => option.value === brand.autonomyType);
  const replyPreference = COMMENT_REPLY_PREFERENCE_OPTIONS.find(
    (option) => option.value === brand.commentReplyPreference,
  );
  const websites = splitMultiValue(brand.websites);
  const sensitiveTopics = splitMultiValue(brand.sensitiveTopics);
  const forbiddenTopics = splitMultiValue(brand.forbiddenTopics);
  const safetyDetections = [
    { label: "Offensive language", enabled: brand.detectOffensiveLanguage },
    { label: "Violence", enabled: brand.detectViolence },
    { label: "Hate speech", enabled: brand.detectHateSpeech },
    { label: "Misinformation", enabled: brand.detectMisinformation },
    { label: "Political bias", enabled: brand.detectPoliticalBias },
    {
      label: "Sensitive personal info",
      enabled: brand.detectSensitivePersonalInfo,
    },
  ];

  return (
    <article className="rounded-2xl border bg-card p-5 sm:p-6">
      <div className="grid gap-4 border-b pb-5 xl:grid-cols-[minmax(0,1fr)_18rem]">
        <div className="flex min-w-0 items-start gap-3">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-muted">
            {brand.logoUrl ? (
              <Image src={brand.logoUrl} alt={brand.name} width={32} height={32} className="h-8 w-8 object-contain" />
            ) : (
              <Building2 className="h-6 w-6 text-muted-foreground" />
            )}
          </div>

          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="text-lg font-semibold text-foreground">{brand.name}</h3>
              <span
                className={
                  brand.isActive
                    ? "rounded-full bg-emerald-100 px-2.5 py-1 text-xs font-medium text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-300"
                    : "rounded-full bg-muted px-2.5 py-1 text-xs font-medium text-muted-foreground"
                }
              >
                {brand.isActive ? "Active" : "Inactive"}
              </span>
            </div>

            <div className="mt-1 flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
              <span>{readableValue(brand.categories, "No category set")}</span>
              <span className="text-muted-foreground/50">•</span>
              <span>Created {formatDate(brand.createdAt)}</span>
            </div>

            <p className="mt-3 max-w-3xl text-sm leading-6 text-muted-foreground">
              {readableValue(brand.description, "No brand summary is stored for this workspace yet.")}
            </p>
          </div>
        </div>

        <div className="grid gap-2 self-start sm:grid-cols-2 xl:grid-cols-1">
          <MiniMetric label="Voice" value={readableValue(brand.brandVoice)} />
          <MiniMetric label="Target audience" value={readableValue(brand.targetAudience)} />
          <MiniMetric label="Creativity" value={formatPercent(brand.creativityRange)} />
          <MiniMetric label="Risk sensitivity" value={formatPercent(brand.riskSensitivity)} />
        </div>
      </div>

      <div className="grid gap-4 pt-5 xl:grid-cols-[minmax(0,1.45fr)_minmax(20rem,0.95fr)]">
        <section className="rounded-2xl border bg-background/30 p-4">
          <SectionBlockHeader
            icon={Building2}
            label="Brand context"
            description="This is the strategic context the AI should write and publish within."
          />

          <div className="grid gap-4">
            <DataPoint
              label="Website"
              value={
                websites.length > 0 ? (
                  <div className="flex flex-wrap gap-2">
                    {websites.map((website) => (
                      <a
                        key={website}
                        href={websiteHref(website)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 rounded-full border bg-card px-3 py-1 text-xs font-medium text-foreground transition-colors hover:border-primary/40 hover:text-primary"
                      >
                        <Globe className="h-3.5 w-3.5" />
                        <span className="max-w-[16rem] truncate">{website}</span>
                        <ExternalLink className="h-3 w-3" />
                      </a>
                    ))}
                  </div>
                ) : (
                  "Not set"
                )
              }
            />

            <div className="rounded-xl border bg-card/60 p-4">
              <div className="text-[11px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">
                Brand brief
              </div>
              {brand.brandProfile ? (
                <div className="mt-3 max-h-[28rem] overflow-y-auto pr-2">
                  <div className="prose prose-sm max-w-none dark:prose-invert prose-headings:text-foreground prose-headings:font-semibold prose-headings:tracking-tight prose-h1:text-lg prose-h2:mt-6 prose-h2:border-b prose-h2:border-border/60 prose-h2:pb-2 prose-h2:text-base prose-h3:mt-4 prose-h3:text-sm prose-h3:uppercase prose-h3:tracking-[0.16em] prose-p:text-sm prose-p:leading-7 prose-p:text-muted-foreground prose-li:text-sm prose-li:leading-7 prose-li:text-muted-foreground prose-strong:text-foreground prose-a:text-primary prose-a:no-underline hover:prose-a:underline">
                    <ReactMarkdown remarkPlugins={[remarkGfm]} rehypePlugins={[rehypeSanitize]}>
                      {brand.brandProfile}
                    </ReactMarkdown>
                  </div>
                </div>
              ) : (
                <p className="mt-2 text-sm leading-6 text-muted-foreground">No brand brief has been generated yet.</p>
              )}
            </div>
          </div>
        </section>

        <section className="rounded-2xl border bg-background/30 p-4">
          <div className="space-y-4">
            <div className="rounded-2xl border bg-card/60 p-4">
              <SectionBlockHeader
                icon={Bot}
                label="AI behavior"
                description="These settings define how independently and how aggressively the brand operates."
              />

              <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-1">
                <BehaviorCard
                  icon={Bot}
                  label="Autonomy"
                  value={autonomy?.label ?? "Not set"}
                  description={autonomy?.description ?? "No autonomy mode is configured yet."}
                />
                <BehaviorCard
                  icon={MessageSquareReply}
                  label="Comment replies"
                  value={replyPreference?.label ?? `Preference ${brand.commentReplyPreference}`}
                  description={replyPreference?.description ?? "No reply preference description available."}
                />
                <BehaviorCard
                  icon={SlidersHorizontal}
                  label="Daily post limit"
                  value={`${brand.maxDailyPosts} posts/day`}
                  description="Maximum posts the automation is allowed to publish per day."
                />
              </div>
            </div>

            <div className="rounded-2xl border bg-card/60 p-4">
              <div className="text-xs font-semibold uppercase tracking-[0.16em] text-muted-foreground">
                Tuning summary
              </div>
              <p className="mt-2 text-sm leading-6 text-muted-foreground">
                Creativity is {formatPercent(brand.creativityRange).toLowerCase()} and risk sensitivity is{" "}
                {formatPercent(brand.riskSensitivity).toLowerCase()}.
              </p>
              <div className="mt-3 grid gap-2 sm:grid-cols-2 xl:grid-cols-2">
                <MiniMetric label="Creativity range" value={formatPercent(brand.creativityRange)} />
                <MiniMetric label="Risk sensitivity" value={formatPercent(brand.riskSensitivity)} />
              </div>
            </div>
          </div>
        </section>
      </div>

      <section className="mt-4 rounded-2xl border bg-background/30 p-4">
        <SectionBlockHeader
          icon={ShieldAlert}
          label="Guardrails"
          description="Detection toggles and restricted-topic lists define what the brand should avoid or flag."
        />

        <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
          <div className="space-y-3">
            <div className="text-xs font-semibold uppercase tracking-[0.16em] text-muted-foreground">
              Safety detections
            </div>
            <div className="flex flex-wrap gap-2">
              {safetyDetections.map((item) => (
                <span
                  key={item.label}
                  className={
                    item.enabled
                      ? "rounded-full bg-emerald-100 px-3 py-1 text-xs font-medium text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-300"
                      : "rounded-full border bg-card px-3 py-1 text-xs font-medium text-muted-foreground"
                  }
                >
                  {item.label}: {item.enabled ? "On" : "Off"}
                </span>
              ))}
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <TopicPanel
              title="Sensitive topics"
              description="Topics the model should treat carefully."
              items={sensitiveTopics}
            />
            <TopicPanel
              title="Forbidden topics"
              description="Topics the model should avoid entirely."
              items={forbiddenTopics}
            />
          </div>
        </div>
      </section>

      <Collapsible open={technicalOpen} onOpenChange={setTechnicalOpen}>
        <div className="mt-4 rounded-2xl border bg-background/20">
          <div className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <div className="text-xs font-semibold uppercase tracking-[0.16em] text-muted-foreground">
                Technical details
              </div>
              <p className="mt-1 text-sm text-muted-foreground">
                IDs, raw source values, and timestamps live here for troubleshooting.
              </p>
            </div>

            <CollapsibleTrigger asChild>
              <Button variant="ghost" className="self-start">
                {technicalOpen ? "Hide details" : "Show details"}
                <ChevronDown className={`ml-2 h-4 w-4 transition-transform ${technicalOpen ? "rotate-180" : ""}`} />
              </Button>
            </CollapsibleTrigger>
          </div>

          <CollapsibleContent>
            <div className="grid gap-3 border-t p-4 sm:grid-cols-2 xl:grid-cols-3">
              <TechnicalField label="Brand ID" value={String(brand.brandId)} />
              <TechnicalField label="User ID" value={String(brand.userId)} />
              <TechnicalField label="Created at" value={brand.createdAt} />
              <TechnicalField label="Logo URL" value={readableValue(brand.logoUrl)} />
              <TechnicalField label="Raw categories" value={readableValue(brand.categories)} />
              <TechnicalField label="Raw websites" value={readableValue(brand.websites)} />
              <TechnicalField label="Autonomy type" value={String(brand.autonomyType)} />
              <TechnicalField label="Comment reply preference" value={String(brand.commentReplyPreference)} />
              <TechnicalField label="Max daily posts" value={String(brand.maxDailyPosts)} />
              <TechnicalField label="Creativity range" value={String(brand.creativityRange)} />
              <TechnicalField label="Risk sensitivity" value={String(brand.riskSensitivity)} />
              <TechnicalField label="Active" value={brand.isActive ? "true" : "false"} />
            </div>
          </CollapsibleContent>
        </div>
      </Collapsible>
    </article>
  );
};

const SectionBlockHeader = ({
  icon: Icon,
  label,
  description,
}: {
  icon: typeof Building2;
  label: string;
  description: string;
}) => (
  <div className="mb-4 flex items-start gap-3">
    <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary/10 text-primary">
      <Icon className="h-4 w-4" />
    </div>
    <div>
      <div className="text-xs font-semibold uppercase tracking-[0.16em] text-muted-foreground">{label}</div>
      <p className="mt-1 text-sm leading-6 text-muted-foreground">{description}</p>
    </div>
  </div>
);

const MiniMetric = ({ label, value }: { label: string; value: string }) => (
  <div className="rounded-xl border bg-background/30 px-3 py-2">
    <div className="text-[11px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">{label}</div>
    <div className="mt-1 text-sm font-medium text-foreground">{value}</div>
  </div>
);

const DataPoint = ({ label, value }: { label: string; value: string | ReactNode }) => (
  <div className="rounded-xl border bg-card/60 p-4">
    <div className="text-[11px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">{label}</div>
    <div className="mt-2 text-sm leading-6 text-foreground">{value}</div>
  </div>
);

const BehaviorCard = ({
  icon: Icon,
  label,
  value,
  description,
}: {
  icon: typeof Bot;
  label: string;
  value: string;
  description: string;
}) => (
  <div className="rounded-xl border bg-card/60 p-4">
    <div className="flex items-center gap-2 text-muted-foreground">
      <Icon className="h-4 w-4" />
      <span className="text-[11px] font-semibold uppercase tracking-[0.16em]">{label}</span>
    </div>
    <div className="mt-2 text-sm font-semibold text-foreground">{value}</div>
    <p className="mt-1 text-sm leading-6 text-muted-foreground">{description}</p>
  </div>
);

const TopicPanel = ({ title, description, items }: { title: string; description: string; items: string[] }) => (
  <div className="rounded-xl border bg-card/60 p-4">
    <div className="text-xs font-semibold uppercase tracking-[0.16em] text-muted-foreground">{title}</div>
    <p className="mt-1 text-sm text-muted-foreground">{description}</p>
    <div className="mt-3 flex flex-wrap gap-2">
      {items.length > 0 ? (
        items.map((item) => (
          <span key={item} className="rounded-full border bg-background px-3 py-1 text-xs font-medium text-foreground">
            {item}
          </span>
        ))
      ) : (
        <span className="text-sm text-muted-foreground">None listed</span>
      )}
    </div>
  </div>
);

const TechnicalField = ({ label, value }: { label: string; value: string }) => (
  <div className="rounded-xl border bg-card/60 p-3">
    <div className="text-[11px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">{label}</div>
    <div className="mt-1 break-all text-sm text-foreground">{value}</div>
  </div>
);

const splitMultiValue = (value: string | null | undefined) =>
  value
    ?.split(/[\n,]+/)
    .map((item) => item.trim())
    .filter(Boolean) ?? [];

const readableValue = (value: string | null | undefined, fallback = "Not set") =>
  value && value.trim().length > 0 ? value : fallback;

const formatPercent = (value: number | null | undefined) => {
  if (typeof value !== "number") return "Not set";
  return `${value}%`;
};

const websiteHref = (website: string) => (/^https?:\/\//i.test(website) ? website : `https://${website}`);
