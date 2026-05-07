import type { BrandAsset } from "@/features/product-studio/types";
import { AssetStatus, AssetType, CreatedBySource, MediaType } from "@/features/product-studio/types";
import type { Clip } from "@/types/clip";
import { brandAssetToAssetItem, brandAssetToClipItem, clipDtoToClipItem } from "../clip-mappers";

describe("clipDtoToClipItem", () => {
  function dto(overrides: Partial<Clip> = {}): Clip {
    return {
      clipId: 42,
      title: "BMW Beach Drive",
      videoUrl: "https://cdn/video.mp4",
      imageUrl: "https://cdn/image.jpg",
      thumbnailUrl: "https://cdn/thumb.jpg",
      tags: "car,beach",
      moods: "calm,confident",
      settings: "beach,outdoor",
      gender: null,
      durationSecs: 9.034,
      contentRole: "demo",
      source: "drive",
      isActive: true,
      createdAt: "2026-01-01T00:00:00Z",
      createdBy: "system",
      ...overrides,
    };
  }

  it("maps all camelCase fields to snake_case", () => {
    const item = clipDtoToClipItem(dto());

    expect(item).toEqual({
      id: 42,
      title: "BMW Beach Drive",
      thumbnail_url: "https://cdn/thumb.jpg",
      video_url: "https://cdn/video.mp4",
      content_role: "demo",
      moods: "calm,confident",
      settings: "beach,outdoor",
      duration_secs: 9.034,
      gender: null,
      match_score: 0,
      source: "clip_library",
    });
  });

  it("falls back to imageUrl when thumbnailUrl is missing", () => {
    const item = clipDtoToClipItem(dto({ thumbnailUrl: null, imageUrl: "https://cdn/img.jpg" }));
    expect(item.thumbnail_url).toBe("https://cdn/img.jpg");
  });

  it("falls back to empty string when both thumbnail + image are missing", () => {
    const item = clipDtoToClipItem(dto({ thumbnailUrl: null, imageUrl: null }));
    expect(item.thumbnail_url).toBe("");
  });

  it("synthesizes a title when null", () => {
    const item = clipDtoToClipItem(dto({ title: null }));
    expect(item.title).toBe("Clip #42");
  });

  it("preserves null gender + duration", () => {
    const item = clipDtoToClipItem(dto({ gender: null, durationSecs: null }));
    expect(item.gender).toBeNull();
    expect(item.duration_secs).toBeNull();
  });

  it("always sets match_score=0 (REST has no agent ranking)", () => {
    expect(clipDtoToClipItem(dto()).match_score).toBe(0);
  });
});

describe("brandAssetToAssetItem", () => {
  function asset(overrides: Partial<BrandAsset> = {}): BrandAsset {
    return {
      brandAssetId: 11195,
      mediaType: MediaType.Image,
      assetType: AssetType.Product,
      status: AssetStatus.Ready,
      originalUrl: "https://cdn/asset.jpg",
      cloudinaryPublicId: null,
      mediaPropertiesJson: null,
      title: "Earbuds",
      productName: null,
      sku: null,
      userNotes: null,
      tags: "wireless,earbuds",
      generatedDescription: null,
      useAsContentRef: false,
      brandId: 100,
      assetCollectionId: null,
      assetCollectionName: null,
      userPageTokenId: null,
      processingError: null,
      createdBySource: CreatedBySource.UserUpload,
      createdAt: "2026-01-01T00:00:00Z",
      ...overrides,
    };
  }

  it("maps Product asset to AssetItem with correct labels", () => {
    const item = brandAssetToAssetItem(asset());
    expect(item).toEqual({
      id: 11195,
      title: "Earbuds",
      label: "Earbuds",
      thumbnail_url: "https://cdn/asset.jpg",
      original_url: "https://cdn/asset.jpg",
      asset_type: "Product",
      tags: "wireless,earbuds",
      product_name: null,
      media_type: "Image",
    });
  });

  it("maps Avatar + Audio asset types", () => {
    expect(brandAssetToAssetItem(asset({ assetType: AssetType.Avatar })).asset_type).toBe("Avatar");
    expect(brandAssetToAssetItem(asset({ assetType: AssetType.Audio, mediaType: MediaType.Audio })).asset_type).toBe(
      "Audio",
    );
    expect(brandAssetToAssetItem(asset({ assetType: AssetType.Audio, mediaType: MediaType.Audio })).media_type).toBe(
      "Audio",
    );
  });

  it("falls back to productName then synthesized id when title is empty", () => {
    expect(brandAssetToAssetItem(asset({ title: "", productName: "Acme Earbuds" })).label).toBe("Acme Earbuds");
    expect(brandAssetToAssetItem(asset({ title: "", productName: null })).label).toBe("Asset #11195");
  });
});

describe("brandAssetToClipItem", () => {
  function clipAsset(overrides: Partial<BrandAsset> = {}): BrandAsset {
    return {
      brandAssetId: 11360,
      mediaType: MediaType.Video,
      assetType: AssetType.Clip,
      status: AssetStatus.Ready,
      originalUrl:
        "https://res.cloudinary.com/doddyd75m/video/upload/v1777884062/mustard-user-assets/users/3/brands/100/abc.mp4",
      cloudinaryPublicId: null,
      mediaPropertiesJson: null,
      title: "Viral Korean Skincare",
      productName: null,
      sku: null,
      userNotes: null,
      tags: "",
      generatedDescription: null,
      useAsContentRef: false,
      brandId: 100,
      assetCollectionId: null,
      assetCollectionName: null,
      userPageTokenId: null,
      processingError: null,
      createdBySource: CreatedBySource.UserUpload,
      createdAt: "2026-05-04T08:41:03.9205484",
      ...overrides,
    };
  }

  it("derives a Cloudinary poster JPG from the video URL", () => {
    const item = brandAssetToClipItem(clipAsset());
    expect(item.thumbnail_url).toBe(
      "https://res.cloudinary.com/doddyd75m/video/upload/v1777884062/mustard-user-assets/users/3/brands/100/abc.jpg",
    );
    expect(item.video_url).toBe(clipAsset().originalUrl);
  });

  it("handles other video extensions (.mov / .webm)", () => {
    const mov = brandAssetToClipItem(
      clipAsset({ originalUrl: "https://res.cloudinary.com/x/video/upload/v1/foo.mov" }),
    );
    expect(mov.thumbnail_url).toBe("https://res.cloudinary.com/x/video/upload/v1/foo.jpg");
    const webm = brandAssetToClipItem(
      clipAsset({ originalUrl: "https://res.cloudinary.com/x/video/upload/v1/foo.webm?v=1" }),
    );
    expect(webm.thumbnail_url).toBe("https://res.cloudinary.com/x/video/upload/v1/foo.jpg?v=1");
  });

  it("returns empty thumbnail for non-Cloudinary URLs (consumer falls back to <video>)", () => {
    const item = brandAssetToClipItem(clipAsset({ originalUrl: "https://cdn.example.com/foo.mp4" }));
    expect(item.thumbnail_url).toBe("");
    expect(item.video_url).toBe("https://cdn.example.com/foo.mp4");
  });

  it("synthesizes a title when missing", () => {
    expect(brandAssetToClipItem(clipAsset({ title: "" })).title).toBe("Clip #11360");
  });

  it("always sets match_score=0", () => {
    expect(brandAssetToClipItem(clipAsset()).match_score).toBe(0);
  });

  it("tags source as brand_asset (BE picks the BrandAsset table)", () => {
    expect(brandAssetToClipItem(clipAsset()).source).toBe("brand_asset");
  });
});
