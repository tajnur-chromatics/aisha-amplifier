"use client";

import { useMemo, useCallback, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { usePostPlanning } from "@/features/dashboard/hooks/use-post-planning";
import { useConnectedPages } from "@/features/social-connections/facebook/hooks/use-connected-pages";
import { findPageByTokenId } from "@/features/social-connections/facebook/types";
import { api } from "@/services/api";
import { toast } from "sonner";
import type { PostPlanningItem } from "@/features/dashboard/types";
import type { AiGeneratedPost } from "@/features/ai-generated-posts/types";
import { ModerationStatus, PostStatus } from "@/features/ai-generated-posts/types";

// --- Types ---

export type AIPostType = "reel" | "post" | "photo" | "video";
export type AIPlatform = "facebook" | "instagram" | "tiktok";
export type AIPostStatus = "scheduled" | "approved" | "published" | "paused" | "draft";
export type AIDecisionIcon = "reel" | "post" | "strategy" | "analytics";

/** Full detail data for a post — used in the detail side panel */
export interface AIPostDetail {
  id: string;
  postingPlanId?: number;
  aiGeneratedPostId?: number;
  brandName: string;
  brandAvatar: string;
  platform: AIPlatform;
  postType: AIPostType;
  status: AIPostStatus;
  imageUrl: string;
  caption: string;
  scheduledDate: string;
  timeRanges: string;
  goal: string;
  aiConfidence: number;
  predictedEngagement: number;
  aiInsight: string;
  planGoal: string;
  userPageTokenId: number;
}

/** Today's plan item shown in the "Today's AI Plan" card */
export interface AIPlanPost {
  id: string;
  postingPlanId: number;
  title: string;
  time: string;
  description: string;
  icon: AIDecisionIcon;
  detail: AIPostDetail;
  userPageTokenId: number;
}

/** Pending decision item shown in the "Pending AI Decisions" card - Draft posts */
export interface AIPendingDecision {
  id: string;
  aiGeneratedPostId: number;
  title: string;
  subtitle: string;
  icon: AIDecisionIcon;
  detail: AIPostDetail;
  userPageTokenId: number;
}

export type RiskSeverity = "high" | "medium" | "low";

export interface RiskSignal {
  id: string;
  timeSlot: string;
  description: string;
  severity: RiskSeverity;
}

export interface GrowthSignal {
  id: string;
  timeSlot: string;
  description: string;
  metric: string;
}

export interface AIPlanningData {
  pendingCount: number;
  approvedCount: number;
  todayPlan: AIPlanPost[];
  pendingDecisions: AIPendingDecision[];
  riskSignals: RiskSignal[];
  growthSignals: GrowthSignal[];
}

// --- Helper functions ---

function getPlatformFromString(platform: string): AIPlatform {
  const normalized = platform.toLowerCase();
  if (normalized === "instagram") return "instagram";
  if (normalized === "tiktok") return "tiktok";
  return "facebook";
}

function getIconFromPlatform(platform: string): AIDecisionIcon {
  const normalized = platform.toLowerCase();
  if (normalized === "instagram") return "reel";
  if (normalized === "tiktok") return "analytics";
  return "post";
}

function formatDate(dateString: string): string {
  try {
    const date = new Date(dateString);
    return date.toLocaleDateString("en-US", {
      weekday: "long",
      month: "long",
      day: "numeric",
    });
  } catch {
    return dateString;
  }
}

function formatTime(dateString: string): string {
  try {
    const date = new Date(dateString);
    return date.toLocaleTimeString("en-US", {
      hour: "numeric",
      minute: "2-digit",
      hour12: true,
    });
  } catch {
    return "";
  }
}

// Truncate text for display
function truncateText(text: string, maxLength: number = 80): string {
  if (text.length <= maxLength) return text;
  return text.slice(0, maxLength).trim() + "...";
}

// --- Hook ---

export function useAiPlanning() {
  const { data: postPlans, isLoading: isPlansLoading, error: plansError } = usePostPlanning();
  const { data: connectedPages, isLoading: isPagesLoading } = useConnectedPages();
  const queryClient = useQueryClient();

  // Fetch AI generated posts (draft posts with moderationStatus = 0)
  const { data: aiGeneratedPosts, isLoading: isDraftsLoading } = useQuery<AiGeneratedPost[]>({
    queryKey: ["ai-generated-posts-drafts"],
    queryFn: async () => {
      const response = await api.get<AiGeneratedPost[]>("/AiGeneratedPost", {
        params: {
          Published: false,
          pageNumber: 1,
          per_page: 50,
        },
      });
      return response.data;
    },
    staleTime: 0,
    gcTime: 0,
    refetchOnMount: "always",
  });

  const [approvedPlanIds, setApprovedPlanIds] = useState<Set<number>>(new Set());
  const [rejectedPlanIds, setRejectedPlanIds] = useState<Set<number>>(new Set());
  const [approvedDraftIds, setApprovedDraftIds] = useState<Set<number>>(new Set());
  const [rejectedDraftIds, setRejectedDraftIds] = useState<Set<number>>(new Set());
  const [isRegenerating, setIsRegenerating] = useState<number | null>(null);
  const [isApprovingDraft, setIsApprovingDraft] = useState<number | null>(null);

  const getBrandName = useCallback(
    (userPageTokenId: number): string => {
      return (
        findPageByTokenId(connectedPages, userPageTokenId)?.pageName ||
        "Your Brand"
      );
    },
    [connectedPages]
  );

  // Transform API data to UI format
  const data = useMemo((): AIPlanningData | null => {
    if (!postPlans && !aiGeneratedPosts) return null;

    // --- Today's AI Plan (from PostPlanning API) ---
    const activePlans = (postPlans || []).filter(
      (plan) => !approvedPlanIds.has(plan.postingPlanId) && !rejectedPlanIds.has(plan.postingPlanId)
    );

    const mapPlanToDetail = (plan: PostPlanningItem): AIPostDetail => {
      const brandName = getBrandName(plan.userPageTokenId);
      const platform = getPlatformFromString(plan.platform);

      return {
        id: `plan-${plan.postingPlanId}`,
        postingPlanId: plan.postingPlanId,
        brandName,
        brandAvatar: "",
        platform,
        postType: "post",
        status: "scheduled",
        imageUrl: "",
        caption: plan.planGoal,
        scheduledDate: formatDate(plan.targetDate),
        timeRanges: formatTime(plan.targetDate),
        goal: "Engagement",
        aiConfidence: 85,
        predictedEngagement: 70,
        aiInsight: plan.planGoal,
        planGoal: plan.planGoal,
        userPageTokenId: plan.userPageTokenId,
      };
    };

    const mapPlanToTodayPlan = (plan: PostPlanningItem): AIPlanPost => {
      const brandName = getBrandName(plan.userPageTokenId);
      const time = formatTime(plan.targetDate);

      return {
        id: `plan-${plan.postingPlanId}`,
        postingPlanId: plan.postingPlanId,
        title: `${brandName} · ${plan.platform}`,
        time,
        description: plan.planGoal,
        icon: getIconFromPlatform(plan.platform),
        detail: mapPlanToDetail(plan),
        userPageTokenId: plan.userPageTokenId,
      };
    };

    const todayPlan = activePlans.map(mapPlanToTodayPlan);

    // --- Pending AI Decisions (Draft posts from AiGeneratedPost API) ---
    // Filter by moderationStatus === 0 (Pending/Draft)
    const draftPosts = (aiGeneratedPosts || []).filter(
      (post) =>
        post.status === PostStatus.Draft &&
        !approvedDraftIds.has(post.aiGeneratedPostId) &&
        !rejectedDraftIds.has(post.aiGeneratedPostId)
    );

    const mapDraftToDetail = (post: AiGeneratedPost): AIPostDetail => {
      const brandName = getBrandName(post.userPageTokenId);
      const platform = getPlatformFromString(post.platform);

      return {
        id: `draft-${post.aiGeneratedPostId}`,
        aiGeneratedPostId: post.aiGeneratedPostId,
        brandName,
        brandAvatar: "",
        platform,
        postType: "post",
        status: "draft",
        imageUrl: post.mediaUrlsJson ? JSON.parse(post.mediaUrlsJson)?.[0] || "" : "",
        caption: post.content,
        scheduledDate: formatDate(post.publishAtUtc),
        timeRanges: formatTime(post.publishAtUtc),
        goal: "Engagement",
        aiConfidence: 85,
        predictedEngagement: 70,
        aiInsight: post.content,
        planGoal: post.content,
        userPageTokenId: post.userPageTokenId,
      };
    };

    const mapDraftToPendingDecision = (post: AiGeneratedPost): AIPendingDecision => {
      const brandName = getBrandName(post.userPageTokenId);
      const _formattedDate = formatDate(post.publishAtUtc);
      const _time = formatTime(post.publishAtUtc);

      return {
        id: `draft-${post.aiGeneratedPostId}`,
        aiGeneratedPostId: post.aiGeneratedPostId,
        title: `${brandName} · ${post.platform}`,
        subtitle: truncateText(post.content, 60),
        icon: getIconFromPlatform(post.platform),
        detail: mapDraftToDetail(post),
        userPageTokenId: post.userPageTokenId,
      };
    };

    const pendingDecisions = draftPosts.map(mapDraftToPendingDecision);

    return {
      pendingCount: todayPlan.length + pendingDecisions.length,
      approvedCount: approvedPlanIds.size + approvedDraftIds.size,
      todayPlan,
      pendingDecisions,
      riskSignals: [],
      growthSignals: [],
    };
  }, [postPlans, aiGeneratedPosts, approvedPlanIds, rejectedPlanIds, approvedDraftIds, rejectedDraftIds, getBrandName]);

  // Approve a plan (from PostPlanning)
  const approvePlan = useCallback(async (id: string) => {
    const postingPlanId = parseInt(id.split("-").pop() || "0", 10);
    if (!postingPlanId) return;

    setApprovedPlanIds((prev) => new Set(prev).add(postingPlanId));
    toast.success("Plan approved successfully");
  }, []);

  // Reject a plan (from PostPlanning)
  const rejectPlan = useCallback(async (id: string) => {
    const postingPlanId = parseInt(id.split("-").pop() || "0", 10);
    if (!postingPlanId) return;

    setRejectedPlanIds((prev) => new Set(prev).add(postingPlanId));
    toast.success("Plan rejected");
  }, []);

  // Approve a draft post (update moderationStatus to Approved)
  const approveDraft = useCallback(async (id: string) => {
    const aiGeneratedPostId = parseInt(id.split("-").pop() || "0", 10);
    if (!aiGeneratedPostId) return;

    const post = aiGeneratedPosts?.find((p) => p.aiGeneratedPostId === aiGeneratedPostId);
    if (!post) return;

    setIsApprovingDraft(aiGeneratedPostId);
    try {
      await api.put("/AiGeneratedPost", {
        aiGeneratedPostId: post.aiGeneratedPostId,
        content: post.content,
        mediaUrlsJson: post.mediaUrlsJson,
        publishAtUtc: post.publishAtUtc,
        moderationStatus: ModerationStatus.Approved,
      });
      setApprovedDraftIds((prev) => new Set(prev).add(aiGeneratedPostId));
      toast.success("Draft approved successfully");
      queryClient.invalidateQueries({ queryKey: ["ai-generated-posts-drafts"] });
    } catch {
      toast.error("Failed to approve draft");
    } finally {
      setIsApprovingDraft(null);
    }
  }, [aiGeneratedPosts, queryClient]);

  // Reject a draft post (update moderationStatus to Rejected)
  const rejectDraft = useCallback(async (id: string) => {
    const aiGeneratedPostId = parseInt(id.split("-").pop() || "0", 10);
    if (!aiGeneratedPostId) return;

    const post = aiGeneratedPosts?.find((p) => p.aiGeneratedPostId === aiGeneratedPostId);
    if (!post) return;

    try {
      await api.put("/AiGeneratedPost", {
        aiGeneratedPostId: post.aiGeneratedPostId,
        content: post.content,
        mediaUrlsJson: post.mediaUrlsJson,
        publishAtUtc: post.publishAtUtc,
        moderationStatus: ModerationStatus.Rejected,
      });
      setRejectedDraftIds((prev) => new Set(prev).add(aiGeneratedPostId));
      toast.success("Draft rejected");
      queryClient.invalidateQueries({ queryKey: ["ai-generated-posts-drafts"] });
    } catch {
      toast.error("Failed to reject draft");
    }
  }, [aiGeneratedPosts, queryClient]);

  // Combined approve function that handles both plans and drafts
  const approveDecision = useCallback(async (id: string) => {
    if (id.startsWith("plan-")) {
      await approvePlan(id);
    } else if (id.startsWith("draft-")) {
      await approveDraft(id);
    }
  }, [approvePlan, approveDraft]);

  // Combined reject function that handles both plans and drafts
  const rejectDecision = useCallback(async (id: string) => {
    if (id.startsWith("plan-")) {
      await rejectPlan(id);
    } else if (id.startsWith("draft-")) {
      await rejectDraft(id);
    }
  }, [rejectPlan, rejectDraft]);

  const regeneratePlan = useCallback(async (postingPlanId: number) => {
    setIsRegenerating(postingPlanId);
    try {
      await api.post("/PostPlanning", {
        postingPlanId,
      });
      toast.success("Plan regenerated successfully");
      queryClient.invalidateQueries({ queryKey: ["postPlanning"] });
    } catch {
      toast.error("Failed to regenerate plan");
    } finally {
      setIsRegenerating(null);
    }
  }, [queryClient]);

  const [isEditingSaving, setIsEditingSaving] = useState(false);

  const editPlan = useCallback(async (postingPlanId: number, planGoal: string) => {
    if (!planGoal.trim()) return;

    setIsEditingSaving(true);
    try {
      await api.put("/PostPlanning", {
        postingPlanId,
        planGoal,
      });
      toast.success("Plan updated successfully");
      queryClient.invalidateQueries({ queryKey: ["postPlanning"] });
    } catch {
      toast.error("Failed to update plan");
    } finally {
      setIsEditingSaving(false);
    }
  }, [queryClient]);

  const approveAll = useCallback(async () => {
    // Approve all plans
    if (postPlans) {
      const allPlanIds = postPlans.map((plan) => plan.postingPlanId);
      setApprovedPlanIds(new Set(allPlanIds));
    }

    // Approve all drafts
    const draftPosts = (aiGeneratedPosts || []).filter(
      (post) => post.status === PostStatus.Draft
    );

    for (const post of draftPosts) {
      try {
        await api.put("/AiGeneratedPost", {
          aiGeneratedPostId: post.aiGeneratedPostId,
          content: post.content,
          mediaUrlsJson: post.mediaUrlsJson,
          publishAtUtc: post.publishAtUtc,
          moderationStatus: ModerationStatus.Approved,
        });
        setApprovedDraftIds((prev) => new Set(prev).add(post.aiGeneratedPostId));
      } catch {
        // Continue with next
      }
    }

    toast.success("All items approved successfully");
    queryClient.invalidateQueries({ queryKey: ["ai-generated-posts-drafts"] });
  }, [postPlans, aiGeneratedPosts, queryClient]);

  return {
    data,
    isLoading: isPlansLoading || isPagesLoading || isDraftsLoading,
    error: plansError,
    approveDecision,
    rejectDecision,
    regeneratePlan,
    editPlan,
    approveAll,
    isRegenerating,
    isEditingSaving,
    isApprovingDraft,
  };
}
