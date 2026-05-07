export interface AssetItem {
  id: number;
  title: string | null;
  label: string;
  thumbnail_url: string;
  original_url: string;
  asset_type: string;
  tags: string | null;
  product_name: string | null;
  media_type: string;
}

export interface ClipItem {
  id: number;
  title: string;
  thumbnail_url: string;
  video_url: string;
  content_role: string;
  moods: string;
  settings: string;
  duration_secs: number | null;
  gender: string | null;
  match_score: number;
  /** Which BE table this clip resolves to. Stock = "clip_library", uploaded = "brand_asset". */
  source: ChatMentionSource;
}

export interface AssetPickerData {
  assets: AssetItem[];
  total_count: number;
  asset_type: string;
}

export interface ClipPickerData {
  clips: ClipItem[];
  total_count: number;
  offset: number;
  has_more: boolean;
  next_offset: number | null;
}

export interface HookPickerData {
  hooks: string[];
  intent: string;
}

export type ChatMentionKind = "product" | "clip" | "avatar" | "audio";

/**
 * Tells the BE which table the `id` belongs to. Clips can resolve either to
 * the stock Clip library or to a user-uploaded BrandAsset; product / avatar /
 * audio always resolve to BrandAsset.
 */
export type ChatMentionSource = "clip_library" | "brand_asset";

/**
 * Picker components that produce ChatMention objects must keep `clip_source` in
 * sync with this type. When adding a new picker or changing this shape, update
 * all producers below:
 *   - features/content-assistant/components/pickers/asset-browser-dialog.tsx
 *   - features/content-assistant/components/pickers/asset-picker-grid.tsx
 *   - features/content-assistant/components/pickers/audio-picker-list.tsx
 *   - features/content-assistant/components/pickers/clip-picker-grid.tsx
 * Non-clip kinds (product / avatar / audio) always set `clip_source: "brand_asset"`.
 */
export interface ChatMention {
  id: number;
  kind: ChatMentionKind;
  label: string;
  clip_source: ChatMentionSource;
  thumbnailUrl?: string;
}
