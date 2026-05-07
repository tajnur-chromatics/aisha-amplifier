"use client";

import { ChevronDown, Files, ImageIcon, Languages, type LucideIcon } from "lucide-react";
import { type ReactNode, useState } from "react";
import { Button } from "@/components/ui/button";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { Skeleton } from "@/components/ui/skeleton";
import { formatDate } from "@/utils/date";
import { useUserPagePreferencesAdmin } from "../hooks/use-user-page-preferences-admin";
import type { AdminUserPagePreference } from "../types/admin-user-page-preference.types";
import { CopyableId } from "./copyable-id";
import { UserTabSectionHeader } from "./user-tab-section-header";

interface UserPagePreferencesContainerProps {
  userId: number;
  embedded?: boolean;
}

export const UserPagePreferencesContainer = ({ userId, embedded = false }: UserPagePreferencesContainerProps) => {
  const { preferences, isLoading, error } = useUserPagePreferencesAdmin(userId);

  if (isLoading) {
    return (
      <div className="space-y-4">
        {embedded ? (
          <section className="rounded-3xl border bg-card p-4 sm:p-5">
            <UserTabSectionHeader
              icon={Languages}
              label="Page preferences"
              title="Publishing preferences by page"
              description="These settings explain what kind of content each connected page should receive and how reference images are handled."
            />
            <div className="grid gap-4">
              <Skeleton className="h-[28rem] w-full rounded-xl" />
              <Skeleton className="h-[28rem] w-full rounded-xl" />
            </div>
          </section>
        ) : (
          <h1 className="text-2xl font-bold">User Page Preferences</h1>
        )}
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-xl border border-dashed p-8 text-center">
        <p className="text-sm text-destructive">Failed to load page preferences. Please try again.</p>
      </div>
    );
  }

  if (!preferences || preferences.length === 0) {
    return (
      <div className={embedded ? "" : "space-y-4"}>
        {embedded ? (
          <section className="rounded-3xl border bg-card p-4 sm:p-5">
            <UserTabSectionHeader
              icon={Languages}
              label="Page preferences"
              title="Publishing preferences by page"
              description="These settings explain what kind of content each connected page should receive and how reference images are handled."
            />
            <div className="rounded-xl border border-dashed p-8 text-center">
              <Languages className="mx-auto mb-2 h-8 w-8 text-muted-foreground" />
              <p className="text-sm text-muted-foreground">No page preferences found for this user</p>
            </div>
          </section>
        ) : (
          <>
            <h1 className="text-2xl font-bold">User Page Preferences</h1>
            <div className="rounded-xl border border-dashed p-8 text-center">
              <Languages className="mx-auto mb-2 h-8 w-8 text-muted-foreground" />
              <p className="text-sm text-muted-foreground">No page preferences found for this user</p>
            </div>
          </>
        )}
      </div>
    );
  }

  const content = (
    <div className="grid gap-4">
      {preferences.map((preference) => (
        <PagePreferenceCard key={preference.pagePreferenceId} preference={preference} />
      ))}
    </div>
  );

  if (!embedded) {
    return (
      <div className="space-y-4">
        <h1 className="text-2xl font-bold">User Page Preferences</h1>
        {content}
      </div>
    );
  }

  return (
    <section className="rounded-3xl border bg-card p-4 sm:p-5">
      <UserTabSectionHeader
        icon={Languages}
        label="Page preferences"
        title="Publishing preferences by page"
        description="These settings explain what kind of content each connected page should receive and how reference images are handled."
        extra={
          <span className="rounded-full border bg-background/40 px-3 py-1 text-sm font-medium">
            {preferences.length} preference{preferences.length === 1 ? "" : "s"}
          </span>
        }
      />
      {content}
    </section>
  );
};

const PagePreferenceCard = ({ preference }: { preference: AdminUserPagePreference }) => {
  const [technicalOpen, setTechnicalOpen] = useState(false);
  const subContents = splitList(preference.subContents);
  const postTypes = splitList(preference.postTypes);
  const audiences = splitList(preference.targetAudience);
  const referenceImageUrls = splitList(preference.referenceImageUrls);

  return (
    <article className="rounded-2xl border bg-card p-5 sm:p-6">
      <div className="space-y-4 border-b pb-5">
        <div className="flex min-w-0 items-start gap-3">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
            <Languages className="h-6 w-6" />
          </div>

          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="text-lg font-semibold text-foreground">{readableValue(preference.pageName)}</h3>
              <span className="rounded-full border bg-background px-2.5 py-1 text-xs font-medium text-muted-foreground">
                {readableValue(preference.language)}
              </span>
            </div>

            <div className="mt-1 flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
              <span>{readableValue(preference.mainContent)}</span>
              <span className="text-muted-foreground/50">•</span>
              <span>Created {formatDate(preference.createdAt)}</span>
            </div>

            <p className="mt-3 max-w-3xl text-sm leading-6 text-muted-foreground">
              {buildPreferenceSummary(preference)}
            </p>
          </div>
        </div>

        <div className="grid gap-2 sm:grid-cols-2 xl:grid-cols-3">
          <MiniMetric label="Language" value={readableValue(preference.language)} />
          <MiniMetric label="Main content" value={readableValue(preference.mainContent)} />
          <MiniMetric label="Post types" value={postTypes.length > 0 ? postTypes.join(", ") : "Not set"} />
          <MiniMetric label="Max daily posts" value={String(preference.maxDailyPosts)} />
          <MiniMetric label="Strict references" value={preference.strictlyFollowReferenceImages ? "Yes" : "No"} />
        </div>
      </div>

      <div className="mt-5 space-y-4">
        <section className="rounded-2xl border bg-background/30 p-4">
          <SectionHeader
            icon={Files}
            label="Content targeting"
            description="This is the publishing brief support should compare against generated content."
          />

          <div className="grid gap-4 lg:grid-cols-2">
            <DataBlock
              label="Sub contents"
              value={<TagList items={subContents} emptyLabel="No sub contents listed" tone="accent" />}
            />
            <DataBlock
              label="Post types"
              value={<TagList items={postTypes} emptyLabel="No post types listed" tone="neutral" />}
            />
            <DataBlock
              label="Target audiences"
              value={<TagList items={audiences} emptyLabel="No target audience listed" tone="neutral" />}
            />
            <DataBlock label="Main content" value={readableValue(preference.mainContent)} />
          </div>
        </section>

        <section className="rounded-2xl border bg-background/30 p-4">
          <SectionHeader
            icon={ImageIcon}
            label="Reference image handling"
            description="This section shows whether reference images are present and how strictly the backend says they should influence content."
          />

          <div className="grid gap-4 lg:grid-cols-2">
            <DataBlock
              label="Reference status"
              value={
                <div className="space-y-2">
                  <InlineField label="Reference preference level" value={String(preference.referenceImagePreference)} />
                  <InlineField
                    label="Strictly follow references"
                    value={preference.strictlyFollowReferenceImages ? "Yes" : "No"}
                  />
                  <InlineField label="Reference note" value={readableValue(preference.referenceImageUsageNote)} />
                  <InlineField label="Reference image count" value={String(referenceImageUrls.length)} />
                </div>
              }
            />

            <DataBlock
              label="Reference image URLs"
              value={
                referenceImageUrls.length > 0 ? (
                  <div className="space-y-2">
                    {referenceImageUrls.map((url, index) => (
                      <a
                        key={`${url}-${index}`}
                        href={withHttp(url)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="block truncate rounded-lg border bg-background px-3 py-2 text-sm text-foreground transition-colors hover:border-primary/40 hover:text-primary"
                      >
                        {url}
                      </a>
                    ))}
                  </div>
                ) : (
                  <span className="text-sm text-muted-foreground">No reference images attached</span>
                )
              }
            />
          </div>
        </section>
      </div>

      <Collapsible open={technicalOpen} onOpenChange={setTechnicalOpen}>
        <div className="mt-4 rounded-2xl border bg-background/20">
          <div className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <div className="text-xs font-semibold uppercase tracking-[0.16em] text-muted-foreground">
                Technical details
              </div>
              <p className="mt-1 text-sm text-muted-foreground">
                IDs and raw backend values live here for troubleshooting and copying.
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
                label="Page Preference ID"
                value={<CopyableId value={preference.pagePreferenceId} label="Page Preference ID" />}
              />
              <TechnicalField label="User ID" value={<CopyableId value={preference.userId} label="User ID" />} />
              <TechnicalField
                label="User Page Token ID"
                value={<CopyableId value={preference.userPageTokenId} label="User Page Token ID" />}
              />
              <TechnicalField label="Created at" value={<span className="text-sm">{preference.createdAt}</span>} />
              <TechnicalField
                label="Reference image URLs"
                value={
                  <CopyableId
                    value={preference.referenceImageUrls}
                    label="Reference Image URLs"
                    display="text"
                    className="max-w-full"
                  />
                }
              />
              <TechnicalField
                label="Reference image note"
                value={
                  <CopyableId
                    value={preference.referenceImageUsageNote}
                    label="Reference Image Usage Note"
                    display="text"
                    className="max-w-full"
                  />
                }
              />
              <TechnicalField
                label="Reference preference"
                value={<span className="text-sm">{String(preference.referenceImagePreference)}</span>}
              />
              <TechnicalField
                label="Strictly follow references"
                value={<span className="text-sm">{preference.strictlyFollowReferenceImages ? "true" : "false"}</span>}
              />
              <TechnicalField
                label="Post types raw"
                value={<span className="text-sm">{readableValue(preference.postTypes)}</span>}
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

const DataBlock = ({ label, value }: { label: string; value: ReactNode }) => (
  <div className="rounded-xl border bg-card/60 p-4">
    <div className="text-[11px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">{label}</div>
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
      {items.map((item, index) => (
        <span
          key={`${item}-${index}`}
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
  value && value.trim().length > 0 ? value : fallback;

const withHttp = (value: string) => (/^https?:\/\//i.test(value) ? value : `https://${value}`);

const buildPreferenceSummary = (preference: AdminUserPagePreference) => {
  const postTypes = splitList(preference.postTypes);
  const audiences = splitList(preference.targetAudience);
  const audienceSummary = audiences.length > 0 ? `aimed at ${audiences.join(", ")}` : "with no target audience set";

  return `${readableValue(preference.pageName)} is configured for ${readableValue(
    preference.mainContent,
  ).toLowerCase()} content in ${readableValue(preference.language)}, ${audienceSummary}. It allows ${
    preference.maxDailyPosts
  } post${preference.maxDailyPosts === 1 ? "" : "s"} per day and uses ${
    postTypes.length > 0 ? postTypes.join(", ") : "unspecified formats"
  }.`;
};
