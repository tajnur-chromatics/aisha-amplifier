/**
 * Derives a Cloudinary still-frame JPG URL from a Cloudinary video URL by
 * inserting the `so_0` (start offset 0) transformation and swapping the
 * extension. Returns null for non-Cloudinary URLs or malformed input.
 */
export function getCloudinaryVideoThumbnail(url: string): string | null {
  try {
    const parsed = new URL(url);
    if (parsed.hostname !== "res.cloudinary.com") return null;
    const parts = parsed.pathname.split("/");
    const uploadIdx = parts.indexOf("upload");
    if (uploadIdx === -1) return null;
    const newParts = [...parts];
    newParts.splice(uploadIdx + 1, 0, "so_0");
    newParts[newParts.length - 1] = newParts[newParts.length - 1].replace(/\.[^.]+$/, ".jpg");
    return `${parsed.protocol}//${parsed.hostname}${newParts.join("/")}`;
  } catch {
    return null;
  }
}
