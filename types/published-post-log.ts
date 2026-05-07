export interface PublishedPostLog {
  publishedPostLogId: number;
  userId: number;
  publishedPostUniqueId: string;
  publishedPlatform: string; // "Instagram" | "Facebook" | "TikTok"
  publishedPostType: string; // "Image" | "Reel" | "Post"
  publishedOnUtc: string; // ISO date string
  post: {
    caption: string | null;
    imageUrls: string[] | null;
    videoUrl: string | null;
  };
  error: string | null;
  status: string; // "Published" | "Failed"
  aiGeneratedPostId: number | null;
  customPostGeneratorId: number | null;
  customImageGeneratorId: number | null;
  customReelGeneratorId: number | null;
  userPageTokenId: number | null;
  userTikTokTokenId: number | null;
}

export type GenerationType = "Image" | "Reel" | "Post";
