/* eslint-disable @typescript-eslint/no-explicit-any */

import {
  Award,
  BookOpen,
  Bot,
  Building2,
  Calendar,
  ChartBar,
  CircleAlert,
  Coins,
  Dna,
  Gauge,
  HeadsetIcon,
  Image,
  KeyRound,
  LayoutDashboard,
  Library,
  LifeBuoy,
  MessagesSquare,
  Newspaper,
  Package,
  Palette,
  Settings as SettingsIcon,
  Ticket,
  User,
  UserPlus,
  UsersRound,
  Video,
  Wallet,
  Wand2,
  Wrench,
} from "lucide-react";
import * as React from "react";
import EngagementIcon from "@/assets/icons/engagement-icon";
import SparkleCluster from "@/assets/icons/sparkle-cluster";
import AiAssistantIcon from "@/assets/logos/ai-assistant";
import AishaLogoShort from "@/assets/logos/aisha-logo-short";
import DashboardIcon from "@/assets/logos/dashboard";
import FacebookCollectedIcon from "@/assets/logos/facebook-collected";
import FacebookGeneratedIcon from "@/assets/logos/facebook-generated";
import InstagramCollectedIcon from "@/assets/logos/instagram-collected";
import InstagramGeneratedIcon from "@/assets/logos/instagram-generated";
import SocialStudio from "@/assets/logos/social-studio";
import { BRAND } from "@/constants/brand";
import { UserRole } from "@/types/auth";

// Wrapper that makes AishaLogoShort respond to CSS color like a Lucide icon (active state, theming).
// Only used in sidebar route definitions - all other usages of AishaLogoShort are unaffected.
const AishaIcon = (props: React.SVGProps<SVGSVGElement>) =>
  React.createElement(AishaLogoShort, { useCurrentColor: true, ...props });

/**
 * Interface for application route definitions
 */
export interface AppRoute {
  /** Path/URL of the route */
  path: string;
  /** Display name in UI */
  title: string;
  /** Description for search and accessibility */
  description?: string;
  /** Icon component for the route */
  icon?: any; // TODO: Type this properly once we standardize icons
  /** Route category for grouping */
  category: "navigation" | "create" | "auth" | "user" | "help" | "admin";
  /** Whether to show in sidebar */
  showInSidebar: boolean;
  /** Whether to show in command palette */
  showInCommandPalette: boolean;
  /** Search keywords for command palette */
  keywords?: string[];
  /** Allowed roles for this route */
  allowedRoles?: UserRole[];
  /** Mark as featured/flagship item for special highlighting */
  featured?: boolean;
  /** Hide this route in production environment */
  hideInProduction?: boolean;
  /** Mark route as coming soon - disables navigation and shows badge */
  comingSoon?: boolean;
}

/**
 * Application routes configuration
 * Central source of truth for all routes in the application
 */
export const APP_ROUTES: Record<string, AppRoute> = {
  // Main navigation routes
  dashboard: {
    path: "/dashboard",
    title: "Dashboard",
    description: "Your AI is active—track performance and manage your content here.",
    icon: DashboardIcon,
    category: "navigation",
    showInSidebar: true,
    showInCommandPalette: true,
    keywords: ["home", "overview", "stats"],
    allowedRoles: ["User"],
  },
  // users: {
  //   path: "/users",
  //   title: "Users",
  //   description: "Overview of your activity",
  //   icon: UsersRound,
  //   category: "navigation",
  //   showInSidebar: true,
  //   showInCommandPalette: true,
  //   keywords: ["home", "overview", "stats"],
  // },
  socialStudio: {
    path: "/social-studio",
    title: "Social Studio",
    description: "",
    icon: SocialStudio,
    category: "navigation",
    showInSidebar: true,
    showInCommandPalette: true,
    keywords: ["social", "studio", "manage", "facebook", "instagram"],
    allowedRoles: ["User"],
  },
  autoCommenting: {
    path: "/auto-commenting",
    title: "Auto Commenting",
    description: "AI-powered auto-commenting for social platforms",
    icon: Bot,
    category: "navigation",
    showInSidebar: false,
    showInCommandPalette: false,
    keywords: ["auto", "commenting", "ai", "demo", "facebook", "instagram", "automation"],
  },
  collectedInstagramPosts: {
    path: "/collected-instagram-posts",
    title: "Collected Instagram Posts",
    description: "View collected Instagram posts",
    icon: InstagramCollectedIcon,
    category: "navigation",
    showInSidebar: false,
    showInCommandPalette: false,
    keywords: ["instagram", "collected", "posts", "historical"],
    allowedRoles: ["User"],
  },
  collectedFacebookPosts: {
    path: "/collected-facebook-posts",
    title: "Collected Facebook Posts",
    description: "View collected Facebook posts",
    icon: FacebookCollectedIcon,
    category: "navigation",
    showInSidebar: false,
    showInCommandPalette: false,
    keywords: ["facebook", "collected", "posts", "historical"],
    allowedRoles: ["User"],
  },
  aiGeneratedInstagramPosts: {
    path: "/ai-generated-instagram-posts",
    title: "AI Generated Instagram Posts",
    description: "Manage AI-generated Instagram posts",
    icon: InstagramGeneratedIcon,
    category: "navigation",
    showInSidebar: false,
    showInCommandPalette: false,
    keywords: ["instagram", "ai", "generated", "posts", "scheduled", "published"],
    allowedRoles: ["User"],
  },
  aiGeneratedFacebookPosts: {
    path: "/ai-generated-facebook-posts",
    title: "AI Generated Facebook Posts",
    description: "Manage AI-generated Facebook posts",
    icon: FacebookGeneratedIcon,
    category: "navigation",
    showInSidebar: false,
    showInCommandPalette: false,
    keywords: ["facebook", "ai", "generated", "posts", "scheduled", "published"],
    allowedRoles: ["User"],
  },
  autoGeneratedPosts: {
    path: "/ai-assisted-drafts",
    title: "AI Assisted Drafts",
    description: "Create posts faster with AI assistance, then review and schedule them when you’re ready.",
    icon: Wand2,
    category: "navigation",
    showInSidebar: true,
    showInCommandPalette: true,
    keywords: ["auto", "ai", "generated", "posts", "facebook", "instagram", "scheduled", "published", "drafts"],
    allowedRoles: ["User"],
  },
  knowledgeBank: {
    path: "/knowledge-bank",
    title: "Collected Posts",
    description: "Your collected posts from Facebook and Instagram for your insights and reference.",
    icon: Library,
    category: "navigation",
    showInSidebar: true,
    showInCommandPalette: true,
    keywords: ["knowledge", "bank", "library", "content", "storage"],
    allowedRoles: ["User"],
  },
  calendar: {
    path: "/calendar",
    title: "Calendar",
    description: "View and manage your content calendar. All times are shown in your local timezone.",
    icon: Calendar,
    category: "navigation",
    showInSidebar: true,
    showInCommandPalette: true,
    keywords: ["calendar", "schedule", "planning", "dates"],
    allowedRoles: ["User"],
  },
  scheduledPosts: {
    path: "/scheduled-posts",
    title: "Scheduled Posts",
    description: "Manage all scheduled posts across platforms",
    icon: Calendar,
    category: "navigation",
    showInSidebar: false,
    showInCommandPalette: false,
    keywords: ["scheduled", "posts", "calendar", "instagram", "facebook", "tiktok", "upcoming", "manage"],
    allowedRoles: ["User"],
  },
  customPostGenerator: {
    path: "/custom-post-generator",
    title: "Custom Post Generator",
    description: "Generate custom posts",
    icon: Wand2,
    category: "navigation",
    showInSidebar: false,
    showInCommandPalette: false,
    keywords: ["custom", "ai", "generated", "posts", "scheduled", "published"],
  },
  imageGenerator: {
    path: "/image-generator",
    title: "Image Generator",
    description: "Generate custom images",
    icon: Image,
    category: "navigation",
    showInSidebar: false,
    showInCommandPalette: false,
    keywords: ["custom", "ai", "generated", "posts", "scheduled", "published"],
  },
  reelGenerator: {
    path: "/reel-generator",
    title: "Reel Generator",
    description: "Generate custom video reels",
    icon: Video,
    category: "navigation",
    showInSidebar: false,
    showInCommandPalette: false,
    keywords: ["reel", "video", "ai", "generated", "instagram", "tiktok", "shorts"],
  },
  engagementCenter: {
    path: "/engagement-center",
    title: "Engagement Center",
    description: "Manage and track your social media engagement",
    icon: EngagementIcon,
    category: "navigation",
    showInSidebar: true,
    showInCommandPalette: false,
    keywords: ["engagement", "center", "comments", "interactions", "social", "activity"],
    allowedRoles: ["User"],
  },
  contentStudio: {
    path: "/content-studio",
    title: "Content Studio",
    description: "View and manage all your content across platforms in one place.",
    icon: Newspaper,
    category: "navigation",
    showInSidebar: true,
    showInCommandPalette: true,
    keywords: ["content", "studio", "posts", "published", "scheduled", "drafts", "approved"],
    allowedRoles: ["User"],
  },
  contentAssistant: {
    path: "/content-assistant",
    title: BRAND.aiName,
    description: "",
    icon: AiAssistantIcon,
    category: "navigation",
    showInSidebar: true,
    showInCommandPalette: true,
    keywords: ["aisha", "ai", "creative", "content", "assistant", "chat", "flagship"],
    featured: true,
    allowedRoles: ["User"],
  },
  contentHub: {
    path: "/content-hub/feed",
    title: "Content Hub",
    description: "",
    icon: KeyRound,
    category: "navigation",
    showInSidebar: true,
    showInCommandPalette: false,
    keywords: ["content", "hub", "assets", "media", "files"],
    allowedRoles: ["User"],
  },

  aiAssistantSettings: {
    path: "/ai-assistant-settings",
    title: "AI Assistant Settings",
    description: "Configure your AI assistant preferences",
    icon: SettingsIcon,
    category: "navigation",
    showInSidebar: true,
    showInCommandPalette: true,
    keywords: ["ai", "assistant", "settings", "preferences", "configuration"],
    allowedRoles: ["User"],
  },
  brandSettings: {
    path: "/brand-settings",
    title: "Brand Settings",
    description: "Configure your brand preferences and visual identity",
    icon: Palette,
    category: "navigation",
    showInSidebar: true,
    showInCommandPalette: true,
    keywords: ["brand", "settings", "branding", "colors", "identity", "theme"],
    allowedRoles: ["User"],
  },
  contentGeneration: {
    path: "/content-generation",
    title: "Content Generation",
    description: "Create AI-powered content with templates and tools",
    icon: Newspaper,
    category: "navigation",
    showInSidebar: false,
    showInCommandPalette: false,
    keywords: ["content", "ai", "generate", "posts", "text", "image"],
  },
  profile: {
    path: "/profile",
    title: "Profile",
    description: "Overview of your profile",
    icon: User,
    category: "user",
    showInSidebar: false,
    showInCommandPalette: true,
    keywords: ["profile", "password"],
    allowedRoles: ["User", "Admin", "superadmin"],
  },

  // Auth routes
  login: {
    path: "/login",
    title: "Login",
    description: "Sign in to your account",
    category: "auth",
    showInSidebar: false,
    showInCommandPalette: false,
  },
  register: {
    path: "/signup",
    title: "Sign Up",
    description: "Create a new account",
    category: "auth",
    showInSidebar: false,
    showInCommandPalette: false,
  },
  twoFactor: {
    path: "/2fa",
    title: "Two-Factor Authentication",
    description: "Verify your identity",
    icon: SettingsIcon,
    category: "auth",
    showInSidebar: false,
    showInCommandPalette: false,
  },
  forgotPassword: {
    path: "/forgot-password",
    title: "Forgot Password",
    description: "Reset your password",
    category: "auth",
    showInSidebar: false,
    showInCommandPalette: false,
  },
  acceptInvitation: {
    path: "/accept-invite",
    title: "Accept Invitation",
    description: "Accept your invitation to join the platform",
    category: "auth",
    showInSidebar: false,
    showInCommandPalette: false,
  },
  termsOfService: {
    path: "/terms-of-service",
    title: "Terms of Service",
    description: "Read our terms of service",
    category: "help", // Or 'legal' if you add such a category
    showInSidebar: false,
    showInCommandPalette: false, // Usually not in command palette
  },

  // OAuth Callbacks
  connectFacebook: {
    path: "/connect-facebook",
    title: "Facebook Connection",
    description: "Facebook OAuth callback page",
    category: "auth",
    showInSidebar: false,
    showInCommandPalette: false,
  },

  // Support
  contact: {
    path: "/contact",
    title: "Contact Support",
    description: "Get help with the platform",
    icon: HeadsetIcon,
    category: "help",
    showInSidebar: false,
    showInCommandPalette: true,
    keywords: ["help", "support", "assistance"],
  },
  supportTickets: {
    path: "/support-tickets",
    title: "Support Tickets",
    description: "View and manage your support tickets",
    icon: LifeBuoy,
    category: "help",
    showInSidebar: true,
    showInCommandPalette: true,
    keywords: ["support", "tickets", "help", "assistance", "issues"],
    allowedRoles: ["User"],
  },
  // Admin routes
  adminDashboard: {
    path: "/admin/dashboard",
    title: "Dashboard",
    description: "Admin dashboard overview",
    icon: LayoutDashboard,
    category: "admin",
    showInSidebar: true,
    showInCommandPalette: true,
    keywords: ["admin", "dashboard", "overview"],
    allowedRoles: ["Admin", "superadmin"],
  },
  adminAnalytics: {
    path: "/admin/analytics",
    title: "Analytics",
    description: "Content, publishing, and conversation analytics",
    icon: ChartBar,
    category: "admin",
    showInSidebar: true,
    showInCommandPalette: true,
    keywords: ["admin", "analytics", "usage", "insights", "content", "publishing", "conversations"],
    allowedRoles: ["Admin", "superadmin"],
  },
  adminUsers: {
    path: "/admin/users",
    title: "Users",
    description: "Manage platform users",
    icon: UsersRound,
    category: "admin",
    showInSidebar: true,
    showInCommandPalette: true,
    keywords: ["admin", "users", "manage"],
    allowedRoles: ["Admin", "superadmin"],
  },
  adminErrorRequest: {
    path: "/admin/error-requests",
    title: "Error Requests",
    description: "Manage error requests",
    icon: CircleAlert,
    category: "admin",
    showInSidebar: true,
    showInCommandPalette: true,
    keywords: ["admin", "error", "requests", "manage"],
    allowedRoles: ["Admin", "superadmin"],
  },
  adminAishaContents: {
    path: "/admin/aisha-contents",
    title: "Aisha AI Contents",
    description: "Manage platform aisha contents",
    icon: SparkleCluster,
    category: "admin",
    showInSidebar: true,
    showInCommandPalette: true,
    keywords: ["admin", "aisha", "contents", "manage"],
    allowedRoles: ["Admin", "superadmin"],
  },
  adminUserTokens: {
    path: "/admin/user-tokens",
    title: "User Tokens",
    description: "Manage platform user tokens",
    icon: Coins,
    category: "admin",
    showInSidebar: true,
    showInCommandPalette: true,
    keywords: ["admin", "user", "tokens", "manage"],
    allowedRoles: ["Admin", "superadmin"],
  },
  adminAishaLedger: {
    path: "/admin/aisha-ledger",
    title: "Aisha Ledger",
    description: "View and manage Aisha credit ledger entries across users",
    icon: BookOpen,
    category: "admin",
    showInSidebar: true,
    showInCommandPalette: true,
    keywords: ["admin", "ledger", "credits", "billing", "transactions"],
    allowedRoles: ["Admin", "superadmin"],
  },
  adminInvitations: {
    path: "/admin/invitations",
    title: "Invitations",
    description: "Manage user invitations",
    icon: UserPlus,
    category: "admin",
    showInSidebar: true,
    showInCommandPalette: true,
    keywords: ["admin", "invitations", "invite", "users", "pending"],
    allowedRoles: ["Admin", "superadmin"],
  },
  adminContacts: {
    path: "/admin/contacts",
    title: "Contact Support",
    description: "Manage support messages and contact form submissions",
    icon: LifeBuoy,
    category: "admin",
    showInSidebar: true,
    showInCommandPalette: true,
    keywords: ["admin", "contacts", "support", "messages", "inquiries", "tickets"],
    allowedRoles: ["Admin", "superadmin"],
  },
  adminSupportTickets: {
    path: "/admin/support-tickets",
    title: "Support Tickets",
    description: "Manage user support tickets and issues",
    icon: Ticket,
    category: "admin",
    showInSidebar: true,
    showInCommandPalette: true,
    keywords: ["admin", "support", "tickets", "help", "issues", "manage"],
    allowedRoles: ["Admin", "superadmin"],
  },
  adminTroubleshoot: {
    path: "/admin/troubleshoot",
    title: "Troubleshoot",
    description: "Download system logs and troubleshoot issues",
    icon: Wrench,
    category: "admin",
    showInSidebar: true,
    showInCommandPalette: true,
    keywords: ["admin", "troubleshoot", "logs", "debug", "download"],
    allowedRoles: ["Admin", "superadmin"],
  },
  // Legacy routes - hidden from sidebar but accessible via command palette
  usageAnalytics: {
    path: "/admin/usage-analytics",
    title: "Usage Analytics",
    description: "See usage analytics",
    icon: Gauge,
    category: "admin",
    showInSidebar: false,
    showInCommandPalette: true,
    keywords: ["admin", "analytics", "usage"],
    allowedRoles: ["Admin", "superadmin"],
  },
  contentInsights: {
    path: "/admin/content-insights",
    title: "Content Insights",
    description: "See content insights",
    icon: ChartBar,
    category: "admin",
    showInSidebar: false,
    showInCommandPalette: true,
    keywords: ["admin", "insights", "content"],
    allowedRoles: ["Admin", "superadmin"],
  },
  conversations: {
    path: "/admin/conversations",
    title: "Conversations",
    description: "See conversations",
    icon: MessagesSquare,
    category: "admin",
    showInSidebar: false,
    showInCommandPalette: true,
    keywords: ["admin", "conversations", "users"],
    allowedRoles: ["Admin", "superadmin"],
  },
  quality: {
    path: "/admin/content-quality",
    title: "Content Quality",
    description: "See quality percentages",
    icon: Award,
    category: "admin",
    showInSidebar: false,
    showInCommandPalette: true,
    keywords: ["admin", "quality", "content"],
    allowedRoles: ["Admin", "superadmin"],
  },
  publishedContent: {
    path: "/admin/published-content",
    title: "Published Content",
    description: "See published content",
    icon: Newspaper,
    category: "admin",
    showInSidebar: false,
    showInCommandPalette: true,
    keywords: ["admin", "contents", "published"],
    allowedRoles: ["Admin", "superadmin"],
  },
  supportSummary: {
    path: "/admin/support-summary",
    title: "Support Summary",
    description: "View support ticket statistics and metrics",
    icon: LifeBuoy,
    category: "admin",
    showInSidebar: false,
    showInCommandPalette: true,
    keywords: ["admin", "support", "tickets", "help", "summary"],
    allowedRoles: ["Admin", "superadmin"],
  },
};

/**
 * Organization-level sidebar routes (when no brand is selected)
 */
export const ORGANIZATION_SIDEBAR_ROUTES: AppRoute[] = [
  {
    path: "/dashboard",
    title: "Dashboard",
    icon: LayoutDashboard,
    category: "navigation",
    showInSidebar: true,
    showInCommandPalette: true,
    allowedRoles: ["User"],
  },
  {
    path: "/brands",
    title: "Brands",
    icon: Building2,
    category: "navigation",
    showInSidebar: true,
    showInCommandPalette: true,
    allowedRoles: ["User"],
  },
  {
    path: "/analytics",
    title: "Analytics",
    icon: ChartBar,
    category: "navigation",
    showInSidebar: true,
    showInCommandPalette: true,
    allowedRoles: ["User"],
  },
  {
    path: "/billing",
    title: "Billing",
    icon: Wallet,
    category: "navigation",
    showInSidebar: true,
    showInCommandPalette: true,
    allowedRoles: ["User"],
  },
  {
    path: "/settings",
    title: "Platform Settings",
    icon: SettingsIcon,
    category: "navigation",
    showInSidebar: true,
    showInCommandPalette: true,
    allowedRoles: ["User"],
  },
];

/**
 * Brand-level sidebar route categories
 */
export type BrandRouteCategory = "overview" | "creation" | "operate" | "settings";

export interface BrandRoute extends AppRoute {
  brandCategory: BrandRouteCategory;
}

/**
 * Get brand-level sidebar routes (when a brand is selected)
 * @param brandId - The selected brand ID
 */
export const getBrandSidebarRoutes = (brandId: number): BrandRoute[] => [
  // OVERVIEW
  {
    path: `/brands/${brandId}/overview`,
    title: "Brand Overview",
    icon: LayoutDashboard,
    category: "navigation",
    brandCategory: "overview",
    showInSidebar: true,
    showInCommandPalette: true,
    allowedRoles: ["User"],
  },
  // CREATION
  {
    path: `/brands/${brandId}/content-studio`,
    title: "Content Studio",
    icon: Newspaper,
    category: "navigation",
    brandCategory: "creation",
    showInSidebar: true,
    showInCommandPalette: true,
    allowedRoles: ["User"],
  },
  {
    path: `/brands/${brandId}/product-workbench`,
    title: "Product Workbench",
    icon: Package,
    category: "navigation",
    brandCategory: "creation",
    showInSidebar: true,
    showInCommandPalette: true,
    allowedRoles: ["User"],
  },
  {
    path: `/brands/${brandId}/aisha-ai`,
    title: BRAND.aiName,
    icon: AishaIcon,
    category: "navigation",
    brandCategory: "creation",
    showInSidebar: true,
    showInCommandPalette: true,
    featured: true,
    allowedRoles: ["User"],
  },
  // OPERATE
  {
    path: `/brands/${brandId}/calendar`,
    title: "Calendar",
    icon: Calendar,
    category: "navigation",
    brandCategory: "operate",
    showInSidebar: true,
    showInCommandPalette: true,
    allowedRoles: ["User"],
  },
  {
    path: `/brands/${brandId}/engagement-center`,
    title: "Engagement Center",
    icon: EngagementIcon,
    category: "navigation",
    brandCategory: "operate",
    showInSidebar: true,
    showInCommandPalette: true,
    allowedRoles: ["User"],
  },
  {
    path: `/brands/${brandId}/content-hub/feed`,
    title: "Content Hub",
    icon: Library,
    category: "navigation",
    brandCategory: "operate",
    showInSidebar: true,
    showInCommandPalette: true,
    allowedRoles: ["User"],
  },
  {
    path: `/brands/${brandId}/brand-dna`,
    title: "Brand DNA",
    icon: Dna,
    category: "navigation",
    brandCategory: "operate",
    showInSidebar: true,
    showInCommandPalette: true,
    allowedRoles: ["User"],
  },
  // SETTINGS
  {
    path: `/brands/${brandId}/settings`,
    title: "Brand Settings",
    icon: SettingsIcon,
    category: "navigation",
    brandCategory: "settings",
    showInSidebar: true,
    showInCommandPalette: true,
    allowedRoles: ["User"],
  },
];

/**
 * Filter routes based on user role
 * Uses the allowedRoles property to determine access
 * @param routes - Array of routes to filter
 * @param userRole - Current user's role
 * @returns Filtered array of routes accessible to the user
 */
export function filterRoutesByRole(routes: AppRoute[], userRole?: UserRole): AppRoute[] {
  return routes.filter((route) => {
    // Routes without allowedRoles are public/auth routes (not shown in navigation)
    if (!route.allowedRoles || route.allowedRoles.length === 0) {
      return false;
    }

    // If user has no role, they cannot access role-restricted routes
    if (!userRole) return false;

    // Check if user's role is in the allowed roles list
    return route.allowedRoles.includes(userRole);
  });
}

/**
 * Get all routes that should appear in the sidebar
 */
export function getSidebarRoutes(): AppRoute[] {
  return Object.values(APP_ROUTES).filter((route) => route.showInSidebar);
}

/**
 * Check if the current domain is the production aisha domain
 * Routes with hideInProduction should only be hidden on bento.chromatics.ai
 */
function isAishaProductionDomain(): boolean {
  if (typeof window === "undefined") return false;
  return window.location.hostname === "bento.chromatics.ai";
}

/**
 * Get sidebar routes filtered by user role
 * @param userRole - Current user's role
 * @returns Sidebar routes accessible to the user, sorted with help items at bottom
 */
export function getSidebarRoutesByRole(userRole?: UserRole): AppRoute[] {
  const shouldHideProductionRoutes = isAishaProductionDomain();

  const sidebarRoutes = Object.values(APP_ROUTES).filter(
    (route) => route.showInSidebar && !(shouldHideProductionRoutes && route.hideInProduction),
  );
  const accessibleRoutes = filterRoutesByRole(sidebarRoutes, userRole);

  // Sort routes: help category items go to the bottom
  return accessibleRoutes.sort((a, b) => {
    if (a.category === "help" && b.category !== "help") return 1;
    if (a.category !== "help" && b.category === "help") return -1;
    return 0;
  });
}

/**
 * Get all routes that should appear in the command palette
 */
export function getCommandPaletteRoutes(): AppRoute[] {
  const shouldHideProductionRoutes = isAishaProductionDomain();

  return Object.values(APP_ROUTES).filter(
    (route) => route.showInCommandPalette && !(shouldHideProductionRoutes && route.hideInProduction),
  );
}

/**
 * Get routes by category
 */
export function getRoutesByCategory(category: string): AppRoute[] {
  return Object.values(APP_ROUTES).filter((route) => route.category === category && route.showInCommandPalette);
}
