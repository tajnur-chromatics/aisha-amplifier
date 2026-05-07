"use client";

import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/context/auth/auth-context";
import { api } from "@/services/api";

export interface Brand {
  brandId: number;
  name: string;
  categories: string;
  description: string;
  logoUrl: string;
  bannerMediaUrls: string;
  websites: string;
  targetAudience: string;
  autonomyType: number;
  maxDailyPosts: number;
  brandVoice: string;
  creativityRange: number;
  riskSensitivity: number;
  sensitiveTopics: string;
  forbiddenTopics: string;
  detectOffensiveLanguage: boolean;
  detectViolence: boolean;
  detectHateSpeech: boolean;
  detectMisinformation: boolean;
  detectPoliticalBias: boolean;
  detectSensitivePersonalInfo: boolean;
}

export type BrandsResponse = Brand[];

export interface BrandConnectedPage {
  userPageTokenId: number;
  pageId: string;
  pageName: string;
  instagramUserId?: string;
  instagramUsername?: string;
  isConnected: boolean;
  isActive: boolean;
  loginMethod: "facebook" | "meta" | "instagram" | "tiktok";
}

export interface BrandSocialToken {
  userSocialTokenId: number;
  platformUserId: string;
  platformUserLink: string;
  platformUserName: string;
  isConnected: boolean;
  connectedPages: BrandConnectedPage[];
}

export type BrandConnectedPagesResponse = BrandSocialToken[];

/**
 * Hook to fetch all brands for the authenticated user
 */
export const useBrands = () => {
  const { isAuthenticated } = useAuth();

  return useQuery<BrandsResponse, Error>({
    queryKey: ["brands"],
    queryFn: async () => {
      const response = await api.get<BrandsResponse>("/Brand");
      return response.data;
    },
    enabled: isAuthenticated,
    retry: 1,
    refetchOnWindowFocus: false,
  });
};

/**
 * Hook to fetch connected pages for a specific brand
 */
export const useBrandConnectedPages = (brandId: number | undefined) => {
  const { isAuthenticated } = useAuth();

  return useQuery<BrandConnectedPagesResponse, Error>({
    queryKey: ["brand-connected-pages", brandId],
    queryFn: async () => {
      const response = await api.get<BrandConnectedPagesResponse>(`/Brand/${brandId}/connected-pages`);
      return response.data;
    },
    enabled: isAuthenticated && brandId !== undefined,
    retry: 1,
    refetchOnWindowFocus: false,
  });
};
