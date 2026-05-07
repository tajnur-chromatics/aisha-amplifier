"use client";

import { createContext, useContext, ReactNode } from "react";
import { PostCardContextValue, PostCardData } from "./types";
import { getPlatformConfig } from "./platform-config";

const PostCardContext = createContext<PostCardContextValue | null>(null);

export function usePostCard() {
  const context = useContext(PostCardContext);
  if (!context) {
    throw new Error("usePostCard must be used within a PostCardProvider");
  }
  return context;
}

interface PostCardProviderProps {
  post: PostCardData;
  onEdit?: (post: PostCardData) => void;
  onDelete?: (id: string | number) => void;
  onPublishNow?: (post: PostCardData) => void;
  onSchedule?: (post: PostCardData) => void;
  children: ReactNode;
}

export function PostCardProvider({
  post,
  onEdit,
  onDelete,
  onPublishNow,
  onSchedule,
  children,
}: PostCardProviderProps) {
  const config = getPlatformConfig(post.platform);

  const value: PostCardContextValue = {
    post,
    config,
    onEdit,
    onDelete,
    onPublishNow,
    onSchedule,
  };

  return (
    <PostCardContext.Provider value={value}>
      {children}
    </PostCardContext.Provider>
  );
}
