// Export all types

export { useFacebookComments } from "./hooks/use-facebook-comments";
export { useFacebookPosts } from "./hooks/use-facebook-posts";
export { useInstagramComments } from "./hooks/use-instagram-comments";

// Export all hooks
export { useInstagramPosts } from "./hooks/use-instagram-posts";
export { usePagination } from "./hooks/use-pagination";
export type { PageDataArgs, PageDataPlatform } from "./services/collected-posts.service";
// Export all services
export {
  analyzePageData,
  collectPageData,
  getCollectedPageData,
  getFacebookComments,
  getFacebookPosts,
  getInstagramComments,
  getInstagramPosts,
  postTrainingEligibility,
} from "./services/collected-posts.service";
export * from "./types";
