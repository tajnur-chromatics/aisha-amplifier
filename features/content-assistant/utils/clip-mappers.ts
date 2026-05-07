import type { BrandAsset } from "@/features/product-studio/types";
import { AssetType, MediaType } from "@/features/product-studio/types";
import type { Clip } from "@/types/clip";
import type { AssetItem, ClipItem } from "@/types/reel-wizard";

/**
 * Bridge BE Clip (camelCase) → in-chat ClipItem (snake_case) so the
 * existing ClipPickerGrid tile renders unchanged. REST has no agent
 * ranking, so match_score defaults to 0.
 */
export function clipDtoToClipItem(dto: Clip): ClipItem {
  return {
    id: dto.clipId,
    title: dto.title ?? `Clip #${dto.clipId}`,
    thumbnail_url: dto.thumbnailUrl ?? dto.imageUrl ?? "",
    video_url: dto.videoUrl ?? "",
    content_role: dto.contentRole ?? "",
    moods: dto.moods ?? "",
    settings: dto.settings ?? "",
    duration_secs: dto.durationSecs,
    gender: dto.gender,
    match_score: 0,
    source: "clip_library",
  };
}

/**
 * Bridge product-studio BrandAsset (assetType=Clip) → ClipItem so the same
 * ClipPickerGrid / browser-tile components render uploaded clips. BrandAsset
 * exposes only originalUrl (no separate thumbnail), and has no agent ranking
 * or mood/setting metadata, so those default to empty / 0.
 */
export function brandAssetToClipItem(asset: BrandAsset): ClipItem {
  return {
    id: asset.brandAssetId,
    title: asset.title || `Clip #${asset.brandAssetId}`,
    // BrandAsset stores only the video URL. For Cloudinary-hosted videos the
    // poster JPG is the same URL with the extension swapped; otherwise leave
    // empty and consumers fall back to the <video> first frame.
    thumbnail_url: cloudinaryVideoPoster(asset.originalUrl),
    video_url: asset.originalUrl,
    content_role: "",
    moods: "",
    settings: "",
    duration_secs: null,
    gender: null,
    match_score: 0,
    source: "brand_asset",
  };
}

/**
 * Cloudinary auto-generates a poster JPG by swapping the video extension.
 * https://res.cloudinary.com/.../video/upload/v123/foo.mp4
 *   → https://res.cloudinary.com/.../video/upload/v123/foo.jpg
 */
function cloudinaryVideoPoster(url: string): string {
  if (!url.includes("res.cloudinary.com") || !url.includes("/video/upload/")) return "";
  return url.replace(/\.(mp4|mov|webm|m4v|mkv)(\?.*)?$/i, ".jpg$2");
}

/**
 * Bridge product-studio BrandAsset → AssetItem so AssetPickerGrid /
 * AudioPickerList tiles render unchanged.
 */
export function brandAssetToAssetItem(asset: BrandAsset): AssetItem {
  return {
    id: asset.brandAssetId,
    title: asset.title || null,
    label: asset.title || asset.productName || `Asset #${asset.brandAssetId}`,
    thumbnail_url: asset.originalUrl,
    original_url: asset.originalUrl,
    asset_type: assetTypeLabel(asset.assetType),
    tags: asset.tags || null,
    product_name: asset.productName,
    media_type: mediaTypeLabel(asset.mediaType),
  };
}

function assetTypeLabel(t: AssetType | number): string {
  switch (t) {
    case AssetType.Product:
      return "Product";
    case AssetType.Avatar:
      return "Avatar";
    case AssetType.Audio:
      return "Audio";
    case AssetType.Clip:
      return "Clip";
    default:
      return "General";
  }
}

function mediaTypeLabel(m: MediaType | number): string {
  switch (m) {
    case MediaType.Image:
      return "Image";
    case MediaType.Video:
      return "Video";
    case MediaType.Audio:
      return "Audio";
    default:
      return "Image";
  }
}
