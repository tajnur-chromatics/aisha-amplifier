"use client";

import {
  BarChart3,
  ChevronDown,
  type LucideIcon,
  Megaphone,
  MessageCircleQuestion,
  MessageSquare,
  Share2,
  Sparkles,
  Tags,
  UserRound,
} from "lucide-react";
import { type ReactNode, useState } from "react";
import { Button } from "@/components/ui/button";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { Skeleton } from "@/components/ui/skeleton";
import { formatDate } from "@/utils/date";
import { useUserAiPersonaProfiles } from "../hooks/use-ai-persona-profiles";
import type { UserAiPersonaProfile } from "../types/ai-persona-profile.types";
import { CopyableId } from "./copyable-id";
import { UserTabSectionHeader } from "./user-tab-section-header";

interface UserAiPersonaProfilesContainerProps {
  userId: number;
  embedded?: boolean;
}

export const UserAiPersonaProfilesContainer = ({ userId, embedded = false }: UserAiPersonaProfilesContainerProps) => {
  const { profiles, isLoading, error } = useUserAiPersonaProfiles(userId);

  if (isLoading) {
    return (
      <div className="space-y-4">
        {embedded ? (
          <section className="rounded-3xl border bg-card p-4 sm:p-5">
            <UserTabSectionHeader
              icon={Sparkles}
              label="AI personas"
              title="Persona strategy profiles"
              description="These profiles explain how the system is supposed to sound, persuade, and structure content for this user."
            />
            <div className="grid gap-4">
              <Skeleton className="h-[42rem] w-full rounded-xl" />
              <Skeleton className="h-[42rem] w-full rounded-xl" />
            </div>
          </section>
        ) : (
          <h1 className="text-2xl font-bold">User AI Persona Profiles</h1>
        )}
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-xl border border-dashed p-8 text-center">
        <p className="text-sm text-destructive">Failed to load AI persona profiles. Please try again.</p>
      </div>
    );
  }

  if (!profiles || profiles.length === 0) {
    return (
      <div className={embedded ? "" : "space-y-4"}>
        {embedded ? (
          <section className="rounded-3xl border bg-card p-4 sm:p-5">
            <UserTabSectionHeader
              icon={Sparkles}
              label="AI personas"
              title="Persona strategy profiles"
              description="These profiles explain how the system is supposed to sound, persuade, and structure content for this user."
            />
            <div className="rounded-xl border border-dashed p-8 text-center">
              <Sparkles className="mx-auto mb-2 h-8 w-8 text-muted-foreground" />
              <p className="text-sm text-muted-foreground">No AI persona profiles found for this user</p>
            </div>
          </section>
        ) : (
          <>
            <h1 className="text-2xl font-bold">User AI Persona Profiles</h1>
            <div className="rounded-xl border border-dashed p-8 text-center">
              <Sparkles className="mx-auto mb-2 h-8 w-8 text-muted-foreground" />
              <p className="text-sm text-muted-foreground">No AI persona profiles found for this user</p>
            </div>
          </>
        )}
      </div>
    );
  }

  const content = (
    <div className="grid gap-4">
      {profiles.map((profile) => (
        <PersonaProfileCard key={profile.userAiPersonaProfileId} profile={profile} />
      ))}
    </div>
  );

  if (!embedded) {
    return (
      <div className="space-y-4">
        <h1 className="text-2xl font-bold">User AI Persona Profiles</h1>
        {content}
      </div>
    );
  }

  return (
    <section className="rounded-3xl border bg-card p-4 sm:p-5">
      <UserTabSectionHeader
        icon={Sparkles}
        label="AI personas"
        title="Persona strategy profiles"
        description="These profiles explain how the system is supposed to sound, persuade, and structure content for this user."
        extra={
          <span className="rounded-full border bg-background/40 px-3 py-1 text-sm font-medium">
            {profiles.length} profile{profiles.length === 1 ? "" : "s"}
          </span>
        }
      />
      {content}
    </section>
  );
};

const PersonaProfileCard = ({ profile }: { profile: UserAiPersonaProfile }) => {
  const [technicalOpen, setTechnicalOpen] = useState(false);

  return (
    <article className="rounded-2xl border bg-card p-5 sm:p-6">
      <div className="space-y-4 border-b pb-5">
        <div className="flex min-w-0 items-start gap-3">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
            <Sparkles className="h-6 w-6" />
          </div>

          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="text-lg font-semibold text-foreground">{readableValue(profile.persona)}</h3>
              <span className="rounded-full border bg-background px-2.5 py-1 text-xs font-medium text-muted-foreground">
                {readableValue(profile.platform)}
              </span>
            </div>

            <div className="mt-1 flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
              <span>{readableValue(profile.pageName)}</span>
              <span className="text-muted-foreground/50">•</span>
              <span>{readableValue(profile.identityType)}</span>
              <span className="text-muted-foreground/50">•</span>
              <span>Created {formatDate(profile.createdAt)}</span>
            </div>

            <p className="mt-3 max-w-3xl text-sm leading-6 text-muted-foreground">{buildPersonaSummary(profile)}</p>
          </div>
        </div>

        <div className="grid gap-2 sm:grid-cols-2 xl:grid-cols-3">
          <MiniMetric label="Tone" value={readableValue(profile.tone)} />
          <MiniMetric label="Voice style" value={readableValue(profile.voiceStyle)} />
          <MiniMetric label="Emotion" value={readableValue(profile.emotionIntensity)} />
          <MiniMetric label="Sentiment" value={readableValue(profile.sentiment)} />
          <MiniMetric label="POV" value={readableValue(profile.pov)} />
          <MiniMetric
            label="Length"
            value={`${readableValue(profile.preferredLength)} · ${readableValue(profile.wordCountRange)}`}
          />
        </div>
      </div>

      <div className="mt-5 grid gap-4 xl:grid-cols-[minmax(0,1.35fr)_minmax(20rem,0.95fr)]">
        <div className="space-y-4">
          <section className="rounded-2xl border bg-background/30 p-4">
            <SectionHeader
              icon={BarChart3}
              label="Content mix"
              description="This tells support what the generated content is trying to prioritize."
            />

            <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
              <RatioCard label="Personal story" value={profile.ratioPersonalStory} />
              <RatioCard label="Teaching" value={profile.ratioTeaching} />
              <RatioCard label="Opinion" value={profile.ratioOpinion} />
              <RatioCard label="CTA" value={profile.ratioCTA} />
            </div>

            <div className="mt-4 grid gap-4 lg:grid-cols-2">
              <DataBlock
                label="Topics"
                value={<TagList items={splitList(profile.topics)} emptyLabel="No topics listed" tone="accent" />}
              />
              <DataBlock
                label="Keywords"
                value={<TagList items={splitList(profile.keywords)} emptyLabel="No keywords listed" tone="neutral" />}
              />
              <DataBlock label="Core messages" value={readableValue(profile.coreMessages)} />
              <DataBlock label="Signature phrases" value={readableValue(profile.signaturePhrases)} />
              <DataBlock label="Narrative archetype" value={readableValue(profile.narrativeArchetype)} />
              <DataBlock
                label="Content formats"
                value={
                  <TagList
                    items={splitList(profile.contentFormatPreference)}
                    emptyLabel="No format preference listed"
                    tone="neutral"
                  />
                }
              />
            </div>
          </section>

          <section className="rounded-2xl border bg-background/30 p-4">
            <SectionHeader
              icon={MessageCircleQuestion}
              label="Hook and CTA strategy"
              description="These settings explain how the system tries to open a post and what kind of ask it ends with."
            />

            <div className="grid gap-4 md:grid-cols-2">
              <DataBlock
                label="Hook types"
                value={
                  <TagList
                    items={splitList(profile.commonHookTypes)}
                    emptyLabel="No hook types listed"
                    tone="neutral"
                  />
                }
              />
              <DataBlock
                label="CTA setup"
                value={
                  <div className="space-y-2">
                    <InlineField label="Uses CTA" value={yesNo(profile.usesCTA)} />
                    <InlineField label="CTA type" value={readableValue(profile.ctaType)} />
                    <InlineField label="CTA placement" value={readableValue(profile.ctaPlacement)} />
                    <InlineField label="CTA tone" value={readableValue(profile.ctaTone)} />
                  </div>
                }
              />
              <DataBlock label="Hook tone" value={readableValue(profile.hookTone)} />
              <DataBlock label="Short first line" value={yesNo(profile.usesShortFirstLine)} />
              <DataBlock label="Hook emoji usage" value={readableValue(profile.hookEmojiUsage)} />
              <DataBlock label="Transition phrases" value={readableValue(profile.transitionPhrases)} />
            </div>
          </section>

          <section className="rounded-2xl border bg-background/30 p-4">
            <SectionHeader
              icon={MessageSquare}
              label="Writing mechanics"
              description="These details matter when support needs to compare expected writing style with generated output."
            />

            <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
              <MiniMetric label="Sentence length" value={readableValue(profile.sentenceLength)} />
              <MiniMetric label="Paragraph style" value={readableValue(profile.paragraphStyle)} />
              <MiniMetric label="Line breaks" value={readableValue(profile.lineBreakFrequency)} />
              <MiniMetric label="Rhetorical questions" value={readableValue(profile.rhetoricalQuestions)} />
              <MiniMetric label="Repetition" value={readableValue(profile.repetitionUsage)} />
              <MiniMetric label="Capitalization" value={readableValue(profile.capitalization)} />
              <MiniMetric label="Punctuation" value={readableValue(profile.punctuationPatterns)} />
              <MiniMetric label="Spacing" value={readableValue(profile.spacingStyle)} />
              <MiniMetric label="Hashtags" value={readableValue(profile.hashtagUsage)} />
              <MiniMetric label="Emoji frequency" value={readableValue(profile.emojiFrequency)} />
              <MiniMetric label="Emoji placement" value={readableValue(profile.emojiPlacement)} />
              <MiniMetric label="Slang" value={readableValue(profile.slangUsage)} />
              <MiniMetric label="Analogy usage" value={readableValue(profile.analogyUsage)} />
              <MiniMetric label="Humor style" value={readableValue(profile.humorStyle)} />
              <MiniMetric label="Gratitude usage" value={readableValue(profile.gratitudeUsage)} />
            </div>

            <div className="mt-4 rounded-xl border bg-card/60 p-4">
              <div className="text-[11px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">
                Emoji palette
              </div>
              <div className="mt-2 flex flex-wrap gap-2">
                <TagList items={splitList(profile.emojiTypes)} emptyLabel="No emojis listed" tone="neutral" />
              </div>
            </div>
          </section>
        </div>

        <div className="space-y-4">
          <section className="rounded-2xl border bg-background/30 p-4">
            <SectionHeader
              icon={Megaphone}
              label="Promotion behavior"
              description="This is where support can verify how commercially aggressive the persona is allowed to be."
            />

            <div className="grid gap-4">
              <DataBlock
                label="Brand mentions"
                value={
                  <div className="space-y-2">
                    <InlineField label="Mentions brands" value={yesNo(profile.mentionsBrands)} />
                    <InlineField label="Brand types" value={readableValue(profile.brandTypes)} />
                    <InlineField label="Brand attitude" value={readableValue(profile.brandAttitude)} />
                    <InlineField label="Promotion style" value={readableValue(profile.brandPromotionStyle)} />
                    <InlineField label="Positioning" value={readableValue(profile.brandPositioning)} />
                    <InlineField label="Frequency" value={readableValue(profile.brandFrequency)} />
                  </div>
                }
              />

              <DataBlock
                label="Own product promotion"
                value={
                  <div className="space-y-2">
                    <InlineField label="Promotes own products" value={yesNo(profile.promotesOwnProducts)} />
                    <InlineField label="Product types" value={readableValue(profile.productTypes)} />
                    <InlineField label="Promo frequency" value={readableValue(profile.promoFrequency)} />
                    <InlineField label="Promo style" value={readableValue(profile.promoStyle)} />
                    <InlineField label="Promo elements" value={readableValue(profile.commonPromoElements)} />
                  </div>
                }
              />
            </div>
          </section>

          <section className="rounded-2xl border bg-background/30 p-4">
            <SectionHeader
              icon={Share2}
              label="References and social behavior"
              description="These fields explain whether the persona points outward to people, references, and collaborators."
            />

            <div className="grid gap-4">
              <DataBlock
                label="References"
                value={
                  <div className="space-y-2">
                    <InlineField label="Uses references" value={yesNo(profile.usesReferences)} />
                    <InlineField label="Reference types" value={readableValue(profile.referenceTypes)} />
                    <InlineField label="Reference frequency" value={readableValue(profile.referenceFrequency)} />
                    <InlineField label="Reference style" value={readableValue(profile.referenceStyle)} />
                  </div>
                }
              />

              <DataBlock
                label="People and collaboration"
                value={
                  <div className="space-y-2">
                    <InlineField label="Mentions people" value={yesNo(profile.mentionsPeople)} />
                    <InlineField label="Tagging habit" value={readableValue(profile.taggingHabit)} />
                    <InlineField label="Praise style" value={readableValue(profile.praiseStyle)} />
                    <InlineField
                      label="Collaboration frequency"
                      value={readableValue(profile.collaborationFrequency)}
                    />
                  </div>
                }
              />
            </div>
          </section>

          <section className="rounded-2xl border bg-background/30 p-4">
            <SectionHeader
              icon={UserRound}
              label="Support summary"
              description="Quick facts admins usually need before they compare this persona to generated content."
            />

            <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-1">
              <MiniMetric label="Platform" value={readableValue(profile.platform)} />
              <MiniMetric label="Page" value={readableValue(profile.pageName)} />
              <MiniMetric label="Identity type" value={readableValue(profile.identityType)} />
              <MiniMetric label="Preferred length" value={readableValue(profile.preferredLength)} />
              <MiniMetric label="Word count range" value={readableValue(profile.wordCountRange)} />
            </div>
          </section>
        </div>
      </div>

      <Collapsible open={technicalOpen} onOpenChange={setTechnicalOpen}>
        <div className="mt-4 rounded-2xl border bg-background/20">
          <div className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <div className="text-xs font-semibold uppercase tracking-[0.16em] text-muted-foreground">
                Technical details
              </div>
              <p className="mt-1 text-sm text-muted-foreground">
                IDs and raw backend references live here for troubleshooting and copying.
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
              <TechnicalField
                label="Profile ID"
                value={<CopyableId value={profile.userAiPersonaProfileId} label="Persona Profile ID" />}
              />
              <TechnicalField label="User ID" value={<CopyableId value={profile.userId} label="User ID" />} />
              <TechnicalField
                label="User Unique ID"
                value={<CopyableId value={profile.userUniqueId} label="User Unique ID" className="max-w-full" />}
              />
              <TechnicalField
                label="User Page Token ID"
                value={<CopyableId value={profile.userPageTokenId} label="User Page Token ID" />}
              />
              <TechnicalField
                label="Social Token Reference"
                value={
                  <CopyableId value={profile.socialTokenReference} label="Social Token Reference" display="text" />
                }
              />
              <TechnicalField label="Created at" value={<span className="text-sm">{profile.createdAt}</span>} />
              <TechnicalField
                label="Platform"
                value={<span className="text-sm">{readableValue(profile.platform)}</span>}
              />
              <TechnicalField
                label="Page name"
                value={<span className="text-sm">{readableValue(profile.pageName)}</span>}
              />
              <TechnicalField
                label="Persona"
                value={<span className="text-sm">{readableValue(profile.persona)}</span>}
              />
            </div>
          </CollapsibleContent>
        </div>
      </Collapsible>
    </article>
  );
};

const SectionHeader = ({
  icon: Icon,
  label,
  description,
}: {
  icon: LucideIcon;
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
  <div className="rounded-xl border bg-card/60 px-3 py-2">
    <div className="text-[11px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">{label}</div>
    <div className="mt-1 text-sm font-medium text-foreground">{value}</div>
  </div>
);

const RatioCard = ({ label, value }: { label: string; value: number }) => (
  <div className="rounded-xl border bg-card/60 p-4 text-center">
    <div className="text-2xl font-semibold text-foreground">{value}%</div>
    <div className="mt-1 text-xs font-medium uppercase tracking-[0.16em] text-muted-foreground">{label}</div>
  </div>
);

const DataBlock = ({ label, value }: { label: string; value: string | ReactNode }) => (
  <div className="rounded-xl border bg-card/60 p-4">
    <div className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">
      <Tags className="h-3.5 w-3.5" />
      <span>{label}</span>
    </div>
    <div className="mt-3 text-sm leading-6 text-foreground">{value}</div>
  </div>
);

const InlineField = ({ label, value }: { label: string; value: string }) => (
  <div className="flex items-start justify-between gap-3 border-b border-border/60 pb-2 last:border-b-0 last:pb-0">
    <span className="text-sm text-muted-foreground">{label}</span>
    <span className="max-w-[60%] text-right text-sm font-medium text-foreground">{value}</span>
  </div>
);

const TechnicalField = ({ label, value }: { label: string; value: ReactNode }) => (
  <div className="rounded-xl border bg-card/60 p-3">
    <div className="text-[11px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">{label}</div>
    <div className="mt-1 break-all text-sm text-foreground">{value}</div>
  </div>
);

const TagList = ({ items, emptyLabel, tone }: { items: string[]; emptyLabel: string; tone: "accent" | "neutral" }) => {
  if (items.length === 0) {
    return <span className="text-sm text-muted-foreground">{emptyLabel}</span>;
  }

  return (
    <div className="flex flex-wrap gap-2">
      {items.map((item) => (
        <span
          key={item}
          className={
            tone === "accent"
              ? "rounded-full bg-primary/10 px-3 py-1 text-xs font-medium text-primary"
              : "rounded-full border bg-background px-3 py-1 text-xs font-medium text-foreground"
          }
        >
          {item}
        </span>
      ))}
    </div>
  );
};

const splitList = (value: string | null | undefined) =>
  value
    ?.split(/[\n,]+/)
    .map((item) => item.trim())
    .filter(Boolean) ?? [];

const readableValue = (value: string | null | undefined, fallback = "Not set") =>
  value && value.trim().length > 0 && value !== "Unknown" ? value : fallback;

const yesNo = (value: boolean) => (value ? "Yes" : "No");

const buildPersonaSummary = (profile: UserAiPersonaProfile) => {
  const hookSummary = profile.usesShortFirstLine
    ? "opens with a short first line"
    : "does not force a short opening line";
  return `${readableValue(profile.persona)} is a ${readableValue(profile.identityType).toLowerCase()} persona on ${readableValue(
    profile.platform,
  )} for ${readableValue(profile.pageName)}. It leans ${readableValue(profile.tone).toLowerCase()}, ${readableValue(
    profile.voiceStyle,
  ).toLowerCase()}, and ${readableValue(profile.sentiment).toLowerCase()}, usually ${hookSummary} and targets ${readableValue(
    profile.wordCountRange,
  )} words.`;
};
